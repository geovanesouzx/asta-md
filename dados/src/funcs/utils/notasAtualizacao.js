/**
 * ★彡 ASTA MD 彡★ — CAPA DA NOTA DE ATUALIZAÇÃO (formato status, 1080x1920)
 * d = { versao, anterior, data, hora, bot, foto (Buffer da arte), comandos, novidades, correcoes, codinome }
 */
import sharp from 'sharp';
import { texto as X, medir } from './textoCurvas.js';

const W = 1080, H = 1920;
const limpar = (t) => String(t ?? '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B00}-\u{2BFF}\u{1D400}-\u{1D7FF}]/gu, '').replace(/[*_`~★彡]/g, '').replace(/\s+/g, ' ').trim();
const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');
const S = (corpo, defs = '', w = W, h = H) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs>${corpo}</svg>`);
const partes = (v) => { const p = String(v).split('.'); return { maior: p.slice(0, 2).join('.'), menor: p[2] ? '.' + p.slice(2).join('.') : '' }; };
const bot = (d) => limpar(d.bot) || 'ASTA MD';

async function malha(cores, fundo, blur = 140) {
  const circ = cores.map(([x, y, r, c, o = 1]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`).join('');
  return sharp(S(`<rect width="${W}" height="${H}" fill="${fundo}"/>${circ}`)).blur(blur).png().toBuffer();
}
async function arteRecorte(foto, w, h, mask, pos = 'attention') {
  const b = await sharp(foto).resize(w, h, { fit: 'cover', position: pos }).png().toBuffer();
  return mask ? sharp(b).composite([{ input: S(mask, '', w, h), blend: 'dest-in' }]).png().toBuffer() : b;
}
const granulado = (op = .05) => `<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${op} 0"/></filter>`;
const sombra = (id = 'sb', o = .55, b = 24, dy = 18) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${b}" flood-color="#000" flood-opacity="${o}"/></filter>`;

/* 1 · EDITORIAL — arte em cima esfumando no preto, tipografia grande e limpa */
async function m1(d) {
  const arte = await arteRecorte(d.foto, W, 1240);
  const { maior, menor } = partes(d.versao);
  const defs = granulado(.06) + `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".64" stop-color="#0a0a0a" stop-opacity=".92"/><stop offset=".7" stop-color="#0a0a0a"/></linearGradient>`;
  const xM = 90, wMaior = medir('montserratBlack', maior, 260);
  const corpo = `<rect width="${W}" height="${H}" fill="url(#f)"/>
  ${X('NOTA DE ATUALIZAÇÃO', xM, 1150, { fonte: 'montserratBold', tam: 30, cor: '#e11d48', espaco: 8 })}
  ${X(maior, xM - 8, 1400, { fonte: 'montserratBlack', tam: 260, cor: '#ffffff' })}
  ${X(menor, xM - 8 + wMaior, 1400, { fonte: 'montserrat', tam: 260, cor: '#ffffff', extra: 'opacity=".35"' })}
  ${d.codinome ? X(limpar(d.codinome), xM, 1480, { fonte: 'playfairItalic', tam: 52, cor: '#f5f5f5', max: W - 180 }) : ''}
  <rect x="${xM}" y="1540" width="${W - 180}" height="1.5" fill="#ffffff" opacity=".18"/>
  ${[['Lançada em', d.data], ['Comandos', fmt(d.comandos)], ['Novidades', String(d.novidades || 0)]].map(([k, v], i) => X(k.toUpperCase(), xM + i * 310, 1600, { fonte: 'montserratBold', tam: 20, cor: '#8a8a8a', espaco: 4 }) + X(v, xM + i * 310, 1655, { fonte: 'montserratBlack', tam: 44, cor: '#ffffff' })).join('')}
  <rect x="${xM}" y="1715" width="${W - 180}" height="1.5" fill="#ffffff" opacity=".18"/>
  ${X(bot(d), xM, 1800, { fonte: 'montserratBlack', tam: 34, cor: '#ffffff', espaco: 6 })}
  ${X(d.anterior ? `Atualizado de v${d.anterior}` : 'Atualizado', W - xM, 1800, { fonte: 'montserrat', tam: 26, cor: '#8a8a8a', ancora: 'end' })}
  <rect width="${W}" height="${H}" filter="url(#gr)"/>`;
  return sharp({ create: { width: W, height: H, channels: 3, background: '#0a0a0a' } }).composite([{ input: arte, top: 0, left: 0 }, { input: S(corpo, defs) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 1 · EDITORIAL em 4:3 (1440x1080) — arte à direita esfumando no preto, texto à esquerda */
async function m1Paisagem(d) {
  const LW = 1440, LH = 1080;
  const arte = await sharp(d.foto).resize(900, LH, { fit: 'cover', position: 'attention' }).png().toBuffer();
  const { maior, menor } = partes(d.versao);
  const defs = granulado(.06) + `<linearGradient id="f" x1="0" y1="0" x2="1" y2="0"><stop offset=".33" stop-color="#0a0a0a"/><stop offset=".55" stop-color="#0a0a0a" stop-opacity=".8"/><stop offset=".8" stop-color="#0a0a0a" stop-opacity="0"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset=".75" stop-color="#0a0a0a" stop-opacity="0"/><stop offset="1" stop-color="#0a0a0a" stop-opacity=".7"/></linearGradient>`;
  const xM = 90, wMaior = medir('montserratBlack', maior, 210);
  const corpo = `<rect width="${LW}" height="${LH}" fill="url(#f)"/><rect width="${LW}" height="${LH}" fill="url(#b)"/>
  ${X(bot(d), xM, 130, { fonte: 'montserratBlack', tam: 30, cor: '#ffffff', espaco: 6 })}
  ${X('NOTA DE ATUALIZAÇÃO', xM, 400, { fonte: 'montserratBold', tam: 28, cor: '#e11d48', espaco: 8 })}
  ${X(maior, xM - 6, 600, { fonte: 'montserratBlack', tam: 210, cor: '#ffffff' })}
  ${X(menor, xM - 6 + wMaior, 600, { fonte: 'montserrat', tam: 210, cor: '#ffffff', extra: 'opacity=".35"' })}
  ${d.codinome ? X(limpar(d.codinome), xM, 675, { fonte: 'playfairItalic', tam: 48, cor: '#f5f5f5', max: 720 }) : ''}
  <rect x="${xM}" y="730" width="720" height="1.5" fill="#ffffff" opacity=".18"/>
  ${[['Lançada em', d.data], ['Comandos', fmt(d.comandos)], ['Novidades', String(d.novidades || 0)]].map(([k, v], i) => X(k.toUpperCase(), xM + i * 260, 790, { fonte: 'montserratBold', tam: 19, cor: '#8a8a8a', espaco: 4 }) + X(v, xM + i * 260, 842, { fonte: 'montserratBlack', tam: 40, cor: '#ffffff' })).join('')}
  <rect x="${xM}" y="895" width="720" height="1.5" fill="#ffffff" opacity=".18"/>
  ${X(d.anterior ? `Atualizado de v${d.anterior}` : 'Atualizado', xM, 960, { fonte: 'montserrat', tam: 24, cor: '#8a8a8a' })}
  <rect width="${LW}" height="${LH}" filter="url(#gr)"/>`;
  return sharp({ create: { width: LW, height: LH, channels: 3, background: '#0a0a0a' } }).composite([{ input: arte, top: 0, left: LW - 900 }, { input: S(corpo, defs, LW, LH) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 2 · KEYNOTE — preto puro, arte flutuando com brilho, versão em degradê */
async function m2(d) {
  const tam = 700;
  const arte = await arteRecorte(d.foto, tam, tam, `<rect width="${tam}" height="${tam}" rx="120"/>`);
  const hs = tam + 360;
  const halo = await sharp(d.foto).resize(tam, tam, { fit: 'cover' }).modulate({ saturation: 2, brightness: 1.2 }).extend({ top: 180, bottom: 180, left: 180, right: 180, background: '#000000' }).blur(90).png().toBuffer();
  const haloM = await sharp(halo).composite([{ input: S(`<radialGradient id="h"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="${hs}" height="${hs}" fill="url(#h)"/>`, '', hs, hs), blend: 'dest-in' }]).png().toBuffer();
  const reflexo = await sharp(arte).flip().composite([{ input: S(`<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient><rect width="${tam}" height="${tam}" fill="url(#r)"/>`, '', tam, tam), blend: 'dest-in' }]).png().toBuffer();
  const defs = `<linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a78bfa"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#fb923c"/></linearGradient>`;
  const corpo = `${X(bot(d), W / 2, 200, { fonte: 'poppinsSemi', tam: 34, cor: '#a1a1aa', ancora: 'middle', espaco: 10 })}
  ${X(`Versão ${d.versao}`, W / 2, 1410, { fonte: 'poppinsBold', tam: 120, cor: 'url(#t)', ancora: 'middle', max: W - 120 })}
  ${d.codinome ? X(limpar(d.codinome), W / 2, 1490, { fonte: 'poppinsSemi', tam: 46, cor: '#f4f4f5', ancora: 'middle', max: W - 160 }) : ''}
  ${X(`${fmt(d.comandos)} comandos  ·  ${d.novidades || 0} novidades  ·  ${d.correcoes || 0} correções`, W / 2, 1560, { fonte: 'poppins', tam: 30, cor: '#a1a1aa', ancora: 'middle', max: W - 160 })}
  <rect x="${W / 2 - 190}" y="1650" width="380" height="84" rx="42" fill="#ffffff"/>${X('Disponível agora', W / 2, 1704, { fonte: 'poppinsSemi', tam: 32, cor: '#000000', ancora: 'middle' })}
  ${X(d.data, W / 2, 1810, { fonte: 'poppins', tam: 26, cor: '#71717a', ancora: 'middle' })}`;
  const top = 330;
  return sharp({ create: { width: W, height: H, channels: 3, background: '#000000' } })
    .composite([{ input: haloM, left: (W - hs) / 2, top: top - 180 + 40 }, { input: arte, left: (W - tam) / 2, top }, { input: reflexo, left: (W - tam) / 2, top: top + tam + 10 }, { input: S(corpo, defs) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 3 · AURORA — malha de cores suave, cartão de vidro e muito respiro */
async function m3(d) {
  const fundo = await malha([[150, 300, 420, '#7c3aed'], [950, 500, 460, '#e11d48'], [300, 1300, 520, '#0ea5e9'], [900, 1650, 420, '#f59e0b', .9], [540, 900, 300, '#ec4899', .8]], '#0b0420');
  const cw = 900, ch = 1500, cx = 90, cy = 210;
  const vidro = await sharp(fundo).extract({ left: cx, top: cy, width: cw, height: ch }).blur(40).modulate({ brightness: 1.08 }).composite([{ input: S(`<rect width="${cw}" height="${ch}" rx="64" fill="#fff" fill-opacity=".12"/>`, '', cw, ch) }, { input: S(`<rect width="${cw}" height="${ch}" rx="64"/>`, '', cw, ch), blend: 'dest-in' }]).png().toBuffer();
  const aw = 780, ah = 760;
  const arte = await arteRecorte(d.foto, aw, ah, `<rect width="${aw}" height="${ah}" rx="44"/>`);
  const { maior, menor } = partes(d.versao);
  const wM = medir('poppinsBold', maior, 170);
  const defs = sombra('sb', .45, 30, 22);
  const corpo = `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="64" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  <rect x="${cx + 60}" y="${cy + 60 + ah + 60 - 760 - 60 + 760}" width="0" height="0"/>
  ${X('NOVA VERSÃO', cx + 60, 1150, { fonte: 'poppinsSemi', tam: 28, cor: '#ffffff', espaco: 8, extra: 'opacity=".75"' })}
  ${X(maior, cx + 54, 1330, { fonte: 'poppinsBold', tam: 170, cor: '#ffffff' })}${X(menor, cx + 54 + wM, 1330, { fonte: 'poppins', tam: 170, cor: '#ffffff', extra: 'opacity=".55"' })}
  ${d.codinome ? X(limpar(d.codinome), cx + 60, 1405, { fonte: 'poppinsSemi', tam: 44, cor: '#ffffff', max: cw - 120 }) : ''}
  ${[['Data', d.data], ['Comandos', fmt(d.comandos)], ['Novidades', String(d.novidades || 0)]].map(([k, v], i) => `<rect x="${cx + 60 + i * 262}" y="1460" width="246" height="150" rx="30" fill="#ffffff" fill-opacity=".14" stroke="#ffffff" stroke-opacity=".25"/>${X(k, cx + 88 + i * 262, 1512, { fonte: 'poppins', tam: 24, cor: '#ffffff', extra: 'opacity=".75"' })}${X(v, cx + 88 + i * 262, 1574, { fonte: 'poppinsBold', tam: 40, cor: '#ffffff', max: 200 })}`).join('')}
  ${X(bot(d), W / 2, 1830, { fonte: 'poppinsBold', tam: 30, cor: '#ffffff', ancora: 'middle', espaco: 8, extra: 'opacity=".9"' })}`;
  return sharp(fundo).composite([{ input: vidro, left: cx, top: cy }, { input: S(`<rect x="${cx + 60}" y="${cy + 60}" width="${aw}" height="${ah}" rx="44" fill="#000" filter="url(#sb)"/>`, defs) }, { input: arte, left: cx + 60, top: cy + 60 }, { input: S(corpo, defs) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 4 · LUXO — preto e dourado, moldura em arco, serifada elegante */
async function m4(d) {
  const aw = 760, ah = 1000;
  const arco = `<path d="M0 ${aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${aw} ${aw / 2} V${ah} H0Z"/>`;
  const arte = await arteRecorte(d.foto, aw, ah, arco);
  const ax = (W - aw) / 2, ay = 230;
  const defs = granulado(.05) + `<linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e7b4"/><stop offset=".5" stop-color="#c9a24b"/><stop offset="1" stop-color="#8a6a25"/></linearGradient><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#0b0b0b" stop-opacity="0"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient>`;
  const corpo = `<path transform="translate(${ax - 22} ${ay - 22})" d="M0 ${aw / 2 + 22} A${aw / 2 + 22} ${aw / 2 + 22} 0 0 1 ${aw + 44} ${aw / 2 + 22} V${ah + 44} H0Z" fill="none" stroke="url(#o)" stroke-width="2"/>
  <rect x="${ax}" y="${ay + ah - 300}" width="${aw}" height="300" fill="url(#fd)"/>
  ${X(bot(d).toUpperCase(), W / 2, 150, { fonte: 'cinzel', tam: 34, cor: '#c9a24b', ancora: 'middle', espaco: 14 })}
  <rect x="${W / 2 - 40}" y="1300" width="80" height="2" fill="url(#o)"/>
  ${X('Versão', W / 2, 1390, { fonte: 'playfairItalic', tam: 56, cor: '#e8dcc0', ancora: 'middle' })}
  ${X(d.versao, W / 2, 1530, { fonte: 'playfairBlack', tam: 150, cor: 'url(#o)', ancora: 'middle', max: W - 160 })}
  ${d.codinome ? X(limpar(d.codinome).toUpperCase(), W / 2, 1610, { fonte: 'cinzel', tam: 30, cor: '#e8dcc0', ancora: 'middle', espaco: 8, max: W - 160 }) : ''}
  <rect x="200" y="1670" width="${W - 400}" height="1" fill="url(#o)" opacity=".7"/>
  ${X(`${d.data}   ·   ${fmt(d.comandos)} COMANDOS   ·   ${d.novidades || 0} NOVIDADES`, W / 2, 1740, { fonte: 'cinzel', tam: 24, cor: '#a39274', ancora: 'middle', espaco: 3, max: W - 160 })}
  ${X(d.anterior ? `anteriormente v${d.anterior}` : '', W / 2, 1800, { fonte: 'playfairItalic', tam: 26, cor: '#6f6553', ancora: 'middle' })}
  <rect width="${W}" height="${H}" filter="url(#gr)"/>`;
  return sharp({ create: { width: W, height: H, channels: 3, background: '#0b0b0b' } }).composite([{ input: arte, left: ax, top: ay }, { input: S(corpo, defs) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 5 · BOLD POSTER — estilo pôster suíço: vermelho, preto e branco, números gigantes */
async function m5(d) {
  const aw = W, ah = 1000;
  const duo = await sharp(d.foto).resize(aw, ah, { fit: 'cover', position: 'attention' }).grayscale().linear(1.25, -20).tint({ r: 220, g: 30, b: 50 }).png().toBuffer();
  const { maior, menor } = partes(d.versao);
  const corpo = `<rect y="1000" width="${W}" height="${H - 1000}" fill="#f4f1ea"/>
  ${X(maior, 70, 1290, { fonte: 'montserratBlack', tam: 300, cor: '#111111', espaco: -6 })}
  ${X(menor || '', 70 + medir('montserratBlack', maior, 300, -6), 1290, { fonte: 'montserratBlack', tam: 300, cor: '#e11d48', espaco: -6 })}
  <rect x="70" y="1340" width="${W - 140}" height="8" fill="#111"/>
  ${X('NOTA DE ATUALIZAÇÃO', 70, 1420, { fonte: 'montserratBlack', tam: 46, cor: '#111111', espaco: 2 })}
  ${d.codinome ? X(limpar(d.codinome), 70, 1480, { fonte: 'montserrat', tam: 38, cor: '#111111', max: W - 140 }) : ''}
  ${[['DATA', d.data], ['COMANDOS', fmt(d.comandos)], ['NOVIDADES', String(d.novidades || 0)], ['CORREÇÕES', String(d.correcoes || 0)]].map(([k, v], i) => { const x = 70 + (i % 2) * 470, y = 1560 + Math.floor(i / 2) * 120; return X(k, x, y, { fonte: 'montserratBold', tam: 22, cor: '#e11d48', espaco: 4 }) + X(v, x, y + 56, { fonte: 'montserratBlack', tam: 48, cor: '#111' }); }).join('')}
  <rect x="0" y="0" width="${W}" height="140" fill="#e11d48"/>${X(bot(d), 70, 92, { fonte: 'montserratBlack', tam: 52, cor: '#ffffff', espaco: 4 })}${X(`v${d.versao}`, W - 70, 92, { fonte: 'montserratBlack', tam: 52, cor: '#ffffff', ancora: 'end' })}
  <circle cx="${W - 150}" cy="1000" r="110" fill="#e11d48"/>${X('NOVO', W - 150, 1016, { fonte: 'montserratBlack', tam: 46, cor: '#fff', ancora: 'middle', espaco: 2 })}`;
  return sharp({ create: { width: W, height: H, channels: 3, background: '#111111' } }).composite([{ input: duo, left: 0, top: 0 }, { input: S(corpo) }]).jpeg({ quality: 92 }).toBuffer();
}

/* 6 · NEON NOITE — arte com moldura de luz, tipografia fina e brilhante */
async function m6(d) {
  const fundo = await malha([[540, 700, 520, '#4c1d95'], [100, 1500, 420, '#be185d', .8], [1000, 1300, 380, '#1d4ed8', .8]], '#05010d', 160);
  const aw = 820, ah = 1020, ax = (W - aw) / 2, ay = 200;
  const arte = await arteRecorte(d.foto, aw, ah, `<rect width="${aw}" height="${ah}" rx="40"/>`);
  const defs = `<filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0abfc"/><stop offset="1" stop-color="#67e8f9"/></linearGradient><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#05010d" stop-opacity="0"/><stop offset="1" stop-color="#05010d" stop-opacity=".95"/></linearGradient>`;
  const corpo = `<rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="40" fill="url(#fd)"/>
  <rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="40" fill="none" stroke="url(#n)" stroke-width="5" filter="url(#gl)"/>
  <g filter="url(#gl)">${X(`v${d.versao}`, W / 2, 1150, { fonte: 'poppinsBold', tam: 150, cor: '#ffffff', ancora: 'middle', max: aw - 40 })}</g>
  ${X('ATUALIZAÇÃO INSTALADA', W / 2, 1340, { fonte: 'poppinsSemi', tam: 34, cor: '#f0abfc', ancora: 'middle', espaco: 10 })}
  ${d.codinome ? X(limpar(d.codinome), W / 2, 1420, { fonte: 'poppinsBold', tam: 56, cor: '#ffffff', ancora: 'middle', max: W - 140 }) : ''}
  ${[['DATA', d.data], ['COMANDOS', fmt(d.comandos)], ['NOVIDADES', String(d.novidades || 0)]].map(([k, v], i) => X(k, 220 + i * 320, 1540, { fonte: 'poppinsSemi', tam: 22, cor: '#a5b4fc', ancora: 'middle', espaco: 4 }) + X(v, 220 + i * 320, 1600, { fonte: 'poppinsBold', tam: 46, cor: '#ffffff', ancora: 'middle' })).join('')}
  <rect x="${W / 2 - 1}" y="1510" width="1" height="0"/>
  ${X(bot(d), W / 2, 1780, { fonte: 'poppinsBold', tam: 32, cor: '#ffffff', ancora: 'middle', espaco: 10, extra: 'opacity=".85"' })}
  ${X(d.anterior ? `de v${d.anterior} para v${d.versao}` : '', W / 2, 1830, { fonte: 'poppins', tam: 24, cor: '#a5b4fc', ancora: 'middle' })}`;
  return sharp(fundo).composite([{ input: arte, left: ax, top: ay }, { input: S(corpo, defs) }]).jpeg({ quality: 92 }).toBuffer();
}

const MODELOS = { 1: ['Editorial', m1], 2: ['Keynote', m2], 3: ['Aurora', m3], 4: ['Luxo', m4], 5: ['Pôster Suíço', m5], 6: ['Neon Noite', m6] };
export const MODELOS_NOTA = Object.fromEntries(Object.entries(MODELOS).map(([n, [nome]]) => [n, { nome }]));
export async function gerarNota(n, d, { formato = 'status' } = {}) {
  if (formato === '4x3' && Number(n) === 1) return m1Paisagem(d);
  return (MODELOS[n] || MODELOS[1])[1](d);
}
export async function folhaNotas(nums, d, titulo = 'Capas da nota de atualização') {
  const cw = 360, ch = 640, gap = 24, topo = 80, cols = Math.min(3, nums.length), rows = Math.ceil(nums.length / cols);
  const FW = cols * cw + (cols + 1) * gap, FH = topo + rows * (ch + 56 + gap);
  let txt = `<rect width="${FW}" height="${FH}" fill="#0b0f19"/>${X(titulo, FW / 2, 52, { fonte: 'poppinsBold', tam: 30, cor: '#fff', ancora: 'middle' })}`;
  const comps = [];
  for (const [i, n] of nums.entries()) {
    const x = gap + (i % cols) * (cw + gap), y = topo + Math.floor(i / cols) * (ch + 56 + gap);
    comps.push({ input: await sharp(await gerarNota(n, d)).resize(cw, ch).toBuffer(), left: x, top: y });
    txt += X(`${n} — ${MODELOS[n][0]}`, x + cw / 2, y + ch + 38, { fonte: 'poppinsSemi', tam: 24, cor: '#e5e7eb', ancora: 'middle' });
  }
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${FH}">${txt}</svg>`)).composite(comps).jpeg({ quality: 88 }).toBuffer();
}

/* =====================================================================
 *  MONTAR A NOTA COMPLETA (imagem 4:3 + texto) a partir do README e do LEIA-ME
 * ===================================================================== */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { negrito, frase } from './temaGrimorio.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const cmpV = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
const lerArq = (f) => { try { return fs.readFileSync(path.join(RAIZ, f), 'utf-8'); } catch { return ''; } };

/** destaques: linhas "- " da "Última atualização" do README */
function destaquesReadme() {
  const md = lerArq('README.md');
  const i = md.indexOf('NOVIDADES:INICIO'), j = md.indexOf('NOVIDADES:FIM');
  if (i < 0 || j < 0) return [];
  const bloco = md.slice(i, j);
  const k = bloco.search(/###\s.*[ÚU]ltima atualiza/i);
  const trecho = k >= 0 ? bloco.slice(k).split(/\n###\s/)[0] : bloco;
  return trecho.split('\n').map(l => l.trim()).filter(l => /^-\s/.test(l)).map(l => l.replace(/^-\s*/, '').replace(/<[^>]+>/g, '').replace(/\*\*(.+?)\*\*/g, '*$1*').replace(/`([^`]+)`/g, '$1').trim());
}
/** seções do LEIA-ME entre as versões (de, para] */
function secoesLeiaMe(de, para) {
  const txt = lerArq('LEIA-ME-ASTA-MD.txt').replace(/\r/g, '');
  const re = /^v(\d+\.\d+\.\d+)\s+[—-]\s+(.+)$/gm;
  const marcas = [...txt.matchAll(re)];
  const out = [];
  marcas.forEach((m, idx) => {
    const v = m[1];
    if (de && cmpV(v, de) <= 0) return;
    if (para && cmpV(v, para) > 0) return;
    const ini = m.index + m[0].length, fim = idx + 1 < marcas.length ? marcas[idx + 1].index : txt.length;
    const corpo = txt.slice(ini, fim).split('\n').filter(l => !/^=+\s*$/.test(l.trim()));
    out.push({ versao: v, titulo: m[2].trim(), linhas: corpo });
  });
  return out.sort((a, b) => cmpV(b.versao, a.versao));
}
function linhasBonitas(linhas) {
  const r = [];
  for (const l0 of linhas) {
    const l = l0.replace(/\s+$/, '');
    if (!l.trim()) { if (r.length && r[r.length - 1] !== '║') r.push('║'); continue; }
    const t = l.trim();
    if (/^[A-ZÀ-Ý0-9 !/().,+&-]{4,}$/.test(t) && !/^-/.test(t)) { r.push(`╠═ *${t}*`); continue; }
    if (/^-\s/.test(t)) { r.push(`╠ ✦ ${t.replace(/^-\s*/, '')}`); continue; }
    if (/^\s{2,}/.test(l)) { r.push(`║    ${t}`); continue; }
    r.push(`║ ${t}`);
  }
  while (r.length && r[r.length - 1] === '║') r.pop();
  return r;
}

/** "FOTOS EM TODOS OS DOWNLOADS + !hd / !fullhd" -> ["Fotos em todos os downloads", ".hd / .fullhd"] */
function itensDoTitulo(titulo) {
  // separa por " + " fora de parênteses
  const partes = []; let atual = '', nivel = 0;
  const t0 = String(titulo || '');
  for (let k = 0; k < t0.length; k++) {
    const c = t0[k];
    if (c === '(') nivel++; else if (c === ')') nivel = Math.max(0, nivel - 1);
    if (nivel === 0 && t0.slice(k, k + 3) === ' + ') { partes.push(atual); atual = ''; k += 2; continue; }
    atual += c;
  }
  partes.push(atual);
  return partes.map(t => t.trim()).filter(Boolean).map(t => {
    let x = t.replace(/!(\w)/g, '.$1')
      .split(' ').map(w => (/\p{L}/u.test(w) && w === w.toUpperCase() && !/^(MD|PV|IA|HD|MP3|LID|QR|GIF|RPG|API|TM)$/.test(w.replace(/[^\p{L}\d]/gu, '')) ? w.toLowerCase() : w)).join(' ');
    return x.replace(/^(\p{L})/u, (m) => m.toUpperCase());
  });
}

/**
 * Nota SÓ da versão nova (modelo "um bloco por versão", curtinho).
 * @param {{de?: string, para?: string, botNome?: string, foto?: Buffer, prefixo?: string}} o
 * @returns {Promise<{imagem: Buffer|null, legenda: string, texto: string}>}
 */
export async function montarNota({ de, para, botNome = '★彡 ASTA MD 彡★', foto, prefixo = '.' } = {}) {
  let pkg = {}; try { pkg = JSON.parse(lerArq('package.json')); } catch { }
  para = para || pkg.version || '0.0.0';
  const sec = secoesLeiaMe(null, para).find(x => x.versao === para) || secoesLeiaMe(null, para)[0] || null;
  const itens = sec ? itensDoTitulo(sec.titulo) : [];
  const agora = new Date();
  const data = agora.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const hora = agora.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
  const linhasSec = sec?.linhas || [];
  const novidades = Math.max(itens.length, linhasSec.filter(l => /^\s*-\s/.test(l)).length);
  const correcoes = linhasSec.filter(l => /corrig|consert|arrum|travando|sem erro/i.test(l)).length;
  const codinome = (itens[0] || '').replace(/^(.{0,32})(\s.*)?$/u, '$1').replace(/(\s+(em|e|de|do|da|dos|das|os|as|o|a|com|para|no|na))+$/i, '').trim();
  let imagem = null;
  try {
    const arte = foto || fs.readFileSync(path.join(RAIZ, 'dados', 'midias', 'menu.jpg'));
    imagem = await gerarNota(1, { versao: para, anterior: de, data, hora, bot: botNome, foto: arte, comandos: pkg.astaComandos || 0, novidades, correcoes, codinome }, { formato: '4x3' });
  } catch (e) { console.log('[NOTA] imagem não gerada:', e?.message); }
  const legenda = `☘️ ${negrito('ATUALIZADO')} ☘️\n📦 ${de ? `v${de} » ` : ''}*v${para}*`;
  const bloco = itens.length ? itens.map(t => `│ ✦ ${t}`).join('\n') : '│ ✦ Melhorias e correções';
  const texto = `☘️ ${negrito('NOTA DE ATUALIZAÇÃO')} ☘️\n📦 ${de ? `v${de} » v${para}` : `v${para}`}\n📅 ${data}\n\n\n╭─ ${negrito('v' + para)}\n${bloco}\n╰──────────────\n\n\n💡 Tem uma ideia? Use ${prefixo}sugestao`;
  return { imagem, legenda, texto };
}

/** envia a nota (imagem + texto) para um chat */
export function detalhesVersao(para) {
  let pkg = {}; try { pkg = JSON.parse(lerArq('package.json')); } catch { }
  para = para || pkg.version || '0.0.0';
  const sec = secoesLeiaMe(null, para).find(x => x.versao === para);
  if (!sec) return null;
  return `📋 ${negrito('O QUE MUDOU NA v' + para)}\n\n${linhasBonitas(sec.linhas).join('\n')}`.replace(/!(\w)/g, '.$1');
}

export async function enviarNota(sock, jid, o = {}) {
  const n = await montarNota(o);
  let pkgV = {}; try { pkgV = JSON.parse(lerArq('package.json')); } catch { }
  const verN = o.para || pkgV.version;
  let foiBotao = false;
  if (n.imagem && o.botao !== false) {
    try {
      const { sendButtons, quickReply } = await import('./buttonMenu.js');
      await sendButtons(sock, jid, { image: n.imagem, text: n.legenda, footer: o.botNome || '', buttons: [quickReply('📋 VER O QUE MUDOU', `${o.prefixo || '.'}oquemudou ${verN}`)] });
      foiBotao = true;
    } catch (e) { console.log('[NOTA] capa com botão falhou:', e?.message); }
  }
  if (n.imagem && !foiBotao) await sock.sendMessage(jid, { image: n.imagem, caption: n.legenda, __semTema: true });
  await sock.sendMessage(jid, { text: n.texto, __semTema: true });
  return n;
}

/**
 * Manda a nota da versão mais recente (capa + texto) para TODOS os grupos do bot,
 * pulando os grupos excluídos do !tm, com pausa entre um grupo e outro.
 * @returns {Promise<{total, ok, falhas, parado}>}
 */
export async function enviarNotaGrupos(sock, { prefixo = '.', excluidos = [], intervaloSeg = 10, botNome, aviso = async () => { }, marcar = true, gruposDir } = {}) {
  if (global.__astaNotaGrupos?.ativo) throw new Error('já tem um envio da nota em andamento');
  const job = global.__astaNotaGrupos = { ativo: true, parar: false, ok: 0, falhas: 0, total: 0 };
  try {
    const nota = await montarNota({ botNome, prefixo });
    const metas = await sock.groupFetchAllParticipating();
    const grupos = Object.keys(metas).filter(g => !excluidos.includes(g));
    const eu = [sock.user?.id, sock.user?.lid].filter(Boolean).map(x => String(x).split(':')[0].split('@')[0]);
    // marca todo mundo sem @ no texto (igual ao !hidetag/!tmm), menos o bot e quem desativou as marcações
    const mencoesDo = (g) => {
      if (!marcar) return [];
      let mark = {};
      if (gruposDir) { try { mark = JSON.parse(fs.readFileSync(path.join(gruposDir, `${g}.json`), 'utf-8')).mark || {}; } catch { } }
      return (metas[g]?.participants || []).map(p => p.id).filter(id => id && !eu.includes(String(id).split('@')[0]) && !['0', 'games'].includes(mark[id]));
    };
    job.total = grupos.length;
    let imgMsg = null;
    for (const [i, g] of grupos.entries()) {
      if (job.parar) break;
      try {
        if (nota.imagem) {
          // a imagem sobe 1 vez só; nos outros grupos o bot reaproveita o arquivo
          let foi = false;
          if (imgMsg?.message?.imageMessage) { try { await sock.relayMessage(g, { imageMessage: { ...imgMsg.message.imageMessage, caption: nota.legenda } }, {}); foi = true; } catch { } }
          if (!foi) { const m = await sock.sendMessage(g, { image: nota.imagem, caption: nota.legenda, __semTema: true }); if (!imgMsg) imgMsg = m; }
        }
        const mm = mencoesDo(g);
        await sock.sendMessage(g, { text: nota.texto, __semTema: true, ...(mm.length ? { mentions: mm } : {}) });
        job.ok++;
      } catch { job.falhas++; }
      if (i < grupos.length - 1 && !job.parar) await new Promise(r => setTimeout(r, Math.max(1, intervaloSeg) * 1000));
    }
    await aviso(`📰 *Nota de atualização enviada aos grupos*${marcar ? ' (marcando todos)' : ''}\n\n✅ Enviada: ${job.ok}\n❌ Falhas: ${job.falhas}\n👥 Total: ${job.total}${job.parar ? '\n⏹️ Envio interrompido por você.' : ''}`);
    return { total: job.total, ok: job.ok, falhas: job.falhas, parado: job.parar };
  } finally { job.ativo = false; }
}
