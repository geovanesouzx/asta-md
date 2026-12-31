/**
 * ★彡 ASTA MD 彡★ — ROBÔ INVESTIDOR E GESTOR DE EMPRESA (refeitos do zero na v10.99)
 *
 * 🤖 Robô investidor: a pessoa aplica um valor (até o teto do plano) e o robô faz esse dinheiro render todo dia.
 *    O rendimento fica sempre entre o mínimo e o máximo do plano: sobe quando a bolsa está boa e nunca fica negativo.
 *    Ele não compra nem vende nada na bolsa por conta própria, então não existe prejuízo.
 *    O rendimento sai do cofre do ASTABANK (para onde vai o que se paga pelos planos e os impostos).
 * 🧑‍💼 Gestor: cuida de todas as empresas da pessoa. Coleta só o lucro, paga salários e imposto da empresa, repõe estoque,
 *    renova o seguro, abre vagas e contrata. Nunca tira dinheiro do banco da pessoa nem põe dinheiro no caixa.
 *    Os planos maiores aumentam o lucro, o tempo que o caixa guarda e dão desconto no imposto da empresa.
 *
 * Tudo fica em u.robo e u.gestor. Nenhum dos dois manda mensagem no privado (só com "pvRobos" ligado no painel).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F_CFG = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'robos-config.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const DIA = 864e5, SEMANA = 7 * DIA;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const ab = (v) => ECO.abrev(Math.round(Number(v) || 0));
const num = (v) => Number(v) || 0;
const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaSP = () => Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' })) % 24;
const pcTxt = (v, c = 2) => `${Number(v).toFixed(c).replace('.', ',')}%`;

/* ============================== AJUSTES ============================== */
export const PADRAO = { ligado: true, precoMult: 1, pvRobos: false, pagarDoCofre: true };
export const CAMPOS = {
  ligado: ['bool', 'Robôs e gestores ligados', 'Desligado, ninguém contrata e nada roda'],
  precoMult: ['num', 'Multiplicador dos preços dos planos', '1 = preço normal'],
  pvRobos: ['bool', 'Mensagens no privado', 'Aviso quando o plano acaba'],
  pagarDoCofre: ['bool', 'Rendimento do robô sai do cofre', 'Desligado, o rendimento é dinheiro novo (sem tirar do cofre)']
};
export const cfg = () => { const j = lerJ(F_CFG, {}); const c = { ...PADRAO }; for (const k of Object.keys(PADRAO)) if (k in j) c[k] = j[k]; return c; };
export function salvarCfg(p) {
  const a = cfg();
  for (const [k, v] of Object.entries(p || {})) {
    if (!(k in PADRAO)) continue;
    if (typeof PADRAO[k] === 'boolean') a[k] = v === true || v === 'true';
    else { const n = Number(String(v).replace(',', '.')); if (!(n > 0 && n <= 100)) throw new Error('Use um número entre 0,01 e 100.'); a[k] = n; }
  }
  fs.mkdirSync(path.dirname(F_CFG), { recursive: true }); fs.writeFileSync(F_CFG, JSON.stringify(a, null, 2)); return a;
}

/* ============================== PLANOS ============================== */
/* min/max: quanto o dinheiro aplicado rende por dia (%). teto: quanto dá para aplicar, em vezes o preço da semana. */
export const PLANOS_ROBO = {
  basico: { nome: 'Robô Básico', emoji: '🤖', preco: 125000, min: 0.5, max: 1.0, teto: 30, tarefas: ['reinvestir'], desc: 'Rende de 0,5% a 1% ao dia' },
  plus: { nome: 'Robô Plus', emoji: '📟', preco: 1.5e6, min: 0.7, max: 1.3, teto: 35, tarefas: ['reinvestir', 'alugueis'], desc: 'Rende de 0,7% a 1,3% ao dia e coleta os aluguéis' },
  pro: { nome: 'Robô Pro', emoji: '🦾', preco: 7.5e6, min: 0.9, max: 1.7, teto: 40, tarefas: ['reinvestir', 'alugueis', 'contas'], desc: 'Rende de 0,9% a 1,7% ao dia e paga suas contas em dia' },
  elite: { nome: 'Robô Elite', emoji: '🧠', preco: 3e7, min: 1.1, max: 2.1, teto: 45, tarefas: ['reinvestir', 'alugueis', 'contas'], desc: 'Rende de 1,1% a 2,1% ao dia e paga suas contas em dia' },
  master: { nome: 'Robô Master', emoji: '💎', preco: 9e7, min: 1.3, max: 2.5, teto: 50, tarefas: ['reinvestir', 'alugueis', 'contas'], desc: 'Rende de 1,3% a 2,5% ao dia e paga suas contas em dia' },
  lendario: { nome: 'Robô Lendário', emoji: '👑', preco: 2.5e8, min: 1.5, max: 3.0, teto: 60, tarefas: ['reinvestir', 'alugueis', 'contas'], desc: 'Rende de 1,5% a 3% ao dia e paga suas contas em dia' }
};
export const TAREFAS_ROBO = {
  reinvestir: 'Reinvestir o que rende (até o teto do plano)',
  alugueis: 'Coletar os aluguéis dos imóveis',
  contas: 'Pagar imposto, parcelas do empréstimo e fatura do cartão em dia'
};
/* todos trabalham a cada 1 segundo (v10.99.2). bonus: lucro a mais. horas: horas a mais que o caixa guarda. desconto: no imposto da empresa */
export const PLANOS_GESTOR = {
  estagiario: { nome: 'Estagiário', emoji: '🧑‍🎓', preco: 200000, intervalo: 0, bonus: 0, horas: 0, desconto: 0, tarefas: ['coletar', 'salarios', 'impostos'], desc: 'Coleta o lucro a cada segundo, paga salários e o imposto da empresa' },
  gestor: { nome: 'Gestor', emoji: '🧑‍💼', preco: 4e6, intervalo: 0, bonus: 0.03, horas: 6, desconto: 0, tarefas: ['coletar', 'salarios', 'impostos', 'estoque', 'vagas', 'contratar'], desc: '+3% de lucro, repõe estoque e contrata' },
  executivo: { nome: 'Executivo', emoji: '👔', preco: 2e7, intervalo: 0, bonus: 0.06, horas: 12, desconto: 0.05, tarefas: ['coletar', 'salarios', 'impostos', 'estoque', 'vagas', 'contratar', 'seguro'], desc: '+6% de lucro, −5% de imposto e renova o seguro' },
  ceo: { nome: 'CEO', emoji: '🏆', preco: 7.5e7, intervalo: 0, bonus: 0.1, horas: 24, desconto: 0.1, tarefas: ['coletar', 'salarios', 'impostos', 'estoque', 'vagas', 'contratar', 'seguro', 'crescer'], desc: '+10% de lucro, −10% de imposto e faz a empresa crescer' },
  presidente: { nome: 'Presidente', emoji: '🏛️', preco: 2e8, intervalo: 0, bonus: 0.15, horas: 36, desconto: 0.15, tarefas: ['coletar', 'salarios', 'impostos', 'estoque', 'vagas', 'contratar', 'seguro', 'crescer'], desc: '+15% de lucro, −15% de imposto e faz a empresa crescer' },
  magnata: { nome: 'Magnata', emoji: '🌌', preco: 5e8, intervalo: 0, bonus: 0.25, horas: 48, desconto: 0.2, tarefas: ['coletar', 'salarios', 'impostos', 'estoque', 'vagas', 'contratar', 'seguro', 'crescer'], desc: '+25% de lucro, −20% de imposto e faz a empresa crescer' }
};
export const TAREFAS_GESTOR = {
  coletar: 'Coletar o lucro das empresas', salarios: 'Pagar os salários todo dia', impostos: 'Pagar o imposto das empresas',
  estoque: 'Repor o estoque quando acabar', vagas: 'Abrir vagas quando falta gente', contratar: 'Contratar quem se candidatar',
  seguro: 'Renovar o seguro das empresas', crescer: 'Subir o nível da empresa com a verba separada'
};
export const ORDEM_ROBO = Object.keys(PLANOS_ROBO), ORDEM_GESTOR = Object.keys(PLANOS_GESTOR);
export const TOPO_ROBO = 'lendario', TOPO_GESTOR = 'magnata';
export const disponiveis = (tipo) => Object.entries(tipo === 'gestor' ? PLANOS_GESTOR : PLANOS_ROBO);
export const planoDe = (tipo, k) => (tipo === 'gestor' ? PLANOS_GESTOR : PLANOS_ROBO)[k] || null;
export const precoPlano = (k, tipo = 'robo') => { const P = planoDe(tipo, k); return P ? Math.round(P.preco * inf() * (num(cfg().precoMult) || 1)) : 0; };
export const roboAtivo = (u) => !!(u?.robo?.plano && PLANOS_ROBO[u.robo.plano] && u.robo.ate > Date.now());
export const gestorAtivo = (u) => !!(u?.gestor?.plano && PLANOS_GESTOR[u.gestor.plano] && u.gestor.ate > Date.now());
export const tarefaOn = (x, tipo, t) => !!planoDe(tipo, x?.plano)?.tarefas.includes(t) && !(x.desligadas || []).includes(t);
const logar = (x, txt) => { x.log = [...(x.log || []), [Date.now(), txt]].slice(-40); };

/* ============================== ROBÔ: RENDIMENTO ============================== */
/** humor da bolsa de 0 a 1 (média das variações em 24 h), guardado por 30 s */
let HUMOR = { t: 0, v: 0.5, media: 0 };
export function humor() {
  if (Date.now() - HUMOR.t < 30e3) return HUMOR;
  let media = 0; try { const l = ECO.cotacoes().filter(q => !q.fixo); media = l.length ? l.reduce((a, q) => a + (Number(q.var24h) || 0), 0) / l.length : 0; } catch { }
  HUMOR = { t: Date.now(), media, v: Math.max(0, Math.min(1, 0.5 + media / 6)) }; return HUMOR;
}
/** quanto o plano rende por dia agora (%) */
export const taxaAgora = (k) => { const P = PLANOS_ROBO[k]; if (!P) return 0; return P.min + (P.max - P.min) * humor().v; };
export const tetoRobo = (k) => precoPlano(k, 'robo') * (PLANOS_ROBO[k]?.teto || 0);
/** quanto precisa aplicar para o rendimento mínimo de 7 dias pagar o plano */
export const minimoValer = (k) => { const P = PLANOS_ROBO[k]; return P ? Math.ceil(precoPlano(k) / (P.min / 100 * 7)) : 0; };

function cobrar(econ, u, valor, rotulo) {
  const tem = Math.max(0, num(u.wallet)) + Math.max(0, num(u.bank));
  if (tem < valor) throw new Error(`${rotulo} custa ${ECO.fmt(valor)} por semana. Você tem ${ECO.fmt(tem)} somando carteira e banco.`);
  const c = Math.min(valor, Math.max(0, Math.floor(num(u.wallet)))); u.wallet = num(u.wallet) - c; if (valor - c > 0) u.bank = num(u.bank) - (valor - c);
  econ.treasury = num(econ.treasury) + valor; try { TES.registrar('assinaturaRobo', valor, rotulo); } catch { }
}
const novoRobo = (plano, ate) => ({ plano, ate, ligado: true, aplicado: 0, rendeu: 0, hoje: { d: hojeSP(), v: 0 }, hist: [], log: [], desligadas: [], ultimo: Date.now(), desde: Date.now() });
const novoGestor = (plano, ate) => ({ plano, ate, ligado: true, destino: 'banco', horaSalario: 18, verbaPct: 0, verba: 0, coletado: 0, pagoSalarios: 0, pagoImpostos: 0, melhorias: 0, log: [], desligadas: [], ultimo: 0, desde: Date.now() });

/** contrata ou renova (soma 7 dias). Trocar de plano no meio leva o tempo que falta para o novo, proporcional ao preço */
export function assinar(econ, u, tipo, plano) {
  const P = planoDe(tipo, plano); if (!P) throw new Error(`Planos: ${disponiveis(tipo).map(([k]) => k).join(', ')}.`);
  if (!cfg().ligado) throw new Error('Os robôs estão desligados pelo dono do bot.');
  if (tipo === 'gestor' && !EMP.todasDe(u).length) throw new Error('O gestor cuida de empresas, e você ainda não tem nenhuma.');
  const valor = precoPlano(plano, tipo); cobrar(econ, u, valor, P.nome);
  const ag = Date.now(), x = u[tipo]; let ate = ag + SEMANA;
  if (x?.plano && x.ate > ag) { if (x.plano === plano) ate = x.ate + SEMANA; else { const resto = (x.ate - ag) * precoPlano(x.plano, tipo) / Math.max(1, valor); ate = ag + SEMANA + resto; } }
  if (x?.plano && planoDe(tipo, x.plano)) { x.plano = plano; x.ate = ate; x.ligado = true; x.avisouFim = false; }
  else u[tipo] = tipo === 'gestor' ? novoGestor(plano, ate) : novoRobo(plano, ate);
  logar(u[tipo], `✅ ${P.nome} contratado até ${new Date(ate).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`);
  if (tipo === 'gestor') for (const e of EMP.todasDe(u)) aplicarBonus(e, u.gestor);
  return { P, valor, ate };
}
/** presente do dono (sem cobrar) */
export function presentear(econ, id, tipo, plano, dias = 7) {
  const u = econ.users?.[id]; if (!u) throw new Error('Pessoa não encontrada.');
  const tipos = tipo === 'total' ? ['robo', 'gestor'] : [tipo]; const nomes = []; let ate = 0, aviso = '';
  for (const t of tipos) {
    const k = planoDe(t, plano) ? plano : (t === 'gestor' ? TOPO_GESTOR : TOPO_ROBO);
    if (t === 'gestor' && !EMP.todasDe(u).length) { if (tipos.length === 1) throw new Error('Essa pessoa não tem empresa.'); aviso = 'sem empresa, ficou só o robô'; continue; }
    const d = Math.max(1, Math.min(365, num(dias) || 7)), ag = Date.now(), x = u[t];
    const fim = (x?.plano === k && x.ate > ag ? x.ate : ag) + d * DIA;
    if (x?.plano && planoDe(t, x.plano)) { x.plano = k; x.ate = fim; x.ligado = true; x.avisouFim = false; } else u[t] = t === 'gestor' ? novoGestor(k, fim) : novoRobo(k, fim);
    u[t].presente = true; logar(u[t], `🎁 Presente do dono: ${planoDe(t, k).nome} por ${d} dia(s)`);
    if (t === 'gestor') for (const e of EMP.todasDe(u)) aplicarBonus(e, u.gestor);
    nomes.push(planoDe(t, k).nome); ate = fim;
  }
  return { nomes, ate, aviso };
}

/** põe dinheiro no robô (carteira primeiro, depois banco) */
export function aplicar(u, valor) {
  const R = u.robo; if (!roboAtivo(u)) throw new Error('Você não tem robô ativo.');
  const teto = tetoRobo(R.plano), cabe = Math.max(0, Math.floor(teto - num(R.aplicado)));
  if (cabe <= 0) throw new Error(`O robô já está no teto do plano (${ECO.fmt(teto)}). Suba de plano para aplicar mais.`);
  const tem = Math.max(0, Math.floor(num(u.wallet))) + Math.max(0, Math.floor(num(u.bank)));
  const v = Math.min(Math.floor(num(valor)), cabe, tem); if (!(v > 0)) throw new Error(tem <= 0 ? 'Você não tem dinheiro na carteira nem no banco.' : 'Diga um valor maior que zero.');
  const c = Math.min(v, Math.max(0, Math.floor(num(u.wallet)))); u.wallet = num(u.wallet) - c; if (v - c > 0) u.bank = num(u.bank) - (v - c);
  R.aplicado = num(R.aplicado) + v; logar(R, `💼 Você aplicou ${ab(v)} no robô`); return { v, aplicado: R.aplicado, teto, limitado: v < Math.floor(num(valor)) };
}
/** tira do robô para o banco */
export function resgatar(u, valor) {
  const R = u.robo; if (!R || !(num(R.aplicado) > 0)) throw new Error('Não há nada aplicado no robô.');
  const v = Math.min(Math.floor(num(valor)), Math.floor(num(R.aplicado))); if (!(v > 0)) throw new Error('Diga um valor maior que zero.');
  R.aplicado = num(R.aplicado) - v; if (R.aplicado < 1) R.aplicado = 0; u.bank = num(u.bank) + v; logar(R, `🏦 Você resgatou ${ab(v)} para o banco`); return { v, aplicado: R.aplicado };
}

/** paga o rendimento desde a última vez (chamado a cada minuto). Devolve o que rendeu. */
function renderRobo(econ, u) {
  const R = u.robo, ag = Date.now(), dt = Math.min(2 * DIA, Math.max(0, ag - num(R.ultimo || ag))); R.ultimo = ag;
  if (!(num(R.aplicado) > 0) || R.ligado === false || !(dt > 0)) return 0;
  const taxa = taxaAgora(R.plano); let ganho = num(R.aplicado) * taxa / 100 * dt / DIA; if (!(ganho > 0)) return 0;
  if (cfg().pagarDoCofre) { const cofre = Math.max(0, num(econ.treasury)); const doCofre = Math.min(ganho, cofre); econ.treasury = cofre - doCofre; if (ganho - doCofre > 0) try { TES.registrar('emissao', ganho - doCofre, 'rendimento dos robôs (cofre vazio)'); } catch { } }
  const teto = tetoRobo(R.plano);
  if (tarefaOn(R, 'robo', 'reinvestir') && num(R.aplicado) + ganho <= teto) R.aplicado = num(R.aplicado) + ganho;
  else { const cabe = tarefaOn(R, 'robo', 'reinvestir') ? Math.max(0, teto - num(R.aplicado)) : 0; R.aplicado = num(R.aplicado) + cabe; u.bank = num(u.bank) + (ganho - cabe); }
  R.rendeu = num(R.rendeu) + ganho; if (R.hoje?.d !== hojeSP()) R.hoje = { d: hojeSP(), v: 0 }; R.hoje.v += ganho;
  R.hora = num(R.hora) + ganho;
  if (!R.horaEm) R.horaEm = ag;
  if (ag - R.horaEm >= 36e5) { if (R.hora >= 1) logar(R, `📈 Rendeu ${ab(R.hora)} na última hora (${pcTxt(taxa)} ao dia)`); R.hora = 0; R.horaEm = ag; R.hist = [...(R.hist || []), [ag, Math.round(num(R.aplicado))]].slice(-168); }
  return ganho;
}
/** tarefas do dia a dia (aluguéis e contas) */
function tarefasRobo(econ, u) {
  const R = u.robo, feito = [];
  if (tarefaOn(R, 'robo', 'alugueis') && (u.imoveis || []).length && Date.now() - num(R.aluguelEm) > 950) { R.aluguelEm = Date.now(); try { const v = M.CID.coletarAlugueis(u); if (v > 0) R.alugAcc = num(R.alugAcc) + v; } catch { } if (num(R.alugAcc) >= 1 && Date.now() - num(R.alugLogEm) > 36e5) { feito.push(`🏘️ Coletou ${ab(R.alugAcc)} de aluguéis na última hora`); R.alugAcc = 0; R.alugLogEm = Date.now(); } }
  if (tarefaOn(R, 'robo', 'contas') && Date.now() - num(R.contasEm) > 950) {
    R.contasEm = Date.now(); const tem = () => Math.max(0, num(u.wallet)) + Math.max(0, num(u.bank));
    try { const b = M.IMP.pendente(u); if (b) { const r = M.IMP.pagar(u, Infinity, econ); if (r.pago > 0) feito.push(`🧾 Pagou ${ab(r.pago)} de imposto`); } } catch { }
    try { const st = M.PAR.estado(u); const venc = (st?.parcelas || []).filter(p => p.falta > 0 && p.vence <= Date.now() + 6 * 36e5); const tot = venc.reduce((a, p) => a + p.falta, 0); if (venc.length && tem() >= tot) { if (num(u.wallet) < tot) { const t = tot - Math.max(0, num(u.wallet)); u.bank -= t; u.wallet = num(u.wallet) + t; } M.PAR.pagarParcelas(u, venc.length); feito.push(`📆 Pagou ${venc.length} parcela(s) do empréstimo`); } } catch { }
    try { const f = M.SOC.faturaAberta(u); if (f && f.vence && f.vence <= Date.now() + DIA) { const falta = Math.ceil(f.valor - (f.pago || 0)); if (falta > 0 && tem() >= falta) { if (num(u.wallet) < falta) { const t = falta - Math.max(0, num(u.wallet)); u.bank -= t; u.wallet = num(u.wallet) + t; } M.SOC.pagarFatura(u, falta); feito.push(`💳 Pagou ${ab(falta)} da fatura do cartão`); } } } catch { }
  }
  for (const f of feito) logar(R, f);
  return feito;
}

/* ============================== GESTOR ============================== */
/** liga os bônus do plano na empresa (lucro a mais, horas a mais no caixa, desconto no imposto) */
export function aplicarBonus(e, G) {
  if (!e) return; const P = G && PLANOS_GESTOR[G.plano] && G.ate > Date.now() && G.ligado !== false ? PLANOS_GESTOR[G.plano] : null;
  if (P) { e.bonusGestor = P.bonus; e.horasGestor = P.horas; e.descGestor = P.desconto; e.bonusGestorAte = G.ate; }
  else { delete e.bonusGestor; delete e.horasGestor; delete e.descGestor; delete e.bonusGestorAte; }
}
const lucroDe = (e) => Math.max(0, Math.floor(num(e.caixa) - Math.max(0, num(e.aporte))));
/** uma rodada do gestor em todas as empresas da pessoa. Devolve o que fez. */
export function rodarGestor(econ, id, u, { forcar = false } = {}) {
  const G = u.gestor; if (!gestorAtivo(u) || (G.ligado === false && !forcar)) return [];
  const P = PLANOS_GESTOR[G.plano], ag = Date.now(); if (!forcar && ag - num(G.ultimo) < 950) return []; void P;
  G.ultimo = ag; const feito = [], dest = G.destino === 'carteira' ? 'wallet' : 'bank'; let coletou = false;
  for (const e of EMP.todasDe(u)) {
    aplicarBonus(e, G);
    const tag = EMP.todasDe(u).length > 1 ? `[${e.nome}] ` : '';
    EMP.comEmpresa(u, e, () => {
      EMP.atualizar(e);
      // impostos: paga o alvará atrasado com o próprio lucro (antes de coletar)
      if (tarefaOn(G, 'gestor', 'impostos') && num(e.impostoDevido) > 0 && EMP.alvaraDevido(e) > 0) {
        const v = EMP.alvaraDevido(e); const w0 = num(u.wallet);
        const doLucro = Math.min(v, lucroDe(e)); if (doLucro > 0) { e.caixa -= doLucro; u.wallet = w0 + doLucro; }
        try { const pago = EMP.pagarImpostoEmp(u, econ); if (pago > 0) { G.pagoImpostos = num(G.pagoImpostos) + pago; feito.push(`${tag}🧾 Pagou ${ab(pago)} de imposto da empresa`); } } catch { if (doLucro > 0) { u.wallet = num(u.wallet) - doLucro; e.caixa += doLucro; } }
      }
      // salários: uma vez por dia, a partir da hora escolhida
      if (tarefaOn(G, 'gestor', 'salarios') && (e.funcionarios || []).length && (num(e.salario) > 0 || Object.values(e.salarios || {}).some(v => v > 0)) && e.diaSalGestor !== hojeSP() && horaSP() >= num(G.horaSalario ?? 18)) {
        try { const r = EMP.pagarFuncionarios(u, econ); e.diaSalGestor = hojeSP(); G.pagoSalarios = num(G.pagoSalarios) + r.total; feito.push(`${tag}💵 Pagou ${ab(r.total)} de salário para ${r.pagos.length} pessoa(s)`); } catch { }
      }
      // coleta: só o lucro. O dinheiro que o dono pôs no caixa fica lá
      if (tarefaOn(G, 'gestor', 'coletar') && lucroDe(e) >= 1) {
        try {
          const w0 = num(u.wallet); const r = EMP.coletar(u, econ); const liq = Math.max(0, num(u.wallet) - w0);
          let verba = 0; if (tarefaOn(G, 'gestor', 'crescer') && num(G.verbaPct) > 0) { verba = Math.floor(liq * Math.min(90, num(G.verbaPct)) / 100); G.verba = num(G.verba) + verba; }
          u.wallet = num(u.wallet) - liq; u[dest] = num(u[dest]) + (liq - verba); G.coletado = num(G.coletado) + liq;
          G.colAcc = num(G.colAcc) + liq; G.impAcc = num(G.impAcc) + num(r.imposto); G.verbaAcc = num(G.verbaAcc) + verba; coletou = true;
        } catch { }
      }
      // estoque
      if (tarefaOn(G, 'gestor', 'estoque') && M.CID && EMP.temProdutos?.(e)) { try { const cap = M.CID.capEstoque(e); if (num(e.estoque ?? 50) < cap * 0.25) { const r = M.CID.repor(econ, u, Math.floor(cap - num(e.estoque ?? 50))); feito.push(`${tag}📦 Repôs ${r.qtd} de estoque por ${ab(r.total)}`); } } catch { } }
      // seguro
      if (tarefaOn(G, 'gestor', 'seguro') && M.CID && !M.CID.temSeguroEmp(e)) { try { const r = M.CID.contratarSeguroEmp(u); feito.push(`${tag}🛡️ Renovou o seguro por ${ab(r.preco)}`); } catch { } }
      // contratar candidatos
      if (tarefaOn(G, 'gestor', 'contratar') && num(e.vagas) > 0 && (e.candidatos || []).length) {
        for (const cid of [...e.candidatos]) { if (!(num(e.vagas) > 0)) break; const fu = econ.users?.[cid]; e.candidatos = e.candidatos.filter(x => x !== cid); if (!fu) continue; try { u.__id = id; EMP.contratar(u, cid, fu, econ); e.vagas = Math.max(0, num(e.vagas) - 1); feito.push(`${tag}🤝 Contratou um funcionário`); } catch { } finally { delete u.__id; } }
      }
      // vagas
      if (tarefaOn(G, 'gestor', 'vagas') && !(num(e.vagas) > 0)) { const livres = EMP.maxFuncionarios(e) - (e.funcionarios || []).length; if (livres > 0) { try { EMP.abrirVagas(e, Math.min(3, livres)); feito.push(`${tag}📢 Abriu ${Math.min(3, livres)} vaga(s)`); } catch { } } }
      // crescer: sobe um nível quando a verba separada dá
      if (tarefaOn(G, 'gestor', 'crescer') && num(G.verba) > 0 && num(e.nivel) < EMP.NIVEL_MAX) { const c = EMP.custoMelhoria(e); if (num(G.verba) >= c) { const w0 = num(u.wallet); u.wallet = w0 + c; try { EMP.melhorar(u); G.verba -= c; G.melhorias = num(G.melhorias) + 1; feito.push(`${tag}🏗️ Subiu a empresa para o nível ${e.nivel} por ${ab(c)}`); } catch { u.wallet = w0; } } }
    });
  }
  for (const f of feito) logar(G, f);
  /* a coleta acontece a cada segundo; no histórico entra um resumo por minuto (ou na hora, quando pedido) */
  if (num(G.colAcc) > 0 && (forcar || ag - num(G.colLogEm) >= 6e4)) { const t = `💰 Coletou ${ab(G.colAcc)} de lucro${forcar ? '' : ' no último minuto'}${G.impAcc ? ` (imposto de ${ab(G.impAcc)} já pago)` : ''}${G.verbaAcc ? `, ${ab(G.verbaAcc)} separados para crescer` : ''}`; logar(G, t); feito.push(t); G.colAcc = 0; G.impAcc = 0; G.verbaAcc = 0; G.colLogEm = ag; }
  G.agoraTxt = coletou ? 'Coletando o lucro agora' : feito.length ? 'Trabalhando' : 'Tudo em dia, conferindo a cada segundo'; G.coletouEm = coletou ? ag : G.coletouEm;
  return coletou && !feito.length ? ['(coleta)'] : feito;
}

/* ============================== FIM DO PLANO ============================== */
function encerrar(u, tipo) {
  const x = u[tipo]; if (!x || x.encerrado) return null; x.encerrado = true; x.ligado = false;
  if (tipo === 'robo' && num(x.aplicado) > 0) { u.bank = num(u.bank) + Math.floor(x.aplicado); logar(x, `🏦 Plano acabou: ${ab(x.aplicado)} voltaram para o seu banco`); x.aplicado = 0; }
  if (tipo === 'gestor') { if (num(x.verba) > 0) { u.bank = num(u.bank) + Math.floor(x.verba); logar(x, `🏦 Plano acabou: a verba de ${ab(x.verba)} voltou para o seu banco`); x.verba = 0; } for (const e of EMP.todasDe(u)) aplicarBonus(e, null); }
  return `${planoDe(tipo, x.plano)?.nome || 'Seu plano'} acabou.${tipo === 'robo' ? ' O dinheiro aplicado voltou para o seu banco.' : ''}`;
}
/** cancelar: para agora, devolve o aplicado/verba e não devolve o que foi pago */
export function cancelar(u, tipo) { const x = u[tipo]; if (!x?.plano) throw new Error('Você não tem esse plano.'); x.ate = Date.now(); return encerrar(u, tipo); }

/* ============================== RELÓGIO ============================== */
const M = {};
async function modulos() { if (M.ok) return M; try { [M.CID, M.IMP, M.PAR, M.SOC, M.DB] = await Promise.all([import('./cidade.js'), import('./impostos.js'), import('./parcelado.js'), import('./economiaSocial.js'), import('../../utils/database.js')]); M.ok = true; } catch (e) { console.error('[ROBÔS] módulos', e.message); } return M; }
export const carregarModulos = modulos;
/** uma rodada para todo mundo (a cada minuto) */
export function rodada(econ) {
  const c = cfg(), pv = []; let mexeu = false, urgente = false; if (!c.ligado) return { mexeu, pv };
  for (const [id, u] of Object.entries(econ.users || {})) {
    if (!u || typeof u !== 'object') continue;
    for (const tipo of ['robo', 'gestor']) {
      const x = u[tipo]; if (!x?.plano || !planoDe(tipo, x.plano)) continue;
      if (x.ate <= Date.now()) { const t = encerrar(u, tipo); if (t) { mexeu = true; urgente = true; if (c.pvRobos && !x.avisouFim) { x.avisouFim = true; pv.push([id, `⏳ ${t}`]); } } continue; }
      if (tipo === 'robo') { if (renderRobo(econ, u) > 0) mexeu = true; if (tarefasRobo(econ, u).length) { mexeu = true; urgente = true; } }
      else { const f = rodarGestor(econ, id, u); if (f.length) { mexeu = true; if (f.some(x => x !== '(coleta)' && !x.startsWith('💰'))) urgente = true; } }
    }
  }
  return { mexeu, pv, urgente };
}
let INI = false, RODANDO = false, SUJO = false, SALVOU = 0, LOTE_EM = Date.now();
/** roda a cada 1 segundo: o rendimento entra segundo a segundo (o site mostra ao vivo). Grava no disco no máximo a cada 15 s,
 *  ou na hora quando o gestor fez algo ou um plano acabou */
export function iniciar() {
  if (INI) return; INI = true;
  setTimeout(() => { migrar().catch(e => console.error('[ROBÔS] migração', e.message)); }, 5000).unref?.();
  const t = setInterval(async () => {
    if (RODANDO) return; RODANDO = true;
    try {
      await modulos(); if (!M.DB) return; const econ = M.DB.loadEconomy(); EMP.abrirLote(); const r = rodada(econ);
      if (Date.now() - LOTE_EM > 60e3) { LOTE_EM = Date.now(); EMP.gravarLote(); }
      if (r.mexeu) SUJO = true;
      if (SUJO && (r.urgente || Date.now() - SALVOU > 15e3)) { SUJO = false; SALVOU = Date.now(); try { ECO.comContexto({ cmd: 'robos', porNome: 'Robôs' }, () => M.DB.saveEconomy(econ)); } catch { M.DB.saveEconomy(econ); } }
      const sock = global.__nazunaSock; if (sock?.user) for (const [jid, txt] of r.pv.slice(0, 20)) { try { await sock.sendMessage(jid, { text: txt }); } catch { } }
    } catch (e) { console.error('[ROBÔS]', e.message); } finally { RODANDO = false; }
  }, 1000); t.unref?.();
}

/* ============================== MIGRAÇÃO v10.99 ==============================
 * Os robôs antigos davam prejuízo. Uma vez só: devolve o que falta dos planos pagos, apaga tudo dos robôs antigos
 * e dá robô e gestor no máximo por 4 semanas (robô para quem tinha plano ou empresa, gestor para quem tem empresa). */
export const ARQ_MIG = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'robos-v1099.json');
export function migrarEcon(econ, agora = Date.now()) {
  const rel = { devolvido: 0, pessoas: 0, robos: 0, gestores: 0 };
  const precoAntigo = (tipo, k) => { const base = { robo: { basico: 125000, plus: 1.5e6, pro: 7.5e6, elite: 3e7, master: 9e7, lendario: 2.5e8 }, gestor: { estagiario: 2e5, gestor: 4e6, executivo: 2e7, ceo: 7.5e7, presidente: 2e8, magnata: 5e8 } }[tipo][k]; return base ? base * inf() : 0; };
  for (const u of Object.values(econ.users || {})) {
    if (!u || typeof u !== 'object' || u.robo?.v1099 || u.gestor?.v1099) continue;
    let tinha = false, dev = 0;
    for (const tipo of ['robo', 'gestor']) {
      const x = u[tipo]; if (!x?.plano) continue; tinha = true;
      if (!x.presente && x.ate > agora) dev += Math.floor(precoAntigo(tipo, x.plano) * (x.ate - agora) / SEMANA);
      if (tipo === 'gestor' && num(x.verba) > 0) dev += Math.floor(num(x.verba));
      delete u[tipo];
    }
    for (const e of EMP.todasDe(u)) { aplicarBonus(e, null); delete e.salarioRev; }
    if (dev > 0) { u.bank = num(u.bank) + dev; rel.devolvido += dev; rel.pessoas++; }
    const fim = agora + 28 * DIA, temEmp = EMP.todasDe(u).length > 0;
    if (tinha || temEmp) { u.robo = { ...novoRobo(TOPO_ROBO, fim), presente: true, v1099: 1 }; logar(u.robo, '🎁 Robô novo: Lendário de presente por 4 semanas'); rel.robos++; }
    if (temEmp) { u.gestor = { ...novoGestor(TOPO_GESTOR, fim), presente: true, v1099: 1 }; logar(u.gestor, '🎁 Gestor novo: Magnata de presente por 4 semanas'); for (const e of EMP.todasDe(u)) aplicarBonus(e, u.gestor); rel.gestores++; }
    delete u.guardarAoFim;
  }
  return rel;
}
export async function migrar() {
  if (fs.existsSync(ARQ_MIG)) return null; await modulos(); if (!M.DB) return null;
  const econ = M.DB.loadEconomy(); const rel = migrarEcon(econ);
  try { ECO.comContexto({ cmd: 'robos', porNome: 'Robôs novos (v10.99)' }, () => M.DB.saveEconomy(econ)); } catch { M.DB.saveEconomy(econ); }
  fs.mkdirSync(path.dirname(ARQ_MIG), { recursive: true }); fs.writeFileSync(ARQ_MIG, JSON.stringify({ ...rel, t: Date.now() }, null, 2));
  console.log(`🤖 Robôs novos: devolvidos ${ECO.fmt(rel.devolvido)} para ${rel.pessoas} pessoa(s), ${rel.robos} robô(s) e ${rel.gestores} gestor(es) de presente por 4 semanas.`);
  return rel;
}

/* ============================== LEITURA (comandos, site e painel) ============================== */
const dataTxt = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
export function infoRobo(u) {
  const R = u?.robo; if (!R?.plano || !PLANOS_ROBO[R.plano]) return null; const P = PLANOS_ROBO[R.plano];
  return { k: R.plano, nome: P.nome, emoji: P.emoji, ativo: roboAtivo(u), ligado: R.ligado !== false, ate: R.ate, presente: !!R.presente, aplicado: Math.floor(num(R.aplicado)), teto: tetoRobo(R.plano), taxa: taxaAgora(R.plano), min: P.min, max: P.max,
    rendeu: Math.floor(num(R.rendeu)), hoje: R.hoje?.d === hojeSP() ? Math.floor(num(R.hoje.v)) : 0, porDia: Math.floor(num(R.aplicado) * taxaAgora(R.plano) / 100), porSeg: num(R.aplicado) * taxaAgora(R.plano) / 100 / 86400, hist: R.hist || [], agora: Date.now(),
    tarefas: P.tarefas.map(t => ({ k: t, nome: TAREFAS_ROBO[t], on: tarefaOn(R, 'robo', t) })), log: (R.log || []).slice(-20).reverse() };
}
export function infoGestor(u) {
  const G = u?.gestor; if (!G?.plano || !PLANOS_GESTOR[G.plano]) return null; const P = PLANOS_GESTOR[G.plano];
  return { k: G.plano, nome: P.nome, emoji: P.emoji, ativo: gestorAtivo(u), ligado: G.ligado !== false, ate: G.ate, presente: !!G.presente, intervalo: P.intervalo, bonus: P.bonus, horas: P.horas, desconto: P.desconto,
    destino: G.destino || 'banco', horaSalario: num(G.horaSalario ?? 18), verbaPct: num(G.verbaPct), verba: Math.floor(num(G.verba)), coletado: Math.floor(num(G.coletado)), pagoSalarios: Math.floor(num(G.pagoSalarios)), pagoImpostos: Math.floor(num(G.pagoImpostos)), melhorias: num(G.melhorias),
    empresas: EMP.todasDe(u).length, proxima: num(G.ultimo) + 1000, agoraTxt: G.ligado === false ? 'Pausado' : G.agoraTxt || 'Conferindo a cada segundo', coletouEm: num(G.coletouEm), colAcc: Math.floor(num(G.colAcc)), ultima: (G.log || []).at(-1) || null, agora: Date.now(), tarefas: P.tarefas.map(t => ({ k: t, nome: TAREFAS_GESTOR[t], on: tarefaOn(G, 'gestor', t) })), log: (G.log || []).slice(-20).reverse() };
}
export const planosLista = (tipo) => disponiveis(tipo).map(([k, P]) => ({ k, nome: P.nome, emoji: P.emoji, desc: P.desc, preco: precoPlano(k, tipo), ...(tipo === 'robo' ? { min: P.min, max: P.max, teto: tetoRobo(k), valer: minimoValer(k) } : { intervalo: P.intervalo, bonus: P.bonus, horas: P.horas, desconto: P.desconto }) }));
export function textoRobo(u, P = '.') {
  const r = infoRobo(u); if (!r) return '';
  return `${r.emoji} *${r.nome.toUpperCase()}*${r.ativo ? '' : ' (vencido)'}\n\n💼 Aplicado: *${ECO.fmt(r.aplicado)}* de ${ab(r.teto)}\n📈 Rendendo agora: *${pcTxt(r.taxa)} ao dia* (entre ${pcTxt(r.min, 1)} e ${pcTxt(r.max, 1)})\n💵 Por dia: ~${ab(r.porDia)}\n☀️ Hoje: +${ab(r.hoje)}\n🏆 Desde o começo: +${ab(r.rendeu)}\n⏳ Até ${dataTxt(r.ate)}${r.ligado ? '' : '\n⏸️ Pausado (não rende)'}${r.aplicado < r.teto ? `\n\n💡 Aplique mais: ${P}robo aplicar 1k (ou tudo)` : ''}`;
}
export function textoGestor(u) {
  const g = infoGestor(u); if (!g) return '';
  return `${g.emoji} *GESTOR ${g.nome.toUpperCase()}*${g.ativo ? '' : ' (vencido)'}\n\n🏢 Cuida de ${g.empresas} empresa(s), trabalhando a cada 1 segundo\n${g.bonus ? `📈 +${Math.round(g.bonus * 100)}% de lucro · ` : ''}${g.horas ? `+${g.horas} h no caixa` : ''}${g.desconto ? ` · −${Math.round(g.desconto * 100)}% de imposto` : ''}\n💰 Coletou: ${ab(g.coletado)} (vai para ${g.destino === 'banco' ? 'o banco' : 'a carteira'})\n💵 Salários pagos: ${ab(g.pagoSalarios)}\n🧾 Impostos pagos: ${ab(g.pagoImpostos)}${g.verbaPct ? `\n🏗️ Verba para crescer: ${ab(g.verba)} (${g.verbaPct}% de cada coleta)` : ''}\n⏳ Até ${dataTxt(g.ate)}${g.ligado ? '' : '\n⏸️ Pausado'}\n\n*Últimas ações*\n${g.log.slice(0, 6).map(([t, x]) => `• ${dataTxt(t)} ${x}`).join('\n') || 'Nada ainda.'}`;
}
/** para o painel do dono */
export function resumo(econ) {
  const robos = [], gestores = [];
  for (const [id, u] of Object.entries(econ.users || {})) {
    const r = infoRobo(u); if (r) robos.push({ id, plano: r.k, planoNome: r.nome, ativo: r.ativo, ligado: r.ligado, ate: r.ate, presente: r.presente, aplicado: r.aplicado, rendeu: r.rendeu, hoje: r.hoje });
    const g = infoGestor(u); if (g) gestores.push({ id, plano: g.k, planoNome: g.nome, ativo: g.ativo, ligado: g.ligado, ate: g.ate, presente: g.presente, coletado: g.coletado, empresas: g.empresas });
  }
  const at = robos.filter(x => x.ativo);
  return { robos, gestores, totais: { aplicado: at.reduce((a, x) => a + x.aplicado, 0), rendeuHoje: at.reduce((a, x) => a + x.hoje, 0), porDia: at.reduce((a, x) => a + Math.floor(x.aplicado * taxaAgora(x.plano) / 100), 0), robos: at.length, gestores: gestores.filter(x => x.ativo).length }, humor: humor() };
}
/** ações do dono numa pessoa: dias +/−, encerrar, trocar plano */
export function mexerPlano(econ, id, tipo, acao, valor) {
  const u = econ.users?.[id]; const x = u?.[tipo]; if (!x?.plano) throw new Error('Essa pessoa não tem esse plano.');
  if (acao === 'estender') { acao = 'dias'; valor = valor || 7; }
  if (acao === 'ligar' || acao === 'pausar') { x.ligado = acao === 'ligar'; if (tipo === 'robo' && x.ligado) x.ultimo = Date.now(); if (tipo === 'gestor') for (const e of EMP.todasDe(u)) aplicarBonus(e, x); return x.ligado ? 'Ligado de novo.' : 'Pausado.'; }
  if (acao === 'dias') { const d = Math.round(num(valor)); if (!d) throw new Error('Diga quantos dias.'); x.ate = Math.max(Date.now(), num(x.ate)) + d * DIA; x.encerrado = false; x.ligado = true; return `Plano agora vai até ${new Date(x.ate).toLocaleDateString('pt-BR')}.`; }
  if (acao === 'tirar') { x.ate = Date.now(); encerrar(u, tipo); return 'Plano encerrado.'; }
  if (acao === 'plano') { if (!planoDe(tipo, valor)) throw new Error('Plano inválido.'); x.plano = String(valor); if (tipo === 'gestor') for (const e of EMP.todasDe(u)) aplicarBonus(e, x); return `Plano trocado para ${planoDe(tipo, valor).nome}.`; }
  throw new Error('Ação inválida.');
}
