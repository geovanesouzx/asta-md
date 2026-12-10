/**
 * ★彡 ASTA MD 彡★ — PACOTE DE FUNÇÕES NOVAS (v10.36)
 *
 * Tudo aqui roda por 3 portas:
 *   • comando(ctx)    → comandos novos (retorna true quando tratou o comando)
 *   • aoMensagem(ctx) → ganchos em toda mensagem (mídias recentes, missões, antispam,
 *                       regras na 1ª fala, limite por plano, estatísticas)
 *   • iniciarTimers(sock) → relatórios semanais, troca de temporada, renovação de registro
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import axios from 'axios';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { sendSticker } from './sticker.js';
import { texto as X, medir } from './textoCurvas.js';
import { melhorarFoto } from './hd.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DB = path.resolve(AQUI, '..', '..', '..', 'database');
const ler = (n, d) => { try { return JSON.parse(fs.readFileSync(path.join(DB, n), 'utf-8')); } catch { return d; } };
const gravar = (n, v) => { try { fs.mkdirSync(DB, { recursive: true }); const f = path.join(DB, n); fs.writeFileSync(f + '.tmp', JSON.stringify(v)); fs.renameSync(f + '.tmp', f); } catch { } };
const num = (j) => String(j || '').split('@')[0].split(':')[0];
const hojeBR = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const mesBR = () => hojeBR().slice(0, 7);
const sorte = (a) => a[Math.floor(Math.random() * a.length)];
const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'asta-novo-'));
const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');

function ffmpeg(args, ms = 120_000) {
  return new Promise((ok, erro) => {
    const p = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    let e = ''; const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } }, ms);
    p.stderr.on('data', (c) => (e += c));
    p.on('error', (x) => { clearTimeout(t); erro(x); });
    p.on('close', (c) => { clearTimeout(t); c === 0 ? ok() : erro(new Error(e.slice(-300) || 'ffmpeg falhou')); });
  });
}

/* =========================================================
 *  ECONOMIA (mesma carteira 💰 dos jogos)
 * ========================================================= */
function darMoedas(ctx, jid, valor) {
  try { const e = ctx.eco.load(); const u = ctx.eco.get(e, jid); u.wallet = (u.wallet || 0) + valor; ctx.eco.save(e); return true; } catch { return false; }
}

/* =========================================================
 *  MÍDIAS RECENTES (para lote de figurinhas e colagem)
 * ========================================================= */
const RECENTES = global.__astaMidiasRec || (global.__astaMidiasRec = new Map()); // chat -> [{quem, tipo, msg, t}]
function guardarMidia(ctx) {
  const m = ctx.info?.message || {};
  const vo = m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || {};
  const im = m.imageMessage || vo.imageMessage, vd = m.videoMessage || vo.videoMessage;
  if (!im && !vd) return;
  const lista = RECENTES.get(ctx.from) || [];
  lista.push({ quem: ctx.sender, tipo: im ? 'image' : 'video', msg: im || vd, t: Date.now() });
  while (lista.length > 30) lista.shift();
  RECENTES.set(ctx.from, lista.filter(x => Date.now() - x.t < 15 * 60_000));
}
const midiasDe = (ctx, quem, tipos = ['image', 'video'], max = 10, janelaMin = 5) =>
  (RECENTES.get(ctx.from) || []).filter(x => x.quem === quem && tipos.includes(x.tipo) && Date.now() - x.t < janelaMin * 60_000).slice(-max);

/* =========================================================
 *  1 · FIGURINHAS
 * ========================================================= */
async function figLote(ctx) {
  const lista = midiasDe(ctx, ctx.sender, ['image', 'video'], 12, 5);
  if (!lista.length) return ctx.reply(`📦 *Figurinhas em lote*\n\nMande várias fotos/vídeos (pode ser um álbum) e depois use *${ctx.prefix}slote*.\nO bot pega o que você mandou nos últimos 5 minutos (até 12).`);
  await ctx.reply(`📦 Fazendo ${lista.length} figurinha(s), aguarde`);
  let ok = 0;
  for (const it of lista) {
    try { const buf = await ctx.getFileBuffer(it.msg, it.tipo); await sendSticker(ctx.nazu, ctx.from, { sticker: buf, type: it.tipo, packname: ctx.nomebot, author: ctx.pushname || '' }, { quoted: ctx.info }); ok++; } catch { }
  }
  return ctx.reply(`✅ ${ok} de ${lista.length} figurinha(s) prontas!`);
}

async function imagemDaMensagem(ctx) {
  const q = ctx.quotedMessageContent || {};
  const m = ctx.info?.message || {};
  const im = q.imageMessage || q.viewOnceMessage?.message?.imageMessage || q.viewOnceMessageV2?.message?.imageMessage || m.imageMessage || m.viewOnceMessage?.message?.imageMessage || m.viewOnceMessageV2?.message?.imageMessage;
  if (im) return ctx.getFileBuffer(im, 'image');
  if (q.stickerMessage) { const w = await ctx.getFileBuffer(q.stickerMessage, 'sticker'); return sharp(w, { animated: false }).png().toBuffer(); }
  return null;
}

const EFEITOS_ANIM = {
  zoom: 'zoompan=z=\'min(zoom+0.0025,1.25)\':d=60:x=\'iw/2-(iw/zoom/2)\':y=\'ih/2-(ih/zoom/2)\':s=512x512:fps=20',
  tremer: 'crop=480:480:16+12*sin(n*2.1):16+12*cos(n*1.7),scale=512:512,fps=20',
  pulsar: 'scale=\'512+30*sin(n/3)\':\'512+30*sin(n/3)\':eval=frame,crop=512:512,fps=20',
  girar: 'rotate=\'n*PI/30\':c=none:ow=512:oh=512,fps=20',
  brilho: 'eq=brightness=\'0.12*sin(n/4)\':eval=frame,fps=20',
  balancar: 'rotate=\'0.12*sin(n/4)\':c=none:ow=512:oh=512,fps=20'
};
async function figAnimar(ctx) {
  const ef = (ctx.args[0] || '').toLowerCase();
  const buf = await imagemDaMensagem(ctx);
  if (!buf || !EFEITOS_ANIM[ef]) return ctx.reply(`✨ *Foto animada em figurinha*\n\nResponda uma foto (ou figurinha parada) com:\n${Object.keys(EFEITOS_ANIM).map(e => `• ${ctx.prefix}sanimar ${e}`).join('\n')}`);
  const d = tmpDir();
  try {
    const ent = path.join(d, 'in.png'), sai = path.join(d, 'out.mp4');
    await sharp(buf).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).flatten({ background: '#ffffff' }).png().toFile(ent);
    await ffmpeg(['-loop', '1', '-i', ent, '-t', '3', '-vf', `${EFEITOS_ANIM[ef]},format=yuv420p`, '-an', sai]);
    await sendSticker(ctx.nazu, ctx.from, { sticker: fs.readFileSync(sai), type: 'video', packname: ctx.nomebot, author: ctx.pushname || '' }, { quoted: ctx.info });
  } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } }
  return true;
}

async function figMeme(ctx) {
  const [cima, baixo] = String(ctx.q || '').split('|').map(s => s.trim().toUpperCase());
  const buf = await imagemDaMensagem(ctx);
  if (!buf || (!cima && !baixo)) return ctx.reply(`🤣 *Figurinha meme*\n\nResponda uma foto com:\n${ctx.prefix}smeme TEXTO DE CIMA | TEXTO DE BAIXO`);
  const base = await sharp(buf).resize(512, 512, { fit: 'cover' }).png().toBuffer();
  const linha = (t, y) => t ? X(t, 256, y, { fonte: 'bebas', tam: 72, cor: '#ffffff', ancora: 'middle', contorno: '#000000', grossura: 8, max: 490 }) : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${linha(cima, 80)}${linha(baixo, 490)}</svg>`;
  const pronto = await sharp(base).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
  await sendSticker(ctx.nazu, ctx.from, { sticker: pronto, type: 'image', packname: ctx.nomebot, author: ctx.pushname || '' }, { quoted: ctx.info });
  return true;
}

const PACK_DIR = (g) => path.join(DB, 'packgp', g.replace(/[^\w.-]/g, '_'));
async function figPackGp(ctx) {
  if (!ctx.isGroup) return ctx.reply('Isso só pode ser usado em grupo 💔');
  const ac = (ctx.args[0] || '').toLowerCase(), dir = PACK_DIR(ctx.from);
  fs.mkdirSync(dir, { recursive: true });
  const lista = fs.readdirSync(dir).filter(f => f.endsWith('.webp')).sort();
  if (ac === 'add') {
    const st = ctx.quotedMessageContent?.stickerMessage;
    if (!st) return ctx.reply(`Responda uma figurinha com ${ctx.prefix}packgp add`);
    if (lista.length >= 40) return ctx.reply('📦 O pacote do grupo já tem 40 figurinhas (máximo). Um adm pode limpar com .packgp limpar');
    fs.writeFileSync(path.join(dir, `${Date.now()}.webp`), await ctx.getFileBuffer(st, 'sticker'));
    return ctx.reply(`✅ Figurinha adicionada ao pacote do grupo! (${lista.length + 1}/40)`);
  }
  if (ac === 'limpar') { if (!ctx.isGroupAdmin && !ctx.isOwner) return ctx.reply('Só adm pode limpar o pacote 💔'); fs.rmSync(dir, { recursive: true, force: true }); return ctx.reply('🧹 Pacote do grupo zerado.'); }
  if (ac === 'enviar' || ac === 'ver') {
    if (!lista.length) return ctx.reply(`📭 O pacote do grupo está vazio. Responda figurinhas com ${ctx.prefix}packgp add`);
    for (const f of lista.slice(-15)) { try { await ctx.nazu.sendMessage(ctx.from, { sticker: fs.readFileSync(path.join(dir, f)) }); } catch { } }
    return true;
  }
  return ctx.reply(`📦 *Pacote do grupo* (${lista.length}/40)\n\n• ${ctx.prefix}packgp add → responda uma figurinha\n• ${ctx.prefix}packgp enviar → manda as últimas 15\n• ${ctx.prefix}packgp limpar → zera (adm)`);
}

const REMIX = global.__astaRemix || (global.__astaRemix = new Map());
async function figRemix(ctx) {
  const st = ctx.quotedMessageContent?.stickerMessage;
  if (!st) return ctx.reply(`🔀 *Juntar 2 figurinhas*\n\n1) Responda a 1ª figurinha com ${ctx.prefix}sremix\n2) Responda a 2ª com ${ctx.prefix}sremix (ou ${ctx.prefix}sremix cima para uma em cima da outra)`);
  const png = await sharp(await ctx.getFileBuffer(st, 'sticker'), { animated: false }).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const chave = `${ctx.from}|${ctx.sender}`, antes = REMIX.get(chave);
  if (!antes || Date.now() - antes.t > 3 * 60_000) { REMIX.set(chave, { png, t: Date.now() }); return ctx.reply(`👍 Guardei a 1ª. Agora responda a 2ª figurinha com ${ctx.prefix}sremix`); }
  REMIX.delete(chave);
  const vert = /cima|vertical/i.test(ctx.q || '');
  const a = await sharp(antes.png).resize(vert ? 512 : 256, vert ? 256 : 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const b = await sharp(png).resize(vert ? 512 : 256, vert ? 256 : 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const out = await sharp({ create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: a, left: 0, top: 0 }, { input: b, left: vert ? 0 : 256, top: vert ? 256 : 0 }]).png().toBuffer();
  await sendSticker(ctx.nazu, ctx.from, { sticker: out, type: 'image', packname: ctx.nomebot, author: ctx.pushname || '' }, { quoted: ctx.info });
  return true;
}

/* =========================================================
 *  2 · FOTOS
 * ========================================================= */
const FILTROS = {
  pb: (s) => s.grayscale().linear(1.15, -10),
  sepia: (s) => s.grayscale().tint({ r: 160, g: 120, b: 80 }),
  vintage: (s) => s.modulate({ saturation: 0.7, brightness: 1.05 }).tint({ r: 240, g: 220, b: 190 }).linear(0.9, 18),
  neon: (s) => s.modulate({ saturation: 2.2, brightness: 1.05 }).linear(1.3, -30),
  cinema: (s) => s.modulate({ saturation: 0.85 }).tint({ r: 200, g: 225, b: 235 }).linear(1.2, -22),
  quente: (s) => s.tint({ r: 255, g: 215, b: 170 }).modulate({ saturation: 1.1 }),
  frio: (s) => s.tint({ r: 180, g: 210, b: 255 }),
  drama: (s) => s.modulate({ saturation: 0.6 }).linear(1.45, -55).sharpen({ sigma: 1.2 }),
  anime: (s) => s.median(5).modulate({ saturation: 1.6, brightness: 1.06 }).sharpen({ sigma: 2, m1: 1, m2: 4 }),
  sonho: (s) => s.blur(1.2).modulate({ saturation: 1.3, brightness: 1.12 }).tint({ r: 255, g: 220, b: 245 }),
  negativo: (s) => s.negate({ alpha: false })
};
async function fotoFiltro(ctx) {
  const nome = (ctx.args[0] || '').toLowerCase();
  const buf = await imagemDaMensagem(ctx);
  if (!buf || !FILTROS[nome]) return ctx.reply(`🎨 *Filtros de foto*\n\nResponda uma foto com ${ctx.prefix}filtro <nome>:\n${Object.keys(FILTROS).map(f => `• ${f}`).join('\n')}`);
  const out = await FILTROS[nome](sharp(buf).rotate()).jpeg({ quality: 94 }).toBuffer();
  await ctx.nazu.sendMessage(ctx.from, { image: out, caption: `🎨 Filtro *${nome}*` }, { quoted: ctx.info });
  return true;
}

async function fotoRestaurar(ctx) {
  const buf = await imagemDaMensagem(ctx);
  if (!buf) return ctx.reply(`🩹 *Restaurar foto antiga*\n\nResponda uma foto antiga, borrada ou granulada com ${ctx.prefix}restaurar.\nO bot tira o granulado e os riscos finos, corrige o contraste e aumenta com IA (quando o PC suporta).`);
  await ctx.reply('🩹 Restaurando a foto, aguarde');
  const limpa = await sharp(buf).rotate().median(3).normalize().modulate({ saturation: 1.08 }).png().toBuffer();
  const r = await melhorarFoto(limpa, { alvo: 1920 });
  await ctx.nazu.sendMessage(ctx.from, { image: r.buffer, caption: `🩹 *Foto restaurada*\n📐 ${r.antes.w}×${r.antes.h} → ${r.largura}×${r.altura}\n${r.ia ? '🤖 Com IA (Real-ESRGAN)' : '🛠️ Melhoria local'}` }, { quoted: ctx.info });
  return true;
}

async function fotoColorir(ctx) {
  const buf = await imagemDaMensagem(ctx);
  if (!buf) return ctx.reply(`🌈 *Colorir foto preto e branco*\n\nResponda uma foto P&B com ${ctx.prefix}colorir.`);
  const chave = ctx.config.deepaiKey;
  if (!chave) return ctx.reply(`🌈 Para colorir com IA o bot usa o DeepAI (grátis para uso pessoal).\n\n1) Crie uma conta em deepai.org e copie a sua API key\n2) Coloque no config.json: "deepaiKey": "SUA_CHAVE"\n3) Reinicie o bot e use ${ctx.prefix}colorir de novo`);
  await ctx.reply('🌈 Colorindo a foto, aguarde');
  const fd = new FormData();
  fd.append('image', new Blob([await sharp(buf).jpeg().toBuffer()], { type: 'image/jpeg' }), 'foto.jpg');
  const r = await fetch('https://api.deepai.org/api/colorizer', { method: 'POST', headers: { 'api-key': chave }, body: fd, signal: AbortSignal.timeout(90_000) });
  const j = await r.json().catch(() => ({}));
  if (!j.output_url) return ctx.reply(`❌ O serviço de colorir não respondeu (${j.err || r.status}). Confira a deepaiKey.`);
  const img = Buffer.from((await axios.get(j.output_url, { responseType: 'arraybuffer', timeout: 60_000 })).data);
  await ctx.nazu.sendMessage(ctx.from, { image: img, caption: '🌈 *Foto colorida com IA*' }, { quoted: ctx.info });
  return true;
}

async function fotoRosto(ctx) {
  const buf = await imagemDaMensagem(ctx);
  if (!buf) return ctx.reply(`🙂 *Recortar o rosto*\n\nResponda uma foto com ${ctx.prefix}recortarrosto (quadrado) ou ${ctx.prefix}recortarrosto circulo.\nO bot acha a parte principal da foto (o rosto, na maioria das selfies) e recorta.`);
  const quad = await sharp(buf).rotate().resize(720, 720, { fit: 'cover', position: sharp.strategy.attention }).png().toBuffer();
  const out = /circ|redond/i.test(ctx.q || '')
    ? await sharp(quad).composite([{ input: Buffer.from('<svg width="720" height="720"><circle cx="360" cy="360" r="360"/></svg>'), blend: 'dest-in' }]).png().toBuffer()
    : quad;
  await ctx.nazu.sendMessage(ctx.from, { image: out, caption: '🙂 Recorte pronto' }, { quoted: ctx.info });
  return true;
}

async function fotoColagem(ctx) {
  const lista = midiasDe(ctx, ctx.sender, ['image'], 6, 10);
  if (lista.length < 2) return ctx.reply(`🖼️ *Colagem*\n\nMande de 2 a 6 fotos (pode ser álbum) e depois ${ctx.prefix}colagem.\nO bot junta as fotos que você mandou nos últimos 10 minutos.`);
  const bufs = []; for (const it of lista) { try { bufs.push(await ctx.getFileBuffer(it.msg, 'image')); } catch { } }
  const n = bufs.length, cols = n <= 2 ? 2 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cel = 600, gap = 16;
  const W = cols * cel + (cols + 1) * gap, H = rows * cel + (rows + 1) * gap;
  const comps = [];
  for (const [i, b] of bufs.entries()) comps.push({ input: await sharp(b).rotate().resize(cel, cel, { fit: 'cover', position: sharp.strategy.attention }).composite([{ input: Buffer.from(`<svg width="${cel}" height="${cel}"><rect width="${cel}" height="${cel}" rx="28"/></svg>`), blend: 'dest-in' }]).png().toBuffer(), left: gap + (i % cols) * (cel + gap), top: gap + Math.floor(i / cols) * (cel + gap) });
  const out = await sharp({ create: { width: W, height: H, channels: 3, background: '#111827' } }).composite(comps).jpeg({ quality: 92 }).toBuffer();
  await ctx.nazu.sendMessage(ctx.from, { image: out, caption: `🖼️ Colagem com ${n} fotos` }, { quoted: ctx.info });
  return true;
}

export { figLote, figAnimar, figMeme, figPackGp, figRemix, fotoFiltro, fotoRestaurar, fotoColorir, fotoRosto, fotoColagem, guardarMidia, darMoedas, ler, gravar, num, hojeBR, mesBR, sorte, fmt, ffmpeg, tmpDir, DB };
