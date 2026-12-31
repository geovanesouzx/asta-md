/**
 * ★彡 ASTA MD 彡★ — TESTE AUTOMÁTICO  (npm run testar)
 *
 * 1) Confere se TODOS os arquivos .js do bot abrem sem erro de escrita (node --check).
 * 2) Liga o bot numa cópia temporária (não mexe nos seus dados nem na sessão do WhatsApp)
 *    e manda vários comandos de mentira num grupo de teste, vendo se algum dá erro.
 *
 * Não precisa do WhatsApp conectado. Use antes de ligar uma versão nova:
 *     npm run testar
 *     npm run testar -- --ver   (mostra também o que o bot respondeu)
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(AQUI, '..');          // dados/src
const RAIZ = path.resolve(SRC, '..', '..');    // pasta do bot
const verde = (t) => `\x1b[32m${t}\x1b[0m`, vermelho = (t) => `\x1b[31m${t}\x1b[0m`, amarelo = (t) => `\x1b[33m${t}\x1b[0m`;
let falhas = 0;
const escrever = (...a) => process.stdout.write(a.join(' ') + '\n');

/* ---------------- 1) ERROS DE ESCRITA ---------------- */
console.log('\n🔎 1/2 — Conferindo os arquivos do bot...');
const arquivos = [];
(function andar(d) {
  for (const n of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, n.name);
    if (n.isDirectory()) { if (!/^(node_modules|database|tmp|temp|midias)$/.test(n.name)) andar(p); }
    else if (/\.(m?js|cjs)$/.test(n.name) && n.name !== '.index-bom.js') arquivos.push(p);
  }
})(SRC);
for (const f of arquivos) {
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf-8' });
  if (r.status !== 0) {
    falhas++;
    console.log(vermelho(`   ❌ ${path.relative(RAIZ, f)}`));
    console.log('      ' + String(r.stderr).split('\n').filter(Boolean).slice(0, 4).join('\n      '));
  }
}
if (!falhas) console.log(verde(`   ✅ ${arquivos.length} arquivos sem erro de escrita`));
else { console.log(vermelho(`\n❌ ${falhas} arquivo(s) com erro. Corrija antes de ligar o bot.`)); process.exit(1); }

/* ---------------- 2) COMANDOS DE MENTIRA ---------------- */
escrever('\n🤖 2/2 — Testando comandos num grupo de mentira (cópia temporária, seus dados não são mexidos)...');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'asta-teste-'));
const copiar = (de, para) => {
  fs.mkdirSync(para, { recursive: true });
  for (const n of fs.readdirSync(de, { withFileTypes: true })) {
    if (n.name === 'node_modules' || n.name === 'database' || n.name === 'logs') continue;
    const a = path.join(de, n.name), b = path.join(para, n.name);
    if (n.isDirectory()) copiar(a, b); else fs.copyFileSync(a, b);
  }
};
copiar(path.join(RAIZ, 'dados'), path.join(TMP, 'dados'));
fs.mkdirSync(path.join(TMP, 'dados', 'database'), { recursive: true });
if (process.env.TESTE_DATABASE) fs.cpSync(process.env.TESTE_DATABASE, path.join(TMP, 'dados', 'database'), { recursive: true }); // testar com os dados de verdade
if (process.env.TESTE_ECONOMIA) fs.copyFileSync(process.env.TESTE_ECONOMIA, path.join(TMP, 'dados', 'database', 'economy.json')); // testar com uma economia de verdade
fs.copyFileSync(path.join(RAIZ, 'package.json'), path.join(TMP, 'package.json'));
{ // no teste não abre o painel web nem usa a sessão de verdade
  const cTeste = path.join(TMP, 'dados', 'src', 'config.json');
  try { const c = JSON.parse(fs.readFileSync(cTeste, 'utf-8')); delete c.painelPorta; delete c.painelToken; fs.writeFileSync(cTeste, JSON.stringify(c, null, 2)); } catch { }
}
fs.symlinkSync(path.join(RAIZ, 'node_modules'), path.join(TMP, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');
process.chdir(TMP);

// o bot escreve muita coisa no console: durante o teste só aparece o resultado
console.log = console.info = console.warn = console.debug = console.error = () => { };

// sem internet durante o teste (nenhum comando de verdade sai daqui)
const axios = (await import('axios')).default;
axios.defaults.adapter = async (cfg) => { throw new Error('sem internet no teste: ' + cfg.url); };

const { proto } = await import('baileys');
const handler = (await import(pathToFileURL(path.join(TMP, 'dados', 'src', 'index.js')).href)).default;
const cfg = JSON.parse(fs.readFileSync(path.join(TMP, 'dados', 'src', 'config.json'), 'utf-8'));
const P = cfg.prefixo || '!';
const DONO = `${String(cfg.lidowner || '').replace(/@.*/, '') || '111111111111'}@lid`;
const G = '120363000000000001@g.us', MEMBRO = '100000000001@lid', BOT = `${String(cfg.numerodono || '5500000000000').replace(/\D/g, '')}@s.whatsapp.net`;
const participantes = [{ id: DONO, admin: 'superadmin' }, { id: BOT, admin: 'admin' }, { id: MEMBRO, admin: null }];
let saida = [], idEnvio = 0, ultimaTm = null;
const sock = new Proxy({
  user: { id: BOT.replace('@', ':1@'), lid: '999999999999:1@lid' }, ws: { isOpen: true }, __astaMidiaSegura: false,
  sendMessage: async (j, c) => { saida.push(c.text || c.caption || Object.keys(c)[0]); return { key: { id: 'T' + (++idEnvio) } }; },
  relayMessage: async (j, m) => { try { const d = proto.Message.decode(proto.Message.encode(m).finish()); const im = d.interactiveMessage || d.viewOnceMessage?.message?.interactiveMessage; saida.push(im?.body?.text || d.listMessage?.description || 'botões'); if (process.env.ASTA_TESTE_BOTOES && (d.listMessage || d.viewOnceMessage?.message?.listMessage)) { const lm = d.listMessage || d.viewOnceMessage.message.listMessage; saida.push('[LISTA] ' + (lm.buttonText || '') + ' :: ' + (lm.sections || []).map(sc => `${sc.title}: ${(sc.rows || []).map(r => r.title).join('/')}`).join(' | ')); } else if (process.env.ASTA_TESTE_BOTOES && (d.buttonsMessage || d.viewOnceMessage?.message?.buttonsMessage)) { const bm = d.buttonsMessage || d.viewOnceMessage.message.buttonsMessage; saida.push('[BOTÕES] ' + (bm.buttons || []).map(b => `${b.buttonText?.displayText}→${b.buttonId}`).join(' ; ')); } else if (process.env.ASTA_TESTE_BOTOES) { const bs = im?.nativeFlowMessage?.buttons || []; saida.push('[BOTÕES] ' + bs.map(b => { try { const p = JSON.parse(b.buttonParamsJson || '{}'); return b.name === 'single_select' ? `LISTA(${p.title}: ${(p.sections || []).map(sc => sc.rows.map(r => r.title).join('/')).join(' | ')})` : `${p.display_text}→${p.id || p.url || ''}`; } catch { return b.name; } }).join(' ; ')); } } catch { saida.push('botões'); } },
  groupMetadata: async () => ({ id: G, subject: 'Grupo de teste', owner: DONO, participants: participantes }),
  groupFetchAllParticipating: async () => ({ [G]: { id: G, subject: 'Grupo de teste', owner: DONO, participants: participantes }, ...(process.env.ASTA_TESTE_GRUPOS ? Object.fromEntries(Array.from({ length: Number(process.env.ASTA_TESTE_GRUPOS) }, (_, i) => [`12036300000000${i}@g.us`, { id: `12036300000000${i}@g.us`, subject: `Cidade ${i + 1}`, participants: participantes.slice(0, 1 + i) }])) : {}) }),
  ev: { on() { }, off() { } }
}, { get: (t, k) => (k in t ? t[k] : (typeof k === 'string' ? async () => ({}) : undefined)) });
(await import(pathToFileURL(path.join(TMP, 'dados', 'src', 'utils', 'midiaSegura.js')).href)).envolverEnvio(sock);
global.__nazunaSock = sock;

const COMANDOS = [
  'menu', 'menufig', 'menudown', 'menuadm', 'ping', 'regras', 'piada', 'sorte', 'caraoucoroa', 'roletarussa',
  'minado', 'minado a1', 'vod', 'deboche', 'frasedeamor', 'euamor_pizza', 'bhaskara 1 -5 6', 'raizquadrada 144',
  'gerarsenha 12', 'dinextenso 1250,90', 'validarcpf 52998224725', 'rankddd', 'tagme', 'mutados', 'advs',
  'antilinkgp', 'barraprogresso', 'autobaixar', 'similaridade', 'forca', 'forca a', 'comousar figurinha',
  'menu categorias', 'menu texto', 'menu figurinha', 'menu baixar video', 'comousar ban', 'comousar', 'comousar xyzab', 'limitecmd', 'status', 'bemvindo modelo 15', 'bolsa', 'investimentos', 'grafico dolar', 'grafico bitcoin 7d', 'emprestimo', 'divida', 'devedores', 'inflacao', 'acoesantigas', 'cassino', 'tigrinho 100', 'roleta', 'mines', 'jogos', 'loteria', 'vagas', 'carreira', 'bico', 'cursos', 'salarios', 'bolsa cripto', 'investir', 'dep', 'imposto', 'score', 'poupanca', 'cdb', 'seguro', 'empresa', 'empresas', 'eventoeco', 'autoexclusao', 'x1', 'cobrarimposto', 'bemvindo modelo 47', 'saidamodelo 58', 'saidamodelo 0', 'registromodelo 36', 'registromodelo 0', 'registrogrupomodelo 51', 'registromodelo 19', 'bemvindo modelo 25', 'bvpadrao 15', 'bvpadrao 31', 'bemvindo modelo 26', 'registromodelo 29', 'dependencias', 'podio', 'stexto 2 Teste', 'figsrecentes', 'apresentar', 'economia', 'ytdlp', 'tiktok', 'play', 'legendabvpadrao', 'legendabvpadrao 7', 'legendabvpadrao 99', 'legendabvpadrao Olá #numerodele#, bem-vindo ao #nomedogp#!', 'legendabvpadrao original', 'legendabv', 'legendabv 5', 'legendabv 99', 'legendabv padrao', 'legendabv Oi #numerodele#', 'legendabvmodelos', 'legendabvmodelos 5', 'legendabvmodelos usar 5', 'termosgrupo', 'registrogrupo', 'registrargp', 'registrargp aceito', 'gruposregistrados', 'registrogrupomodelo 3', 'colecao', 'colecao on', 'cartadiaria', 'cartadiaria', 'album', 'minhascartas', 'vercarta 47', 'vercarta raposa', 'capturar', 'rankcartas', 'darcarta', 'trocarcarta', 'aceitartroca', 'protecao', 'protecao media', 'protecao off', 'rankmensal', 'rankmensal on', 'relatoriodiario', 'relatoriodiario agora', 'bvvideo', 'bvvideo on', 'figaudio', 'add', 'add 11 98765-4321', 'entrar', 'entrar https://chat.whatsapp.com/AbCdEf1234567', 'temabot', 'registrogrupomodelo 15', 'registrogrupomodelo 30', 'registrogrupomodelo 31', 'registrogrupomodelo', 'registromodelo 35', 'registromodelo 50', 'registromodelo 51', 'registromodelo', 'registromodelo 0', 'aprovargp', 'temabot', 'menubn', 'comousar ban', 'hd', 'fullhd', 'novidades', 'sugestao', 'sugestao um comando que faz figurinha de áudio', 'sugestoes', 'sugestoes aprovar 1 boa ideia', 'enviarnovidades', 'enviarnovidades confirmar', 'twitter https://x.com/fulano/status/123', 'baixar https://x.com/fulano/status/123', 'baixar foto https://x.com/fulano/status/123', 'low', 'low 3', 'modelostm', 'modelostm 4', 'modelostm 1', 'tmmsem', 'slote', 'sanimar', 'sanimar zoom', 'smeme a | b', 'sremix', 'packgp', 'packgp add', 'packgp ver', 'fila', 'playlist', 'cortar', 'meusdownloads', 'filtro', 'filtro vintage', 'colagem', 'recortar', 'restaurar', 'bandeira', 'emojigame', 'missaodiaria', 'temporada', 'boss', 'atacar', 'boss', 'antispamgp', 'antispamgp off', 'regrasprimeira off', 'painelgp', 'painelgp antispamgp', 'relatoriogp', 'backupgp', 'restaurargp', 'resumirlink', 'corrigir', 'traduzirfig', 'beta', 'beta off', 'limitediario', 'limitediario off', 'relatoriosemanal', 'relatoriosemanal agora', 'maisusados', 'memoriagp', 'memoriagp add o grupo é de anime', 'memoriagp limpar', 'saidamodelo 0', 'oquemudou', 'sugestoes feita 1 já está no bot', 'comousar sticker', 'registrogrupo dias', { txt: 'olha esse codigo abcdef12 aqui' }, { txt: 'https://site.com/a3f9b2c1e5' }, 'block', { txt: '11 98765-4321' }, { txt: '3 dias' }, 'bloqueados', { cmd: 'menu', de: 'membro', alt: '551187654321@s.whatsapp.net', espera: /bloqueado/i }, 'desblock 1187654321', { cmd: 'ping', de: 'membro', alt: '5511987654321@s.whatsapp.net', semEspera: /bloqueado/i }, 'block 5511987654321 dias', { txt: '2' }, 'block 5575920016995 1 hora', 'block +55 (11) 98765-4321 30 min', 'block 1187654321 permanente', 'desblock 1', 'bloqueados', 'intervalo', 'intervalo 5', 'intervalo aqui', 'intervalo todos', 'intervalo avisos 3', 'intervalo restricao 24h', { cmd: 'ping', de: 'membro', alt: '5521912345678@s.whatsapp.net', semEspera: /espere|advert/i }, { cmd: 'ping', de: 'membro', alt: '5521912345678@s.whatsapp.net', espera: /espere/i }, { cmd: 'ping', de: 'membro', alt: '5521912345678@s.whatsapp.net', espera: /espere/i }, { cmd: 'ping', de: 'membro', alt: '5521912345678@s.whatsapp.net', espera: /advert/i }, 'intervalo restritos', 'intervalo avisos', { txt: '4' }, 'intervalo restricao', { txt: '12h' }, 'intervalo tempo', { txt: 'abc' }, { txt: 'cancelar' }, 'intervalo liberar', { txt: '11 98765-4321' }, 'intervalo restringir', { txt: '21912345678 2h' }, 'intervalo', 'intervalo avisos 3', 'intervalo restricao 24h', 'intervalo restringir 21912345678 2h', 'intervalo restritos', 'intervalo liberar 21912345678', 'intervalo off', 'menucanal', 'canais', 'cpost oi', 'addcanal https://whatsapp.com/channel/abc', 'cfonte negrito oi', 'cestilos', 'comousarcanal cagendar', 'atualizar auto', { txt: '#canal teste' }, 'menuextras', 'menuextras fig', 'comousar scor', 'menufig', 'menuvip', 'menuadm', 'menubn', 'logoneon azul Geovane', 'ttpestilo fogo Oi', 'ttpcor', 'scor', 'antitipo figurinha on', 'antitipo', 'fecharas 22:30', 'protecoesextras', 'limparprotecoes', 'quemvai pagar o lanche', 'rankde fofo', 'converter 10 km mi', 'converter 30 c f', 'hash sha256 oi', 'horaem toquio', 'job padeiro', 'mochila', 'diagnostico', 'cposttitulo gamer oi', 'cfonte gotico oi', 'cpronto', 'choroscopo leao', 'cmodelo aviso teste', 'mfig', 'fx bass 10', 'tocar', 'efeito', 'efeito bass 10', 'protecaotm', 'protecaotm limite 3', 'protecaotm periodo 2 semanas', 'protecaotm grupos', 'advgrupo', 'rankrep', 'repbn', 'denuncias', 'aposta', 'dinheiro', 'antilink', 'itens', { cmd: 'adicionardinheiro @100000000001 10', de: 'outro', espera: /dono/i }, { cmd: 'removerdinheiro @100000000001 10', de: 'outro', espera: /dono/i }, 'adicionardinheiro @100000000001 10', 'xyzqwk'
];
const ERRO_TEXTO = /ocorreu um erro|deu um erro|erro ao processar|is not defined|cannot read|undefined is not/i;
let mid = 0, ok = 0;
// --so "cmd1|cmd2|..." roda só esses (para investigar um sistema)
const SO = (() => { const i = process.argv.indexOf('--so'); return i > -1 ? process.argv[i + 1].split('|').map(x => x.startsWith('{') ? JSON.parse(x) : x) : null; })();
// --arquivo lista.txt → um comando por linha (sem o prefixo) · --json saida.json → guarda todas as respostas (para revisar)
const ARQ_LISTA = (() => { const i = process.argv.indexOf('--arquivo'); return i > -1 ? fs.readFileSync(process.argv[i + 1], 'utf-8').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.startsWith('{') ? JSON.parse(l) : l) : null; })();
const JSON_SAIDA = (() => { const i = process.argv.indexOf('--json'); return i > -1 ? process.argv[i + 1] : null; })();
const RESULTADOS = [];
for (const item of (SO || ARQ_LISTA || COMANDOS)) {
  const it = typeof item === 'string' ? { cmd: item } : item;
  const c = it.cmd ?? (it.enviaTm ? '(o bot manda uma transmissão)' : it.apaga ? '(um admin apaga a transmissão)' : `(texto) ${it.txt}`);
  saida = [];
  if (global.__astaErrors) global.__astaErrors.length = 0; // a lista guarda só 50: zera a cada comando
  const antes = 0;
  let excecao = null;
  try {
    const quem = String(it.de || '').includes('@') ? it.de : it.de === 'membro' ? MEMBRO : it.de === 'outro' ? `${200000000000 + mid}@lid` : DONO; // 'outro' = um membro comum diferente a cada comando (não cai no anti-spam)
    // { enviaTm: true } → o bot manda uma transmissão (fica registrada) · { apaga: true } → alguém apaga a última transmissão
    if (it.enviaTm) { const V = await import(pathToFileURL(path.join(TMP, 'dados', 'src', 'funcs', 'utils', 'vigiaTm.js')).href); const r = await sock.sendMessage(G, { text: '📡 transmissão de teste' }); V.registrar('tm', G, r); ultimaTm = r.key.id; }
    else if (it.apaga) await handler(sock, { key: { remoteJid: G, participant: quem, fromMe: false, id: 'TESTE' + (++mid) }, message: { protocolMessage: { type: 0, key: { remoteJid: G, fromMe: true, id: ultimaTm } } }, pushName: 'Teste', messageTimestamp: Math.floor(Date.now() / 1000) }, {}, new Map(), null);
    else await Promise.race([new Promise((_, rej) => setTimeout(() => rej(new Error('demorou mais de 45s')), 45000)), handler(sock, { key: { remoteJid: it.pv ? (it.pv === true ? '5511987654321@s.whatsapp.net' : it.pv) : G, ...(it.pv ? {} : { participant: quem }), ...(it.alt ? { participantAlt: it.alt } : {}), fromMe: false, id: 'TESTE' + (++mid) }, message: (() => { let t = it.cmd != null ? P + it.cmd : it.txt; if (t === '$CAPTCHA') t = [...(global.__astaRegFlow?.values() || [])].find(f => f.stage === 'codigo')?.codigo || '0000'; const m = [...String(t).matchAll(/@(\d{6,})/g)].map(x => /^55\d{10,11}$/.test(x[1]) ? `${x[1]}@s.whatsapp.net` : `${x[1]}@lid`); return m.length ? { extendedTextMessage: { text: t, contextInfo: { mentionedJid: m } } } : { conversation: t }; })(), pushName: 'Teste', messageTimestamp: Math.floor(Date.now() / 1000) }, {}, new Map(), null)]);
  } catch (e) { excecao = e; }
  await new Promise(r => setTimeout(r, 250));
  const novos = (global.__astaErrors || []).slice(antes).filter(e => !/sem internet no teste|ENOTFOUND|getaddrinfo/i.test(e.msg));
  let textoErro = saida.find(t => ERRO_TEXTO.test(String(t)));
  if (!textoErro && it.espera && !saida.some(t => it.espera.test(String(t)))) textoErro = `esperava ${it.espera} e veio: ${saida.join(' | ').slice(0, 200)}`;
  if (!textoErro && it.semEspera && saida.some(t => it.semEspera.test(String(t)))) textoErro = `não devia aparecer ${it.semEspera}`;
  if (excecao || novos.length || textoErro) {
    falhas++;
    escrever(vermelho(`   ❌ ${P}${c}`));
    escrever('      ' + String(excecao?.message || novos[0]?.msg || textoErro).split('\n').slice(0, 3).join('\n      '));
  } else if (!saida.length) {
    escrever(amarelo(`   ⚠️ ${P}${c} — não respondeu nada`));
  } else ok++;
  if (JSON_SAIDA) RESULTADOS.push({ cmd: c, de: it.de || 'dono', saida: saida.map(t => String(t).slice(0, 600)), erro: excecao ? String(excecao.stack || excecao).slice(0, 800) : null, logs: novos.map(e => String(e.msg).slice(0, 600)), textoErro: textoErro || null });
  if (process.argv.includes('--ver')) escrever(`   ── ${P}${c}\n` + saida.map(t => '      ' + String(t).slice(0, 700).replace(/\n/g, '\n      ')).join('\n'));
}
if (JSON_SAIDA) fs.writeFileSync(JSON_SAIDA, JSON.stringify(RESULTADOS, null, 1));
escrever(falhas ? vermelho(`\n❌ ${falhas} problema(s) encontrado(s). ${ok} comando(s) ok.`) : verde(`\n✅ Tudo certo: ${ok} comandos testados sem erro.`));
// apaga a cópia (primeiro só o ATALHO do node_modules, para nunca apagar o node_modules de verdade)
try { const nm = path.join(TMP, 'node_modules'); try { fs.unlinkSync(nm); } catch { fs.rmdirSync(nm); } } catch { }
try { if (!fs.existsSync(path.join(TMP, 'node_modules'))) fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
process.exit(falhas ? 1 : 0);
