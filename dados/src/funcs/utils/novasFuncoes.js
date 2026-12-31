/**
 * ★彡 ASTA MD 彡★ — FUNÇÕES NOVAS (v10.36)
 * Modelos do !tm, filtros, meme, colagem, animar foto, cortar vídeo, recorte de rosto,
 * dados dos jogos (bandeira, emoji), chefões, profissões e missões.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { texto as X, medir } from './textoCurvas.js';
import { negrito } from './temaGrimorio.js';

/* ===================== MODELOS DO !tm ===================== */
const agoraSP = () => {
  const d = new Date();
  return { data: d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }), hora: d.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) };
};
export const MODELOS_TM = {
  0: { nome: 'Sem enfeite', f: (t) => t },
  1: { nome: 'Clássico (caixa)', f: (t, c) => `╔══════════════════════\n║  📡 *${c.titulo}* 📡\n╚══════════════════════\n\n${t}` },
  2: { nome: 'Grimório', f: (t, c) => `☘️ ━━〘 ${negrito(c.titulo)} 〙━━ ☘️\n\n${t}\n\n「 ☘️ ${c.bot} 」` },
  3: { nome: 'Minimalista', f: (t, c) => `📢 *${c.titulo}*\n\n${t}\n\n— ${c.bot}` },
  4: { nome: 'Comunicado oficial', f: (t, c) => `🗞️ *COMUNICADO OFICIAL*\n_${c.data} · ${c.hora}_\n━━━━━━━━━━━━━━━\n\n${t}\n\n━━━━━━━━━━━━━━━\n✍️ ${c.bot}` },
  5: { nome: 'Neon', f: (t, c) => `▰▰▰ ⚡ *${c.titulo}* ⚡ ▰▰▰\n\n${t}\n\n▱▱▱▱▱▱▱▱▱▱▱▱▱▱▱` },
  6: { nome: 'Elegante', f: (t, c) => `✧ ━━━ ${negrito(c.titulo)} ━━━ ✧\n\n${t}\n\n⟡ ${c.bot} ⟡` },
  7: { nome: 'Alerta', f: (t, c) => `🚨 *ATENÇÃO, GRUPO!* 🚨\n\n${t}\n\n⚠️ _Mensagem enviada pelo ${c.bot}_` },
  8: { nome: 'Fofo', f: (t, c) => `꒰ა 💌 ${c.titulo.toLowerCase()} ໒꒱\n\n${t}\n\n˚₊‧ com carinho, ${c.bot} ‧₊˚` },
  9: { nome: 'Terminal', f: (t, c) => `\`\`\`> broadcast --all\`\`\`\n\n${t}\n\n\`\`\`[ ${c.bot} · ${c.data} ]\`\`\`` },
  10: { nome: 'Carta', f: (t, c) => `✉️ *Olá, pessoal!*\n\n${t}\n\nUm abraço,\n*${c.bot}*\n_${c.data}_` },
  11: { nome: 'Faixas', f: (t) => `━━━━━━━━━━━━━━━━━━\n${t}\n━━━━━━━━━━━━━━━━━━` },
  12: { nome: 'Citação', f: (t, c) => `📣 *${c.titulo}*\n\n${String(t).split('\n').map(l => `> ${l}`).join('\n')}\n\n— ${c.bot}` }
};
export function decorarTm(n, txt, { bot = 'ASTA MD', titulo = 'AVISO' } = {}) {
  const m = MODELOS_TM[n] ?? MODELOS_TM[1];
  const { data, hora } = agoraSP();
  const t = String(txt || '').trim();
  if (Number(n) === 0) return t;
  return m.f(t || '📢', { bot: String(bot).trim(), titulo, data, hora });
}

/* ===================== IMAGEM ===================== */
export async function aplicarFiltro(buf, nome) {
  let p = sharp(buf).rotate();
  const meta = await sharp(buf).metadata();
  switch (nome) {
    case 'pb': case 'pretoebranco': p = p.grayscale().linear(1.1, -8); break;
    case 'vintage': case 'sepia': p = p.modulate({ saturation: .55, brightness: 1.02 }).tint({ r: 255, g: 220, b: 170 }).linear(.92, 14); break;
    case 'neon': p = p.modulate({ saturation: 2.2, brightness: 1.05 }).linear(1.25, -25).sharpen(); break;
    case 'cinema': {
      const w = meta.width || 1000, h = meta.height || 600, faixa = Math.round(h * .1);
      const base = await sharp(buf).rotate().modulate({ saturation: .9 }).tint({ r: 255, g: 200, b: 160 }).linear(1.12, -12).toBuffer();
      return sharp(base).composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${faixa}"/><rect y="${h - faixa}" width="${w}" height="${faixa}"/></svg>`) }]).jpeg({ quality: 92 }).toBuffer();
    }
    case 'anime': p = p.median(3).modulate({ saturation: 1.6 }).linear(1.15, -10).sharpen({ sigma: 1.6, m1: 1, m2: 4 }); break;
    case 'frio': p = p.tint({ r: 170, g: 210, b: 255 }).modulate({ saturation: .9 }); break;
    case 'quente': p = p.tint({ r: 255, g: 200, b: 150 }).modulate({ saturation: 1.1 }); break;
    case 'desfoque': p = p.blur(8); break;
    case 'negativo': p = p.negate({ alpha: false }); break;
    case 'nitido': p = p.sharpen({ sigma: 1.8, m1: 1, m2: 5 }); break;
    default: throw new Error('filtro desconhecido');
  }
  return p.jpeg({ quality: 92 }).toBuffer();
}
export const FILTROS = ['pb', 'vintage', 'neon', 'cinema', 'anime', 'frio', 'quente', 'desfoque', 'negativo', 'nitido'];

export async function memeImg(buf, cima = '', baixo = '') {
  const L = 512;
  const base = await sharp(buf).rotate().resize(L, L, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const linha = (t, y) => { if (!t) return ''; const tt = String(t).toUpperCase().slice(0, 60); const tam = Math.min(64, Math.max(26, (L - 30) / Math.max(1, medir('montserratBlack', tt, 1)))); return X(tt, L / 2, y, { fonte: 'montserratBlack', tam, cor: '#ffffff', ancora: 'middle', contorno: '#000000', grossura: Math.max(4, tam / 8), max: L - 24 }); };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${L}">${linha(cima, 74)}${linha(baixo, L - 26)}</svg>`;
  return sharp(base).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
}

export async function colagem(bufs) {
  const n = Math.min(6, bufs.length), cols = n <= 2 ? n : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), c = 540, g = 10;
  const W = cols * c + (cols + 1) * g, H = rows * c + (rows + 1) * g;
  const comps = [];
  for (let i = 0; i < n; i++) comps.push({ input: await sharp(bufs[i]).rotate().resize(c, c, { fit: 'cover', position: 'attention' }).toBuffer(), left: g + (i % cols) * (c + g), top: g + Math.floor(i / cols) * (c + g) });
  return sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(comps).jpeg({ quality: 92 }).toBuffer();
}

export async function recortarRosto(buf, forma = 'circulo') {
  const L = 640;
  const b = await sharp(buf).rotate().resize(L, L, { fit: 'cover', position: sharp.strategy.attention }).png().toBuffer();
  if (forma !== 'circulo') return b;
  return sharp(b).composite([{ input: Buffer.from(`<svg width="${L}" height="${L}"><circle cx="${L / 2}" cy="${L / 2}" r="${L / 2}"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
}

export async function remix(a, b, lado = true) {
  const L = 512, m = L / 2;
  const A = await sharp(a).resize(lado ? m : L, lado ? L : m, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const B = await sharp(b).resize(lado ? m : L, lado ? L : m, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: L, height: L, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: A, left: 0, top: 0 }, { input: B, left: lado ? m : 0, top: lado ? 0 : m }]).png().toBuffer();
}

/* ===================== FFMPEG ===================== */
function ff(args, ms = 180_000) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { windowsHide: true });
    let err = ''; const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } }, ms);
    p.stderr.on('data', c => (err += c));
    p.on('error', e => { clearTimeout(t); rej(e); });
    p.on('close', c => { clearTimeout(t); c === 0 ? res() : rej(new Error(err.slice(-300) || 'ffmpeg falhou')); });
  });
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'asta-nf-'));
export async function animarFoto(buf, efeito = 'zoom') {
  const d = tmp();
  try {
    const ent = path.join(d, 'in.png'), sai = path.join(d, 'out.mp4');
    await sharp(buf).rotate().resize(720, 720, { fit: 'cover', position: 'attention' }).png().toFile(ent);
    const fps = 25, dur = 3, fr = fps * dur;
    const vf = {
      zoom: `zoompan=z='min(zoom+0.004,1.3)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${fr}:s=512x512:fps=${fps}`,
      pulsar: `zoompan=z='1.08+0.08*sin(2*PI*on/${fps})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${fr}:s=512x512:fps=${fps}`,
      tremer: `zoompan=z=1.12:x='iw/2-(iw/zoom/2)+10*sin(on*2.1)':y='ih/2-(ih/zoom/2)+10*cos(on*1.7)':d=${fr}:s=512x512:fps=${fps}`,
      girar: `scale=512:512,rotate='2*PI*t/${dur}':c=none:ow=512:oh=512,fps=${fps}`,
      brilho: `scale=512:512,eq=brightness='0.15*sin(2*PI*t)':saturation='1.4',fps=${fps}`
    }[efeito] || null;
    if (!vf) throw new Error('efeito desconhecido');
    await ff(['-loop', '1', '-i', ent, '-t', String(dur), '-vf', `${vf},format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-an', sai]);
    return fs.readFileSync(sai);
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } }
}
/* ===== .low: qualidade de meme (bem estragada de propósito) ===== */
const NIVEIS_LOW = { 1: { w: 96, q: 12, passes: 3, sat: 1.25, fps: 12, vw: 120, crf: 44, ab: '16k', ar: 16000 }, 2: { w: 56, q: 6, passes: 5, sat: 1.45, fps: 9, vw: 80, crf: 48, ab: '10k', ar: 11025 }, 3: { w: 42, q: 3, passes: 6, sat: 1.7, fps: 6, vw: 64, crf: 51, ab: '8k', ar: 8000 } };
// .low em FOTO: reduz bem a foto e estica de volta suavizando (fica borrada, "foto de 20 pixels esticada"),
// com um pouco de compressão JPEG por cima. Mantém as cores (antes a compressão extrema virava quadrados cinza).
const LOW_FOTO = { 1: { w: 120, q: 46 }, 2: { w: 84, q: 38 }, 3: { w: 56, q: 30 } };
export async function lowImg(buf, nivel = 2) {
  const N = LOW_FOTO[nivel] || LOW_FOTO[2];
  const base = await sharp(buf, { failOn: 'none' }).rotate().flatten({ background: '#ffffff' }).resize(512, 512, { fit: 'inside' }).toBuffer();
  const meta = await sharp(base).metadata();
  const W = meta.width || 512, H = meta.height || 512;
  const w = Math.max(14, Math.round(N.w * (W >= H ? 1 : W / H) * (0.92 + Math.random() * 0.16)));
  // 1) bem pequena (média dos pixels, sem serrilhado) + JPEG fraco
  let img = await sharp(base).resize(w, null, { kernel: 'cubic' }).modulate({ saturation: 1.06 }).jpeg({ quality: N.q, chromaSubsampling: '4:2:0' }).toBuffer();
  // 2) volta a meio caminho e comprime de novo (dá os "borrões" de foto repassada)
  img = await sharp(img).resize(Math.max(w * 3, Math.round(W * 0.35)), null, { kernel: 'cubic' }).blur(0.6).jpeg({ quality: N.q + 8, chromaSubsampling: '4:2:0' }).toBuffer();
  // 3) tamanho final suave
  return sharp(img).resize(W, H, { kernel: 'cubic' }).blur(1.1).jpeg({ quality: Math.min(80, N.q + 30) }).toBuffer();
}
export async function lowVideo(buf, nivel = 2, comSom = true) {
  const N = NIVEIS_LOW[nivel] || NIVEIS_LOW[2];
  const d = tmp();
  try {
    const ent = path.join(d, 'in.mp4'), mid = path.join(d, 'mid.mp4'), sai = path.join(d, 'out.mp4');
    fs.writeFileSync(ent, buf);
    await ff(['-i', ent, '-t', '15', '-vf', `scale=${N.vw}:-2:flags=neighbor,eq=saturation=${N.sat}:contrast=1.15,fps=${N.fps}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', String(N.crf), '-pix_fmt', 'yuv420p',
      ...(comSom ? ['-c:a', 'aac', '-b:a', N.ab, '-ar', String(N.ar), '-ac', '1', '-af', `volume=${1 + nivel * 0.6},acrusher=bits=${10 - nivel * 2}:mix=0.6`] : ['-an']), mid]);
    await ff(['-i', mid, '-vf', 'scale=512:-2:flags=bilinear', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p', '-c:a', 'copy', sai]);
    return fs.readFileSync(sai);
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } }
}
export const EFEITOS_ANIMAR = ['zoom', 'pulsar', 'tremer', 'girar', 'brilho'];
export const tempoSeg = (t) => { const p = String(t || '').split(':').map(Number); if (p.some(isNaN)) return NaN; return p.reduce((a, b) => a * 60 + b, 0); };
export async function cortarVideo(buf, ini, fim) {
  const d = tmp();
  try {
    const ent = path.join(d, 'in.mp4'), sai = path.join(d, 'out.mp4');
    fs.writeFileSync(ent, buf);
    await ff(['-ss', String(ini), '-i', ent, '-t', String(Math.max(1, fim - ini)), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', sai]);
    return fs.readFileSync(sai);
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } }
}

/* ===================== JOGOS ===================== */
export const normalizar = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
export const BANDEIRAS = [
  ['br', 'brasil'], ['ar', 'argentina'], ['pt', 'portugal'], ['us', 'estados unidos', 'eua'], ['ca', 'canada'], ['mx', 'mexico'], ['cl', 'chile'], ['uy', 'uruguai'], ['py', 'paraguai'], ['bo', 'bolivia'],
  ['pe', 'peru'], ['co', 'colombia'], ['ve', 'venezuela'], ['ec', 'equador'], ['cu', 'cuba'], ['jm', 'jamaica'], ['fr', 'franca'], ['de', 'alemanha'], ['it', 'italia'], ['es', 'espanha'],
  ['gb', 'reino unido', 'inglaterra'], ['ie', 'irlanda'], ['nl', 'holanda', 'paises baixos'], ['be', 'belgica'], ['ch', 'suica'], ['at', 'austria'], ['se', 'suecia'], ['no', 'noruega'], ['fi', 'finlandia'], ['dk', 'dinamarca'],
  ['pl', 'polonia'], ['ua', 'ucrania'], ['ru', 'russia'], ['gr', 'grecia'], ['tr', 'turquia'], ['eg', 'egito'], ['ma', 'marrocos'], ['ng', 'nigeria'], ['za', 'africa do sul'], ['ao', 'angola'],
  ['mz', 'mocambique'], ['cv', 'cabo verde'], ['ke', 'quenia'], ['sn', 'senegal'], ['cm', 'camaroes'], ['gh', 'gana'], ['jp', 'japao'], ['cn', 'china'], ['kr', 'coreia do sul', 'coreia'], ['in', 'india'],
  ['id', 'indonesia'], ['th', 'tailandia'], ['vn', 'vietna', 'vietnam'], ['ph', 'filipinas'], ['au', 'australia'], ['nz', 'nova zelandia'], ['sa', 'arabia saudita'], ['il', 'israel'], ['ir', 'ira'], ['iq', 'iraque'],
  ['hr', 'croacia'], ['rs', 'servia'], ['cz', 'republica tcheca', 'tchequia'], ['hu', 'hungria'], ['ro', 'romenia'], ['is', 'islandia'], ['qa', 'catar'], ['pk', 'paquistao'], ['np', 'nepal'], ['cr', 'costa rica']
];
export const EMOJI_DESAFIOS = [
  ['🦁👑', ['o rei leao', 'rei leao']], ['❄️👸⛄', ['frozen']], ['🕷️🧑', ['homem aranha', 'spider man', 'spiderman']], ['🦇🧑', ['batman']], ['🧙‍♂️💍🌋', ['senhor dos aneis', 'o senhor dos aneis']],
  ['⚡👓🧙', ['harry potter']], ['🚢🧊💔', ['titanic']], ['🦖🏝️', ['jurassic park']], ['👻👻🚫', ['caca fantasmas', 'os caca fantasmas']], ['🐠🔍', ['procurando nemo', 'nemo']],
  ['🤠🚀🧸', ['toy story']], ['🍫🏭', ['a fantastica fabrica de chocolate', 'fantastica fabrica de chocolate']], ['🧛🩸', ['dracula', 'crepusculo']], ['👽📞🏠', ['et', 'e t']], ['🦈🌊', ['tubarao']],
  ['🍥🦊🥷', ['naruto']], ['🏴‍☠️👒🍖', ['one piece']], ['🐉⚽🟠', ['dragon ball', 'dragon ball z']], ['📓💀🍎', ['death note']], ['⚔️🧱👹', ['attack on titan', 'shingeki no kyojin', 'ataque dos titas']],
  ['🗡️👹🌸', ['demon slayer', 'kimetsu no yaiba']], ['☘️🗡️📖', ['black clover']], ['⚡🐭', ['pokemon', 'pikachu']], ['🍜👊🦸', ['one punch man']], ['🧪👨‍🔬💰', ['breaking bad']],
  ['🧟‍♂️🔫', ['the walking dead', 'walking dead']], ['👑🐉❄️', ['game of thrones']], ['🔴🎭💰', ['la casa de papel']], ['🧒🚲👾', ['stranger things']], ['🦑🎮💸', ['round 6', 'squid game']],
  ['🧔🔨⚡', ['thor']], ['🛡️🇺🇸', ['capitao america']], ['🤖❤️🔧', ['wall e', 'walle']], ['🐼🥋', ['kung fu panda']], ['👹💚🧅', ['shrek']],
  ['🎈🏠👴', ['up', 'up altas aventuras']], ['🐀👨‍🍳', ['ratatouille']], ['🧞‍♂️🪔🐒', ['aladdin', 'aladim']], ['🧜‍♀️🦀', ['a pequena sereia', 'pequena sereia']], ['🌹👸👹', ['a bela e a fera', 'bela e a fera']],
  ['💀🎸🌼', ['viva a vida e uma festa', 'coco', 'viva']], ['🚗⚡', ['carros']], ['🦸‍♂️🦸‍♀️👶', ['os incriveis', 'incriveis']], ['🍯🐻', ['ursinho pooh', 'pooh']], ['🧠😡😢😄', ['divertida mente']],
  ['🏎️💨👨‍👦', ['velozes e furiosos']], ['🕶️💊', ['matrix']], ['🦍🏙️', ['king kong']], ['👨‍🚀🌽🌌', ['interestelar']], ['🃏😂', ['coringa']]
];
export const CHEFOES = [
  { nome: 'Demônio do Grimório', hp: 2500, emoji: '😈' }, { nome: 'Dragão de Fogo Negro', hp: 3200, emoji: '🐉' }, { nome: 'Golem de Pedra Antiga', hp: 2800, emoji: '🗿' },
  { nome: 'Rainha Aranha', hp: 2200, emoji: '🕷️' }, { nome: 'Cavaleiro da Anti-magia', hp: 3500, emoji: '⚔️' }, { nome: 'Kraken das Profundezas', hp: 3000, emoji: '🐙' },
  { nome: 'Lich do Inverno', hp: 2700, emoji: '❄️' }, { nome: 'Fênix Corrompida', hp: 2600, emoji: '🔥' }
];
export const PROFISSOES = {
  ferreiro: { emoji: '⚒️', ganho: [80, 160], frase: ['forjou espadas', 'consertou armaduras', 'fez ferraduras para o reino'] },
  alquimista: { emoji: '⚗️', ganho: [90, 170], frase: ['criou poções de cura', 'misturou elixires raros', 'vendeu antídotos'] },
  cacador: { emoji: '🏹', ganho: [70, 190], frase: ['caçou um javali', 'vendeu peles raras', 'protegeu a vila de lobos'] },
  mercador: { emoji: '💼', ganho: [60, 200], frase: ['fechou um bom negócio', 'vendeu tecidos finos', 'revendeu joias'] },
  mago: { emoji: '🔮', ganho: [100, 150], frase: ['deu aulas de magia', 'encantou armas', 'leu a sorte de viajantes'] }
};
export const MISSOES_BASE = [
  { id: 'msgs', nome: 'Mandar 20 mensagens no grupo', meta: 20, premio: 150 },
  { id: 'cmds', nome: 'Usar 5 comandos do bot', meta: 5, premio: 120 },
  { id: 'figs', nome: 'Mandar 3 figurinhas', meta: 3, premio: 100 },
  { id: 'jogos', nome: 'Acertar 1 jogo (bandeira ou emoji)', meta: 1, premio: 200 }
];
