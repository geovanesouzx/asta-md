/**
 * ★彡 ASTA MD 彡★ — BOTÕES AUTOMÁTICOS + SUGESTÃO DE COMANDOS
 *
 * 1) LIGA/DESLIGA COM BOTÕES (para TODOS os comandos de ativar/desativar)
 *    O bot lê o próprio index.js e descobre sozinho quais comandos são de ligar/desligar:
 *      • "flip"  → o comando só inverte (ex.: groupData.x = !groupData.x)
 *      • "arg"   → o comando entende on/off, 1/0, ativar/desativar…
 *    - comando sem nada          → aparece o painel com ✅ ATIVAR / ❌ DESATIVAR
 *    - comando + on/off/1/0/…    → liga ou desliga de verdade (no "flip", se ele inverteu
 *                                   para o lado errado, o bot roda de novo sem mostrar o erro)
 *
 * 2) DICAS VIRAM BOTÕES (em qualquer resposta de comando)
 *    - "Use .x confirmar"        → ✅ CONFIRMAR / ❌ CANCELAR
 *    - ".x on/off" / "[on/off]"  → ✅ ATIVAR / ❌ DESATIVAR
 *
 * 3) COMANDO ERRADO → 5 comandos parecidos com a % de chance (e botão para usar)
 */
import { sendButtons, quickReply, listButton } from './buttonMenu.js';

const ON = new Set(['on', 'ligar', 'ativar', 'ativa', 'liga', 'enable']);
const OFF = new Set(['off', 'desligar', 'desativar', 'desativa', 'desliga', 'disable']);
/** on/off pedido? ('1'/'0' só vale para comando que já usa 1/0, porque em outros o 1 é outra opção, ex.: !bemvindo 1) */
export function pedido(w, info) {
  const x = String(w || '').toLowerCase();
  if (ON.has(x)) return 'on';
  if (OFF.has(x)) return 'off';
  if (info?.mapa?.on === '1' && x === '1') return 'on';
  if (info?.mapa?.on === '1' && x === '0') return 'off';
  return null;
}

// comandos que parecem liga/desliga mas NÃO são (ou têm fluxo próprio)
const IGNORAR = new Set([
  'status', 'boton', 'botoff', 'divdono', 'togglecmdvip', 'antipv', 'antipv2', 'antipv3', 'antipv4', 'antipvmessage', 'antipvmsg',
  'atualizar', 'registrar', 'menu', 'bangeral', 'torneio', 'backupdados', 'gruposinativos', 'inativos', 'suporte', 'ticket', 'modoaluguel'
]);

let MAPA = null;

/** Lê o index.js e monta { comando -> { tipo, mapa:{on,off}, chave } } */
export function escanearToggles(codigo) {
  const sw = codigo.indexOf('switch (command)');
  const re = /\n[ \t]*case '([^']+)':/g;
  const pos = [];
  let m;
  while ((m = re.exec(codigo))) if (m.index > sw) pos.push([m.index, m[1], re.lastIndex]);
  const grupos = [];
  let cur = null;
  for (const [ini, nome, fim] of pos) {
    if (cur && codigo.slice(cur.fim, ini).trim() === '') { cur.nomes.push(nome); cur.fim = fim; }
    else { cur = { ini, nomes: [nome], fim }; grupos.push(cur); }
  }
  const OBJ = '([A-Za-z_$][\\w$]*)';
  const CAM = '((?:\\.\\w+|\\[[^\\]\\n]{1,40}\\])+)';
  const mapa = new Map();
  for (let k = 0; k < grupos.length; k++) {
    const g = grupos[k];
    const bloco = codigo.slice(g.ini, k + 1 < grupos.length ? grupos[k + 1].ini : codigo.length).slice(0, 20000);
    if (!/ativad|desativad|ligad[oa]s?\b|desligad[oa]s?\b/i.test(bloco) && !/^(anti|auto|modo)/.test(g.nomes[0])) continue;
    const chaves = new Set();
    for (const mm of bloco.matchAll(new RegExp(`${OBJ}${CAM}\\s*=\\s*!\\s*\\1\\2(?![\\w.\\[])`, 'g'))) chaves.add(mm[1] + mm[2]);
    const verd = new Set([...bloco.matchAll(new RegExp(`${OBJ}${CAM}\\s*=\\s*true\\b`, 'g'))].map(x => x[1] + x[2]));
    const fals = new Set([...bloco.matchAll(new RegExp(`${OBJ}${CAM}\\s*=\\s*false\\b`, 'g'))].map(x => x[1] + x[2]));
    for (const c of verd) if (fals.has(c)) chaves.add(c);
    const toks = new Set([...bloco.matchAll(/['"](on|off|ativar|desativar|ligar|desligar|1|0)['"]/g)].map(x => x[1]));
    let tipo = null, mapaTok = null;
    if (toks.has('on') && toks.has('off')) { tipo = 'arg'; mapaTok = { on: 'on', off: 'off' }; }
    else if (toks.has('ativar') && toks.has('desativar')) { tipo = 'arg'; mapaTok = { on: 'ativar', off: 'desativar' }; }
    else if (toks.has('ligar') && toks.has('desligar')) { tipo = 'arg'; mapaTok = { on: 'ligar', off: 'desligar' }; }
    else if (toks.has('1') && toks.has('0') && /args\[0\]|\bq\b/.test(bloco)) { tipo = 'arg'; mapaTok = { on: '1', off: '0' }; }
    else if (chaves.size) tipo = 'flip';
    if (!tipo) continue;
    const chave = [...chaves].find(c => /^(groupData|geral)\./.test(c)) || null;
    for (const nome of g.nomes) if (!IGNORAR.has(nome) && !nome.startsWith('__')) mapa.set(nome, { tipo, mapa: mapaTok, chave, principal: g.nomes[0] });
  }
  return mapa;
}

export function toggles(codigoFn) {
  if (!MAPA) { try { MAPA = escanearToggles(codigoFn()); } catch (e) { console.error('[BOTÕES AUTO] scan:', e.message); MAPA = new Map(); } }
  return MAPA;
}

/** Lê o estado atual (true/false/null) de "groupData.x.y" ou "geral.x" */
export function lerEstado(chave, ctx) {
  if (!chave) return null;
  const partes = chave.match(/[A-Za-z_$][\w$]*/g);
  let v = ctx[partes[0]];
  for (const p of partes.slice(1)) { if (v == null) return null; v = v[p]; }
  if (v === undefined) return false;
  return typeof v === 'boolean' ? v : (v && typeof v === 'object' ? (v.enabled ?? v.ativo ?? v.on ?? null) : !!v);
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nomeBonito = (c) => c.replace(/_/g, ' ').toUpperCase();

/** Painel ✅ ATIVAR / ❌ DESATIVAR */
export async function enviarPainel(sock, from, info, prefix, cmd, estado) {
  const st = estado === true ? '✅ *LIGADO*' : estado === false ? '❌ *DESLIGADO*' : null;
  const txt = `⚙️ *${nomeBonito(cmd)}*${st ? `\n\nAgora está: ${st}` : ''}\n\nEscolha uma opção 👇`;
  try {
    return await sendButtons(sock, from, {
      text: txt, footer: '★彡 ASTA MD 彡★', quoted: info,
      buttons: [quickReply('✅ ATIVAR', `${prefix}${cmd} on`), quickReply('❌ DESATIVAR', `${prefix}${cmd} off`)]
    });
  } catch {
    return sock.sendMessage(from, { text: `${txt}\n\n• ${prefix}${cmd} on\n• ${prefix}${cmd} off` }, { quoted: info });
  }
}

/** Descobre se um texto de resposta tem uma dica que pode virar botão */
export function botoesDaDica(texto, prefix, cmdAtual, togglesMapa) {
  if (!texto || texto.length > 3500) return null;
  const P = esc(prefix);
  // "Use .x confirmar"
  const conf = [...texto.matchAll(new RegExp(`${P}([a-z0-9_]+(?:[ \\t]+(?!confirmar)[^\\s*_\`"'.,!?)]+){0,3})[ \\t]+confirmar\\b`, 'gi'))];
  const confU = [...new Set(conf.map(x => x[1].trim()))];
  if (confU.length === 1) return [quickReply('✅ CONFIRMAR', `${prefix}${confU[0]} confirmar`), quickReply('❌ CANCELAR', `${prefix}__astacancelar`)];
  // ".x on/off" · ".x sub on/off" · ".x [on/off]" · ".x ativar/desativar" · ".x 1/0"
  const onoff = [...texto.matchAll(new RegExp(`${P}([a-z0-9_]+)((?:[ \\t]+(?!on\\b|off\\b|ativar|desativar|1\\b|0\\b)[a-z0-9_]+)?)[ \\t]*[\\[<(]?[ \\t]*(on[ \\t]*[/|][ \\t]*off|ativar[ \\t]*[/|][ \\t]*desativar|ligar[ \\t]*[/|][ \\t]*desligar|1[ \\t]*[/|][ \\t]*0)\\b`, 'gi'))];
  const alvos = [...new Map(onoff.map(x => [(x[1] + x[2]).toLowerCase().trim(), x])).values()];
  if (alvos.length === 1) {
    const x = alvos[0];
    const base = (x[1] + x[2]).trim();
    const par = x[3].toLowerCase().replace(/\s/g, '').split(/[/|]/);
    return [quickReply('✅ ATIVAR', `${prefix}${base} ${par[0]}`), quickReply('❌ DESATIVAR', `${prefix}${base} ${par[1]}`)];
  }
  return null;
}

/**
 * Embrulha o socket do comando:
 *  - dicas em texto viram botões
 *  - modo "anexar": o 1º texto do comando ganha ✅ ATIVAR / ❌ DESATIVAR (comando liga/desliga sem nada)
 *  - modo "segurar": guarda os textos (para conferir se o liga/desliga foi para o lado certo)
 */
export function embrulhar(real, from, info, prefix, cmdAtual, opts = {}) {
  const st = { segurar: !!opts.segurar, buffer: [], anexar: opts.anexar || null, anexado: false, semDicas: !!opts.semDicas };
  const mandarComBotoes = async (jid, content, o, botoes) => {
    try {
      return await sendButtons(real, jid, {
        text: content.text, footer: '★彡 ASTA MD 彡★', mentions: content.mentions || [],
        quoted: o?.quoted || info, buttons: botoes
      });
    } catch { return real.sendMessage(jid, content, o); }
  };
  const sendMessage = async (jid, content, o) => {
    const ehTexto = content && typeof content.text === 'string' && !content.edit && !content.delete && !content.react && !content.buttons && !content.sections && !content.interactiveMessage;
    if (jid !== from || !ehTexto) return real.sendMessage(jid, content, o);
    if (st.segurar) { st.buffer.push([jid, content, o]); return { key: { remoteJid: jid, fromMe: true, id: 'ASTA' + Date.now() } }; }
    // resposta de ativar/desativar, confirmar/cancelar…: sai só o texto, sem botões de novo
    let botoes = st.semDicas ? null : botoesDaDica(content.text, prefix, cmdAtual);
    if (!botoes && st.anexar && !st.anexado) botoes = [quickReply('✅ ATIVAR', `${prefix}${st.anexar} on`), quickReply('❌ DESATIVAR', `${prefix}${st.anexar} off`)];
    if (botoes) { st.anexado = true; return mandarComBotoes(jid, content, o, botoes); }
    return real.sendMessage(jid, content, o);
  };
  const sock = new Proxy(real, {
    get(t, k) {
      if (k === 'sendMessage') return sendMessage;
      if (k === '__astaReal') return real;
      const v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    }
  });
  return {
    sock, st,
    textos: () => st.buffer.map(([, c]) => c.text).join('\n'),
    async soltar() { const b = st.buffer; st.buffer = []; st.segurar = false; for (const [j, c, o] of b) await sendMessage(j, c, o); },
    descartar() { st.buffer = []; st.segurar = false; }
  };
}

/** Pelo texto da resposta: o comando ficou ligado (true), desligado (false) ou não dá pra saber (null)? */
export function estadoPeloTexto(t) {
  const s = String(t || '').toLowerCase();
  // a primeira palavra que aparece decide ("ativado ... para desativar use" = ligado)
  const iOff = s.search(/desativad|desligad/);
  const iOn = s.search(/(?<!des)ativad|(?<!des)ligad/);
  if (iOff < 0 && iOn < 0) return null;
  if (iOff < 0) return true;
  if (iOn < 0) return false;
  return iOn < iOff;
}

/* ===================== SUGESTÃO DE COMANDOS ===================== */
function dl(a, b) { // Damerau-Levenshtein (troca de letras vizinhas conta como 1)
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
const tira = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** chance (0-100) de "digitado" ser "nome" */
export function chance(digitado, nome) {
  const a = tira(digitado), b = tira(nome);
  if (!a || !b) return 0;
  if (a === b) return 100;
  let s = (1 - dl(a, b) / Math.max(a.length, b.length)) * 100;
  if (b.startsWith(a) && a.length >= 3) s = Math.max(s, 72 + 25 * (a.length / b.length));          // começou a digitar
  else if (a.startsWith(b) && b.length >= 3) s = Math.max(s, 62 + 30 * (b.length / a.length));     // digitou a mais
  else if (b.includes(a) && a.length >= 4) s = Math.max(s, 58 + 30 * (a.length / b.length));
  if (a[0] === b[0]) s += 4;
  return Math.max(0, Math.min(99, Math.round(s)));
}
export function sugerir(digitado, nomes, qtd = 5) {
  const vistos = new Set();
  return nomes
    .filter(n => n && !n.startsWith('__') && n !== digitado && !vistos.has(n) && vistos.add(n))
    .map(nome => ({ nome, p: chance(digitado, nome) }))
    .filter(x => x.p >= 40)
    .sort((x, y) => y.p - x.p || x.nome.length - y.nome.length)
    .slice(0, qtd);
}
export async function enviarSugestoes(sock, from, info, prefix, digitado, lista, cabecalho, descs = {}) {
  const barra = (p) => '▰'.repeat(Math.round(p / 10)) + '▱'.repeat(10 - Math.round(p / 10));
  const linhas = lista.map((x, i) => `${['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'][i]} *${prefix}${x.nome}* — ${x.p}%\n      ${barra(x.p)}`);
  const tema = /☘️/.test(cabecalho);
  const txt = tema
    ? `${cabecalho}\n\n🔮 *${['Você quis dizer', 'Será que era', 'Talvez você procure', 'O grimório sugere', 'Feitiços parecidos'][Math.floor(Math.random() * 5)]}:*\n${lista.map(x => `✦ *${prefix}${x.nome}* — ${x.p}%\n   ${barra(x.p)}`).join('\n')}\n\n👇 Toque no botão e escolha o feitiço`
    : `${cabecalho}\n\n🔎 *Você quis dizer:*\n\n${linhas.join('\n')}\n\n👇 Toque no botão e escolha o comando`;
  try {
    return await sendButtons(sock, from, {
      text: txt, footer: '★彡 ASTA MD 彡★', quoted: info,
      buttons: [listButton('🔎 COMANDOS PARECIDOS', [{
        title: `Parecidos com ${prefix}${digitado}`.slice(0, 24),
        rows: lista.map(x => ({ title: `${prefix}${x.nome}`, description: `🎯 ${x.p}% de chance${descs[x.nome] ? ` · ${descs[x.nome]}` : ''}`.slice(0, 72), id: `${prefix}${x.nome}` }))
      }])]
    });
  } catch {
    return sock.sendMessage(from, { text: txt.replace(/\n\n👇 Toque no botão e escolha o (comando|feitiço)/, '') }, { quoted: info });
  }
}
