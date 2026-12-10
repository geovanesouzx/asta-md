// Operações de imagem usadas pelas figurinhas, edições de foto e wallpapers (sharp).
import { sharp, esc } from './base.js';

export const FORMAS = {
  circulo: ['Círculo', '<circle cx="256" cy="256" r="250"/>'],
  coracao: ['Coração', '<path d="M256 470 C 80 340 10 250 40 150 C 70 50 200 40 256 130 C 312 40 442 50 472 150 C 502 250 432 340 256 470 Z"/>'],
  estrela: ['Estrela', '<polygon points="256,10 318,186 504,190 356,302 410,490 256,380 102,490 156,302 8,190 194,186"/>'],
  hexagono: ['Hexágono', '<polygon points="256,6 472,131 472,381 256,506 40,381 40,131"/>'],
  triangulo: ['Triângulo', '<polygon points="256,14 502,490 10,490"/>'],
  losango: ['Losango', '<polygon points="256,6 506,256 256,506 6,256"/>'],
  oval: ['Oval', '<ellipse cx="256" cy="256" rx="250" ry="180"/>'],
  arredondado: ['Cantos arredondados', '<rect x="6" y="6" width="500" height="500" rx="90"/>'],
  gota: ['Gota', '<path d="M256 6 C 256 6 450 230 450 330 A 194 176 0 0 1 62 330 C 62 230 256 6 256 6 Z"/>'],
  octogono: ['Octógono', '<polygon points="156,6 356,6 506,156 506,356 356,506 156,506 6,356 6,156"/>'],
  pentagono: ['Pentágono', '<polygon points="256,6 506,188 410,500 102,500 6,188"/>'],
  cruz: ['Cruz', '<polygon points="176,6 336,6 336,176 506,176 506,336 336,336 336,506 176,506 176,336 6,336 6,176 176,176"/>'],
  escudo: ['Escudo', '<path d="M256 6 L 490 70 C 490 300 400 430 256 506 C 112 430 22 300 22 70 Z"/>'],
  balao: ['Balão de fala', '<path d="M60 40 H 452 A 50 50 0 0 1 502 90 V 340 A 50 50 0 0 1 452 390 H 210 L 110 500 L 130 390 H 60 A 50 50 0 0 1 10 340 V 90 A 50 50 0 0 1 60 40 Z"/>']
};

const quad = (buf) => sharp(buf, { failOn: 'none' }).rotate().resize(512, 512, { fit: 'cover', position: 'attention' });
const svgBuf = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${s}</svg>`);

export async function recortarForma(buf, forma, corBorda = null) {
  const [, d] = FORMAS[forma];
  let img = await quad(buf).ensureAlpha().composite([{ input: svgBuf(`<g fill="#fff">${d}</g>`), blend: 'dest-in' }]).png().toBuffer();
  if (corBorda) img = await sharp(img).composite([{ input: svgBuf(`<g fill="none" stroke="${corBorda}" stroke-width="14" stroke-linejoin="round">${d}</g>`) }]).png().toBuffer();
  return img;
}
export async function tingir(buf, hex) { return sharp(buf, { failOn: 'none' }).rotate().resize(512, 512, { fit: 'inside' }).tint(hex).png().toBuffer(); }
export async function borda(buf, hex, w = 18) {
  const b = await sharp(buf, { failOn: 'none' }).rotate().resize(512 - w * 2, 512 - w * 2, { fit: 'inside' }).png().toBuffer();
  return sharp(b).extend({ top: w, bottom: w, left: w, right: w, background: hex }).png().toBuffer();
}
export async function fundo(buf, hex) { return sharp(buf, { failOn: 'none' }).rotate().resize(512, 512, { fit: 'contain', background: hex }).flatten({ background: hex }).png().toBuffer(); }
export async function gradiente(buf, a, b, modo = 'overlay') {
  const base = await quad(buf).png().toBuffer();
  const g = svgBuf(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)" opacity="${modo === 'overlay' ? 0.55 : 1}"/>`);
  if (modo === 'duo') { const pb = await sharp(base).grayscale().toBuffer(); return sharp(pb).composite([{ input: g, blend: 'soft-light' }, { input: g, blend: 'multiply' }]).png().toBuffer(); }
  return sharp(base).composite([{ input: g, blend: 'overlay' }]).png().toBuffer();
}

const K = (m) => ({ width: 3, height: 3, kernel: m });
export const FILTROS = {
  pb: ['Preto e branco', (s) => s.grayscale()], sepia: ['Sépia', (s) => s.grayscale().tint('#a0784a')], negativo: ['Negativo', (s) => s.negate({ alpha: false })],
  blur1: ['Desfoque leve', (s) => s.blur(2)], blur2: ['Desfoque', (s) => s.blur(4)], blur3: ['Desfoque forte', (s) => s.blur(7)], blur4: ['Desfoque muito forte', (s) => s.blur(11)], blur5: ['Desfoque máximo', (s) => s.blur(16)],
  pixel1: ['Pixelado leve', 'pixel:96'], pixel2: ['Pixelado', 'pixel:64'], pixel3: ['Pixelado forte', 'pixel:40'], pixel4: ['Pixelado muito forte', 'pixel:24'], pixel5: ['Pixelado máximo', 'pixel:14'],
  clarear: ['Mais claro', (s) => s.modulate({ brightness: 1.35 })], escurecer: ['Mais escuro', (s) => s.modulate({ brightness: 0.65 })],
  contraste: ['Mais contraste', (s) => s.linear(1.4, -40)], suave: ['Menos contraste', (s) => s.linear(0.7, 38)],
  saturar: ['Cores fortes', (s) => s.modulate({ saturation: 1.9 })], dessaturar: ['Cores fracas', (s) => s.modulate({ saturation: 0.4 })],
  nitido: ['Mais nítido', (s) => s.sharpen({ sigma: 2 })], espelhar: ['Espelhado', (s) => s.flop()], virar: ['De cabeça para baixo', (s) => s.flip()],
  girar90: ['Girado 90°', (s) => s.rotate(90)], girar180: ['Girado 180°', (s) => s.rotate(180)], girar270: ['Girado 270°', (s) => s.rotate(270)],
  limiar: ['Só preto e branco puro', (s) => s.threshold(128)], quente: ['Tom quente', (s) => s.tint('#ffb07a').modulate({ saturation: 1.2 })], frio: ['Tom frio', (s) => s.tint('#7ab8ff')],
  vintage: ['Vintage', (s) => s.modulate({ saturation: 0.6 }).tint('#d9b38c').linear(0.9, 20)], noite: ['Visão noturna', (s) => s.grayscale().tint('#3cff7a').linear(1.3, -20)],
  sonho: ['Sonho', (s) => s.blur(3).modulate({ brightness: 1.2, saturation: 1.3 })], desenho: ['Desenho (contornos)', (s) => s.grayscale().convolve(K([-1, -1, -1, -1, 8, -1, -1, -1, -1])).negate({ alpha: false })],
  relevo: ['Relevo', (s) => s.grayscale().convolve(K([-2, -1, 0, -1, 1, 1, 0, 1, 2]))], neonborda: ['Contorno neon', (s) => s.convolve(K([-1, -1, -1, -1, 8, -1, -1, -1, -1])).modulate({ saturation: 3, brightness: 1.5 })],
  gama: ['Gama alto', (s) => s.gamma(2.2)], cartoon: ['Cartoon', 'poster:6'], posterizar: ['Poucas cores', 'poster:4'], retro8: ['8 cores retrô', 'poster:3'],
  arcoiris: ['Tons de arco-íris', (s) => s.modulate({ hue: 180, saturation: 1.6 })], invertercor: ['Cores trocadas', (s) => s.modulate({ hue: 90 })], roxear: ['Tons roxos', (s) => s.modulate({ hue: 270 })]
};
export async function filtro(buf, nome, tam = 512) {
  const f = FILTROS[nome][1];
  let s = sharp(buf, { failOn: 'none' }).rotate().resize(tam, tam, { fit: 'inside' });
  if (typeof f === 'string') {
    const [tipo, v] = f.split(':'); const n = Number(v);
    const meta = await s.png().toBuffer({ resolveWithObject: true });
    if (tipo === 'pixel') return sharp(meta.data).resize(n, null, { kernel: 'nearest' }).toBuffer().then(b => sharp(b).resize(meta.info.width, meta.info.height, { kernel: 'nearest' }).png().toBuffer());
    if (tipo === 'poster') return sharp(meta.data).png({ palette: true, colours: n, dither: 0 }).toBuffer().then(b => sharp(b).png().toBuffer());
  }
  return f(s).png().toBuffer();
}

export const MOLDURAS = {
  polaroid: 'Polaroid', filme: 'Filme fotográfico', tv: 'TV antiga', celular: 'Tela de celular', quadro: 'Quadro dourado',
  neon: 'Neon', vinheta: 'Vinheta', carimbo: 'Selo carimbado', fita: 'Fita adesiva', rasgado: 'Papel recortado'
};
export async function moldura(buf, tipo) {
  const im = (w, h) => sharp(buf, { failOn: 'none' }).rotate().resize(w, h, { fit: 'cover', position: 'attention' }).png().toBuffer();
  const W = 512;
  if (tipo === 'polaroid') return sharp({ create: { width: W, height: W, channels: 4, background: '#fdfdfd' } }).composite([{ input: await im(440, 380), top: 30, left: 36 }]).png().toBuffer();
  if (tipo === 'filme') { const furos = Array.from({ length: 10 }, (_, i) => `<rect x="${12 + i * 50}" y="10" width="28" height="20" rx="4" fill="#fff"/><rect x="${12 + i * 50}" y="482" width="28" height="20" rx="4" fill="#fff"/>`).join(''); return sharp({ create: { width: W, height: W, channels: 4, background: '#111' } }).composite([{ input: await im(W, 420), top: 46, left: 0 }, { input: svgBuf(furos) }]).png().toBuffer(); }
  if (tipo === 'tv') return sharp({ create: { width: W, height: W, channels: 4, background: '#5d4037' } }).composite([{ input: await sharp(await im(400, 330)).composite([{ input: Buffer.from('<svg width="400" height="330"><rect width="400" height="330" rx="40" fill="none" stroke="#222" stroke-width="16"/></svg>') }]).png().toBuffer(), top: 60, left: 30 }, { input: svgBuf('<circle cx="470" cy="150" r="18" fill="#222"/><circle cx="470" cy="220" r="18" fill="#222"/><rect x="150" y="430" width="212" height="40" rx="10" fill="#3e2723"/>') }]).png().toBuffer();
  if (tipo === 'celular') return sharp({ create: { width: W, height: W, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: svgBuf('<rect x="126" y="6" width="260" height="500" rx="40" fill="#111"/>') }, { input: await im(230, 440), top: 36, left: 141 }]).png().toBuffer();
  if (tipo === 'quadro') return sharp(await im(420, 420)).extend({ top: 46, bottom: 46, left: 46, right: 46, background: '#b8860b' }).composite([{ input: svgBuf('<rect x="18" y="18" width="476" height="476" fill="none" stroke="#ffd700" stroke-width="10"/><rect x="40" y="40" width="432" height="432" fill="none" stroke="#8b6508" stroke-width="6"/>') }]).png().toBuffer();
  if (tipo === 'neon') return sharp(await im(452, 452)).extend({ top: 30, bottom: 30, left: 30, right: 30, background: '#0a0a14' }).composite([{ input: svgBuf('<rect x="18" y="18" width="476" height="476" rx="26" fill="none" stroke="#ff2bd6" stroke-width="10"/><rect x="10" y="10" width="492" height="492" rx="32" fill="none" stroke="#ff2bd6" stroke-opacity=".35" stroke-width="14"/>') }]).png().toBuffer();
  if (tipo === 'vinheta') return sharp(await im(W, W)).composite([{ input: svgBuf('<defs><radialGradient id="v"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".85"/></radialGradient></defs><rect width="512" height="512" fill="url(#v)"/>') }]).png().toBuffer();
  if (tipo === 'carimbo') return sharp(await recortarForma(buf, 'circulo')).composite([{ input: svgBuf('<circle cx="256" cy="256" r="240" fill="none" stroke="#c62828" stroke-width="16" stroke-dasharray="20 10"/>') }]).png().toBuffer();
  if (tipo === 'fita') return sharp(await im(440, 440)).extend({ top: 36, bottom: 36, left: 36, right: 36, background: '#fff' }).composite([{ input: svgBuf('<rect x="-20" y="20" width="160" height="44" fill="#f5e6a8" opacity=".85" transform="rotate(-30 60 42)"/><rect x="380" y="440" width="160" height="44" fill="#f5e6a8" opacity=".85" transform="rotate(-30 460 462)"/>') }]).png().toBuffer();
  if (tipo === 'rasgado') { const pts = Array.from({ length: 33 }, (_, i) => `${i * 16},${i % 2 ? 14 : 2}`).join(' '); const pts2 = Array.from({ length: 33 }, (_, i) => `${512 - i * 16},${i % 2 ? 498 : 510}`).join(' '); return sharp(await im(W, W)).ensureAlpha().composite([{ input: svgBuf(`<polygon fill="#fff" points="${pts} 512,512 ${pts2} 0,512"/>`), blend: 'dest-in' }]).png().toBuffer(); }
  return im(W, W);
}

// texto em cima de uma imagem (legenda simples de meme)
export async function textoSobre(buf, t, pos = 'baixo') {
  const base = await quad(buf).png().toBuffer();
  const tam = Math.max(26, Math.min(64, Math.floor(900 / Math.max(6, t.length))));
  const y = pos === 'cima' ? tam + 14 : pos === 'meio' ? 256 + tam / 3 : 512 - 24;
  return sharp(base).composite([{ input: svgBuf(`<text x="256" y="${y}" text-anchor="middle" font-family="Impact, Arial Black, DejaVu Sans, sans-serif" font-weight="900" font-size="${tam}" fill="#fff" stroke="#000" stroke-width="${Math.max(3, tam / 10)}" paint-order="stroke">${esc(t.toUpperCase().slice(0, 40))}</text>`) }]).png().toBuffer();
}

export const TAMANHOS = {
  quadrada: ['Quadrada 1:1 (1080×1080)', 1080, 1080], retrato: ['Retrato 4:5 (1080×1350)', 1080, 1350], story: ['Story 9:16 (1080×1920)', 1080, 1920],
  paisagem: ['Paisagem 16:9 (1920×1080)', 1920, 1080], capayt: ['Capa YouTube (1280×720)', 1280, 720], capafb: ['Capa Facebook (1640×624)', 1640, 624],
  bannerx: ['Banner X/Twitter (1500×500)', 1500, 500], fotoperfil: ['Foto de perfil (640×640)', 640, 640], wallcel: ['Papel de parede celular (1080×2340)', 1080, 2340],
  wallpc: ['Papel de parede PC (1920×1080)', 1920, 1080], a4: ['Folha A4 (2480×3508)', 2480, 3508], miniatura: ['Miniatura (320×320)', 320, 320],
  cinema: ['Cinema 21:9 (2560×1080)', 2560, 1080], classica: ['Clássica 3:2 (1500×1000)', 1500, 1000], tres4: ['4:3 (1440×1080)', 1440, 1080]
};
export async function redimensionar(buf, w, h, modo = 'cover') {
  return sharp(buf, { failOn: 'none' }).rotate().resize(w, h, { fit: modo, position: 'attention', background: '#000' }).jpeg({ quality: 92 }).toBuffer();
}
