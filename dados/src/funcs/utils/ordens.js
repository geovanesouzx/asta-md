/**
 * ★彡 ASTA MD  彡★ — ORDENS AUTOMÁTICAS DA BOLSA + NOTÍCIAS DO MERCADO
 *  • Ordens: o bot executa sozinho e avisa no privado.
 *      stop  → vende quando o preço cair até X (ou X% abaixo de agora)
 *      alvo  → vende quando o preço subir até X
 *      compra→ compra um valor quando o preço cair até X
 *  • Notícias: de vez em quando sai uma notícia que mexe no preço de um ativo simulado ou da cota de uma
 *    empresa da galera, com aviso nos grupos RPG.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F_NOT = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'noticias.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const fmt = ECO.fmt;
const id4 = () => Math.random().toString(36).slice(2, 6).toUpperCase();
export const MAX_ORDENS = 8;
export const NOMES = { stop: '🛑 Stop (vender se cair)', alvo: '🎯 Vender no alvo', compra: '🛒 Comprar se cair' };

/** cria uma ordem. gatilho pode ser preço ("120") ou porcentagem ("10%"), relativo ao preço de agora */
export function criar(u, tipo, k, gatilhoTxt, valorTxt) {
  if (!NOMES[tipo]) throw new Error('Tipo de ordem inválido.');
  if (!ECO.ATIVOS[k]) throw new Error('Ativo inválido.');
  u.ordens = (u.ordens || []).filter(o => !o.feita);
  if (u.ordens.length >= MAX_ORDENS) throw new Error(`Você já tem ${MAX_ORDENS} ordens abertas. Cancele alguma (.ordens).`);
  const agora = ECO.preco(k); const t = String(gatilhoTxt || '').replace(',', '.').trim();
  let gat;
  if (/%$/.test(t)) { const pc = parseFloat(t); if (!(pc > 0 && pc < 95)) throw new Error('Porcentagem de 1 a 95.'); gat = tipo === 'alvo' ? agora * (1 + pc / 100) : agora * (1 - pc / 100); }
  else { gat = parseFloat(t); if (!(gat > 0)) throw new Error('Diga o preço (ex.: 120) ou a porcentagem (ex.: 10%).'); }
  if (tipo === 'alvo' && gat <= agora) throw new Error(`O alvo precisa ser maior que o preço de agora (${ECO.fmtPreco(agora)}).`);
  if (tipo !== 'alvo' && gat >= agora) throw new Error(`O gatilho precisa ser menor que o preço de agora (${ECO.fmtPreco(agora)}).`);
  let valor = null;
  if (tipo === 'compra') { valor = ECO.lerValor(valorTxt, u.wallet); if (!(valor > 0)) throw new Error('Diga quanto comprar (ex.: 5k).'); }
  else if (!(u.carteiraInvest?.[k]?.qtd > 0)) throw new Error(`Você não tem ${ECO.ATIVOS[k].nome} para vender.`);
  const o = { id: id4(), tipo, k, gatilho: gat, valor, criada: Date.now(), precoNaHora: agora };
  u.ordens.push(o); return o;
}
export function cancelar(u, id) { const n = (u.ordens || []).length; u.ordens = (u.ordens || []).filter(o => o.id !== String(id || '').toUpperCase()); if (u.ordens.length === n) throw new Error('Ordem não encontrada.'); }
export const abertas = (u) => (u?.ordens || []).filter(o => !o.feita);
export function textoOrdem(o) { const a = ECO.ATIVOS[o.k]; return `${NOMES[o.tipo].split(' ')[0]} *${o.id}* · ${a?.emoji || ''} ${a?.nome || o.k} — ${o.tipo === 'compra' ? `comprar ${fmt(o.valor)} quando chegar a ${ECO.fmtPreco(o.gatilho)}` : o.tipo === 'stop' ? `vender tudo se cair a ${ECO.fmtPreco(o.gatilho)}` : `vender tudo quando chegar a ${ECO.fmtPreco(o.gatilho)}`} (agora ${ECO.fmtPreco(ECO.preco(o.k))})`; }

/** confere todas as ordens; devolve os avisos [id, texto] */
export function conferir(econ) {
  const avisos = [];
  for (const [id, u] of Object.entries(econ.users || {})) {
    if (!u?.ordens?.length) continue;
    for (const o of u.ordens) {
      if (o.feita) continue;
      const p = ECO.preco(o.k), a = ECO.ATIVOS[o.k]; if (!a) { o.feita = 'ativo sumiu'; continue; }
      const bate = o.tipo === 'alvo' ? p >= o.gatilho : p <= o.gatilho; if (!bate) continue;
      try {
        if (o.tipo === 'compra') { if ((Number(u.wallet) || 0) < o.valor) { o.feita = 'sem saldo'; avisos.push([id, `🛒 Sua ordem ${o.id} (${a.nome}) chegou ao preço, mas você não tinha ${fmt(o.valor)} na carteira. Cancelei.`]); continue; } const r = ECO.investir(u, o.k, o.valor); o.feita = 'ok'; avisos.push([id, `🛒 *ORDEM EXECUTADA* (${o.id})\n\n${a.emoji} Comprei ${fmt(o.valor)} de ${a.nome} a ${ECO.fmtPreco(r.preco)}\n📦 ${r.qtd.toLocaleString('pt-BR', { maximumFractionDigits: 6 })} ${o.k}`]); }
        else { const r = ECO.resgatar(u, o.k, 'tudo'); o.feita = 'ok'; avisos.push([id, `${o.tipo === 'stop' ? '🛑' : '🎯'} *ORDEM EXECUTADA* (${o.id})\n\n${a.emoji} Vendi todo o seu ${a.nome} a ${ECO.fmtPreco(r.preco)}\n💵 Recebeu ${fmt(r.liquido)} · ${r.lucro >= 0 ? '📈 lucro' : '📉 prejuízo'} de ${fmt(Math.abs(r.lucro))}`]); }
      } catch (e) { o.feita = 'erro'; avisos.push([id, `⚠️ Não consegui executar a ordem ${o.id}: ${e.message}`]); }
    }
    u.ordens = u.ordens.filter(o => !o.feita);
  }
  return avisos;
}

/* ======================= NOTÍCIAS ======================= */
const BOAS = ['bateu recorde de vendas', 'fechou um contrato gigante', 'foi elogiada pelos grupos', 'ganhou um prêmio do reino', 'descobriu uma mina nova', 'virou febre entre os jogadores', 'recebeu um investidor misterioso'];
const RUINS = ['teve um escândalo', 'perdeu um contrato importante', 'sofreu um assalto de goblins', 'foi multada pela guarda do reino', 'teve um incêndio no estoque', 'perdeu clientes para a concorrência', 'está sendo investigada'];
export const noticias = () => lerJ(F_NOT, []);
export async function sortearNoticia(forcar = false) {
  const h = Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false }));
  if (!forcar && (h < 9 || h > 22 || Math.random() > 0.25)) return null;
  const DBm = await import('../../utils/database.js'); const EMP = await import('./empresas.js');
  const econ = DBm.loadEconomy();
  const emp = Object.entries(econ.users || {}).filter(([, u]) => u?.empresa?.acoes);
  const sim = Object.keys(ECO.ATIVOS).filter(k => !ECO.ATIVOS[k].real && !ECO.ATIVOS[k].fixo);
  const boa = Math.random() < 0.5, pct = (3 + Math.random() * 9) * (boa ? 1 : -1);
  let n;
  if (emp.length && Math.random() < 0.5) {
    const [, u] = emp[Math.floor(Math.random() * emp.length)]; const e = u.empresa;
    EMP.atualizar(e); const p0 = EMP.precoCota(e); e.acoes.preco = Math.max(1, pct >= 0 ? p0 * (1 + pct / 100) : p0 / (1 - pct / 100)); e.acoes.atualizado = Date.now(); EMP.ponto(e, e.acoes.preco, true);
    DBm.saveEconomy(econ);
    n = { t: Date.now(), alvo: e.nome, tipo: 'empresa', pct, texto: `${e.nome} ${boa ? BOAS[Math.floor(Math.random() * BOAS.length)] : RUINS[Math.floor(Math.random() * RUINS.length)]}` };
  } else {
    const k = sim[Math.floor(Math.random() * sim.length)]; if (!k) return null; ECO.choque(k, pct);
    n = { t: Date.now(), alvo: ECO.ATIVOS[k].nome, k, tipo: 'ativo', pct, texto: `${ECO.ATIVOS[k].nome}: ${boa ? 'mercado otimista, compradores em massa' : 'pânico no mercado, todo mundo vendendo'}` };
  }
  const l = [n, ...noticias()].slice(0, 40); try { fs.writeFileSync(F_NOT, JSON.stringify(l)); } catch { }
  try { const FIN = await import('./financas.js'); await FIN.anunciar(`📰 *NOTÍCIA DO MERCADO*\n\n${n.pct >= 0 ? '🟢' : '🔴'} ${n.texto}\n${n.pct >= 0 ? '▲' : '▼'} ${n.alvo} ${n.pct >= 0 ? '+' : ''}${n.pct.toFixed(1).replace('.', ',')}%\n\n💡 .bolsa · .investir`, 'noticias'); } catch { }
  return n;
}

export function iniciar() {
  if (global.__astaOrdensIniciado) return; global.__astaOrdensIniciado = true;
  let min = 0;
  const tique = async () => {
    min++;
    try {
      const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy();
      if (Object.values(econ.users || {}).some(u => u?.ordens?.some(o => !o.feita))) {
        const av = conferir(econ);
        if (av.length) { ECO.comContexto({ cmd: 'ordem', porNome: 'Ordem automática' }, () => DBm.saveEconomy(econ)); const sock = global.__nazunaSock; if (sock?.user) for (const [id, t] of av) await sock.sendMessage(id, { text: t }).catch(() => { }); }
      }
      if (min % 60 === 30) await sortearNoticia();
    } catch (e) { console.error('[ORDENS]', e.message); }
  };
  const t = setInterval(tique, 60e3); t.unref?.();
}
