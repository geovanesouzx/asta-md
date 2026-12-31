/**
 * ★彡 ASTA MD  彡★ — CARTEIRA COMPLETA DE CADA PESSOA
 * Junta tudo que rende: bolsa, poupança, CDBs, cotas de empresas e depósitos em bancos de jogadores.
 * Guarda a evolução de cada pessoa (a cada 15 min) para os gráficos do painel e da página pessoal,
 * e gera o link pessoal (token assinado — ninguém consegue adivinhar o de outra pessoa).
 */
import { afinar } from './bolsaEmp.js';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as FIN from './financas.js';
import * as EMP from './empresas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_SP = path.join(DIR, 'serie-pessoas.json'), F_SEG = path.join(DIR, 'link-segredo.txt');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };

/* ======================= RESUMO DA CARTEIRA ======================= */
export function portfolio(econ, id) {
  const u = econ?.users?.[id]; if (!u) return null;
  const bolsa = ECO.carteiraInvest(u).map(x => ({ k: x.k, nome: x.nome, cat: x.cat, cor: x.cor, sim: x.sim, qtd: x.qtd, custo: Math.round(x.custo), atual: Math.round(x.atual), lucro: Math.round(x.lucro), pct: x.pct, preco: ECO.preco(x.k) }));
  const pp = u.poupanca?.valor > 0 ? FIN.poupanca(u) : null;
  const cdbs = (u.cdbs || []).map(c => ({ id: c.id, valor: c.valor, taxa: c.taxa, dias: c.dias, inicio: c.inicio, fim: c.fim, rende: Math.floor(c.valor * c.taxa / 100), progresso: Math.min(1, (Date.now() - c.inicio) / ((c.fim - c.inicio) || 1)) }));
  const cotas = EMP.cotasDe(econ, id).map(c => ({ donoId: c.donoId, tk: c.e.acoes?.ticker || null, empresa: c.e.nome, tipo: c.e.tipo, qtd: c.qtd, preco: c.preco, valor: c.valor, custo: Math.round(u.cotasCusto?.[c.donoId] || c.valor), hist: afinar(c.e.acoes?.hist || [], 60) }));
  const depositos = [];
  for (const [donoId, d] of Object.entries(econ.users || {})) { const v = d?.empresa?.banco?.depositos?.[id]; if (v > 0) depositos.push({ donoId, banco: d.empresa.nome, valor: v, juros: d.empresa.banco.juros, semLiquidez: !!d.empresa.banco.semLiquidez }); }
  const tBolsa = bolsa.reduce((a, x) => a + x.atual, 0), cBolsa = bolsa.reduce((a, x) => a + x.custo, 0);
  const tCdb = cdbs.reduce((a, x) => a + x.valor, 0), tCotas = cotas.reduce((a, x) => a + x.valor, 0), cCotas = cotas.reduce((a, x) => a + x.custo, 0), tDep = depositos.reduce((a, x) => a + x.valor, 0);
  const tPoup = pp?.valor || 0, tRobo = Math.max(0, Math.floor(Number(u.robo?.aplicado) || 0));
  const total = tBolsa + tPoup + tCdb + tCotas + tDep + tRobo;
  /* v10.99.1: todo o dinheiro da pessoa, conta por conta (contas, bancos de jogadores, investimentos e caixa das empresas) */
  const tEmp = EMP.todasDe(u).reduce((a, e) => a + Math.max(0, Math.floor(Number(e.caixa) || 0)), 0);
  const partes = [['carteira', 'Carteira', Math.floor(Number(u.wallet) || 0)], ['banco', 'ASTABANK', Math.floor(Number(u.bank) || 0)], ...depositos.map(d => ['dep', d.banco, Math.floor(d.valor)]),
    ['poupanca', 'Poupança e caixinhas', Math.floor(tPoup)], ['cdb', 'CDB', Math.floor(tCdb)], ['bolsa', 'Bolsa', Math.floor(tBolsa)], ['cotas', 'Cotas de empresas', Math.floor(tCotas)], ['robo', 'Robô investidor', tRobo], ['empresas', 'Caixa das empresas', tEmp]]
    .filter(([k, , v]) => v > 0 || k === 'carteira' || k === 'banco');
  const somaTudo = partes.reduce((a, x) => a + x[2], 0), deve = Math.max(0, Math.floor(Number(u.divida?.valor) || 0));
  const dinheiro = { total: somaTudo, deve, liquido: somaTudo - deve, contas: partes.filter(x => ['carteira', 'banco', 'dep'].includes(x[0])).reduce((a, x) => a + x[2], 0), investido: tBolsa + tPoup + tCdb + tCotas + tRobo, partes };
  const emp = u.empresa ? EMP.atualizar(u.empresa) : null;
  return {
    id, ...ECO.quem(id),
    carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0, divida: Number(u.divida?.valor) || 0,
    patrimonio: ECO.patrimonio(u), score: ECO.scoreDe(u),
    total, custoBolsa: cBolsa, lucroBolsa: tBolsa - cBolsa, lucroCotas: tCotas - cCotas,
    alocacao: [['Bolsa', tBolsa, '#338ced'], ['Poupança', tPoup, '#e76624'], ['CDB', tCdb, '#00a888'], ['Cotas', tCotas, '#d28e05'], ['Bancos', tDep, '#e24d8b'], ['Robô', tRobo, '#7a5c99']].filter(x => x[1] > 0),
    dinheiro,
    robo: tRobo > 0 ? { valor: tRobo, rendeu: Math.floor(Number(u.robo?.rendeu) || 0) } : null, bolsa, poupanca: pp ? { valor: pp.valor, rendeu: pp.rendeu || 0, taxaDia: FIN.cfg().poupancaDia } : null, cdbs, cotas, depositos,
    empresa: emp ? { nome: emp.nome, tipo: emp.tipo, nivel: emp.nivel, caixa: emp.caixa, valor: EMP.valorEmpresa(emp), lucroHora: EMP.lucroHora(emp), naBolsa: !!emp.acoes, precoCota: emp.acoes ? EMP.precoCota(emp) : null, banco: EMP.ehBanco(emp) ? { juros: emp.banco?.juros || 0, depositos: EMP.totalDepositos(emp) } : null } : null
  };
}
const CMDS_INVEST = /^(investir|resgatar|vender|comprar|poupanca|cdb|comprarcota|vendercota|depositarbanco|sacarbanco|empresa|coletar|coletadivida|dividendos)/;
export function operacoes(id, dias = 30) { try { return ECO.movimentos({ id, dias, limite: 400 }).filter(m => CMDS_INVEST.test(m.cmd || '')).slice(0, 80).map(m => ({ t: m.t, cmd: m.cmd, delta: m.delta, campo: m.campo })); } catch { return []; } }

/* ======================= EVOLUÇÃO (a cada 15 min) ======================= */
const SP = global.__astaSerieP || (global.__astaSerieP = { d: null });
const serieP = () => SP.d || (SP.d = lerJ(F_SP, {}));
export function amostrar(econ) {
  const d = serieP(), agora = Date.now(), corte2d = agora - 2 * 864e5, corte = agora - 30 * 864e5;
  for (const id of Object.keys(econ.users || {})) {
    const p = portfolio(econ, id); if (!p || !(p.total > 0 || d[id])) continue;
    const l = d[id] = d[id] || []; l.push([agora, Math.round(p.total), Math.round(p.patrimonio)]);
    // mais de 2 dias: guarda só 1 ponto por hora; mais de 30 dias: apaga
    const novo = []; let ultHora = -1;
    for (const pt of l) { if (pt[0] < corte) continue; if (pt[0] < corte2d) { const h = Math.floor(pt[0] / 36e5); if (h === ultHora) continue; ultHora = h; } novo.push(pt); }
    d[id] = novo;
    if (!(p.total > 0) && novo.every(x => !x[1])) delete d[id];
  }
  try { fs.writeFileSync(F_SP + '.tmp', JSON.stringify(d)); fs.renameSync(F_SP + '.tmp', F_SP); } catch { }
}
export function serieDe(id, periodo = '7d') {
  const ms = { '24h': 864e5, '7d': 7 * 864e5, '30d': 30 * 864e5 }[periodo] || 7 * 864e5;
  return (serieP()[id] || []).filter(p => p[0] >= Date.now() - ms);
}
export function iniciar() {
  if (global.__astaPortIniciado) return; global.__astaPortIniciado = true;
  const tique = async () => { try { const DBm = await import('../../utils/database.js'); amostrar(DBm.loadEconomy()); } catch (e) { console.error('[CARTEIRA]', e.message); } };
  setTimeout(tique, 90e3).unref?.(); const t = setInterval(tique, 15 * 60e3); t.unref?.();
}

/* ======================= LINK PESSOAL ======================= */
function segredo() {
  try { const s = fs.readFileSync(F_SEG, 'utf-8').trim(); if (s.length >= 32) return s; } catch { }
  const s = crypto.randomBytes(32).toString('hex'); try { fs.writeFileSync(F_SEG, s); } catch { } return s;
}
const b64 = (s) => Buffer.from(s).toString('base64url');
export function tokenDe(id) { const i = b64(id); return `${i}.${crypto.createHmac('sha256', segredo()).update(id).digest('base64url').slice(0, 22)}`; }
export function idDoToken(tok) {
  const [i, sig] = String(tok || '').split('.'); if (!i || !sig) return null;
  let id; try { id = Buffer.from(i, 'base64url').toString(); } catch { return null; }
  const certo = crypto.createHmac('sha256', segredo()).update(id).digest('base64url').slice(0, 22);
  if (sig.length !== certo.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(certo))) return null;
  return id;
}
/** troca o segredo: todos os links antigos param de funcionar */
export function renovarLinks() { try { fs.writeFileSync(F_SEG, crypto.randomBytes(32).toString('hex')); } catch { } }
