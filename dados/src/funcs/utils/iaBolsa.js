/**
 * ★彡 ASTA MD 彡★ — IA DA BOLSA (refeita do zero na v10.99)
 * Cuida dos gráficos sem deixar tudo andar junto:
 *  - cada ativo e cada empresa tem as suas fases (alta, queda ou de lado), sorteadas só para ele, que duram de 6 a 18 horas;
 *  - em média a bolsa sobe um pouco mais do que cai (a parte subindo fica perto da meta, 55% por padrão);
 *  - quem está muito acima do preço normal tende a voltar, e quem está muito abaixo tende a subir;
 *  - se quase tudo de um grupo cair ao mesmo tempo, ela encerra antes a queda de parte deles (sem tombo coletivo);
 *  - confere os gráficos uma vez por hora (pontos inválidos, fora de ordem e saltos falsos);
 *  - explica em português o que está acontecendo, olhando só o passado (nunca conta a fase que vem).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'ia-bolsa.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
export const PADRAO = { ligado: true, proprias: true, sobe: 55, animo: 1 };
export const CAMPOS = {
  ligado: ['bool', 'IA da Bolsa ligada', 'Escolhe as fases e equilibra o mercado'],
  proprias: ['bool', 'Movimento próprio nas moedas e criptos', 'Desligado, elas copiam a cotação de verdade e podem cair todas juntas'],
  sobe: ['num', 'Parte da bolsa subindo (%)', 'De 40 a 65'],
  animo: ['num', 'Força dos movimentos', 'De 0,5 (calmo) a 1,5 (agitado)']
};
const velho = lerJ(F, {});
const E = global.__astaIaBolsa2 || (global.__astaIaBolsa2 = { cfg: { ...(velho.cfg || {}) }, log: [], ult: {}, stats: { fases: 0, equilibrios: 0, consertos: 0, desde: Date.now() }, ...(velho.v2 ? velho : {}) });
if (!velho.v2) E.cfg.sobe = 55; E.v2 = 1;
let sujo = 1; const salvar = (ja) => { sujo = 1; if (ja || Date.now() - (salvar.t || 0) > 5 * 6e4) { salvar.t = Date.now(); sujo = 0; try { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify(E)); } catch { } } };
export const cfg = () => ({ ...PADRAO, ...E.cfg });
export function salvarCfg(p) {
  for (const [k, v] of Object.entries(p || {})) {
    if (!(k in PADRAO)) continue; if (typeof PADRAO[k] === 'boolean') { E.cfg[k] = v === true || v === 'true'; continue; }
    const n = Number(String(v).replace(',', '.')), [a, b] = k === 'sobe' ? [40, 65] : [0.5, 1.5]; if (!(n >= a && n <= b)) throw new Error(`Use um número de ${String(a).replace('.', ',')} a ${String(b).replace('.', ',')}.`); E.cfg[k] = n;
  }
  salvar(true); return cfg();
}
export const ativa = () => cfg().ligado && ECO.cfg().mercado !== false;
export const comVida = () => ativa() && cfg().proprias;
const g = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const logar = (t) => { E.log = [[Date.now(), t], ...E.log].slice(0, 60); salvar(); };
const pc = (v, c = 1) => `${Math.abs(v).toFixed(c).replace('.', ',')}%`;
const lista = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;

/* ======================= COMO ESTÁ O MERCADO ======================= */
const PULSO = { sobe: .5, n: 0, cat: {} }, grupo = (q) => q.real ? q.cat : 'resto';
function medir() {
  const c = ECO.cotacoes().filter(q => !q.fixo), s = c.filter(q => q.var24h > .005).length, d = c.filter(q => q.var24h < -.005).length;
  PULSO.sobe = s + d ? s / (s + d) : .5; PULSO.n = c.length;
  for (const gr of ['moeda', 'cripto', 'resto']) { const l = c.filter(q => grupo(q) === gr && Math.abs(q.var24h) > .005); PULSO.cat[gr] = l.length > 4 ? l.filter(q => q.var24h > 0).length / l.length : PULSO.sobe; }
  return { c, sobe: s, cai: d };
}

/* ======================= FASES ======================= */
/** chance da próxima fase ser de alta: meta do dono, equilíbrio do grupo e distância do preço normal (dist > 0 = caro) */
function chanceAlta(k, dist) {
  const meta = cfg().sobe / 100, A = ECO.ATIVOS[k] || {}, agora = PULSO.cat[grupo(A)] ?? PULSO.sobe;
  return Math.min(.85, Math.max(.15, meta + (meta - agora) * 1.2 - Math.max(-.25, Math.min(.25, dist * .4))));
}
/** próxima fase de um ativo (o economiaPro chama quando a anterior acaba). vol = quanto mexe por dia; dist = longe do preço normal */
export function fase(k, vol, dist = 0) {
  if (!ativa()) return null; E.stats.fases++; sujo = 1;
  const forca = Math.min(vol * 2, .12) * cfg().animo, r = Math.random();
  if (r < .15) return { tend: g() * .2 * forca, horas: 6 + Math.random() * 8 }; // de lado
  const sinal = Math.random() < chanceAlta(k, dist) ? 1 : -1;
  return { tend: sinal * (.5 + Math.random()) * forca, horas: 6 + Math.random() * 12 };
}
global.__astaIaFase = fase; global.__astaIaVida = comVida;

/** pedido da IA do ASTABANK: encerra antes a fase de queda de parte dos ativos (cada um sorteia a próxima fase) */
export function cortarTombo() {
  const M = global.__astaMercado; if (!M?.ativos) return 0; const ag = Date.now(); let n = 0;
  for (const s of Object.values(M.ativos)) if (Number(s?.tend) < 0 && ag - (s.faseEm || 0) > 36e5 && Math.random() < .4) { s.tendAte = 0; n++; }
  if (n) logar(`A IA do ASTABANK pediu: encerrou antes a queda de ${n} ativos`); return n;
}
/* ======================= RODADA (a cada minuto) ======================= */
export function rodada() {
  if (!ativa()) return []; const M = global.__astaMercado, ag = Date.now(), feito = []; if (!M?.ativos) return feito;
  const { c, sobe, cai } = medir(), tot = sobe + cai;
  // moedas e criptos: o que o real (ou o bitcoin) mexe em todas de uma vez entra aos poucos; a parte própria de cada uma entra na hora
  if (comVida()) for (const cat of ['moeda', 'cripto']) {
    const l = Object.entries(ECO.ATIVOS).filter(([, a]) => a.real && a.cat === cat).map(([k]) => M.ativos[k]).filter(s => s?.brl > 0);
    const v = l.filter(s => s.brlAnt > 0 && s.fonte === 'real').map(s => Math.log(s.brl / s.brlAnt)).filter(d => Math.abs(d) < .1).sort((a, b) => a - b);
    const com = v.length > 4 ? v[v.length >> 1] : 0; for (const s of l) { if (com && s.brlAnt > 0) s.prop = Math.max(-.25, Math.min(.25, (s.prop || 0) - com * .75)); s.brlAnt = s.brl; }
  }
  // equilíbrio: a cada 10 min, se um grupo está muito longe da meta, parte dos ativos do lado que sobra troca de fase antes (cada um na sua hora)
  const meta = cfg().sobe / 100, mudou = [];
  if (tot >= 8 && ag - (E.ult.eq || 0) > 10 * 6e4) {
    E.ult.eq = ag;
    for (const gr of ['moeda', 'cripto', 'resto']) {
      if (gr !== 'resto' && !comVida()) continue; const parte = PULSO.cat[gr] ?? .5, dif = parte - meta;
      const tombo = parte < .3; if (!tombo && Math.abs(dif) < .12) continue;
      const lado = dif < 0 ? -1 : 1, doGrupo = c.filter(q => grupo(q) === gr);
      const l = doGrupo.filter(q => { const s = M.ativos[q.k]; return Number.isFinite(s?.tend) && Math.sign(s.tend) === lado && ag - (s.faseEm || 0) > 2 * 36e5; })
        .sort(() => Math.random() - .5).slice(0, Math.max(1, Math.round(doGrupo.length * Math.min(tombo ? .35 : .2, Math.abs(dif) * .8))));
      for (const q of l) { M.ativos[q.k].tendAte = 0; mudou.push(q.nome); }
    }
    if (mudou.length && ag - (E.ult.eqLog || 0) > 60 * 6e4) { E.ult.eqLog = ag; E.stats.equilibrios++; const t = `${PULSO.sobe < meta ? `${cai} de ${tot} ativos caindo` : `${sobe} de ${tot} ativos subindo`}: trocou antes a fase de ${lista(mudou.slice(0, 3))}${mudou.length > 3 ? ` e mais ${mudou.length - 3}` : ''}`; logar(t); feito.push(t); }
  }
  // confere os gráficos uma vez por hora
  if (ag - (E.ult.conf || 0) > 36e5) { E.ult.conf = ag; const r = conferir(); if (r.consertos) { E.stats.consertos += r.consertos; const t = `Consertou ${r.consertos} ${r.consertos === 1 ? 'gráfico' : 'gráficos'}: ${r.txt}`; logar(t); feito.push(t); } }
  if (sujo) salvar(); return feito;
}
/** procura e conserta: valores inválidos, pontos fora de ordem e saltos isolados que voltam no ponto seguinte (erro de leitura) */
export function conferir() {
  const M = global.__astaMercado, ruins = []; let n = 0;
  for (const [k, a] of Object.entries(ECO.ATIVOS)) {
    const s = M.ativos[k]; if (!s || a.fixo) continue; let h = (s.hist || []).filter(p => Array.isArray(p) && p[0] > 0 && p[1] > 0 && Number.isFinite(p[1])); let mexeu = h.length !== (s.hist || []).length;
    for (let i = 1; i < h.length; i++) if (h[i][0] < h[i - 1][0]) { h.sort((x, y) => x[0] - y[0]); mexeu = true; break; }
    const lim = a.cat === 'rpg' ? .35 : .12, b = h.filter((p, i) => { const x = h[i - 1]?.[1], y = h[i + 1]?.[1]; if (!x || !y) return true; return !(Math.abs(Math.log(p[1] / x)) > lim && Math.abs(Math.log(p[1] / y)) > lim && Math.abs(Math.log(x / y)) < lim / 3); }); if (b.length !== h.length) mexeu = true;
    if (mexeu) { s.hist = b; n++; ruins.push(a.nome); }
  }
  return { consertos: n, txt: lista(ruins.slice(0, 4)) };
}

/* ======================= EMPRESAS ======================= */
/** cada empresa tem as suas fases (até 10% acima ou abaixo do valor justo), sem andarem todas juntas */
export function empresas(l) {
  if (!ativa()) { for (const x of l) if (x.e.acoes.ia) x.e.acoes.ia *= .98; return; } const ag = Date.now(), meta = cfg().sobe / 100;
  const v = l.map(x => { const a = x.e.acoes, h = a.hist || [], p = [...h].reverse().find(z => z[0] <= ag - 864e5) || h[0]; return p?.[1] ? a.preco / p[1] - 1 : 0; });
  const up = v.filter(z => z > 5e-5).length, dn = v.filter(z => z < -5e-5).length, part = up + dn ? up / (up + dn) : .5;
  if (up + dn >= 4 && Math.abs(part - meta) > .12 && ag - (E.ult.eqE || 0) > 10 * 6e4) { E.ult.eqE = ag; const s = part < meta ? -1 : 1; for (const z of l.filter(x => Math.sign(x.e.acoes.iaTend || 0) === s).sort(() => Math.random() - .5).slice(0, Math.max(1, Math.round(l.length * .15)))) z.e.acoes.iaAte = 0; }
  for (const x of l) {
    const a = x.e.acoes, m = Math.min(15, Math.max(0, (ag - (a.iaEm || ag)) / 6e4)); a.iaEm = ag; a.ia = Number(a.ia) || 0;
    if (!(a.iaAte > ag)) { const p = Math.min(.82, Math.max(.18, meta + (meta - part) * 1.2 - a.ia * 4)); a.iaTend = (Math.random() < p ? 1 : -1) * (.015 + Math.random() * .04) * cfg().animo; a.iaAte = ag + (6 + Math.random() * 12) * 36e5; }
    a.ia = Math.max(-.1, Math.min(.1, a.ia + a.iaTend * m / 1440 + .01 * Math.sqrt(m / 1440) * g() - a.ia * .12 * m / 1440));
  }
}

/* ======================= LEITURA (só olha o passado) ======================= */
/** análise de um gráfico: hist = [[t, preço]...] */
export function analisar(hist, { nome = '', fixo = false, rpg = false } = {}) {
  const ag = Date.now(), h = (hist || []).filter(p => p[1] > 0); if (fixo) return { tom: 'lado', titulo: 'Preço fixo', texto: 'O Real não sobe nem cai na bolsa.', risco: 'baixo' };
  if (h.length < 12 || ag - h[0][0] < 3 * 36e5) return { tom: 'lado', titulo: 'Ainda aprendendo', texto: 'Preciso de algumas horas de gráfico para analisar.', risco: '' };
  const p = h.at(-1)[1], em = (hs) => { const t = ag - hs * 36e5; let r = h[0]; for (const q of h) { if (q[0] <= t) r = q; else break; } return r[1]; }, va = (hs) => (p / em(hs) - 1) * 100;
  let v2 = 0, n = 0, ant = h[0]; for (const q of h) if (q[0] - ant[0] >= 55 * 6e4) { v2 += Math.log(q[1] / ant[1]) ** 2 / ((q[0] - ant[0]) / 36e5); n++; ant = q; } const dia = n ? Math.sqrt(v2 / n * 24) * 100 : 0;
  const v6 = va(6), v24 = va(24), ref = Math.max(dia, .8), f = v6 / (ref / 2) * .6 + v24 / ref * .4, ys = h.map(q => q[1]), mn = Math.min(...ys), mx = Math.max(...ys), pos = mx > mn ? (p - mn) / (mx - mn) : .5, vao = Math.min(7, Math.round((ag - h[0][0]) / 864e5)), per = vao >= 2 ? `${vao} dias` : '24 horas';
  const tom = f > .45 ? 'alta' : f < -.45 ? 'queda' : 'lado', forte = Math.abs(f) > 1.1, risco = dia < 2 ? 'baixo' : dia < 6 ? 'médio' : dia < 14 ? 'alto' : 'muito alto';
  const onde = pos > .9 ? `está perto do maior preço em ${per}` : pos < .1 ? `está perto do menor preço em ${per}` : pos > .6 ? `está na parte de cima da faixa de ${per}` : pos < .4 ? `está na parte de baixo da faixa de ${per}` : `está no meio da faixa de ${per}`;
  const dica = tom === 'alta' ? (pos > .9 ? 'Já subiu bastante, então pode dar uma parada.' : 'A subida ainda tem espaço até o topo da faixa.') : tom === 'queda' ? (pos < .1 ? 'Já caiu bastante. Espere parar de cair antes de comprar.' : 'Ainda não há sinal de que parou de cair.') : 'Sem direção clara. Quem tem pode segurar, quem não tem pode esperar.';
  return { tom, titulo: tom === 'alta' ? (forte ? 'Alta forte' : 'Subindo') : tom === 'queda' ? (forte ? 'Queda forte' : 'Caindo') : 'Andando de lado', texto: `${nome ? nome + (v24 >= 0 ? ' subiu' : ' caiu') : v24 >= 0 ? 'Subiu' : 'Caiu'} ${pc(v24)} em 24 horas e ${onde}. ${dica}`, risco, dia, min: mn, max: mx, pos, per };
}
export const lerAtivo = (k) => { const a = ECO.ATIVOS[k]; return a ? analisar(ECO.historico(k, '7d'), { nome: a.nome, fixo: a.fixo, rpg: a.cat === 'rpg' }) : null; };
const CATS = { moeda: 'moedas', cripto: 'criptos', acao: 'ações', indice: 'índices', commodity: 'metais e grãos', rpg: 'moedas do RPG' };
/** o que está acontecendo no mercado, em português */
export function leitura() {
  const { c, sobe, cai } = medir(), t = sobe + cai || 1, p = sobe / t, ord = [...c].sort((a, b) => b.var24h - a.var24h), cats = Object.keys(CATS).map(k => { const l = c.filter(q => q.cat === k); return { k, n: l.length, m: l.length ? l.reduce((a, q) => a + q.var24h, 0) / l.length : 0, up: l.filter(q => q.var24h > 0).length / (l.length || 1) }; }).filter(x => x.n);
  const l = [`${sobe} de ${sobe + cai} ativos subiram nas últimas 24 horas.`], tit = p > .65 ? 'Mercado animado' : p > .5 ? 'Mercado levemente positivo' : p > .38 ? 'Mercado equilibrado' : 'Mercado em queda';
  const melhor = [...cats].sort((a, b) => b.m - a.m)[0], pior = [...cats].sort((a, b) => a.m - b.m)[0]; if (melhor && melhor !== pior) l.push(`${melhor.m >= 0 ? 'Quem mais sobe' : 'Quem menos cai'}: ${CATS[melhor.k]} (${melhor.m >= 0 ? '+' : '−'}${pc(melhor.m)}). ${pior.m < 0 ? 'Quem mais cai' : 'Quem menos sobe'}: ${CATS[pior.k]} (${pior.m >= 0 ? '+' : '−'}${pc(pior.m)}).`);
  const mo = cats.find(x => x.k === 'moeda'); if (mo && mo.up < .25) l.push('Quase todas as moedas caem juntas porque o real ficou mais forte hoje.'); else if (mo && mo.up > .8) l.push('Quase todas as moedas sobem juntas porque o real perdeu força hoje.');
  if (ord[0]?.var24h > 0) l.push(`Destaque: ${ord[0].nome}, com alta de ${pc(ord[0].var24h)}.`);
  return { titulo: tit, linhas: l, sobe, cai, cats: cats.map(x => ({ nome: CATS[x.k], m: x.m })), t: Date.now() };
}
export function painel() { return { cfg: cfg(), campos: CAMPOS, leitura: leitura(), log: E.log.slice(0, 25), stats: E.stats, pulso: Math.round(PULSO.sobe * 100) }; }
export function texto(P = '.', dono = false) {
  const L = leitura(), c = cfg(); return `🧠 *IA da Bolsa*\n\n*${L.titulo}*\n${L.linhas.map(x => `• ${x}`).join('\n')}${dono ? `\n\n*O que ela fez*\n${E.log.slice(0, 4).map(([t, x]) => `• ${new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })} ${x}`).join('\n') || 'Nada ainda.'}\n\n${c.ligado ? '🟢 Ligada' : '🔴 Desligada'}\nMovimento próprio das moedas e criptos: ${c.proprias ? 'ligado' : 'desligado'}` : ''}\n\nAnalisar um ativo: ${P}iabolsa bitcoin`;
}
export function textoAtivo(k) { const a = ECO.ATIVOS[k], r = lerAtivo(k); return `🧠 *${a.nome}*: ${r.titulo}\n\n${r.texto}${r.risco ? `\n\n• Preço agora: ${ECO.fmtPreco(ECO.preco(k))}\n${r.min ? `• Menor em ${r.per}: ${ECO.fmtPreco(r.min)}\n• Maior em ${r.per}: ${ECO.fmtPreco(r.max)}\n` : ''}• Risco: ${r.risco}${r.dia ? ` (costuma mexer ${pc(r.dia)} por dia)` : ''}` : ''}\n\nÉ uma leitura do gráfico, não uma garantia.`; }
