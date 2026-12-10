/**
 * ★彡 ASTA MD 彡★ — PAINEL WEB (v2)
 * Servidor HTTP com API em JSON + interface (app.html) numa página só.
 * Abre com !painelweb on [porta]. A senha vai no link (?t=...) e depois fica guardada no navegador.
 */
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { salvarConfig, salvarMidia } from '../../utils/configSalvo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '..', '..');            // dados/src
const DB = path.resolve(SRC, '..', 'database');              // dados/database
const MIDIAS = path.resolve(SRC, '..', 'midias');            // dados/midias
const RAIZ = path.resolve(SRC, '..', '..');                  // pasta do bot
const CONFIG_FILE = path.join(SRC, 'config.json');
const GRUPOS_DIR = path.join(DB, 'grupos');
const APP_HTML = path.join(__dirname, 'app.html');

const lerJ = (f, pad) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return pad; } };
const gravarJ = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 2)); fs.renameSync(f + '.tmp', f); };
const lerCfg = () => lerJ(CONFIG_FILE, {});
const sock = () => global.__nazunaSock;
const dataHoje = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const semAnsi = (t) => String(t).replace(/\x1b\[[0-9;]*m/g, '');
const _cl = new Map();
const cacheLeve = (k, ms, fn) => { const c = _cl.get(k); if (c && Date.now() - c.t < ms) return c.v; const v = fn(); _cl.set(k, { v, t: Date.now() }); return v; };
const numDe = (jid) => String(jid || '').split('@')[0].split(':')[0];

/* ============ o que o painel pode mudar ============ */
const OPCOES_BOT = {
  manutencao: { nome: 'Modo manutenção', desc: 'Só o dono consegue usar o bot', icone: '🛠️', padrao: false, grupo: 'Geral' },
  menuBotoes: { nome: 'Menu com botões', desc: 'Menus com botões e listas', icone: '📋', padrao: true, grupo: 'Geral' },
  avisosDono: { nome: 'Avisos de erro', desc: 'Manda os erros no seu privado', icone: '🔔', padrao: true, grupo: 'Geral' },
  cacheFigurinhas: { nome: 'Cache de figurinhas', desc: 'Reaproveita figurinhas já feitas', icone: '⚡', padrao: true, grupo: 'Geral' },
  avisoAtualizacao: { nome: 'Aviso de versão nova', desc: 'Avisa quando sai versão no GitHub', icone: '🆕', padrao: true, grupo: 'Atualização' },
  autoAtualizar: { nome: 'Atualizar sozinho', desc: 'Instala a versão nova sem perguntar', icone: '🚀', padrao: true, grupo: 'Atualização' },
  registroPv: { nome: 'Registro no privado', desc: 'Quem não se registrou só usa !registrar no PV', icone: '🪪', padrao: false, grupo: 'Registro' },
  registroGrupo: { nome: 'Registro de grupos', desc: 'Grupo sem registro fica bloqueado', icone: '🏠', padrao: false, grupo: 'Registro' },
  registroGrupoAnalise: { nome: 'Grupos em análise', desc: 'Você aprova cada grupo registrado', icone: '🕵️', padrao: false, grupo: 'Registro' }
};
const CAMPOS_BOT = {
  nomebot: { nome: 'Nome do bot', max: 60 },
  nomedono: { nome: 'Nome do dono', max: 60 },
  prefixo: { nome: 'Prefixo', max: 3 },
  tmIntervaloSeg: { nome: 'Intervalo da transmissão (segundos)', num: [1, 600] }
};
const OPCOES_GRUPO = {
  bemvindo: { nome: 'Boas-vindas', icone: '👋', cat: 'Boas-vindas' },
  bvBotoes: { nome: 'Botões nas boas-vindas', icone: '👇', cat: 'Boas-vindas' },
  captchaEnabled: { nome: 'Captcha para novatos', icone: '🧩', cat: 'Boas-vindas' },
  autoAcceptRequests: { nome: 'Aceitar pedidos de entrada', icone: '✅', cat: 'Boas-vindas' },
  antilinkgp: { nome: 'Anti link de grupo', icone: '🔗', cat: 'Proteção' },
  antilinkhard: { nome: 'Anti qualquer link', icone: '⛓️', cat: 'Proteção' },
  antilinkcanal: { nome: 'Anti link de canal', icone: '📡', cat: 'Proteção' },
  antiporn: { nome: 'Anti pornografia', icone: '🔞', cat: 'Proteção' },
  antidoc: { nome: 'Anti documento', icone: '📄', cat: 'Proteção' },
  antiloc: { nome: 'Anti localização', icone: '📍', cat: 'Proteção' },
  antistatus: { nome: 'Anti menção de status', icone: '🟢', cat: 'Proteção' },
  antidel: { nome: 'Anti apagar', icone: '🗑️', cat: 'Proteção' },
  soadm: { nome: 'Só admins usam o bot', icone: '👑', cat: 'Proteção' },
  modobrincadeira: { nome: 'Brincadeiras', icone: '🎮', cat: 'Diversão' },
  levelingEnabled: { nome: 'Níveis (XP)', icone: '⭐', cat: 'Diversão' },
  assistente: { nome: 'Assistente IA', icone: '🤖', cat: 'Diversão' },
  autodl: { nome: 'Baixar links sozinho', icone: '📥', cat: 'Automação' },
  autoSticker: { nome: 'Figurinha automática', icone: '🖼️', cat: 'Automação' },
  autotranscrever: { nome: 'Transcrever áudios', icone: '📝', cat: 'Automação' },
  modolite: { nome: 'Modo lite', icone: '🍃', cat: 'Automação' }
};

/* ============ TEMPO REAL: barramento + clientes conectados (SSE) ============ */
const clientes = global.__astaPainelClientes = global.__astaPainelClientes || new Set();
function enviarTodos(tipo, dado) {
  if (!clientes.size) return;
  const pacote = `event: ${tipo}\ndata: ${JSON.stringify(dado)}\n\n`;
  for (const res of clientes) { try { res.write(pacote); } catch { clientes.delete(res); } }
}
// estatística de hoje sem ler o arquivo toda hora
let DIA = null;
function statsDia() {
  const hoje = dataHoje();
  if (!DIA || DIA.dia !== hoje) {
    const l = lerLogComandos(hoje);
    DIA = { dia: hoje, total: l.length, porHora: Array(24).fill(0), top: {}, ultimos: l.slice(-15).reverse(), pessoas: new Set() };
    for (const c of l) { DIA.porHora[c.h]++; if (c.cmd) DIA.top[c.cmd] = (DIA.top[c.cmd] || 0) + 1; DIA.pessoas.add(c.quem); }
  }
  return DIA;
}
global.__astaPainelEmit = (tipo, dado) => {
  try {
    if (tipo === 'cmd') {
      const d = statsDia();
      d.total++; d.porHora[dado.h] = (d.porHora[dado.h] || 0) + 1; if (dado.cmd) d.top[dado.cmd] = (d.top[dado.cmd] || 0) + 1; d.pessoas.add(dado.quem);
      d.ultimos.unshift(dado); if (d.ultimos.length > 15) d.ultimos.pop();
    }
    if (tipo === 'grupo') global.__astaPainelGrupos = null; // a lista de grupos muda: recarrega na próxima vez
    enviarTodos(tipo, dado);
  } catch { }
};

/* ============ console ao vivo + histórico de mensagens ============ */
function instalarColetores() {
  if (global.__astaPainelColetor) return;
  global.__astaPainelColetor = true;
  const buf = global.__astaConsole = [];
  let seq = 0;
  const guardar = (tipo, args) => {
    try {
      const txt = semAnsi(args.map(a => a instanceof Error ? (a.stack || a.message) : typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch { return String(a); } })()).join(' ')).slice(0, 2000);
      if (!txt.trim()) return;
      const ln = { i: ++seq, at: Date.now(), tipo, txt };
      buf.push(ln);
      if (buf.length > 800) buf.splice(0, buf.length - 800);
      if (clientes.size) setImmediate(() => enviarTodos('log', ln));
    } catch { }
  };
  for (const [k, tipo] of [['log', 'info'], ['info', 'info'], ['warn', 'aviso'], ['error', 'erro']]) {
    const orig = console[k].bind(console);
    console[k] = (...a) => { guardar(tipo, a); orig(...a); };
  }
  // amostras a cada 5s: mensagens processadas e CPU (gráfico ao vivo do início)
  const amostras = global.__astaPainelAmostras = [];
  let ultMsgs = null, ultCpu = process.cpuUsage(), ultT = Date.now();
  const amostrar = () => {
    try {
      const tot = global.__astaQueue?.stats?.totalProcessed || 0;
      const agora = Date.now();
      const cpu = process.cpuUsage(ultCpu);
      const pct = ((cpu.user + cpu.system) / 1000) / Math.max(1, agora - ultT) * 100 / Math.max(1, os.cpus().length);
      amostras.push({ at: agora, msgs: ultMsgs === null ? 0 : Math.max(0, tot - ultMsgs), cpu: Math.round(pct * 10) / 10, mem: Math.round(process.memoryUsage().rss / 1048576) });
      if (amostras.length > 180) amostras.shift();
      enviarTodos('amostra', amostras[amostras.length - 1]);
      ultMsgs = tot; ultCpu = process.cpuUsage(); ultT = agora;
    } catch { }
  };
  amostrar();
  setInterval(amostrar, 5_000).unref?.();
}

/* ============ registro de comandos (logs-comandos/AAAA-MM-DD.log) ============ */
function lerLogComandos(dia) {
  const f = path.join(DB, 'logs-comandos', `${dia}.log`);
  let txt = ''; try { txt = fs.readFileSync(f, 'utf-8'); } catch { return []; }
  const pf = lerCfg().prefixo || '!';
  const out = [];
  for (const l of txt.split('\n')) {
    const m = l.match(/^\[(\d{1,2}):(\d{2}):(\d{2})\] (GRUPO (\S+)|PV) \| ([^|]*) \| ([^|]*) \| (.*)$/);
    if (!m) continue;
    const corpo = m[8].trim();
    const cmd = (corpo.startsWith(pf) ? corpo.slice(pf.length) : corpo).trim().split(/\s+/)[0]?.toLowerCase() || '';
    out.push({ h: Number(m[1]), hora: `${m[1].padStart(2, '0')}:${m[2]}`, grupo: m[5] || null, quem: m[6].trim(), nome: m[7].trim(), corpo: corpo.slice(0, 160), cmd });
  }
  return out;
}
const diasAtras = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dataHoje(d); };

/* ============ grupos ============ */
async function listarGrupos(forcar = false) {
  const s = sock();
  if (!s) return {};
  if (forcar || !global.__astaPainelGrupos || Date.now() - global.__astaPainelGrupos.t > 3 * 60_000) {
    global.__astaPainelGrupos = { t: Date.now(), g: await s.groupFetchAllParticipating() };
  }
  return global.__astaPainelGrupos.g || {};
}
const arqGrupo = (gid) => path.join(GRUPOS_DIR, `${gid}.json`);
const gidOk = (gid) => /^\d+(-\d+)?@g\.us$/.test(String(gid || ''));

/* ============ fotos (cache 1h) ============ */
const fotos = new Map();
async function urlFoto(jid) {
  const c = fotos.get(jid);
  if (c && Date.now() - c.t < 3600_000) return c.u;
  let u = null;
  try { u = await sock()?.profilePictureUrl(jid, 'image'); } catch { }
  fotos.set(jid, { u, t: Date.now() });
  return u;
}

/* ============ prévias de modelos ============ */
const previas = new Map();
async function previaModelo(tipo, n) {
  const k = `${tipo}:${n}`;
  if (previas.has(k)) return previas.get(k);
  const cfg = lerCfg();
  const bot = cfg.nomebot || 'ASTA MD';
  let img = null;
  if (tipo === 'bv') {
    const BV = await import('../utils/bvModelos.js');
    if (!BV.MODELOS_BV[n]) return null;
    img = await BV.gerarModeloBV(n, { foto: null, nome: 'Novo Membro', grupo: bot, numero: 128 });
  } else if (tipo === 'reg') {
    if (n >= 31 && n <= 50) img = await (await import('../utils/registroPro.js')).gerarRegistroPro(n - 30, { tipo: 'user', foto: null, nome: 'Novo Membro', numero: '0001', bot });
    else { const BV = await import('../utils/bvModelos.js'); if (!BV.MODELOS_BV[n]) return null; img = await BV.gerarModeloBV(n, { foto: null, nome: 'Novo Membro', grupo: bot, numero: '0001', registro: true }); }
  } else if (tipo === 'regg') {
    const d = { foto: null, nome: 'Meu Grupo', membros: 128, admins: 5, quem: 'Dono', data: new Date().toLocaleDateString('pt-BR'), codigo: 'GRP-ABC12', bot };
    if (n >= 11 && n <= 30) img = await (await import('../utils/registroPro.js')).gerarRegistroPro(n - 10, { ...d, tipo: 'grupo' });
    else { const RG = await import('../utils/registroGrupo.js'); if (!RG.MODELOS_REG_GRUPO[n]) return null; img = await RG.gerarRegistroGrupo(n, d); }
  } else return null;
  img = await sharp(img).resize(560).jpeg({ quality: 80 }).toBuffer();
  previas.set(k, img);
  return img;
}
async function listaModelos() {
  const BV = await import('../utils/bvModelos.js');
  const RP = await import('../utils/registroPro.js');
  const RG = await import('../utils/registroGrupo.js');
  const bv = Object.entries(BV.MODELOS_BV).map(([n, m]) => ({ n: Number(n), nome: m.nome, desc: m.desc || '' }));
  const pro = Object.entries(RP.MODELOS_PRO).map(([n, m]) => ({ n: Number(n), nome: m.nome }));
  const cfg = lerCfg();
  return {
    bv: { atual: Number(cfg.bvModeloPadrao) || 0, itens: bv },
    reg: { atual: Number(cfg.registroModelo) || 0, itens: [...bv.map(x => ({ ...x, cat: 'Clássicos' })), ...pro.map(x => ({ n: x.n + 30, nome: x.nome, cat: 'Profissionais' }))] },
    regg: { atual: Number(cfg.registroGrupoModelo) || 1, itens: [...Object.entries(RG.MODELOS_REG_GRUPO).map(([n, m]) => ({ n: Number(n), nome: m.nome, cat: 'Clássicos' })), ...pro.map(x => ({ n: x.n + 10, nome: x.nome, cat: 'Profissionais' }))] }
  };
}

/* ============ transmissão ============ */
async function transmitir(texto, imagem, gruposEscolhidos) {
  const s = sock();
  if (!s) throw new Error('O bot está desconectado.');
  const excl = (() => { const v = lerJ(path.join(DB, 'tmExcluidos.json'), []); return Array.isArray(v) ? v : []; })();
  let grupos = Object.keys(await listarGrupos(true));
  if (Array.isArray(gruposEscolhidos) && gruposEscolhidos.length) grupos = grupos.filter(g => gruposEscolhidos.includes(g));
  else grupos = grupos.filter(g => !excl.includes(g));
  const st = global.__astaPainelTm = { total: grupos.length, done: 0, falhas: 0, stop: false, inicio: Date.now(), texto: String(texto || '').slice(0, 80), atual: '' };
  (async () => {
    for (const g of grupos) {
      if (st.stop) break;
      st.atual = global.__astaPainelGrupos?.g?.[g]?.subject || g;
      try {
        const so = global.__nazunaSock || s;
        await so.sendMessage(g, imagem ? { image: imagem, caption: texto || undefined } : { text: texto });
        st.done++;
      } catch { st.falhas++; }
      const seg = Math.max(1, Number(lerCfg().tmIntervaloSeg) || 10);
      await new Promise(r => setTimeout(r, seg * 1000));
    }
    st.fim = Date.now();
  })().catch(() => { });
  return grupos.length;
}

/* ============ lista de comandos (case '...' do index.js) ============ */
let _cmds = null;
function listaComandos() {
  if (_cmds) return _cmds;
  const set = new Set();
  try {
    const txt = fs.readFileSync(path.join(SRC, 'index.js'), 'utf-8');
    for (const m of txt.matchAll(/case\s+'([a-z0-9_\-+.]{1,30})'\s*:/g)) set.add(m[1]);
  } catch { }
  return (_cmds = [...set].sort());
}

/* ============ novidades (LEIA-ME) ============ */
function novidades(max = 8) {
  let txt = ''; try { txt = fs.readFileSync(path.join(RAIZ, 'LEIA-ME-ASTA-MD.txt'), 'utf-8'); } catch { return []; }
  const partes = txt.split(/\n(?=v\d+\.\d+\.\d+ — )/).filter(p => /^v\d+\.\d+\.\d+ — /.test(p));
  return partes.slice(-max).reverse().map(p => {
    const [cab, ...resto] = p.split('\n');
    const m = cab.match(/^v(\S+) — (.*)$/);
    return { versao: m?.[1], titulo: m?.[2] || '', texto: resto.filter(l => !/^=+$/.test(l.trim())).join('\n').replace(/\n {2,}(?=\S)/g, ' ').trim() };
  });
}

/* ============ util ============ */
const lerCorpo = (req, max = 20 * 1024 * 1024) => new Promise((resolve, reject) => {
  const ch = []; let tam = 0;
  req.on('data', (d) => { tam += d.length; if (tam > max) { reject(new Error('Arquivo grande demais (máx. 20 MB).')); req.destroy(); } else ch.push(d); });
  req.on('end', () => { try { resolve(ch.length ? JSON.parse(Buffer.concat(ch).toString('utf-8')) : {}); } catch { resolve({}); } });
  req.on('error', reject);
});
const b64 = (s) => { if (!s) return null; const m = String(s).match(/^data:[^;]+;base64,(.*)$/); return Buffer.from(m ? m[1] : s, 'base64'); };
const paraJid = (alvo) => {
  const a = String(alvo || '').trim();
  if (gidOk(a)) return a;
  if (/@(s\.whatsapp\.net|lid)$/.test(a)) return a;
  const d = a.replace(/\D/g, '');
  if (d.length < 10) return null;
  return `${d.length <= 11 ? '55' + d : d}@s.whatsapp.net`;
};

/* ============ servidor ============ */
export async function iniciarPainel(port, token) {
  if (global.__astaPainel) { try { global.__astaPainel.close(); } catch { } global.__astaPainel = null; }
  if (!port || !token) return null;
  instalarColetores();

  const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const ok = (res, obj = {}) => json(res, 200, { ok: true, ...obj });
  const falha = (res, msg, code = 400) => json(res, code, { ok: false, erro: msg });

  const rotas = {
    /* ---------- início ---------- */
    'GET /api/status': async () => {
      const s = sock();
      const st = global.__astaStats || {};
      const qs = global.__astaQueue?.stats || {};
      const cfg = lerCfg();
      const mem = process.memoryUsage();
      const dia = statsDia();
      if (!global.__astaPainelGrupos && !global.__astaPainelCarregandoG) { global.__astaPainelCarregandoG = true; listarGrupos().catch(() => { }).finally(() => { global.__astaPainelCarregandoG = false; }); }
      const g = global.__astaPainelGrupos?.g || {};
      const reg = cacheLeve('reg', 15000, () => lerJ(path.join(DB, 'registros.json'), { users: {} }));
      const tm = global.__tmRunning, ptm = global.__astaPainelTm;
      const botJid = s?.user?.id ? `${numDe(s.user.id)}@s.whatsapp.net` : null;
      return {
        bot: { nome: cfg.nomebot || 'ASTA MD', dono: cfg.nomedono || '', prefixo: cfg.prefixo || '!', numero: s?.user?.id ? numDe(s.user.id) : null, nomeWa: s?.user?.name || null, jid: botJid, conectado: !!(s && s.ws && (s.ws.isOpen ?? s.ws.readyState === 1)) },
        versao: lerJ(path.join(RAIZ, 'package.json'), {}).version || '?',
        uptime: Date.now() - (st.startedAt || Date.now()), conectadoHa: st.connectedAt ? Date.now() - st.connectedAt : 0,
        reconexoes: st.reconnects || 0, ultimaQueda: st.lastDisconnect || null,
        mensagens: qs.totalProcessed || 0, errosFila: qs.totalErrors || 0, fila: global.__astaQueue?.queue?.length ?? 0,
        memoria: Math.round(mem.rss / 1048576), memSistema: { total: Math.round(os.totalmem() / 1048576), livre: Math.round(os.freemem() / 1048576) },
        sistema: { so: `${os.type()} ${os.release()}`, cpu: os.cpus()[0]?.model || '?', nucleos: os.cpus().length, node: process.version, host: os.hostname() },
        comandosHoje: dia.total, porHora: dia.porHora, top: Object.entries(dia.top).sort((a, b) => b[1] - a[1]).slice(0, 8),
        ultimos: dia.ultimos.slice(0, 12), pessoasHoje: dia.pessoas.size,
        grupos: Object.keys(g).length, registrados: Object.keys(reg.users || {}).length,
        bloqueados: cacheLeve('blq', 10000, () => { try { return Object.keys(lerJ(path.join(DB, 'bloqueiosTempo.json'), { itens: {} }).itens || {}).length; } catch { return 0; } }),
        erros: (global.__astaErrors || []).length,
        amostras: (global.__astaPainelAmostras || []).slice(-120), cpu: (global.__astaPainelAmostras || []).at(-1)?.cpu ?? 0, agora: Date.now(),
        transmissao: ptm ? { ...ptm, ativa: !ptm.fim && !ptm.stop } : null,
        tmComando: tm ? { done: tm.done || 0, total: tm.total || 0 } : null,
        manutencao: !!cfg.manutencao, figCache: global.__astaFigCache || { hits: 0, misses: 0 }
      };
    },

    /* ---------- grupos ---------- */
    'GET /api/grupos': async (q) => {
      const g = await listarGrupos(q.get('forcar') === '1');
      const botN = numDe(sock()?.user?.id), botL = numDe(sock()?.user?.lid);
      const ativ = lerJ(path.join(DB, 'grupos-atividade.json'), {});
      return {
        opcoes: OPCOES_GRUPO,
        grupos: Object.entries(g).map(([id, m]) => {
          const gd = lerJ(arqGrupo(id), {});
          const parts = m.participants || [];
          const botP = parts.find(p => [botN, botL].includes(numDe(p.id)) || [botN, botL].includes(numDe(p.phoneNumber || p.lid)));
          const flags = {}; for (const k of Object.keys(OPCOES_GRUPO)) flags[k] = !!gd[k];
          return { id, nome: m.subject || id, membros: parts.length, admins: parts.filter(p => p.admin).length, botAdmin: !!botP?.admin, criado: m.creation ? m.creation * 1000 : null, desc: String(m.desc || '').slice(0, 300), anuncio: !!m.announce, flags, bvModelo: gd.bvModelo === undefined ? null : gd.bvModelo, ultimaAtividade: ativ[id]?.last || null };
        }).sort((a, b) => b.membros - a.membros)
      };
    },
    'POST /api/grupo/opcao': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      const gd = lerJ(arqGrupo(b.gid), {});
      if (b.chave === 'bvModelo') { if (b.valor === null || b.valor === 'padrao') delete gd.bvModelo; else gd.bvModelo = Math.max(0, Math.min(30, Number(b.valor) || 0)); }
      else if (OPCOES_GRUPO[b.chave]) gd[b.chave] = typeof b.valor === 'boolean' ? b.valor : !gd[b.chave];
      else throw new Error('Opção inválida.');
      gravarJ(arqGrupo(b.gid), gd);
      try { global.__astaInvalidarGrupo?.(b.gid); } catch { }
      return { valor: b.chave === 'bvModelo' ? (gd.bvModelo ?? null) : gd[b.chave] };
    },
    'GET /api/grupo/membros': async (q) => {
      const gid = q.get('gid'); if (!gidOk(gid)) throw new Error('Grupo inválido.');
      const m = await sock()?.groupMetadata(gid);
      return { membros: (m?.participants || []).map(p => ({ id: p.id, numero: numDe(p.phoneNumber || p.id), admin: p.admin || null })).sort((a, b) => (b.admin ? 1 : 0) - (a.admin ? 1 : 0)) };
    },
    'POST /api/grupo/convite': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      const code = await sock()?.groupInviteCode(b.gid);
      if (!code) throw new Error('O bot precisa ser admin do grupo.');
      return { link: `https://chat.whatsapp.com/${code}` };
    },
    'POST /api/grupo/sair': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      if (b.despedida) { try { await sock().sendMessage(b.gid, { text: String(b.despedida).slice(0, 1000) }); } catch { } }
      await sock().groupLeave(b.gid);
      if (global.__astaPainelGrupos?.g) delete global.__astaPainelGrupos.g[b.gid];
      return {};
    },
    'POST /api/grupo/fechar': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      await sock().groupSettingUpdate(b.gid, b.fechar ? 'announcement' : 'not_announcement');
      if (global.__astaPainelGrupos?.g?.[b.gid]) global.__astaPainelGrupos.g[b.gid].announce = !!b.fechar;
      return {};
    },

    /* ---------- enviar / transmissão ---------- */
    'POST /api/enviar': async (_q, b) => {
      const jid = paraJid(b.para);
      if (!jid) throw new Error('Número ou grupo inválido.');
      const img = b64(b.imagem);
      if (!img && !String(b.texto || '').trim()) throw new Error('Escreva uma mensagem ou escolha uma imagem.');
      if (!sock()) throw new Error('O bot está desconectado.');
      await sock().sendMessage(jid, img ? { image: img, caption: b.texto || undefined } : { text: String(b.texto).slice(0, 6000) });
      return { para: jid };
    },
    'POST /api/transmissao': async (_q, b) => {
      const texto = String(b.texto || '').trim().slice(0, 6000);
      const img = b64(b.imagem);
      if (!texto && !img) throw new Error('Escreva o texto ou escolha uma imagem.');
      const p = global.__astaPainelTm;
      if (p && !p.fim && !p.stop) throw new Error('Já tem uma transmissão em andamento.');
      const n = await transmitir(texto, img, b.grupos);
      return { total: n };
    },
    'POST /api/transmissao/parar': async () => { if (global.__astaPainelTm) global.__astaPainelTm.stop = true; return {}; },
    'GET /api/transmissao/excluidos': async () => ({ excluidos: lerJ(path.join(DB, 'tmExcluidos.json'), []) }),
    'POST /api/transmissao/excluidos': async (_q, b) => { gravarJ(path.join(DB, 'tmExcluidos.json'), (b.excluidos || []).filter(gidOk)); return {}; },

    /* ---------- configurações ---------- */
    'GET /api/config': async () => {
      const cfg = lerCfg();
      const opcoes = Object.fromEntries(Object.entries(OPCOES_BOT).map(([k, d]) => [k, { ...d, valor: cfg[k] === undefined ? d.padrao : !!cfg[k] }]));
      const campos = Object.fromEntries(Object.entries(CAMPOS_BOT).map(([k, d]) => [k, { ...d, valor: cfg[k] ?? '' }]));
      const menu = ['menu.mp4', 'menu.jpg', 'menu.gif'].find(f => fs.existsSync(path.join(MIDIAS, f))) || null;
      return { opcoes, campos, menu };
    },
    'POST /api/config': async (_q, b) => {
      const cfg = lerCfg();
      if (OPCOES_BOT[b.chave]) cfg[b.chave] = typeof b.valor === 'boolean' ? b.valor : !(cfg[b.chave] === undefined ? OPCOES_BOT[b.chave].padrao : cfg[b.chave]);
      else if (CAMPOS_BOT[b.chave]) {
        const d = CAMPOS_BOT[b.chave];
        if (d.num) { const n = Number(b.valor); if (!Number.isFinite(n) || n < d.num[0] || n > d.num[1]) throw new Error(`Use um número de ${d.num[0]} a ${d.num[1]}.`); cfg[b.chave] = n; }
        else {
          let v = String(b.valor || '').trim().slice(0, d.max);
          if (!v) throw new Error('Não pode ficar vazio.');
          if (b.chave === 'prefixo' && (v === '$' || /\s/.test(v))) throw new Error('Prefixo inválido.');
          cfg[b.chave] = v;
        }
      } else throw new Error('Opção inválida.');
      salvarConfig(cfg);
      return { valor: cfg[b.chave] };
    },
    'GET /api/menu-midia': async (_q, _b, res) => {
      const f = ['menu.mp4', 'menu.jpg', 'menu.gif'].find(x => fs.existsSync(path.join(MIDIAS, x)));
      if (!f) { res.writeHead(404); res.end(); return undefined; }
      res.writeHead(200, { 'Content-Type': f.endsWith('mp4') ? 'video/mp4' : f.endsWith('gif') ? 'image/gif' : 'image/jpeg', 'Cache-Control': 'no-store' });
      res.end(fs.readFileSync(path.join(MIDIAS, f)));
      return undefined;
    },
    'POST /api/menu-midia': async (_q, b) => {
      const buf = b64(b.arquivo); if (!buf) throw new Error('Escolha uma imagem ou vídeo.');
      const video = /^data:video\//.test(String(b.arquivo));
      for (const f of ['menu.jpg', 'menu.mp4']) { try { fs.unlinkSync(path.join(MIDIAS, f)); } catch { } }
      salvarMidia(video ? 'menu.mp4' : 'menu.jpg', video ? buf : await sharp(buf).rotate().jpeg({ quality: 90 }).toBuffer());
      return { tipo: video ? 'video' : 'imagem' };
    },
    'POST /api/perfil': async (_q, b) => {
      const s = sock(); if (!s) throw new Error('O bot está desconectado.');
      if (b.nome) await s.updateProfileName(String(b.nome).slice(0, 25));
      if (b.recado !== undefined && b.recado !== null) await s.updateProfileStatus(String(b.recado).slice(0, 139));
      if (b.foto) { const img = await sharp(b64(b.foto)).rotate().resize(640, 640, { fit: 'cover' }).jpeg({ quality: 90 }).toBuffer(); await s.updateProfilePicture(s.user.id, img); fotos.clear(); }
      return {};
    },

    /* ---------- modelos ---------- */
    'GET /api/modelos': async () => listaModelos(),
    'POST /api/modelos': async (_q, b) => {
      const n = Number(b.n);
      const cfg = lerCfg();
      const ch = { bv: 'bvModeloPadrao', reg: 'registroModelo', regg: 'registroGrupoModelo' }[b.tipo];
      if (!ch || !Number.isInteger(n) || n < 0) throw new Error('Modelo inválido.');
      const max = { bv: 30, reg: 50, regg: 30 }[b.tipo];
      if (n > max || (b.tipo === 'regg' && n < 1)) throw new Error('Modelo inválido.');
      cfg[ch] = n; salvarConfig(cfg);
      return { atual: n };
    },

    /* ---------- usuários ---------- */
    'GET /api/bloqueados': async () => {
      const BT = await import('../utils/bloqueioTempo.js');
      return { itens: BT.listar().map(i => ({ ...i, falta: BT.falta(i.ate), ateTxt: BT.dataBR(i.ate) })), unidades: Object.keys(BT.UNIDADES) };
    },
    'POST /api/bloquear': async (_q, b) => {
      const BT = await import('../utils/bloqueioTempo.js');
      if (!BT.canonico(b.numero)) throw new Error('Número inválido.');
      const dono = numDe(lerCfg().numerodono);
      if (dono && BT.canonico(b.numero) === BT.canonico(dono)) throw new Error('Não dá para bloquear o dono.');
      const it = BT.bloquear(b.numero, { qtd: Number(b.qtd) || 0, unidade: b.unidade || 'permanente', motivo: String(b.motivo || '').slice(0, 120), por: 'painel' });
      return { item: it };
    },
    'POST /api/desbloquear': async (_q, b) => { const BT = await import('../utils/bloqueioTempo.js'); return { removido: BT.desbloquear(b.numero) }; },
    'GET /api/registrados': async (q) => {
      const db = lerJ(path.join(DB, 'registros.json'), { users: {} });
      const busca = String(q.get('q') || '').toLowerCase();
      const itens = Object.entries(db.users || {}).map(([k, u]) => ({ chave: k, n: u.n, nome: u.nome, idade: u.idade, numero: numDe(u.jid || k), data: u.data }))
        .filter(u => !busca || `${u.nome} ${u.numero} ${u.n}`.toLowerCase().includes(busca)).sort((a, b) => b.n - a.n);
      return { total: Object.keys(db.users || {}).length, itens: itens.slice(0, 300) };
    },
    'POST /api/desregistrar': async (_q, b) => {
      const f = path.join(DB, 'registros.json'); const db = lerJ(f, { users: {} });
      if (!db.users?.[b.chave]) throw new Error('Registro não encontrado.');
      delete db.users[b.chave]; gravarJ(f, db); return {};
    },

    /* ---------- estatísticas ---------- */
    'GET /api/estatisticas': async (q) => {
      const dias = Math.max(1, Math.min(30, Number(q.get('dias')) || 7));
      const porDia = []; const cmds = {}, users = {}, grupos = {}; const horas = Array(24).fill(0);
      for (let i = dias - 1; i >= 0; i--) {
        const d = diasAtras(i); const l = lerLogComandos(d);
        porDia.push({ dia: d, total: l.length });
        for (const c of l) {
          if (c.cmd) cmds[c.cmd] = (cmds[c.cmd] || 0) + 1;
          const u = users[c.quem] || (users[c.quem] = { nome: c.nome, n: 0 }); u.n++; if (c.nome) u.nome = c.nome;
          if (c.grupo) grupos[c.grupo] = (grupos[c.grupo] || 0) + 1;
          horas[c.h]++;
        }
      }
      const g = global.__astaPainelGrupos?.g || {};
      return {
        porDia, horas, total: porDia.reduce((a, b) => a + b.total, 0),
        comandos: Object.entries(cmds).sort((a, b) => b[1] - a[1]).slice(0, 15),
        usuarios: Object.entries(users).sort((a, b) => b[1].n - a[1].n).slice(0, 10).map(([j, u]) => ({ numero: numDe(j), nome: u.nome, n: u.n })),
        grupos: Object.entries(grupos).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => ({ id, nome: g[id]?.subject || id.split('@')[0], n })),
        ativosUnicos: Object.keys(users).length
      };
    },
    'GET /api/comandos': async () => {
      const uso = {};
      for (let i = 0; i < 7; i++) for (const c of lerLogComandos(diasAtras(i))) if (c.cmd) uso[c.cmd] = (uso[c.cmd] || 0) + 1;
      return { comandos: listaComandos().map(c => ({ c, uso: uso[c] || 0 })), pkg: lerJ(path.join(RAIZ, 'package.json'), {}).astaComandos || null };
    },
    'GET /api/historico': async (q) => {
      const d = /^\d{4}-\d{2}-\d{2}$/.test(q.get('dia') || '') ? q.get('dia') : dataHoje();
      const busca = String(q.get('q') || '').toLowerCase();
      const l = lerLogComandos(d).reverse().filter(c => !busca || `${c.corpo} ${c.nome} ${c.quem}`.toLowerCase().includes(busca));
      const g = global.__astaPainelGrupos?.g || {};
      return { dia: d, total: l.length, itens: l.slice(0, 400).map(c => ({ ...c, grupoNome: c.grupo ? (g[c.grupo]?.subject || null) : null, quem: numDe(c.quem) })) };
    },

    /* ---------- console / erros ---------- */
    'GET /api/console': async (q) => {
      const desde = Number(q.get('desde')) || 0;
      return { linhas: (global.__astaConsole || []).filter(l => l.i > desde).slice(-400) };
    },
    'GET /api/erros': async () => ({ itens: (global.__astaErrors || []).slice().reverse() }),
    'POST /api/erros/limpar': async () => { if (global.__astaErrors) global.__astaErrors.length = 0; return {}; },

    /* ---------- atualização ---------- */
    'GET /api/atualizacao': async (q) => {
      const U = await import('../utils/autoUpdate.js');
      const base = { atual: U.localVersion(), novidades: novidades(), atualizando: !!global.__astaUpdating };
      if (q.get('verificar') !== '1') return base;
      try { const r = await U.checkForUpdate(); return { ...base, verificado: true, disponivel: !!r.available, nova: r.latest, mensagem: r.message, data: r.date, commit: r.shortSha }; }
      catch (e) { return { ...base, verificado: true, erroVerificar: e.message }; }
    },
    'POST /api/atualizar': async () => {
      const U = await import('../utils/autoUpdate.js');
      if (global.__astaUpdating) throw new Error('Já existe uma atualização em andamento.');
      const r = await U.applyUpdate(async () => { }, { force: false });
      if (r.nothing) return { nada: true };
      try { const cfg = lerCfg(); U.writeState({ notify: `${numDe(cfg.numerodono)}@s.whatsapp.net`, notifyVersion: r.version, from: U.localVersion() }); } catch { }
      global.__astaUpdateRestarting = true;
      setTimeout(() => process.exit(0), 2500);
      return { versao: r.version, arquivos: (r.changed || 0) + (r.added || 0) };
    },
    'POST /api/reiniciar': async () => { console.log('♻️ Reinício pedido pelo painel web'); setTimeout(() => process.exit(0), 1200); return {}; }
  };

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      // página: a senha pode vir no link (?t=) — a página guarda e usa no cabeçalho
      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' });
        return res.end(fs.readFileSync(APP_HTML));
      }
      if (url.pathname === '/favicon.ico') { res.writeHead(204); return res.end(); }
      const tk = req.headers['x-token'] || url.searchParams.get('t');
      if (tk !== token) { await new Promise(r => setTimeout(r, 400)); return falha(res, 'Senha do painel errada. Peça um link novo com !painelweb on', 401); }

      // imagens
      if (url.pathname === '/img/modelo') {
        const img = await previaModelo(url.searchParams.get('tipo'), Number(url.searchParams.get('n')));
        if (!img) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' });
        return res.end(img);
      }
      if (url.pathname === '/img/foto') {
        const u = await urlFoto(url.searchParams.get('jid'));
        if (!u) { res.writeHead(404); return res.end(); }
        res.writeHead(302, { Location: u, 'Cache-Control': 'private, max-age=1800' });
        return res.end();
      }

      if (url.pathname === '/api/eventos') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.write('retry: 2000\n\n');
        clientes.add(res);
        try { res.write(`event: status\ndata: ${JSON.stringify(await rotas['GET /api/status']())}\n\n`); } catch { }
        req.on('close', () => clientes.delete(res));
        return;
      }
      const fn = rotas[`${req.method} ${url.pathname}`];
      if (!fn) return falha(res, 'Não encontrado.', 404);
      const corpo = req.method === 'POST' ? await lerCorpo(req) : {};
      const r = await fn(url.searchParams, corpo, res);
      if (r === undefined) return; // a rota já respondeu
      return ok(res, r);
    } catch (e) {
      try { return falha(res, e?.message || 'Erro no painel.', 500); } catch { }
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '0.0.0.0', resolve); });
  global.__astaPainel = server;
  // status ao vivo: 1x por segundo para quem está com o painel aberto
  if (global.__astaPainelTick) clearInterval(global.__astaPainelTick);
  global.__astaPainelTick = setInterval(async () => {
    if (!clientes.size) return;
    try { enviarTodos('status', await rotas['GET /api/status']()); } catch { }
    for (const res of clientes) { try { res.write(': ping\n\n'); } catch { } }
  }, 1000);
  global.__astaPainelTick.unref?.();
  server.on('close', () => { for (const r of clientes) { try { r.end(); } catch { } } clientes.clear(); });
  console.log(`🖥️ Painel web: http://localhost:${port}/?t=${token}`);
  return server;
}
