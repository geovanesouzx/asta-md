/**
 * ★彡 ASTA MD 彡★ — INSTALADOR AUTOMÁTICO DE DEPENDÊNCIAS
 *
 * Ao ligar, o bot confere os programas que alguns comandos precisam e instala sozinho
 * o que estiver faltando, confirmando tudo automaticamente (responde "y"/"sim"):
 *   • FFmpeg  → figurinhas animadas, áudios, efeitos, downloads
 *   • yt-dlp  → motor de download (!baixar, !play, !tiktok...)
 *
 *   Termux  : pkg/apt install -y ... e pip install yt-dlp
 *   Linux   : apt-get / dnf / pacman (se o bot tiver permissão de root)
 *   Windows : winget (aceita os termos sozinho) ou baixa o FFmpeg do GitHub para dados/bin
 *   macOS   : brew install ...
 *
 * !dependencias mostra o que está instalado; !dependencias instalar tenta de novo.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import axios from 'axios';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const BIN_DIR = path.resolve(AQUI, '..', '..', 'bin'); // dados/bin
const ehTermux = process.platform === 'android' || /com\.termux/.test(process.env.PREFIX || '') || fs.existsSync('/data/data/com.termux');
const ehWin = process.platform === 'win32';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// programas baixados pelo bot ficam em dados/bin: coloca no PATH deste processo
(function () {
  try {
    fs.mkdirSync(BIN_DIR, { recursive: true });
    const extras = [BIN_DIR];
    try { for (const n of fs.readdirSync(BIN_DIR)) { const b = path.join(BIN_DIR, n, 'bin'); if (fs.existsSync(b)) extras.push(b); } } catch { }
    const atual = (process.env.PATH || process.env.Path || '').split(path.delimiter);
    const novo = [...extras.filter(e => !atual.includes(e)), ...atual].join(path.delimiter);
    process.env.PATH = novo; if (ehWin) process.env.Path = novo;
  } catch { }
})();

const S = global.__astaDeps || (global.__astaDeps = { rodando: null, ultimo: null, log: [] });
const anotar = (t) => { S.log.push(`${new Date().toLocaleTimeString('pt-BR')} ${t}`); if (S.log.length > 40) S.log.shift(); console.log(`🧩 ${t}`); };

export function tem(cmd, args = ['-version']) {
  try { const r = spawnSync(cmd, args, { encoding: 'utf-8', timeout: 30_000, windowsHide: true, shell: false }); return r.status === 0; } catch { return false; }
}

/**
 * Roda um comando de instalação respondendo "y" sozinho a qualquer pergunta.
 * Devolve { ok, saida }.
 */
export function rodarConfirmando(cmd, args, { ms = 20 * 60_000, shell = false } = {}) {
  return new Promise((resolve) => {
    let saida = '';
    const env = { ...process.env, DEBIAN_FRONTEND: 'noninteractive', APT_LISTCHANGES_FRONTEND: 'none', NEEDRESTART_MODE: 'a', PIP_NO_INPUT: '1', PIP_DISABLE_PIP_VERSION_CHECK: '1', HOMEBREW_NO_AUTO_UPDATE: '1' };
    let p;
    try { p = spawn(cmd, args, { env, shell, windowsHide: true }); } catch (e) { return resolve({ ok: false, saida: e.message }); }
    const responder = () => { try { p.stdin.write('y\n'); } catch { } };
    const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } saida += '\n[tempo esgotado]'; }, ms);
    const pergunta = /\[(y\/n|Y\/n|y\/N|S\/n|s\/N)\]|\(y\/n\)|\?\s*$|Do you want to continue|Deseja continuar|Proceed|\*\*\* .* \(Y\/I\/N\/O\/D\/Z\)/i;
    const ler = (c) => { const s = String(c); saida += s; if (pergunta.test(s)) responder(); };
    p.stdout?.on('data', ler); p.stderr?.on('data', ler);
    p.stdin?.on('error', () => { });
    const insistir = setInterval(responder, 5000); // alguns instaladores perguntam sem quebrar linha
    p.on('error', (e) => { clearTimeout(t); clearInterval(insistir); resolve({ ok: false, saida: saida + e.message }); });
    p.on('close', (code) => { clearTimeout(t); clearInterval(insistir); resolve({ ok: code === 0, saida }); });
  });
}

const souRoot = () => { try { return typeof process.getuid === 'function' && process.getuid() === 0; } catch { return false; } };

async function instalarPacotesSistema(pacotes) {
  if (ehTermux) {
    await rodarConfirmando('pkg', ['update', '-y']);
    let r = await rodarConfirmando('pkg', ['install', '-y', ...pacotes]);
    if (!r.ok) r = await rodarConfirmando('apt-get', ['install', '-y', '-o', 'Dpkg::Options::=--force-confnew', ...pacotes]);
    return r.ok;
  }
  if (process.platform === 'darwin') { if (!tem('brew', ['--version'])) return false; return (await rodarConfirmando('brew', ['install', ...pacotes])).ok; }
  if (process.platform === 'linux') {
    const pre = souRoot() ? [] : (tem('sudo', ['-n', 'true']) ? ['sudo', '-n'] : null);
    if (!pre) { anotar(`sem permissão de root para instalar ${pacotes.join(', ')} (rode: sudo apt install -y ${pacotes.join(' ')})`); return false; }
    const run = (c, a) => pre.length ? rodarConfirmando(pre[0], [...pre.slice(1), c, ...a]) : rodarConfirmando(c, a);
    if (tem('apt-get', ['--version'])) { await run('apt-get', ['update', '-y']); return (await run('apt-get', ['install', '-y', '-o', 'Dpkg::Options::=--force-confnew', ...pacotes])).ok; }
    if (tem('dnf', ['--version'])) return (await run('dnf', ['install', '-y', ...pacotes])).ok;
    if (tem('pacman', ['--version'])) return (await run('pacman', ['-S', '--noconfirm', ...pacotes])).ok;
    if (tem('apk', ['--version'])) return (await run('apk', ['add', '--no-cache', ...pacotes])).ok;
  }
  return false;
}

/* ---------------- FFmpeg ---------------- */
async function ffmpegWindows() {
  // 1) winget (aceita os termos sozinho)
  if (tem('winget', ['--version'])) {
    anotar('instalando o FFmpeg pelo winget...');
    const r = await rodarConfirmando('winget', ['install', '--id', 'Gyan.FFmpeg', '-e', '--silent', '--accept-source-agreements', '--accept-package-agreements', '--disable-interactivity']);
    if (r.ok || /already installed|já está instalado/i.test(r.saida)) {
      // o winget põe no PATH só para janelas novas: procura o ffmpeg.exe e usa daqui mesmo
      const base = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Packages');
      try {
        for (const d of fs.readdirSync(base).filter(n => /Gyan\.FFmpeg/i.test(n))) {
          for (const sub of fs.readdirSync(path.join(base, d))) {
            const b = path.join(base, d, sub, 'bin');
            if (fs.existsSync(path.join(b, 'ffmpeg.exe'))) { process.env.PATH = b + path.delimiter + process.env.PATH; process.env.Path = process.env.PATH; }
          }
        }
      } catch { }
      if (tem('ffmpeg')) return true;
    }
  }
  // 2) baixa a versão pronta do GitHub e extrai em dados/bin
  anotar('baixando o FFmpeg do GitHub (~130 MB, só na primeira vez)...');
  const url = 'https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip';
  const zip = path.join(os.tmpdir(), 'asta-ffmpeg.zip');
  const r = await axios.get(url, { responseType: 'stream', timeout: 30 * 60_000, maxRedirects: 10, headers: { 'User-Agent': UA } });
  await new Promise((ok, erro) => { const w = fs.createWriteStream(zip); r.data.pipe(w); w.on('finish', ok); w.on('error', erro); r.data.on('error', erro); });
  const destino = path.join(BIN_DIR, 'ffmpeg');
  fs.rmSync(destino, { recursive: true, force: true }); fs.mkdirSync(destino, { recursive: true });
  let x = await rodarConfirmando('tar', ['-xf', zip, '-C', destino]);
  if (!x.ok) x = await rodarConfirmando('powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zip}' -DestinationPath '${destino}' -Force`]);
  try { fs.unlinkSync(zip); } catch { }
  for (const d of fs.readdirSync(destino)) {
    const b = path.join(destino, d, 'bin');
    if (fs.existsSync(path.join(b, 'ffmpeg.exe'))) for (const f of fs.readdirSync(b)) fs.copyFileSync(path.join(b, f), path.join(BIN_DIR, f));
  }
  fs.rmSync(destino, { recursive: true, force: true });
  return tem('ffmpeg');
}

export async function garantirFfmpeg() {
  if (tem('ffmpeg')) return true;
  anotar('FFmpeg não encontrado, instalando sozinho...');
  try {
    const ok = ehWin ? await ffmpegWindows() : await instalarPacotesSistema(['ffmpeg']);
    anotar(ok && tem('ffmpeg') ? '✅ FFmpeg instalado' : '❌ não consegui instalar o FFmpeg');
    return tem('ffmpeg');
  } catch (e) { anotar(`❌ FFmpeg: ${e.message}`); return false; }
}

/* ---------------- yt-dlp no Termux (o resto o motor.js baixa sozinho) ---------------- */
export async function garantirYtdlpTermux() {
  if (tem('yt-dlp', ['--version'])) return true;
  anotar('yt-dlp não encontrado no Termux, instalando (python + pip)...');
  if (!tem('python', ['--version']) && !tem('python3', ['--version'])) await instalarPacotesSistema(['python']);
  const py = tem('python', ['--version']) ? 'python' : 'python3';
  let r = await rodarConfirmando(py, ['-m', 'pip', 'install', '-U', 'yt-dlp']);
  if (!r.ok) r = await rodarConfirmando('pip', ['install', '-U', 'yt-dlp']);
  if (!tem('yt-dlp', ['--version'])) {
    // último recurso: o pacote do Termux
    await instalarPacotesSistema(['yt-dlp']);
  }
  const ok = tem('yt-dlp', ['--version']);
  anotar(ok ? '✅ yt-dlp instalado' : '❌ não consegui instalar o yt-dlp');
  return ok;
}

/** Confere e instala tudo. Pode chamar várias vezes: só roda uma de cada vez. */
export async function verificarDependencias() {
  if (S.rodando) return S.rodando;
  S.rodando = (async () => {
    const res = { ffmpeg: await garantirFfmpeg(), ytdlp: false };
    if (ehTermux) res.ytdlp = await garantirYtdlpTermux();
    else {
      try { const { garantirYtdlp } = await import('../funcs/downloads/motor.js'); res.ytdlp = !!(await garantirYtdlp()); } catch { }
    }
    S.ultimo = { ...res, em: Date.now() };
    return res;
  })();
  try { return await S.rodando; } finally { S.rodando = null; }
}

export function estadoDependencias() {
  return { ffmpeg: tem('ffmpeg'), ytdlp: !!global.__astaYtdlp?.bin || (() => { try { return fs.readdirSync(BIN_DIR).some(n => /^yt-dlp/.test(n) && !n.endsWith('.part')); } catch { return false; } })() || tem('yt-dlp', ['--version']), sistema: ehTermux ? 'Termux' : ehWin ? 'Windows' : process.platform, log: S.log.slice(-8), ultimo: S.ultimo };
}
export const ehTermuxAgora = ehTermux;
