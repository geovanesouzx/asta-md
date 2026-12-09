/**
 * ★彡 ASTA MD 彡★ — !hd e !fullhd (melhorar a qualidade de fotos)
 *
 * 1) IA Real-ESRGAN (realesrgan-ncnn-vulkan): aumenta 4x reconstruindo os detalhes.
 *    O bot baixa sozinho na primeira vez (pasta dados/bin/realesrgan). Usa a placa de vídeo
 *    (Vulkan) — funciona na maioria dos PCs com Windows. Se o PC não tiver suporte,
 *    o bot usa o modo 2.
 * 2) Melhoria local (sharp): aumenta com Lanczos, tira granulado, realça bordas e contraste.
 *
 * HD = lado maior 1280 px · FULL HD = lado maior 1920 px (se a foto já for maior, mantém o
 * tamanho e só melhora).
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import axios from 'axios';
import sharp from 'sharp';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(AQUI, '..', '..', '..', 'bin', 'realesrgan');
const R = global.__astaEsrgan || (global.__astaEsrgan = { exe: null, buscando: null, falhou: 0, erro: '' });
const PACOTE = { win32: 'windows', linux: 'ubuntu', darwin: 'macos' }[process.platform];

/* unzip mínimo (sem biblioteca) */
function extrairZip(buf, destino) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('zip inválido');
  const total = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const metodo = buf.readUInt16LE(p + 10), comp = buf.readUInt32LE(p + 20);
    const lNome = buf.readUInt16LE(p + 28), lExtra = buf.readUInt16LE(p + 30), lCom = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const nome = buf.slice(p + 46, p + 46 + lNome).toString('utf-8');
    p += 46 + lNome + lExtra + lCom;
    const alvo = path.join(destino, nome);
    if (!alvo.startsWith(path.resolve(destino))) continue;
    if (nome.endsWith('/')) { fs.mkdirSync(alvo, { recursive: true }); continue; }
    const ini = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const dados = buf.slice(ini, ini + comp);
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    fs.writeFileSync(alvo, metodo === 8 ? zlib.inflateRawSync(dados) : dados);
  }
}
const acharExe = (d) => {
  if (!fs.existsSync(d)) return null;
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const c = path.join(d, f.name);
    if (f.isDirectory()) { const r = acharExe(c); if (r) return r; }
    else if (/^realesrgan-ncnn-vulkan(\.exe)?$/i.test(f.name)) return c;
  }
  return null;
};
export async function garantirEsrgan() {
  if (R.exe) return R.exe;
  if (!PACOTE || process.arch !== 'x64' && process.platform !== 'darwin') return null;
  if (R.buscando) return R.buscando;
  R.buscando = (async () => {
    let exe = acharExe(DIR);
    if (!exe) {
      try {
        console.log('⬇️  Baixando a IA de melhorar fotos (Real-ESRGAN, ~45 MB)...');
        const url = `https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-${PACOTE}.zip`;
        const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 300_000, maxRedirects: 10, maxContentLength: Infinity });
        fs.mkdirSync(DIR, { recursive: true });
        extrairZip(Buffer.from(r.data), DIR);
        for (const f of fs.readdirSync(DIR)) if (/\.(mp4|jpe?g|png)$/i.test(f)) try { fs.rmSync(path.join(DIR, f), { force: true }); } catch { }
        exe = acharExe(DIR);
        if (exe) try { fs.chmodSync(exe, 0o755); } catch { }
      } catch (e) { R.erro = e.message; console.log('⚠️ Real-ESRGAN:', e.message); }
    }
    return (R.exe = exe || null);
  })();
  try { return await R.buscando; } finally { R.buscando = null; }
}

function rodar(exe, args, ms) {
  return new Promise((resolve) => {
    let err = '';
    const p = spawn(exe, args, { windowsHide: true, cwd: path.dirname(exe) });
    const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } err += ' [tempo esgotado]'; }, ms);
    p.stderr.on('data', (c) => (err += c));
    p.on('error', (e) => { clearTimeout(t); resolve({ code: -1, err: err + e.message }); });
    p.on('close', (code) => { clearTimeout(t); resolve({ code, err }); });
  });
}

async function viaIA(png, { anime = false } = {}) {
  if (R.falhou >= 3) return null; // PC sem Vulkan: não fica tentando
  const exe = await garantirEsrgan();
  if (!exe) return null;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asta-hd-'));
  try {
    const ent = path.join(tmp, 'in.png'), sai = path.join(tmp, 'out.png');
    fs.writeFileSync(ent, png);
    const r = await rodar(exe, ['-i', ent, '-o', sai, '-n', anime ? 'realesrgan-x4plus-anime' : 'realesrgan-x4plus', '-s', '4', '-f', 'png'], 4 * 60_000);
    if (r.code === 0 && fs.existsSync(sai) && fs.statSync(sai).size > 1000) { R.falhou = 0; return fs.readFileSync(sai); }
    R.falhou++; R.erro = r.err.slice(-200);
    console.log('[HD] IA não rodou neste PC, usando a melhoria local:', R.erro.trim().split('\n').pop());
    return null;
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } }
}

/**
 * @param {Buffer} buffer imagem
 * @param {{alvo?: number, anime?: boolean}} o  alvo = lado maior (1280 HD, 1920 Full HD)
 * @returns {Promise<{buffer: Buffer, largura, altura, antes: {w,h}, ia: boolean}>}
 */
export async function melhorarFoto(buffer, { alvo = 1920, anime = false } = {}) {
  const base = sharp(buffer, { failOn: 'none' }).rotate();
  const meta = await base.metadata();
  const w0 = meta.width || 0, h0 = meta.height || 0, lado0 = Math.max(w0, h0);
  const final = Math.min(Math.max(alvo, lado0), 4096);
  // entrada da IA: no máximo 1024 px (a IA aumenta 4x)
  const entradaIA = await sharp(buffer, { failOn: 'none' }).rotate().flatten({ background: '#ffffff' })
    .resize({ width: w0 >= h0 ? Math.min(w0, 1024) : undefined, height: h0 > w0 ? Math.min(h0, 1024) : undefined, withoutEnlargement: true }).png().toBuffer();
  let img = lado0 < final || lado0 <= 1024 ? await viaIA(entradaIA, { anime }) : null;
  const ia = !!img;
  let pipe = sharp(img || buffer, { failOn: 'none' });
  if (!ia) pipe = pipe.rotate().flatten({ background: '#ffffff' }).median(lado0 < 700 ? 3 : 1);
  pipe = pipe.resize({ width: w0 >= h0 ? final : undefined, height: h0 > w0 ? final : undefined, kernel: 'lanczos3', fit: 'inside' });
  if (!ia) pipe = pipe.sharpen({ sigma: final >= 1920 ? 1.4 : 1.1, m1: 0.6, m2: 3.2 }).modulate({ saturation: 1.05 });
  else pipe = pipe.sharpen({ sigma: 0.6, m1: 0.3, m2: 1.5 });
  const out = await pipe.jpeg({ quality: 96, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  const m2 = await sharp(out).metadata();
  return { buffer: out, largura: m2.width, altura: m2.height, antes: { w: w0, h: h0 }, ia };
}
