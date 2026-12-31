/**
 * ★彡 ASTA MD 彡★ — IA DO ASTABANK, o banco central (refeita do zero na v10.99)
 *
 * O que ela faz, sem nunca apostar o dinheiro do cofre:
 *  • Inflação: mantém o índice de preços perto da meta, com ajustes pequenos.
 *  • Juros (Selic): sobe os juros dos empréstimos quando a inflação passa da meta e baixa quando fica abaixo.
 *  • Cofre: guarda uma reserva (uma parte de todo o dinheiro do bot). Se o cofre cair abaixo dela, emite o que falta,
 *    no máximo uma vez a cada 6 horas e só com a inflação dentro da meta. É desse cofre que sai o rendimento dos robôs.
 *  • Impostos: uma vez por dia coleta o imposto das pessoas e o das empresas (as empresas pagam com o lucro, nunca
 *    com o dinheiro que o dono pôs no caixa).
 *  • Dívidas: quem está negativado e tem dinheiro no banco paga a dívida sozinho; juros de dívida acima do máximo baixam.
 *  • Taxa do Pix e limite de empréstimo acompanham a inflação. Auxílio opcional para quem está quebrado.
 * Ela não compra nada na bolsa, não segura preços e não compra cotas de empresas (isso dava prejuízo).
 *
 * GUARDIÃ (v10.99.1): a cada 10 minutos ela confere tudo — contas, bancos de jogadores, empresas, robôs, gestores e bolsa.
 * Regra de ouro: ela NUNCA tira dinheiro de ninguém. Só conserta valor quebrado (NaN, infinito), devolve dinheiro preso
 * (robô vencido, aplicado acima do teto) e cobre buracos (banco de jogador com caixa negativo) com o cofre.
 * Na inflação ela só segura a subida dos preços: não derruba os preços que já estão valendo.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as TES from './tesouro.js';
import * as AGR from './agrupar.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CFG = path.join(DIR, 'ia-astabank.json');
const F_EST = path.join(DIR, 'ia-astabank-v2.json');
const F_VELHO = path.join(DIR, 'ia-astabank-estado.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2)); };
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const ab = (v) => ECO.abrev(Math.round(Number(v) || 0));
const num = (v) => Number(v) || 0;
const DIA = 864e5;
const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaSP = () => Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' })) % 24;
const v1 = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

export const PADRAO = {
  ligado: true,
  inflacao: true, metaIndice: 1, faixaPct: 5, passoPct: 3,
  selic: true, jurosMin: 1, jurosMax: 8,
  emitir: true, reservaPct: 3, reserva: 5e6,
  impostos: true, impostosHora: 12, empresas: true,
  debito: true, regularDividas: true,
  taxas: true, pixMin: 5, pixMax: 20, credito: true,
  estimulo: false, estimuloValor: 5000, estimuloLimite: 2000,
  relatorio: false, relatorioHora: 21,
  guardia: true, bancosJog: true, robosGest: true, bolsa: true
};
export const CAMPOS = {
  ligado: ['bool', 'IA ligada'],
  inflacao: ['bool', 'Controla a inflação'], metaIndice: ['num', 'Meta do índice de preços (1 = preços originais)'], faixaPct: ['num', 'Tolerância da meta (%)'], passoPct: ['num', 'Ajuste máximo por vez (%)'],
  selic: ['bool', 'Mexe nos juros dos empréstimos (Selic)'], jurosMin: ['num', 'Juros mínimo (% ao dia)'], jurosMax: ['num', 'Juros máximo (% ao dia)'],
  emitir: ['bool', 'Emite moeda quando o cofre fica abaixo da reserva'], reservaPct: ['num', 'Reserva do cofre (% de todo o dinheiro do bot)'], reserva: ['num', 'Reserva mínima do cofre'],
  impostos: ['bool', 'Coleta o imposto das pessoas todo dia'], impostosHora: ['num', 'Hora da coleta diária'], empresas: ['bool', 'Cobra o imposto das empresas todo dia'],
  debito: ['bool', 'Débito automático: negativado paga a dívida com o saldo no banco'], regularDividas: ['bool', 'Baixa juros de dívida acima do máximo'],
  taxas: ['bool', 'Taxa do Pix acompanha a inflação'], pixMin: ['num', 'Taxa do Pix mínima (%)'], pixMax: ['num', 'Taxa do Pix máxima (%)'], credito: ['bool', 'Limite de empréstimo acompanha a inflação'],
  estimulo: ['bool', 'Auxílio diário para jogadores quebrados'], estimuloValor: ['num', 'Valor do auxílio'], estimuloLimite: ['num', 'Quem tem menos que isso recebe'],
  relatorio: ['bool', 'Relatório diário no privado do dono'], relatorioHora: ['num', 'Hora do relatório'],
  guardia: ['bool', 'Guardiã: confere e conserta contas e empresas a cada 10 min (nunca tira dinheiro)'], bancosJog: ['bool', 'Cuida dos bancos de jogadores (juros, depósitos e caixa)'],
  robosGest: ['bool', 'Cuida dos robôs e gestores (devolve dinheiro preso)'], bolsa: ['bool', 'Cuida da bolsa (liga a IA da Bolsa e corta tombos)']
};
const CC = { t: 0, v: null };
export const cfg = () => { if (CC.v && Date.now() - CC.t < 2000) return CC.v; const j = lerJ(F_CFG, {}); const c = { ...PADRAO }; for (const k of Object.keys(PADRAO)) if (k in j) c[k] = j[k]; CC.v = c; CC.t = Date.now(); return c; };
export function salvarCfg(p) {
  const a = { ...cfg() };
  for (const [k, v] of Object.entries(p || {})) {
    if (!(k in PADRAO)) continue;
    if (typeof PADRAO[k] === 'boolean') a[k] = v === true || v === 'true' || v === 'on' || v === 1;
    else { const n = ['reserva', 'estimuloValor', 'estimuloLimite'].includes(k) ? ECO.lerValor(v, 0) : Number(String(v).replace(',', '.')); if (!Number.isFinite(n) || n < 0) throw new Error(`${CAMPOS[k]?.[1] || k}: valor inválido.`); a[k] = n; }
  }
  a.metaIndice = Math.max(0.2, Math.min(50, a.metaIndice)); a.reservaPct = Math.max(0, Math.min(50, a.reservaPct)); a.impostosHora = Math.max(0, Math.min(23, Math.round(a.impostosHora)));
  if (a.jurosMin > a.jurosMax) [a.jurosMin, a.jurosMax] = [a.jurosMax, a.jurosMin];
  gravarJ(F_CFG, a); CC.v = null; return a;
}
let MEM = null;
export const estado = () => { if (MEM) return MEM; MEM = { log: [], stats: { emitido: 0, impostos: 0, empresas: 0, ajustes: 0, estimulos: 0, debitos: 0, desde: Date.now() }, ult: {}, ...lerJ(F_EST, {}) }; return MEM; };
const salvarEst = () => { const e = estado(); e.log = (e.log || []).slice(-150); gravarJ(F_EST, e); };
const logar = (txt, tipo = 'info') => { const E = estado(); E.log = [...(E.log || []), [Date.now(), txt, tipo]].slice(-150); };

/* ---------------- números da economia ---------------- */
let MASSA = { t: 0, v: 0 };
/** todo o dinheiro dos jogadores (carteira, banco, poupança, robô) + cofre, guardado por 10 min */
export function massa(econ) {
  if (Date.now() - MASSA.t < 10 * 6e4 && MASSA.v) return MASSA.v; let v = num(econ.treasury);
  for (const u of Object.values(econ.users || {})) { if (!u || typeof u !== 'object') continue; v += Math.max(0, num(u.wallet)) + Math.max(0, num(u.bank)) + Math.max(0, num(u.poupanca?.valor)) + Math.max(0, num(u.robo?.aplicado)); }
  MASSA = { t: Date.now(), v }; return v;
}
export const reservaAlvo = (econ) => Math.max(cfg().reserva * inf(), massa(econ) * cfg().reservaPct / 100);
const difInfl = () => (inf() / (num(cfg().metaIndice) || 1) - 1) * 100;
/** quanto o índice de preços subiu nas últimas 24 h (%) */
function subida24h() { try { const ant = ECO.idxEm(Date.now() - DIA); return ant > 0 ? (inf() / ant - 1) * 100 : 0; } catch { return 0; } }

/* ---------------- guardiã: confere e conserta sem nunca tirar dinheiro ---------------- */
const ok = (v) => Number.isFinite(Number(v));
export function guardia(econ) {
  const C = cfg(), f = { contas: 0, bancos: 0, juros: 0, buraco: 0, empresas: 0, robos: 0, devolvido: 0, gestores: 0 }; let ROB = global.__astaROB, EMPm = EMP;
  if (!ok(econ.treasury) || econ.treasury < 0) { econ.treasury = 0; f.contas++; }
  for (const [id, u] of Object.entries(econ.users || {})) {
    if (!u || typeof u !== 'object') continue;
    for (const k of ['wallet', 'bank']) if (!ok(u[k])) { u[k] = 0; f.contas++; }
    if (u.poupanca && !ok(u.poupanca.valor)) { u.poupanca.valor = 0; f.contas++; }
    for (const e of EMPm.todasDe(u)) {
      if (!ok(e.caixa)) { e.caixa = 0; f.empresas++; } if (!ok(e.aporte) || e.aporte < 0) { e.aporte = 0; f.empresas++; } else if (e.aporte > Math.max(0, e.caixa)) { e.aporte = Math.max(0, e.caixa); f.empresas++; }
      if (C.robosGest && e.bonusGestor != null && !(ROB?.gestorAtivo?.(u) && u.gestor?.ligado !== false)) { delete e.bonusGestor; delete e.horasGestor; delete e.descGestor; delete e.bonusGestorAte; f.gestores++; }
      if (C.bancosJog && EMPm.ehBanco(e) && e.banco) {
        const b = e.banco; if (num(b.juros) > EMPm.JUROS_MAX) { b.juros = EMPm.JUROS_MAX; f.juros++; } if (!ok(b.juros) || b.juros < 0) { b.juros = 0; f.juros++; }
        for (const [cid, v] of Object.entries(b.depositos || {})) if (!ok(v) || v < 1) { delete b.depositos[cid]; f.bancos++; } else if (!econ.users[cid]) { /* cliente sumiu: guarda como está */ }
        if (e.caixa < 0) { const v = Math.ceil(-e.caixa); e.caixa = 0; econ.treasury = num(econ.treasury) - v; f.buraco += v; try { TES.registrar('socorroBanco', -v, `cobriu o caixa negativo do ${e.nome}`); } catch { } }
      }
    }
    if (C.robosGest && u.robo && ROB) {
      const R = u.robo; if (!ok(R.aplicado) || R.aplicado < 0) { R.aplicado = 0; f.robos++; }
      if (R.aplicado > 0 && !ROB.roboAtivo(u)) { u.bank = num(u.bank) + Math.floor(R.aplicado); f.devolvido += Math.floor(R.aplicado); R.aplicado = 0; R.encerrado = true; f.robos++; }
      else if (R.aplicado > 0 && ROB.PLANOS_ROBO[R.plano]) { const teto = ROB.tetoRobo(R.plano); if (R.aplicado > teto * 1.001) { const x = Math.floor(R.aplicado - teto); R.aplicado = teto; u.bank = num(u.bank) + x; f.devolvido += x; f.robos++; } }
    }
    if (C.robosGest && u.gestor && num(u.gestor.verba) > 0 && ROB && !ROB.gestorAtivo(u)) { u.bank = num(u.bank) + Math.floor(u.gestor.verba); f.devolvido += Math.floor(u.gestor.verba); u.gestor.verba = 0; f.gestores++; }
    void id;
  }
  if (econ.treasury < 0) econ.treasury = 0;
  return f;
}

/* ---------------- tarefas ---------------- */
function cobrarEmpresas(econ) {
  let n = 0, tot = 0;
  for (const u of Object.values(econ.users || {})) for (const e0 of EMP.todasDe(u)) {
    const e = EMP.atualizar(e0); const v = EMP.alvaraDevido(e); if (!(v > 0)) continue;
    const lucro = Math.max(0, Math.floor(num(e.caixa) - num(e.aporte))); const doCaixa = Math.min(v, lucro); e.caixa -= doCaixa; let pago = doCaixa;
    const daCart = Math.min(v - pago, Math.max(0, Math.floor(num(u.wallet)))); u.wallet -= daCart; pago += daCart;
    e.impostoDevido = v - pago; e.ultimoAlvara = Date.now(); e.impostoPago = num(e.impostoPago) + pago; econ.treasury = num(econ.treasury) + pago;
    if (pago > 0) { try { TES.registrar('impostoEmpresa', pago, e.nome); } catch { } n++; tot += pago; }
  }
  return { n, tot };
}

/** uma rodada (o relógio chama a cada minuto). Devolve { feito: [textos], infl: % de ajuste da inflação ou null } */
export function rodada(econ, { forcar = false } = {}) {
  const C = cfg(), E = estado(), feito = [], ag = Date.now(); let infl = null;
  if (!C.ligado && !forcar) return { feito, infl };
  const dif = difInfl();
  // 1) inflação (no máximo 1 ajuste por hora): segura a subida das últimas 24 h e só sobe os preços se estiverem abaixo da meta.
  //    Nunca derruba os preços que já estão valendo (isso diminuiria salários e ganhos de todo mundo)
  if (C.inflacao && (forcar || ag - num(E.ult.infl) > 36e5)) {
    const sub = subida24h(); let x = 0;
    if (sub > 1) x = -Math.min(C.passoPct, sub / 2); else if (dif < -C.faixaPct) x = Math.min(C.passoPct, -dif / 2);
    x = Math.round(x * 10) / 10; if (Math.abs(x) >= 0.1) { infl = x; E.ult.infl = ag; }
  }
  // 0) guardiã (a cada 10 min)
  if (C.guardia && (forcar || ag - num(E.ult.guardia) > 10 * 6e4)) {
    E.ult.guardia = ag; const g = guardia(econ); E.stats.consertos = num(E.stats.consertos) + Object.values(g).filter(Number.isFinite).reduce((a, b) => a + (b > 0 ? 1 : 0), 0);
    const l = []; if (g.contas) l.push(`${g.contas} conta(s) com valor quebrado`); if (g.empresas) l.push(`${g.empresas} caixa(s) de empresa`); if (g.juros) l.push(`juros de ${g.juros} banco(s) acima do máximo`); if (g.bancos) l.push(`${g.bancos} depósito(s) inválido(s)`); if (g.gestores) l.push(`${g.gestores} bônus de gestor vencido`); if (g.robos) l.push(`${g.robos} robô(s)`);
    if (l.length) feito.push([`🛡️ Guardiã consertou: ${l.join(', ')}`, 'cofre']);
    if (g.devolvido) feito.push([`↩️ Devolveu ${ab(g.devolvido)} preso em robôs e gestores vencidos para o banco das pessoas`, 'cofre']);
    if (g.buraco) feito.push([`🏦 Cobriu ${ab(g.buraco)} de caixa negativo de bancos de jogadores com o cofre`, 'cofre']);
  }
  // 0b) bolsa: mantém a IA da Bolsa ligada e corta tombo coletivo (a cada 30 min)
  if (C.bolsa && (forcar || ag - num(E.ult.bolsa) > 30 * 6e4)) {
    E.ult.bolsa = ag; const IB = global.__astaIaBolsaMod;
    if (IB) { try { if (!IB.cfg().ligado) { IB.salvarCfg({ ligado: true }); feito.push(['📈 Ligou a IA da Bolsa de novo', 'juros']); }
      const l = ECO.cotacoes().filter(q => !q.fixo), caindo = l.filter(q => q.var24h < -5).length; if (l.length > 8 && caindo / l.length > .6) { IB.cortarTombo?.(); feito.push([`📉 ${caindo} de ${l.length} ativos caindo mais de 5%: pediu para a IA da Bolsa cortar parte das quedas`, 'juros']); } } catch { } }
  }
  // 2) juros dos empréstimos (a cada 3 h)
  if (C.selic && (forcar || ag - num(E.ult.selic) > 3 * 36e5)) {
    E.ult.selic = ag; const j0 = num(ECO.cfg().jurosDia) || 2; let j = j0;
    if (dif > C.faixaPct) j = Math.min(C.jurosMax, j0 + 0.25); else if (dif < -C.faixaPct) j = Math.max(C.jurosMin, j0 - 0.25); else j = Math.max(C.jurosMin, Math.min(C.jurosMax, j0));
    j = Math.round(j * 100) / 100; if (j !== j0) { ECO.salvarCfg({ jurosDia: j }); E.stats.ajustes++; feito.push([`🏛️ ${j > j0 ? 'Subiu' : 'Baixou'} os juros dos empréstimos: ${v1(j0)}% → ${v1(j)}% ao dia (inflação ${dif >= 0 ? '+' : ''}${v1(dif)}%)`, 'juros']); }
  }
  // 3) reserva do cofre (emite no máximo a cada 6 h, só com a inflação na meta)
  const res = reservaAlvo(econ), cofre = num(econ.treasury);
  if (C.emitir && cofre < res && dif <= C.faixaPct && (forcar || ag - num(E.ult.emitiu) > 6 * 36e5)) {
    const v = Math.ceil(res - cofre); econ.treasury = cofre + v; E.ult.emitiu = ag; E.stats.emitido += v;
    try { TES.registrar('emissao', v, 'IA do ASTABANK repôs a reserva'); } catch { } feito.push([`🖨️ Emitiu ${ab(v)} para repor a reserva do cofre (${ab(res)})`, 'cofre']);
  }
  // 4) impostos e auxílio (1x por dia, a partir da hora escolhida)
  if (E.ult.diaImp !== hojeSP() && horaSP() >= C.impostosHora) {
    E.ult.diaImp = hojeSP();
    if (C.impostos) { try { const IMP = global.__astaIMP; if (IMP?.coletarTodos) { const r = IMP.coletarTodos(econ); if (r.total > 0) { E.stats.impostos += r.total; feito.push([`🧾 Coletou ${ab(r.total)} de imposto de ${r.n} pessoa(s)`, 'imposto']); } } } catch (e) { console.error('[IA BANCO] impostos', e.message); } }
    if (C.empresas) { const r = cobrarEmpresas(econ); if (r.tot > 0) { E.stats.empresas += r.tot; feito.push([`🏢 Cobrou ${ab(r.tot)} de imposto de ${r.n} empresa(s)`, 'imposto']); } }
    if (C.estimulo) {
      let n = 0, tot = 0; const lim = C.estimuloLimite * inf(), val = Math.round(C.estimuloValor * inf());
      for (const u of Object.values(econ.users || {})) {
        if (num(econ.treasury) < res + val) break; if (!u || num(u.wallet) + num(u.bank) >= lim) continue;
        const ativo = Math.max(0, ...Object.values(u.cooldowns || {}).map(Number).filter(Number.isFinite)) > ag - 3 * DIA; if (!ativo) continue;
        u.wallet = num(u.wallet) + val; econ.treasury -= val; n++; tot += val;
      }
      if (n) { E.stats.estimulos += tot; try { TES.registrar('estimulo', -tot, `${n} jogador(es)`); } catch { } feito.push([`🎁 Deu ${ab(val)} de auxílio para ${n} jogador(es) quebrado(s)`, 'cofre']); }
    }
  }
  // 5) taxa do Pix e limite de empréstimo acompanham a inflação (a cada 6 h)
  if ((C.taxas || C.credito) && (forcar || ag - num(E.ult.taxas) > 6 * 36e5)) {
    E.ult.taxas = ag;
    if (C.taxas) { try { const B = global.__astaBAPP; if (B) { const t0 = num(B.cfg().taxaPixPct) || 15; let t = t0; if (dif > C.faixaPct) t = Math.min(C.pixMax, t0 + 1); else if (dif < -C.faixaPct) t = Math.max(C.pixMin, t0 - 1); if (t !== t0) { B.salvarCfg({ taxaPixPct: t, taxaPixBancoPct: t }); feito.push([`💸 Taxa do Pix: ${v1(t0)}% → ${v1(t)}%`, 'juros']); } } } catch { } }
    if (C.credito) { const l0 = num(ECO.cfg().limitePatrimonioPct) || 50; let l = l0; if (dif > C.faixaPct) l = Math.max(20, l0 - 5); else if (dif < -C.faixaPct) l = Math.min(80, l0 + 5); if (l !== l0) { ECO.salvarCfg({ limitePatrimonioPct: l }); feito.push([`🏦 Limite de empréstimo: ${l0}% → ${l}% do patrimônio`, 'juros']); } }
  }
  // 6) dívidas (a cada hora)
  if ((C.debito || C.regularDividas) && (forcar || ag - num(E.ult.debito) > 36e5)) {
    E.ult.debito = ag; let n = 0, tot = 0, baixou = 0;
    for (const u of Object.values(econ.users || {})) {
      const d = u?.divida; const dv = num(d?.valor); if (!(dv > 0)) continue;
      if (C.regularDividas && num(d.jurosDia) > C.jurosMax) { d.jurosDia = C.jurosMax; baixou++; }
      if (C.debito && !global.__astaColetaDiv && d.negativado && num(u.bank) > 0) { const v = Math.min(dv, Math.floor(num(u.bank))); u.bank -= v; u.wallet = num(u.wallet) + v; try { ECO.pagarDivida(u, v); n++; tot += v; } catch { u.wallet -= v; u.bank += v; } }
    }
    if (n) { E.stats.debitos += tot; feito.push([`⚖️ Débito automático: ${ab(tot)} de dívidas pagas com o saldo no banco de ${n} negativado(s)`, 'imposto']); }
    if (baixou) feito.push([`📉 Baixou para ${v1(C.jurosMax)}% ao dia os juros de ${baixou} dívida(s)`, 'juros']);
  }
  for (const [t, tp] of feito) logar(t, tp);
  E.ult.rodada = ag; if (feito.length || infl != null) salvarEst();
  return { feito: feito.map(f => f[0]), infl, E };
}
/** depois de salvar a economia: aplica o ajuste da inflação (ele mesmo grava) */
export async function aplicarInflacao(pct) {
  if (!pct) return null; const r = await ECO.ajustarInflacao({ pct: -pct }); const E = estado();
  const t = `🔥 ${pct < 0 ? 'Baixou' : 'Subiu'} o índice de preços ${Math.abs(pct)}%: ${r.antes.toFixed(3).replace('.', ',')} → ${r.depois.toFixed(3).replace('.', ',')}`; logar(t, 'inflacao'); E.stats.ajustes++; salvarEst(); return t;
}
/** a IA antiga comprava na bolsa: na primeira vez, vende o que ficou e devolve ao cofre */
export function venderTudo(econ, por = 'IA nova') {
  const velho = lerJ(F_VELHO, null); if (!velho?.carteira || !Object.keys(velho.carteira).length) return 0;
  let tot = 0; for (const [k, x] of Object.entries(velho.carteira)) { try { tot += Math.floor(num(x.qtd) * ECO.preco(k)); } catch { } }
  velho.carteira = {}; gravarJ(F_VELHO, velho); econ.treasury = num(econ.treasury) + tot;
  if (tot) { try { TES.registrar('iaBanco', tot, 'vendeu o que a IA antiga tinha na bolsa'); } catch { } logar(`💸 ${por}: vendeu ${ab(tot)} que a IA antiga tinha na bolsa e devolveu ao cofre`, 'cofre'); salvarEst(); }
  return tot;
}
export const cotasDoCofre = (econ) => { try { return EMP.cotasDe(econ, 'ASTABANK'); } catch { return []; } };

export function resumo(econ) {
  const C = cfg(), E = estado(), idx = inf(), cofre = Math.round(num(econ?.treasury));
  return {
    cfg: C, campos: CAMPOS, ligado: C.ligado, indice: idx, meta: C.metaIndice, difPct: difInfl(), juros: num(ECO.cfg().jurosDia), cofre, reserva: Math.round(reservaAlvo(econ)), massa: Math.round(massa(econ)),
    stats: E.stats, ult: E.ult, log: (E.log || []).slice(-60).reverse(), agora: Date.now(),
    agenda: [['🛡️ Guardiã confere tudo', num(E.ult.guardia) + 10 * 6e4, C.guardia], ['📈 Olha a bolsa', num(E.ult.bolsa) + 30 * 6e4, C.bolsa], ['🔥 Confere a inflação', num(E.ult.infl) + 36e5, C.inflacao], ['🏛️ Revê os juros', num(E.ult.selic) + 3 * 36e5, C.selic], ['⚖️ Débito automático', num(E.ult.debito) + 36e5, C.debito || C.regularDividas], ['💸 Taxas e crédito', num(E.ult.taxas) + 6 * 36e5, C.taxas || C.credito]].filter(x => x[2]).map(([n, t]) => ({ n, t: Math.max(Date.now(), t) })),
    cotasEmpresas: cotasDoCofre(econ).map(c => ({ nome: c.e.nome, qtd: c.qtd, preco: c.preco, valor: c.valor })),
    carteira: [], naBolsa: 0, custo: 0, total: cofre, bancosSocorridos: []
  };
}
export function texto(econ) {
  const r = resumo(econ); const hms = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const gd = r.cfg.guardia ? `\n🛡️ Guardiã ligada: confere contas, bancos, empresas, robôs e bolsa a cada 10 min (nunca tira dinheiro de ninguém)` : '';
  const ls = AGR.linhas(r.log.filter(([t]) => t > Date.now() - DIA).map(x => x[1]), 8);
  return `🏦 *IA DO ASTABANK*\n${r.ligado ? `🟢 Ligada${r.ult.rodada ? `, última checagem às ${hms(r.ult.rodada)}` : ''}` : '🔴 Desligada'}${gd}\n\n*Cofre*\n• Agora: ${ECO.fmt(r.cofre)}\n• Reserva: ${ab(r.reserva)} (${v1(r.cfg.reservaPct)}% de todo o dinheiro do bot)\n\n*Inflação*\n• Índice: ${r.indice.toFixed(3).replace('.', ',')} (meta ${v1(r.meta)}, ${r.difPct >= 0 ? '+' : ''}${v1(r.difPct)}%)\n• Juros dos empréstimos: ${v1(r.juros)}% ao dia\n\n*Últimas 24 horas*\n${ls.map(x => `• ${x}`).join('\n') || '• Tudo em ordem, nada para fazer.'}`;
}

/* ---------------- relógio ---------------- */
let INI = false, RODANDO = false, VENDEU = false;
async function relatorioDono(econ) {
  const sock = global.__nazunaSock; if (!sock?.user) return; let dono = '';
  try { dono = String(JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8')).numerodono || '').replace(/\D/g, ''); } catch { }
  if (dono) await sock.sendMessage(`${dono}@s.whatsapp.net`, { text: `📊 *RELATÓRIO DO DIA*\n\n${texto(econ)}` });
}
export function iniciar() {
  if (INI) return; INI = true;
  const t = setInterval(async () => {
    if (RODANDO || !cfg().ligado) return; RODANDO = true;
    try {
      if (!global.__astaIMP) { try { global.__astaIMP = await import('./impostos.js'); } catch { } }
      if (!global.__astaBAPP) { try { global.__astaBAPP = await import('./bancoApp.js'); } catch { } }
      if (!global.__astaROB) { try { global.__astaROB = await import('./robos.js'); } catch { } }
      if (!global.__astaIaBolsaMod) { try { global.__astaIaBolsaMod = await import('./iaBolsa.js'); } catch { } }
      const DB = global.__astaDBm || (global.__astaDBm = await import('../../utils/database.js')); const econ = DB.loadEconomy(); const t0 = num(econ.treasury);
      const vendeu = VENDEU ? 0 : venderTudo(econ); VENDEU = true; const r = rodada(econ);
      if (vendeu || r.feito.length || num(econ.treasury) !== t0) { try { ECO.comContexto({ cmd: 'iabanco', porNome: 'IA do ASTABANK' }, () => DB.saveEconomy(econ)); } catch { DB.saveEconomy(econ); } }
      if (r.infl) await aplicarInflacao(r.infl);
      const E = estado(), C = cfg(); if (C.relatorio && E.ult.diaRel !== hojeSP() && horaSP() >= C.relatorioHora) { E.ult.diaRel = hojeSP(); salvarEst(); relatorioDono(econ).catch(() => { }); }
    } catch (e) { console.error('[IA BANCO]', e.message); } finally { RODANDO = false; }
  }, 1000); t.unref?.();
}
