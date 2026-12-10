// Texto em imagem (figurinhas de texto, logos, cards) usando as fontes do bot (textoCurvas)
import { sharp, TX, medir, esc } from './base.js';

export function quebrar(t, fonte, tam, max) {
  const pal = String(t).split(/\s+/).filter(Boolean); const linhas = []; let at = '';
  for (const p of pal) { const tent = at ? `${at} ${p}` : p; if (medir(fonte, tent, tam) > max && at) { linhas.push(at); at = p; } else at = tent; }
  if (at) linhas.push(at);
  return linhas;
}
// encaixa o texto num quadrado: devolve { linhas, tam }
export function encaixar(t, fonte, larg, alt, maxTam = 120) {
  for (let tam = maxTam; tam >= 18; tam -= 4) { const l = quebrar(t, fonte, tam, larg); if (l.length * tam * 1.15 <= alt && l.every(x => medir(fonte, x, tam) <= larg)) return { linhas: l, tam }; }
  return { linhas: quebrar(t, fonte, 18, larg).slice(0, 12), tam: 18 };
}
export function blocoTexto(t, { fonte = 'poppinsBold', cx = 256, cy = 256, larg = 460, alt = 460, cor = '#fff', contorno = '#000', grossura = 8, maxTam = 120, extra = '' } = {}) {
  const { linhas, tam } = encaixar(t, fonte, larg, alt, maxTam);
  const h = linhas.length * tam * 1.15; let y = cy - h / 2 + tam * 0.9;
  let out = '';
  for (const l of linhas) { out += TX(l, cx, y, { fonte, tam, cor, contorno, grossura, ancora: 'middle', extra }); y += tam * 1.15; }
  return out;
}

export const ESTILOS_TTP = {
  neon: 'Neon brilhante', sombra: 'Com sombra', contorno: 'Só contorno', caixa: 'Dentro de uma caixa', balao: 'Balão de fala',
  arcoiris: 'Arco-íris', fogo: 'Fogo', gelo: 'Gelo', dourado: 'Dourado', vertical: 'Uma letra por linha'
};
export const FONTES_TTP = { cinzel: 'cinzelBlack', marker: 'marker', pacifico: 'pacifico', vibes: 'vibes', bebas: 'bebas', orbitron: 'orbitronBlack', playfair: 'playfairBlack', mono: 'mono', montserrat: 'montserratBlack', poppins: 'poppinsBold' };

export async function ttp(t, { cor = '#ffffff', estilo = null, fonte = 'poppinsBold' } = {}) {
  t = String(t).slice(0, 120);
  let defs = '', fundo = '', fill = cor, contorno = '#000', gros = 8, extra = '';
  const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  if (estilo === 'neon') { defs = '<filter id="n"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'; fill = cor === '#ffffff' ? '#39ff14' : cor; contorno = '#ffffff'; gros = 2; extra = 'filter="url(#n)"'; }
  if (estilo === 'sombra') { defs = '<filter id="s"><feDropShadow dx="8" dy="8" stdDeviation="3" flood-color="#000" flood-opacity=".8"/></filter>'; extra = 'filter="url(#s)"'; gros = 4; }
  if (estilo === 'contorno') { fill = 'none'; contorno = cor === '#ffffff' ? '#fff' : cor; gros = 6; }
  if (estilo === 'caixa') { fundo = `<rect x="16" y="16" width="480" height="480" rx="60" fill="${cor === '#ffffff' ? '#1e88e5' : cor}"/>`; fill = '#fff'; gros = 0; contorno = null; }
  if (estilo === 'balao') { fundo = '<path d="M60 40 H 452 A 50 50 0 0 1 502 90 V 340 A 50 50 0 0 1 452 390 H 210 L 110 500 L 130 390 H 60 A 50 50 0 0 1 10 340 V 90 A 50 50 0 0 1 60 40 Z" fill="#fff" stroke="#000" stroke-width="8"/>'; fill = '#111'; contorno = null; gros = 0; }
  if (estilo === 'arcoiris') { defs = '<linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff0040"/><stop offset=".25" stop-color="#ffb300"/><stop offset=".5" stop-color="#39ff14"/><stop offset=".75" stop-color="#00b0ff"/><stop offset="1" stop-color="#d500f9"/></linearGradient>'; fill = 'url(#a)'; }
  if (estilo === 'fogo') { defs = grad('f', '#ffeb3b', '#ff3d00'); fill = 'url(#f)'; contorno = '#3e0000'; }
  if (estilo === 'gelo') { defs = grad('g', '#ffffff', '#4fc3f7'); fill = 'url(#g)'; contorno = '#01579b'; }
  if (estilo === 'dourado') { defs = grad('d', '#fff3b0', '#b8860b'); fill = 'url(#d)'; contorno = '#3e2700'; }
  if (estilo === 'vertical') t = [...t.replace(/\s+/g, '')].slice(0, 10).join(' ');
  const corpo = estilo === 'vertical'
    ? (() => { const l = [...t.replace(/\s/g, '')]; const tam = Math.min(90, 470 / l.length); return l.map((c, i) => TX(c, 256, 30 + tam * (i + 0.85), { fonte, tam, cor: fill, contorno, grossura: gros, ancora: 'middle' })).join(''); })()
    : blocoTexto(t, { fonte, cor: fill, contorno, grossura: gros, extra, larg: estilo === 'balao' ? 400 : 460, alt: estilo === 'balao' ? 300 : 460, cy: estilo === 'balao' ? 215 : 256 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><defs>${defs}</defs>${fundo}${corpo}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

// cartão de texto (fundo cor/gradiente) — usado em canal e ferramentas
export async function cartao(t, { a = '#1e88e5', b = null, w = 1080, h = 1080, fonte = 'poppinsBold', cor = '#fff', titulo = '' } = {}) {
  const fundoS = b ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>` : `<rect width="${w}" height="${h}" fill="${a}"/>`;
  const tit = titulo ? TX(titulo, w / 2, 130, { fonte: 'montserratBlack', tam: 64, cor, ancora: 'middle', max: w - 120 }) : '';
  const corpo = blocoTexto(t, { fonte, cx: w / 2, cy: h / 2 + (titulo ? 50 : 0), larg: w - 160, alt: h - (titulo ? 360 : 240), cor, contorno: null, grossura: 0, maxTam: 110 });
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${fundoS}${tit}${corpo}</svg>`)).png().toBuffer();
}
export { esc };
