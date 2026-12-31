/**
 * ★彡 ASTA MD 彡★ — COLETA DE DÍVIDAS
 * Tira o que a pessoa deve direto do dinheiro dela, sem pedir confirmação a ninguém.
 *  - Na mão: o dono coleta de todos ou de uma pessoa (painel, aba Dívidas, ou .coletardividas).
 *  - Sozinha: de tempos em tempos coleta as dívidas vencidas (ou todas, se o dono escolher).
 * Ordem: carteira, banco, poupança, caixa das empresas e, se ligado, investimentos.
 * Sempre deixa uma reserva na carteira, respeita o seguro patrimônio (só alcança metade) e avisa a pessoa.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as PARC from './parcelado.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'coleta-dividas.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
export const PADRAO = { automatica: true, quem: 'vencidas', cadaH: 1, reserva: 2000, carteira: true, banco: true, poupanca: true, empresa: false, investimentos: false, avisar: true };
export const CAMPOS = {
  automatica: ['bool', 'Coletar sozinho', 'Tira o que está vencido sem pedir confirmação à pessoa'],
  quem: ['sel', 'De quem coletar', 'Na coleta automática', [['vencidas', 'Só dívidas vencidas'], ['todas', 'Todas as dívidas']]],
  cadaH: ['num', 'Coletar a cada (horas)', 'De 1 a 168'],
  reserva: ['num', 'Deixar na carteira', 'A coleta nunca zera a pessoa: sobra pelo menos isso'],
  carteira: ['bool', 'Tirar da carteira', ''], banco: ['bool', 'Tirar do banco', ''], poupanca: ['bool', 'Tirar da poupança', ''],
  empresa: ['bool', 'Tirar do caixa das empresas', ''], investimentos: ['bool', 'Vender investimentos', 'Vende só o necessário, a partir do maior'],
  avisar: ['bool', 'Avisar a pessoa no privado', 'Diz quanto saiu e de onde']
};
export const FONTES = ['carteira', 'banco', 'poupanca', 'empresa', 'investimentos'];
export const NOMES = { carteira: 'carteira', banco: 'banco', poupanca: 'poupança', empresa: 'caixa da empresa', investimentos: 'investimentos' };
let E = null; const est = () => E || (E = { cfg: {}, ultima: 0, total: 0, hist: [], ...lerJ(F, {}) });
const salvar = () => { try { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify(est())); } catch (e) { console.error('[COLETA]', e.message); } };
export const cfg = () => ({ ...PADRAO, ...est().cfg });
export function salvarCfg(p) {
  const c = est().cfg; for (const [k, v] of Object.entries(p || {})) {
    if (!(k in PADRAO)) throw new Error('Ajuste inválido.');
    if (typeof PADRAO[k] === 'boolean') c[k] = v === true || v === 'true';
    else if (k === 'quem') { if (!['vencidas', 'todas'].includes(v)) throw new Error('Escolha vencidas ou todas.'); c.quem = v; }
    else if (k === 'reserva') { const n = String(v).trim() === '0' ? 0 : ECO.lerValor(String(v)); if (!(n >= 0 && Number.isFinite(n))) throw new Error('Valor inválido. Exemplo: 2 mil.'); c.reserva = n; }
    else { const n = Number(String(v).replace(',', '.')); if (!(n >= 1 && n <= 168)) throw new Error('Use de 1 a 168 horas.'); c[k] = n; }
  }
  salvar(); return cfg();
}
export const vencida = (u, agora = Date.now()) => { const d = u?.divida; if (!(Number(d?.valor) > 0)) return false; if (d.plano) return (PARC.estado(u, agora)?.valorAtrasado || 0) > 0; return !!d.negativado || (d.vence > 0 && d.vence <= agora); };
const num = (v) => Math.max(0, Math.floor(Number(v) || 0));

/** quanto dá para tirar e de onde, sem mexer em nada. quem: 'vencidas' (no parcelado, só as parcelas atrasadas) ou 'todas' */
export function calcular(u, { quem = 'todas', fontes = FONTES.filter(f => cfg()[f]), reserva = cfg().reserva } = {}) {
  const deve = num(u?.divida?.valor), de = {}; if (!deve || (quem === 'vencidas' && !vencida(u))) return { deve, alvo: 0, pago: 0, de };
  const alvo = quem === 'vencidas' && u.divida.plano ? Math.min(deve, Math.ceil(PARC.estado(u).valorAtrasado)) : deve; let falta = alvo;
  const seguro = u.seguro?.ate > Date.now() && ['patrimonio', 'completo'].includes(u.seguro.plano), parte = seguro ? .5 : 1, pega = (f, tem) => { const t = Math.min(falta, Math.floor(num(tem) * parte)); if (t > 0) { de[f] = (de[f] || 0) + t; falta -= t; } return t; };
  if (fontes.includes('carteira')) pega('carteira', num(u.wallet) - num(reserva));
  if (fontes.includes('banco')) pega('banco', u.bank);
  if (fontes.includes('poupanca')) pega('poupanca', u.poupanca?.valor);
  if (fontes.includes('empresa')) for (const e of EMP.todasDe(u)) { if (EMP.ehBanco(e)) continue; pega('empresa', e.caixa); } // caixa de banco é dinheiro dos clientes
  if (fontes.includes('investimentos') && !seguro) pega('investimentos', ECO.valorInvestido(u) * (1 - (Number(ECO.cfg().taxaInvestPct) || 0) / 100) * .999);
  return { deve, alvo, pago: alvo - falta, de };
}
/** coleta de uma pessoa. Não pede confirmação */
export function coletarDe(u, o = {}) {
  ECO.aplicarJuros(u); const p = calcular(u, o); if (!(p.pago > 0)) return { ...p, resta: p.deve, quitou: false };
  const de = {}; let pago = 0; const soma = (f, v) => { if (v > 0) { de[f] = (de[f] || 0) + v; pago += v; } };
  if (p.de.carteira) { u.wallet -= p.de.carteira; soma('carteira', p.de.carteira); }
  if (p.de.banco) { u.bank -= p.de.banco; soma('banco', p.de.banco); }
  if (p.de.poupanca) { u.poupanca.valor -= p.de.poupanca; soma('poupanca', p.de.poupanca); }
  if (p.de.empresa) { let f = p.de.empresa; for (const e of EMP.todasDe(u)) { if (EMP.ehBanco(e) || f <= 0) continue; const t = Math.min(f, num(e.caixa)); e.caixa -= t; f -= t; soma('empresa', t); } }
  if (p.de.investimentos) { // vende só o necessário, começando pelo maior
    let f = p.de.investimentos; const tx = 1 - (Number(ECO.cfg().taxaInvestPct) || 0) / 100, l = Object.keys(u.carteiraInvest || {}).filter(k => ECO.ATIVOS[k] && u.carteiraInvest[k].qtd > 0).sort((a, b) => u.carteiraInvest[b].qtd * ECO.preco(b) - u.carteiraInvest[a].qtd * ECO.preco(a));
    for (const k of l) { if (f <= 0) break; const q = u.carteiraInvest[k].qtd, precisa = (f + 2) / (ECO.preco(k) * tx); try { const r = ECO.resgatar(u, k, precisa >= q ? 'tudo' : precisa), t = Math.min(f, r.liquido); u.wallet -= t; f -= t; soma('investimentos', t); } catch { } }
  }
  const atras = !!u.divida.negativado; u.divida.valor = Math.max(0, num(u.divida.valor) - pago); const quitou = u.divida.valor <= 0;
  if (quitou) { ECO.limparNome(u); try { ECO.mudarScore(u, 10, atras ? 'dívida coletada (atrasada)' : 'dívida coletada'); } catch { } } else { ECO.registrarCobranca(u); if (u.divida.plano) PARC.atualizar(u); }
  return { ...p, de, pago, quitou, resta: quitou ? 0 : u.divida.valor };
}
/** coleta de várias pessoas. ids = null pega todo mundo */
export function coletar(econ, { ids = null, por = 'Dono', ...o } = {}) {
  const r = { n: 0, quitados: 0, total: 0, semSaldo: 0, devedores: 0, l: [] };
  for (const [id, u] of ids ? ids.map(i => [i, econ.users?.[i]]) : Object.entries(econ.users || {})) {
    if (!(Number(u?.divida?.valor) > 0)) continue; ECO.aplicarJuros(u); if (o.quem === 'vencidas' && !vencida(u)) continue; r.devedores++;
    const x = coletarDe(u, o); if (!(x.pago > 0)) { r.semSaldo++; continue; } r.n++; r.total += x.pago; if (x.quitou) r.quitados++; r.l.push({ id, ...x });
  }
  if (r.n) { const e = est(); e.total = (e.total || 0) + r.total; e.hist = [{ t: Date.now(), por, n: r.n, quitados: r.quitados, total: r.total }, ...(e.hist || [])].slice(0, 30); salvar(); }
  return r;
}
/** soma do que daria para coletar agora, para mostrar antes */
export function previa(econ, o = {}) { const r = { n: 0, total: 0, devedores: 0, deve: 0, de: {} }; for (const u of Object.values(econ.users || {})) { if (!(Number(u?.divida?.valor) > 0)) continue; ECO.aplicarJuros(u); if (o.quem === 'vencidas' && !vencida(u)) continue; const p = calcular(u, o); r.devedores++; r.deve += p.alvo; if (p.pago > 0) { r.n++; r.total += p.pago; for (const [f, v] of Object.entries(p.de)) r.de[f] = (r.de[f] || 0) + v; } } return r; }
export const deOnde = (de) => Object.entries(de).filter(([, v]) => v > 0).map(([f, v]) => `• ${NOMES[f].charAt(0).toUpperCase() + NOMES[f].slice(1)}: ${ECO.fmt(v)}`).join('\n');
export const textoAviso = (x) => `💳 *Sua dívida foi coletada*\n\nSaíram *${ECO.fmt(x.pago)}*:\n${deOnde(x.de)}\n\n${x.quitou ? '✅ Dívida quitada. Seu nome está limpo!' : `Você ainda deve *${ECO.fmt(x.resta)}*.`}`;
/** avisa cada pessoa no privado, uma de cada vez */
export function avisar(l, { auto = false } = {}) {
  if (!cfg().avisar || !l.length) return; const E_ = est(); E_.avisos = E_.avisos || {}; const ag = Date.now(); for (const k of Object.keys(E_.avisos)) if (ag - E_.avisos[k] > 864e5) delete E_.avisos[k];
  const m = l.filter(x => !auto || x.quitou || !(ag - (E_.avisos[x.id] || 0) < 12 * 36e5)); for (const x of m) E_.avisos[x.id] = ag; salvar(); // na automática, no máximo 1 aviso a cada 12 h por pessoa (e sempre quando quita)
  (async () => { for (const x of m) { const so = global.__nazunaSock; if (!so?.user) return; try { await so.sendMessage(x.id, { text: textoAviso(x) }); } catch { } await new Promise(r => setTimeout(r, 2000)); } })();
}
export const estado = () => { const e = est(), c = cfg(); return { cfg: c, ultima: e.ultima, proxima: c.automatica ? (e.ultima || Date.now()) + c.cadaH * 36e5 : 0, total: e.total || 0, hist: (e.hist || []).slice(0, 15) }; };
export async function rodar() {
  const c = cfg(), e = est(); if (!c.automatica || Date.now() - (e.ultima || 0) < c.cadaH * 36e5 - 3e4) return null;
  const DBm = await import('../../utils/database.js'), econ = DBm.loadEconomy(); e.ultima = Date.now(); const r = coletar(econ, { quem: c.quem, por: 'Automática' }); salvar();
  if (r.n) { ECO.comContexto({ cmd: 'coletadivida', porNome: 'Coleta automática de dívidas' }, () => DBm.saveEconomy(econ)); avisar(r.l, { auto: true }); console.log(`💳 Coleta de dívidas: ${ECO.fmt(r.total)} de ${r.n} pessoa(s)`); } return r;
}
export function iniciar() { if (global.__astaColetaDiv) return; global.__astaColetaDiv = true; const f = () => rodar().catch(e => console.error('[COLETA]', e.message)); setTimeout(f, 90e3).unref?.(); setInterval(f, 60e3).unref?.(); }
