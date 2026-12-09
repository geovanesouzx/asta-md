/**
 * ★彡 ASTA MD 彡★ — FOTOS DE POSTS (na melhor qualidade)
 *
 * Baixa as fotos (e carrosséis) de: Twitter/X, Pinterest, TikTok (posts de fotos), Instagram,
 * Threads, Reddit, Tumblr, Facebook e muitos outros.
 *
 * Ordem:
 *   1) jeito próprio de cada site (pega o arquivo ORIGINAL, sem compressão):
 *        X/Twitter → ?name=orig · Pinterest → /originals/ · TikTok → fotos do post
 *   2) gallery-dl (programa que baixa fotos de 100+ sites; o bot baixa sozinho em dados/bin)
 *   3) imagem principal da página (og:image)
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import axios from 'axios';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const BIN_DIR = path.resolve(AQUI, '..', '..', '..', 'bin');
const COOKIES = path.resolve(AQUI, '..', '..', '..', 'database', 'cookies.txt');
const TMP_BASE = path.join(os.tmpdir(), 'asta-fotos');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MAX_FOTOS = 20;
const G = global.__astaGdl || (global.__astaGdl = { bin: null, buscando: null, erro: '' });

/* ---------------- gallery-dl ---------------- */
function nomeGdl() {
  if (process.platform === 'win32') return 'gallery-dl_windows.exe';
  if (process.platform === 'darwin') return 'gallery-dl_macos';
  if (process.platform === 'linux' && process.arch === 'x64') return 'gallery-dl_linux';
  return null;
}
const gdlFunciona = (b) => { try { return spawnSync(b, ['--version'], { timeout: 30_000, windowsHide: true }).status === 0; } catch { return false; } };
export async function garantirGalleryDl() {
  if (G.bin) return G.bin;
  if (G.buscando) return G.buscando;
  G.buscando = (async () => {
    const nome = nomeGdl();
    const local = nome ? path.join(BIN_DIR, process.platform === 'win32' ? 'gallery-dl.exe' : 'gallery-dl') : null;
    if (local && fs.existsSync(local) && gdlFunciona(local)) return (G.bin = local);
    for (const b of ['gallery-dl', 'gallery-dl.exe']) if (gdlFunciona(b)) return (G.bin = b);
    if (!nome) {
      try { const D = await import('../../utils/dependencias.js'); await D.rodarConfirmando(spawnSync('python', ['--version']).status === 0 ? 'python' : 'python3', ['-m', 'pip', 'install', '-U', 'gallery-dl'], { ms: 5 * 60_000 }); } catch { }
      if (gdlFunciona('gallery-dl')) return (G.bin = 'gallery-dl');
      G.erro = 'gallery-dl não instalado'; return null;
    }
    try {
      console.log('⬇️  Baixando o gallery-dl (fotos de posts)...');
      const r = await axios.get(`https://github.com/gdl-org/builds/releases/latest/download/${nome}`, { responseType: 'arraybuffer', timeout: 180_000, maxRedirects: 10, maxContentLength: Infinity, headers: { 'User-Agent': UA } });
      fs.mkdirSync(BIN_DIR, { recursive: true });
      fs.writeFileSync(local + '.part', Buffer.from(r.data)); fs.renameSync(local + '.part', local);
      try { fs.chmodSync(local, 0o755); } catch { }
      if (gdlFunciona(local)) return (G.bin = local);
    } catch (e) { G.erro = e.message; console.log('⚠️ gallery-dl:', e.message); }
    return null;
  })();
  try { return await G.buscando; } finally { G.buscando = null; }
}
// atualiza 1x por semana
if (!global.__astaGdlTimer) {
  const atualizar = async () => {
    const marca = path.join(BIN_DIR, '.gdl-atualizado');
    let ult = 0; try { ult = Number(fs.readFileSync(marca, 'utf-8')) || 0; } catch { }
    if (Date.now() - ult < 7 * 86400_000) return;
    const local = path.join(BIN_DIR, process.platform === 'win32' ? 'gallery-dl.exe' : 'gallery-dl');
    if (!fs.existsSync(local)) return;
    try { fs.writeFileSync(marca, String(Date.now())); fs.renameSync(local, local + '.old'); G.bin = null; if (!(await garantirGalleryDl())) fs.renameSync(local + '.old', local); else fs.rmSync(local + '.old', { force: true }); } catch { }
  };
  global.__astaGdlTimer = setInterval(() => atualizar().catch(() => { }), 24 * 3600_000);
  global.__astaGdlTimer.unref?.();
}

function rodar(bin, args, ms = 4 * 60_000) {
  return new Promise((resolve) => {
    let out = '', err = '';
    const p = spawn(bin, args, { windowsHide: true });
    const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } }, ms);
    p.stdout.on('data', (c) => (out += c)); p.stderr.on('data', (c) => (err += c));
    p.on('error', (e) => { clearTimeout(t); resolve({ code: -1, out, err: err + e.message }); });
    p.on('close', (code) => { clearTimeout(t); resolve({ code, out, err }); });
  });
}
async function viaGalleryDl(url, max) {
  const bin = await garantirGalleryDl();
  if (!bin) return [];
  fs.mkdirSync(TMP_BASE, { recursive: true });
  const dir = fs.mkdtempSync(path.join(TMP_BASE, 'g-'));
  try {
    const args = ['--no-mtime', '--range', `1-${max}`, '-D', dir, '-o', 'filename={num:>03}_{filename}.{extension}'];
    if (fs.existsSync(COOKIES)) args.push('--cookies', COOKIES);
    args.push(url);
    await rodar(bin, args);
    const arqs = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp|gif|heic|avif|mp4|mov|webm)$/i.test(f)).sort();
    return arqs.slice(0, max).map(f => {
      const ext = path.extname(f).slice(1).toLowerCase();
      return { type: /^(mp4|mov|webm)$/.test(ext) ? 'video' : 'image', buffer: fs.readFileSync(path.join(dir, f)), ext };
    });
  } finally { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } }
}

/* ---------------- jeitos próprios (original) ---------------- */
export function urlOriginal(u = '') {
  let s = String(u);
  if (/pbs\.twimg\.com\/media\//i.test(s)) { s = s.replace(/[?&]name=\w+/i, '').replace(/:(large|medium|small|thumb|orig)$/i, ''); const fmt = (s.match(/\.(jpe?g|png|webp)(\?|$)/i) || [])[1] || (s.match(/[?&]format=(\w+)/i) || [])[1] || 'jpg'; s = s.replace(/\.(jpe?g|png|webp)(\?.*)?$/i, '').replace(/\?.*$/, ''); return `${s}?format=${fmt}&name=orig`; }
  if (/i\.pinimg\.com\//i.test(s)) return s.replace(/i\.pinimg\.com\/(\d+x\d*|\d+x|236x|474x|564x|736x)\//i, 'i.pinimg.com/originals/');
  return s;
}
async function baixarBuf(url, referer) {
  const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 90_000, maxContentLength: 80 * 1048576, headers: { 'User-Agent': UA, ...(referer ? { Referer: referer } : {}) } });
  const buf = Buffer.from(r.data);
  if (buf.length < 500 || /text\/html/i.test(r.headers?.['content-type'] || '')) throw new Error('não é imagem');
  return buf;
}
async function baixarMelhor(url, referer) {
  const orig = urlOriginal(url);
  if (orig !== url) { try { return await baixarBuf(orig, referer); } catch { } }
  return baixarBuf(url, referer);
}
async function viaTwitter(url) {
  const id = (url.match(/status(?:es)?\/(\d+)/i) || [])[1];
  if (!id) return null;
  const { data } = await axios.get(`https://api.fxtwitter.com/status/${id}`, { timeout: 30_000, headers: { 'User-Agent': UA } });
  const t = data?.tweet; if (!t) return null;
  const itens = [];
  for (const p of t.media?.photos || []) itens.push({ type: 'image', url: p.url });
  for (const v of t.media?.videos || []) itens.push({ type: 'video', url: v.url });
  return itens.length ? { titulo: String(t.text || '').slice(0, 120), autor: t.author?.name || '', itens } : null;
}
async function viaTiktok(url) {
  const { data } = await axios.get('https://www.tikwm.com/api/', { params: { url, hd: 1 }, timeout: 40_000, headers: { 'User-Agent': UA } });
  const d = data?.data; if (!d) return null;
  const imgs = Array.isArray(d.images) ? d.images : [];
  if (!imgs.length) return null;
  return { titulo: d.title || '', autor: d.author?.nickname || '', itens: imgs.map(u => ({ type: 'image', url: u })) };
}
async function viaPagina(url) {
  const { data: html } = await axios.get(url, { timeout: 40_000, headers: { 'User-Agent': UA, 'Accept-Language': 'pt-BR,pt;q=0.9' } });
  const s = String(html);
  const meta = (p) => (s.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]+content=["']([^"']+)`, 'i')) || s.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${p}["']`, 'i')) || [])[1];
  const lista = new Set();
  const og = meta('og:image') || meta('twitter:image');
  if (og) lista.add(og.replace(/&amp;/g, '&'));
  if (/pinterest|pin\.it/i.test(url)) for (const m of s.matchAll(/https:\/\/i\.pinimg\.com\/originals\/[\w/]+\.(?:jpg|png|webp|gif)/gi)) lista.add(m[0]);
  if (!lista.size) return null;
  return { titulo: (meta('og:title') || '').slice(0, 120), itens: [...lista].slice(0, MAX_FOTOS).map(u => ({ type: 'image', url: u })) };
}

/**
 * @returns {Promise<{ok:true, titulo, autor, itens:[{type:'image'|'video', buffer, ext}]}|{ok:false, msg}>}
 */
export async function baixarFotos(url, { max = MAX_FOTOS, plataforma = '' } = {}) {
  const p = plataforma || (/(x|twitter|fxtwitter|vxtwitter)\.com|t\.co\//i.test(url) ? 'twitter' : /tiktok/i.test(url) ? 'tiktok' : /pinterest|pin\.it/i.test(url) ? 'pinterest' : '');
  let res = null;
  const tentativas = [];
  if (p === 'twitter') tentativas.push(() => viaTwitter(url));
  if (p === 'tiktok') tentativas.push(() => viaTiktok(url));
  tentativas.push(async () => { const it = await viaGalleryDl(url, max); return it.length ? { titulo: '', itens: it } : null; });
  tentativas.push(() => viaPagina(url));
  for (const f of tentativas) { try { res = await f(); } catch { res = null; } if (res?.itens?.length) break; }
  if (!res?.itens?.length) return { ok: false, msg: 'não achei fotos nesse link (pode ser privado ou só ter vídeo).' };
  const itens = [];
  for (const it of res.itens.slice(0, max)) {
    if (it.buffer) { itens.push(it); continue; }
    try { const buf = await baixarMelhor(it.url, url); itens.push({ type: it.type, buffer: buf, ext: it.type === 'video' ? 'mp4' : ((it.url.match(/\.(jpe?g|png|webp|gif)/i) || [])[1] || 'jpg').toLowerCase() }); } catch { }
  }
  const fotos = itens.filter(i => i.type === 'image');
  if (!fotos.length) return { ok: false, msg: 'esse post não tem fotos (só vídeo). Use a opção VÍDEO.' };
  return { ok: true, titulo: res.titulo || '', autor: res.autor || '', itens: fotos };
}
