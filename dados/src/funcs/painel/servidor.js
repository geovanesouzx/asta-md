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
import * as NM from '../utils/nomesMemoria.js';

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
/** nome da pessoa para o painel: nome aprendido/registrado, senão o telefone formatado, senão "Jogador 1234" (v10.85) */
const numReal = (j) => { if (!String(j).endsWith('@lid')) return numDe(j); try { return NM.numeroDe(j) || ''; } catch { return ''; } };
const nomeLog = (j, n) => (n && /[\p{L}\p{N}]/u.test(n) ? n : NOME(j));
const NOME = (id) => { try { return NM.rotulo(id); } catch { return '+' + numDe(id); } };
/* empresa n (0 = a principal, 1.. = as extras) fica na frente só durante a operação do painel */
const naFrente = async (u, n, fn) => { n = Math.floor(Number(n) || 0); if (!n) return await fn(); const l = u.empresasExtra || []; const e = l[n - 1]; if (!e) throw new Error('Essa empresa não existe mais (pode ter sido vendida).'); const ativa = u.empresa; u.empresasExtra = []; u.empresa = e; try { return await fn(); } finally { const depois = u.empresa; const novas = u.empresasExtra || []; u.empresa = ativa; l.splice(n - 1, 1, ...(depois ? [depois] : [])); u.empresasExtra = [...l, ...novas]; } };
const idNum = (DBm, eco, v) => { const t = String(v || '').trim(); if (eco.users?.[t]) return t; const d = t.replace(/\D/g, ''); if (d.length < 10) throw new Error('Diga o número do novo dono (com DDD) ou escolha na lista.'); const nu = DBm.getEcoUser(eco, `${d.length <= 11 ? '55' + d : d}@s.whatsapp.net`); return Object.keys(eco.users).find(k => eco.users[k] === nu); };
const avisarPv = async (id, texto) => { try { const so = global.__nazunaSock; if (so?.user && id) await so.sendMessage(id, { text: texto }); } catch { } };

const textoSaida = (r) => `${r.e.nome} saiu da bolsa.${r.total ? ` Os sócios receberam ${ECOF(r.total)}${r.doCofre ? ` (${ECOF(r.doCofre)} pagos pelo ASTABANK)` : ''}.` : ''}`;
const ECOF = (v) => Math.round(Number(v) || 0).toLocaleString('pt-BR');
const avisarSaida = (donoId, r) => { if (!r.ticker && !r.total) return; avisarPv(donoId, `📉 A *${r.e.nome}* saiu da bolsa por decisão do dono do bot.${r.total ? `\nOs sócios receberam ${ECOF(r.total)} pelas cotas.` : ''}`); for (const s of r.socios) if (s.id !== 'ASTABANK') avisarPv(s.id, `📉 A *${r.e.nome}*${r.ticker ? ` (${r.ticker})` : ''} saiu da bolsa.\nVocê recebeu *${ECOF(s.v)}* pelas suas ${s.q} cota(s).`); };

/* ============ o que o painel pode mudar ============ */
const OPCOES_BOT = {
  manutencao: { nome: 'Modo manutenção', desc: 'Só o dono consegue usar o bot', icone: '🛠️', padrao: false, grupo: 'Geral' },
  menuBotoes: { nome: 'Menu com botões', desc: 'Menus com botões e listas', icone: '📋', padrao: true, grupo: 'Geral' },
  avisosDono: { nome: 'Avisos de erro', desc: 'Manda os erros no seu privado', icone: '🔔', padrao: true, grupo: 'Geral' },
  cacheFigurinhas: { nome: 'Cache de figurinhas', desc: 'Reaproveita figurinhas já feitas', icone: '⚡', padrao: true, grupo: 'Geral' },
  avisoAtualizacao: { nome: 'Aviso de versão nova', desc: 'Avisa quando sai versão no GitHub', icone: '🆕', padrao: true, grupo: 'Atualização' },
  autoAtualizar: { nome: 'Atualizar sozinho', desc: 'Instala a versão nova sem perguntar', icone: '🚀', padrao: true, grupo: 'Atualização' },
  registroPv: { nome: 'Registro no privado', desc: 'Quem não se registrou só usa !registrar no PV', icone: '🪪', padrao: true, grupo: 'Registro' },
  registroGrupo: { nome: 'Registro de grupos', desc: 'Grupo sem registro fica bloqueado', icone: '🏠', padrao: true, grupo: 'Registro' },
  registroGrupoAnalise: { nome: 'Grupos em análise', desc: 'Você aprova cada grupo registrado', icone: '🕵️', padrao: false, grupo: 'Registro' },
  relatorioDiario: { nome: 'Relatório diário', desc: 'Resumo de ontem no seu privado todo dia', icone: '📊', padrao: false, grupo: 'Geral' },
  ajudaAutomatica: { nome: 'Ajuda automática', desc: 'Comando escrito errado: o bot sugere o certo', icone: '💡', padrao: true, grupo: 'Geral' },
  playBotoes: { nome: 'Botões no !play', desc: 'Pergunta se quer áudio ou vídeo', icone: '🎵', padrao: true, grupo: 'Geral' },
  ignorarMsgAntigas: { nome: 'Ignorar mensagens antigas', desc: 'Não responde o que chegou com o bot desligado', icone: '🕰️', padrao: true, grupo: 'Geral' },
  barraProgresso: { nome: 'Barra de progresso', desc: 'Mostra "fazendo → enviando" nos comandos que demoram', icone: '📶', padrao: true, grupo: 'Desempenho' },
  economia: { nome: 'Modo economia', desc: 'Para PC fraco: 1 comando pesado por vez, vídeos menores', icone: '🔋', padrao: false, grupo: 'Desempenho' },
  limiteCmd: { nome: 'Limite de comandos por pessoa', desc: 'Segura quem manda comandos demais em 20 segundos', icone: '🚦', padrao: true, grupo: 'Desempenho' }
};
const CAMPOS_BOT = {
  nomebot: { nome: 'Nome do bot', max: 60 },
  nomedono: { nome: 'Nome do dono', max: 60 },
  prefixo: { nome: 'Prefixo', max: 3 },
  tmIntervaloSeg: { nome: 'Intervalo da transmissão (segundos)', num: [1, 600] },
  relatorioDiarioHora: { nome: 'Hora do relatório diário (0 a 23)', num: [0, 23] },
  manutencaoMotivo: { nome: 'Motivo da manutenção', max: 200 },
  limiteCmdQtd: { nome: 'Limite: comandos por pessoa a cada 20s', num: [2, 50] },
  figSomMaxSeg: { nome: 'Figurinha com som: máximo de segundos', num: [1, 120] },
  figVideoSomMaxSeg: { nome: 'Figurinha de vídeo com som: máximo de segundos', num: [1, 120] },
  limiteMsgAntigaSeg: { nome: 'Mensagem "antiga" depois de quantos segundos', num: [5, 3600] },
  registroGrupoDias: { nome: 'Registro de grupo vale quantos dias (0 = para sempre)', num: [0, 3650], pagina: 'registros' },
  registroTermos: { nome: 'Termos do registro', max: 2000, pagina: 'registros', texto: true }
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
  modolite: { nome: 'Modo lite', icone: '🍃', cat: 'Automação' },
  bvVideo: { nome: 'Boas-vindas em vídeo', icone: '🎬', cat: 'Boas-vindas' },
  colecao: { nome: 'Cartas colecionáveis', icone: '🃏', cat: 'Diversão' },
  rankMensal: { nome: 'Ranking mensal (todo dia 1)', icone: '🏆', cat: 'Diversão' },
  // mais boas-vindas
  'exit.enabled': { nome: 'Mensagem quando alguém sai', icone: '👋', cat: 'Boas-vindas' },
  bvFig: { nome: 'Figurinha nas boas-vindas', icone: '🖼️', cat: 'Boas-vindas' },
  bvCard: { nome: 'Cartão com foto nas boas-vindas', icone: '🪪', cat: 'Boas-vindas' },
  regrasAceite: { nome: 'Novato precisa aceitar as regras', icone: '📜', cat: 'Boas-vindas' },
  // mais proteção
  antilinksoft: { nome: 'Anti link (só apaga)', icone: '🔗', cat: 'Proteção' },
  antilinkPro: { nome: 'Anti link inteligente', icone: '🧠', cat: 'Proteção' },
  antibtn: { nome: 'Anti mensagem com botões', icone: '🔘', cat: 'Proteção' },
  antigore: { nome: 'Anti conteúdo violento', icone: '🚫', cat: 'Proteção' },
  antistickerplus: { nome: 'Anti figurinha +18', icone: '🔞', cat: 'Proteção' },
  'antifig.enabled': { nome: 'Anti flood de figurinhas', icone: '🌊', cat: 'Proteção' },
  modoADV: { nome: 'Modo advertência (3 = remove)', icone: '⚠️', cat: 'Proteção' },
  // monitoramento e atividade
  x9: { nome: 'X9 (avisa quem promoveu/removeu)', icone: '🕵️', cat: 'Monitoramento' },
  preservarContador: { nome: 'Guardar mensagens de quem sai', icone: '📊', cat: 'Monitoramento' },
  // diversão / automação
  modorpg: { nome: 'Modo RPG (economia)', icone: '⚔️', cat: 'Diversão' },
  autorepo: { nome: 'Respostas automáticas do grupo', icone: '💬', cat: 'Automação' },
  aniversarioAuto: { nome: 'Parabéns automático', icone: '🎂', cat: 'Automação', padrao: true }
};
// lê/grava opção, aceitando "exit.enabled" (dentro de outro objeto)
function lerOpcao(gd, k) {
  if (k === 'modorpg') return gd?.modorpgManual ? gd.modorpg === true : true; // RPG ligado por padrão
  const [a, b] = k.split('.'); const v = b ? gd?.[a]?.[b] : gd?.[a];
  return v === undefined || v === null ? !!OPCOES_GRUPO[k]?.padrao : !!v;
}
function gravarOpcao(gd, k, v) {
  const [a, b] = k.split('.');
  if (b) { gd[a] = gd[a] && typeof gd[a] === 'object' ? gd[a] : {}; gd[a][b] = v; if (a === 'antifig' && v && !gd.antifig.limite) gd.antifig.limite = 5; }
  else gd[a] = v;
  if (k === 'modorpg') gd.modorpgManual = true;
}

/* ============ TEMPO REAL: barramento + clientes conectados (SSE) ============ */
const clientes = global.__astaPainelClientes = global.__astaPainelClientes || new Set();
function enviarTodos(tipo, dado) {
  if (!clientes.size) return;
  const pacote = `event: ${tipo}\ndata: ${JSON.stringify(dado)}\n\n`;
  for (const res of clientes) { try { res.write(pacote); } catch { clientes.delete(res); } }
}
// economia: cada movimentação e cada aviso da bolsa vão ao vivo para o painel
if (!global.__astaPainelEcoLigado) {
  global.__astaPainelEcoLigado = true;
  import('../utils/economiaPro.js').then(E => { E.EV.on('mov', (m) => enviarTodos('eco', m)); E.EV.on('alerta', (a) => enviarTodos('ecoalerta', a)); E.EV.on('alerta-prot', (a) => enviarTodos('ecoprot', a)); }).catch(() => { });
}
/* ============ TEMPO REAL PARA TUDO: qualquer dado que muda no disco avisa o painel ============ */
// O bot grava tudo em dados/database (e a config em dados/src/config.json). Vigiando essas pastas,
// qualquer mudança — feita pelo WhatsApp, pelo painel ou por um timer — chega ao painel na hora.
const IGNORAR_DB = new Set(['tmp', 'backups', 'qr-code', 'logs', 'bin']);
function areaDe(rel) {
  const p = String(rel || '').replace(/\\/g, '/'); const top = p.split('/')[0];
  if (!top || IGNORAR_DB.has(top) || /\.tmp$|~$|\.swp$/.test(p)) return [];
  if (top === 'economy.json') return ['eco'];
  if (top === 'economia') return /cassino/.test(p) ? ['cassino', 'eco'] : ['eco'];
  if (top === 'grupos') return ['grupos'];
  if (['users', 'leveling.json', 'nomes.json', 'identidades.json'].includes(top)) return ['usuarios'];
  if (top === 'commandStats.json') return ['stats'];
  return [top.replace(/\.jsonl?$/, '')];
}
function vigiarDados() {
  if (global.__astaPainelVigia) return;
  const pend = new Set(); let t = null;
  const avisar = (areas) => { for (const a of areas) pend.add(a); if (t) return; t = setTimeout(() => { t = null; const l = [...pend]; pend.clear(); if (l.length) enviarTodos('mudou', { areas: l, em: Date.now() }); }, 400); t.unref?.(); };
  const ws = [];
  const vigiar = (dir, fn, rec) => { try { const w = fs.watch(dir, { recursive: rec, persistent: false }, (_ev, f) => fn(f)); w.on('error', () => { }); ws.push(w); return true; } catch { return false; } };
  // recursivo funciona no Windows e no Node 20+; se não der, vigia cada pasta de primeiro nível
  if (!vigiar(DB, (f) => avisar(areaDe(f)), true)) {
    vigiar(DB, (f) => avisar(areaDe(f)), false);
    try { for (const d of fs.readdirSync(DB, { withFileTypes: true })) if (d.isDirectory() && !IGNORAR_DB.has(d.name)) vigiar(path.join(DB, d.name), (f) => avisar(areaDe(d.name + '/' + f)), false); } catch { }
  }
  vigiar(SRC, (f) => { if (/^config\.json$/.test(String(f))) avisar(['config']); }, false);
  global.__astaPainelVigia = ws;
}
global.__astaPainelMudou = (...areas) => { try { enviarTodos('mudou', { areas, em: Date.now() }); } catch { } };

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
    if (tipo === 'grupo') { dado.nome = global.__astaPainelGrupos?.g?.[dado.id]?.subject || null; if (global.__astaPainelGrupos) global.__astaPainelGrupos.t = Math.min(global.__astaPainelGrupos.t, Date.now() - 170_000); } // a lista de grupos muda: recarrega na próxima vez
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
  const MOL = await import('../utils/molduras.js');
  if (!MOL.existe(n)) return null;
  const tel = '5511987654321'; // número de exemplo na prévia
  let img = null;
  if (tipo === 'bv') img = await MOL.gerarMoldura(n, { contexto: 'bv', foto: null, nome: 'Novo Membro', telefone: tel, grupo: bot, numero: 128 });
  else if (tipo === 'saida') img = await MOL.gerarMoldura(n, { contexto: 'saida', foto: null, nome: 'Ex-membro', telefone: tel, grupo: bot, numero: 127 });
  else if (tipo === 'reg') img = await MOL.gerarMoldura(n, { contexto: 'registro', foto: null, nome: 'Novo Membro', telefone: tel, grupo: bot, bot, numero: '0001' });
  else if (tipo === 'regg') img = await MOL.gerarMoldura(n, { contexto: 'grupo', foto: null, nome: 'Meu Grupo', membros: 128, admins: 5, quem: 'Dono', data: new Date().toLocaleDateString('pt-BR'), codigo: 'GRP-ABC12', bot });
  else return null;
  img = await sharp(img).resize(560).jpeg({ quality: 80 }).toBuffer();
  previas.set(k, img);
  return img;
}
// as mesmas 60 molduras em todos os sistemas
async function listaModelos() {
  const MOL = await import('../utils/molduras.js');
  const itens = (await MOL.lista()).map(m => ({ n: m.n, nome: m.nome, desc: m.desc, cat: m.secao }));
  const cfg = lerCfg();
  const regg = cfg.registroGrupoMoldura ? Number(cfg.registroGrupoMoldura) : (() => { const v = Number(cfg.registroGrupoModelo) || 1; return v >= 11 && v <= 30 ? v + 20 : v >= 1 && v <= 10 ? v + 50 : 51; })();
  return {
    total: MOL.TOTAL,
    bv: { atual: Number(cfg.bvModeloPadrao) || 0, itens },
    reg: { atual: Number(cfg.registroModelo) || 0, itens },
    regg: { atual: regg, itens }
  };
}

/* ============ transmissão ============ */
async function transmitir(texto, midia, gruposEscolhidos, marcarTodos = false) {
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
        let mentions; if (marcarTodos) { try { mentions = (await so.groupMetadata(g)).participants.map(p => p.id); } catch { } }
        const VG = await import('../utils/vigiaTm.js').catch(() => null); // guarda o ID (!protecaotm)
        VG?.registrar('tm', g, await so.sendMessage(g, midia ? { ...midia, mentions } : { text: texto, mentions }));
        if (midia?.audio && texto) VG?.registrar('tm', g, await so.sendMessage(g, { text: texto, mentions }));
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

/* ============ mídia de qualquer tipo (foto, vídeo, áudio, documento) ============ */
function conteudoMidia(dataUrl, nomeArq, legenda, { voz = false } = {}) {
  const m = String(dataUrl || '').match(/^data:([^;,]+)[^,]*;base64,(.*)$/);
  if (!m) return null;
  const mime = m[1], buf = Buffer.from(m[2], 'base64');
  if (mime.startsWith('image/') && !/gif|svg/.test(mime)) return { image: buf, caption: legenda || undefined };
  if (mime.startsWith('video/') || mime === 'image/gif') return { video: buf, caption: legenda || undefined, gifPlayback: mime === 'image/gif' || undefined };
  if (mime.startsWith('audio/')) return { audio: buf, mimetype: voz ? 'audio/ogg; codecs=opus' : (mime === 'audio/mpeg' ? 'audio/mpeg' : mime), ptt: voz || undefined };
  return { document: buf, mimetype: mime, fileName: String(nomeArq || 'arquivo').slice(0, 120), caption: legenda || undefined };
}
const tamanho = (dir, pular = /$^/) => {
  let t = 0, n = 0;
  const andar = (d) => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { if (pular.test(e.name)) continue; const f = path.join(d, e.name); if (e.isDirectory()) andar(f); else { try { t += fs.statSync(f).size; n++; } catch { } } } };
  andar(dir); return { bytes: t, arquivos: n };
};

/* ============ mensagens agendadas ============ */
const AGENDA = path.join(DB, 'painel-agenda.json');
const AGENDA_IMG = path.join(DB, 'painel-agenda');
const lerAgenda = () => { const a = lerJ(AGENDA, []); return Array.isArray(a) ? a : []; };
const proximaVez = (quando, repetir) => {
  const d = new Date(quando);
  if (repetir === 'diario') d.setDate(d.getDate() + 1);
  else if (repetir === 'semanal') d.setDate(d.getDate() + 7);
  else if (repetir === 'hora') d.setHours(d.getHours() + 1);
  else return null;
  while (d.getTime() < Date.now()) { if (repetir === 'hora') d.setHours(d.getHours() + 1); else d.setDate(d.getDate() + (repetir === 'semanal' ? 7 : 1)); }
  return d.getTime();
};
async function rodarAgenda() {
  const s = sock(); if (!s) return;
  const lista = lerAgenda(); let mudou = false;
  for (const it of lista) {
    if (it.quando > Date.now() || it.enviando) continue;
    it.enviando = true;
    try {
      const imgB = it.imagem ? fs.readFileSync(path.join(AGENDA_IMG, it.imagem)) : null;
      const alvos = it.para === 'todos' ? Object.keys(await listarGrupos(true)).filter(g => !(lerJ(path.join(DB, 'tmExcluidos.json'), []) || []).includes(g)) : [it.para];
      for (const j of alvos) {
        let mentions;
        if (it.marcarTodos && gidOk(j)) { try { mentions = (await s.groupMetadata(j)).participants.map(p => p.id); } catch { } }
        await (global.__nazunaSock || s).sendMessage(j, imgB ? { image: imgB, caption: it.texto || undefined, mentions } : { text: it.texto, mentions });
        if (alvos.length > 1) await new Promise(r => setTimeout(r, Math.max(1, Number(lerCfg().tmIntervaloSeg) || 10) * 1000));
      }
      it.enviadas = (it.enviadas || 0) + 1; it.ultimo = Date.now(); it.erro = null;
    } catch (e) { it.erro = String(e?.message || e).slice(0, 120); }
    delete it.enviando;
    const prox = proximaVez(it.quando, it.repetir);
    if (prox) it.quando = prox; else it.fim = true;
    mudou = true;
  }
  if (mudou) {
    const fica = lista.filter(i => !i.fim);
    for (const i of lista.filter(x => x.fim && x.imagem)) { try { fs.unlinkSync(path.join(AGENDA_IMG, i.imagem)); } catch { } }
    gravarJ(AGENDA, fica);
    enviarTodos('agenda', { total: fica.length });
  }
}
if (!global.__astaPainelAgenda) global.__astaPainelAgenda = setInterval(() => { rodarAgenda().catch(() => { }); }, 15_000);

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
        protecaoTm: await (async () => { try { const V = await import('../utils/vigiaTm.js'); return { ativo: V.cfg().ativo, grupos: V.lista().length }; } catch { return null; } })(),
        intervalo: await (async () => { try { const ITV = await import('../utils/intervaloCmd.js'); const c = ITV.cfg(); return { ativo: c.ativo, seg: c.seg, restritos: ITV.restritos().length }; } catch { return null; } })(),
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
          const flags = {}; for (const k of Object.keys(OPCOES_GRUPO)) flags[k] = lerOpcao(gd, k);
          return { id, nome: m.subject || id, membros: parts.length, admins: parts.filter(p => p.admin).length, botAdmin: !!botP?.admin, criado: m.creation ? m.creation * 1000 : null, desc: String(m.desc || '').slice(0, 300), anuncio: !!m.announce, flags, bvModelo: gd.bvModelo === undefined ? null : gd.bvModelo, ultimaAtividade: ativ[id]?.last || null };
        }).sort((a, b) => b.membros - a.membros)
      };
    },
    'POST /api/grupo/opcao': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      const gd = lerJ(arqGrupo(b.gid), {});
      if (b.chave === 'bvModelo') { if (b.valor === null || b.valor === 'padrao') delete gd.bvModelo; else gd.bvModelo = Math.max(0, Math.min(60, Number(b.valor) || 0)); }
      else if (OPCOES_GRUPO[b.chave]) gravarOpcao(gd, b.chave, typeof b.valor === 'boolean' ? b.valor : !lerOpcao(gd, b.chave));
      else throw new Error('Opção inválida.');
      gravarJ(arqGrupo(b.gid), gd);
      try { global.__astaInvalidarGrupo?.(b.gid); } catch { }
      return { valor: b.chave === 'bvModelo' ? (gd.bvModelo ?? null) : lerOpcao(gd, b.chave) };
    },
    /* ---------- TODOS OS GRUPOS DE UMA VEZ ---------- */
    'POST /api/grupos/opcao': async (_q, b) => {
      const g = await listarGrupos();
      const alvos = (Array.isArray(b.gids) && b.gids.length ? b.gids : Object.keys(g)).filter(gidOk);
      if (b.chave !== 'bvModelo' && !OPCOES_GRUPO[b.chave]) throw new Error('Opção inválida.');
      let n = 0;
      for (const gid of alvos) {
        try {
          const gd = lerJ(arqGrupo(gid), {});
          if (b.chave === 'bvModelo') { if (b.valor === null || b.valor === 'padrao') delete gd.bvModelo; else gd.bvModelo = Math.max(0, Math.min(60, Number(b.valor) || 0)); }
          else gravarOpcao(gd, b.chave, !!b.valor);
          gravarJ(arqGrupo(gid), gd); n++;
          try { global.__astaInvalidarGrupo?.(gid); } catch { }
        } catch { }
      }
      return { grupos: n };
    },
    'POST /api/grupos/fechar': async (_q, b) => {
      const g = await listarGrupos(); let n = 0, falhou = 0;
      for (const gid of (Array.isArray(b.gids) && b.gids.length ? b.gids : Object.keys(g)).filter(gidOk)) {
        try { await sock().groupSettingUpdate(gid, b.fechar ? 'announcement' : 'not_announcement'); if (g[gid]) g[gid].announce = !!b.fechar; n++; } catch { falhou++; }
        await new Promise(r => setTimeout(r, 700)); // calma para o WhatsApp não bloquear
      }
      return { grupos: n, falhou };
    },
    'GET /api/grupos/stats': async () => {
      const g = await listarGrupos();
      const cmds = {}, users = {}, porGrupo = {}; let total = 0; const porDia = [];
      for (let i = 6; i >= 0; i--) { const d = diasAtras(i); let n = 0; for (const c of lerLogComandos(d)) { if (!c.grupo || !String(c.grupo).endsWith('@g.us')) continue; n++; total++; porGrupo[c.grupo] = (porGrupo[c.grupo] || 0) + 1; if (c.cmd) cmds[c.cmd] = (cmds[c.cmd] || 0) + 1; const u = users[c.quem] || (users[c.quem] = { nome: c.nome, n: 0 }); u.n++; if (c.nome) u.nome = c.nome; } porDia.push({ dia: d, total: n }); }
      const ativ = lerJ(path.join(DB, 'grupos-atividade.json'), {});
      const agora = Date.now(), ids = Object.keys(g);
      return {
        total, porDia, grupos: ids.length,
        membros: ids.reduce((a, id) => a + (g[id].participants?.length || 0), 0),
        ativos24h: ids.filter(id => ativ[id]?.last && agora - ativ[id].last < 864e5).length,
        parados7d: ids.filter(id => !ativ[id]?.last || agora - ativ[id].last > 7 * 864e5).map(id => ({ id, nome: g[id].subject || id, ultima: ativ[id]?.last || null })).slice(0, 30),
        comandos: Object.entries(cmds).sort((a, b) => b[1] - a[1]).slice(0, 8),
        usuarios: Object.entries(users).sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([j, u]) => ({ numero: numReal(j), nome: nomeLog(j, u.nome), n: u.n })),
        topGrupos: Object.entries(porGrupo).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => ({ id, nome: g[id]?.subject || id, n }))
      };
    },
    'GET /api/grupo/membros': async (q) => {
      const gid = q.get('gid'); if (!gidOk(gid)) throw new Error('Grupo inválido.');
      const m = await sock()?.groupMetadata(gid);
      return { membros: (m?.participants || []).map(p => ({ id: p.id, numero: numDe(p.phoneNumber || p.id), nome: (() => { const n = NM.nomeDe(p.id, p.phoneNumber); return n && /[\p{L}\p{N}]/u.test(n) ? n : null; })(), admin: p.admin || null })).sort((a, b) => (b.admin ? 1 : 0) - (a.admin ? 1 : 0)) };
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

    'POST /api/grupo/membro': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      const acao = { adicionar: 'add', remover: 'remove', promover: 'promote', rebaixar: 'demote' }[b.acao];
      if (!acao) throw new Error('Ação inválida.');
      let jid = b.jid;
      if (!jid) { const d = String(b.numero || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Número inválido.'); const n = d.length <= 11 ? '55' + d : d; try { const r = await sock().onWhatsApp(n); jid = (r || []).find(x => x?.exists)?.jid; } catch { jid = `${n}@s.whatsapp.net`; } if (!jid) throw new Error('Esse número não tem WhatsApp.'); }
      const dono = numDe(lerCfg().numerodono);
      if (acao === 'remove' && numDe(jid) === dono) throw new Error('Não dá para remover o dono do bot.');
      const r = await sock().groupParticipantsUpdate(b.gid, [jid], acao);
      const st = String(r?.[0]?.status || '200');
      const MSG = { '403': 'A privacidade da pessoa não deixa adicionar.', '408': 'A pessoa saiu há pouco tempo. Tente mais tarde.', '409': 'Já está no grupo.', '401': 'A pessoa bloqueou o bot.', '500': 'O grupo está cheio.' };
      if (st !== '200') throw new Error(MSG[st] || `O WhatsApp recusou (código ${st}).`);
      global.__astaPainelGrupos = null;
      return {};
    },
    'POST /api/grupo/editar': async (_q, b) => {
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      if (b.nome) await sock().groupUpdateSubject(b.gid, String(b.nome).slice(0, 100));
      if (b.desc !== undefined && b.desc !== null) await sock().groupUpdateDescription(b.gid, String(b.desc).slice(0, 2000));
      if (b.foto) { const im = await sharp(b64(b.foto)).rotate().resize(640, 640, { fit: 'cover' }).jpeg({ quality: 90 }).toBuffer(); await sock().updateProfilePicture(b.gid, im); fotos.delete(b.gid); }
      global.__astaPainelGrupos = null;
      return {};
    },

    'GET /api/grupo/stats': async (q) => {
      const gid = q.get('gid'); if (!gidOk(gid)) throw new Error('Grupo inválido.');
      const cmds = {}, users = {}; let total = 0; const porDia = [];
      for (let i = 6; i >= 0; i--) { const d = diasAtras(i); let n = 0; for (const c of lerLogComandos(d)) { if (c.grupo !== gid) continue; n++; total++; if (c.cmd) cmds[c.cmd] = (cmds[c.cmd] || 0) + 1; const u = users[c.quem] || (users[c.quem] = { nome: c.nome, n: 0 }); u.n++; if (c.nome) u.nome = c.nome; } porDia.push({ dia: d, total: n }); }
      return { total, porDia, comandos: Object.entries(cmds).sort((a, b) => b[1] - a[1]).slice(0, 8), usuarios: Object.entries(users).sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([j, u]) => ({ numero: numReal(j), nome: nomeLog(j, u.nome), n: u.n })) };
    },

    /* ---------- manutenção ---------- */
    'GET /api/sistema': async () => ({
      tmp: tamanho(path.join(DB, 'tmp')), cache: tamanho(path.join(DB, 'cache-figurinhas')), logs: tamanho(path.join(DB, 'logs-comandos')),
      banco: tamanho(DB, /^(qr-code.*|backups-sessao|tmp|cache-figurinhas)$/), sessao: tamanho(path.join(DB, 'qr-code')),
      pasta: RAIZ, pid: process.pid, plataforma: `${os.platform()} ${os.arch()}`, uptimePc: os.uptime() * 1000, node: process.version
    }),
    'POST /api/limpar': async (_q, b) => {
      const alvo = { tmp: path.join(DB, 'tmp'), cache: path.join(DB, 'cache-figurinhas') }[b.alvo];
      if (!alvo) throw new Error('Opção inválida.');
      const antes = tamanho(alvo).bytes;
      let nomes = []; try { nomes = fs.readdirSync(alvo); } catch { }
      for (const e of nomes) { try { fs.rmSync(path.join(alvo, e), { recursive: true, force: true }); } catch { } }
      if (b.alvo === 'cache') { try { global.__astaFigCacheLimpar?.(); } catch { } }
      return { liberado: antes };
    },

    /* ---------- conta do WhatsApp e diagnóstico ---------- */
    'GET /api/conta': async () => {
      const s = sock();
      const diagF = path.join(DB, 'diagnostico', `${dataHoje()}.log`);
      let diagHoje = []; try { diagHoje = fs.readFileSync(diagF, 'utf-8').trim().split('\n').slice(-60).reverse(); } catch { }
      const r = global.__astaRestricao || null;
      return {
        conectado: !!(s && s.user), numero: s?.user?.id ? numDe(s.user.id) : null, lid: s?.user?.lid ? numDe(s.user.lid) : null, nomeWa: s?.user?.name || null,
        envio: global.__astaEnvio || { ok: 0, falhou: 0, lento: 0 },
        restricao: r ? { ativa: !!r.isActive, ate: r.timeEnforcementEnds || null, tipo: r.enforcementType || null, consultado: r.consultado || null } : null,
        limite: global.__astaConta?.limite || null, consultadoEm: global.__astaConta?.em || null,
        versoes: {
          bot: lerJ(path.join(RAIZ, 'package.json'), {}).version || '?',
          baileys: lerJ(path.join(RAIZ, 'node_modules', 'baileys', 'package.json'), {}).version || '?',
          whatsappWeb: (lerJ(path.join(DB, 'wa-versao.json'), {}).version || []).join('.') || '?',
          node: process.version
        },
        ia: { foraDoAr: [...(global.__astaIAFora || [])] },
        painel: { link: global.__astaPainelLink || null, porta: (() => { try { return new URL(global.__astaPainelLink).port; } catch { return null; } })() },
        diagHoje
      };
    },
    'POST /api/conta/consultar': async () => {
      const s = sock(); if (!s) throw new Error('O bot está desconectado.');
      const { consultarConta } = await import('../../utils/diagLog.js');
      const r = await consultarConta(s);
      return { restricao: r.restricao || null, limite: r.limite || null };
    },
    'POST /api/painel/novasenha': async () => {
      const PAS = await import('./autoStart.js');
      const p = PAS.lerPainel();
      p.porta = global.__astaPainel?.address?.()?.port || p.porta; // a porta que está aberta agora
      const token = (await import('crypto')).randomBytes(12).toString('hex');
      PAS.gravarPainel({ ...p, token, desligado: false });
      // troca a senha depois de responder (o servidor reinicia com a senha nova)
      setTimeout(() => { PAS.ligarPainelPadrao({ forcar: true }).catch(() => { }); }, 400);
      return { token, link: `http://localhost:${p.porta}/?t=${token}` };
    },

    /* ---------- registros (grupos e privado) ---------- */
    'GET /api/registros': async () => {
      const cfg = lerCfg();
      const db = lerJ(path.join(DB, 'grupos-registrados.json'), { grupos: {}, pendentes: {} });
      const g = global.__astaPainelGrupos?.g || {};
      const map = (o) => Object.entries(o || {}).map(([gid, r]) => ({ gid, nome: g[gid]?.subject || r.nome || gid, membros: g[gid]?.size ?? g[gid]?.participants?.length ?? r.membros ?? 0, codigo: r.codigo || '', quem: r.quemNome || numDe(r.quem) || '', em: r.aprovadoEm || r.em || null, renovadoEm: r.renovadoEm || null }));
      const reg = lerJ(path.join(DB, 'registros.json'), { users: {} });
      const semRegistro = Object.entries(g).filter(([gid]) => !db.grupos?.[gid] && !db.pendentes?.[gid]).map(([gid, x]) => ({ gid, nome: x.subject || gid, membros: x.size ?? x.participants?.length ?? 0 }));
      return {
        cfg: { registroPv: cfg.registroPv !== false, registroGrupo: cfg.registroGrupo !== false, registroGrupoAnalise: !!cfg.registroGrupoAnalise, registroGrupoDias: Number(cfg.registroGrupoDias) || 0, registroTermos: cfg.registroTermos || '' },
        grupos: map(db.grupos), pendentes: map(db.pendentes), semRegistro,
        pv: Object.keys(reg.users || {}).length
      };
    },
    'POST /api/registros/grupo': async (_q, b) => {
      const f = path.join(DB, 'grupos-registrados.json');
      const db = lerJ(f, { grupos: {}, pendentes: {} }); db.grupos = db.grupos || {}; db.pendentes = db.pendentes || {};
      const s = sock();
      const novoReg = (gid) => ({ nome: global.__astaPainelGrupos?.g?.[gid]?.subject || gid, codigo: 'GRP-' + Math.random().toString(36).slice(2, 7).toUpperCase(), quem: s?.user?.id || '', quemNome: 'Dono (pelo painel)', em: Date.now(), aprovadoEm: Date.now(), membros: global.__astaPainelGrupos?.g?.[gid]?.size ?? global.__astaPainelGrupos?.g?.[gid]?.participants?.length ?? 0 });
      const avisar = async (gid, r, titulo) => {
        if (!s || b.silencioso) return;
        try {
          const cfg = lerCfg();
          const n = cfg.registroGrupoMoldura ? Number(cfg.registroGrupoMoldura) : (() => { const v = Number(cfg.registroGrupoModelo) || 1; return v >= 11 && v <= 30 ? v + 20 : v >= 1 && v <= 10 ? v + 50 : 51; })();
          const meta = await s.groupMetadata(gid).catch(() => null);
          let foto = null; try { const u = await s.profilePictureUrl(gid, 'image'); foto = Buffer.from(await (await fetch(u)).arrayBuffer()); } catch { }
          const { gerarMoldura } = await import('../utils/molduras.js');
          const img = await gerarMoldura(n, { contexto: 'grupo', foto, nome: meta?.subject || r.nome, membros: meta?.participants?.length || r.membros || 0, admins: (meta?.participants || []).filter(p => p.admin).length, quem: r.quemNome || 'Dono', codigo: r.codigo, bot: cfg.nomebot || 'ASTA MD' });
          await s.sendMessage(gid, { image: img, caption: `${titulo}\n\n🏠 ${meta?.subject || r.nome}\n🔖 Código: *${r.codigo}*\n\n✅ O ${cfg.nomebot || 'bot'} já está liberado aqui! 📋 ${cfg.prefixo || '!'}menu` });
        } catch (e) { console.error('[PAINEL] aviso de registro:', e.message); }
      };
      if (b.acao === 'registrarTodos') {
        const lista = Object.keys(global.__astaPainelGrupos?.g || {}).filter(gid => !db.grupos[gid]);
        for (const gid of lista) { delete db.pendentes[gid]; db.grupos[gid] = novoReg(gid); }
        gravarJ(f, db);
        return { feitos: lista.length };
      }
      const gid = b.gid; if (!gidOk(gid)) throw new Error('Grupo inválido.');
      if (b.acao === 'aprovar') {
        const r = db.pendentes[gid]; if (!r) throw new Error('Esse grupo não está em análise.');
        delete db.pendentes[gid]; r.aprovadoEm = Date.now(); db.grupos[gid] = r; gravarJ(f, db);
        await avisar(gid, r, '🎉 *GRUPO REGISTRADO COM SUCESSO!*\n✅ Aprovado pelo dono do bot.');
      } else if (b.acao === 'registrar') {
        const r = db.pendentes[gid] || novoReg(gid); delete db.pendentes[gid]; r.aprovadoEm = Date.now(); db.grupos[gid] = r; gravarJ(f, db);
        await avisar(gid, r, '🎉 *GRUPO REGISTRADO!*');
      } else if (b.acao === 'renovar') {
        const r = db.grupos[gid]; if (!r) throw new Error('Esse grupo não está registrado.');
        r.renovadoEm = Date.now(); gravarJ(f, db);
      } else if (b.acao === 'recusar' || b.acao === 'remover') {
        const tinha = db.pendentes[gid] || db.grupos[gid]; delete db.pendentes[gid]; delete db.grupos[gid]; gravarJ(f, db);
        if (s && tinha && !b.silencioso) { const cfg = lerCfg(); s.sendMessage(gid, { text: b.acao === 'recusar' ? `❌ *O registro deste grupo foi recusado* pelo dono do ${cfg.nomebot || 'bot'}.${b.motivo ? `\n📝 Motivo: ${String(b.motivo).slice(0, 300)}` : ''}` : `🔐 *O registro deste grupo foi removido.*\nUm adm pode registrar de novo com *${cfg.prefixo || '!'}registrargp*.` }).catch(() => { }); }
      } else throw new Error('Ação inválida.');
      return {};
    },

    /* ---------- comandos bloqueados (para todo mundo) ---------- */
    'GET /api/bloqueioscmd': async () => {
      const gb = lerJ(path.join(DB, 'globalBlocks.json'), { commands: {}, users: {} });
      return { comandos: Object.entries(gb.commands || {}).map(([c, x]) => ({ cmd: c, motivo: x?.reason || '', em: x?.timestamp || null })), pessoas: Object.entries(gb.users || {}).map(([u, x]) => ({ id: u, motivo: x?.reason || '', em: x?.timestamp || null })) };
    },
    'POST /api/bloqueioscmd': async (_q, b) => {
      const f = path.join(DB, 'globalBlocks.json');
      const gb = lerJ(f, { commands: {}, users: {} }); gb.commands = gb.commands || {}; gb.users = gb.users || {};
      const cmd = String(b.cmd || '').toLowerCase().replace(/^[^a-z0-9]+/, '').split(/\s/)[0].slice(0, 40);
      if (!cmd) throw new Error('Escreva o nome do comando.');
      if (b.acao === 'bloquear') gb.commands[cmd] = { reason: String(b.motivo || 'Desativado pelo dono').slice(0, 200), timestamp: Date.now() };
      else if (b.acao === 'liberar') delete gb.commands[cmd];
      else throw new Error('Ação inválida.');
      gravarJ(f, gb);
      return {};
    },

    /* ---------- sub-bots ---------- */
    'GET /api/subbots': async () => {
      try { const SB = await import('../../utils/subBotManager.js'); const r = SB.listSubBots(); return { lista: r.subbots || [] }; } catch (e) { return { lista: [], erro: e.message }; }
    },
    'POST /api/subbots': async (_q, b) => {
      const SB = await import('../../utils/subBotManager.js');
      const id = String(b.id || ''); if (!id) throw new Error('Sub-bot inválido.');
      const r = b.acao === 'reconectar' ? await SB.reconnectSubBot(id) : b.acao === 'remover' ? await SB.removeSubBot(id) : null;
      if (!r) throw new Error('Ação inválida.');
      if (r.success === false) throw new Error(String(r.message || 'Não deu certo.').replace(/^❌\s*/, ''));
      return { msg: String(r.message || 'Pronto.') };
    },

    /* ---------- enviar / transmissão ---------- */
    'POST /api/enviar': async (_q, b) => {
      const jid = paraJid(b.para);
      if (!jid) throw new Error('Número ou grupo inválido.');
      const arq = b.arquivo || (b.imagem ? (String(b.imagem).startsWith('data:') ? b.imagem : `data:image/jpeg;base64,${b.imagem}`) : null);
      const midia = arq ? conteudoMidia(arq, b.nomeArq, b.texto, { voz: !!b.voz }) : null;
      if (arq && !midia) throw new Error('Arquivo inválido.');
      if (!midia && !String(b.texto || '').trim()) throw new Error('Escreva uma mensagem ou escolha um arquivo.');
      if (!sock()) throw new Error('O bot está desconectado.');
      let mentions;
      if (b.marcarTodos && gidOk(jid)) { try { mentions = (await sock().groupMetadata(jid)).participants.map(p => p.id); } catch { } }
      await sock().sendMessage(jid, midia ? { ...midia, mentions } : { text: String(b.texto).slice(0, 6000), mentions });
      if (midia?.audio && String(b.texto || '').trim()) await sock().sendMessage(jid, { text: String(b.texto).slice(0, 6000), mentions });
      return { para: jid };
    },

    /* ---------- agendados ---------- */
    'GET /api/agenda': async () => {
      const g = global.__astaPainelGrupos?.g || {};
      return { itens: lerAgenda().sort((a, b) => a.quando - b.quando).map(i => ({ ...i, paraNome: i.para === 'todos' ? 'Todos os grupos' : (g[i.para]?.subject || (gidOk(i.para) ? 'Grupo' : '+' + numDe(i.para))) })) };
    },
    'POST /api/agenda': async (_q, b) => {
      const quando = Number(b.quando);
      if (!Number.isFinite(quando) || quando < Date.now() - 60_000) throw new Error('Escolha uma data e hora no futuro.');
      const para = b.para === 'todos' ? 'todos' : paraJid(b.para);
      if (!para) throw new Error('Destino inválido.');
      const texto = String(b.texto || '').trim().slice(0, 6000);
      const im = b64(b.imagem);
      if (!texto && !im) throw new Error('Escreva a mensagem ou escolha uma imagem.');
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      let imagem = null;
      if (im) { fs.mkdirSync(AGENDA_IMG, { recursive: true }); imagem = `${id}.jpg`; fs.writeFileSync(path.join(AGENDA_IMG, imagem), await sharp(im).rotate().jpeg({ quality: 88 }).toBuffer()); }
      const lista = lerAgenda();
      if (lista.length >= 200) throw new Error('Limite de 200 agendamentos.');
      lista.push({ id, para, texto, imagem, quando, repetir: ['diario', 'semanal', 'hora'].includes(b.repetir) ? b.repetir : 'nao', marcarTodos: !!b.marcarTodos, criado: Date.now() });
      gravarJ(AGENDA, lista);
      return { id };
    },
    'POST /api/agenda/apagar': async (_q, b) => {
      const lista = lerAgenda(); const it = lista.find(i => i.id === b.id);
      if (!it) throw new Error('Agendamento não encontrado.');
      if (it.imagem) { try { fs.unlinkSync(path.join(AGENDA_IMG, it.imagem)); } catch { } }
      gravarJ(AGENDA, lista.filter(i => i.id !== b.id));
      return {};
    },
    'POST /api/agenda/agora': async (_q, b) => {
      const lista = lerAgenda(); const it = lista.find(i => i.id === b.id);
      if (!it) throw new Error('Agendamento não encontrado.');
      it.quando = Date.now() - 1000; gravarJ(AGENDA, lista); await rodarAgenda();
      return {};
    },

    /* ---------- subdonos ---------- */
    /* ---------- economia ---------- */
    'GET /api/economia': async (q) => {
      const DBm = await import('../../utils/database.js');
      const eco = DBm.loadEconomy(); const us = eco.users || {};
      const busca = String(q.get('q') || '').replace(/\D/g, '');
      const IDENT = await import('../../utils/identidade.js');
      const lista = Object.entries(us).map(([id, u]) => ({ id, nome: (() => { const n = NM.nomeDe(id); return n && /[\p{L}\p{N}]/u.test(n) ? n : null; })(), numero: IDENT.pnDe(id) || numDe(id), lid: /@lid$/.test(id) && !IDENT.pnDe(id), carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0, nivel: u.level || 0, trabalho: u.job || null }))
        .map(x => ({ ...x, total: x.carteira + x.banco })).filter(x => !busca || x.numero.includes(busca)).sort((a, b) => b.total - a.total);
      return { pessoas: Object.keys(us).length, totalMoedas: lista.reduce((a, x) => a + x.total, 0), itens: lista.slice(0, 100), loja: Object.keys(eco.shop || {}).length };
    },
    'POST /api/economia': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      // aceita 1.000.000 · 2kk · -500 · 3m · 1b (antes "1.000.000" dava "valor inválido")
      const txtV = String(b.valor ?? '').trim(), neg = /^-/.test(txtV);
      const v0 = ECO.lerValor(txtV.replace(/^[-+]/, ''));
      if (!v0) throw new Error('Valor inválido. Ex.: 5000 · 1.000.000 · 2kk · 3m · -500');
      if (v0 > ECO.MAX_VALOR) throw new Error('Máximo de 1 quatrilhão por vez.');
      const v = neg ? -v0 : v0;
      const eco = DBm.loadEconomy();
      let id = b.id;
      if (!id) { const d = String(b.numero || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Número inválido.'); const n = d.length <= 11 ? '55' + d : d; id = `${n}@s.whatsapp.net`; }
      // getEcoUser acha a conta certa (LID ou número, com ou sem o 9) e junta contas repetidas
      const u = DBm.getEcoUser(eco, id);
      const campo = b.onde === 'banco' ? 'bank' : 'wallet';
      u[campo] = Math.max(0, (Number(u[campo]) || 0) + v);
      // dinheiro dado pelo dono direto no banco aumenta o limite do banco junto (senão o banco fica "cheio")
      if (campo === 'bank' && v > 0) u.bankExtra = (Number(u.bankExtra) || 0) + v;
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      return { carteira: u.wallet, banco: u.bank };
    },

    /* ---------- ECONOMIA COMPLETA (página nova) ---------- */
    'GET /api/eco/resumo': async () => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy(); const us = eco.users || {};
      const pessoas = Object.entries(us).map(([id, u]) => {
        const p = ECO.quem(id), inv = ECO.valorInvestido(u), d = Number(u.divida?.valor) || 0;
        return { id, num: p.num, nome: p.nome, carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0, investido: inv, divida: d, negativado: !!u.divida?.negativado, vence: u.divida?.vence || null, cobrancas: u.divida?.cobrancas || 0, ultimaCobranca: u.divida?.ultimaCobranca || null, nivel: u.level || 0, total: (Number(u.wallet) || 0) + (Number(u.bank) || 0) + inv - d };
      });
      const soma = (f) => pessoas.reduce((a, x) => a + f(x), 0);
      const totais = { carteiras: soma(x => Math.max(0, x.carteira)), bancos: soma(x => Math.max(0, x.banco)), investido: soma(x => x.investido), dividas: soma(x => x.divida), jogadores: pessoas.length, devedores: pessoas.filter(x => x.divida > 0).length, negativados: pessoas.filter(x => x.negativado).length, tesouro: Number(eco.treasury) || 0 };
      totais.total = totais.carteiras + totais.bancos;
      // série: até 14 dias, no máximo 700 pontos
      let serie = ECO.serie().filter(p => p.t >= Date.now() - 14 * 864e5);
      if (serie.length > 700) { const passo = Math.ceil(serie.length / 700); serie = serie.filter((_, i) => i % passo === 0 || i === serie.length - 1); }
      const ultimos = ECO.recentes(400);
      const porCmd = {}; for (const m of ultimos) { if (m.campo === 'divida' || Date.now() - m.t > 864e5) continue; const c = porCmd[m.cmd] || (porCmd[m.cmd] = { cmd: m.cmd, entrou: 0, saiu: 0, n: 0 }); c.n++; if (m.delta > 0) c.entrou += m.delta; else c.saiu -= m.delta; }
      const mercado = ECO.cotacoes().map(q => ({ ...q, hist: (ECO.historico(q.k, '24h')).filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 96)) === 0 || i === a.length - 1) }));
      return {
        totais, hoje: ECO.resumoHoje(), serie, mercado, inflacao: { ...ECO.inflacaoInfo(), hist: ECO.inflacaoInfo().hist.slice(-336) },
        ricos: [...pessoas].sort((a, b) => b.total - a.total).slice(0, 15),
        devedores: pessoas.filter(x => x.divida > 0).sort((a, b) => b.divida - a.divida).slice(0, 30),
        investidores: pessoas.filter(x => x.investido > 0).sort((a, b) => b.investido - a.investido).slice(0, 10),
        recentes: ultimos.slice(0, 150), porCmd: Object.values(porCmd).sort((a, b) => (b.entrou + b.saiu) - (a.entrou + a.saiu)).slice(0, 10),
        cfg: ECO.cfg(), padrao: ECO.PADRAO, loja: Object.keys(eco.shop || {}).length,
        ...(await (async () => { try { const EMPm = await import('../utils/empresas.js'); const __nomeDono = (id) => { const p = ECO.quem(id) || {}; return p.nome || (/^\d{10,13}$/.test(String(p.num || '')) ? '+' + p.num : 'um jogador'); }; const nb = EMPm.empresasNaBolsa(eco).map(x => ({ ...x, dono: __nomeDono(x.donoId) })); const fora = Object.entries(us).filter(([, u]) => u?.empresa && !u.empresa.acoes).map(([id, u]) => ({ donoId: id, dono: __nomeDono(id), nome: u.empresa.nome, emoji: EMPm.TIPOS[u.empresa.tipo]?.emoji || '🏢', tipoNome: EMPm.TIPOS[u.empresa.tipo]?.nome || u.empresa.tipo, nivel: u.empresa.nivel || 1, lucroHora: EMPm.lucroHora(u.empresa), banco: EMPm.ehBanco(u.empresa) })).sort((a, b) => b.lucroHora - a.lucroHora); const bancosLista = Object.entries(us).filter(([, u]) => EMPm.ehBanco(u?.empresa)).map(([id, u]) => ({ donoId: id, nome: u.empresa.nome, dono: __nomeDono(id), emoji: EMPm.TIPOS[u.empresa.tipo]?.emoji || '🏦' })); return { bancosLista, empresasBolsa: nb, empresasFora: fora, minimoIpoBanco: EMPm.minimoIpoBanco?.() || 1e8 }; } catch { return { bancosLista: [], empresasBolsa: [], empresasFora: [] }; } })())
      };
    },
    'GET /api/eco/movimentos': async (q) => {
      const ECO = await import('../utils/economiaPro.js');
      return { itens: ECO.movimentos({ dia: q.get('dia') || undefined, dias: Math.min(90, Number(q.get('dias')) || 1), busca: q.get('busca') || '', cmd: q.get('cmd') || '', id: q.get('id') || '', limite: 800 }) };
    },
    'GET /api/eco/pessoas': async (q) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy(); const b = String(q.get('q') || '').toLowerCase(); const ord = q.get('ordem') || 'total';
      let l = Object.entries(eco.users || {}).map(([id, u]) => { const p = ECO.quem(id), inv = ECO.valorInvestido(u), d = Number(u.divida?.valor) || 0; return { id, num: p.num, nome: p.nome, carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0, investido: inv, divida: d, negativado: !!u.divida?.negativado, nivel: u.level || 0, trabalho: u.job || null, total: (Number(u.wallet) || 0) + (Number(u.bank) || 0) + inv - d }; });
      if (b) { const sa = (v) => String(v || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), bb = sa(b).replace(/^\+/, '').trim(); l = l.filter(x => [x.nome, x.num, x.id].some(v => sa(v).includes(bb))); }
      l.sort((x, y) => (y[ord] ?? 0) - (x[ord] ?? 0));
      return { total: l.length, itens: l.slice(0, 300) };
    },
    'GET /api/eco/pessoa': async (q) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy(); const id = String(q.get('id') || '');
      const u = eco.users?.[id]; if (!u) throw new Error('Conta não encontrada.');
      const p = ECO.quem(id);
      let contasJog = []; try { const EMPm = await import('../utils/empresas.js'); contasJog = Object.entries(eco.users || {}).filter(([k, d]) => k !== id && EMPm.ehBanco(d?.empresa)).map(([k, d]) => ({ donoId: k, nome: d.empresa.nome, saldo: Math.floor(d.empresa.banco?.depositos?.[id] || 0) })); } catch { }
      return { contasJog, id, num: p.num, nome: p.nome, carteira: u.wallet || 0, banco: u.bank || 0, limiteBanco: 10000 + (Number(u.bankExtra) || 0), nivel: u.level || 0, xp: u.xp || 0, trabalho: u.job || null, divida: u.divida || null, limiteEmprestimo: ECO.limiteEmprestimo(u), investimentos: ECO.carteiraInvest(u), investido: ECO.valorInvestido(u), movimentos: ECO.movimentos({ id, dias: 30, limite: 200 }), cassino: u.cassino ? { n: u.cassino.n || 0, apostado: u.cassino.apostado || 0, pago: u.cassino.pago || 0, maior: u.cassino.maior || 0 } : null };
    },
    'POST /api/eco/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy();
      let id = b.id;
      if (!id) { const d = String(b.numero || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Número inválido.'); id = `${d.length <= 11 ? '55' + d : d}@s.whatsapp.net`; }
      const u = DBm.getEcoUser(eco, id);
      // dinheiro num banco de jogador (conta do cliente nesse banco)
      if (String(b.onde || '').startsWith('empbanco:') && ['dar', 'tirar', 'definir'].includes(b.acao)) {
        const EMPm = await import('../utils/empresas.js'); const donoId = String(b.onde).slice(9); const dono = eco.users?.[donoId];
        if (!EMPm.ehBanco(dono?.empresa)) throw new Error('Esse banco não existe mais.');
        const chave = Object.keys(eco.users).find(k => eco.users[k] === u) || id; if (chave === donoId) throw new Error('O dono não pode ter conta no próprio banco.');
        const dep = dono.empresa.banco.depositos = dono.empresa.banco.depositos || {}; const atual = Math.floor(dep[chave] || 0);
        const v = String(b.valor).trim() === '0' ? 0 : ECO.lerValor(String(b.valor ?? '').replace(/^[-+]/, ''), atual); if (!(v >= 0 && Number.isFinite(v))) throw new Error('Valor inválido. Ex.: 5000 · 2kk');
        const novo = b.acao === 'dar' ? atual + v : b.acao === 'tirar' ? Math.max(0, atual - v) : v;
        if (novo > 0) dep[chave] = novo; else delete dep[chave];
        u.contasBanco = [...new Set([...(u.contasBanco || []), donoId])];
        ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
        return { msg: `${b.acao === 'dar' ? '+' + ECO.fmt(v) + ' no' : b.acao === 'tirar' ? '-' + ECO.fmt(v) + ' do' : 'Saldo definido no'} ${dono.empresa.nome}: agora ${ECO.fmt(novo)}`, carteira: u.wallet, banco: u.bank, divida: u.divida?.valor || 0 };
      }
      const campo = b.onde === 'banco' ? 'bank' : 'wallet';
      const v = ['dar', 'tirar', 'definir', 'divida'].includes(b.acao) ? ECO.lerValor(String(b.valor ?? '').replace(/^[-+]/, ''), Number(u[campo]) || 0) : 0;
      if (['dar', 'tirar', 'definir', 'divida'].includes(b.acao) && !(v >= 0 && Number.isFinite(v)) && !(b.acao === 'definir' && String(b.valor).trim() === '0')) throw new Error('Valor inválido. Ex.: 5000 · 1.000.000 · 2kk · 3m · 1b');
      if (v > ECO.MAX_VALOR) throw new Error('Máximo de 1 quatrilhão por vez.');
      let msg = 'Pronto';
      if (b.acao === 'dar') { u[campo] = (Number(u[campo]) || 0) + v; if (campo === 'bank') u.bankExtra = (Number(u.bankExtra) || 0) + v; msg = `+${ECO.fmt(v)} na ${campo === 'bank' ? 'conta do banco' : 'carteira'}`; }
      else if (b.acao === 'tirar') { u[campo] = Math.max(0, (Number(u[campo]) || 0) - v); msg = `-${ECO.fmt(v)} da ${campo === 'bank' ? 'conta do banco' : 'carteira'}`; }
      else if (b.acao === 'definir') { const nv = String(b.valor).trim() === '0' ? 0 : v; u[campo] = nv; if (campo === 'bank' && nv > 10000) u.bankExtra = Math.max(Number(u.bankExtra) || 0, nv - 10000); msg = `${campo === 'bank' ? 'Banco' : 'Carteira'} = ${ECO.fmt(nv)}`; }
      else if (b.acao === 'zerar') { u.wallet = 0; u.bank = 0; msg = 'Carteira e banco zerados'; }
      else if (b.acao === 'perdoar') { ECO.limparNome(u); msg = 'Dívida perdoada — nome limpo'; }
      else if (b.acao === 'negativar') { if (!(u.divida?.valor > 0)) throw new Error('Essa pessoa não tem dívida.'); u.divida.negativado = true; u.divida.negativadoEm = Date.now(); msg = 'Pessoa negativada'; }
      else if (b.acao === 'divida') { if (!v) throw new Error('Valor inválido.'); u.divida = { valor: (Number(u.divida?.valor) || 0) + v, tomado: (Number(u.divida?.tomado) || 0), desde: u.divida?.desde || Date.now(), ultimaJuros: Date.now(), vence: Date.now() + ECO.cfg().prazoDias * 864e5, negativado: !!u.divida?.negativado, jurosDia: ECO.cfg().jurosDia }; msg = `Dívida +${ECO.fmt(v)}`; }
      else if (b.acao === 'cobrar') {
        if (!(u.divida?.valor > 0)) throw new Error('Essa pessoa não deve nada.');
        ECO.aplicarJuros(u); const n = ECO.registrarCobranca(u); const sock = global.__nazunaSock;
        if (!sock?.user) throw new Error('O bot não está conectado ao WhatsApp agora.');
        const P = global.__astaPrefixoAtual || '.'; const txt = ECO.textoCobranca(u, (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })());
        try { const BM = await import('../utils/buttonMenu.js'); await BM.sendButtons(sock, id, { text: txt, footer: '★彡 ASTA MD 彡★ · cobrança', buttons: [BM.quickReply('💳 Pagar tudo', `${P}pagardivida tudo`), BM.quickReply('💵 Pagar uma parte', `${P}pagardivida`), BM.quickReply('📋 Ver minha dívida', `${P}divida`)] }); }
        catch { await sock.sendMessage(id, { text: `${txt}\n\n💡 ${P}pagardivida tudo` }); }
        msg = `Cobrança enviada no privado (${n}ª)`;
      }
      else if (b.acao === 'cobrarGrupos') {
        if (!(u.divida?.valor > 0)) throw new Error('Essa pessoa não deve nada.');
        const sock = global.__nazunaSock; if (!sock?.user) throw new Error('O bot não está conectado ao WhatsApp agora.');
        ECO.aplicarJuros(u); const COB = await import('../utils/cobranca.js');
        const gs = await COB.cobrarPessoaNosGrupos(sock, id, u, { prefixo: global.__astaPrefixoAtual || '.', nomeBot: (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })() });
        if (!gs.length) throw new Error('Essa pessoa não está em nenhum grupo com o bot (ou os grupos desligaram as cobranças).');
        msg = `Cobrando em ${gs.length} grupo(s): ${gs.slice(0, 5).map(g => g.subject).join(', ')}${gs.length > 5 ? '…' : ''}`;
      }
      else if (b.acao === 'penhorar') { ECO.aplicarJuros(u); const r = ECO.penhorar(u); msg = r.quitou ? `Penhora: ${ECO.fmt(r.pago)} recuperados — dívida quitada` : `Penhora: ${ECO.fmt(r.pago)} recuperados — ainda deve ${ECO.fmt(r.resta)}`; try { await global.__nazunaSock?.sendMessage(id, { text: `⚖️ *SEUS BENS FORAM PENHORADOS*\n\nO dono cobrou sua dívida à força.\n💸 Levado: *${ECO.fmt(r.pago)}*\n${r.quitou ? '✅ Dívida quitada. Nome limpo!' : `💳 Ainda deve: *${ECO.fmt(r.resta)}*`}` }); } catch { } }
      else if (b.acao === 'resgatarTudo') { let tot = 0; for (const k of Object.keys(u.carteiraInvest || {})) { try { tot += ECO.resgatar(u, k, 'tudo').liquido; } catch { } } msg = `Investimentos vendidos: +${ECO.fmt(tot)} na carteira`; }
      else throw new Error('Ação inválida.');
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      return { msg, carteira: u.wallet, banco: u.bank, divida: u.divida?.valor || 0 };
    },
    'POST /api/eco/config': async (_q, b) => {
      const ECO = await import('../utils/economiaPro.js');
      const P = ECO.PADRAO; const k = String(b.chave || '');
      if (!(k in P)) throw new Error('Opção inválida.');
      let v = b.valor;
      if (typeof P[k] === 'boolean') v = !!v;
      else if (typeof P[k] === 'number') { v = Number(String(v).replace(',', '.')); if (!Number.isFinite(v) || v < 0 || v > 1e12) throw new Error('Número inválido.'); }
      else if (Array.isArray(P[k])) v = String(v || '').split(/[\s,]+/).map(x => x.trim().toLowerCase().replace(/^[^a-z0-9]+/, '')).filter(Boolean).slice(0, 60);
      return { cfg: ECO.salvarCfg({ [k]: v }) };
    },
    'GET /api/eco/iabolsa': async () => (await import('../utils/iaBolsa.js')).painel(),
    'POST /api/eco/iabolsa': async (_q, b) => { const IA = await import('../utils/iaBolsa.js'); if (b.acao === 'conferir') { const x = IA.conferir(); return { ...IA.painel(), msg: x.consertos ? `Consertei: ${x.txt}` : 'Conferi todos os gráficos: está tudo certo' }; } if (!(b.k in IA.PADRAO)) throw new Error('Ajuste inválido.'); IA.salvarCfg({ [b.k]: b.v }); return { ...IA.painel(), msg: 'Salvo' }; },
    'GET /api/eco/mercado': async (q) => {
      const ECO = await import('../utils/economiaPro.js');
      const k = ECO.acharAtivo(q.get('k')) || q.get('k') || 'USD';
      let h = ECO.historico(k, q.get('periodo') || '24h');
      if (h.length > 400) { const p = Math.ceil(h.length / 400); h = h.filter((_, i) => i % p === 0 || i === h.length - 1); }
      let ia = null; try { ia = (await import('../utils/iaBolsa.js')).lerAtivo(k); } catch { }
      return { k, hist: h, cotacoes: ECO.cotacoes(), ia };
    },

    /* ---------- ECONOMIA: análises (concentração, horários, fluxo, grupos) ---------- */
    'GET /api/eco/analise': async () => {
      // fica 15 s em memória: o painel pede isso a cada mudança e ler 7 dias de registro custa
      const C_ = global.__astaEcoAnalise; if (C_ && Date.now() - C_.t < 15000) return C_.r;
      const r_ = await (async () => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy();
      const vals = Object.values(eco.users || {}).map(u => Math.max(0, (Number(u.wallet) || 0) + (Number(u.bank) || 0) + ECO.valorInvestido(u))).sort((a, b) => a - b);
      const n = vals.length, soma = vals.reduce((a, b) => a + b, 0) || 1;
      let gini = 0; if (n > 1) { let acc = 0; vals.forEach((v, i) => { acc += (2 * (i + 1) - n - 1) * v; }); gini = acc / (n * soma); }
      const topPct = (p) => { const k = Math.max(1, Math.ceil(n * p)); return vals.slice(-k).reduce((a, b) => a + b, 0) / soma * 100; };
      const faixas = [['0', 0, 1], ['1–1 mil', 1, 1e3], ['1 mil–100 mil', 1e3, 1e5], ['100 mil–10 mi', 1e5, 1e7], ['10 mi–1 bi', 1e7, 1e9], ['1 bi+', 1e9, Infinity]].map(([nome, a, b]) => ({ nome, n: vals.filter(v => v >= a && v < b).length }));
      const movs = ECO.movimentos({ dias: 7, limite: 20000 });
      const calor = Array.from({ length: 7 }, () => Array(24).fill(0));
      const hojeD = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
      const fluxo = Array.from({ length: 24 }, () => ({ ent: 0, sai: 0 }));
      const porGrupo = {}, porPessoa = {};
      for (const m of movs) {
        const d = new Date(m.t); const dl = new Date(d.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
        calor[dl.getDay()][dl.getHours()]++;
        if (m.campo === 'divida') continue;
        if (d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) === hojeD) {
          if (m.delta > 0) fluxo[dl.getHours()].ent += m.delta; else fluxo[dl.getHours()].sai -= m.delta;
          const p = porPessoa[m.id] || (porPessoa[m.id] = { id: m.id, nome: m.nome, num: m.num, saldo: 0, n: 0 }); p.saldo += m.delta; p.n++;
        }
        if (m.grupo) { const g = porGrupo[m.grupo] || (porGrupo[m.grupo] = { id: m.grupo, nome: m.grupoNome || 'Grupo', volume: 0, n: 0, pessoas: new Set() }); g.volume += Math.abs(m.delta); g.n++; g.pessoas.add(m.id); }
      }
      const pp = Object.values(porPessoa);
      return {
        gini, top1: topPct(0.01), top10: topPct(0.1), metade: (() => { const k = Math.floor(n / 2); return vals.slice(0, k).reduce((a, b) => a + b, 0) / soma * 100; })(), jogadores: n, faixas, calor, fluxo,
        ganhadores: [...pp].sort((a, b) => b.saldo - a.saldo).filter(x => x.saldo > 0).slice(0, 8),
        perdedores: [...pp].sort((a, b) => a.saldo - b.saldo).filter(x => x.saldo < 0).slice(0, 8),
        grupos: Object.values(porGrupo).map(g => ({ ...g, pessoas: g.pessoas.size })).sort((a, b) => b.volume - a.volume).slice(0, 10)
      };
      })();
      global.__astaEcoAnalise = { t: Date.now(), r: r_ }; return r_;
    },
    /* ações em massa do "banco central" */
    'POST /api/eco/massa': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const eco = DBm.loadEconomy(); const us = Object.values(eco.users || {});
      const campo = b.onde === 'banco' ? 'bank' : 'wallet';
      let msg;
      if (b.acao === 'darTodos') {
        const v = ECO.lerValor(String(b.valor || '')); if (!(v > 0)) throw new Error('Valor inválido.'); if (v > ECO.MAX_VALOR) throw new Error('Valor alto demais.');
        if (String(b.onde || '').startsWith('empbanco:')) {
          const EMPm = await import('../utils/empresas.js'); const donoId = String(b.onde).slice(9); const dono = eco.users?.[donoId]; if (!EMPm.ehBanco(dono?.empresa)) throw new Error('Esse banco não existe mais.');
          const dep = dono.empresa.banco.depositos = dono.empresa.banco.depositos || {}; let n = 0;
          for (const [k, u] of Object.entries(eco.users || {})) { if (k === donoId) continue; dep[k] = (dep[k] || 0) + v; u.contasBanco = [...new Set([...(u.contasBanco || []), donoId])]; n++; }
          msg = `+${ECO.fmt(v)} no ${dono.empresa.nome} para ${n} pessoa(s)`;
        } else {
          for (const u of us) { u[campo] = (Number(u[campo]) || 0) + v; if (campo === 'bank') u.bankExtra = (Number(u.bankExtra) || 0) + v; }
          msg = `+${ECO.fmt(v)} para ${us.length} pessoa(s) ${campo === 'bank' ? 'no banco do bot' : 'na carteira'}`;
        }
      } else if (b.acao === 'imposto') {
        const p = Number(String(b.pct || '').replace(',', '.')); if (!(p > 0 && p <= 100)) throw new Error('Porcentagem de 0,1 a 100.');
        const minimo = ECO.lerValor(String(b.minimo || '')) || 0; let tot = 0, quem = 0;
        for (const u of us) { const atual = Number(u[campo]) || 0; if (atual <= minimo) continue; const t = Math.floor((atual - minimo) * p / 100); if (t > 0) { u[campo] = atual - t; tot += t; quem++; } }
        eco.treasury = (Number(eco.treasury) || 0) + tot;
        msg = `Imposto de ${String(p).replace('.', ',')}% cobrado de ${quem} pessoa(s): ${ECO.fmt(tot)} foi para o tesouro`;
      } else if (b.acao === 'cobrarTodosGrupos') {
        const sock = global.__nazunaSock; if (!sock?.user) throw new Error('O bot não está conectado ao WhatsApp agora.');
        const COB = await import('../utils/cobranca.js');
        const r = await COB.cobrarTodosNosGrupos(sock, eco, { prefixo: global.__astaPrefixoAtual || '.', nomeBot: (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })() });
        if (!r.grupos) throw new Error('Nenhum devedor está em grupos com o bot (ou os grupos desligaram as cobranças).');
        msg = `Cobrando ${r.devedores} devedor(es) em ${r.grupos} grupo(s), um grupo de cada vez`;
      } else if (b.acao === 'cobrarTodos') {
        const sock = global.__nazunaSock; if (!sock?.user) throw new Error('O bot não está conectado ao WhatsApp agora.');
        const P = global.__astaPrefixoAtual || '.'; const BM = await import('../utils/buttonMenu.js');
        const lista = Object.entries(eco.users || {}).filter(([, u]) => { ECO.aplicarJuros(u); return u?.divida?.valor > 0; }).slice(0, 60);
        lista.forEach(([, u]) => ECO.registrarCobranca(u));
        (async () => { for (const [id, u] of lista) { const txt = ECO.textoCobranca(u, (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })()); try { await BM.sendButtons(sock, id, { text: txt, footer: '★彡 ASTA MD 彡★ · cobrança', buttons: [BM.quickReply('💳 Pagar tudo', `${P}pagardivida tudo`), BM.quickReply('💵 Pagar uma parte', `${P}pagardivida`)] }); } catch { try { await sock.sendMessage(id, { text: txt }); } catch { } } await new Promise(r => setTimeout(r, 2500)); } })();
        msg = `Cobrando ${lista.length} devedor(es) no privado (uns segundos entre cada um)`;
      } else if (b.acao === 'perdoarTodos') {
        let q = 0; for (const u of us) if (u.divida?.valor > 0) { ECO.limparNome(u); q++; }
        msg = `${q} dívida(s) perdoada(s)`;
      } else throw new Error('Ação inválida.');
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web) · em massa' }, () => DBm.saveEconomy(eco));
      return { msg };
    },
    /* ---------- BACKUPS AUTOMÁTICOS ---------- */
    'GET /api/backups': async () => { const B = await import('../utils/backupAuto.js'); return { cfg: B.cfg(), lista: B.listar() }; },
    'POST /api/backups/acao': async (_q, b) => {
      const B = await import('../utils/backupAuto.js');
      if (b.acao === 'fazer') { const r = B.fazer('manual'); return { msg: `Backup feito: ${r.n} arquivo(s)` }; }
      if (b.acao === 'restaurar') { const r = B.restaurar(b.nome); return { msg: `${r.restaurados} arquivo(s) restaurados. Antes, guardei o estado atual em ${r.copiaSeguranca}. Reinicie o bot para tudo recarregar.` }; }
      if (b.acao === 'apagar') { B.apagar(b.nome); return { msg: 'Backup apagado' }; }
      if (b.acao === 'config') { const p = {}; if ('ligado' in b) p.ligado = !!b.ligado; if ('guardar' in b) { const n = Number(b.guardar); if (!(n >= 1 && n <= 60)) throw new Error('Guardar de 1 a 60 backups.'); p.guardar = n; } if ('hora' in b) { const n = Number(b.hora); if (!(n >= 0 && n <= 23)) throw new Error('Hora de 0 a 23.'); p.hora = n; } return { cfg: B.salvarCfg(p) }; }
      throw new Error('Ação inválida.');
    },
    /* ---------- INVESTIMENTOS (todas as pessoas) ---------- */
    'GET /api/eco/investimentos': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const PORT = await import('../utils/portfolio.js');
      const eco = DBm.loadEconomy(); const pessoas = []; const porAtivo = {}; const classes = {};
      for (const id of Object.keys(eco.users || {})) {
        const p = PORT.portfolio(eco, id); if (!p || !(p.total > 0)) continue;
        for (const [n, v, cor] of p.alocacao) { const c = classes[n] || (classes[n] = { n, v: 0, cor, pessoas: 0 }); c.v += v; c.pessoas++; }
        for (const x of p.bolsa) { const a = porAtivo[x.k] || (porAtivo[x.k] = { k: x.k, nome: x.nome, valor: 0, custo: 0, pessoas: 0 }); a.valor += x.atual; a.custo += x.custo; a.pessoas++; }
        const s = PORT.serieDe(id, '7d'); const v7 = s.length > 1 && s[0][1] ? (p.total / s[0][1] - 1) * 100 : null;
        pessoas.push({ id, nome: p.nome, num: p.num, total: p.total, patrimonio: p.dinheiro?.total ?? p.patrimonio, lucro: (p.lucroBolsa || 0) + (p.lucroCotas || 0) + (p.poupanca?.rendeu || 0), pctBolsa: p.custoBolsa ? ((p.custoBolsa + p.lucroBolsa) / p.custoBolsa - 1) * 100 : null, var7d: v7, aloc: p.alocacao, spark: s.slice(-40).map(x => x[1]) });
      }
      // soma de todo mundo ao longo do tempo
      const agg = {}; for (const pp of pessoas) for (const [t, v] of PORT.serieDe(pp.id, '7d')) { const k = Math.round(t / 9e5) * 9e5; agg[k] = (agg[k] || 0) + v; }
      const serie = Object.entries(agg).map(([t, v]) => [+t, v]).sort((a, b) => a[0] - b[0]);
      const total = pessoas.reduce((a, x) => a + x.total, 0), lucro = pessoas.reduce((a, x) => a + x.lucro, 0);
      return { total, lucro, n: pessoas.length, classes: Object.values(classes).sort((a, b) => b.v - a.v), ativos: Object.values(porAtivo).sort((a, b) => b.valor - a.valor), pessoas: pessoas.sort((a, b) => b.total - a.total), serie, taxa: ECO.cfg().taxaInvestPct };
    },
    'GET /api/eco/investimentos/pessoa': async (q) => {
      const DBm = await import('../../utils/database.js'); const PORT = await import('../utils/portfolio.js'); const LP = await import('../utils/linkPublico.js');
      const eco = DBm.loadEconomy(); const id = q.get('id'); const p = PORT.portfolio(eco, id); if (!p) throw new Error('Pessoa não encontrada.');
      const per = ['24h', '7d', '30d'].includes(q.get('p')) ? q.get('p') : '7d';
      return { ...p, serie: PORT.serieDe(id, per), operacoes: PORT.operacoes(id), link: LP.link() ? LP.linkCarteira(LP.link(), id) : null };
    },
    /* ---------- EMPRESAS, BOLSA DOS JOGADORES E BANCOS ---------- */
    'GET /api/eco/empresas': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const l = []; const BEm = await import('../utils/bolsaEmp.js'); BEm.garantirTickers(eco);
      for (const [id, u] of Object.entries(eco.users || {})) {
        if (!u?.empresa) continue; const pq = ECO.quem(id); const todas = EMP.todasDe(u);
        for (let n = 0; n < todas.length; n++) { const e = EMP.atualizar(todas[n]); const banco = EMP.ehBanco(e) ? EMP.atualizarBanco(e) : null;
        l.push({ id, n, chave: `${id}|${n}`, foraDaBolsa: !!e.foraDaBolsa, qtdDono: todas.length, venda: e.venda ? { preco: e.venda.preco, cod: e.venda.cod } : null, leilao: e.leilao ? { fim: e.leilao.fim, minimo: e.leilao.minimo, lances: e.leilao.lances.length, maior: e.leilao.lances.at(-1)?.v || 0 } : null, dono: pq.nome, num: pq.num, nome: e.nome, tipo: e.tipo, emoji: EMP.TIPOS[e.tipo]?.emoji, tipoNome: EMP.TIPOS[e.tipo]?.nome, nivel: e.nivel, caixa: e.caixa || 0, lucroHora: EMP.lucroHora(e), valor: EMP.valorEmpresa(e), investido: e.investido, coletado: e.coletado || 0, funcionarios: (e.funcionarios || []).length,
          impostoPago: e.impostoPago || 0, impostoDevido: EMP.alvaraDevido(e), aliquota: EMP.aliquota(e), bolsa: e.acoes ? { ...((() => { try { const x = BEm.indicadores({ donoId: EMP.chaveEmp(id, u, e), u, e }); return { ticker: x.ticker, var24h: x.var24h, yield7d: x.yield7d, humorTxt: x.humorTxt, pagaEmDias: x.pagaEmDias, volume24h: x.volume24h }; } catch { return {}; } })()), preco: EMP.precoCota(e), justo: EMP.valorJustoCota(e), aVenda: e.acoes.aVenda || 0, noMercado: EMP.cotasNoMercado(e), socios: Object.keys(e.acoes.donos || {}).length, hist: (e.acoes.hist || []).slice(-60) } : null,
          banco: banco ? { juros: banco.banco.juros, depositos: EMP.totalDepositos(banco), capacidade: EMP.capacidadeBanco(banco), clientes: Object.keys(banco.banco.depositos || {}).length, semLiquidez: !!banco.banco.semLiquidez } : null }); }
      }
      DBm.saveEconomy(eco);
      return { cfgEmp: EMP.cfgEmp(), padraoEmp: EMP.PADRAO_EMP, impostoEmp: EMP.estadoImpostoEmp(), minimoIpoBanco: EMP.minimoIpoBanco(), empresas: l.sort((a, b) => b.valor - a.valor), tipos: Object.entries(EMP.TIPOS).map(([k, t]) => ({ k, ...t, custo: EMP.custo(k) })), regras: { maxPublico: EMP.MAX_PUBLICO, variacaoDia: EMP.VARIACAO_DIA, jurosMax: EMP.JUROS_MAX } };
    },
    'POST /api/eco/empresas/config': async (_q, b) => {
      const EMP = await import('../utils/empresas.js'); const P = EMP.PADRAO_EMP; const k = String(b.chave || ''); let v = b.valor;
      if (!(k in P)) throw new Error('Opção inválida.');
      if (typeof P[k] === 'boolean') v = !!v; else { { const t = String(v).trim(); v = /,/.test(t) || /\.\d{3}(\.|$)/.test(t) ? Number(t.replace(/\./g, '').replace(',', '.')) : Number(t); } if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); }
      return { cfg: EMP.salvarCfgEmp({ [k]: v }) };
    },
    /* ---------- ASTABANK: o banco central do bot ---------- */
    'GET /api/astabank': async (q) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js'); const TES = await import('../utils/tesouro.js'); const BAPP = await import('../utils/bancoApp.js'); const IMP = await import('../utils/impostos.js'); const CBk = await import('../utils/cartoesBanco.js');
      const dias = Math.min(90, Math.max(1, Number(q.get('dias')) || 30)); const eco = DBm.loadEconomy(); const nm = (x) => NOME(x);
      let contas = 0, carteiras = 0, clientes = 0, dividas = 0, devedores = 0, impPessoas = 0; const corr = [], emps = [], bancos = [];
      for (const [id, u] of Object.entries(eco.users || {})) {
        const b = Number(u?.bank) || 0, w = Number(u?.wallet) || 0; contas += b; carteiras += w; if (b > 0) { clientes++; corr.push({ id, nome: nm(id), banco: b, carteira: w, score: ECO.scoreDe(u) }); }
        const dv = Number(u?.divida?.valor) || 0; if (dv > 0) { dividas += dv; devedores++; } impPessoas += IMP.restante(u);
        if (u?.empresa) { const e = EMP.atualizar(u.empresa); emps.push({ id, dono: nm(id), nome: e.nome, emoji: EMP.TIPOS[e.tipo]?.emoji, nivel: e.nivel, pago: Math.round(e.impostoPago || 0), devendo: EMP.alvaraDevido(e), aliquota: EMP.aliquota(e) });
          if (EMP.ehBanco(e)) { EMP.atualizarBanco(e); bancos.push({ id, dono: nm(id), nome: e.nome, depositos: EMP.totalDepositos(e), capacidade: EMP.capacidadeBanco(e), caixa: Math.floor(e.caixa || 0), juros: e.banco.juros, emprestado: e.banco.emprestado || 0, perdas: e.banco.perdas || 0, fgcPago: e.banco.fgcPago || 0, semLiquidez: !!e.banco.semLiquidez, clientes: Object.keys(e.banco.depositos || {}).length, cartoes: CBk.resumoBanco(eco, id), cartoesAtivos: !!CBk.cfgBanco(e).ativo }); } }
      }
      DBm.saveEconomy(eco);
      return { indice: ECO.indice(), cofre: Math.round(Number(eco.treasury) || 0), contas, carteiras, clientes, dividas, devedores, impostoPessoasAberto: impPessoas, dias, resumo: TES.resumo(dias), serie: ECO.serie().filter(p => p.tesouro != null).slice(-400).map(p => [p.t, p.tesouro]),
        correntistas: corr.sort((a, b) => b.banco - a.banco).slice(0, 15), empresas: emps.sort((a, b) => (b.devendo - a.devendo) || (b.pago - a.pago)), bancos: bancos.sort((a, b) => b.depositos - a.depositos), impEmp: EMP.estadoImpostoEmp(),
        cfg: { eco: ECO.cfg(), ecoP: ECO.PADRAO, emp: EMP.cfgEmp(), empP: EMP.PADRAO_EMP, app: BAPP.cfg(), appP: BAPP.PADRAO, imp: IMP.cfg(), impP: IMP.PADRAO } };
    },
    'GET /api/astabank/ia': async () => { const DBm = await import('../../utils/database.js'); const IAB = await import('../utils/iaBanco.js'); IAB.iniciar(); return IAB.resumo(DBm.loadEconomy()); },
    'POST /api/astabank/ia': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const IAB = await import('../utils/iaBanco.js'); const ECO = await import('../utils/economiaPro.js'); IAB.iniciar();
      if (b.acao === 'config') { IAB.salvarCfg(b.campos || {}); return { msg: 'Ajustes da IA salvos.' }; }
      if (b.acao === 'ligar' || b.acao === 'desligar') { IAB.salvarCfg({ ligado: b.acao === 'ligar' }); return { msg: b.acao === 'ligar' ? 'IA do ASTABANK ligada.' : 'IA do ASTABANK desligada.' }; }
      const eco = DBm.loadEconomy(); let msg;
      if (b.acao === 'agora') {
        if (!global.__astaIMP) global.__astaIMP = await import('../utils/impostos.js');
        const r = IAB.rodada(eco, { forcar: true }); ECO.comContexto({ cmd: 'iabanco', porNome: 'IA do ASTABANK (painel)' }, () => DBm.saveEconomy(eco)); let tI = null; if (r.infl) tI = await IAB.aplicarInflacao(r.infl);
        const l = [...r.feito, ...(tI ? [tI] : [])]; return { msg: l.length ? l.join(' · ') : 'Tudo em ordem: nada para fazer agora.' };
      }
      if (b.acao === 'vendertudo') { const t = IAB.venderTudo(eco, 'Dono (painel)'); ECO.comContexto({ cmd: 'iabanco', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); msg = `Vendido ${ECO.fmt(t)} — voltou ao cofre.`; return { msg }; }
      throw new Error('Ação inválida.');
    },
    'POST /api/astabank/config': async (_q, b) => { const BAPP = await import('../utils/bancoApp.js'); const k = String(b.chave || ''); if (!(k in BAPP.PADRAO)) throw new Error('Opção inválida.'); const v = Number(String(b.valor).replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); return { cfg: BAPP.salvarCfg({ [k]: v }) }; },
    'POST /api/astabank/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js'); const TES = await import('../utils/tesouro.js');
      const eco = DBm.loadEconomy(); let msg; const val = () => { const v = Math.floor(ECO.lerValor(b.valor, Number(eco.treasury) || 0)); if (!(v > 0)) throw new Error('Valor inválido (ex.: 10 milhões).'); return v; };
      if (b.acao === 'injetar') { const v = val(); eco.treasury = (Number(eco.treasury) || 0) + v; TES.registrar('painel', v, 'injetado pelo dono'); msg = `+${ECO.fmt(v)} no cofre do ASTABANK.`; }
      else if (b.acao === 'retirar') { const v = val(); if (v > (eco.treasury || 0)) throw new Error('O cofre não tem tudo isso.'); eco.treasury -= v; TES.registrar('painel', -v, 'retirado pelo dono'); msg = `−${ECO.fmt(v)} do cofre do ASTABANK.`; }
      else if (b.acao === 'cobrarEmpresas' || b.acao === 'cobrarEmpresa') {
        let n = 0, tot = 0; for (const [id, u] of Object.entries(eco.users || {})) { if (!u?.empresa || (b.acao === 'cobrarEmpresa' && id !== b.id)) continue; const e = EMP.atualizar(u.empresa); let v = EMP.alvaraDevido(e); if (!(v > 0)) continue;
          const doCaixa = Math.min(v, Math.max(0, Math.floor(e.caixa || 0))); e.caixa -= doCaixa; let pago = doCaixa; const daCart = Math.min(v - pago, Math.max(0, Math.floor(u.wallet || 0))); u.wallet -= daCart; pago += daCart;
          e.impostoDevido = v - pago; e.ultimoAlvara = Date.now(); e.impostoPago = (e.impostoPago || 0) + pago; eco.treasury = (Number(eco.treasury) || 0) + pago; if (pago > 0) { TES.registrar('impostoEmpresa', pago, e.nome); n++; tot += pago; } }
        msg = n ? `Cobrado ${ECO.fmt(tot)} de ${n} empresa(s) (do caixa e, se faltar, da carteira do dono).` : 'Nenhuma empresa devendo imposto.';
      }
      else if (b.acao === 'inflacao') { const r = await ECO.ajustarInflacao(b.zerar ? { zerar: true } : { pct: Number(String(b.valor).replace(',', '.')) }); return { msg: `Índice de preços: ${r.antes.toFixed(3).replace('.', ',')} ➜ ${r.depois.toFixed(3).replace('.', ',')} (${r.variacao >= 0 ? '+' : ''}${r.variacao.toFixed(1).replace('.', ',')}% nos preços).`, cofre: Math.round(eco.treasury || 0) }; }
      else if (b.acao === 'perdoarEmpresa') { const u = eco.users[b.id]; if (!u?.empresa) throw new Error('Empresa não existe.'); u.empresa.impostoDevido = 0; u.empresa.ultimoAlvara = Date.now(); msg = `Imposto da ${u.empresa.nome} perdoado.`; }
      else throw new Error('Ação inválida.');
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg, cofre: Math.round(eco.treasury || 0) };
    },
    'GET /api/eco/empresa': async (q) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const id = q.get('id'); const u = eco.users?.[id]; if (!u?.empresa) throw new Error('Essa pessoa não tem empresa.');
      return naFrente(u, q.get('n'), async () => {
      const e = EMP.atualizar(u.empresa); if (EMP.ehBanco(e)) EMP.atualizarBanco(e); const nm = (x) => NOME(x);
      let ROB = null, CID = null; try { ROB = await import('../utils/robos.js'); } catch { } try { CID = await import('../utils/cidade.js'); } catch { }
      const n = Math.floor(Number(q.get('n')) || 0);
      return {
        id, n, foraDaBolsa: !!e.foraDaBolsa, dono: nm(id), num: ECO.quem(id)?.num, carteira: Math.round(u.wallet || 0), bancoDono: Math.round(u.bank || 0), outras: EMP.todasDe(u).length - 1,
        venda: e.venda ? { preco: e.venda.preco, cod: e.venda.cod, desde: e.venda.desde } : null, leilao: e.leilao ? { fim: e.leilao.fim, minimo: e.leilao.minimo, lances: e.leilao.lances.map(x => ({ nome: nm(x.id), v: x.v })) } : null, presa: EMP.motivoNaoTrocar({ ...e, leilao: null }), taxaVenda: EMP.cfgEmp().taxaVendaEmpresaPct,
        e: { nome: e.nome, tipo: e.tipo, nivel: e.nivel, caixa: Math.floor(e.caixa || 0), investido: Math.round(e.investido || 0), coletado: Math.round(e.coletado || 0), salario: e.salario || 0, vagas: e.vagas || 0, estoque: EMP.temProdutos(e) ? (e.estoque ?? 50) : null, impostoDevido: EMP.alvaraDevido(e), desde: e.desde },
        lucroHora: EMP.lucroHora(e), valor: EMP.valorEmpresa(e), porte: EMP.porte(e.nivel), nivelMax: EMP.NIVEL_MAX, maxFunc: EMP.maxFuncionarios(e), custoProx: e.nivel < EMP.NIVEL_MAX ? EMP.custoMelhoria(e) : null,
        funcionarios: (e.funcionarios || []).map(f => ({ id: f, nome: nm(f), salario: e.salarios?.[f] ?? e.salario ?? 0 })),
        aprimoramentos: EMP.aprimoramentosDe(e).map(([k, a]) => ({ k, nome: a.nome, emoji: a.emoji, n: EMP.apr(e, k), max: a.max, desc: a.desc })),
        produtos: EMP.temProdutos(e) ? EMP.produtos(e).map(p => ({ k: p.k, nome: p.nome, preco: p.preco })) : [],
        banco: EMP.ehBanco(e) ? { juros: e.banco.juros, depositos: EMP.totalDepositos(e), capacidade: EMP.capacidadeBanco(e), clientes: Object.keys(e.banco.depositos || {}).length, emprestado: e.banco.emprestado || 0, jurosMax: EMP.JUROS_MAX } : null,
        bolsa: e.acoes ? { preco: EMP.precoCota(e), aVenda: e.acoes.aVenda || 0, socios: Object.keys(e.acoes.donos || {}).length, noMercado: EMP.cotasNoMercado(e), donos: Object.entries(e.acoes.donos || {}).map(([sid, q]) => ({ nome: nm(sid), q })) } : null, justo: EMP.valorJustoCota(e), maxPublico: EMP.MAX_PUBLICO,
        franquias: (e.franquias || []).map(f => f.nome || f.gid), seguro: CID?.temSeguroEmp ? !!CID.temSeguroEmp(e) : false, nota: CID?.estrelas ? CID.estrelas(e) : '',
        gestor: u.gestor?.plano ? { plano: u.gestor.plano, nome: ROB?.PLANOS_GESTOR?.[u.gestor.plano]?.nome, ate: u.gestor.ate, ativo: ROB?.gestorAtivo?.(u) } : null,
        planosGestor: ROB ? ROB.ORDEM_GESTOR.map(k => ({ k, nome: ROB.PLANOS_GESTOR[k].nome, emoji: ROB.PLANOS_GESTOR[k].emoji })) : [],
        tipos: Object.entries(EMP.TIPOS).map(([k, t]) => ({ k, nome: t.nome, emoji: t.emoji, banco: !!t.banco }))
      }; });
    },
    'POST /api/eco/empresas/criar': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); let id = b.id;
      if (!id) { const d = String(b.numero || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Diga o número do dono (com DDD).'); id = `${d.length <= 11 ? '55' + d : d}@s.whatsapp.net`; }
      const u = DBm.getEcoUser(eco, id); const realId = Object.keys(eco.users).find(k => eco.users[k] === u) || id;
      if (EMP.todasDe(u).length >= EMP.MAX_EMPRESAS) throw new Error(`Essa pessoa já tem ${EMP.MAX_EMPRESAS} empresas (o máximo). Feche ou transfira uma antes.`);
      const tipo = String(b.tipo || ''); if (!EMP.TIPOS[tipo]) throw new Error('Escolha o tipo da empresa.');
      const nivel = Math.min(EMP.NIVEL_MAX, Math.max(1, Math.floor(Number(b.nivel) || 1)));
      const nova = { tipo, nome: String(b.nome || `${EMP.TIPOS[tipo].nome} de ${ECO.quem(realId)?.nome || 'jogador'}`).slice(0, 40), nivel, desde: Date.now(), ultimo: Date.now(), caixa: Math.max(0, Math.floor(ECO.lerValor(b.caixa || 0, 0) || 0)), funcionarios: [], investido: EMP.custo(tipo), coletado: 0, criadaPeloDono: true };
      if (EMP.ehBanco(nova)) EMP.atualizarBanco(nova); const pos = EMP.darEmpresa(u, nova), tot = EMP.todasDe(u).length;
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      return { msg: `Empresa ${nova.nome} criada (nível ${nivel})${tot > 1 ? `. Agora são ${tot} de ${EMP.MAX_EMPRESAS} empresas dessa pessoa` : ''}.`, id: realId, n: pos };
    },
    'POST /api/eco/empresas/editar': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const u = eco.users?.[b.id]; if (!u?.empresa) throw new Error('Essa pessoa não tem empresa.');
      await naFrente(u, b.n, async () => {
      const e = EMP.atualizar(u.empresa); const c = b.campos || {}; const num = (v, min = 0, max = 1e18) => { const n = Number(String(v).replace(/\./g, '').replace(',', '.')); if (!Number.isFinite(n) || n < min || n > max) throw new Error('Número inválido.'); return n; };
      if ('nome' in c) { const n = String(c.nome || '').trim(); if (!n) throw new Error('O nome não pode ficar vazio.'); e.nome = n.slice(0, 40); }
      if ('tipo' in c && c.tipo !== e.tipo) { if (!EMP.TIPOS[c.tipo]) throw new Error('Tipo inválido.'); if (EMP.ehBanco(e) && !EMP.TIPOS[c.tipo].banco && EMP.totalDepositos(e) > 0) throw new Error('Esse banco tem depósitos: não dá para virar outra coisa.'); e.tipo = c.tipo; if (EMP.ehBanco(e)) EMP.atualizarBanco(e); }
      if ('nivel' in c) e.nivel = Math.floor(num(c.nivel, 1, EMP.NIVEL_MAX));
      const val = (v) => { const n = ECO.lerValor(v, 0); if (!Number.isFinite(n) || n < 0) throw new Error('Valor inválido (ex.: 500 mil, 2 milhões).'); return Math.floor(n); };
      if ('caixa' in c) e.caixa = val(c.caixa);
      if ('salario' in c) e.salario = val(c.salario);
      if ('vagas' in c) e.vagas = Math.floor(num(c.vagas, 0, 200));
      if ('estoque' in c && EMP.temProdutos(e)) e.estoque = Math.floor(num(c.estoque, 0, 1e7));
      if ('juros' in c && EMP.ehBanco(e)) e.banco.juros = num(c.juros, 0, EMP.JUROS_MAX);
      if (c.aprimoramentos) { const ok = Object.fromEntries(EMP.aprimoramentosDe(e)); e.aprimoramentos = { ...(e.aprimoramentos || {}) }; for (const [k, v] of Object.entries(c.aprimoramentos)) { if (!ok[k]) continue; e.aprimoramentos[k] = Math.floor(num(v, 0, ok[k].max)); } }
      if (c.precos) for (const [k, v] of Object.entries(c.precos)) { try { EMP.mudarPreco(e, k, val(v)); } catch { } }
      });
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg: 'Empresa salva.' };
    },
    /* v10.91: tirar várias empresas da bolsa de uma vez */
    'POST /api/eco/empresas/tirarbolsa': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(), l = (Array.isArray(b.lista) ? b.lista : []).slice(0, 200); if (!l.length) throw new Error('Marque pelo menos uma empresa.');
      // acha todas antes: a posição não muda no meio, mas a pessoa pode ter vendido
      const alvos = l.map(x => ({ id: x.id, e: EMP.todasDe(eco.users?.[x.id])[Math.floor(Number(x.n) || 0)] })).filter(x => x.e && (x.e.acoes || b.bloquear)); if (!alvos.length) throw new Error('Nenhuma das marcadas está na bolsa.');
      const rs = alvos.map(x => [x.id, EMP.tirarDaBolsa(eco, x.id, x.e, { cofre: true, bloquear: !!b.bloquear })]);
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); if (b.avisar !== false) for (const [id, r] of rs) avisarSaida(id, r);
      const tot = rs.reduce((a, [, r]) => a + r.total, 0); return { msg: rs.length === 1 ? textoSaida(rs[0][1]) : `${rs.length} empresas saíram da bolsa.${tot ? ` Os sócios receberam ${ECO.fmt(tot)}.` : ''}`, n: rs.length };
    },
    'POST /api/eco/empresas/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const u = eco.users?.[b.id]; if (!u?.empresa) throw new Error('Essa pessoa não tem empresa.');
      const nE = Math.floor(Number(b.n) || 0); const alvo = EMP.todasDe(u)[nE]; if (!alvo) throw new Error('Essa empresa não existe mais (pode ter sido vendida).');
      if (nE > 0 && b.acao === 'leiloar') throw new Error('Isso só vale para a empresa principal da pessoa. Troque a principal antes (no WhatsApp: .empresa trocar).');
      const salvar = () => ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      /* ===== dono, venda e leilão (funcionam para qualquer uma das empresas da pessoa) ===== */
      if (b.acao === 'transferir' || b.acao === 'trocarDono') {
        const paraId = idNum(DBm, eco, b.para || b.valor); EMP.atualizar(alvo); const caixa = b.levarCaixa === false ? Math.floor(alvo.caixa || 0) : 0; if (caixa) { alvo.caixa = 0; u.wallet = (Number(u.wallet) || 0) + caixa; }
        let r; try { r = EMP.moverEmpresa(eco, b.id, alvo, paraId); } catch (err) { if (caixa) { alvo.caixa = caixa; u.wallet -= caixa; } throw err; }
        salvar(); const pn = NOME(paraId);
        if (b.avisar !== false) { avisarPv(paraId, `🏢 *VOCÊ RECEBEU UMA EMPRESA!*\n\nO dono do bot passou a *${alvo.nome}* para você${r.vira === 'extra' ? ' (entrou como mais uma das suas empresas: troque com .empresa trocar)' : r.vira === 'troca' ? ' (ela virou a sua empresa principal; a que estava na frente foi para as extras)' : ''}.\nVeja com .minhaempresa`); avisarPv(b.id, `🏢 A *${alvo.nome}* foi passada para ${pn} pelo dono do bot.${caixa ? ` O caixa (${ECO.fmt(caixa)}) ficou com você.` : ''}`); }
        return { msg: `${alvo.nome} agora é de ${pn}${r.vira === 'extra' ? ' (entrou como empresa extra)' : r.vira === 'troca' ? ' (virou a principal dela; a que estava na frente foi para as extras)' : ''}.`, novoId: paraId };
      }
      if (b.acao === 'porVenda') { const preco = Math.floor(ECO.lerValor(String(b.valor || ''), 0)); const v = EMP.porAVenda(alvo, preco, 'painel'); salvar(); if (b.avisar !== false) avisarPv(b.id, `🏷️ O dono do bot pôs a *${alvo.nome}* à venda por *${ECO.fmt(v.preco)}* (código ${v.cod}). Quem pagar primeiro leva; você recebe o valor menos ${EMP.cfgEmp().taxaVendaEmpresaPct}% de taxa. Para tirar: .anunciarempresa cancelar`); return { msg: `${alvo.nome} à venda por ${ECO.fmt(v.preco)} · código ${v.cod} (no WhatsApp: .comprarempresa ${v.cod}).` }; }
      if (b.acao === 'tirarVenda') { if (!EMP.tirarDaVenda(alvo)) throw new Error('Ela não estava à venda.'); salvar(); return { msg: `${alvo.nome} saiu da venda.` }; }
      if (b.acao === 'venderPara') { const paraId = idNum(DBm, eco, b.para); const preco = Math.floor(ECO.lerValor(String(b.valor || ''), 0)); const v = EMP.porAVenda(alvo, preco, 'painel'); const r = EMP.comprarAVenda(eco, v.cod, paraId); salvar(); const pn = NOME(paraId); avisarPv(paraId, `🤝 Você comprou a *${r.e.nome}* por ${ECO.fmt(r.preco)} (venda feita pelo dono do bot).`); avisarPv(b.id, `🤝 Sua empresa *${r.e.nome}* foi vendida para ${pn} por ${ECO.fmt(r.preco)}. Você recebeu ${ECO.fmt(r.preco - r.taxa)}${r.caixa ? ` + ${ECO.fmt(r.caixa)} do caixa` : ''}.`); return { msg: `${r.e.nome} vendida para ${pn} por ${ECO.fmt(r.preco)} (taxa ${ECO.fmt(r.taxa)}).`, novoId: paraId }; }
      if (b.acao === 'leiloar') { const CID = await import('../utils/cidade.js'); const L = CID.leiloar(eco, b.id, { minimo: b.valor ? Math.floor(ECO.lerValor(String(b.valor), 0)) : null, horas: Math.min(168, Math.max(1, Math.floor(Number(b.horas) || 24))), motivo: 'Leilão aberto pelo dono do bot' }); EMP.tirarDaVenda(alvo); salvar(); if (b.avisar !== false) avisarPv(b.id, `🔨 O dono do bot pôs a *${alvo.nome}* em leilão (lance mínimo ${ECO.fmt(L.minimo)}, termina ${new Date(L.fim).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}). Lances: .leiloesempresas`); return { msg: `${alvo.nome} em leilão até ${new Date(L.fim).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} (mínimo ${ECO.fmt(L.minimo)}).` }; }
      if (b.acao === 'cancelarLeilao') { const L = alvo.leilao; if (!L) throw new Error('Ela não está em leilão.'); const m = L.lances.at(-1); if (m) { const q2 = eco.users[m.id]; if (q2) q2.wallet = (Number(q2.wallet) || 0) + m.v; } delete alvo.leilao; salvar(); return { msg: `Leilão cancelado${m ? ` (o maior lance, ${ECO.fmt(m.v)}, voltou para quem deu)` : ''}.` }; }
      if (b.acao === 'principal') { if (!nE) throw new Error('Ela já é a principal.'); const mt = EMP.motivoNaoTrocar(u.empresa); if (mt) throw new Error(`Não dá para trocar agora: ${mt}.`); EMP.trocarAtiva(u, nE + 1, eco, b.id); salvar(); return { msg: `${alvo.nome} agora é a empresa principal da pessoa.` }; }
      if (b.acao === 'fecharCapital') { const r = EMP.tirarDaBolsa(eco, b.id, alvo, { cofre: true, bloquear: !!b.bloquear }); salvar(); if (b.avisar !== false) avisarSaida(b.id, r); return { msg: textoSaida(r) }; }
      if (b.acao === 'liberarBolsa') { delete alvo.foraDaBolsa; salvar(); return { msg: `${alvo.nome} pode voltar para a bolsa.` }; }
      let msg;
      await naFrente(u, nE, async () => {
      if (b.acao === 'fechar') { const r = EMP.vender(u, eco); msg = `Empresa fechada. O dono recebeu ${ECO.fmt(r?.valor ?? 0)} (depósitos e cotas devolvidos).`; }
      else if (b.acao === 'jurosZero') { if (!u.empresa.banco) throw new Error('Não é banco.'); u.empresa.banco.juros = 0; msg = 'Juros do banco zerados.'; }
      else if (b.acao === 'juros') { if (!u.empresa.banco) throw new Error('Não é banco.'); const j = Number(String(b.valor).replace(',', '.')); if (!(j >= 0 && j <= EMP.JUROS_MAX)) throw new Error(`Juros de 0 a ${EMP.JUROS_MAX}% ao dia.`); u.empresa.banco.juros = j; msg = `Juros do banco: ${String(j).replace('.', ',')}% ao dia`; }
      else if (b.acao === 'promover') { const n = Math.max(1, Math.floor(Number(b.valor) || 1)); const de = u.empresa.nivel; EMP.atualizar(u.empresa); u.empresa.nivel = Math.min(EMP.NIVEL_MAX, de + n); msg = `${u.empresa.nome}: nível ${de} ➜ ${u.empresa.nivel} (de graça).`; }
      else if (b.acao === 'rebaixar') { const n = Math.max(1, Math.floor(Number(b.valor) || 1)); const de = u.empresa.nivel; EMP.atualizar(u.empresa); u.empresa.nivel = Math.max(1, de - n); msg = `${u.empresa.nome}: nível ${de} ➜ ${u.empresa.nivel}.`; }
      else if (b.acao === 'maximo') { EMP.atualizar(u.empresa); const ok = EMP.aprimoramentosDe(u.empresa); u.empresa.nivel = EMP.NIVEL_MAX; u.empresa.aprimoramentos = Object.fromEntries(ok.map(([k, a]) => [k, a.max])); msg = `${u.empresa.nome} foi para o nível ${EMP.NIVEL_MAX} com todos os aprimoramentos no máximo.`; }
      else if (b.acao === 'darCaixa') { const v = Math.floor(ECO.lerValor(b.valor, 0)); if (!(v > 0)) throw new Error('Valor inválido.'); EMP.atualizar(u.empresa); u.empresa.caixa = (u.empresa.caixa || 0) + v; msg = `+${ECO.fmt(v)} no caixa da ${u.empresa.nome}.`; }
      else if (b.acao === 'zerarImposto') { u.empresa.impostoDevido = 0; u.empresa.ultimoAlvara = Date.now(); msg = 'Imposto da empresa perdoado.'; }
      else if (b.acao === 'demitirTodos') { for (const f of u.empresa.funcionarios || []) { const fu = eco.users[f]; if (fu) delete fu.empregadoEm; } const n = (u.empresa.funcionarios || []).length; u.empresa.funcionarios = []; msg = `${n} funcionário(s) demitido(s).`; }
      else if (b.acao === 'demitir') { u.empresa.funcionarios = (u.empresa.funcionarios || []).filter(f => f !== b.func); const fu = eco.users[b.func]; if (fu) delete fu.empregadoEm; msg = 'Funcionário demitido.'; }
      else if (b.acao === 'transferir') { const d = String(b.valor || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Diga o número do novo dono.'); const nu = DBm.getEcoUser(eco, `${d.length <= 11 ? '55' + d : d}@s.whatsapp.net`); const paraId = Object.keys(eco.users).find(k => eco.users[k] === nu); if (paraId === b.id) throw new Error('É o mesmo dono.'); EMP.transferirEmpresa(eco, b.id, paraId); msg = `Empresa transferida para ${ECO.quem(paraId)?.nome || '+' + d}.`; }
      else if (b.acao === 'gestor') { const ROB = await import('../utils/robos.js'); const pl = String(b.plano || ''); if (!ROB.PLANOS_GESTOR[pl]) throw new Error('Escolha o plano.'); const dias = Math.min(365, Math.max(1, Math.floor(Number(b.valor) || 7))); const r = ROB.presentear(eco, b.id, 'gestor', pl, dias); /* v10.88.1: sem aviso — a pessoa descobre no .gestor */ msg = `Gestor ${ROB.PLANOS_GESTOR[pl].nome} dado por ${dias} dia(s), já com tudo no máximo.`; }
      else if (b.acao === 'ipo') { const e = EMP.atualizar(u.empresa); delete e.foraDaBolsa; const pct = Math.floor(Number(b.pct) || 0); const preco = Math.floor(ECO.lerValor(b.preco || String(EMP.valorJustoCota(e)), 0));
        if (!(pct >= 1 && pct <= EMP.MAX_PUBLICO)) throw new Error(`De 1 a ${EMP.MAX_PUBLICO} cotas.`); if (!(preco > 0)) throw new Error('Preço inválido.');
        const ac = e.acoes = e.acoes || { donos: {}, aVenda: 0, preco: 0, hist: [] }; const fora = EMP.cotasNoMercado(e) + (ac.aVenda || 0); if (fora + pct > EMP.MAX_PUBLICO) throw new Error(`Já tem ${fora} cota(s) fora da mão do dono. Máximo ${EMP.MAX_PUBLICO}.`);
        ac.aVenda = (ac.aVenda || 0) + pct; ac.preco = preco; ac.atualizado = Date.now(); ac.ipo = ac.ipo || Date.now(); ac.hist = [...(ac.hist || []), [Date.now(), preco]].slice(-420); msg = `${e.nome} na bolsa: ${pct} cota(s) à venda a ${ECO.fmt(preco)}.`; }
      else if (b.acao === 'bolsaAjustar') { const e = EMP.atualizar(u.empresa); const ac = e.acoes; if (!ac) throw new Error('Essa empresa não está na bolsa.');
        if (b.aVenda !== undefined && b.aVenda !== '') { const n = Math.floor(Number(b.aVenda)); if (!(n >= 0) || EMP.cotasNoMercado(e) + n > EMP.MAX_PUBLICO) throw new Error(`Cotas à venda: 0 a ${EMP.MAX_PUBLICO - EMP.cotasNoMercado(e)}.`); ac.aVenda = n; }
        if (b.preco) { const p = Math.floor(ECO.lerValor(b.preco, 0)); if (!(p > 0)) throw new Error('Preço inválido.'); ac.preco = p; ac.atualizado = Date.now(); ac.hist = [...(ac.hist || []), [Date.now(), p]].slice(-420); }
        msg = `Bolsa da ${e.nome}: ${ac.aVenda || 0} à venda · cota ${ECO.fmt(EMP.precoCota(e))}.`; }
      else if (b.acao === 'tirarGestor') { if (u.gestor) u.gestor.ate = Date.now(); msg = 'Gestor removido.'; }
      else throw new Error('Ação inválida.');
      });
      salvar(); return { msg };
    },
    /* ---------- TESOURO (de onde vem e para onde vai o dinheiro do bot) ---------- */
    'GET /api/eco/tesouro': async (q) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const TES = await import('../utils/tesouro.js');
      const TEMP = await import('../utils/temporada.js'); const ORD = await import('../utils/ordens.js'); const EMP = await import('../utils/empresas.js');
      const dias = Math.min(90, Math.max(1, Number(q.get('dias')) || 30)); const eco = DBm.loadEconomy();
      let fgc = 0, ordens = 0, ofertas = 0, emprestadoBancos = 0, perdasBancos = 0;
      for (const u of Object.values(eco.users || {})) { if (u?.empresa?.banco) { fgc += u.empresa.banco.fgcPago || 0; emprestadoBancos += u.empresa.banco.emprestado || 0; perdasBancos += u.empresa.banco.perdas || 0; } ordens += (u?.ordens || []).filter(o => !o.feita).length; ofertas += (u?.empresa?.acoes?.ofertas || []).length; }
      const r = await TEMP.ranking(eco);
      return { tesouro: Math.round(Number(eco.treasury) || 0), resumo: TES.resumo(dias), dias, serie: ECO.serie().filter(p => p.tesouro != null).slice(-500).map(p => [p.t, p.tesouro]), extras: { fgc, ordens, ofertas, emprestadoBancos, perdasBancos },
        temporada: { cfg: TEMP.cfg(), padrao: TEMP.PADRAO, estado: (({ mes, inicio, historico }) => ({ mes, inicio, historico: (historico || []).slice(0, 6) }))(TEMP.estadoT()), premios: TEMP.premiosAgora(), ranking: { rico: r.rico.slice(0, 5), cresceu: r.cresceu.slice(0, 5), empresa: r.empresa.slice(0, 5) } },
        noticias: ORD.noticias().slice(0, 12), creditoCfg: EMP.cfgEmp(), creditoPadrao: EMP.PADRAO_EMP };
    },
    'POST /api/eco/temporada/config': async (_q, b) => {
      const TEMP = await import('../utils/temporada.js'); const P = TEMP.PADRAO; const k = String(b.chave || ''); let v = b.valor;
      if (k === 'premios') { v = String(v).split(/[\s;|]+/).map(x => Number(String(x).replace(/\./g, '').replace(',', '.'))).filter(n => n >= 0).slice(0, 3); if (v.length !== 3) throw new Error('Diga os 3 prêmios (1º, 2º, 3º).'); }
      else if (!(k in P)) throw new Error('Opção inválida.');
      else if (typeof P[k] === 'boolean') v = !!v; else { v = Number(String(v).replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); }
      return { cfg: TEMP.salvarCfg({ [k]: v }) };
    },
    'POST /api/eco/noticia': async () => { const ORD = await import('../utils/ordens.js'); const n = await ORD.sortearNoticia(true); if (!n) throw new Error('Não consegui gerar a notícia.'); return { msg: `Notícia publicada: ${n.texto}` }; },
    /* ---------- EXPORTAR PLANILHA (CSV que abre no Excel/Google Planilhas) ---------- */
    'GET /api/eco/exportar': async (q, _b, res) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMP = await import('../utils/empresas.js'); const PARC = await import('../utils/parcelado.js');
      const tipo = q.get('tipo') || 'pessoas'; const eco = DBm.loadEconomy(); let cab = [], linhas = [];
      const nm = (id) => { const p = ECO.quem(id); return [NOME(id), p.num || '']; };
      if (tipo === 'pessoas') { cab = ['Nome', 'Número', 'ID', 'Carteira', 'Banco', 'Investido', 'Patrimônio', 'Dívida', 'Negativado', 'Score', 'Empresa']; for (const [id, u] of Object.entries(eco.users || {})) linhas.push([...nm(id), id, Math.round(u.wallet || 0), Math.round(u.bank || 0), ECO.valorInvestido(u), Math.round(ECO.patrimonio(u)), Math.round(u.divida?.valor || 0), u.divida?.negativado ? 'sim' : 'não', ECO.scoreDe(u), u.empresa?.nome || '']); }
      else if (tipo === 'emprestimos') { cab = ['Nome', 'Número', 'Pegou', 'Total', 'Parcelas', 'Pagas', 'Falta', 'Atrasado', 'Bloqueado', 'Juros %', 'Credor', 'Fiador', 'Criado']; for (const [id, u] of Object.entries(eco.users || {})) { if (!PARC.temPlano(u)) continue; const e = PARC.estado(u); linhas.push([...nm(id), u.divida.tomado, e.pl.total, e.pl.n, e.pagas, e.resta, e.valorAtrasado, PARC.bloqueado(u) ? 'sim' : 'não', e.pl.juros, e.pl.credor ? (nm(e.pl.credor)[0] || e.pl.credor) : 'Banco do bot', e.pl.fiador ? (nm(e.pl.fiador)[0] || e.pl.fiador) : '', new Date(e.pl.criado).toLocaleString('pt-BR')]); } }
      else if (tipo === 'empresas') { cab = ['Empresa', 'Tipo', 'Dono', 'Número', 'Nível', 'Lucro/h', 'Caixa', 'Valor', 'Na bolsa', 'Preço da cota', 'Depósitos', 'Emprestado', 'Imposto pago']; for (const [id, u] of Object.entries(eco.users || {})) { const e = u?.empresa; if (!e) continue; EMP.atualizar(e); linhas.push([e.nome, e.tipo, ...nm(id), e.nivel, EMP.lucroHora(e), Math.round(e.caixa || 0), EMP.valorEmpresa(e), e.acoes ? 'sim' : 'não', e.acoes ? EMP.precoCota(e) : '', EMP.ehBanco(e) ? Math.round(EMP.totalDepositos(e)) : '', EMP.ehBanco(e) ? Math.round(e.banco.emprestado || 0) : '', Math.round(e.impostoPago || 0)]); } }
      else if (tipo === 'movimentos') { const dias = Math.min(31, Math.max(1, Number(q.get('dias')) || 7)); cab = ['Quando', 'Nome', 'Número', 'Campo', 'Valor', 'Saldo depois', 'Comando', 'Por', 'Grupo']; for (const m of ECO.movimentos({ dias, limite: 50000 })) linhas.push([new Date(m.t).toLocaleString('pt-BR'), m.nome || '', m.num || '', m.campo, m.delta, m.saldo, m.cmd || '', m.porNome || '', m.grupoNome || '']); }
      else throw new Error('Tipo inválido.');
      const esc_ = (v) => { const t = String(v ?? ''); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
      const csv = '\ufeff' + [cab, ...linhas].map(l => l.map(esc_).join(';')).join('\r\n');
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="asta-${tipo}-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' });
      res.end(csv); return undefined;
    },
    /* ---------- EMPRÉSTIMO PARCELADO ---------- */
    'GET /api/eco/emprestimos': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const PARC = await import('../utils/parcelado.js');
      const eco = DBm.loadEconomy(); const lista = []; let mudou = false;
      const nm = (id) => NOME(id);
      for (const [id, u] of Object.entries(eco.users || {})) {
        if (!PARC.temPlano(u)) continue; if (PARC.atualizar(u)) mudou = true;
        const e = PARC.estado(u); const q = ECO.quem(id);
        lista.push({ id, nome: q.nome, num: q.num, tomado: u.divida.tomado, total: e.pl.total, n: e.pl.n, juros: e.pl.juros, pagas: e.pagas, resta: e.resta, pago: e.pago, valorAtrasado: e.valorAtrasado, bloqueado: PARC.bloqueado(u), proxima: e.proxima ? { vence: e.proxima.vence, falta: e.proxima.falta } : null, fiador: e.pl.fiador ? nm(e.pl.fiador) : null, credor: e.pl.credor ? (nm(e.pl.credor) + (eco.users?.[e.pl.credor]?.empresa?.nome ? ` (${eco.users[e.pl.credor].empresa.nome})` : '')) : null, atrasos: e.pl.atrasos || 0, reneg: e.pl.renegociacoes || 0, criado: e.pl.criado, parcelas: e.parcelas.map(p => p.st), carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0 });
      }
      if (mudou) DBm.saveEconomy(eco);
      let hist = 0; for (const u of Object.values(eco.users || {})) hist += (u.historicoEmp || []).length;
      return { cfg: PARC.cfg(), padrao: PARC.PADRAO, lista: lista.sort((a, b) => b.valorAtrasado - a.valorAtrasado || b.resta - a.resta), resumo: { ativos: lista.length, aReceber: lista.reduce((a, x) => a + x.resta, 0), atrasado: lista.reduce((a, x) => a + x.valorAtrasado, 0), bloqueados: lista.filter(x => x.bloqueado).length, emprestado: lista.reduce((a, x) => a + x.tomado, 0), quitados: hist } };
    },
    'POST /api/eco/emprestimos/config': async (_q, b) => {
      const PARC = await import('../utils/parcelado.js'); const P = PARC.PADRAO; const k = String(b.chave || ''); let v = b.valor;
      if (!(k in P)) throw new Error('Opção inválida.');
      if (k === 'juros') { const t = {}; for (const [n, p] of Object.entries(v || {})) { const nn = Math.floor(Number(n)), pp = Number(String(p).replace(',', '.')); if (nn >= 1 && nn <= 60 && pp >= 0 && pp <= 1000) t[nn] = pp; } if (!Object.keys(t).length) throw new Error('A tabela precisa de pelo menos uma linha.'); v = t; }
      else if (k === 'liberados') v = (Array.isArray(v) ? v : String(v).split(/[\s,]+/)).map(x => String(x).replace(/^[.!/#]/, '').toLowerCase().trim()).filter(Boolean);
      else if (typeof P[k] === 'boolean') v = !!v;
      else { v = Number(String(v).replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); }
      return { cfg: PARC.salvarCfg({ [k]: v }) };
    },
    'POST /api/eco/emprestimos/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const PARC = await import('../utils/parcelado.js');
      const eco = DBm.loadEconomy(); const u = eco.users?.[b.id]; if (!u || !PARC.temPlano(u)) throw new Error('Essa pessoa não tem empréstimo parcelado.');
      let msg;
      if (b.acao === 'prorrogar') { PARC.prorrogar(u, Math.max(1, Number(b.n) || 1)); msg = `Mais ${Math.max(1, Number(b.n) || 1)} parcela(s) de prazo`; }
      else if (b.acao === 'perdoarAtraso') { const t = PARC.perdoarAtraso(u); PARC.atualizar(u); msg = `Tirei ${ECO.fmt(t)} de multas e juros de atraso`; }
      else if (b.acao === 'cobrar') { const r = PARC.cobrarAuto(u, eco); msg = r?.tirou || r?.fiadorPagou ? `Cobrei ${ECO.fmt((r.tirou || 0) + (r.fiadorPagou || 0))}` : 'Nada para cobrar agora (ou sem saldo)'; }
      else if (b.acao === 'perdoar') { ECO.limparNome(u); msg = 'Empréstimo perdoado'; }
      else throw new Error('Ação inválida.');
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg };
    },
    /* ---------- CRÉDITO: cartões e empréstimos entre jogadores ---------- */
    'GET /api/eco/credito': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const SOC = await import('../utils/economiaSocial.js');
      const eco = DBm.loadEconomy(); const cartoes = [];
      for (const [id, u] of Object.entries(eco.users || {})) { if (!u?.cartao) continue; const k = SOC.cartao(u); const f = SOC.faturaAberta(u); const pq = ECO.quem(id); cartoes.push({ id, nome: pq.nome, num: pq.num, limite: SOC.limiteCartao(u), usado: SOC.usadoCartao(u), gastoMes: k.gasto, fatura: f ? { valor: f.valor, pago: f.pago || 0, vence: f.vence, atrasada: !!f.atrasada } : null, bloqueado: !!f?.atrasada, compras: (k.compras || []).slice(0, 5), score: ECO.scoreDe(u) }); }
      const nm = (id) => NOME(id);
      const contratos = SOC.contratos().slice(-300).reverse().map(c => ({ ...c, credorNome: nm(c.credor), devedorNome: nm(c.devedor) }));
      const abertos = contratos.filter(c => c.status === 'aberto');
      return { cartoes: cartoes.sort((a, b) => b.usado - a.usado), contratos, resumo: { cartoes: cartoes.length, usado: cartoes.reduce((a, x) => a + x.usado, 0), faturasAtrasadas: cartoes.filter(x => x.fatura?.atrasada).length, contratosAbertos: abertos.length, emprestado: abertos.reduce((a, c) => a + (c.total - (c.pago || 0)), 0), calotes: contratos.filter(c => c.status === 'calote').length }, cfg: SOC.cfg(), padrao: SOC.PADRAO };
    },
    /* ---------- SOCIAL: cofres, vaquinhas, leilões ---------- */
    /* ---------- IA (Gemini / Groq) ---------- */
    'GET /api/ia': async () => { const AG = await import('../utils/agente.js'); const g = global.__astaPainelGrupos?.g || {}; return { cfg: AG.publico(), padrao: AG.PADRAO, pronto: AG.pronto(), log: AG.log(), moderados: AG.gruposModerados().map(id => ({ id, nome: g[id]?.subject || id.split('@')[0] })) }; },
    'POST /api/ia/config': async (_q, b) => { const AG = await import('../utils/agente.js'); return { cfg: AG.salvarCfg(b || {}), pronto: AG.pronto() }; },
    'GET /api/ia/modelos': async (q) => { const AG = await import('../utils/agente.js'); return { itens: await AG.modelos(q.get('provedor') || 'gemini', q.get('chave') || '') }; },
    'POST /api/ia/testar': async (_q, b) => {
      const AG = await import('../utils/agente.js'); if (!AG.pronto()) throw new Error('Ligue a IA e coloque a chave do provedor escolhido.');
      const r = await AG.perguntar(String(b.texto || ''), { sock: global.__nazunaSock, from: 'painel', quem: 'painel', quemNome: 'Dono (painel)', chatNome: 'painel', dono: true, adm: true, grupo: false, prefix: global.__astaPrefixoAtual || '.', rodarComando: async (c) => `(teste no painel: o comando .${c} não foi executado de verdade; no WhatsApp ele roda)`, info: { onde: 'painel de teste' } });
      return { texto: r.texto, usou: r.usou };
    },
    'POST /api/ia/moderacao': async (_q, b) => { const AG = await import('../utils/agente.js'); AG.setModeracao(b.gid, !!b.on); return { ok: true }; },
    'GET /api/eco/cidade': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const CID = await import('../utils/cidade.js'); const FIN = await import('../utils/financas.js'); const EMPm = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const g = global.__astaPainelGrupos?.g || {}; const nome = (id) => NOME(id);
      const prefs = []; try { const F = JSON.parse(fs.readFileSync(path.join(DB, 'economia', 'cidade.json'), 'utf-8')); for (const [gid, p] of Object.entries(F.pref || {})) prefs.push({ gid, grupo: g[gid]?.subject || gid.split('@')[0], prefeito: p.prefeito ? nome(p.prefeito) : null, imposto: p.imposto || 0, arrecadado: p.arrecadado || 0, votos: Object.keys(p.votos || {}).length }); } catch { }
      return { cfg: CID.cfg(), padrao: CID.PADRAO, alertas: CID.alertas(), campeonato: CID.rankingCamp().map(x => ({ ...x, nome: g[x.gid]?.subject || x.nome })), prefeitos: prefs,
        leiloes: CID.leiloes(eco).map(x => ({ donoId: x.donoId, dono: nome(x.donoId), empresa: x.e.nome, tipo: EMPm.TIPOS[x.e.tipo]?.nome, maior: x.maior?.v || 0, minimo: x.l.minimo, fim: x.l.fim, motivo: x.l.motivo })),
        eventos: Object.entries(FIN.EVENTOS).map(([k, e]) => ({ k, nome: e.nome, emoji: e.emoji, horas: e.horas, texto: e.texto })), atual: FIN.eventoAtual() };
    },
    'POST /api/eco/cidade/acao': async (_q, b) => {
      const CID = await import('../utils/cidade.js'); const FIN = await import('../utils/financas.js');
      if (b.acao === 'config') return { cfg: CID.salvarCfg({ [b.chave]: b.valor }) };
      if (b.acao === 'evento') { const e = FIN.iniciarEvento(b.tipo, 'Dono (painel)'); try { const sock = global.__nazunaSock; if (sock?.user && b.avisar !== false) await FIN.anunciar(FIN.textoEvento(FIN.eventoAtual())); } catch { } return { msg: `Evento começou: ${e?.nome || b.tipo}` }; }
      if (b.acao === 'encerrarEvento') { FIN.encerrarEvento(); return { msg: 'Evento encerrado' }; }
      if (b.acao === 'leilaoFechar') { const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy(); const e = eco.users?.[b.donoId]?.empresa; if (!e?.leilao) throw new Error('Leilão não encontrado.'); e.leilao.fim = Date.now() - 1; DBm.saveEconomy(eco); return { msg: 'O leilão fecha em até 10 minutos' }; }
      if (b.acao === 'leilaoCancelar') { const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy(); const e = eco.users?.[b.donoId]?.empresa; if (!e?.leilao) throw new Error('Leilão não encontrado.'); const m = e.leilao.lances.at(-1); if (m && eco.users[m.id]) eco.users[m.id].wallet += m.v; delete e.leilao; DBm.saveEconomy(eco); return { msg: 'Leilão cancelado (lance devolvido)' }; }
      throw new Error('Ação inválida.');
    },
    /** mapa da economia: os "impérios" — quem controla o quê */
    'GET /api/eco/robos': async () => {
      const DBm = await import('../../utils/database.js'); const ROB = await import('../utils/robos.js');
      const eco = DBm.loadEconomy(); const r = ROB.resumo(eco);
      return { cfg: ROB.cfg(), campos: ROB.CAMPOS, planos: { robo: ROB.planosLista('robo'), gestor: ROB.planosLista('gestor') }, totais: r.totais, humor: r.humor,
        robos: r.robos.map(x => ({ ...x, nome: NOME(x.id) })).sort((a, b) => b.ate - a.ate), gestores: r.gestores.map(x => ({ ...x, nome: NOME(x.id) })).sort((a, b) => b.ate - a.ate) };
    },
    'GET /api/eco/solicitacoes': async () => {
      const ECO = await import('../utils/economiaPro.js'); const SOL = await import('../utils/solicitacoes.js'); const EMP = await import('../utils/empresas.js'); const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy();
      const nm = (id) => NOME(id);
      return { cfg: SOL.cfg(), padrao: SOL.PADRAO, nivelMax: EMP.NIVEL_MAX, lista: SOL.lista().slice(0, 80).map(x => ({ ...x, nomeDono: nm(x.id), num: numDe(x.id), tipoNome: SOL.nomeTipo(x.tipo), empresas: EMP.todasDe(eco.users?.[x.id]).length })), tipos: Object.entries(EMP.TIPOS).map(([k, t]) => ({ k, nome: t.nome, emoji: t.emoji, custo: EMP.custo(k) })) };
    },
    'POST /api/eco/solicitacoes/acao': async (_q, b) => {
      const ECO = await import('../utils/economiaPro.js'); const SOL = await import('../utils/solicitacoes.js'); const DBm = await import('../../utils/database.js');
      if (b.acao === 'config') return { cfg: SOL.salvarCfg({ [b.chave]: b.valor }) };
      const cod = String(b.cod || '').toUpperCase();
      if (b.acao === 'editar') { SOL.editar(cod, b.campos || {}); return { msg: 'Pedido salvo.' }; }
      if (b.acao === 'recusar') { const r = SOL.recusar(cod, b.motivo); avisarPv(r.id, `😕 Seu pedido de empresa (*${r.nome}*) foi recusado${r.motivoRecusa ? `: ${r.motivoRecusa}` : ''}.\nVocê pode pedir de novo com .solicitarempresa`); return { msg: `Pedido ${cod} recusado.` }; }
      if (b.acao === 'aprovar') { const eco = DBm.loadEconomy(); const r = SOL.aprovar(eco, cod, b.campos || {}); ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); avisarPv(r.s.id, `🎉 *SEU PEDIDO DE EMPRESA FOI APROVADO!*\n\n*${r.e.nome}* (${SOL.nomeTipo(r.e.tipo)}, nível ${r.e.nivel}) agora é sua, de graça${r.extra ? ' — entrou como mais uma das suas empresas (.minhasempresas)' : ''}.\n\nComece com .minhaempresa`); return { msg: `${r.e.nome} criada para ${ECO.quem(r.s.id)?.nome || '+' + numDe(r.s.id)}${r.extra ? ' (como empresa extra)' : ''}.`, id: r.s.id }; }
      throw new Error('Ação inválida.');
    },
    'POST /api/eco/robos/dar': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const ROB = await import('../utils/robos.js');
      const eco = DBm.loadEconomy(); const id = idNum(DBm, eco, b.para); const tipo = ['robo', 'gestor', 'total'].includes(b.tipo) ? b.tipo : 'robo';
      const r = ROB.presentear(eco, id, tipo, String(b.plano || ''), b.dias); ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      const nm = NOME(id);
      /* v10.88.1: presente sem aviso no PV — a pessoa descobre no .robo / .gestor */
      return { msg: `${r.nomes.join(' + ')} dado para ${nm} até ${new Date(r.ate).toLocaleDateString('pt-BR')}${r.aviso ? ` (${r.aviso})` : ''}.` };
    },
    'POST /api/eco/robos/darVarios': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const ROB = await import('../utils/robos.js'); const EMP = await import('../utils/empresas.js'); const IDENT = await import('../../utils/identidade.js');
      const eco = DBm.loadEconomy(); const tipo = ['robo', 'gestor', 'total'].includes(b.tipo) ? b.tipo : 'robo'; const alvo = String(b.alvo || 'lista');
      let ids = [];
      if (alvo === 'todos') ids = Object.keys(eco.users || {});
      else if (alvo === 'comEmpresa') ids = Object.entries(eco.users || {}).filter(([, u]) => u?.empresa).map(([k]) => k);
      else if (alvo === 'semPlano') ids = Object.entries(eco.users || {}).filter(([, u]) => tipo === 'gestor' ? !(u?.gestor?.ate > Date.now()) && u?.empresa : !(u?.robo?.ate > Date.now())).map(([k]) => k);
      else if (alvo === 'grupo') { const g = await listarGrupos(); const m = g[b.gid]; if (!m) throw new Error('Grupo não encontrado.'); const set = new Set((m.participants || []).flatMap(p => [p.id, p.lid, p.phoneNumber].filter(Boolean))); ids = Object.keys(eco.users || {}).filter(k => set.has(k) || [...set].some(x => IDENT.mesmaPessoa(x, k))); }
      else ids = (Array.isArray(b.ids) ? b.ids : []).map(x => { try { return idNum(DBm, eco, x); } catch { return null; } }).filter(Boolean);
      ids = [...new Set(ids)].filter(k => !/@g\.us$/.test(k)); if (!ids.length) throw new Error('Ninguém para receber.');
      const ok = [], pulou = [];
      for (const id of ids) { try { const r = ROB.presentear(eco, id, tipo, String(b.plano || ''), b.dias); ok.push([id, r]); } catch (e) { pulou.push([id, e.message]); } }
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
      /* v10.88.1: sem aviso de "contemplado" — a pessoa descobre no .robo / .gestor */
      void EMP;
      return { msg: `Presente dado para ${ok.length} pessoa(s)${pulou.length ? ` · ${pulou.length} pulada(s) (sem empresa ou outro motivo)` : ''}. `, ok: ok.length, pulou: pulou.length };
    },
    'GET /api/eco/doacoes': async () => {
      const DOA = await import('../utils/doacoesEmp.js'); const EMP = await import('../utils/empresas.js'); let grupos = [];
      try { const g = await listarGrupos(); grupos = Object.entries(g).map(([id, m]) => ({ id, nome: m.subject || id, membros: (m.participants || []).length })).sort((a, c) => c.membros - a.membros); } catch { }
      return { lista: DOA.lista().slice(0, 60).map(x => ({ ...x, tipoNome: DOA.nomeTipo(x.tipo), ganhadores: (x.ganhadores || []).map(g => ({ ...g, nome: NOME(g.id) })) })), grupos, tipos: Object.entries(EMP.TIPOS).map(([k, t]) => ({ k, nome: t.nome, emoji: t.emoji, custo: EMP.custo(k) })), nivelMax: EMP.NIVEL_MAX };
    },
    'POST /api/eco/doacoes/acao': async (_q, b) => {
      const DOA = await import('../utils/doacoesEmp.js');
      if (b.acao === 'criar') { const x = DOA.criar(b.campos || {}); return { msg: `Doação ${x.cod} criada: ${x.quantidade}× ${x.nome}.`, cod: x.cod }; }
      if (b.acao === 'editar') { DOA.editar(String(b.cod), b.campos || {}); return { msg: 'Doação salva.' }; }
      if (b.acao === 'cancelar') { DOA.cancelar(String(b.cod)); return { msg: 'Doação cancelada.' }; }
      if (b.acao === 'divulgar') {
        const x = DOA.achar(b.cod); if (!x || x.status !== 'aberta' || !(x.restam > 0)) throw new Error('Essa doação não está aberta.');
        const so = sock(); if (!so?.user) throw new Error('O bot não está conectado ao WhatsApp agora.');
        const gids = (Array.isArray(b.gids) ? b.gids : []).filter(gidOk); if (!gids.length) throw new Error('Escolha pelo menos um grupo.');
        const P = global.__astaPrefixoAtual || '.'; const BM = await import('../utils/buttonMenu.js'); let nomeBot = 'ASTA MD'; try { nomeBot = JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || nomeBot; } catch { }
        const txt = DOA.textoDivulgacao(x, nomeBot); DOA.marcarDivulgada(x.cod, gids);
        (async () => { for (const g of gids) { try { await BM.sendButtons(so, g, { text: txt, footer: '★彡 ASTA MD 彡★ · doação do dono', publico: true, forcarBotoes: true, buttons: [BM.quickReply('🎁 Obter empresa', `${P}obterempresa ${x.cod}`), BM.quickReply('📋 Ver doações', `${P}empresasgratis`)] }); } catch { try { await so.sendMessage(g, { text: `${txt}\n\nPara pegar: ${P}obterempresa ${x.cod}` }); } catch { } } await new Promise(z => setTimeout(z, 2500)); } })();
        return { msg: `Divulgando em ${gids.length} grupo(s) (2,5 s entre cada um).` };
      }
      throw new Error('Ação inválida.');
    },
    'POST /api/eco/robos/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const ROB = await import('../utils/robos.js');
      const eco = DBm.loadEconomy(); const msg = ROB.mexerPlano(eco, String(b.id || ''), b.tipo === 'gestor' ? 'gestor' : 'robo', String(b.acao || ''), b.valor); ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg };
    },
    'POST /api/eco/robos/config': async (_q, b) => { const ROB = await import('../utils/robos.js'); if ('precoMult' in (b || {}) && !(Number(b.precoMult) > 0 && Number(b.precoMult) <= 100)) throw new Error('Multiplicador entre 0,01 e 100.'); return { cfg: ROB.salvarCfg(b) }; },
    'GET /api/eco/mapa': async () => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const EMPm = await import('../utils/empresas.js');
      const eco = DBm.loadEconomy(); const us = eco.users || {}; const nome = (id) => NOME(id);
      const l = [];
      for (const [id, u] of Object.entries(us)) {
        const e = u?.empresa; const imv = (u.imoveis || []).length; if (!e && !imv) continue;
        const func = (e?.funcionarios || []).map(f => nome(f)); const socios = e?.acoes ? Object.entries(e.acoes.donos || {}).map(([k, q]) => ({ nome: nome(k), q })) : [];
        const clientes = EMPm.ehBanco(e) ? Object.entries(e.banco?.depositos || {}).map(([k, v]) => ({ nome: nome(k), v })) : [];
        const inquilinos = (u.imoveis || []).filter(i => i.inquilino).map(i => us[i.inquilino]?.empresa?.nome || '?');
        const fornece = e ? Object.entries(us).filter(([, x]) => x?.empresa?.fornecedor === id).map(([, x]) => x.empresa.nome) : [];
        const valorEmp = e ? (e.investido || 0) + Math.max(0, e.caixa || 0) : 0; const deps = clientes.reduce((a, c) => a + c.v, 0);
        l.push({ id, dono: nome(id), patrimonio: ECO.patrimonio(u), empresa: e ? { nome: e.nome, tipo: EMPm.TIPOS[e.tipo]?.nome, emoji: EMPm.TIPOS[e.tipo]?.emoji, nivel: e.nivel, lucroHora: EMPm.lucroHora(e), franquias: (e.franquias || []).length, banco: EMPm.ehBanco(e) } : null,
          funcionarios: func, socios, clientes: clientes.sort((a, b) => b.v - a.v).slice(0, 20), nClientes: clientes.length, imoveis: imv, inquilinos, fornece, controla: valorEmp + deps + (u.imoveis || []).reduce((a, i) => a + (i.investido || 0), 0) });
      }
      return { imperios: l.sort((a, b) => b.controla - a.controla) };
    },
    /** deixar a economia mais difícil ou mais fácil de uma vez (salários, prêmios, cursos e juros) */
    'POST /api/eco/ajuste': async (_q, b) => {
      const ED = await import('../utils/editorEco.js'); const ECO = await import('../utils/economiaPro.js');
      const f = b.modo === 'dificil' ? 0.85 : b.modo === 'facil' ? 1.15 : null; if (!f) throw new Error('Modo inválido.');
      const est = ED.estado(); let n = 0;
      for (const j of est.empregos) { ED.salvar('empregos', j.k, { min: Math.max(1, Math.round(j.min * f)), max: Math.max(2, Math.round(j.max * f)) }); n++; }
      for (const p of est.premios) { ED.salvar('premios', p.k, { v: Math.max(1, Math.round(p.v * f)) }); n++; }
      for (const c of est.cursos) { ED.salvar('cursos', c.k, { preco: Math.max(1, Math.round(c.preco / f)) }); n++; }
      try { const c = ECO.cfg(); if (Number.isFinite(c.jurosDia)) ECO.salvarCfg({ jurosDia: +(c.jurosDia / f).toFixed(2) }); } catch { }
      return { msg: `${b.modo === 'dificil' ? 'Mais difícil' : 'Mais fácil'}: ${n} valores ajustados (salários e prêmios ${b.modo === 'dificil' ? '−15%' : '+15%'}, cursos e juros ${b.modo === 'dificil' ? 'mais caros' : 'mais baratos'})` };
    },
    'GET /api/eco/social': async () => {
      const ECO = await import('../utils/economiaPro.js'); const SOC = await import('../utils/economiaSocial.js');
      const g = global.__astaPainelGrupos?.g || {}; const gn = (id) => g[id]?.subject || 'Grupo …' + String(id).split('@')[0].slice(-5);
      const nm = (id) => NOME(id);
      const cofres = Object.entries(SOC.todosCofres()).map(([gid, c]) => ({ gid, grupo: gn(gid), saldo: c.saldo, entrou: c.entrou, saiu: c.saiu, votacao: c.votacao ? { ate: c.votacao.ate, contagem: SOC.contagem(c.votacao), votos: Object.keys(c.votacao.votos || {}).length } : null, historico: (c.historico || []).slice(-8).reverse() })).sort((a, b) => b.saldo - a.saldo);
      const vaquinhas = []; for (const [gid, l] of Object.entries(SOC.todasVaquinhas())) for (const v of l) vaquinhas.push({ ...v, gid, grupo: gn(gid), donoNome: nm(v.dono), doadores: Object.keys(v.doadores || {}).length });
      const leiloes = SOC.leiloes().slice(-100).reverse().map(L => ({ id: L.id, gid: L.gid, grupo: gn(L.gid), status: L.status, bem: SOC.nomeBem(L), lanceMin: L.lanceMin, lance: L.lance || 0, lancador: L.lider ? nm(L.lider) : null, lances: (L.lances || []).length, devedor: nm(L.devedor), ate: L.ate, criado: L.criado, resultado: L.resultado || null }));
      return { cofres, vaquinhas: vaquinhas.sort((a, b) => (a.status === 'aberta' ? 0 : 1) - (b.status === 'aberta' ? 0 : 1) || b.criada - a.criada).slice(0, 200), leiloes, cfg: SOC.cfg(), padrao: SOC.PADRAO, opcoes: SOC.OPCOES_COFRE };
    },
    'POST /api/eco/social/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const SOC = await import('../utils/economiaSocial.js');
      const eco = DBm.loadEconomy(); let msg;
      if (b.acao === 'vaquinhaCancelar') { SOC.encerrarVaquinha(b.gid, b.id, null, eco, { devolver: true, forcar: true }); msg = 'Vaquinha cancelada e o dinheiro devolvido.'; }
      else if (b.acao === 'leilaoFechar') { const L = SOC.leiloes().find(x => x.id === b.id && x.status === 'aberto'); if (!L) throw new Error('Leilão não está aberto.'); L.ate = Date.now() - 1; const r = SOC.fecharLeiloes(eco); msg = `Leilão encerrado (${r.length} fechado).`; }
      else if (b.acao === 'config') { const P = SOC.PADRAO; if (!(b.chave in P)) throw new Error('Opção inválida.'); let v = b.valor; if (typeof P[b.chave] === 'number') { v = Number(String(v).replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); } else if (typeof P[b.chave] === 'boolean') v = !!v; return { cfg: SOC.salvarCfg({ [b.chave]: v }) }; }
      else throw new Error('Ação inválida.');
      ECO.comContexto({ cmd: 'painel', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg };
    },
    /* ---------- PROTEÇÃO ---------- */
    'GET /api/eco/protecao': async () => { const PRT = await import('../utils/protecao.js'); return { cfg: PRT.cfg(), padrao: PRT.PADRAO, alertas: PRT.alertas().slice(0, 150), auditoria: PRT.auditoria(300) }; },
    'POST /api/eco/protecao': async (_q, b) => {
      const PRT = await import('../utils/protecao.js');
      if (b.acao === 'vistos') { PRT.marcarVistos(); return { msg: 'Alertas marcados como vistos' }; }
      const P = PRT.PADRAO; if (!(b.chave in P)) throw new Error('Opção inválida.');
      let v = b.valor; if (typeof P[b.chave] === 'boolean') v = !!v; else { v = Number(String(v).replace(/\./g, '').replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); }
      return { cfg: PRT.salvarCfg({ [b.chave]: v }) };
    },
    /* ---------- EDITOR (empregos, cursos, loja, prêmios) ---------- */
    'GET /api/eco/editor': async () => {
      const ED = await import('../utils/editorEco.js'); const DBm = await import('../../utils/database.js');
      const eco = DBm.loadEconomy();
      return { ...ED.estado(), loja: Object.entries(eco.shop || {}).map(([k, it]) => ({ k, nome: it.name || k, tipo: it.type || '', preco: it.price || 0, base: it.basePrice || it.price || 0, oculto: !!it.oculto })) };
    },
    'POST /api/eco/editor': async (_q, b) => {
      const ED = await import('../utils/editorEco.js');
      if (b.secao === 'loja') {
        const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy(); const it = eco.shop?.[b.chave]; if (!it) throw new Error('Item não existe.');
        if ('preco' in b.dados) { const n = Number(String(b.dados.preco).replace(/\./g, '').replace(',', '.')); if (!(n >= 0 && n < 1e15)) throw new Error('Preço inválido.'); const fator = it.price && it.basePrice ? it.price / it.basePrice : 1; it.basePrice = Math.round(n / fator); it.price = Math.round(n); }
        if ('oculto' in b.dados) it.oculto = !!b.dados.oculto;
        DBm.saveEconomy(eco); return { msg: 'Salvo' };
      }
      if (b.acao === 'restaurar') return ED.restaurar(b.secao, b.chave);
      return ED.salvar(b.secao, b.chave, b.dados || {});
    },
    /* ---------- COLETA DE DÍVIDAS ---------- */
    'GET /api/eco/coleta': async () => { const COL = await import('../utils/coletaDividas.js'); const DBm = await import('../../utils/database.js'); const e = DBm.loadEconomy(); return { ...COL.estado(), campos: COL.CAMPOS, nomes: COL.NOMES, vencidas: COL.previa(e, { quem: 'vencidas' }), todas: COL.previa(e, { quem: 'todas' }) }; },
    'POST /api/eco/coleta': async (_q, b) => {
      const COL = await import('../utils/coletaDividas.js'), ECO = await import('../utils/economiaPro.js'), DBm = await import('../../utils/database.js');
      if (b.acao === 'config') { COL.salvarCfg({ [b.k]: b.v }); return { msg: 'Salvo', cfg: COL.cfg() }; }
      const e = DBm.loadEconomy(), quem = b.quem === 'vencidas' ? 'vencidas' : 'todas', fontes = Array.isArray(b.fontes) ? b.fontes.filter(f => COL.FONTES.includes(f)) : COL.FONTES.filter(f => COL.cfg()[f]); if (!fontes.length) throw new Error('Escolha pelo menos um lugar de onde tirar.');
      if (b.id && !e.users?.[b.id]) throw new Error('Pessoa não encontrada.'); const op = { quem, fontes, ids: b.id ? [b.id] : null };
      if (b.acao === 'previa') { if (b.id) { ECO.aplicarJuros(e.users[b.id]); const p = COL.calcular(e.users[b.id], op); return { n: p.pago > 0 ? 1 : 0, total: p.pago, deve: p.alvo, devedores: 1, de: p.de }; } return COL.previa(e, op); }
      if (b.acao !== 'coletar') throw new Error('Ação inválida.');
      const r = COL.coletar(e, { ...op, por: 'Painel' }); if (!r.devedores) throw new Error(quem === 'vencidas' ? 'Ninguém está com a dívida vencida.' : 'Ninguém está devendo.'); if (!r.n) throw new Error(b.id ? 'Essa pessoa não tem dinheiro nesses lugares.' : 'Quem deve não tem dinheiro nesses lugares agora.');
      ECO.comContexto({ cmd: 'coletadivida', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(e)); COL.avisar(r.l);
      return { msg: b.id ? `Coletei ${ECO.fmt(r.total)}. ${r.quitados ? 'Dívida quitada' : `Ainda deve ${ECO.fmt(r.l[0].resta)}`}` : `Coletei ${ECO.fmt(r.total)} de ${r.n} pessoa(s). ${r.quitados} quitaram${r.semSaldo ? ` e ${r.semSaldo} não tinham saldo` : ''}` };
    },
    /* ---------- LINK PÚBLICO ---------- */
    'GET /api/eco/link': async () => {
      const LP = await import('../utils/linkPublico.js'); const e = LP.estado();
      /* o túnel só ligava quando alguém pedia .bolsa: abrir esta aba já liga, para o link aparecer aqui */
      if (!e.url && e.cfg.ligado && !process.env.ASTA_SEM_TUNEL) { LP.garantirLink(1).catch(() => { }); e.ligando = true; }
      let meu = null;
      try { const DBm = await import('../../utils/database.js'); const eco = DBm.loadEconomy(); const c = JSON.parse(fs.readFileSync(new URL('../../config.json', import.meta.url), 'utf8')); const n = String(c.numerodono || '').replace(/\D/g, ''); const id = [c.lidowner, n && `${n}@s.whatsapp.net`].find(k => k && eco.users?.[k]); if (id && e.url) meu = LP.linkCarteira(e.url, id); } catch { }
      return { ...e, meu };
    },
    'POST /api/eco/link': async (_q, b) => {
      const LP = await import('../utils/linkPublico.js');
      if (b.acao === 'ligar') { LP.salvarCfg({ ligado: true }); const l = await LP.garantirLink(90e3); if (!l) throw new Error('Não consegui ligar: ' + (LP.estado().erro || 'sem resposta do Cloudflare')); return LP.estado(); }
      if (b.acao === 'desligar') { LP.salvarCfg({ ligado: false }); LP.desligarTunel(); return LP.estado(); }
      if (b.acao === 'url') { const u = String(b.url || '').trim(); if (u && !/^https:\/\/[\w.-]+(:\d+)?(\/.*)?$/.test(u)) throw new Error('Use um endereço https://'); LP.salvarCfg({ urlFixa: u }); if (u) await LP.servidor(); return LP.estado(); }
      if (b.acao === 'cor') { const { CORES } = await import('../utils/corSite.js'); if (!CORES[b.cor]) throw new Error('Cor inválida.'); LP.salvarCfg({ cor: b.cor }); return { ...LP.estado(), msg: 'Cor trocada no painel, no site dos jogadores e nas imagens' }; }
      if (b.acao === 'novo') { (await import('../utils/portfolio.js')).renovarLinks(); return { ...LP.estado(), msg: 'Links antigos invalidados' }; }
      throw new Error('Ação inválida.');
    },
    /* ---------- IMPOSTO ---------- */
    'GET /api/eco/impostos': async () => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const IMP = await import('../utils/impostos.js');
      const eco = DBm.loadEconomy(); if (IMP.vencer(eco)) DBm.saveEconomy(eco);
      const c = IMP.cfg(), E = IMP.estado();
      const sockI = global.__nazunaSock; const cRpg = sockI?.user ? await IMP.contasNoRpg(sockI, eco).catch(() => null) : null;
      const pessoas = Object.entries(eco.users || {}).map(([id, u]) => { const p = ECO.quem(id); const b = u.imposto; const sim = IMP.calcular(u, c); const noRpg = cRpg ? cRpg.ids.has(id) : null; return { id, nome: p.nome, num: p.num, noRpg, base: sim.base, previsto: noRpg === false ? 0 : sim.valor, efetiva: sim.efetiva, boleto: b ? { rodada: b.rodada, valor: b.pago && !b.vencido ? b.valor : (b.vencido ? b.viraDivida : b.valor), pago: !!b.pago && !b.cancelado && !b.perdoado, parcial: b.pagoParcial || 0, falta: IMP.restante(u), vence: b.vence, vencido: !!b.vencido, cancelado: !!b.cancelado, perdoado: !!b.perdoado, atraso: IMP.atraso(u)?.nivel || 0, penhorado: b.penhorado || 0 } : null, score: ECO.scoreDe(u) }; });
      const abertos = pessoas.filter(x => x.boleto && x.boleto.falta > 0);
      return { cfg: c, padrao: IMP.PADRAO, arrecadado: E.arrecadado, rodadas: E.rodadas.slice(0, 12), pessoas: pessoas.sort((a, b) => (b.boleto?.falta || 0) - (a.boleto?.falta || 0) || b.previsto - a.previsto), previsao: { n: pessoas.filter(x => x.previsto > 0).length, total: pessoas.reduce((a, x) => a + x.previsto, 0) }, abertos: { n: abertos.length, total: abertos.reduce((a, x) => a + x.boleto.falta, 0) }, tesouro: Number(eco.treasury) || 0, gruposRpg: cRpg?.grupos ?? null };
    },
    'POST /api/eco/impostos/acao': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const IMP = await import('../utils/impostos.js');
      const eco = DBm.loadEconomy(); const sock = global.__nazunaSock;
      const nb = { prefixo: global.__astaPrefixoAtual || '.', nomeBot: (() => { try { return JSON.parse(fs.readFileSync(path.join(SRC, 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })() };
      let msg;
      if (b.acao === 'gerar') {
        if (!sock?.user) throw new Error('O bot precisa estar conectado ao WhatsApp para saber quem está nos grupos com RPG.');
        const cRpg = await IMP.contasNoRpg(sock, eco);
        if (!cRpg.grupos) throw new Error('Nenhum grupo com o Modo RPG ligado. O imposto só vale para quem está em grupo com RPG.');
        const r = IMP.gerarRodada(eco, { porNome: 'Dono (painel web)', contas: cRpg.ids });
        ECO.comContexto({ cmd: 'imposto', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco));
        msg = `Rodada ${r.id}: ${r.n} boleto(s), ${ECO.fmt(r.total)} a arrecadar (${cRpg.grupos} grupo(s) com RPG; ${r.fora} fora do RPG não cobrados)`;
        if (r.n && sock?.user && b.avisar === 'grupos') { const g = await IMP.anunciarGrupos(sock, eco, nb); msg += ` · anunciando em ${g.grupos} grupo(s)`; }
        if (r.n && sock?.user && b.avisar === 'pv') { const n = await IMP.avisarPv(sock, eco, nb); msg += ` · mandando no privado de ${n}`; }
        if (r.n && !sock?.user && b.avisar) msg += ' · (bot desconectado: ninguém foi avisado)';
        return { msg };
      }
      if (b.acao === 'lembrar') { if (!sock?.user) throw new Error('O bot não está conectado ao WhatsApp agora.'); if (b.onde === 'pv') { const n = await IMP.avisarPv(sock, eco, { ...nb, ids: b.id ? [b.id] : null }); return { msg: `Lembrando ${n} pessoa(s) no privado` }; } const g = await IMP.anunciarGrupos(sock, eco, nb); return { msg: g.grupos ? `Lembrando ${g.pessoas} pessoa(s) em ${g.grupos} grupo(s)` : 'Ninguém com imposto aberto está em grupos com o bot' }; }
      if (b.acao === 'coletar') { const r = IMP.coletarTodos(eco); ECO.comContexto({ cmd: 'imposto', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg: r.n ? `Coletado ${ECO.fmt(r.total)} de ${r.n} pessoa(s): ${r.quitados} quitaram${r.parciais ? `, ${r.parciais} pagaram parte (o resto continua em aberto)` : ''}${r.semDinheiro ? `, ${r.semDinheiro} sem dinheiro nenhum` : ''}` : 'Nenhum boleto em aberto.' }; }
      if (b.acao === 'cancelar') { const n = IMP.cancelar(eco); DBm.saveEconomy(eco); return { msg: `${n} boleto(s) cancelado(s)` }; }
      if (b.acao === 'perdoar') { const u = eco.users?.[b.id]; if (!u) throw new Error('Pessoa não encontrada.'); IMP.perdoar(u); DBm.saveEconomy(eco); return { msg: 'Imposto perdoado' }; }
      if (b.acao === 'vencer') { const n = IMP.cfg().atraso === 'bloqueio' ? IMP.vencerAgora(eco) : IMP.vencer(eco, Infinity); ECO.comContexto({ cmd: 'imposto', porNome: 'Dono (painel web)' }, () => DBm.saveEconomy(eco)); return { msg: `${n} boleto(s) viraram dívida` }; }
      throw new Error('Ação inválida.');
    },
    'POST /api/eco/impostos/config': async (_q, b) => {
      const IMP = await import('../utils/impostos.js');
      const k = String(b.chave || ''), P = IMP.PADRAO; let v = b.valor;
      if (k === 'faixas') v = Array.isArray(v) ? v.map(([a, p]) => [Number(a) || 0, Number(p) || 0]) : IMP.lerFaixas(v);
      else if (!(k in P)) throw new Error('Opção inválida.');
      else if (typeof P[k] === 'boolean') v = !!v;
      else if (typeof P[k] === 'number') { v = Number(String(v).replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); }
      else if (k === 'base' && !['carteira+banco', 'banco', 'carteira', 'patrimonio'].includes(v)) throw new Error('Base inválida.');
      else if (k === 'atraso' && !['bloqueio', 'divida'].includes(v)) throw new Error('Modo inválido.');
      return { cfg: IMP.salvarCfg({ [k]: v }) };
    },

    /* ---------- CASSINO ---------- */
    'GET /api/eco/cassino': async () => {
      const DBm = await import('../../utils/database.js');
      const ECO = await import('../utils/economiaPro.js');
      const CAS = await import('../utils/cassino.js');
      const E = CAS.estado(), eco = DBm.loadEconomy();
      const jogos = Object.entries(CAS.JOGOS).map(([k, j]) => { const s = E.jogos[k] || { apostado: 0, pago: 0, n: 0, maior: 0 }; return { k, ...j, ...s, lucro: s.apostado - s.pago, rtp: s.apostado ? s.pago / s.apostado * 100 : null, ligado: !(CAS.cfg().jogosDesligados || []).includes(k) }; });
      const dias = Object.entries(E.dias).sort(([a], [b]) => a < b ? -1 : 1).slice(-30).map(([d, x]) => ({ d, ...x, lucro: x.apostado - x.pago }));
      const jog = Object.entries(eco.users || {}).filter(([, u]) => u?.cassino?.n).map(([id, u]) => { const p = ECO.quem(id); return { id, nome: p.nome, num: p.num, n: u.cassino.n, apostado: u.cassino.apostado || 0, pago: u.cassino.pago || 0, lucro: (u.cassino.pago || 0) - (u.cassino.apostado || 0), maior: u.cassino.maior || 0, aberto: u.cassino.mines ? 'mines' : u.cassino.bj ? 'blackjack' : null }; });
      const nomeDe = (x) => { if (x.nome) return x.nome; const p = x.id ? ECO.quem(x.id) : null; return p?.nome || p?.num || null; };
      const comp = {}; for (const b of E.loteria.bilhetes) { const c = comp[b.id] || (comp[b.id] = { id: b.id, nome: b.nome, n: 0 }); c.n++; }
      return {
        cfg: CAS.cfg(), padrao: CAS.PADRAO, total: { ...E.total, lucro: E.total.apostado - E.total.pago, rtp: E.total.apostado ? E.total.pago / E.total.apostado * 100 : null }, jackpot: E.jackpot, jogos, dias,
        grandes: E.grandes.slice(0, 20).map(g => ({ ...g, nome: nomeDe(g) })),
        jogadores: jog.sort((a, b) => b.apostado - a.apostado).slice(0, 40), nJogadores: jog.length,
        loteria: { pote: CAS.loteriaPote(), bilhetes: E.loteria.bilhetes.length, compradores: Object.values(comp).sort((a, b) => b.n - a.n).slice(0, 10), ultimo: E.loteria.ultimo, historico: E.loteria.historico.slice(0, 10) },
        bets: { rodada: E.bets.rodada, jogos: E.bets.jogos, apostas: E.bets.apostas.length, volume: E.bets.apostas.reduce((a, x) => a + x.valor, 0), porJogo: E.bets.jogos.map(j => { const l = E.bets.apostas.filter(a => a.jogo === j.id); return { id: j.id, n: l.length, v: [0, 1, 2].map(k => l.filter(a => a.k === k).reduce((s, a) => s + a.valor, 0)) }; }), resultados: E.bets.resultados.slice(0, 16) }
      };
    },
    'POST /api/eco/cassino/config': async (_q, b) => {
      const CAS = await import('../utils/cassino.js');
      const P = CAS.PADRAO; const k = String(b.chave || '');
      if (k === 'jogo') { const l = new Set(CAS.cfg().jogosDesligados || []); if (!CAS.JOGOS[b.jogo]) throw new Error('Jogo inválido.'); if (b.valor) l.delete(b.jogo); else l.add(b.jogo); return { cfg: CAS.salvarCfg({ jogosDesligados: [...l] }) }; }
      if (!(k in P)) throw new Error('Opção inválida.');
      let v = b.valor;
      if (typeof P[k] === 'boolean') v = !!v;
      else if (typeof P[k] === 'number') { const ECO = await import('../utils/economiaPro.js'); v = /[a-z]/i.test(String(v)) ? ECO.lerValor(String(v)) : Number(String(v).trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); if (!Number.isFinite(v) || v < 0) throw new Error('Número inválido.'); if (k === 'vantagemCasa' && v > 50) throw new Error('Vantagem da casa: no máximo 50%.'); if (k === 'loteriaHora' && v > 23) throw new Error('Hora de 0 a 23.'); }
      return { cfg: CAS.salvarCfg({ [k]: v }) };
    },
    'POST /api/eco/cassino/acao': async (_q, b) => {
      const CAS = await import('../utils/cassino.js');
      const E = CAS.estado();
      if (b.acao === 'sortear') { const r = await CAS.loteriaSortear(); return { msg: r ? `${r.nome || 'Alguém'} ganhou ${r.pote.toLocaleString('pt-BR')} (bilhete #${r.bilhete})` : 'Ninguém comprou bilhete.' }; }
      if (b.acao === 'encerrarBets') { const r = await CAS.betsEncerrar(); return { msg: r ? `Rodada encerrada: ${r.apostas} aposta(s), ${r.pagos.length} ganhador(es). Nova rodada aberta.` : 'Nova rodada aberta.' }; }
      if (b.acao === 'jackpot') { const ECO = await import('../utils/economiaPro.js'); const v = ECO.lerValor(String(b.valor || '')); if (!(v > 0)) throw new Error('Valor inválido.'); E.jackpot = v; CAS.gravarEstado(); return { msg: `Jackpot agora é ${v.toLocaleString('pt-BR')}` }; }
      if (b.acao === 'zerarStats') { E.total = { apostado: 0, pago: 0, n: 0 }; E.dias = {}; E.jogos = {}; E.grandes = []; CAS.gravarEstado(); return { msg: 'Estatísticas zeradas' }; }
      throw new Error('Ação inválida.');
    },

    /* ---------- respostas automáticas (globais) ---------- */
    'GET /api/autorespostas': async () => {
      const DBm = await import('../../utils/database.js');
      return { itens: (DBm.loadCustomAutoResponses() || []).map(r => ({ id: r.id, gatilho: r.trigger || r.received || '', tipo: r.response?.type || 'text', resposta: r.response?.content || r.response?.caption || r.response?.text || (typeof r.response === 'string' ? r.response : ''), em: r.createdAt || null })) };
    },
    'POST /api/autorespostas': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      if (b.apagar) { if (!DBm.deleteAutoResponse(null, String(b.apagar), true)) throw new Error('Não encontrei essa resposta.'); return {}; }
      const g = String(b.gatilho || '').trim().slice(0, 200), r = String(b.resposta || '').trim().slice(0, 4000);
      if (!g || !r) throw new Error('Preencha a mensagem que ativa e a resposta.');
      if (!await DBm.addAutoResponse(null, g, { type: 'text', content: r }, true)) throw new Error('Não consegui salvar.');
      return {};
    },

    /* ---------- aluguel ---------- */
    'GET /api/alugueis': async () => {
      const DBm = await import('../../utils/database.js');
      const d = DBm.loadRentalData(); const g = await listarGrupos().catch(() => ({}));
      const ids = new Set([...Object.keys(d.groups || {}), ...Object.keys(g)]);
      const itens = [...ids].map(id => { const st = DBm.getGroupRentalStatus(id); const exp = d.groups?.[id]?.expiresAt; return { id, nome: g[id]?.subject || null, noBot: !!g[id], membros: g[id]?.participants?.length || 0, ativo: !!st.active, permanente: exp === 'permanent', expira: exp && exp !== 'permanent' ? new Date(exp).getTime() : null }; })
        .sort((a, b) => (a.permanente ? 1 : 0) - (b.permanente ? 1 : 0) || (a.expira || 9e15) - (b.expira || 9e15));
      let codigos = []; try { const c = DBm.loadActivationCodes(); codigos = Object.entries(c.codes || {}).filter(([, x]) => !x.used).map(([k, x]) => ({ codigo: k, dias: x.duration, grupo: x.targetGroup || x.targetGroupId || null })).slice(0, 50); } catch { }
      return { modo: !!d.globalMode, itens, codigos };
    },
    'POST /api/aluguel': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      if (b.modo !== undefined) { DBm.setRentalMode(!!b.modo); return { modo: !!b.modo }; }
      if (b.codigo) { const dias = b.dias === 'permanent' ? 'permanent' : Number(b.dias); const r = DBm.generateActivationCode(dias, gidOk(b.gid) ? b.gid : null); if (!r?.success && !r?.code) throw new Error(r?.message || 'Não consegui criar o código.'); return { codigo: r.code || r }; }
      if (!gidOk(b.gid)) throw new Error('Grupo inválido.');
      const dias = b.dias === 'permanent' ? 'permanent' : Number(b.dias);
      if (dias !== 'permanent' && !(dias > 0 && dias <= 3650)) throw new Error('Dias inválidos.');
      const st = DBm.getGroupRentalStatus(b.gid);
      const r = (st.active && !st.permanent && dias !== 'permanent' && b.somar !== false) ? DBm.extendGroupRental(b.gid, dias) : DBm.setGroupRental(b.gid, dias);
      if (r?.success === false) throw new Error(r.message || 'Não consegui salvar.');
      return {};
    },
    'POST /api/aluguel/remover': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      const d = DBm.loadRentalData(); if (d.groups?.[b.gid]) { delete d.groups[b.gid]; DBm.saveRentalData(d); }
      return {};
    },

    /* ---------- intervalo entre comandos ---------- */
    /* ---------- proteção das transmissões (!protecaotm) ---------- */
    'GET /api/protecaotm': async () => {
      const V = await import('../utils/vigiaTm.js');
      const g = await listarGrupos().catch(() => ({}));
      return { cfg: V.cfg(), grupos: V.lista().map(x => ({ ...x, nome: g[x.gid]?.subject || x.gid, membros: g[x.gid]?.participants?.length || 0, saiu: !g[x.gid], historico: V.situacao(x.gid).historico.slice(0, 8) })) };
    },
    'POST /api/protecaotm': async (_q, b) => {
      const V = await import('../utils/vigiaTm.js');
      if (b.perdoar) { if (!gidOk(b.perdoar)) throw new Error('Grupo inválido.'); V.perdoar(b.perdoar); try { await sock()?.sendMessage(b.perdoar, { text: '✅ O dono do bot perdoou o grupo: advertências e punições zeradas. Os comandos voltaram ao normal.' }); } catch { } return {}; }
      if (b.advertir) {
        if (!gidOk(b.advertir)) throw new Error('Grupo inválido.');
        const r = V.advertir(b.advertir), so = sock();
        if (r.punicao?.tipo === 'saida') { try { await so.sendMessage(b.advertir, { text: `🚪 *O bot está saindo deste grupo* (${r.adv} advertências por apagar as transmissões).\n\n📞 Para analisar a situação, fale com o dono: wa.me/${numDe(lerCfg().numerodono)}` }); await new Promise(x => setTimeout(x, 1500)); await so.groupLeave(b.advertir); } catch { } }
        else { try { await so.sendMessage(b.advertir, { text: `🚨 *O GRUPO LEVOU UMA ADVERTÊNCIA* (${r.adv}) do dono do bot, por apagar as transmissões.${r.punicao ? `\n🔒 Punição: *${V.nomePunicao(r.punicao)}* até ${V.dataBR(r.punicao.ate)}.` : ''}` }); } catch { } }
        return r;
      }
      const BOOL = ['ativo', 'tm', 'divdono', 'avisarGrupo', 'avisarDono'];
      if (BOOL.includes(b.chave)) { V.mudar(b.chave, !!b.valor); return { cfg: V.cfg() }; }
      if (V.PERGUNTAS[b.chave]) { const r = V.aplicar(b.chave, String(b.valor)); if (!r.ok) throw new Error(r.msg.replace(/^❌\s*/, '').replace(/\*/g, '')); return { cfg: V.cfg() }; }
      throw new Error('Opção inválida.');
    },
    'GET /api/intervalo': async () => {
      const ITV = await import('../utils/intervaloCmd.js');
      const g = global.__astaPainelGrupos?.g || {};
      const c = ITV.cfg();
      const pessoas = (lista) => lista.map(x => ({ chave: x.k, nome: (() => { const n = NM.nomeDe(x.k, x.num); return n && /[\p{L}\p{N}]/u.test(n) ? n : null; })(), numero: x.num || x.k, adv: x.adv || 0, avisos: x.avisos || 0, restritoAte: x.restritoAte || 0, total: x.total || 0, restricoes: x.restricoes || 0 }));
      return { cfg: c, grupos: Object.entries(g).map(([id, m]) => ({ id, nome: m.subject || id, membros: (m.participants || []).length, on: c.grupos === 'todos' || (Array.isArray(c.grupos) && c.grupos.includes(id)) })).sort((a, b) => a.nome.localeCompare(b.nome)), restritos: pessoas(ITV.restritos()), comAdv: pessoas(ITV.comAdv()) };
    },
    'POST /api/intervalo': async (_q, b) => {
      const ITV = await import('../utils/intervaloCmd.js');
      const c = ITV.cfg();
      if (b.liberar) { ITV.liberar(ITV.chave(b.liberar)); return {}; }
      if (b.restringir) { const d = String(b.restringir).replace(/\D/g, ''); if (d.length < 8) throw new Error('Número inválido.'); const h = Number(b.horas) || c.restricaoHoras; return { ate: ITV.restringir(ITV.chave(d), h, d) }; }
      if (b.grupo) { let l = c.grupos === 'todos' ? [] : [...(c.grupos || [])]; l = b.on ? [...new Set([...l, b.grupo])] : l.filter(x => x !== b.grupo); ITV.mudar('grupos', l); return { grupos: l }; }
      const ok = { ativo: 'b', seg: [1, 3600], grupos: 'g', pv: 'b', avisosPorAdv: [1, 20], advPorRestricao: [1, 20], restricaoHoras: [0.02, 720], avisarDono: 'b', isentarAdmins: 'b' };
      const t = ok[b.chave]; if (!t) throw new Error('Opção inválida.');
      let v = b.valor;
      if (t === 'b') v = !!v; else if (t === 'g') v = v === 'todos' ? 'todos' : (Array.isArray(v) ? v : []); else { v = Number(v); if (!(v >= t[0] && v <= t[1])) throw new Error(`Use um valor entre ${t[0]} e ${t[1]}.`); }
      ITV.mudar(b.chave, v);
      return { cfg: ITV.cfg() };
    },

    /* ---------- cartas colecionáveis ---------- */
    'GET /api/cartas': async () => {
      const NV = await import('../novos/index.js');
      let d = {}; try { d = JSON.parse(fs.readFileSync(path.join(DB, 'extras', 'novos.json'), 'utf-8')); } catch { }
      const users = d.cartas || {};
      const pts = (u) => Object.entries(u.c || {}).reduce((a, [id, q]) => a + (q > 0 ? NV.RARIDADES[NV.CARTAS[id - 1]?.rar]?.pts || 0 : 0), 0);
      const rank = Object.entries(users).map(([n, u]) => ({ numero: n, nome: (() => { const z = NM.nomeDe(n); return z && /[\p{L}\p{N}]/u.test(z) ? z : null; })(), pontos: pts(u), unicas: Object.values(u.c || {}).filter(q => q > 0).length, total: u.total || 0 })).filter(x => x.unicas).sort((a, b) => b.pontos - a.pontos).slice(0, 30);
      const posse = {}; for (const u of Object.values(users)) for (const [id, q] of Object.entries(u.c || {})) if (q > 0) posse[id] = (posse[id] || 0) + 1;
      const g = global.__astaPainelGrupos?.g || {};
      const ligados = []; try { for (const f of fs.readdirSync(GRUPOS_DIR)) { if (!f.endsWith('.json')) continue; const gd = lerJ(path.join(GRUPOS_DIR, f), {}); if (gd.colecao) { const id = f.slice(0, -5); ligados.push({ id, nome: g[id]?.subject || id.split('@')[0], freq: gd.colecaoFreq || 45 }); } } } catch { }
      return { cartas: NV.CARTAS.map(c => ({ ...c, donos: posse[c.id] || 0 })), raridades: NV.RARIDADES, rank, colecionadores: rank.length, grupos: ligados };
    },

    'GET /api/subdonos': async () => {
      const DBm = await import('../../utils/database.js');
      return { itens: (DBm.loadSubdonos() || []).map(j => ({ jid: j, nome: (() => { const z = NM.nomeDe(j); return z && /[\p{L}\p{N}]/u.test(z) ? z : null; })(), numero: numDe(j), lid: /@lid$/.test(j), pn: /@lid$/.test(j) ? (global.__astaLidPn?.get(numDe(j)) || null) : null })) };
    },
    'POST /api/subdonos': async (_q, b) => {
      const DBm = await import('../../utils/database.js');
      if (b.remover) { const r = await DBm.removeSubdono(b.remover, sock()); if (r?.success === false) throw new Error(r.message || 'Não consegui remover.'); return {}; }
      const d = String(b.numero || '').replace(/\D/g, ''); if (d.length < 10) throw new Error('Número inválido.');
      const n = d.length <= 11 ? '55' + d : d;
      let jid = `${n}@s.whatsapp.net`;
      try { const r = await sock()?.onWhatsApp(n); jid = (r || []).find(x => x?.exists)?.jid || jid; } catch { }
      const r = await DBm.addSubdono(jid, lerCfg().numerodono, sock());
      if (r?.success === false) throw new Error(r.message || 'Não consegui adicionar.');
      return {};
    },

    /* ---------- backup ---------- */
    'GET /api/backup': async (_q, _b, res) => {
      const { makeZip } = await import('../utils/extras.js');
      const files = []; let total = 0;
      const pular = /(^|[\\/])(qr-code[^\\/]*|backups-sessao|tmp|logs-comandos|painel-agenda|midias-salvas)([\\/]|$)|\.tmp$/i;
      (function andar(d, rel = '') {
        for (const n of fs.readdirSync(d, { withFileTypes: true })) {
          const r = rel ? `${rel}/${n.name}` : n.name;
          if (pular.test(r)) continue;
          const pth = path.join(d, n.name);
          if (n.isDirectory()) andar(pth, r);
          else if (n.isFile() && /\.json$/i.test(n.name)) { const st = fs.statSync(pth); if (st.size < 15 * 1024 * 1024 && total < 150 * 1024 * 1024) { files.push({ name: `database/${r}`, data: fs.readFileSync(pth) }); total += st.size; } }
        }
      })(DB);
      try { files.push({ name: 'config.json', data: Buffer.from(JSON.stringify({ ...lerCfg(), apikey_vex: '' }, null, 2)) }); } catch { }
      const zip = makeZip(files);
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="backup-bot-${dataHoje()}.zip"`, 'Cache-Control': 'no-store' });
      res.end(zip);
      return undefined;
    },
    'POST /api/transmissao': async (_q, b) => {
      const texto = String(b.texto || '').trim().slice(0, 6000);
      const arq = b.arquivo || (b.imagem ? (String(b.imagem).startsWith('data:') ? b.imagem : `data:image/jpeg;base64,${b.imagem}`) : null);
      const midia = arq ? conteudoMidia(arq, b.nomeArq, texto) : null;
      if (arq && !midia) throw new Error('Arquivo inválido.');
      if (!texto && !midia) throw new Error('Escreva o texto ou escolha um arquivo.');
      const p = global.__astaPainelTm;
      if (p && !p.fim && !p.stop) throw new Error('Já tem uma transmissão em andamento.');
      const n = await transmitir(texto, midia, b.grupos, !!b.marcarTodos);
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
          if (!v && ['manutencaoMotivo', 'registroTermos'].includes(b.chave)) { delete cfg[b.chave]; salvarConfig(cfg); return { valor: '' }; } // vazio = volta o texto padrão
          if (!v) throw new Error('Não pode ficar vazio.');
          if (b.chave === 'prefixo' && (v === '$' || /\s/.test(v))) throw new Error('Prefixo inválido.');
          cfg[b.chave] = v;
        }
      } else throw new Error('Opção inválida.');
      salvarConfig(cfg);
      if (b.chave === 'economia') global.__astaEconomia = cfg.economia === true;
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
      const ch = { bv: 'bvModeloPadrao', reg: 'registroModelo', regg: 'registroGrupoMoldura' }[b.tipo];
      if (!ch || !Number.isInteger(n) || n < 0) throw new Error('Modelo inválido.');
      if (n > 60 || (b.tipo === 'regg' && n < 1)) throw new Error('Modelo inválido.');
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
    /* ---------- GRÁFICOS: gerais, por pessoa e por grupo ---------- */
    'GET /api/graficos': async (q) => {
      const tipo = q.get('tipo') || 'geral'; const dias = Math.max(1, Math.min(60, Number(q.get('dias')) || 14));
      const DBm = await import('../../utils/database.js'); const ECO = await import('../utils/economiaPro.js'); const PORT = await import('../utils/portfolio.js');
      const eco = DBm.loadEconomy(); const us = eco.users || {}; const g = global.__astaPainelGrupos?.g || {};
      const listaDias = []; for (let i = dias - 1; i >= 0; i--) listaDias.push(diasAtras(i)); const listaAnt = []; for (let i = dias * 2 - 1; i >= dias; i--) listaAnt.push(diasAtras(i));
      // dinheiro que entrou por dia no período anterior (para comparar)
      const entAnt = (filtro) => { const m = Object.fromEntries(listaAnt.map(d => [d, 0])); for (const x of ECO.movimentos({ dias: dias * 2, limite: 300000, ...(filtro || {}) })) { if (x.campo === 'divida' || !(x.delta > 0)) continue; const d = new Date(x.t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); if (d in m) m[d] += x.delta; } return listaAnt.map(d => m[d]); };
      const semana = (d) => new Date(d + 'T12:00:00-03:00').getDay();
      // movimentos de dinheiro agregados por dia (entrou / saiu) e por comando
      const movDia = (filtro) => { const porDia = Object.fromEntries(listaDias.map(d => [d, { ent: 0, sai: 0, n: 0 }])); const porCmd = {}; const porHora = Array(24).fill(0);
        for (const m of ECO.movimentos({ dias, limite: 200000, ...(filtro || {}) })) { if (m.campo === 'divida' || !Number.isFinite(m.delta)) continue; const d = new Date(m.t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); const x = porDia[d]; if (!x) continue; if (m.delta > 0) x.ent += m.delta; else x.sai -= m.delta; x.n++; const c = porCmd[m.cmd || '?'] || (porCmd[m.cmd || '?'] = { cmd: m.cmd || '?', ent: 0, sai: 0 }); if (m.delta > 0) c.ent += m.delta; else c.sai -= m.delta; porHora[Number(new Date(m.t).toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' })) % 24] += Math.abs(m.delta); }
        return { dias: listaDias.map(d => ({ dia: d, ...porDia[d] })), cmds: Object.values(porCmd).sort((a, b) => (b.ent + b.sai) - (a.ent + a.sai)).slice(0, 12), porHora }; };
      const logs = (filtro, lista = listaDias) => { const porDia = [], heat = Array.from({ length: 7 }, () => Array(24).fill(0)), cmds = {}, quem = {}, grupos = {};
        for (const d of lista) { const l = lerLogComandos(d).filter(filtro || (() => true)); const uni = new Set(); for (const c of l) { heat[semana(d)][c.h]++; uni.add(c.quem); if (c.cmd) cmds[c.cmd] = (cmds[c.cmd] || 0) + 1; const u = quem[c.quem] || (quem[c.quem] = { nome: c.nome, n: 0 }); u.n++; if (c.grupo) grupos[c.grupo] = (grupos[c.grupo] || 0) + 1; } porDia.push({ dia: d, total: l.length, unicos: uni.size }); }
        return { porDia, heat, cmds: Object.entries(cmds).sort((a, b) => b[1] - a[1]).slice(0, 12), quem: Object.entries(quem).sort((a, b) => b[1].n - a[1].n).slice(0, 10).map(([j, u]) => ({ numero: numReal(j), nome: nomeLog(j, u.nome), n: u.n })), grupos: Object.entries(grupos).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, n]) => ({ id, nome: g[id]?.subject || id.split('@')[0], n })) }; };
      if (tipo === 'geral') {
        const pats = Object.entries(us).map(([id, u]) => ({ id, v: Math.max(0, (Number(u.wallet) || 0) + (Number(u.bank) || 0) + ECO.valorInvestido(u)) })).sort((a, b) => b.v - a.v);
        const tot = pats.reduce((a, x) => a + x.v, 0) || 1; const fatia = (f) => pats.slice(0, Math.max(1, Math.ceil(pats.length * f))).reduce((a, x) => a + x.v, 0) / tot * 100;
        const faixas = [['até 1 mil', '< 1 mil', 0, 1e3], ['de 1 mil a 10 mil', '1 mil', 1e3, 1e4], ['de 10 mil a 100 mil', '10 mil', 1e4, 1e5], ['de 100 mil a 1 milhão', '100 mil', 1e5, 1e6], ['de 1 a 10 milhões', '1 mi', 1e6, 1e7], ['de 10 a 100 milhões', '10 mi', 1e7, 1e8], ['de 100 milhões a 1 bilhão', '100 mi', 1e8, 1e9], ['mais de 1 bilhão', '1 bi+', 1e9, Infinity]].map(([n, c, a, b]) => ({ nome: n, curto: c, n: pats.filter(x => x.v >= a && x.v < b).length }));
        let serie = ECO.serie().filter(p => p.t >= Date.now() - dias * 864e5); if (serie.length > 500) { const ps = Math.ceil(serie.length / 500); serie = serie.filter((_, i) => i % ps === 0 || i === serie.length - 1); }
        const top = pats.slice(0, 10).map(x => ({ ...x, nome: NOME(x.id) }));
        const agoraT = { carteiras: 0, bancos: 0, investido: 0 }; for (const u of Object.values(us)) { agoraT.carteiras += Math.max(0, Number(u.wallet) || 0); agoraT.bancos += Math.max(0, Number(u.bank) || 0); agoraT.investido += ECO.valorInvestido(u); }
        return { usoAnt: logs(null, listaAnt).porDia.map(d => d.total), entAnt: entAnt(), agora: agoraT, dias, serie: serie.map(p => ({ t: p.t, carteiras: p.carteiras, bancos: p.bancos, investido: p.investido || 0, dividas: p.dividas || 0, tesouro: p.tesouro || 0, jogadores: p.jogadores, indice: p.indice })), mov: movDia(), uso: logs(), riqueza: { faixas, top1: fatia(0.01), top10: fatia(0.1), top50: fatia(0.5), jogadores: pats.length, top } };
      }
      if (tipo === 'pessoa') {
        let id = String(q.get('id') || ''); if (!us[id]) id = Object.keys(us).find(k => numDe(k) === numDe(id)) || id; const u = us[id]; if (!u) throw new Error('Essa pessoa ainda não tem conta na economia.');
        const num = numDe(id); const p = ECO.quem(id) || {};
        const pat = PORT.serieDe(id, dias <= 1 ? '24h' : dias <= 7 ? '7d' : '30d');
        // saldo da carteira e do banco depois de cada movimento (do mais antigo para o mais novo)
        const ms = ECO.movimentos({ dias, id, limite: 5000 }).reverse();
        const cart = [], banco = []; for (const m of ms) { if (!Number.isFinite(m.saldo)) continue; if (m.campo === 'carteira' && (m.id === id || !m.proprio)) cart.push([m.t, m.saldo]); if (m.campo === 'banco') banco.push([m.t, m.saldo]); }
        const pv = (j) => numDe(j) === num || String(j).includes(num);
        return { id, nome: p.nome || ('+' + num), agora: { carteira: Number(u.wallet) || 0, banco: Number(u.bank) || 0, investido: ECO.valorInvestido(u), divida: Number(u.divida?.valor) || 0 }, patrimonio: pat, carteira: cart.slice(-600), banco: banco.slice(-600), mov: movDia({ id }), uso: logs(c => pv(c.quem)) };
      }
      if (tipo === 'grupo') {
        const gid = q.get('id'); if (!gidOk(gid)) throw new Error('Grupo inválido.');
        return { id: gid, nome: g[gid]?.subject || gid.split('@')[0], membros: g[gid]?.participants?.length || g[gid]?.size || 0, uso: logs(c => c.grupo === gid), usoAnt: logs(c => c.grupo === gid, listaAnt).porDia.map(d => d.total) };
      }
      throw new Error('Tipo inválido.');
    },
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
        usuarios: Object.entries(users).sort((a, b) => b[1].n - a[1].n).slice(0, 10).map(([j, u]) => ({ numero: numReal(j), nome: nomeLog(j, u.nome), n: u.n })),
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
        const { corNome } = await import('../utils/corSite.js');
        /* v10.97.1: a versão dos arquivos (?v=) sai do conteúdo deles — o navegador nunca mostra um arquivo velho guardado */
        let ver = ''; try { const cr = await import('crypto'); ver = cr.createHash('md5').update(['painel.css', 'painel.js', 'uplot.min.js', 'uplot.min.css', 'uicons.css'].map(n => { try { return fs.readFileSync(path.join(__dirname, 'assets', n)); } catch { return ''; } }).join('|')).digest('hex').slice(0, 10); } catch { }
        let html = fs.readFileSync(APP_HTML, 'utf-8').replace('@COR@', corNome()); if (ver) html = html.replace(/\?v=[0-9a-f]{6,}/g, '?v=' + ver);
        return res.end(html);
      }
      if (url.pathname === '/favicon.ico') { res.writeHead(204); return res.end(); }
      // ícones (Flaticon) e outros arquivos fixos do painel: sem senha
      if (url.pathname.startsWith('/assets/')) {
        const nome = path.basename(url.pathname), f = path.join(__dirname, 'assets', nome);
        if (!/^[\w.-]+$/.test(nome) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
        const tipo = { '.woff2': 'font/woff2', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' }[path.extname(nome)] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'public, max-age=604800' });
        return res.end(fs.readFileSync(f));
      }
      const tk = req.headers['x-token'] || url.searchParams.get('t');
      if (tk !== token) { await new Promise(r => setTimeout(r, 400)); return falha(res, 'Senha do painel errada. Peça um link novo com !painelweb on', 401); }

      // imagens
      if (url.pathname === '/img/modelo') {
        const img = await previaModelo(url.searchParams.get('tipo'), Number(url.searchParams.get('n')));
        if (!img) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' });
        return res.end(img);
      }
      if (url.pathname === '/img/carta') {
        const NV = await import('../novos/index.js');
        const c = NV.CARTAS[Number(url.searchParams.get('id')) - 1];
        if (!c) { res.writeHead(404); return res.end(); }
        const k = 'carta:' + c.id; let b = previas.get(k);
        if (!b) { b = await sharp(await NV.cartaImagem(c)).resize(300).webp({ quality: 85 }).toBuffer(); previas.set(k, b); }
        res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'private, max-age=86400' });
        return res.end(b);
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
      if (req.method === 'POST' && r !== undefined) setTimeout(() => enviarTodos('mudou', { areas: ['painel'], rota: url.pathname, em: Date.now() }), 150);
      if (req.method === 'POST' && /^\/api\/(eco|economia)/.test(url.pathname) && r !== undefined) { import('../utils/protecao.js').then(PRT => PRT.registrar({ quem: 'painel', nome: 'Painel web', dono: true, cmd: url.pathname.replace('/api/', ''), args: JSON.stringify(corpo || {}).slice(0, 200), resultado: (r && r.msg) || null })).catch(() => { }); }
      if (r === undefined) return; // a rota já respondeu
      return ok(res, r);
    } catch (e) {
      try { return falha(res, e?.message || 'Erro no painel.', 500); } catch { }
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '0.0.0.0', resolve); });
  global.__astaPainel = server;
  vigiarDados();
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
