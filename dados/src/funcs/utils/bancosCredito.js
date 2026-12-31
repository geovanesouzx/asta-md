/**
 * ★彡 ASTA MD  彡★ — CRÉDITO DOS BANCOS DE JOGADOR
 *  • Quem tem banco liga o crédito (.empresa credito on) e escolhe os juros (multiplicador da tabela do bot),
 *    aprovação automática por score e valor máximo.
 *  • O cliente pede (.emprestimo 5k 6x banco @dono). O dono do banco recebe o pedido com o score e o
 *    histórico da pessoa e aprova/recusa no botão. O dinheiro sai do caixa do banco e dos depósitos
 *    (o banco guarda uma reserva). As parcelas pagas voltam para o banco; calote é prejuízo do banco.
 *  • Fundo garantidor: os bancos pagam uma taxa diária sobre os depósitos; se o banco fechar com dinheiro
 *    emprestado/perdido, cada cliente recebe até o limite do fundo (empresas.js › devolverDepositos).
 */
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as PARC from './parcelado.js';

const fmt = ECO.fmt;
const PED = global.__astaPedCredito || (global.__astaPedCredito = new Map());
const id5 = () => Math.random().toString(36).slice(2, 7).toUpperCase();

/** bancos que estão emprestando agora */
export function bancosComCredito(econ) {
  if (!EMP.cfgEmp().creditoBancos) return [];
  const l = [];
  for (const [donoId, u] of Object.entries(econ?.users || {})) {
    const e = u?.empresa; if (!EMP.ehBanco(e)) continue; const cr = EMP.creditoBanco(e); if (!cr.ativo) continue;
    EMP.atualizarBanco(e); l.push({ donoId, e, cr, disponivel: EMP.podeEmprestar(e) });
  }
  return l.sort((a, b) => a.cr.mult - b.cr.mult);
}
/** ficha de crédito que o dono do banco vê antes de aprovar */
export function perfil(u) {
  const s = ECO.scoreDe(u), h = u.historicoEmp || [];
  return { score: s, faixa: ECO.faixaScore(s)[0], quitados: h.filter(x => !x.perdoado).length, perdoados: h.filter(x => x.perdoado).length, atrasos: h.reduce((a, x) => a + (x.atrasos || 0), 0), divida: Number(u.divida?.valor) || 0, patrimonio: ECO.patrimonio(u), negativado: !!u.divida?.negativado };
}
export const textoPerfil = (p) => `📊 Score: *${p.score}* (${p.faixa})\n✅ Empréstimos quitados: ${p.quitados}${p.perdoados ? ` · 🕊️ perdoados: ${p.perdoados}` : ''}\n⚠️ Parcelas atrasadas no histórico: ${p.atrasos}\n💳 Dívida agora: ${p.divida ? fmt(p.divida) : 'nenhuma'}${p.negativado ? ' 🚫' : ''}\n💰 Patrimônio: ${fmt(p.patrimonio)}`;

export function pedir({ gid, clienteId, cliente, donoId, donoU, valor, n }) {
  const c = EMP.cfgEmp(); if (!c.creditoBancos) throw new Error('O crédito dos bancos de jogador está desligado pelo dono do bot.');
  const e = donoU?.empresa; if (!EMP.ehBanco(e)) throw new Error('Essa pessoa não tem banco.');
  const cr = EMP.creditoBanco(e); if (!cr.ativo) throw new Error(`O ${e.nome} não está emprestando agora.`);
  if (clienteId === donoId) throw new Error('Você não pode pegar empréstimo no seu próprio banco.');
  if (cliente.divida?.valor > 0) throw new Error(`Você ainda deve *${fmt(cliente.divida.valor)}*. Pague antes de pegar outro.`);
  valor = Math.floor(valor); if (!(valor >= 100)) throw new Error('O mínimo é 100 moedas.');
  if (cr.max && valor > cr.max) throw new Error(`O ${e.nome} empresta no máximo ${fmt(cr.max)} por pessoa.`);
  const lim = ECO.limiteEmprestimo(cliente); if (valor > lim) throw new Error(`Seu limite de crédito agora é *${fmt(lim)}*.`);
  EMP.atualizarBanco(e); const disp = EMP.podeEmprestar(e); if (valor > disp) throw new Error(`O ${e.nome} só tem ${fmt(disp)} disponível para emprestar agora.`);
  const op = PARC.opcoes(cliente, valor).find(o => o.n === Number(n)); if (!op) throw new Error(`Parcelas: ${Object.keys(PARC.cfg().juros).join(', ')}.`);
  const pct = Math.round(op.pct * cr.mult * 10) / 10, total = Math.ceil(valor * (1 + pct / 100));
  const p = { id: id5(), gid, clienteId, donoId, valor, n: op.n, pct, total, parcela: Math.ceil(total / op.n), ate: Date.now() + 10 * 60e3, perfil: perfil(cliente) };
  PED.set(p.id, p);
  return { p, auto: !!(cr.autoScore && p.perfil.score >= cr.autoScore && !p.perfil.negativado) };
}
export const pedido = (id) => { const p = PED.get(String(id || '').toUpperCase()); return p && p.ate > Date.now() ? p : null; };
export const pedidosDoBanco = (donoId) => [...PED.values()].filter(p => p.donoId === donoId && p.ate > Date.now());
export function recusar(id) { const p = pedido(id); if (!p) throw new Error('Pedido não encontrado ou expirou.'); PED.delete(p.id); return p; }
export function aprovar(id, econ) {
  const p = pedido(id); if (!p) throw new Error('Pedido não encontrado ou expirou (vale 10 minutos).');
  const donoU = econ.users?.[p.donoId], cliente = econ.users?.[p.clienteId]; const e = donoU?.empresa;
  if (!EMP.ehBanco(e) || !cliente) throw new Error('O banco ou o cliente não existe mais.');
  EMP.atualizarBanco(e); const disp = EMP.podeEmprestar(e); if (p.valor > disp) throw new Error(`O banco só tem ${fmt(disp)} disponível agora.`);
  // v10.99: o dinheiro sai só do caixa do banco (os depósitos dos clientes nunca são emprestados)
  const doCaixa = p.valor, doDep = 0;
  const r = PARC.tomar(cliente, p.valor, p.n, { gid: p.gid, credor: p.donoId, mult: p.pct / (PARC.opcoes(cliente, p.valor).find(o => o.n === p.n)?.pct || p.pct), fonte: { caixa: doCaixa, dep: doDep } });
  e.caixa -= doCaixa; e.banco.emprestimosFeitos = (e.banco.emprestimosFeitos || 0) + 1; e.banco.totalEmprestado = (e.banco.totalEmprestado || 0) + p.valor;
  PED.delete(p.id);
  return { p, r, e };
}

/** repassa ao banco o que os clientes pagaram (chamado no relógio) */
function repassar(econ, credorId, valor, ref) {
  const dono = econ.users?.[credorId]; if (!dono || !(valor > 0)) return 0;
  const e = dono.empresa;
  // parte de principal que veio dos depósitos volta como "desemprestado"; o resto (juros e o que saiu do caixa) entra no caixa
  const fracPrin = ref.total ? Math.min(1, ref.tomado / ref.total) : 0;
  const prin = Math.floor(valor * fracPrin), dep = Math.min(prin, ref.depRestante || 0); ref.depRestante = (ref.depRestante || 0) - dep;
  void dep; if (EMP.ehBanco(e)) { e.caixa = (e.caixa || 0) + valor; e.banco.recebido = (e.banco.recebido || 0) + valor; }
  else dono.wallet = (Number(dono.wallet) || 0) + valor; // o banco fechou: quem recebe é o antigo dono
  return valor;
}
export function processar(econ) {
  let mudou = false;
  for (const [, u] of Object.entries(econ.users || {})) {
    const pl = u?.divida?.plano;
    if (pl?.credor) { PARC.atualizar(u); if (pl.aRepassar > 0) { repassar(econ, pl.credor, pl.aRepassar, { total: pl.total, tomado: u.divida.tomado, get depRestante() { return pl.depRestante; }, set depRestante(v) { pl.depRestante = v; } }); pl.aRepassar = 0; mudou = true; } }
    if (u?.repassesPendentes?.length) {
      for (const r of u.repassesPendentes) {
        repassar(econ, r.credor, r.valor, r);
        if (r.perdido && r.depRestante > 0) { const e = econ.users?.[r.credor]?.empresa; if (EMP.ehBanco(e)) { e.banco.emprestado = Math.max(0, (e.banco.emprestado || 0) - r.depRestante); e.banco.perdas = (e.banco.perdas || 0) + r.depRestante; } }
      }
      delete u.repassesPendentes; mudou = true;
    }
    if (EMP.ehBanco(u?.empresa)) { if (EMP.cobrarFgc(u.empresa, econ)) mudou = true; }
  }
  return mudou;
}
export function iniciar() {
  if (global.__astaCredIniciado) return; global.__astaCredIniciado = true;
  const tique = async () => { try { const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy(); if (processar(econ)) ECO.comContexto({ cmd: 'creditobanco', porNome: 'Bancos (repasse)' }, () => DBm.saveEconomy(econ)); } catch (e) { console.error('[CRÉDITO BANCOS]', e.message); } };
  setTimeout(tique, 40e3).unref?.(); const t = setInterval(tique, 120e3); t.unref?.();
}
