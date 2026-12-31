/**
 * ★彡 ASTA MD 彡★ — IMAGENS DA BOLSA E DOS INVESTIMENTOS
 * Mesmo visual do painel e do site dos jogadores: papel branco, barra na cor do bot, réguas e números grandes,
 * feitos para ler no celular sem dar zoom. As letras viram desenho (textoCurvas), então saem iguais em qualquer PC.
 */
import * as ECO from './economiaPro.js';
import { texto as X, medir } from './textoCurvas.js';
import { cor as corDoBot } from './corSite.js';

const T = { bg: '#ffffff', card2: '#e5eae7', ln: '#dde3e0', tx: '#15201b', tx2: '#46534d', mu: '#65726b', up: '#0f7548', dn: '#b93224' };
const F4 = 'archivo', F6 = 'archivoSemi', F8 = 'archivoBold';
const W = 1080, P = 48, wI = W - 2 * P;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** texto: t(conteúdo, x, y, tamanho, { f: fonte, c: cor, a: 'end'|'middle', max: largura máxima (corta com …), enc: encolhe em vez de cortar, op }) */
function t(s, x, y, tam, { f = F6, c = T.tx, a = 'start', max = 0, enc = false, op = 1, esp = 0 } = {}) {
  s = limpa(s); if (max && !enc && medir(f, s, tam, esp) > max) { while (s.length > 1 && medir(f, s + '…', tam, esp) > max) s = s.slice(0, -1); s = s.trimEnd() + '…'; }
  return X(s, x, y, { fonte: f, tam, cor: c, ancora: a, espaco: esp, max: enc ? max : 0, extra: op < 1 ? `opacity="${op}"` : '', __semTel: true });
}
const limpa = (s) => String(s ?? '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
const soNome = (n) => limpa(n).replace(/[^\p{Script=Latin}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim() || 'ASTA MD';
const pc = (v, casas = 2) => { v = Number(v) || 0; if (Math.abs(v) < .5 * 10 ** -casas) v = 0; return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(casas).replace('.', ',')}%`; };
const cv = (v) => v > 0.005 ? T.up : v < -0.005 ? T.dn : T.mu;
const ab = (v) => String(ECO.abrev(Math.round(Number(v) || 0))).replace('-', '−');
const curto = (txt) => String(txt).replace(/ (milhões|milhão|bilhões|bilhão|trilhões|trilhão|quatrilhões|quatrilhão|quintilhões|quintilhão|sextilhões|sextilhão)$/, (_, w) => ' ' + (w.startsWith('mi') ? 'mi' : w.startsWith('bi') ? 'bi' : w.startsWith('tri') ? 'tri' : w.startsWith('quat') ? 'quatri' : w.startsWith('quin') ? 'quint' : 'sext'));
const preco = (p) => { p = Number(p) || 0; return p >= 1000 ? ab(p) : p.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: p < 1 ? 4 : 2 }); };
const qtd = (q) => { q = Number(q) || 0; return Math.abs(q) >= 1000 ? ab(q) : q.toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(q) >= 1 ? 2 : 4 }); };
const pl = (n, um, varios) => `${Number(n || 0).toLocaleString('pt-BR')} ${Number(n) === 1 ? um : varios}`;
const TZ = { timeZone: 'America/Sao_Paulo' };
const agora = () => new Date().toLocaleString('pt-BR', { ...TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).replace(/\./g, '').replace(' de ', ' ').replace(',', ' às').replace(' às às', ' às');
const png = async (h, s) => (await import('sharp')).default(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}"><rect width="${W}" height="${h}" fill="#ffffff"/>${s}</svg>`)).png({ compressionLevel: 8 }).toBuffer();
let UID = 0; const uid = (p) => `${p}${++UID}`;
// para as cédulas ilustradas (.moedas)
const FD = `font-family="'Segoe UI', 'DM Sans', 'DejaVu Sans', sans-serif"`, FT = FD; const corta = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function rosacea(cx, cy, esc_, n, R, r, d, cor, op) {
  let out = ''; const P = 700, k = (R - r) / r;
  for (let j = 0; j < n; j++) {
    const g = j * Math.PI * 2 / n / 6; let s = '';
    for (let i = 0; i <= P; i++) { const t = i / P * Math.PI * 2 * r / gcd(R, r); const x = (R - r) * Math.cos(t) + d * Math.cos(k * t), y = (R - r) * Math.sin(t) - d * Math.sin(k * t); s += `${i ? 'L' : 'M'}${(cx + esc_ * (x * Math.cos(g) - y * Math.sin(g))).toFixed(1)},${(cy + esc_ * (x * Math.sin(g) + y * Math.cos(g))).toFixed(1)}`; }
    out += `<path d="${s}"/>`;
  }
  return `<g fill="none" stroke="${cor}" stroke-width="1.1" stroke-opacity="${op}">${out}</g>`;
}

/* ---------- peças ---------- */
/** seção: só a régua em cima, como no site */
const caixa = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${T.tx}"/>`;
/** quadro de números com linhas finas */
function quadro(y, cel, cols, hc = 128) {
  const cw = wI / cols, lin = Math.ceil(cel.length / cols); let s = `<rect x="${P}" y="${y}" width="${wI}" height="3" fill="${T.tx}"/>`;
  cel.forEach(([a, b, c], i) => { const k = i % cols, l = Math.floor(i / cols), x = P + k * cw, yy = y + 3 + l * hc, pad = k ? 26 : 0; if (k) s += `<rect x="${x.toFixed(1)}" y="${yy}" width="2" height="${hc}" fill="${T.ln}"/>`; s += t(a, x + pad, yy + 50, 27, { f: F4, c: T.mu, max: cw - pad - 14 }) + t(b, x + pad, yy + 97, 38, { f: F8, c: c || T.tx, max: cw - pad - 18, enc: true }); });
  for (let l = 1; l <= lin; l++) s += `<rect x="${P}" y="${y + 3 + l * hc - 2}" width="${wI}" height="2" fill="${T.ln}"/>`;
  return [s, y + 3 + lin * hc + 44];
}
const risco = (y, x = P, w = wI) => `<rect x="${x}" y="${y}" width="${w}" height="2" fill="${T.ln}"/>`;
/** letra preta ou branca, a que der para ler em cima da cor */
const sobre = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#fff'; const n = parseInt(m[1], 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#121315' : '#ffffff'; };
/** etiqueta com o código do ativo, neutra como no site */
const selo = (x, y, s, k, cor = '#767b82') => { k = String(k || '?').slice(0, 6); const w = 88, h = 42, yy = y + (s - h) / 2; return `<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="5" fill="${T.card2}"/>${t(k, x + w / 2, yy + h / 2 + 8, 22, { f: F6, c: T.tx2, a: 'middle', max: w - 12, enc: true })}`; };
const PAL = ['#0b7a5c', '#cc8514', '#3e6fa8', '#a8452f', '#7a5c99', '#5e8c3a', '#5b6a64', '#b8577b'];
const corTk = (k) => PAL[[...String(k || 'X')].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length];
/** tira picos absurdos (um ponto errado não pode achatar o gráfico) */
function semPicos(pts) {
  if (pts.length < 5) return pts; const vs = pts.map(p => p[1]).sort((a, b) => a - b), med = vs[Math.floor(vs.length / 2)] || 1;
  return pts.filter((p, i) => { const viz = [pts[i - 1]?.[1], pts[i + 1]?.[1]].filter(v => v != null); const ref = viz.length ? Math.max(...viz) : med; return !(p[1] > ref * 3 && p[1] > med * 3); });
}

const fino = (h, n = 60) => { const p = Math.max(1, Math.ceil(h.length / n)); return h.filter((_, i) => i % p === 0 || i === h.length - 1); };
/** linha simples (tendência) */
function linha(pts, x, y, w, h, cor, esp = 4) {
  pts = (pts || []).filter(p => Number.isFinite(p?.[1])); if (pts.length < 2) return '';
  const ys = pts.map(p => p[1]), mn = Math.min(...ys), mx = Math.max(...ys), t0 = pts[0][0], t1 = pts.at(-1)[0];
  return `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${(x + (p[0] - t0) / ((t1 - t0) || 1) * w).toFixed(1)},${(y + (1 - (p[1] - mn) / ((mx - mn) || 1)) * h).toFixed(1)}`).join('')}" fill="none" stroke="${cor}" stroke-width="${esp}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** gráfico de linha com apoio e valores à direita, igual ao do site */
function grafico(pts, x, y, w, h, cor, fmt) {
  pts = (pts || []).filter(p => Number.isFinite(p?.[1])); if (pts.length < 2) return '';
  const ys = pts.map(p => p[1]); let a = Math.min(...ys), b = Math.max(...ys); const pad = (b - a) * .12 || Math.abs(b) * .02 || 1; a -= pad; b += pad;
  const rot = [0, 1, 2, 3].map(i => { const v = a + (b - a) * (i + .5) / 4; return [v, fmt(v)]; }), wr = Math.max(...rot.map(r => medir(F4, r[1], 26))) + 24, wg = w - wr, t0 = pts[0][0], t1 = pts.at(-1)[0], dur = (t1 - t0) || 1;
  const X_ = (q) => x + (q - t0) / dur * wg, Y_ = (v) => y + (1 - (v - a) / (b - a)) * h, d = pts.map((p, i) => `${i ? 'L' : 'M'}${X_(p[0]).toFixed(1)},${Y_(p[1]).toFixed(1)}`).join('');
  const hr = (q) => new Date(q).toLocaleString('pt-BR', dur > 2 * 864e5 ? { ...TZ, day: '2-digit', month: '2-digit' } : { ...TZ, hour: '2-digit', minute: '2-digit' });
  return rot.map(([v, r]) => `<rect x="${x}" y="${Y_(v).toFixed(1)}" width="${wg}" height="2" fill="${T.ln}"/>` + t(r, x + w, Y_(v) + 9, 26, { f: F4, c: T.mu, a: 'end' })).join('')
    + `<path d="${d}L${x + wg},${y + h}L${x},${y + h}Z" fill="${cor}" opacity=".08"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X_(t1).toFixed(1)}" cy="${Y_(ys.at(-1)).toFixed(1)}" r="9" fill="${cor}" stroke="#fff" stroke-width="4"/>`
    + [0, .5, 1].map(f => t(hr(t0 + dur * f), x + wg * f, y + h + 42, 26, { f: F4, c: T.mu, a: f === 0 ? 'start' : f === 1 ? 'end' : 'middle' })).join('');
}
/** frase com pedaços coloridos: [texto, cor] */
function partes(l, x, y, tam) { let s = ''; const esp = medir(F4, 'a a', tam) - medir(F4, 'aa', tam), tot = l.reduce((a, [q, c]) => a + medir(c ? F8 : F4, limpa(q), tam) + esp, 0); if (tot > wI) tam *= wI / tot; for (const [q, c] of l) { const f = c ? F8 : F4; s += t(q, x, y, tam, { f, c: c || T.tx2 }); x += medir(f, limpa(q), tam) + esp; } return s; }
/** barra do topo, título, número grande e gráfico */
function topo(h, { bot = 'ASTA MD', sobreT, dir = agora(), valor, corV = T.tx, frase, graf = null }) {
  const c = corDoBot();
  return `<rect width="${W}" height="104" fill="${c.barra}"/>` + t(soNome(bot), P, 65, 36, { f: F8, c: '#ffffff', max: 560 }) + t(dir, W - P, 64, 28, { f: F4, c: '#ffffff', a: 'end', op: .72 })
    + t(sobreT, P, 178, 36, { f: F4, c: T.mu, max: wI }) + t(valor, P - 4, 306, 128, { f: F8, c: corV, esp: -4, max: wI, enc: true }) + (frase ? partes(Array.isArray(frase) ? frase : [[frase]], P, 370, 36) : '')
    + (graf ? grafico(graf.pts, P, 420, wI, h - 420 - 60, graf.cor || c.claro, graf.fmt) : '');
}
const rodape = (y, bot, dica) => `<rect x="${P}" y="${y - 48}" width="${wI}" height="2" fill="${T.ln}"/>` + t(dica, P, y, 28, { f: F4, c: T.mu });
const titulo = (s, x, y, c = T.tx) => t(s, x, y, 38, { f: F8, c });
const seta = (x, y, v, s = 20) => Math.abs(v) <= .005 ? '' : v > 0 ? `<path d="M${x},${y}l${s / 2},-${s * .85}l${s / 2},${s * .85}z" fill="${T.up}"/>` : `<path d="M${x},${y - s * .85}l${s / 2},${s * .85}l${s / 2},-${s * .85}z" fill="${T.dn}"/>`;
/** média das séries, base 0% */
function mediaSerie(hs, ms, n) {
  hs = hs.filter(h => h.length > 3).slice(0, 60); if (!hs.length) return []; const t1 = Date.now(), t0 = t1 - ms, o = [];
  for (let i = 0; i <= n; i++) { const q = t0 + ms * i / n; let so = 0; for (const h of hs) { let v = h[0][1]; for (const p of h) { if (p[0] <= q) v = p[1]; else break; } so += v / h[0][1]; } o.push([q, so / hs.length * 100]); }
  return semPicos(o).map(p => [p[0], p[1] - 100]);
}
/** quanto os jogadores têm em cada ativo (dados reais da economia) */
async function galera() {
  try { const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy(); const m = {}; for (const u of Object.values(eco.users || {})) for (const [k, x] of Object.entries(u?.carteiraInvest || {})) { if (!(x?.qtd > 0)) continue; const v = x.qtd * ECO.preco(k); (m[k] = m[k] || { k, valor: 0, n: 0 }).valor += v; m[k].n++; } return m; } catch { return {}; }
}

/* ======================= v10.99: visual novo (frase + gráfico + barras), igual à prévia aprovada ======================= */
const VERDE = '#0a7a4b', VERM = '#c4302b', CINZA = '#9a9a9a', LINHA = '#ececec', PRETO = '#111111';
const cvN = (v) => v > 0.005 ? VERDE : v < -0.005 ? VERM : CINZA;
/** frase que quebra linha sozinha: partes = [[texto, cor, fonte]] */
function frase(partesF, x, y, tam, lh, maxW) {
  const esp = medir(F8, 'a a', tam) - medir(F8, 'aa', tam); let s = '', cx = x, cy = y;
  for (const [txt, cor, f] of partesF) for (const w of limpa(txt).split(' ').filter(Boolean)) {
    const lw = medir(f, w, tam); if (cx > x && cx + lw > x + maxW) { cx = x; cy += lh; }
    s += t(w, cx, cy, tam, { f, c: cor }); cx += lw + esp;
  }
  return [s, cy];
}
/** cabeçalho: faixa verde, logo, nome do bot e data */
const cabeca = (bot) => `<rect width="${W}" height="14" fill="${VERDE}"/><rect x="${P + 24}" y="54" width="48" height="48" rx="12" fill="${VERDE}"/>` + t('A', P + 48, 88, 26, { f: F8, c: '#ffffff', a: 'middle' }) + t(soNome(bot), P + 88, 88, 30, { f: F8, c: PRETO, max: 520 }) + t(agora(), W - P - 24, 88, 26, { f: F6, c: '#777777', a: 'end' });
/** linha de números: [[rótulo, valor, cor]] */
function numeros(l, y) { const cw = (wI - 48) / l.length; return l.map(([a, b, c], i) => { const x = P + 24 + i * cw; return t(a, x, y, 26, { f: F6, c: '#777777', max: cw - 16 }) + t(b, x, y + 50, 44, { f: F8, c: c || PRETO, max: cw - 20, enc: true }); }).join(''); }
/** gráfico com escala à direita, horários embaixo e (se base) linha tracejada de onde o dia começou */
function graficoN(pts, x, y, w, h, cor, { fmtY, rotX = [], base = null } = {}) {
  pts = (pts || []).filter(p => Number.isFinite(p?.[1])); if (pts.length < 2) return '';
  const ys = pts.map(p => p[1]); let a = Math.min(...ys, base ?? Infinity), b = Math.max(...ys, base ?? -Infinity); const pad = (b - a) * .08 || Math.abs(b) * .02 || 1; a -= pad; b += pad;
  const R = 130, pw = w - R, bot = 50, ph = h - bot, t0 = pts[0][0], t1 = pts.at(-1)[0], dur = (t1 - t0) || 1;
  const X_ = (q) => x + (q - t0) / dur * pw, Y_ = (v) => y + (1 - (v - a) / (b - a)) * ph, d = pts.map((p, i) => `${i ? 'L' : 'M'}${X_(p[0]).toFixed(1)},${Y_(p[1]).toFixed(1)}`).join('');
  let s = ''; for (let k = 0; k <= 3; k++) { const v = b - (b - a) * (k + .5) / 4, yy = Y_(v); s += `<rect x="${x}" y="${yy.toFixed(1)}" width="${pw}" height="2" fill="${LINHA}"/>` + (fmtY ? t(fmtY(v), x + w, yy + 9, 25, { f: F4, c: CINZA, a: 'end' }) : ''); }
  if (base != null) { const yb = Y_(base).toFixed(1); s += `<line x1="${x}" x2="${x + pw}" y1="${yb}" y2="${yb}" stroke="${PRETO}" stroke-width="2" stroke-dasharray="9 9" opacity=".4"/>`; }
  s += `<path d="${d}L${X_(t1).toFixed(1)},${y + ph}L${x},${y + ph}Z" fill="${cor}" opacity=".07"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<circle cx="${X_(t1).toFixed(1)}" cy="${Y_(ys.at(-1)).toFixed(1)}" r="24" fill="${cor}" opacity=".16"/><circle cx="${X_(t1).toFixed(1)}" cy="${Y_(ys.at(-1)).toFixed(1)}" r="12" fill="${cor}" stroke="#ffffff" stroke-width="4"/>`;
  s += `<rect x="${x}" y="${y + ph - 1}" width="${pw}" height="3" fill="${PRETO}"/>`;
  rotX.forEach((r, i) => { if (!r) return; const xx = x + pw * i / Math.max(1, rotX.length - 1); s += t(r, xx, y + h - 6, 24, { f: F4, c: CINZA, a: i === 0 ? 'start' : i === rotX.length - 1 ? 'end' : 'middle' }); });
  return s;
}
const secaoN = (tit, dir, y) => `<rect x="${P + 24}" y="${y}" width="${wI - 48}" height="2" fill="${LINHA}"/>` + t(tit, P + 24, y + 62, 32, { f: F8, c: PRETO }) + (dir ? t(dir, W - P - 24, y + 62, 24, { f: F6, c: CINZA, a: 'end' }) : '');
const rodapeN = (y, esq, dir) => `<rect x="${P + 24}" y="${y}" width="${wI - 48}" height="2" fill="${LINHA}"/>` + t(esq, P + 24, y + 46, 24, { f: F6, c: CINZA, max: 600 }) + (dir ? t(dir, W - P - 24, y + 46, 24, { f: F6, c: CINZA, a: 'end' }) : '');
const rotHora = (q) => new Date(q).toLocaleString('pt-BR', { ...TZ, hour: '2-digit' }).replace(/\D/g, '') + 'h';
/** barras de quem subiu e caiu, saindo do meio */
function barrasN(l, y) {
  const x0 = P + 24, nw = 260, vw = 150, bw = wI - 48 - nw - vw, meio = x0 + nw + bw / 2, m = Math.max(1, ...l.map(q => Math.abs(q.var24h))), rh = 70; let s = '';
  l.forEach((q, i) => { const yy = y + i * rh, w = Math.max(4, Math.abs(q.var24h) / m * (bw / 2 - 10)), c = cvN(q.var24h);
    s += t(q.nome, x0, yy + 30, 30, { f: F6, c: PRETO, max: nw - 16 }) + t(`${q.k} · ${preco(q.preco)}`, x0, yy + 58, 22, { f: F6, c: CINZA, max: nw - 16 })
      + `<rect x="${(q.var24h >= 0 ? meio : meio - w).toFixed(1)}" y="${yy + 14}" width="${w.toFixed(1)}" height="44" rx="6" fill="${c}"/>` + t(pc(q.var24h, Math.abs(q.var24h) >= 100 ? 0 : 1), W - P - 24, yy + 46, 31, { f: F8, c, a: 'end' }); });
  s += `<rect x="${meio - 1.5}" y="${y + 4}" width="3" height="${l.length * rh}" fill="${PRETO}"/>`;
  return [s, y + l.length * rh];
}
const nomeCatN = (c) => limpa(ECO.CATEGORIAS[c] || c).replace(/^Ativos do /, '');
const PLURAL = { moeda: 'As moedas', cripto: 'As criptomoedas', indice: 'As bolsas do mundo', acao: 'As ações', commodity: 'As commodities', rpg: 'As moedas do RPG' };

/* ======================= .bolsa ======================= */
export async function cartaoBolsa(nomeBot = 'ASTA MD', cat = null) {
  const todas = ECO.cotacoes(), mov = todas.filter(q => !q.fixo && (!cat || q.cat === cat)), ord = [...mov].sort((a, b) => b.var24h - a.var24h);
  const sobe = mov.filter(q => q.var24h > .005).length, cai = mov.filter(q => q.var24h < -.005).length, media = mov.length ? mov.reduce((a, q) => a + q.var24h, 0) / mov.length : 0;
  const cats = Object.keys(ECO.CATEGORIAS).map(c => { const l = todas.filter(q => q.cat === c && !q.fixo); return { c, n: nomeCatN(c), m: l.length ? l.reduce((a, q) => a + q.var24h, 0) / l.length : 0, q: l.length }; }).filter(x => x.q);
  const neg = cats.filter(x => x.m < -0.005), pos = cats.filter(x => x.m > 0.005);
  const sujeito = cat ? (PLURAL[cat] || nomeCatN(cat)) : 'A bolsa', plural = !!cat;
  const verbo = media > 0.05 ? (plural ? 'subiram' : 'subiu') : media < -0.05 ? (plural ? 'caíram' : 'caiu') : null;
  let resto;
  if (!verbo) resto = 'Os preços quase não se mexeram nas últimas 24 horas.';
  else if (media > 0) resto = `${ord[0] ? `${limpa(ord[0].nome)} puxou a alta` : 'Dia de alta'}${cat ? '.' : neg.length === 0 ? ' e todos os mercados subiram.' : neg.length === 1 ? ` e só ${neg[0].n.toLowerCase()} ficou no vermelho.` : ` e ${neg.length} mercados ficaram no vermelho.`}`;
  else { const pior = ord.at(-1); resto = `${pior ? `${limpa(pior.nome)} puxou a queda` : 'Dia de queda'}${cat ? '.' : pos.length === 0 ? ' e todos os mercados caíram.' : pos.length === 1 ? ` e só ${pos[0].n.toLowerCase()} ficou no azul.` : ` e ${pos.length} mercados subiram.`}`; }
  let s = cabeca(nomeBot), y = 178;
  s += t(cat ? `${nomeCatN(cat)} em 24 horas` : 'Bolsa em 24 horas', P + 24, y, 28, { f: F6, c: cvN(media) === CINZA ? VERDE : cvN(media) });
  const [fs_, fy] = frase([[verbo ? `${sujeito} ${verbo} ${pc(Math.abs(media), 2).replace(/^[+−]/, '')}.` : `${sujeito} ficou ${plural ? 'parada' : 'parada'}.`, PRETO, F8], [resto, CINZA, F6]], P + 24, y + 74, 66, 76, wI - 48); s += fs_; y = fy + 70;
  s += numeros([['Índice', pc(media, 2), cvN(media)], ['Subindo', String(sobe)], ['Caindo', String(cai)], [media >= 0 ? 'Maior alta' : 'Maior queda', limpa((media >= 0 ? ord[0] : ord.at(-1))?.nome || '—')]], y); y += 100;
  const idx = mediaSerie(mov.map(q => semPicos(ECO.historico(q.k, '24h'))), 864e5, 48);
  if (idx.length > 3) { const tf = idx.at(-1)[0], ti = idx[0][0]; s += graficoN(idx, P + 24, y, wI - 48, 380, cvN(media) === CINZA ? VERDE : cvN(media), { base: 0, fmtY: (v) => pc(v, 1), rotX: [0, .25, .5, .75, 1].map((f, i) => i === 4 ? 'agora' : i === 0 ? `ontem ${rotHora(ti)}` : rotHora(ti + (tf - ti) * f)) }); y += 410; }
  y += 20;
  const lista = cat ? ord.slice(0, 16) : [...ord.filter(q => q.var24h > .005).slice(0, 4), ...[...ord].reverse().filter(q => q.var24h < -.005).slice(0, 4).reverse()];
  if (lista.length) { s += secaoN(cat ? 'Do que mais subiu ao que mais caiu' : 'Quem mais subiu e caiu', 'em 24 horas', y); const [bs, by] = barrasN(lista, y + 94); s += bs; y = by + 30; }
  else { s += secaoN('Quem mais subiu e caiu', '', y); s += t('Ninguém se mexeu ainda.', P + 24, y + 130, 28, { f: F4, c: CINZA }); y += 170; }
  if (!cat && cats.length) { s += secaoN('Mercados', '', y); const cw = (wI - 48) / 3; cats.forEach((x, i) => { const cx = P + 24 + (i % 3) * cw, cy = y + 112 + Math.floor(i / 3) * 96; s += t(x.n, cx, cy, 25, { f: F6, c: '#777777', max: cw - 16 }) + t(pc(x.m, 2), cx, cy + 46, 40, { f: F8, c: cvN(x.m) }); }); y += 100 + Math.ceil(cats.length / 3) * 96; }
  y += 20; s += rodapeN(y, cat ? '.bolsa mostra tudo' : '.bolsa cripto mostra só as criptomoedas', `${mov.length} ativos`);
  return png(y + 80, s);
}

/* ======================= .investimentos ======================= */
const COR_AL = { Bolsa: VERDE, Poupança: '#e09b2d', CDB: '#3f6fb0', Cotas: '#a8452f', Bancos: '#8a8a8a', Robô: '#7a5c99' };
export async function cartaoInvest(u, nome = 'Investidor', pf = null) {
  const l = ECO.carteiraInvest(u), tB = l.reduce((a, x) => a + x.atual, 0), cB = l.reduce((a, x) => a + x.custo, 0);
  const aloc = pf?.alocacao?.length ? pf.alocacao : (tB ? [['Bolsa', tB]] : []), tot = pf?.total ?? tB;
  const luc = pf ? (pf.lucroBolsa || 0) + (pf.lucroCotas || 0) + (pf.poupanca?.rendeu || 0) + (pf.robo?.rendeu || 0) : tB - cB, patr = pf?.patrimonio ?? ECO.patrimonio(u), dv = Number(u?.divida?.valor) || 0;
  const nm = soNome(nome) === 'ASTA MD' ? 'jogador' : soNome(nome);
  let s = cabeca('ASTA MD'), y = 178;
  s += t(`Carteira de ${nm}`, P + 24, y, 28, { f: F6, c: VERDE, max: wI - 48 });
  const resto = Math.abs(luc) < 1 ? 'Ainda sem rendimento: aplique pelo .investir, .poupanca, .cdb ou .robo.' : luc > 0 ? `Os investimentos já renderam ${curto(ab(luc))} desde a primeira compra.` : `Os investimentos estão ${curto(ab(-luc))} abaixo do que custaram.`;
  const [fs_, fy] = frase([[`Patrimônio de ${curto(ab(patr))}.`, PRETO, F8], [resto + (dv > 0 ? ` Você deve ${curto(ab(dv))}.` : ''), CINZA, F6]], P + 24, y + 74, 66, 76, wI - 48); s += fs_; y = fy + 70;
  s += numeros([['Investido', curto(ab(tot))], ['Carteira', curto(ab(u.wallet))], ['Banco', curto(ab(u.bank))], ['Score', String(pf?.score ?? ECO.scoreDe?.(u) ?? '—')]], y); y += 100;
  const serie = semPicos((pf?.serie || []).map(p => [p[0], p[1]]));
  if (serie.length > 2 && serie.some(p => p[1] !== serie[0][1])) { s += graficoN(serie, P + 24, y, wI - 48, 360, PRETO, { fmtY: (v) => curto(ab(v)), rotX: [`${Math.max(1, Math.round((serie.at(-1)[0] - serie[0][0]) / 864e5))} dias atrás`, '', '', '', 'hoje'] }); y += 390; }
  y += 20;
  if (aloc.length) {
    const tA = aloc.reduce((a, x) => a + x[1], 0) || 1; s += secaoN('Onde está o dinheiro', `${curto(ab(tot))} investidos`, y); y += 96;
    const disp = wI - 48 - 6 * (aloc.length - 1); let ws = aloc.map(([, v]) => Math.max(70, disp * v / tA)); const sob = ws.reduce((a, b) => a + b, 0) - disp; if (sob > 0) { const i = ws.indexOf(Math.max(...ws)); ws[i] -= sob; }
    let x = P + 24; aloc.forEach(([n, v], i) => { const c = COR_AL[n] || PAL[i % PAL.length], p = v / tA; s += `<rect x="${x.toFixed(1)}" y="${y}" width="${ws[i].toFixed(1)}" height="86" rx="10" fill="${c}"/>` + (ws[i] > 96 ? t(p < .01 ? '<1%' : Math.round(p * 100) + '%', x + 16, y + 70, 30, { f: F8, c: '#ffffff' }) : ''); x += ws[i] + 6; });
    y += 110; const cw = (wI - 48) / 2;
    aloc.forEach(([n, v], i) => { const c = COR_AL[n] || PAL[i % PAL.length], p = v / tA, cx = P + 24 + (i % 2) * (cw + 0), cy = y + Math.floor(i / 2) * 52 + 30; s += `<rect x="${cx}" y="${cy - 20}" width="22" height="22" rx="6" fill="${c}"/>` + t(n, cx + 36, cy, 27, { f: F6, c: '#555555', max: cw - 250 }) + t(`${curto(ab(v))} · ${p < .01 ? '<1%' : Math.round(p * 100) + '%'}`, cx + cw - 30, cy, 27, { f: F8, c: PRETO, a: 'end' }); });
    y += Math.ceil(aloc.length / 2) * 52 + 40;
  }
  const cot = Object.fromEntries(ECO.cotacoes().map(q => [q.k, q]));
  const pos = l.map(x => ({ tk: x.k, nome: x.nome, sub: `pagou ${curto(ab(x.custo))}`, valor: x.atual, pct: x.pct }))
    .concat(pf?.robo ? [{ tk: 'ROBÔ', nome: 'Robô investidor', sub: `já rendeu ${curto(ab(pf.robo.rendeu))}`, valor: pf.robo.valor, nota: `+${curto(ab(pf.robo.rendeu))}` }] : [])
    .concat(pf?.poupanca ? [{ tk: 'POUP', nome: 'Poupança', sub: `rende ${String(pf.poupanca.taxaDia).replace('.', ',')}% ao dia`, valor: pf.poupanca.valor, nota: `+${curto(ab(pf.poupanca.rendeu))}` }] : [])
    .concat((pf?.cdbs || []).map(c => ({ tk: 'CDB', nome: `CDB de ${c.dias} dias`, sub: c.progresso >= 1 ? 'venceu, use .cdb resgatar' : `vence ${new Date(c.fim).toLocaleDateString('pt-BR', { ...TZ, day: '2-digit', month: '2-digit' })}`, valor: c.valor, nota: `+${c.taxa.toFixed(1).replace('.', ',')}%` })))
    .concat((pf?.cotas || []).map(c => ({ tk: c.tk || 'COTA', nome: c.empresa, sub: pl(c.qtd, 'cota', 'cotas'), valor: c.valor, pct: c.custo ? (c.valor / c.custo - 1) * 100 : null })))
    .concat((pf?.depositos || []).map(b => ({ tk: 'BANCO', nome: b.banco, sub: `rende ${String(b.juros).replace('.', ',')}% ao dia`, valor: b.valor }))).sort((a, b) => b.valor - a.valor);
  void cot;
  const m = pos.slice(0, 5), restoN = pos.length - m.length;
  s += secaoN('Maiores investimentos', 'valor de hoje', y); y += 92;
  if (!m.length) { s += t('Nada investido. Comece com .investir dolar 1000 ou .robo', P + 24, y + 40, 28, { f: F4, c: CINZA }); y += 80; }
  m.forEach((x, i) => { const yy = y + i * 100; if (i) s += `<rect x="${P + 24}" y="${yy}" width="${wI - 48}" height="2" fill="#f0f0f0"/>`;
    s += `<rect x="${P + 24}" y="${yy + 22}" width="104" height="56" rx="10" fill="#f1f4f2"/>` + t(String(x.tk).slice(0, 6), P + 76, yy + 59, 21, { f: F8, c: VERDE, a: 'middle', max: 92, enc: true })
      + t(x.nome, P + 150, yy + 48, 31, { f: F6, c: PRETO, max: 470 }) + t(x.sub, P + 150, yy + 80, 23, { f: F6, c: CINZA, max: 470 })
      + t(curto(ab(x.valor)), W - P - 24, yy + 48, 32, { f: F8, c: PRETO, a: 'end', max: 260, enc: true }) + (x.pct != null ? t(pc(x.pct, 1), W - P - 24, yy + 82, 25, { f: F8, c: cvN(x.pct), a: 'end' }) : x.nota ? t(x.nota, W - P - 24, yy + 82, 25, { f: F8, c: VERDE, a: 'end' }) : ''); });
  y += Math.max(1, m.length) * 100 + 20;
  s += rodapeN(y, 'o link com tudo vai no seu privado', restoN > 0 ? `+${pl(restoN, 'investimento', 'investimentos')}` : '');
  return png(y + 80, s);
}

/* ---------- cédulas ilustradas de cada moeda oficial (desenho próprio, não é reprodução de nota real) ---------- */
export function cedulaSvg(cod, x = 0, y = 0, w = 480, h = 230, { valor = '1' } = {}) {
  const m = ECO.MOEDAS_OFICIAIS[cod] || ECO.MOEDAS_OFICIAIS.BOT; const id = uid('ce'); const cor = m.cor;
  const sim = cod === 'BOT' ? 'A' : m.sim;
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cor}"/><stop offset="1" stop-color="${cor}" stop-opacity=".78"/></linearGradient></defs>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="url(#${id}g)"/>
  <g clip-path="url(#${id})">
    ${rosacea(x + w * 0.72, y + h * 0.5, 0.95, 5, 150, 25, 60, '#ffffff', 0.28)}
    ${rosacea(x + 40, y + h + 30, 0.8, 4, 120, 21, 50, '#ffffff', 0.16)}
    <rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="12" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
    <rect x="${x + 22}" y="${y + 22}" width="${w - 44}" height="${h - 44}" rx="9" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2" stroke-dasharray="2 4"/>
    <circle cx="${x + w * 0.72}" cy="${y + h * 0.5}" r="${h * 0.3}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
    <text x="${x + w * 0.72}" y="${y + h * 0.5 + h * 0.1}" fill="#fff" font-size="${sim.length > 2 ? h * 0.2 : h * 0.3}" font-weight="800" text-anchor="middle" ${FD}>${esc(sim)}</text>
    <text x="${x + 40}" y="${y + 70}" fill="#fff" font-size="40" font-weight="800" ${FD}>${esc(valor)}</text>
    <text x="${x + 40}" y="${y + 104}" fill="#fff" fill-opacity=".92" font-size="22" font-weight="700" ${FD}>${esc(corta(m.nome, 20))}</text>
    <text x="${x + 40}" y="${y + 132}" fill="#fff" fill-opacity=".75" font-size="17" ${FT}>${esc(m.pais)}</text>
    <text x="${x + 40}" y="${y + h - 40}" fill="#fff" fill-opacity=".9" font-size="20" font-weight="700" letter-spacing="3" ${FD}>${esc(cod)}</text>
    <text x="${x + w - 40}" y="${y + h - 40}" fill="#fff" fill-opacity=".9" font-size="40" font-weight="800" text-anchor="end" ${FD}>${esc(valor)}</text>
    <text x="${x + w / 2}" y="${y + h - 18}" fill="#fff" fill-opacity=".45" font-size="11" letter-spacing="2" text-anchor="middle" ${FT}>ILUSTRAÇÃO · ★彡 ASTA MD 彡★ · SEM VALOR REAL</text>
  </g>`;
}
/** galeria de cédulas com o câmbio de hoje */
export async function cartaoMoedas(nomeBot = 'ASTA MD') {
  const cw = (wI - 24) / 2, ch = 230, qs = ECO.cotacoes().filter(q => q.cat === 'moeda'), lista = [{ k: 'BRL', q: qs.find(q => q.k === 'BRL') }, ...qs.filter(q => !q.fixo).map(q => ({ k: q.k, cod: q.real, q }))];
  let s = topo(330, { bot: nomeBot, sobreT: 'Câmbio de hoje', valor: 'Moedas', frase: 'Quanto cada uma vale em reais e em moedas do bot' });
  lista.forEach((it, i) => { const x = P + (i % 2) * (cw + 24), y = 430 + Math.floor(i / 2) * (ch + 128), q = it.q || {}, r = it.k === 'BRL' ? 1 : (q.oficial?.valor || 0);
    s += cedulaSvg(it.cod || 'BRL', x, y, cw, ch) + t(it.k === 'BRL' ? 'Real' : `R$ ${r.toLocaleString('pt-BR', { maximumFractionDigits: r < 1 ? 4 : 2, minimumFractionDigits: 2 })}`, x + 4, y + ch + 48, 34, { f: F8 }) + (it.k === 'BRL' ? '' : t(pc(q.var24h || 0), x + cw - 4, y + ch + 48, 32, { f: F8, c: cv(q.var24h || 0), a: 'end' })) + t(`${preco(q.preco)} moedas do bot`, x + 4, y + ch + 86, 27, { f: F4, c: T.mu }); });
  const y = 430 + Math.ceil(lista.length / 2) * (ch + 128) + 28; s += rodape(y, nomeBot, 'cédulas ilustrativas'); return png(y + 48, s);
}

/* ======================= .bolsaempresas e .acaoempresa ======================= */
const diasTxt = (d) => d == null ? '—' : d < 1 ? 'menos de 1 dia' : pl(Math.round(d), 'dia', 'dias');
export async function cartaoBolsaEmpresas(l, { indice = 0, noticias = [], nomeBot = 'ASTA MD' } = {}) {
  const vm = l.reduce((a, x) => a + x.valorMercado, 0), idx = mediaSerie(l.map(x => semPicos(x.hist || []).filter(p => p[0] > Date.now() - 7 * 864e5)), 7 * 864e5, 56), temG = idx.length > 3 && idx.some(p => Math.abs(p[1]) > .01), hT = temG ? 800 : 410;
  let s = topo(hT, { bot: nomeBot, sobreT: 'Empresas dos jogadores em 24 horas', valor: pc(indice), frase: `${pl(l.length, 'empresa', 'empresas')} na bolsa, valem ${ab(vm)}`, graf: temG ? { pts: idx, fmt: (v) => pc(v, 1) } : null }), y = hT + 36;
  const m = l.slice(0, 10), rh = 116, h = 12 + Math.max(1, m.length) * rh; s += caixa(P, y, wI, h);
  if (!m.length) s += t('Nenhuma empresa abriu capital. O dono usa .empresa ipo', P, y + 80, 28, { f: F4, c: T.mu });
  m.forEach((x, i) => { const yy = y + 12 + i * rh; if (i) s += risco(yy, P, wI); s += selo(P, yy + 22, 76, x.ticker, corTk(x.ticker)) + t(x.nome, P + 108, yy + 54, 32, { max: 340 }) + t(`${pl(x.socios, 'sócio', 'sócios')}${x.yield7d > 0 ? `, dividendo ${pc(x.yield7d).slice(1)}` : ''}`, P + 108, yy + 88, 26, { f: F4, c: T.mu, max: 340 }) + linha(semPicos(x.hist || []).slice(-48), P + 490, yy + 38, 140, 42, cv(x.var24h)) + t(preco(x.preco), P + 800, yy + 68, 32, { a: 'end', max: 160, enc: true }) + t(pc(x.var24h, 1), W - P, yy + 68, 34, { f: F8, c: cv(x.var24h), a: 'end' }); });
  y += h + 40;
  if (noticias.length) { const ns = noticias.slice(0, 4), hn = 92 + ns.length * 60; s += caixa(P, y, wI, hn) + titulo('Notícias', P, y + 64); ns.forEach((n, i) => { s += t(n.txt, P, y + 118 + i * 60, 28, { f: F4, c: T.tx2, max: wI }); }); y += hn + 24; }
  y += 52; s += rodape(y, nomeBot, m[0] ? `.acaoempresa ${m[0].ticker} abre a ficha` : '.empresa ipo'); return png(y + 48, s);
}
export async function cartaoAcaoEmpresa(x, { nomes = {}, nomeBot = 'ASTA MD' } = {}) {
  const nm = (id) => nomes[id] || (id === 'ASTABANK' ? 'ASTABANK' : '+' + String(id).split('@')[0]), g = semPicos(x.hist || []).slice(-120), temG = g.length > 2, hT = temG ? 800 : 410;
  let s = topo(hT, { bot: nomeBot, sobreT: `${x.nome} (${x.ticker})`, valor: preco(x.preco), frase: [[pc(x.var24h), cv(x.var24h) === T.mu ? null : cv(x.var24h)], [`em 24 horas, humor ${limpa(x.humorTxt).toLowerCase()}`]], graf: temG ? { pts: g, fmt: (v) => curto(preco(v)) } : null }), y = hT + 36;
  const ind = [['Vale no total', ab(x.valorMercado)], ['Preço justo da cota', preco(x.justo)], ['A cota se paga em', diasTxt(x.pagaEmDias)], ['Dividendo em 7 dias', x.yield7d > 0 ? pc(x.yield7d).slice(1) : '—'], ['Lucro por hora', ab(x.lucroHora)], ['À venda', pl(x.aVenda, 'cota', 'cotas')]]; { const [q, ny] = quadro(y, ind, 3); s += q; y = ny; }
  const lista = (tt, linhas) => { const h = 92 + linhas.length * 60; s += caixa(P, y, wI, h) + titulo(tt, P, y + 64); linhas.forEach(([a, b, c], i) => { s += t(a, P, y + 122 + i * 60, 30, { f: F4, c: T.tx2, max: 620 }) + t(b, W - P, y + 122 + i * 60, 30, { c: c || T.tx, a: 'end' }); }); y += h + 40; };
  if (x.motivos?.length) lista('Por que está nesse preço', x.motivos.slice(0, 5).map(([a, d]) => [a, pc(d * 100, 0), d >= 0 ? T.up : T.dn]));
  if (x.donos?.length) lista('Maiores sócios', x.donos.slice(0, 5).map(([id, q]) => [nm(id), pl(q, 'cota', 'cotas')]));
  if (x.ofertas?.length) lista('Jogadores vendendo', x.ofertas.slice(0, 5).map(o => [`${pl(o.qtd, 'cota', 'cotas')}, oferta ${o.id}`, preco(o.preco), o.preco <= x.preco ? T.up : T.tx]));
  if (x.neg?.length) lista('Últimos negócios', x.neg.slice(0, 5).map(n => [`${n[1] === 'venda' ? 'Vendeu' : 'Comprou'} ${pl(n[2], 'cota', 'cotas')} ${new Date(n[0]).toLocaleString('pt-BR', { ...TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`, preco(n[3]), n[1] === 'venda' ? T.dn : T.up]));
  y += 52; s += rodape(y, nomeBot, `.comprarcota ${x.ticker} 5`); return png(y + 48, s);
}
