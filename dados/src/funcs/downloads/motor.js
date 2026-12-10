/**
 * ★彡 ASTA MD 彡★ — MOTOR DE DOWNLOAD (yt-dlp)
 *
 * O yt-dlp é o programa que baixa de mais de 1.800 sites (YouTube, TikTok, Instagram,
 * Twitter/X, Facebook, Kwai, Pinterest, Reddit, SoundCloud, Twitch, Vimeo...).
 * O bot baixa o yt-dlp sozinho na primeira vez (pasta dados/bin) e atualiza 1x por semana,
 * então quando um site muda, basta o yt-dlp atualizar que volta a funcionar.
 *
 * Se o yt-dlp não der conta (ex.: post só com fotos), o !baixar ainda tenta os outros jeitos.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import axios from 'axios';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const BIN_DIR = path.resolve(AQUI, '..', '..', '..', 'bin'); // dados/bin
const COOKIES = path.resolve(AQUI, '..', '..', '..', 'database', 'cookies.txt');
const TMP_BASE = path.join(os.tmpdir(), 'asta-down');
const MAX_MB = 95;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const E = global.__astaYtdlp || (global.__astaYtdlp = { bin: null, buscando: null, temJs: null, versao: '', ultimoErro: '' });

function nomeArquivo() {
  if (process.platform === 'win32') return 'yt-dlp.exe';
  if (process.platform === 'darwin') return 'yt-dlp_macos';
  if (process.platform === 'linux') return process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : 'yt-dlp_linux';
  return null; // android (Termux) etc: precisa instalar pelo pip
}
const funciona = (bin) => { try { const r = spawnSync(bin, ['--version'], { encoding: 'utf-8', timeout: 30_000, windowsHide: true }); if (r.status === 0) { E.versao = String(r.stdout).trim(); return true; } } catch { } return false; };

async function baixarBinario(destino, nome) {
  const url = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${nome}`;
  console.log(`⬇️  Baixando o yt-dlp (motor de downloads) de ${url} ...`);
  const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 180_000, maxRedirects: 10, maxContentLength: Infinity, headers: { 'User-Agent': UA } });
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino + '.part', Buffer.from(r.data));
  fs.renameSync(destino + '.part', destino);
  try { fs.chmodSync(destino, 0o755); } catch { }
}

/** Caminho do yt-dlp pronto para usar (baixa se não tiver). null se não der. */
export async function garantirYtdlp() {
  if (E.bin) return E.bin;
  if (E.buscando) return E.buscando;
  E.buscando = (async () => {
    const nome = nomeArquivo();
    const local = nome ? path.join(BIN_DIR, nome) : null;
    if (local && fs.existsSync(local) && funciona(local)) return (E.bin = local);
    for (const b of ['yt-dlp', 'yt-dlp.exe']) if (funciona(b)) return (E.bin = b);
    if (!local) {
      // Termux/Android: instala sozinho pelo pip (confirmando tudo automaticamente)
      try { const D = await import('../../utils/dependencias.js'); if (await D.garantirYtdlpTermux()) for (const b of ['yt-dlp']) if (funciona(b)) return (E.bin = b); } catch { }
      E.ultimoErro = 'não consegui instalar o yt-dlp (no Termux: pip install yt-dlp)'; return null;
    }
    try { await baixarBinario(local, nome); if (funciona(local)) return (E.bin = local); } catch (e) { E.ultimoErro = `não consegui baixar o yt-dlp: ${e.message}`; console.error('⚠️', E.ultimoErro); }
    return null;
  })();
  try { return await E.buscando; } finally { E.buscando = null; }
}

/** Atualiza o yt-dlp 1x por semana (os sites mudam o tempo todo). */
export async function atualizarYtdlp(forcar = false) {
  const bin = await garantirYtdlp();
  if (!bin) return false;
  if (!path.isAbsolute(bin)) { // instalado pelo pip/sistema: atualiza pelo pip
    const marcaP = path.join(BIN_DIR, '.ultima-atualizacao-pip');
    let ultP = 0; try { ultP = Number(fs.readFileSync(marcaP, 'utf-8')) || 0; } catch { }
    if (!forcar && Date.now() - ultP < 7 * 86400_000) return false;
    try { fs.mkdirSync(BIN_DIR, { recursive: true }); fs.writeFileSync(marcaP, String(Date.now())); } catch { }
    try { const D = await import('../../utils/dependencias.js'); await D.rodarConfirmando(spawnSync('python', ['--version']).status === 0 ? 'python' : 'python3', ['-m', 'pip', 'install', '-U', 'yt-dlp'], { ms: 5 * 60_000 }); } catch { }
    E.temJs = null; funciona(bin);
    return true;
  }
  const marca = path.join(BIN_DIR, '.ultima-atualizacao');
  let ult = 0; try { ult = Number(fs.readFileSync(marca, 'utf-8')) || 0; } catch { }
  if (!forcar && Date.now() - ult < 7 * 86400_000) return false;
  try { fs.writeFileSync(marca, String(Date.now())); } catch { }
  await new Promise((res) => { const p = spawn(bin, ['-U'], { windowsHide: true }); p.on('close', res); p.on('error', res); setTimeout(() => { try { p.kill(); } catch { } res(); }, 120_000); });
  E.temJs = null; funciona(bin);
  return true;
}
if (!global.__astaYtdlpTimer) {
  global.__astaYtdlpTimer = setInterval(() => atualizarYtdlp().catch(() => { }), 12 * 3600_000);
  global.__astaYtdlpTimer.unref?.();
  setTimeout(() => garantirYtdlp().then(() => atualizarYtdlp()).catch(() => { }), 20_000).unref?.();
}

function rodar(bin, args, ms = 6 * 60_000) {
  return new Promise((resolve) => {
    let out = '', err = '';
    const p = spawn(bin, args, { windowsHide: true });
    const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch { } err += '\n[tempo esgotado]'; }, ms);
    p.stdout.on('data', (c) => (out += c));
    p.stderr.on('data', (c) => (err += c));
    p.on('error', (e) => { clearTimeout(t); resolve({ code: -1, out, err: err + e.message }); });
    p.on('close', (code) => { clearTimeout(t); resolve({ code, out, err }); });
  });
}

// o YouTube agora exige um "motor de JavaScript": o Node que roda o bot serve
function temJsRuntimes(bin) {
  if (E.temJs !== null) return E.temJs;
  try { E.temJs = /--js-runtimes/.test(spawnSync(bin, ['--help'], { encoding: 'utf-8', timeout: 30_000, windowsHide: true }).stdout || ''); } catch { E.temJs = false; }
  return E.temJs;
}

function codecVideo(arquivo) {
  try { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', arquivo], { encoding: 'utf-8', timeout: 30_000, windowsHide: true }); return (String(r.stderr).match(/Video:\s*([a-z0-9]+)/i) || [])[1] || ''; } catch { return ''; }
}
function paraMp4Compativel(arquivo) {
  // WhatsApp só toca vídeo H.264 + AAC
  const saida = arquivo.replace(/\.[^.]+$/, '') + '_wa.mp4';
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', arquivo, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', global.__astaEconomia ? '26' : '20', '-pix_fmt', 'yuv420p', '-vf', global.__astaEconomia ? "scale='min(854,iw)':-2" : "scale='min(1920,iw)':-2", '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida], { timeout: 10 * 60_000, windowsHide: true });
  return r.status === 0 && fs.existsSync(saida) ? saida : arquivo;
}

/** Traduz o erro do yt-dlp para português. */
export function explicarErro(txt = '') {
  const t = String(txt);
  if (/tempo esgotado/i.test(t)) return 'demorou demais (o vídeo pode ser muito grande).';
  if (/File is larger than max-filesize|max-filesize/i.test(t)) return `o arquivo passa de ${MAX_MB} MB, o limite do WhatsApp.`;
  if (/Sign in to confirm you|age-restricted|age restricted|inappropriate|confirm your age/i.test(t)) return 'o site pediu login (vídeo +18 ou bloqueado). Coloque um cookies.txt em dados/database para liberar.';
  if (/login required|rate-limit|requested content is not available|empty media response|private/i.test(t)) return 'o conteúdo é privado ou o site pediu login. Para Instagram/Facebook privados, coloque um cookies.txt em dados/database.';
  if (/Unsupported URL/i.test(t)) return 'esse site não é suportado.';
  if (/No video formats found|There is no video in this/i.test(t)) return 'esse post não tem vídeo (pode ser só foto).';
  if (/Video unavailable|has been removed|not available|404/i.test(t)) return 'o vídeo não existe mais ou está indisponível.';
  if (/ENOTFOUND|getaddrinfo|Unable to download (webpage|API page)|Unable to connect|Tunnel connection|timed out|Connection refused/i.test(t)) return 'não consegui acessar o site (internet ou site fora do ar).';
  return (t.split('\n').reverse().find(l => /ERROR/.test(l)) || 'erro desconhecido').replace(/^.*ERROR:\s*/, '').slice(0, 160);
}

/**
 * Baixa com o yt-dlp.
 * @param {string} alvo  link, ou "ytsearch1:nome da música" / "scsearch1:..."
 * @param {{audio?: boolean, maxItens?: number}} opts
 * @returns {Promise<{ok:true, titulo, autor, duracao, thumb, link, itens:[{type, buffer, ext, nome}]}|{ok:false, msg}>}
 */
export async function baixarYtdlp(alvo, { audio = false, maxItens = 10, _res, playlist = false } = {}) {
  const resMax = _res || (global.__astaEconomia ? 480 : 1080);
  const bin = await garantirYtdlp();
  if (!bin) return { ok: false, msg: `motor de download indisponível (${E.ultimoErro || 'yt-dlp não encontrado'})`, semMotor: true };
  fs.mkdirSync(TMP_BASE, { recursive: true });
  const dir = fs.mkdtempSync(path.join(TMP_BASE, 'd-'));
  const args = [
    '--no-warnings', '--no-progress', '--no-mtime', '--restrict-filenames', '--no-cache-dir',
    '--socket-timeout', '30', '--retries', '3', '--fragment-retries', '3',
    '--max-filesize', `${MAX_MB}M`, '--playlist-items', `1:${maxItens}`, '--user-agent', UA,
    '-o', path.join(dir, '%(autonumber)s_%(id).30s.%(ext)s'),
    '--no-simulate',
    '-O', 'before_dl:ASTAINFO%(.{title,uploader,duration,thumbnail,webpage_url})j',
    '-O', 'after_move:ASTAFILE%(filepath)s'
  ];
  if (!playlist && (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(alvo) || /^ytsearch/i.test(alvo))) args.push('--no-playlist');
  if (temJsRuntimes(bin)) args.push('--js-runtimes', `node:${process.execPath}`);
  if (fs.existsSync(COOKIES)) args.push('--cookies', COOKIES);
  if (audio) args.push('-f', 'ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', global.__astaEconomia ? '128K' : '320K');
  else args.push('-f', 'bv*+ba/b', '-S', `res:${resMax},vcodec:h264,acodec:aac,ext:mp4:m4a`, '--merge-output-format', 'mp4');
  args.push('--', alvo);

  try {
    const r = await rodar(bin, args);
    const linhas = r.out.split(/\r?\n/);
    let info = {};
    for (const l of linhas) if (l.startsWith('ASTAINFO')) { try { info = JSON.parse(l.slice(8)); } catch { } break; }
    const arquivos = linhas.filter(l => l.startsWith('ASTAFILE')).map(l => l.slice(8).trim()).filter(f => f && fs.existsSync(f));
    if (!arquivos.length) {
      E.ultimoErro = r.err.slice(-400);
      if (/No video formats found|There is no video in this|No video could be found/i.test(r.err)) return { ok: false, msg: explicarErro(r.err), soFoto: true };
      // melhor qualidade passou do limite do WhatsApp: tenta a próxima abaixo
      if (!audio && /max-filesize|larger than max/i.test(r.out + r.err) && resMax > 480) return baixarYtdlp(alvo, { audio, maxItens, playlist, _res: resMax >= 1080 ? 720 : 480 });
      return { ok: false, msg: explicarErro(r.err) };
    }
    const itens = [];
    for (let f of arquivos.slice(0, maxItens)) {
      let ext = path.extname(f).slice(1).toLowerCase();
      let type = audio || /^(mp3|m4a|opus|ogg|wav|aac|flac)$/.test(ext) ? 'audio' : /^(jpe?g|png|webp|gif)$/.test(ext) ? 'image' : 'video';
      if (type === 'video') {
        const cv = codecVideo(f);
        if (cv && !/^h264$/i.test(cv)) { f = paraMp4Compativel(f); ext = 'mp4'; }
        else if (ext !== 'mp4') { f = paraMp4Compativel(f); ext = 'mp4'; }
      }
      const st = fs.statSync(f);
      if (st.size > MAX_MB * 1048576) continue;
      itens.push({ type, buffer: fs.readFileSync(f), ext, nome: `${String(info.title || 'arquivo').replace(/[^\p{L}\p{N}\-. ]+/gu, '').trim().slice(0, 50) || 'arquivo'}.${ext}` });
    }
    if (!itens.length) return { ok: false, msg: `o arquivo passa de ${MAX_MB} MB, o limite do WhatsApp.` };
    return { ok: true, titulo: info.title || '', autor: info.uploader || '', duracao: Number(info.duration) || 0, thumb: info.thumbnail || '', link: info.webpage_url || alvo, itens };
  } finally {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { }
  }
}

/** Spotify não deixa baixar: pega o nome da música/artista e procura no YouTube. */
export async function nomeDoSpotify(link) {
  try {
    const { data: html } = await axios.get(link, { timeout: 20_000, headers: { 'User-Agent': UA } });
    const meta = (p) => (String(html).match(new RegExp(`<meta[^>]+property="${p}"[^>]+content="([^"]*)"`, 'i')) || [])[1] || '';
    const titulo = meta('og:title'), desc = meta('og:description'); // "Artista · Música · Ano"
    const artista = desc.split(' · ')[0] || '';
    const nome = `${artista} ${titulo}`.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").trim();
    return nome || null;
  } catch { return null; }
}

export function estadoMotor() { return { pronto: !!E.bin, versao: E.versao, ultimoErro: E.ultimoErro }; }

export const fmtDuracao = (s) => { s = Math.round(s || 0); if (!s) return ''; const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(x).padStart(2, '0')}`; };

/** Procura no YouTube sem baixar (para o !play mostrar o resultado com botões). */
export async function buscarYoutube(termo) {
  const bin = await garantirYtdlp();
  if (!bin) return { ok: false, msg: 'motor de download indisponível', semMotor: true };
  const args = ['--no-warnings', '--flat-playlist', '--socket-timeout', '30', '-O', '%(.{id,title,duration,channel,uploader,view_count,url})j'];
  if (temJsRuntimes(bin)) args.push('--js-runtimes', `node:${process.execPath}`);
  args.push('--', `ytsearch1:${termo}`);
  const r = await rodar(bin, args, 90_000);
  const l = r.out.split(/\r?\n/).find(x => x.trim().startsWith('{'));
  if (!l) return { ok: false, msg: explicarErro(r.err) };
  try {
    const j = JSON.parse(l);
    const url = j.url && /^https?:/.test(j.url) ? j.url : `https://www.youtube.com/watch?v=${j.id}`;
    return { ok: true, id: j.id, titulo: j.title || '', duracao: Number(j.duration) || 0, canal: j.channel || j.uploader || '', views: j.view_count, url, thumb: `https://i.ytimg.com/vi/${j.id}/hqdefault.jpg` };
  } catch { return { ok: false, msg: 'resposta inválida da busca' }; }
}
