/**
 * ★彡 ASTA MD 彡★ — TEXTO COM FONTES DE VERDADE NAS IMAGENS
 *
 * Transforma o texto em desenho (curvas SVG) usando as fontes de dados/midias/fontes.
 * Assim as letras ficam IGUAIS em qualquer PC/celular (Windows, Termux, VPS), sem
 * depender das fontes instaladas no sistema.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as opentype from './vendor/opentype.min.mjs';
import { AsyncLocalStorage } from 'async_hooks';

/* ================= NOME + NÚMERO EMBAIXO (todas as molduras) =================
 * Cada moldura é gerada dentro de um "contexto" com o telefone da pessoa. Quando o desenho escreve
 * o NOME em letra grande, o telefone aparece logo abaixo, com a mesma fonte/cor (o nome sobe um pouco).
 * Cada geração tem o seu contexto: duas boas-vindas ao mesmo tempo não misturam os números. */
export const CTX_MOLDURA = new AsyncLocalStorage();
export function comTelefone(tel, fn) { return CTX_MOLDURA.run({ tel: tel || '', nomes: new Set(), injetou: 0 }, fn); }
const norm = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
/** o gerador avisa qual texto é o nome (com e sem maiúsculas) */
export function registrarNome(...nomes) { const c = CTX_MOLDURA.getStore(); if (c) for (const n of nomes) if (n) c.nomes.add(norm(n)); }
export const injetouTelefone = () => CTX_MOLDURA.getStore()?.injetou || 0;
const ehNome = (t) => { const c = CTX_MOLDURA.getStore(); return !!(c?.tel && c.nomes.size && c.nomes.has(norm(String(t).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")))); };
/** +55 75 99200-1699 */
export function formatarTelefone(n) {
  const d = String(n || '').replace(/\D/g, '');
  if (!d) return '';
  if (/^55\d{10,11}$/.test(d)) { const ddd = d.slice(2, 4), r = d.slice(4); return `+55 ${ddd} ${r.slice(0, r.length - 4)}-${r.slice(-4)}`; }
  if (d.length >= 10) return `+${d.slice(0, d.length - 8)} ${d.slice(-8, -4)}-${d.slice(-4)}`;
  return `+${d}`;
}
const tamTel = (tamNome) => Math.max(15, Math.min(26, Math.round(tamNome * 0.37)));
/** versão para molduras feitas com <text> comum: acha o nome grande e põe o telefone embaixo */
export function injetarTelSvg(svg) {
  const c = CTX_MOLDURA.getStore();
  if (!c?.tel || !c.nomes.size || typeof svg !== 'string' || c.injetou) return svg;
  return svg.replace(/<text\b([^>]*)>([^<]+)<\/text>/g, (tudo, attrs, conteudo) => {
    if (c.injetou || !ehNome(conteudo)) return tudo;
    const pega = (a) => (attrs.match(new RegExp(`\\b${a}="([^"]*)"`)) || [])[1];
    const tam = Number(pega('font-size')); const y = Number(pega('y'));
    if (!(tam >= 34) || !Number.isFinite(y)) return tudo;
    c.injetou++;
    const P = tamTel(tam), sobe = Math.round(P * 0.5);
    const novoNome = `<text${attrs.replace(/\by="[^"]*"/, `y="${y - sobe}"`)}>${conteudo}</text>`;
    const fam = pega('font-family') || 'DejaVu Sans, Arial, sans-serif';
    const tel = String(c.tel).replace(/[&<>]/g, '');
    return `${novoNome}<text x="${pega('x')}" y="${Math.round(y - sobe + tam * 0.27 + P * 1.0)}" font-family="${fam}" font-size="${P}" font-weight="600" fill="${pega('fill') || '#fff'}" text-anchor="${pega('text-anchor') || 'start'}" letter-spacing="1" opacity=".9">${tel}</text>`;
  });
}


const PASTA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'midias', 'fontes');
export const FONTES = {
  orbitron: 'orbitron-latin-700-normal.woff', orbitronBlack: 'orbitron-latin-900-normal.woff',
  cinzel: 'cinzel-latin-700-normal.woff', cinzelBlack: 'cinzel-latin-900-normal.woff',
  poppins: 'poppins-latin-400-normal.woff', poppinsSemi: 'poppins-latin-600-normal.woff', poppinsBold: 'poppins-latin-800-normal.woff',
  marker: 'permanent-marker-latin-400-normal.woff', bebas: 'bebas-neue-latin-400-normal.woff',
  playfair: 'playfair-display-latin-700-normal.woff', playfairBlack: 'playfair-display-latin-900-normal.woff', playfairItalic: 'playfair-display-latin-700-italic.woff',
  montserrat: 'montserrat-latin-400-normal.woff', montserratBold: 'montserrat-latin-700-normal.woff', montserratBlack: 'montserrat-latin-800-normal.woff',
  archivo: 'archivo-latin-400-normal.woff', archivoSemi: 'archivo-latin-600-normal.woff', archivoBold: 'archivo-latin-800-normal.woff',
  mono: 'share-tech-mono-latin-400-normal.woff', vibes: 'great-vibes-latin-400-normal.woff', pacifico: 'pacifico-latin-400-normal.woff'
};
const cache = new Map();
function fonte(nome) {
  if (cache.has(nome)) return cache.get(nome);
  let f = null;
  try { const b = fs.readFileSync(path.join(PASTA, FONTES[nome] || nome)); f = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); } catch (e) { console.error('[FONTE]', nome, e.message); }
  cache.set(nome, f);
  return f;
}
export const fontesOk = () => !!fonte('poppins');

// monta o "d" do SVG a partir dos comandos (o toPathData da biblioteca às vezes gera NaN)
const n2 = (v) => (Math.round(v * 100) / 100).toString();
function caminho(cmds) {
  let d = '';
  for (const c of cmds) {
    const vals = [c.x1, c.y1, c.x2, c.y2, c.x, c.y].filter(v => v !== undefined);
    if (vals.some(v => !Number.isFinite(v))) continue;
    if (c.type === 'M' || c.type === 'L') d += `${c.type}${n2(c.x)} ${n2(c.y)}`;
    else if (c.type === 'Q') d += `Q${n2(c.x1)} ${n2(c.y1)} ${n2(c.x)} ${n2(c.y)}`;
    else if (c.type === 'C') d += `C${n2(c.x1)} ${n2(c.y1)} ${n2(c.x2)} ${n2(c.y2)} ${n2(c.x)} ${n2(c.y)}`;
    else if (c.type === 'Z') d += 'Z';
  }
  return d;
}

/** Largura do texto (px) naquela fonte e tamanho. */
export function medir(nome, texto, tam, espaco = 0) {
  const f = fonte(nome) || fonte('poppins');
  if (!f) return String(texto).length * tam * 0.6;
  const reserva = fonte('poppins');
  let w = 0;
  for (const ch of String(texto)) {
    let g = f.charToGlyph(ch), fe = f;
    if ((!g || g.index === 0) && reserva && ch.trim()) { g = reserva.charToGlyph(ch); fe = reserva; }
    w += (g && g.index !== 0 ? (g.advanceWidth || 0) * (tam / fe.unitsPerEm) : tam * 0.3) + espaco;
  }
  return Math.max(0, w - espaco);
}

/**
 * Texto em curvas.
 * o: { fonte, tam, cor, ancora: 'start'|'middle'|'end', espaco, max (largura máxima: diminui a letra),
 *      contorno, grossura, extra (atributos SVG a mais, ex.: filter="url(#x)") }
 */
export function texto(t, x, y, o = {}) {
  // NOME grande + telefone embaixo (só na primeira vez que o nome aparece grande)
  const ctxM = CTX_MOLDURA.getStore();
  // o nome desenhado de novo (sombra, efeito glitch): sobe junto, sem repetir o telefone
  if (ctxM?.injetou && ctxM.sobe && !o.__semTel && (o.tam || 32) >= 34 && ehNome(t)) return texto(t, x, y - ctxM.sobe, { ...o, __semTel: true });
  if (ctxM?.tel && !ctxM.injetou && !o.__semTel && (o.tam || 32) >= 34 && ehNome(t)) {
    let tamR = o.tam || 32;
    if (o.max) { const w = medir(o.fonte || 'poppins', String(t), tamR, o.espaco || 0); if (w > o.max) tamR = Math.max(10, tamR * o.max / w); }
    ctxM.injetou++;
    const P = tamTel(tamR), sobe = Math.round(P * 0.5);
    ctxM.sobe = sobe;
    // cópia fraca (sombra) desenhada antes da principal: o telefone sai junto com a principal
    const opM = /opacity="([\d.]+)"/.exec(o.extra || ''); const fraco = !!opM && parseFloat(opM[1]) < 0.9;
    if (fraco) { ctxM.injetou = 0; return texto(t, x, y - sobe, { ...o, __semTel: true }); } // espera a cópia principal para pôr o telefone
    const fonteT = ['mono', 'orbitronBlack', 'orbitron', 'bebas'].includes(o.fonte) ? o.fonte : 'poppinsSemi';
    return texto(t, x, y - sobe, { ...o, __semTel: true }) + (texto(ctxM.tel, x, Math.round(y - sobe + tamR * 0.27 + P * 1.0), { fonte: fonteT, tam: P, cor: o.cor, ancora: o.ancora, max: o.max, espaco: 1, extra: 'opacity=".9"', __semTel: true }));
  }
  const nome = o.fonte || 'poppins';
  const f = fonte(nome) || fonte('poppins');
  t = String(t ?? '');
  let tam = o.tam || 32;
  const esp = o.espaco || 0;
  if (o.max) { const w = medir(nome, t, tam, esp); if (w > o.max) tam = Math.max(10, tam * o.max / w); }
  if (!f) { // sem fonte: cai para o texto comum do SVG
    const anc = o.ancora || 'start';
    return `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial, sans-serif" font-size="${tam}" font-weight="700" fill="${o.cor || '#fff'}" text-anchor="${anc}" ${o.extra || ''}>${t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</text>`;
  }
  const larg = medir(nome, t, tam, esp);
  let cx = o.ancora === 'middle' ? x - larg / 2 : o.ancora === 'end' ? x - larg : x;
  const escala = tam / f.unitsPerEm;
  const reserva = fonte('poppins');
  let d = '';
  for (const ch of t) {
    let g = f.charToGlyph(ch), fe = f;
    if ((!g || g.index === 0) && reserva && ch.trim()) { g = reserva.charToGlyph(ch); fe = reserva; } // letra que a fonte não tem
    if (!g || g.index === 0) { cx += tam * 0.3 + esp; continue; }
    d += caminho(g.getPath(cx, y, tam).commands);
    cx += (g.advanceWidth || 0) * (tam / fe.unitsPerEm) + esp;
  }
  void escala;
  const contorno = o.contorno ? ` stroke="${o.contorno}" stroke-width="${o.grossura || 2}" stroke-linejoin="round" paint-order="stroke"` : '';
  return `<path d="${d}" fill="${o.cor || '#fff'}"${contorno} ${o.extra || ''}/>`;
}
