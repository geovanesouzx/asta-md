// ★彡 ASTA MD 彡★ — base dos comandos EXTRAS (v10.39)
// Funções comuns: cores, ffmpeg, pegar mídia, mandar figurinha/foto/áudio.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import sharp from 'sharp';
import { texto as TX, medir } from '../utils/textoCurvas.js';

export { sharp, TX, medir };

/* ---------------- CORES (nome do comando, nome bonito, hex) ---------------- */
export const CORES = [
  ['vermelho', 'Vermelho', '#e53935'], ['azul', 'Azul', '#1e88e5'], ['verde', 'Verde', '#43a047'], ['amarelo', 'Amarelo', '#fdd835'],
  ['laranja', 'Laranja', '#fb8c00'], ['roxo', 'Roxo', '#8e24aa'], ['rosa', 'Rosa', '#ec407a'], ['preto', 'Preto', '#111111'],
  ['branco', 'Branco', '#fafafa'], ['cinza', 'Cinza', '#9e9e9e'], ['marrom', 'Marrom', '#6d4c41'], ['ciano', 'Ciano', '#00bcd4'],
  ['magenta', 'Magenta', '#d81b60'], ['lilas', 'Lilás', '#b39ddb'], ['dourado', 'Dourado', '#d4af37'], ['prata', 'Prata', '#c0c0c0'],
  ['bronze', 'Bronze', '#cd7f32'], ['vinho', 'Vinho', '#7b1e3a'], ['turquesa', 'Turquesa', '#1abc9c'], ['coral', 'Coral', '#ff7f50'],
  ['salmao', 'Salmão', '#fa8072'], ['menta', 'Menta', '#98ff98'], ['oliva', 'Oliva', '#808000'], ['marinho', 'Azul-marinho', '#1a237e'],
  ['celeste', 'Azul-celeste', '#87ceeb'], ['lima', 'Lima', '#c0ca33'], ['bege', 'Bege', '#d7ccc8'], ['creme', 'Creme', '#fff8e1'],
  ['grafite', 'Grafite', '#37474f'], ['neon', 'Verde neon', '#39ff14'], ['pink', 'Pink', '#ff1493'], ['anil', 'Anil', '#3f51b5'],
  ['ambar', 'Âmbar', '#ffb300'], ['jade', 'Jade', '#00a86b'], ['esmeralda', 'Esmeralda', '#2ecc71'], ['rubi', 'Rubi', '#c2185b'],
  ['safira', 'Safira', '#0f52ba'], ['ametista', 'Ametista', '#9966cc'], ['pessego', 'Pêssego', '#ffcba4'], ['caramelo', 'Caramelo', '#af6e4d']
];
export const COR = Object.fromEntries(CORES.map(([k, n, h]) => [k, { n, h }]));
export const CORES12 = ['vermelho', 'azul', 'verde', 'amarelo', 'laranja', 'roxo', 'rosa', 'preto', 'branco', 'dourado', 'ciano', 'pink'];
export const GRADIENTES = [
  ['por do sol', 'pordosol', '#ff512f', '#f09819'], ['oceano', 'oceano', '#2193b0', '#6dd5ed'], ['floresta', 'floresta', '#134e5e', '#71b280'],
  ['aurora', 'aurora', '#00c9ff', '#92fe9d'], ['fogo', 'fogo', '#f12711', '#f5af19'], ['galaxia', 'galaxia', '#41295a', '#2f0743'],
  ['algodao', 'algodao', '#ffafbd', '#ffc3a0'], ['limonada', 'limonada', '#f7971e', '#ffd200'], ['uva', 'uva', '#7f00ff', '#e100ff'],
  ['menta', 'mentagrad', '#00b09b', '#96c93d'], ['noite', 'noite', '#0f2027', '#2c5364'], ['cereja', 'cereja', '#eb3349', '#f45c43'],
  ['ceu', 'ceu', '#56ccf2', '#2f80ed'], ['pessego', 'pessegograd', '#ed4264', '#ffedbc'], ['lavanda', 'lavanda', '#c471f5', '#fa71cd'],
  ['neon', 'neongrad', '#12c2e9', '#f64f59'], ['ouro', 'ouro', '#bf953f', '#fcf6ba'], ['gelo', 'gelo', '#e0eafc', '#cfdef3'],
  ['vulcao', 'vulcao', '#200122', '#6f0000'], ['tropical', 'tropical', '#11998e', '#38ef7d'], ['vinho', 'vinhograd', '#4b134f', '#c94b4b'],
  ['cyber', 'cyber', '#fc00ff', '#00dbde'], ['areia', 'areia', '#c79081', '#dfa579'], ['esmeralda', 'esmeraldagrad', '#348f50', '#56b4d3'],
  ['meianoite', 'meianoite', '#232526', '#414345'], ['arcoiris', 'arcoiris', '#ff0080', '#7928ca'], ['primavera', 'primavera', '#f857a6', '#ff5858'],
  ['outono', 'outono', '#d38312', '#a83279'], ['inverno', 'inverno', '#83a4d4', '#b6fbff'], ['verao', 'verao', '#f2994a', '#f2c94c']
];

/* ---------------- ffmpeg / arquivos temporários ---------------- */
export function ff(args, ms = 180_000) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { windowsHide: true });
    let err = ''; const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } }, ms);
    p.stderr.on('data', c => (err += c));
    p.on('error', e => { clearTimeout(t); rej(e); });
    p.on('close', c => { clearTimeout(t); c === 0 ? res() : rej(new Error(err.slice(-300) || 'ffmpeg falhou')); });
  });
}
export const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'asta-mega-'));
export async function comTmp(fn) { const d = tmp(); try { return await fn(d); } finally { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } } }

/* ---------------- pegar mídia da mensagem ou da respondida ---------------- */
export async function pegarMidia(ctx, tipos = ['image']) {
  const m = ctx.info?.message || {}, q = ctx.quotedMessageContent || {};
  for (const src of [m, q, m.viewOnceMessageV2?.message || {}, q.viewOnceMessageV2?.message || {}]) {
    for (const t of tipos) {
      const x = src[`${t}Message`];
      if (x) {
        if (t === 'sticker' && x.isAnimated && !tipos.includes('stickeranim')) continue;
        return { buf: await ctx.getFileBuffer(x, t === 'stickeranim' ? 'sticker' : t), tipo: t, msg: x };
      }
    }
  }
  return null;
}
// imagem de foto, figurinha parada ou (se pedir) o 1º quadro do vídeo
export async function pegarImagem(ctx, { video = false } = {}) {
  const md = await pegarMidia(ctx, ['image', 'sticker', ...(video ? ['video'] : [])]);
  if (!md) return null;
  if (md.tipo === 'image') return md.buf;
  if (md.tipo === 'sticker') return sharp(md.buf, { animated: false }).png().toBuffer();
  return comTmp(async (d) => { const e = path.join(d, 'v.mp4'), s = path.join(d, 'f.png'); fs.writeFileSync(e, md.buf); await ff(['-i', e, '-frames:v', '1', s]); return fs.readFileSync(s); });
}
export async function pegarAudio(ctx) {
  const md = await pegarMidia(ctx, ['audio', 'video', 'document']);
  return md ? md.buf : null;
}
export async function pegarVideo(ctx) {
  const md = await pegarMidia(ctx, ['video', 'stickeranim']);
  if (!md) return null;
  if (md.tipo === 'video') return md.buf;
  return comTmp(async (d) => { const e = path.join(d, 's.webp'), s = path.join(d, 'v.mp4'); fs.writeFileSync(e, md.buf); await ff(['-i', e, '-pix_fmt', 'yuv420p', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', s]); return fs.readFileSync(s); });
}

/* ---------------- envios ---------------- */
export const fig = (ctx, buf, tipo = 'image') => ctx.sendSticker(ctx.nazu, ctx.from, { sticker: buf, author: ctx.pushname || '', packname: ctx.nomebot || 'ASTA MD', type: tipo, maxDuration: 10 }, { quoted: ctx.info });
export const foto = (ctx, buf, caption = '') => ctx.nazu.sendMessage(ctx.from, { image: buf, caption }, { quoted: ctx.info });
export const video = (ctx, buf, caption = '') => ctx.nazu.sendMessage(ctx.from, { video: buf, caption, mimetype: 'video/mp4' }, { quoted: ctx.info });
export const audio = (ctx, buf, ptt = false) => ctx.nazu.sendMessage(ctx.from, { audio: buf, mimetype: ptt ? 'audio/ogg; codecs=opus' : 'audio/mpeg', ptt }, { quoted: ctx.info });

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const sorte = (a) => a[Math.floor(Math.random() * a.length)];
export const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const sa = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
export const agoraSP = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
export const nomeU = (ctx, j) => '@' + String(j || '').split('@')[0].split(':')[0];

/* ---------------- banco simples (dados/database/extras/<nome>.json) ---------------- */
import { fileURLToPath } from 'url';
const DB = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'database', 'extras');
export function dbLer(nome, padrao = {}) { try { return JSON.parse(fs.readFileSync(path.join(DB, `${nome}.json`), 'utf-8')); } catch { return padrao; } }
export function dbSalvar(nome, dados) { try { fs.mkdirSync(DB, { recursive: true }); fs.writeFileSync(path.join(DB, `${nome}.json`), JSON.stringify(dados)); } catch (e) { console.error('[EXTRAS db]', e.message); } }

/* ---------------- moedas (economia do bot) ---------------- */
export function moedas(ctx, quem, delta = 0) {
  const econ = ctx.loadEconomy(); const eu = ctx.getEcoUser(econ, quem);
  if (delta) { eu.wallet = Math.max(0, (eu.wallet || 0) + delta); ctx.saveEconomy(econ); }
  return eu.wallet || 0;
}
// tempo de espera por pessoa e por comando
const CD = new Map();
export function espera(chave, ms) { const t = CD.get(chave) || 0; if (Date.now() - t < ms) return Math.ceil((ms - (Date.now() - t)) / 1000); CD.set(chave, Date.now()); return 0; }
export const fmtSeg = (s) => s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.ceil((s % 3600) / 60)}min` : s >= 60 ? `${Math.ceil(s / 60)} min` : `${s}s`;
