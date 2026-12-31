/**
 * ★彡 ASTA MD 彡★ — MODELOS DA IMAGEM DE BOAS-VINDAS
 *
 * 1–5  : só a foto de perfil do membro (com estilos diferentes)
 * 6–10 : cartões com foto, nome, grupo e número do membro
 * 21–30: super detalhados (bvModelos2.js)
 * 11–20: cartões temáticos (sakura, level up, galáxia, grimório, natal, synthwave,
 *        ingresso VIP, camisa de time, pixel 8-bit, mangá)
 *
 * gerarModeloBV(n, { foto, nome, grupo, numero }) -> Buffer JPG
 */
import sharp from 'sharp';
import { TEMAS2, MODELOS_BV2, textosTema2 } from './bvModelos2.js';
import { texto as XT, registrarNome, injetarTelSvg, medir } from './textoCurvas.js';
// SVG -> imagem passando pela regra "telefone embaixo do nome"
const svgB = (s) => Buffer.from(typeof s === 'string' ? injetarTelSvg(s) : s);

const FONTE = "DejaVu Sans, Arial, Helvetica, sans-serif";
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const limpar = (t, n = 40) => String(t ?? '').replace(/[\u0000-\u001f]/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').trim().slice(0, n);
const curto = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

export const MODELOS_BV = {
  1: { nome: 'Foto pura', tipo: 'foto', desc: 'só a foto de perfil, do jeito que ela é' },
  2: { nome: 'Foto redonda', tipo: 'foto', desc: 'foto redonda com anel colorido, fundo desfocado' },
  3: { nome: 'Polaroid', tipo: 'foto', desc: 'foto revelada com moldura branca' },
  4: { nome: 'Moldura neon', tipo: 'foto', desc: 'foto com borda neon brilhando' },
  5: { nome: 'Story', tipo: 'foto', desc: 'foto em pé, estilo story, fundo desfocado' },
  6: { nome: 'Cartão clássico', tipo: 'cartao', desc: 'foto, nome, grupo e nº do membro' },
  7: { nome: 'Capa (estilo Discord)', tipo: 'cartao', desc: 'capa colorida com a foto por cima' },
  8: { nome: 'Minimalista claro', tipo: 'cartao', desc: 'fundo claro e limpo' },
  9: { nome: 'Cyber neon', tipo: 'cartao', desc: 'grade neon roxa e azul' },
  10: { nome: 'Carteirinha', tipo: 'cartao', desc: 'carteirinha de membro do grupo' },
  11: { nome: 'Sakura', tipo: 'tema', desc: 'flores de cerejeira, rosa estilo anime' },
  12: { nome: 'Level Up', tipo: 'tema', desc: 'RPG gamer: moldura hexagonal, XP e nível' },
  13: { nome: 'Galáxia', tipo: 'tema', desc: 'nebulosa, estrelas e planeta com anel' },
  14: { nome: 'Grimório', tipo: 'tema', desc: 'círculo mágico verde com detalhes dourados' },
  15: { nome: 'Natal', tipo: 'tema', desc: 'neve, pisca-pisca e a foto virando enfeite' },
  16: { nome: 'Synthwave', tipo: 'tema', desc: 'retrô anos 80: sol, grade neon e letra cromada' },
  17: { nome: 'Ingresso VIP', tipo: 'tema', desc: 'ingresso dourado com canhoto e número' },
  18: { nome: 'Camisa de time', tipo: 'tema', desc: 'campo de futebol e camisa com nome e número' },
  19: { nome: 'Pixel 8-bit', tipo: 'tema', desc: 'fliperama: foto pixelada, corações e PRESS START' },
  20: { nome: 'Mangá', tipo: 'tema', desc: 'quadrinho preto e branco com balão de fala' },
  ...MODELOS_BV2
};

async function fotoBase(foto, tam, nome, cor = '#7c3aed') {
  if (foto) { try { return await sharp(foto).resize(tam, tam, { fit: 'cover' }).png().toBuffer(); } catch { } }
  // sem foto: iniciais do nome; se o "nome" for só número, um bonequinho
  const ini = limpar(nome, 30).split(' ').filter((p) => /\p{L}/u.test(p)).slice(0, 2).map((p) => (p.match(/\p{L}/u)?.[0] || '')).join('').toUpperCase();
  const dentro = ini
    ? `<text x="50%" y="54%" font-family="${FONTE}" font-size="${Math.round(tam * 0.42)}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="middle">${esc(ini)}</text>`
    : `<g fill="#fff" opacity=".9"><circle cx="${tam / 2}" cy="${tam * 0.38}" r="${tam * 0.17}"/><path d="M${tam * 0.18} ${tam} C${tam * 0.2} ${tam * 0.66} ${tam * 0.36} ${tam * 0.6} ${tam / 2} ${tam * 0.6} C${tam * 0.64} ${tam * 0.6} ${tam * 0.8} ${tam * 0.66} ${tam * 0.82} ${tam} Z"/></g>`;
  return sharp(svgB(`<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}"><rect width="100%" height="100%" fill="${cor}"/>${dentro}</svg>`)).png().toBuffer();
}
async function recortar(buf, tam, forma = 'circulo', raio = 0) {
  const m = forma === 'circulo'
    ? `<circle cx="${tam / 2}" cy="${tam / 2}" r="${tam / 2}" fill="#fff"/>`
    : `<rect width="${tam}" height="${tam}" rx="${raio}" fill="#fff"/>`;
  return sharp(buf).resize(tam, tam).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}">${m}</svg>`), blend: 'dest-in' }]).png().toBuffer();
}
async function desfocado(foto, w, h, nome, escurecer = 0.45) {
  const b = await fotoBase(foto, Math.max(w, h), nome);
  const bg = await sharp(b).resize(w, h, { fit: 'cover' }).blur(28).modulate({ saturation: 1.3 }).png().toBuffer();
  return sharp(bg).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000" opacity="${escurecer}"/></svg>`) }]).png().toBuffer();
}
const jpg = (img) => sharp(img).jpeg({ quality: 90 }).toBuffer();

/* =====================================================================
 * MODELOS TEMÁTICOS 11–20 (cartões 1000 px, servem para boas-vindas e registro)
 * ===================================================================== */
const SERIF = "Georgia, DejaVu Serif, Times New Roman, serif";
const MONO = "DejaVu Sans Mono, Consolas, Courier New, monospace";
// tamanho da letra que cabe na largura (texto longo diminui sozinho)
const caber = (t, larg, tam, fator = 0.62) => Math.max(18, Math.min(tam, Math.floor(larg / (Math.max(1, String(t).length) * fator))));
// números "aleatórios" sempre iguais (a prévia fica igual à imagem de verdade)
const semente = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
async function recortarForma(buf, w, h, forma) {
  return sharp(buf).resize(w, h, { fit: 'cover' }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${forma}</svg>`), blend: 'dest-in' }]).png().toBuffer();
}
const montar = async (svg, camadas) => jpg(await sharp(svgB(svg)).composite(camadas).png().toBuffer());
const hexPts = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 90); return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

function textosTema(registro) {
  return registro ? {
    sakura: 'REGISTRO FLORESCEU', sakuraSub: 'acabou de se registrar no',
    lvl: 'NOVO JOGADOR REGISTRADO', lvlGuild: 'SERVIDOR',
    gal: 'NOVA ESTRELA REGISTRADA', galSub: 'agora brilha no',
    grim: 'UM NOVO MAGO FOI REGISTRADO', grimSub: 'assinou o pacto com o',
    natal: 'REGISTRO DE NATAL', natalSub: 'ganhou lugar na lista do',
    synth: 'REGISTRADO(A)', synthSub: 'conectado ao',
    ticket: 'PASSE DE REGISTRO', ticketSub: 'ACESSO LIBERADO AO',
    fut: 'CONTRATO ASSINADO', futSub: 'novo reforço do',
    pixel: 'SAVE CRIADO!', pixelSub: 'NOVO JOGO NO', vol: 'REGISTRO',
    manga: 'REGISTRADO!!', mangaSub: 'CAPÍTULO 1: o registro no'
  } : {
    sakura: 'BEM-VINDO(A)', sakuraSub: 'floresceu em',
    lvl: 'NOVO MEMBRO NA PARTY', lvlGuild: 'GUILDA',
    gal: 'UMA NOVA ESTRELA CHEGOU', galSub: 'agora brilha em',
    grim: 'UM NOVO MAGO DESPERTOU', grimSub: 'recebeu o grimório de',
    natal: 'FELIZ NATAL E BEM-VINDO(A)', natalSub: 'chegou de trenó em',
    synth: 'BEM-VINDO(A)', synthSub: 'entrou na frequência de',
    ticket: 'ENTRADA VIP', ticketSub: 'ACESSO LIBERADO AO GRUPO',
    fut: 'REFORÇO CONTRATADO', futSub: 'novo jogador do time',
    pixel: 'PLAYER ENTROU!', pixelSub: 'NOVA FASE:', vol: 'VOLUME',
    manga: 'BEM-VINDO(A)!!', mangaSub: 'CAPÍTULO NOVO EM'
  };
}

const TEMAS = {
  /* 11 — SAKURA (anime) */
  11: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 500, A = 260, ax = 70, ay = (H - A) / 2;
    const r = semente(11);
    const flor = (x, y, s, rot, op) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${op}">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0 C-9 -10 -8 -24 0 -28 C8 -24 9 -10 0 0Z" fill="#f9a8d4"/>`).join('')}<circle r="4" fill="#fde68a"/></g>`;
    const petala = (x, y, s, rot) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 -10 C7 -10 10 -2 0 9 C-10 -2 -7 -10 0 -10Z" fill="#f472b6" opacity=".75"/>`;
    let enfeites = '';
    for (let i = 0; i < 26; i++) enfeites += petala(r() * W, r() * H, 0.7 + r() * 1.3, r() * 360);
    const galho = `<path d="M${W} 40 C 880 60 820 30 760 80 C 720 110 690 100 640 130" stroke="#6b3a2a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M820 50 C 800 20 780 18 760 10" stroke="#6b3a2a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M720 105 C 700 140 690 160 700 190" stroke="#6b3a2a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    let floresGalho = '';
    [[960, 40], [900, 60], [850, 45], [800, 75], [760, 12], [740, 90], [690, 115], [650, 128], [700, 185], [870, 30], [780, 60]].forEach(([x, y], i) => floresGalho += flor(x, y, 0.9 + (i % 3) * 0.25, i * 37, 0.95));
    const tamN = caber(nomeL, 560, 60);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1f6"/><stop offset=".55" stop-color="#fbcfe8"/><stop offset="1" stop-color="#f9a8d4"/></linearGradient>
<radialGradient id="sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/><circle cx="${W - 230}" cy="${H - 60}" r="260" fill="url(#sol)"/>
<path d="M0 ${H - 70} C 200 ${H - 120} 420 ${H - 40} 620 ${H - 90} S ${W - 80} ${H - 60} ${W} ${H - 100} V ${H} H 0 Z" fill="#f472b6" opacity=".25"/>
<g transform="translate(150 -25) scale(0.85)">${galho}${floresGalho}</g>${enfeites}
<circle cx="${ax + A / 2}" cy="${H / 2}" r="${A / 2 + 16}" fill="#fff"/><circle cx="${ax + A / 2}" cy="${H / 2}" r="${A / 2 + 16}" fill="none" stroke="#ec4899" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
${flor(ax + A - 10, ay + 30, 1.4, 20, 1)}
<text x="390" y="150" font-family="${FONTE}" font-size="26" font-weight="700" fill="#db2777" letter-spacing="8">${esc(T.sakura)}</text>
<text x="390" y="230" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="#831843">${esc(nomeL)}</text>
<text x="390" y="280" font-family="${FONTE}" font-size="26" fill="#9d174d">${esc(T.sakuraSub)} ${esc(grupoL)}</text>
<rect x="390" y="315" width="${250 + num.length * 18}" height="58" rx="29" fill="#fff" opacity=".85"/>
<text x="416" y="354" font-family="${FONTE}" font-size="28" font-weight="700" fill="#be185d">${R.membro} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#ec4899'), A);
    return montar(svg, [{ input: av, left: ax, top: ay }]);
  },

  /* 12 — LEVEL UP (RPG gamer) */
  12: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 520, A = 270, cx = 190, cy = H / 2;
    let raios = '';
    for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180, b = (i * 20 + 8) * Math.PI / 180; raios += `<polygon points="${cx},${cy} ${cx + 900 * Math.cos(a)},${cy + 900 * Math.sin(a)} ${cx + 900 * Math.cos(b)},${cy + 900 * Math.sin(b)}" fill="#fbbf24" opacity=".05"/>`; }
    const r = semente(12); let faisca = '';
    for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H, s = 2 + r() * 4; faisca += `<path d="M${x} ${y - s * 2} L${x + s / 2} ${y} L${x} ${y + s * 2} L${x - s / 2} ${y}Z" fill="#fde68a" opacity="${0.3 + r() * 0.6}"/>`; }
    const tamN = caber(nomeL, 520, 50);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>
<linearGradient id="xp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#a3e635"/></linearGradient>
<filter id="br" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>${raios}${faisca}
<polygon points="${hexPts(cx, cy, A / 2 + 34)}" fill="#fbbf24" opacity=".55" filter="url(#br)"/>
<polygon points="${hexPts(cx, cy, A / 2 + 26)}" fill="url(#ouro)"/><polygon points="${hexPts(cx, cy, A / 2 + 12)}" fill="#0b1026"/>
<rect x="${cx - 62}" y="${cy + A / 2 + 2}" width="124" height="40" rx="8" fill="#0b1026" stroke="#fbbf24" stroke-width="3"/>
<text x="${cx}" y="${cy + A / 2 + 31}" font-family="${FONTE}" font-size="22" font-weight="800" fill="#fbbf24" text-anchor="middle">LVL 1</text>
<text x="380" y="120" font-family="${FONTE}" font-size="74" font-weight="900" fill="url(#ouro)" stroke="#78350f" stroke-width="2" font-style="italic">LEVEL UP!</text>
<text x="384" y="162" font-family="${FONTE}" font-size="22" font-weight="700" fill="#a5b4fc" letter-spacing="5">${esc(T.lvl)}</text>
<text x="380" y="235" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="#fff">${esc(nomeL)}</text>
<text x="380" y="285" font-family="${FONTE}" font-size="22" fill="#c7d2fe">${esc(T.lvlGuild)}: <tspan font-weight="700" fill="#fff">${esc(grupoL)}</tspan></text>
<text x="380" y="340" font-family="${FONTE}" font-size="20" font-weight="700" fill="#86efac">XP</text>
<rect x="420" y="322" width="480" height="24" rx="12" fill="#111827" stroke="#334155" stroke-width="2"/><rect x="422" y="324" width="476" height="20" rx="10" fill="url(#xp)"/>
<text x="900" y="372" font-family="${FONTE}" font-size="18" fill="#86efac" text-anchor="end">100 / 100</text>
<rect x="380" y="395" width="${260 + num.length * 16}" height="56" rx="10" fill="#fbbf24" opacity=".15" stroke="#fbbf24" stroke-width="2"/>
<text x="402" y="432" font-family="${FONTE}" font-size="26" font-weight="800" fill="#fde68a">${R.MEMBRO} ${esc(num)}</text></svg>`;
    const av = await recortarForma(await fotoBase(foto, A, nome, '#4338ca'), A, A, `<polygon points="${hexPts(A / 2, A / 2, A / 2)}" fill="#fff"/>`);
    return montar(svg, [{ input: av, left: cx - A / 2, top: Math.round(cy - A / 2) }]);
  },

  /* 13 — GALÁXIA */
  13: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 520, A = 250, cx = 200, cy = H / 2;
    const r = semente(13); let est = '';
    for (let i = 0; i < 160; i++) est += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(r() * 1.8 + 0.3).toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
    const brilho = (x, y, s) => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="#fff"/>`;
    const tamN = caber(nomeL, 540, 58);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="bg" cx=".3" cy=".5" r=".9"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#020617"/></radialGradient>
<filter id="neb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="45"/></filter>
<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
<linearGradient id="pl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#9d174d"/></linearGradient>
<linearGradient id="tx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0e7ff"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
<ellipse cx="300" cy="200" rx="260" ry="140" fill="#7c3aed" opacity=".45" filter="url(#neb)"/>
<ellipse cx="760" cy="380" rx="300" ry="120" fill="#db2777" opacity=".35" filter="url(#neb)"/>
<ellipse cx="620" cy="90" rx="200" ry="90" fill="#0ea5e9" opacity=".30" filter="url(#neb)"/>${est}
${brilho(560, 70, 14)}${brilho(930, 200, 10)}${brilho(120, 470, 12)}${brilho(470, 450, 8)}
<g transform="translate(880 430)"><ellipse rx="120" ry="26" fill="none" stroke="#fde68a" stroke-width="5" opacity=".7" transform="rotate(-18)"/><circle r="62" fill="url(#pl)"/><path d="M-62 0 A62 62 0 0 0 62 0" fill="#000" opacity=".25"/><path d="M-114 30 A120 26 0 0 0 114 -38" fill="none" stroke="#fde68a" stroke-width="5" opacity=".9" transform="rotate(-2)"/></g>
<ellipse cx="${cx}" cy="${cy}" rx="${A / 2 + 60}" ry="${A / 2 - 40}" fill="none" stroke="#a5b4fc" stroke-width="2" opacity=".6" transform="rotate(-20 ${cx} ${cy})"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 12}" fill="#a78bfa" filter="url(#gl)"/><circle cx="${cx}" cy="${cy}" r="${A / 2 + 6}" fill="#e0e7ff"/>
<circle cx="${cx - (A / 2 + 60) * 0.94}" cy="${cy + 52}" r="9" fill="#fde68a"/>
<text x="400" y="150" font-family="${FONTE}" font-size="24" font-weight="700" fill="#a5b4fc" letter-spacing="7">${esc(T.gal)}</text>
<text x="400" y="232" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="url(#tx)">${esc(nomeL)}</text>
<text x="400" y="282" font-family="${FONTE}" font-size="25" fill="#cbd5e1">${esc(T.galSub)} ${esc(grupoL)}</text>
<text x="400" y="350" font-family="${FONTE}" font-size="26" font-weight="700" fill="#fde68a">${R.membro} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#6d28d9'), A);
    return montar(svg, [{ input: av, left: cx - A / 2, top: Math.round(cy - A / 2) }]);
  },

  /* 14 — GRIMÓRIO (magia, verde e preto) */
  14: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 520, A = 230, cx = 210, cy = H / 2;
    const r = semente(14);
    let runas = '';
    for (let i = 0; i < 36; i++) { const a = i * 10 * Math.PI / 180, R1 = A / 2 + 52, R2 = A / 2 + (i % 3 ? 62 : 72); runas += `<line x1="${cx + R1 * Math.cos(a)}" y1="${cy + R1 * Math.sin(a)}" x2="${cx + R2 * Math.cos(a)}" y2="${cy + R2 * Math.sin(a)}" stroke="#4ade80" stroke-width="3"/>`; }
    const estrela = Array.from({ length: 5 }, (_, i) => { const a = (-90 + i * 144) * Math.PI / 180; return `${cx + (A / 2 + 46) * Math.cos(a)},${cy + (A / 2 + 46) * Math.sin(a)}`; }).join(' ');
    let brasas = '';
    for (let i = 0; i < 40; i++) brasas += `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 2.6 + 0.6}" fill="#86efac" opacity="${0.2 + r() * 0.6}"/>`;
    const canto = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 0 H70 M0 0 V70 M12 12 H50 M12 12 V50 M0 0 L28 28" stroke="#d4af37" stroke-width="3" fill="none"/><circle cx="${x + sx * 28}" cy="${y + sy * 28}" r="5" fill="#d4af37"/>`;
    const tamN = caber(nomeL, 500, 56, 0.58);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="bg" cx=".22" cy=".5" r=".9"><stop offset="0" stop-color="#14532d"/><stop offset=".55" stop-color="#052e16"/><stop offset="1" stop-color="#020604"/></radialGradient>
<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset="1" stop-color="#d4af37"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>${brasas}
<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="#d4af37" stroke-width="2" opacity=".7"/>
${canto(34, 34, 1, 1)}${canto(W - 34, 34, -1, 1)}${canto(34, H - 34, 1, -1)}${canto(W - 34, H - 34, -1, -1)}
<g filter="url(#gl)" opacity=".9"><circle cx="${cx}" cy="${cy}" r="${A / 2 + 80}" fill="none" stroke="#22c55e" stroke-width="6"/><polygon points="${estrela}" fill="none" stroke="#22c55e" stroke-width="5"/></g>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 80}" fill="none" stroke="#86efac" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${A / 2 + 46}" fill="none" stroke="#86efac" stroke-width="2"/>
<polygon points="${estrela}" fill="none" stroke="#bbf7d0" stroke-width="2"/>${runas}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 8}" fill="#052e16" stroke="url(#ouro)" stroke-width="6"/>
<text x="440" y="150" font-family="${SERIF}" font-size="24" fill="#86efac" letter-spacing="6">${esc(T.grim)}</text>
<line x1="440" y1="170" x2="900" y2="170" stroke="#d4af37" stroke-width="1.5" opacity=".7"/>
<text x="440" y="242" font-family="${SERIF}" font-size="${tamN}" font-weight="700" fill="url(#ouro)">${esc(nomeL)}</text>
<text x="440" y="292" font-family="${SERIF}" font-size="25" font-style="italic" fill="#d1fae5">${esc(T.grimSub)} ${esc(grupoL)}</text>
<line x1="440" y1="322" x2="900" y2="322" stroke="#d4af37" stroke-width="1.5" opacity=".7"/>
<text x="440" y="372" font-family="${SERIF}" font-size="28" fill="#fef3c7">Grimório nº <tspan font-weight="700">${esc(num)}</tspan></text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#166534'), A);
    return montar(svg, [{ input: av, left: cx - A / 2, top: Math.round(cy - A / 2) }]);
  },

  /* 15 — NATAL */
  15: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 540, A = 240, cx = 200, cy = 300;
    const r = semente(15); let neve = '';
    for (let i = 0; i < 110; i++) neve += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(r() * 3 + 1).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    const cores = ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c'];
    let luzes = '<path d="M0 30 Q 125 80 250 30 T 500 30 T 750 30 T 1000 30" stroke="#14532d" stroke-width="3" fill="none"/>';
    for (let i = 0; i < 20; i++) { const x = 25 + i * 50, t = (x % 250) / 250, y = 30 + Math.sin(t * Math.PI) * 25 * (Math.floor(x / 250) % 2 ? -1 : 1) + 12; luzes += `<rect x="${x - 4}" y="${y - 14}" width="8" height="8" fill="#14532d"/><ellipse cx="${x}" cy="${y}" rx="7" ry="11" fill="${cores[i % 5]}"/><ellipse cx="${x}" cy="${y}" rx="14" ry="18" fill="${cores[i % 5]}" opacity=".25"/>`; }
    const arvore = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="150" width="24" height="30" fill="#78350f"/><polygon points="0,0 70,80 35,80 90,150 -90,150 -35,80 -70,80" fill="#15803d"/><polygon points="0,0 70,80 35,80 0,40" fill="#166534"/><circle cx="-30" cy="120" r="7" fill="#facc15"/><circle cx="35" cy="100" r="7" fill="#f472b6"/><circle cx="10" cy="60" r="6" fill="#38bdf8"/><circle cx="50" cy="135" r="6" fill="#fb923c"/><polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="#fde047"/></g>`;
    const tamN = caber(nomeL, 400, 54);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#450a0a"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#ca8a04"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>${neve}
<path d="M0 ${H - 60} Q 250 ${H - 110} 520 ${H - 70} T ${W} ${H - 80} V ${H} H 0Z" fill="#f8fafc"/>
${arvore(900, 330, 0.95)}${arvore(975, 395, 0.6)}${luzes}
<line x1="${cx}" y1="40" x2="${cx}" y2="${cy - A / 2 - 34}" stroke="#ca8a04" stroke-width="3"/>
<rect x="${cx - 26}" y="${cy - A / 2 - 40}" width="52" height="30" rx="6" fill="url(#ouro)"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 16}" fill="url(#ouro)"/><circle cx="${cx}" cy="${cy}" r="${A / 2 + 6}" fill="#7f1d1d"/>
<text x="400" y="170" font-family="${FONTE}" font-size="24" font-weight="800" fill="#fde047" letter-spacing="4">${esc(T.natal)}</text>
<text x="400" y="250" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="#fff">${esc(nomeL)}</text>
<text x="400" y="300" font-family="${FONTE}" font-size="${caber(`${T.natalSub} ${grupoL}`, 390, 25, 0.55)}" fill="#fecaca">${esc(T.natalSub)} ${esc(grupoL)}</text>
<rect x="400" y="330" width="${250 + num.length * 18}" height="58" rx="29" fill="#14532d"/>
<text x="426" y="369" font-family="${FONTE}" font-size="28" font-weight="700" fill="#fff">${R.membro} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#b91c1c'), A);
    return montar(svg, [{ input: av, left: cx - A / 2, top: cy - A / 2 }]);
  },

  /* 16 — SYNTHWAVE (retrô anos 80) */
  16: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 540, A = 230, cx = 190, cy = 220, hz = 330;
    let grade = '';
    for (let i = -14; i <= 14; i++) grade += `<line x1="${W / 2 + i * 30}" y1="${hz}" x2="${W / 2 + i * 160}" y2="${H}" stroke="#f0abfc" stroke-width="2" opacity=".8"/>`;
    for (let k = 0; k < 9; k++) { const y = hz + Math.pow(k / 8, 2.1) * (H - hz); grade += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#f0abfc" stroke-width="${1 + k / 4}" opacity=".8"/>`; }
    let faixas = '';
    for (let k = 0; k < 5; k++) faixas += `<rect x="${cx - A / 2 - 60}" y="${cy + 60 + k * 18}" width="${A + 120}" height="${3 + k * 2}" fill="#3b0764"/>`;
    const r = semente(16); let est = '';
    for (let i = 0; i < 60; i++) est += `<circle cx="${r() * W}" cy="${r() * 250}" r="${r() * 1.5 + 0.4}" fill="#fff" opacity="${0.4 + r() * 0.5}"/>`;
    const tamN = caber(nomeL, 520, 56);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f0026"/><stop offset=".6" stop-color="#3b0764"/><stop offset="1" stop-color="#be185d"/></linearGradient>
<linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset=".5" stop-color="#fb923c"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
<linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1065"/><stop offset="1" stop-color="#0f0026"/></linearGradient>
<linearGradient id="cromo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset=".48" stop-color="#7dd3fc"/><stop offset=".52" stop-color="#1e3a8a"/><stop offset="1" stop-color="#f0abfc"/></linearGradient>
<filter id="neon" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect width="100%" height="100%" fill="url(#ceu)"/>${est}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 55}" fill="url(#sol)"/>${faixas}
<path d="M380 ${hz} L470 280 L560 305 L650 ${hz} Z" fill="#1e0b3a"/><path d="M600 ${hz} L720 270 L820 300 L920 240 L${W} 290 L${W} ${hz} Z" fill="#1e0b3a"/>
<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#chao)"/>${grade}
<rect y="${hz - 2}" width="${W}" height="4" fill="#f0abfc" filter="url(#neon)"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 10}" fill="none" stroke="#22d3ee" stroke-width="6" filter="url(#neon)"/>
<text x="380" y="120" font-family="${FONTE}" font-size="64" font-weight="900" font-style="italic" fill="url(#cromo)" stroke="#fff" stroke-width="1">${esc(T.synth)}</text>
<text x="380" y="200" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="#67e8f9" filter="url(#neon)">${esc(nomeL)}</text>
<text x="380" y="248" font-family="${FONTE}" font-size="23" fill="#fbcfe8">${esc(T.synthSub)} ${esc(grupoL)}</text>
<rect x="380" y="270" width="${240 + num.length * 16}" height="48" rx="6" fill="#0f0026" opacity=".75" stroke="#f0abfc" stroke-width="2"/>
<text x="400" y="303" font-family="${MONO}" font-size="24" font-weight="700" fill="#f0abfc">${R.MEMBRO} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#a21caf'), A);
    return montar(svg, [{ input: av, left: cx - A / 2, top: cy - A / 2 }]);
  },

  /* 17 — INGRESSO VIP DOURADO */
  17: async ({ foto, nome, nomeL, grupoL, num, R, T, hoje }) => {
    const W = 1000, H = 480, X = 40, Y = 60, TW = 920, TH = 360, corte = 720, A = 220;
    let codigo = '';
    for (let i = 0; i < 26; i++) codigo += `<rect x="0" y="${i * 9}" width="42" height="${(i * 7) % 3 + 2}" fill="#3f2a05"/>`;
    const tamN = caber(nomeL, 380, 46);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c0a09"/><stop offset="1" stop-color="#292524"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset=".35" stop-color="#facc15"/><stop offset=".7" stop-color="#ca8a04"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<filter id="sb" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-opacity=".6"/></filter>
<pattern id="lx" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="#fff" opacity=".06"/></pattern></defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
<g filter="url(#sb)"><path d="M${X + 20} ${Y} H${X + corte - 22} A22 22 0 0 0 ${X + corte + 22} ${Y} H${X + TW - 20} Q${X + TW} ${Y} ${X + TW} ${Y + 20} V${Y + TH - 20} Q${X + TW} ${Y + TH} ${X + TW - 20} ${Y + TH} H${X + corte + 22} A22 22 0 0 0 ${X + corte - 22} ${Y + TH} H${X + 20} Q${X} ${Y + TH} ${X} ${Y + TH - 20} V${Y + 20} Q${X} ${Y} ${X + 20} ${Y}Z" fill="url(#ouro)"/></g>
<path d="M${X + 20} ${Y} H${X + corte - 22} A22 22 0 0 0 ${X + corte + 22} ${Y} H${X + TW - 20} Q${X + TW} ${Y} ${X + TW} ${Y + 20} V${Y + TH - 20} Q${X + TW} ${Y + TH} ${X + TW - 20} ${Y + TH} H${X + corte + 22} A22 22 0 0 0 ${X + corte - 22} ${Y + TH} H${X + 20} Q${X} ${Y + TH} ${X} ${Y + TH - 20} V${Y + 20} Q${X} ${Y} ${X + 20} ${Y}Z" fill="url(#lx)"/>
<rect x="${X + 16}" y="${Y + 16}" width="${corte - 40}" height="${TH - 32}" rx="10" fill="none" stroke="#78350f" stroke-width="2" stroke-dasharray="1 0"/>
<line x1="${X + corte}" y1="${Y + 30}" x2="${X + corte}" y2="${Y + TH - 30}" stroke="#78350f" stroke-width="3" stroke-dasharray="10 9"/>
<rect x="${X + 36}" y="${Y + 66}" width="${A + 8}" height="${A + 8}" rx="16" fill="#78350f"/>
<text x="${X + 300}" y="${Y + 76}" font-family="${FONTE}" font-size="22" font-weight="800" fill="#78350f" letter-spacing="6">${esc(T.ticket)}</text>
<text x="${X + 300}" y="${Y + 150}" font-family="${SERIF}" font-size="${tamN}" font-weight="700" fill="#1c1003">${esc(nomeL)}</text>
<text x="${X + 300}" y="${Y + 196}" font-family="${FONTE}" font-size="16" font-weight="700" fill="#78350f" letter-spacing="3">${esc(T.ticketSub)}</text>
<text x="${X + 300}" y="${Y + 230}" font-family="${FONTE}" font-size="${caber(curto(grupoL, 30), 370, 25)}" font-weight="700" fill="#1c1003">${esc(curto(grupoL, 30))}</text>
<text x="${X + 300}" y="${Y + 280}" font-family="${FONTE}" font-size="16" font-weight="700" fill="#78350f" letter-spacing="3">DATA</text>
<text x="${X + 300}" y="${Y + 310}" font-family="${FONTE}" font-size="24" font-weight="700" fill="#1c1003">${esc(hoje)}</text>
<text x="${X + 500}" y="${Y + 280}" font-family="${FONTE}" font-size="16" font-weight="700" fill="#78350f" letter-spacing="3">ASSENTO</text>
<text x="${X + 500}" y="${Y + 310}" font-family="${FONTE}" font-size="24" font-weight="700" fill="#1c1003">VIP</text>
<g transform="translate(${X + corte + 70} ${Y + TH / 2}) rotate(-90)"><text x="0" y="0" font-family="${FONTE}" font-size="20" font-weight="800" fill="#78350f" text-anchor="middle" letter-spacing="4">ADMITE UM</text><text x="0" y="44" font-family="${FONTE}" font-size="${num.length > 4 ? 30 : 38}" font-weight="900" fill="#1c1003" text-anchor="middle">Nº ${esc(num)}</text></g>
<g transform="translate(${X + corte + 138} ${Y + 66})">${codigo}</g></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#a16207'), A, 'quadrado', 12);
    return montar(svg, [{ input: av, left: X + 40, top: Y + 70 }]);
  },

  /* 18 — CAMISA DE FUTEBOL */
  18: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 560, A = 200, jx = 740, jy = 70;
    let faixas = '';
    for (let i = 0; i < 10; i++) faixas += `<rect x="${i * 100}" y="0" width="50" height="${H}" fill="#fff" opacity=".05"/>`;
    const camisa = `M${jx - 70} ${jy} Q${jx} ${jy + 22} ${jx + 70} ${jy} L${jx + 155} ${jy + 22} L${jx + 215} ${jy + 120} L${jx + 160} ${jy + 152} L${jx + 140} ${jy + 120} L${jx + 140} ${jy + 400} L${jx - 140} ${jy + 400} L${jx - 140} ${jy + 120} L${jx - 160} ${jy + 152} L${jx - 215} ${jy + 120} L${jx - 155} ${jy + 22} Z`;
    const nomeCam = curto(limpar(nome, 30).toUpperCase() || 'REFORÇO', 12);
    const numCam = String(Number(num) || num).slice(-3);
    const tamN = caber(nomeL, 330, 48);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15803d"/><stop offset="1" stop-color="#14532d"/></linearGradient>
<linearGradient id="cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#eab308"/></linearGradient>
<filter id="sb" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-opacity=".45"/></filter></defs>
<rect width="100%" height="100%" fill="url(#gr)"/>${faixas}
<g stroke="#fff" stroke-width="4" fill="none" opacity=".55"><rect x="20" y="20" width="${W - 40}" height="${H - 40}"/><line x1="${W / 2}" y1="20" x2="${W / 2}" y2="${H - 20}"/><circle cx="${W / 2}" cy="${H / 2}" r="90"/><rect x="20" y="${H / 2 - 120}" width="110" height="240"/><rect x="${W - 130}" y="${H / 2 - 120}" width="110" height="240"/></g>
<g filter="url(#sb)"><path d="${camisa}" fill="url(#cam)"/></g>
<path d="M${jx - 70} ${jy} Q${jx} ${jy + 22} ${jx + 70} ${jy}" stroke="#166534" stroke-width="10" fill="none"/>
<path d="M${jx + 215} ${jy + 120} L${jx + 160} ${jy + 152}" stroke="#166534" stroke-width="12"/><path d="M${jx - 215} ${jy + 120} L${jx - 160} ${jy + 152}" stroke="#166534" stroke-width="12"/>
<rect x="${jx - 140}" y="${jy + 380}" width="280" height="20" fill="#166534"/>
<text x="${jx}" y="${jy + 110}" font-family="${FONTE}" font-size="${caber(nomeCam, 250, 40, 0.7)}" font-weight="900" fill="#166534" text-anchor="middle" letter-spacing="2">${esc(nomeCam)}</text>
<text x="${jx}" y="${jy + 300}" font-family="${FONTE}" font-size="${numCam.length > 2 ? 150 : 190}" font-weight="900" fill="#166534" text-anchor="middle" stroke="#14532d" stroke-width="3">${esc(numCam)}</text>
<circle cx="${70 + A / 2}" cy="170" r="${A / 2 + 12}" fill="#fff"/><circle cx="${70 + A / 2}" cy="170" r="${A / 2 + 5}" fill="#eab308"/>
<text x="60" y="340" font-family="${FONTE}" font-size="24" font-weight="900" fill="#fde047" letter-spacing="4">${esc(T.fut)}</text>
<text x="60" y="398" font-family="${FONTE}" font-size="${tamN}" font-weight="800" fill="#fff">${esc(nomeL)}</text>
<text x="60" y="440" font-family="${FONTE}" font-size="22" fill="#dcfce7">${esc(T.futSub)}</text>
<text x="60" y="472" font-family="${FONTE}" font-size="26" font-weight="700" fill="#fff">${esc(curto(grupoL, 24))}</text>
<text x="60" y="515" font-family="${FONTE}" font-size="20" font-weight="700" fill="#fde047">${R.membro} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#15803d'), A);
    return montar(svg, [{ input: av, left: 70, top: 170 - A / 2 }]);
  },

  /* 19 — PIXEL 8-BIT */
  19: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 520, A = 240, px = 70, py = 120, P = 8;
    const cor = { bg: '#1d2b53', azul: '#29adff', ceu: '#5f9ee8' };
    let nuvens = '';
    const nuvem = (x, y) => { let s = ''; [[2, 0, 4], [0, 1, 8], [1, 2, 6]].forEach(([dx, dy, w]) => s += `<rect x="${x + dx * P * 2}" y="${y + dy * P * 2}" width="${w * P * 2}" height="${P * 2}" fill="#fff"/>`); return s; };
    nuvens = nuvem(560, 18) + nuvem(840, 36) + nuvem(260, 14);
    let chao = '';
    for (let x = 0; x < W; x += 40) chao += `<rect x="${x}" y="${H - 64}" width="40" height="16" fill="#00e436"/><rect x="${x}" y="${H - 48}" width="40" height="48" fill="#ab5236"/><rect x="${x + 4}" y="${H - 44}" width="14" height="10" fill="#7e2553"/><rect x="${x + 22}" y="${H - 26}" width="14" height="10" fill="#7e2553"/>`;
    const coracao = (x, y) => { const m = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']; let s = ''; m.forEach((l, j) => [...l].forEach((c, i) => { if (c === '1') s += `<rect x="${x + i * 5}" y="${y + j * 5}" width="5" height="5" fill="#ff004d"/>`; })); return s; };
    let moldura = '';
    for (let i = 0; i < A / P + 4; i++) moldura += `<rect x="${px - 2 * P + i * P}" y="${py - 2 * P}" width="${P}" height="${P}" fill="${i % 2 ? '#ffec27' : '#ffa300'}"/><rect x="${px - 2 * P + i * P}" y="${py + A + P}" width="${P}" height="${P}" fill="${i % 2 ? '#ffa300' : '#ffec27'}"/><rect x="${px - 2 * P}" y="${py - 2 * P + i * P}" width="${P}" height="${P}" fill="${i % 2 ? '#ffec27' : '#ffa300'}"/><rect x="${px + A + P}" y="${py - 2 * P + i * P}" width="${P}" height="${P}" fill="${i % 2 ? '#ffa300' : '#ffec27'}"/>`;
    const nomeP = curto(limpar(nome, 30).toUpperCase() || 'PLAYER', 16);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" shape-rendering="crispEdges"><defs>
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor.bg}"/><stop offset="1" stop-color="${cor.ceu}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#ceu)"/>${nuvens}${chao}${moldura}
<rect x="${px - P}" y="${py - P}" width="${A + 2 * P}" height="${A + 2 * P}" fill="#000"/>
${coracao(px, 52)}${coracao(px + 45, 52)}${coracao(px + 90, 52)}
<text x="${px + 140}" y="78" font-family="${MONO}" font-size="24" font-weight="700" fill="#fff">x3</text>
<text x="400" y="150" font-family="${MONO}" font-size="${caber(T.pixel, 560, 52, 0.62)}" font-weight="700" fill="#ffec27" stroke="#000" stroke-width="3" paint-order="stroke">${esc(T.pixel)}</text>
<text x="400" y="225" font-family="${MONO}" font-size="${caber(nomeP, 560, 46, 0.62)}" font-weight="700" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${esc(nomeP)}</text>
<text x="400" y="275" font-family="${MONO}" font-size="22" font-weight="700" fill="#c2c3c7" stroke="#000" stroke-width="2" paint-order="stroke">${esc(T.pixelSub)} ${esc(curto(grupoL.toUpperCase(), 24))}</text>
<rect x="400" y="300" width="${300 + num.length * 15}" height="52" fill="#000"/><rect x="404" y="304" width="${292 + num.length * 15}" height="44" fill="#1d2b53"/>
<text x="418" y="335" font-family="${MONO}" font-size="24" font-weight="700" fill="#29adff">${R.MEMBRO} ${esc(num)}</text>
<text x="400" y="395" font-family="${MONO}" font-size="22" font-weight="700" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke">&gt; PRESS START_</text></svg>`;
    const base = await fotoBase(foto, A, nome, '#7e2553');
    const pix = await sharp(await sharp(base).resize(40, 40).png().toBuffer()).resize(A, A, { kernel: 'nearest' }).png().toBuffer();
    return montar(svg, [{ input: pix, left: px, top: py }]);
  },

  /* 20 — MANGÁ (quadrinho preto e branco) */
  20: async ({ foto, nome, nomeL, grupoL, num, R, T }) => {
    const W = 1000, H = 560, A = 300, cx = 210, cy = 290;
    let linhas = '';
    for (let i = 0; i < 72; i++) { const a = i * 5 * Math.PI / 180, r1 = A / 2 + 24, w = (i % 3) + 1.5; linhas += `<line x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + 700 * Math.cos(a)}" y2="${cy + 700 * Math.sin(a)}" stroke="#111" stroke-width="${w}"/>`; }
    let pontos = '';
    for (let y = 0; y < 220; y += 14) for (let x = 0; x < 260; x += 14) { const rr = Math.max(0, 5 - (x + y) / 90); if (rr > 0.4) pontos += `<circle cx="${W - 30 - x}" cy="${30 + y}" r="${rr.toFixed(1)}" fill="#111"/>`; }
    const tamN = caber(nomeL.toUpperCase(), 440, 54, 0.8);
    const balaoTxt = esc(T.manga);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="100%" height="100%" fill="#111"/>
<rect x="16" y="16" width="410" height="${H - 32}" fill="#fff"/>
<clipPath id="p1"><rect x="16" y="16" width="410" height="${H - 32}"/></clipPath><g clip-path="url(#p1)">${linhas}</g>
<polygon points="440,16 ${W - 16},16 ${W - 16},${H - 16} 470,${H - 16}" fill="#fff"/>
<clipPath id="p2"><polygon points="440,16 ${W - 16},16 ${W - 16},${H - 16} 470,${H - 16}"/></clipPath><g clip-path="url(#p2)">${pontos}</g>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 10}" fill="#fff" stroke="#111" stroke-width="6"/>
<path d="M520 70 Q520 30 600 30 H880 Q960 30 960 70 V130 Q960 170 880 170 H700 L650 215 L665 170 H600 Q520 170 520 130Z" fill="#fff" stroke="#111" stroke-width="5"/>
<text x="740" y="118" font-family="${FONTE}" font-size="${caber(T.manga, 400, 46, 0.66)}" font-weight="900" fill="#111" text-anchor="middle">${balaoTxt}</text>
<text x="500" y="300" font-family="${FONTE}" font-size="${tamN}" font-weight="900" fill="#111" stroke="#fff" stroke-width="2" font-style="italic">${esc(nomeL.toUpperCase())}</text>
<rect x="500" y="325" width="440" height="6" fill="#111"/>
<text x="500" y="375" font-family="${FONTE}" font-size="22" font-weight="800" fill="#111" letter-spacing="2">${esc(T.mangaSub)}</text>
<text x="500" y="410" font-family="${FONTE}" font-size="26" font-weight="700" fill="#111">${esc(curto(grupoL, 28))}</text>
<rect x="500" y="425" width="${250 + num.length * 18}" height="56" fill="#111"/>
<text x="520" y="462" font-family="${FONTE}" font-size="26" font-weight="900" fill="#fff" letter-spacing="2">${T.vol} ${esc(num)}</text>
<text x="${W - 40}" y="${H - 34}" font-family="${FONTE}" font-size="46" font-weight="900" fill="#111" text-anchor="end" font-style="italic" opacity=".9">DON!</text></svg>`;
    const base = await fotoBase(foto, A, nome, '#444');
    const pb = await sharp(base).grayscale().linear(1.35, -30).png().toBuffer();
    const av = await recortar(pb, A);
    return montar(svg, [{ input: av, left: cx - A / 2, top: cy - A / 2 }]);
  }
};

export async function gerarModeloBV(n, { foto, nome, grupo, numero, registro = false, saida = false, grupoReg = false }) {
  n = Number(n) || 1;
  // registro no privado: os textos mudam ("Registro nº", "se registrou no ...")
  let R = registro
    ? { membro: 'Registro nº', MEMBRO: 'REGISTRO Nº', entrou: 'se registrou no', acabou: 'acabou de se registrar no', topo: 'REGISTRADO(A)', player: '&gt; NOVO REGISTRO', cart: 'CARTEIRINHA DE REGISTRO', grupo: 'BOT', data: 'REGISTRADO EM', id: 'REGISTRO' }
    : { membro: 'Membro nº', MEMBRO: 'MEMBRO Nº', entrou: 'entrou em', acabou: 'acabou de entrar em', topo: 'BEM-VINDO(A)', player: '&gt; NOVO PLAYER', cart: 'CARTEIRINHA DE MEMBRO', grupo: 'GRUPO', data: 'ENTROU EM', id: 'MEMBRO' };
  // registro de GRUPO (a moldura é do grupo, não de uma pessoa)
  if (grupoReg) R = { membro: 'Registro nº', MEMBRO: 'REGISTRO Nº', entrou: 'foi registrado no', acabou: 'acabou de ser registrado no', topo: 'GRUPO REGISTRADO', player: '&gt; NOVO GRUPO', cart: 'CARTEIRINHA DO GRUPO', grupo: 'BOT', data: 'REGISTRADO EM', id: 'GRUPO' };
  // despedida (v10.36): mesmos modelos, textos de "saiu"
  const S_R = { membro: 'Agora somos', MEMBRO: 'AGORA SOMOS', entrou: 'saiu de', acabou: 'acabou de sair de', topo: 'ATÉ LOGO!', player: '&gt; PLAYER SAIU', cart: 'CARTEIRINHA DE EX-MEMBRO', grupo: 'GRUPO', data: 'SAIU EM', id: 'EX-MEMBRO' };
  const S_T = { sakura: 'ATÉ LOGO', sakuraSub: 'deixou o jardim de', lvl: 'UM MEMBRO SAIU DA PARTY', lvlGuild: 'GUILDA', gal: 'UMA ESTRELA PARTIU', galSub: 'deixou de brilhar em', grim: 'UM MAGO SEGUIU VIAGEM', grimSub: 'devolveu o grimório de', natal: 'BOAS FESTAS E ATÉ LOGO', natalSub: 'partiu de trenó de', synth: 'DESCONECTADO', synthSub: 'saiu da frequência de', ticket: 'SAÍDA', ticketSub: 'DEIXOU O GRUPO', fut: 'FIM DE CONTRATO', futSub: 'deixou o time', pixel: 'PLAYER SAIU!', pixelSub: 'GAME OVER EM', vol: 'FIM', manga: 'ATÉ LOGO!!', mangaSub: 'ÚLTIMO CAPÍTULO EM' };
  const S_T2 = { cyberTopo: 'ATÉ LOGO', hackTopo: 'ATÉ LOGO,', cyberSub: 'saiu de', cartaHab: ['Habilidade: Saída Discreta', 'Ao sair de', 'deixou saudade em todos.'], cyber: 'USUÁRIO DESCONECTADO', cyberSt: 'OFFLINE', carta: 'CARTA REMOVIDA DO DECK', vidro: 'Até logo', vidroSub: 'acabou de sair de', patch: 'ATÉ LOGO', zine: ['T', 'C', 'H', 'A', 'U', '!'], zineSub: 'saiu de', revista: 'ÚLTIMA EDIÇÃO', revistaSub: 'se despediu de', deco: 'ATÉ LOGO', decoSub: 'deixou de fazer parte de', aurora: 'UMA LUZ SE APAGOU', auroraSub: 'deixou o céu de', hack: 'userdel', hackOk: 'acesso removido', ano: 'ATÉ O PRÓXIMO ANO', anoSub: 'saiu de' };
  const nomeL = curto(limpar(nome, 40) || (saida ? 'Ex-membro' : 'Novo membro'), 22);
  registrarNome(nomeL, nomeL.toUpperCase(), curto(nomeL.toUpperCase(), 20));
  const grupoL = curto(limpar(grupo, 60) || 'o grupo', 30);
  const num = String(numero || 1);
  if (TEMAS2[n]) {
    try {
      return await TEMAS2[n]({ foto, nome, nomeL, grupoL, num, R: saida ? S_R : R, T2: saida ? S_T2 : textosTema2(registro), registro, hoje: new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) }, { fotoBase, recortar, desfocado, jpg });
    } catch (e) { console.error('[MODELO ' + n + ']', e.message); n = 6; } // se algo falhar, usa o cartão clássico
  }
  if (saida) R = S_R;
  if (TEMAS[n]) return TEMAS[n]({ foto, nome, nomeL, grupoL, num, R, T: saida ? S_T : textosTema(registro), registro, hoje: new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) });

  /* ---------------- SÓ A FOTO (agora com o nome e o número) ---------------- */
  const svgDoc = (w, h, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs>${corpo}</svg>`;
  if (n === 1) {
    // foto inteira com rodapé escuro e o nome por cima
    const S = 720;
    const base = await sharp(await fotoBase(foto, S, nome)).png().toBuffer();
    const placa = svgDoc(S, S, `<rect y="${S - 230}" width="${S}" height="230" fill="url(#g)"/>
<rect x="${S / 2 - 46}" y="${S - 176}" width="92" height="4" rx="2" fill="#fff" opacity=".85"/>
${XT(R.topo.replace('&gt;', '>'), S / 2, S - 140, { fonte: 'poppinsSemi', tam: 20, cor: '#ffffff', ancora: 'middle', espaco: 5, extra: 'opacity=".85"' })}
${XT(nomeL, S / 2, S - 62, { fonte: 'poppinsBold', tam: 50, cor: '#ffffff', ancora: 'middle', max: S - 80 })}`,
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></linearGradient>`);
    return jpg(await sharp(base).composite([{ input: svgB(placa) }]).png().toBuffer());
  }
  if (n === 2) {
    const W = 720, H = 860, A = 440, cy = 330;
    const bg = await desfocado(foto, W, H, nome, 0.5);
    const anel = svgDoc(W, H, `<circle cx="${W / 2}" cy="${cy}" r="${A / 2 + 18}" fill="url(#g)"/><circle cx="${W / 2}" cy="${cy}" r="${A / 2 + 7}" fill="#111"/>
${XT(R.topo.replace('&gt;', '>'), W / 2, cy + A / 2 + 90, { fonte: 'poppinsSemi', tam: 20, cor: '#f5d0fe', ancora: 'middle', espaco: 6 })}
${XT(nomeL, W / 2, cy + A / 2 + 170, { fonte: 'poppinsBold', tam: 54, cor: '#ffffff', ancora: 'middle', max: W - 90 })}`,
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>`);
    const av = await recortar(await fotoBase(foto, A, nome), A);
    return jpg(await sharp(bg).composite([{ input: svgB(anel) }, { input: av, left: (W - A) / 2, top: cy - A / 2 }]).png().toBuffer());
  }
  if (n === 3) {
    // polaroid: o nome escrito à mão na borda de baixo
    const W = 760, H = 900, P = 560;
    const card = svgDoc(620, 760, `<rect x="0" y="0" width="620" height="760" rx="8" fill="#fdfdf8"/>
${XT(nomeL, 310, 672, { fonte: 'marker', tam: 46, cor: '#1f2937', ancora: 'middle', max: 540 })}`);
    const av = await fotoBase(foto, P, nome);
    const pol = await sharp(svgB(card)).composite([{ input: av, left: 30, top: 30 }]).png().toBuffer();
    const rot = await sharp(pol).rotate(-4, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    const meta = await sharp(rot).metadata();
    const bg = svgDoc(W, H, `<rect width="100%" height="100%" fill="url(#g)"/><rect x="${W / 2 - 60}" y="40" width="120" height="34" rx="4" fill="#fde68a" opacity=".85" transform="rotate(-3 ${W / 2} 57)"/>`,
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2118"/><stop offset="1" stop-color="#4a3829"/></linearGradient>`);
    const fita = svgDoc(W, H, `<rect x="${W / 2 - 70}" y="${Math.round((H - meta.height) / 2) - 8}" width="140" height="40" rx="3" fill="#fef3c7" opacity=".8" transform="rotate(-4 ${W / 2} ${Math.round((H - meta.height) / 2) + 12})"/>`);
    return jpg(await sharp(svgB(bg)).composite([{ input: rot, left: Math.round((W - meta.width) / 2), top: Math.round((H - meta.height) / 2) }, { input: Buffer.from(fita) }]).png().toBuffer());
  }
  if (n === 4) {
    // moldura neon com o nome em letreiro neon embaixo
    const W = 720, H = 900, A = 520, R0 = 60, fy = 70;
    const bg = svgDoc(W, H, `<rect width="100%" height="100%" fill="url(#bg)"/>
<rect x="${(W - A) / 2 - 8}" y="${fy - 8}" width="${A + 16}" height="${A + 16}" rx="${R0 + 8}" fill="none" stroke="#22d3ee" stroke-width="16" filter="url(#f)"/>
<rect x="${(W - A) / 2 - 8}" y="${fy - 8}" width="${A + 16}" height="${A + 16}" rx="${R0 + 8}" fill="none" stroke="#a5f3fc" stroke-width="5"/>
<g filter="url(#f2)">${XT(nomeL, W / 2, fy + A + 140, { fonte: 'orbitronBlack', tam: 46, cor: '#f0abfc', ancora: 'middle', max: W - 80 })}</g>
${XT(R.topo.replace('&gt;', '>'), W / 2, fy + A + 62, { fonte: 'orbitron', tam: 20, cor: '#67e8f9', ancora: 'middle', espaco: 5 })}`,
      `<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#140a2a"/><stop offset="1" stop-color="#05050b"/></radialGradient><filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter><filter id="f2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
    const av = await recortar(await fotoBase(foto, A, nome), A, 'quadrado', R0);
    return jpg(await sharp(svgB(bg)).composite([{ input: av, left: (W - A) / 2, top: fy }]).png().toBuffer());
  }
  if (n === 5) {
    const W = 720, H = 1280, A = 580, fy = 300;
    const bg = await desfocado(foto, W, H, nome, 0.4);
    const sombra = svgDoc(W, H, `<rect x="${(W - A) / 2}" y="${fy + 18}" width="${A}" height="${A}" rx="40" fill="#000" opacity=".55" filter="url(#f)"/>
${XT(R.topo.replace('&gt;', '>'), W / 2, fy - 60, { fonte: 'poppinsSemi', tam: 26, cor: '#ffffff', ancora: 'middle', espaco: 8, extra: 'opacity=".9"' })}
${XT(nomeL, W / 2, fy + A + 120, { fonte: 'poppinsBold', tam: 60, cor: '#ffffff', ancora: 'middle', max: W - 80 })}
${XT(grupoL, W / 2, fy + A + 230, { fonte: 'poppins', tam: 26, cor: '#ffffff', ancora: 'middle', max: W - 100, extra: 'opacity=".8"' })}`,
      `<filter id="f"><feGaussianBlur stdDeviation="22"/></filter>`);
    const av = await recortar(await fotoBase(foto, A, nome), A, 'quadrado', 40);
    return jpg(await sharp(bg).composite([{ input: svgB(sombra) }, { input: av, left: (W - A) / 2, top: fy }]).png().toBuffer());
  }
  if (n === 6) {
    const W = 1000, H = 420, A = 230;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b0b0f"/><stop offset="1" stop-color="#5b0000"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/><circle cx="${W - 60}" cy="40" r="170" fill="#ff2a2a" opacity=".10"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="28" fill="none" stroke="#ff2a2a" stroke-opacity=".55" stroke-width="3"/>
<circle cx="${70 + A / 2}" cy="${H / 2}" r="${A / 2 + 9}" fill="#ff2a2a"/>
<text x="360" y="128" font-family="${FONTE}" font-size="30" font-weight="700" fill="#ff2a2a" letter-spacing="6">${R.topo}</text>
<text x="360" y="200" font-family="${FONTE}" font-size="56" font-weight="800" fill="#fff">${esc(nomeL)}</text>
<text x="360" y="255" font-family="${FONTE}" font-size="26" fill="#fff" opacity=".85">${esc(grupoL)}</text>
<rect x="360" y="290" width="${270 + num.length * 18}" height="62" rx="31" fill="#ff2a2a" opacity=".18"/>
<text x="388" y="332" font-family="${FONTE}" font-size="30" font-weight="700" fill="#fff">${R.membro} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#ff2a2a'), A);
    return jpg(await sharp(svgB(svg)).composite([{ input: av, left: 70, top: Math.round(H / 2 - A / 2) }]).png().toBuffer());
  }
  if (n === 7) {
    const W = 1000, H = 560, A = 220, cx = 80;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5865f2"/><stop offset="1" stop-color="#eb459e"/></linearGradient></defs>
<rect width="100%" height="100%" fill="#1e1f22"/><rect width="${W}" height="230" fill="url(#g)"/>
<circle cx="${cx + A / 2}" cy="230" r="${A / 2 + 12}" fill="#1e1f22"/>
<text x="${cx}" y="410" font-family="${FONTE}" font-size="52" font-weight="800" fill="#fff">${esc(nomeL)}</text>
<text x="${cx}" y="455" font-family="${FONTE}" font-size="26" fill="#b5bac1">${R.acabou} ${esc(grupoL)}</text>
<rect x="${W - 300}" y="380" width="230" height="64" rx="16" fill="#2b2d31"/>
<text x="${W - 185}" y="422" font-family="${FONTE}" font-size="28" font-weight="700" fill="#fff" text-anchor="middle">#${esc(num)}</text>
<text x="${W - 70}" y="${H - 30}" font-family="${FONTE}" font-size="20" fill="#80848e" text-anchor="end">${R.topo}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#5865f2'), A);
    return jpg(await sharp(svgB(svg)).composite([{ input: av, left: cx, top: 230 - A / 2 }, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><circle cx="30" cy="30" r="24" fill="#23a55a" stroke="#1e1f22" stroke-width="8"/></svg>`), left: cx + A / 2 + 48, top: 230 + 48 }]).png().toBuffer());
  }
  if (n === 8) {
    const W = 1000, H = 440, A = 250;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="100%" height="100%" fill="#f4f1ea"/>
<rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="6" fill="#ffffff"/>
<line x1="${120 + A}" y1="110" x2="${120 + A}" y2="${H - 110}" stroke="#e5e0d5" stroke-width="2"/>
<text x="${170 + A}" y="150" font-family="${FONTE}" font-size="22" fill="#9a8f7a" letter-spacing="8">${R.topo}</text>
<text x="${170 + A}" y="220" font-family="Georgia, DejaVu Serif, serif" font-size="56" fill="#1f1b16">${esc(nomeL)}</text>
<text x="${170 + A}" y="270" font-family="${FONTE}" font-size="24" fill="#6b6253">${esc(grupoL)}</text>
<text x="${170 + A}" y="330" font-family="${FONTE}" font-size="22" fill="#b0603c" letter-spacing="2">${R.MEMBRO} ${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#b0603c'), A);
    return jpg(await sharp(svgB(svg)).composite([{ input: av, left: 90, top: Math.round(H / 2 - A / 2) }]).png().toBuffer());
  }
  if (n === 9) {
    const W = 1000, H = 440, A = 240;
    let grade = '';
    for (let x = 0; x <= W; x += 40) grade += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#7c3aed" stroke-opacity=".18"/>`;
    for (let y = 0; y <= H; y += 40) grade += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#7c3aed" stroke-opacity=".18"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs>
<rect width="100%" height="100%" fill="#09051a"/>${grade}
<polygon points="${80 + A / 2},${H / 2 - A / 2 - 22} ${80 + A + 22},${H / 2} ${80 + A / 2},${H / 2 + A / 2 + 22} ${80 - 22},${H / 2}" fill="none" stroke="#e879f9" stroke-width="10" filter="url(#f)"/>
<circle cx="${80 + A / 2}" cy="${H / 2}" r="${A / 2 + 8}" fill="none" stroke="url(#t)" stroke-width="6"/>
<text x="380" y="140" font-family="${FONTE}" font-size="26" font-weight="700" fill="#22d3ee" letter-spacing="10">${R.player}</text>
<text x="380" y="215" font-family="${FONTE}" font-size="58" font-weight="800" fill="url(#t)">${esc(nomeL)}</text>
<text x="380" y="265" font-family="${FONTE}" font-size="24" fill="#c4b5fd">${R.entrou} ${esc(grupoL)}</text>
<rect x="380" y="300" width="${300 + num.length * 16}" height="56" fill="none" stroke="#22d3ee" stroke-width="2"/>
<text x="400" y="338" font-family="DejaVu Sans Mono, Consolas, monospace" font-size="26" fill="#22d3ee">ID://${R.id}_${esc(num)}</text></svg>`;
    const av = await recortar(await fotoBase(foto, A, nome, '#7c3aed'), A);
    return jpg(await sharp(svgB(svg)).composite([{ input: av, left: 80, top: Math.round(H / 2 - A / 2) }]).png().toBuffer());
  }
  // 10 — carteirinha
  const W = 1000, H = 600, AW = 240, AH = 290;
  const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#134e4a"/></linearGradient></defs>
<rect width="100%" height="100%" fill="#d6d3cd"/>
<rect x="50" y="50" width="${W - 100}" height="${H - 100}" rx="30" fill="#fbfaf7"/>
<path d="M50 80 a30 30 0 0 1 30 -30 h${W - 160} a30 30 0 0 1 30 30 v70 h-${W - 100} z" fill="url(#g)"/>
<text x="90" y="118" font-family="${FONTE}" font-size="32" font-weight="800" fill="#fff" letter-spacing="3">${R.cart}</text>
<text x="${W - 90}" y="118" font-family="${FONTE}" font-size="26" font-weight="700" fill="#99f6e4" text-anchor="end">Nº ${esc(num)}</text>
<rect x="86" y="196" width="${AW + 8}" height="${AH + 8}" rx="14" fill="#e7e5e0"/>
<text x="380" y="230" font-family="${FONTE}" font-size="20" fill="#78716c" letter-spacing="3">NOME</text>
<text x="380" y="275" font-family="${FONTE}" font-size="42" font-weight="800" fill="#1c1917">${esc(nomeL)}</text>
<text x="380" y="330" font-family="${FONTE}" font-size="20" fill="#78716c" letter-spacing="3">${R.grupo}</text>
<text x="380" y="368" font-family="${FONTE}" font-size="28" font-weight="700" fill="#1c1917">${esc(grupoL)}</text>
<text x="380" y="423" font-family="${FONTE}" font-size="20" fill="#78716c" letter-spacing="3">${R.data}</text>
<text x="380" y="461" font-family="${FONTE}" font-size="28" font-weight="700" fill="#1c1917">${esc(hoje)}</text>
<g fill="#1c1917">${Array.from({ length: 34 }, (_, i) => `<rect x="${640 + i * 9}" y="430" width="${(i * 7) % 3 + 2}" height="60"/>`).join('')}</g>
<text x="${W - 90}" y="${H - 72}" font-family="${FONTE}" font-size="18" fill="#a8a29e" text-anchor="end">válida enquanto seguir as regras</text></svg>`;
  const ft = await sharp(await fotoBase(foto, AH, nome, '#0f766e')).resize(AW, AH, { fit: 'cover' }).png().toBuffer();
  const ftR = await sharp(ft).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${AW}" height="${AH}"><rect width="${AW}" height="${AH}" rx="10" fill="#fff"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
  return jpg(await sharp(svgB(svg)).composite([{ input: ftR, left: 90, top: 200 }]).png().toBuffer());
}

/** Folha com a prévia de vários modelos lado a lado (para o adm/dono escolher). */
export async function folhaModelosBV(ids, dados, titulo = '') {
  const cw = 520, ch = 420, pad = 30, cols = Math.min(3, ids.length), rows = Math.ceil(ids.length / cols);
  const W = cols * cw + (cols + 1) * pad, H = rows * (ch + 60 + pad) + pad + 90;
  const comps = [];
  let txt = `<text x="${W / 2}" y="60" font-family="${FONTE}" font-size="36" font-weight="800" fill="#fff" text-anchor="middle">${esc(titulo)}</text>`;
  for (let i = 0; i < ids.length; i++) {
    const n = ids[i], c = i % cols, r = Math.floor(i / cols);
    const x = pad + c * (cw + pad), y = 90 + pad + r * (ch + 60 + pad);
    const img = await gerarModeloBV(n, dados);
    comps.push({ input: await sharp(img).resize(cw, ch, { fit: 'contain', background: '#1f2937' }).toBuffer(), left: x, top: y });
    txt += `<text x="${x + cw / 2}" y="${y + ch + 42}" font-family="${FONTE}" font-size="28" font-weight="700" fill="#fff" text-anchor="middle">${n} — ${esc(MODELOS_BV[n].nome)}</text>`;
  }
  return sharp({ create: { width: W, height: H, channels: 3, background: '#111827' } })
    .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${txt}</svg>`) }, ...comps])
    .jpeg({ quality: 85 }).toBuffer();
}
