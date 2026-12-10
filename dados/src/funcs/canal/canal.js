// ★彡 ASTA MD 彡★ — SISTEMA DE CANAIS (.menucanal) — v10.38
// Controla canais do WhatsApp em que o número do bot é administrador:
// postar (texto, mídia, enquete), modelos prontos, fontes, estilo/assinatura,
// agendamento, posts diários/semanais, postagem automática com IA, espelho de grupo,
// reações, visualizações e gerência (nome, descrição, foto, seguir, silenciar...).
// Funciona no privado do bot (ou em qualquer chat do dono) com um "canal ativo",
// e de forma experimental digitando o comando dentro do próprio canal.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { proto } from 'baileys';
import { decorarTm, MODELOS_TM } from '../utils/novasFuncoes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR = path.join(__dirname, '..', '..', '..', 'database');
const ARQ = path.join(DB_DIR, 'canais.json');
const MIDIAS = path.join(DB_DIR, 'canal-midias');

/* ============================ BANCO ============================ */
const PADRAO = () => ({ canais: {}, ativo: null, estilo: 0, assinatura: '', rodape: '', titulo: 'AVISO', linkNoFim: false, emojiAuto: false, autoReagir: '', pausado: false, agendados: [], diarios: [], semanais: [], autoposts: [], espelhos: {}, historico: [], seguidoresHist: {}, rascunhos: {} });
export function ler() {
  try { const j = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); return { ...PADRAO(), ...j }; } catch { return PADRAO(); }
}
export function salvar(db) {
  try { fs.mkdirSync(DB_DIR, { recursive: true }); fs.writeFileSync(ARQ, JSON.stringify(db, null, 2)); } catch (e) { console.error('[CANAL] salvar:', e.message); }
  atualizarGeridos(db);
}
export function atualizarGeridos(db = ler()) {
  global.__astaCanaisGeridos = new Set(Object.keys(db.canais || {}));
}
atualizarGeridos();

const agoraSP = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const hhmm = (d = agoraSP()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const hojeISO = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const dataBR = (t) => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const sa = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

/* ============================ FONTES ============================ */
const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const mapa = (maius, minus, nums) => { const m = {}; const M = [...maius], m2 = [...minus], n = nums ? [...nums] : null; for (let i = 0; i < 26; i++) { m[ALF[i]] = M[i]; m[ALF[26 + i]] = m2[i]; } if (n) for (let i = 0; i < 10; i++) m[ALF[52 + i]] = n[i]; return m; };
const FONTES = {
  cnegrito: mapa('𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙', '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳', '𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗'),
  citalico: mapa('𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍', '𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧'),
  cnegritoitalico: mapa('𝑨𝑩𝑪𝑫𝑬𝑭𝑮𝑯𝑰𝑱𝑲𝑳𝑴𝑵𝑶𝑷𝑸𝑹𝑺𝑻𝑼𝑽𝑾𝑿𝒀𝒁', '𝒂𝒃𝒄𝒅𝒆𝒇𝒈𝒉𝒊𝒋𝒌𝒍𝒎𝒏𝒐𝒑𝒒𝒓𝒔𝒕𝒖𝒗𝒘𝒙𝒚𝒛'),
  cgotico: mapa('𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅', '𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟'),
  ccursiva: mapa('𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩', '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃'),
  cduplo: mapa('𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ', '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫', '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡'),
  cmono: mapa('𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉', '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣', '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿'),
  ccirculo: mapa('ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ', 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ', '⓪①②③④⑤⑥⑦⑧⑨'),
  cquadrado: mapa('🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉', '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉'),
  clargo: mapa('ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ', 'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ', '０１２３４５６７８９'),
  cpequeno: mapa('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ')
};
const INV = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', '.': '˙', ',': "'", '?': '¿', '!': '¡', "'": ',' };
export function aplicarFonte(nome, t) {
  const base = String(t || '').normalize('NFD');
  if (nome === 'cinvertido') return [...base.replace(/[\u0300-\u036f]/g, '').toLowerCase()].reverse().map(c => INV[c] || c).join('');
  if (nome === 'criscado') return [...String(t)].map(c => c === ' ' || c === '\n' ? c : c + '̶').join('');
  if (nome === 'csublinhado') return [...String(t)].map(c => c === ' ' || c === '\n' ? c : c + '̲').join('');
  const m = FONTES[nome]; if (!m) return t;
  return [...base].map(c => m[c] || c).join('').normalize('NFC');
}
const NOMES_FONTES = { cnegrito: 'negrito', citalico: 'itálico', cnegritoitalico: 'negrito itálico', cgotico: 'gótico', ccursiva: 'cursiva', cduplo: 'contorno', cmono: 'máquina de escrever', ccirculo: 'em círculos', cquadrado: 'em quadrados', clargo: 'larga', cpequeno: 'versalete', cinvertido: 'de ponta-cabeça', criscado: 'riscada', csublinhado: 'sublinhada' };

/* ============================ MODELOS PRONTOS (sem IA) ============================ */
const L = '━━━━━━━━━━━━━━━';
const MODELOS = {
  caviso: { n: 'Aviso', f: (t) => `📢 *AVISO*\n${L}\n${t}\n${L}` },
  cnoticia: { n: 'Notícia (título | texto)', f: (t) => { const [a, ...b] = t.split('|'); return `🗞️ *${a.trim().toUpperCase()}*\n\n${b.join('|').trim()}`; } },
  cnovidade: { n: 'Novidade', f: (t) => `✨ *NOVIDADE!*\n\n${t}` },
  cpromo: { n: 'Promoção', f: (t) => `🔥 *PROMOÇÃO*\n${L}\n${t}\n${L}\n⏳ Por tempo limitado!` },
  cevento: { n: 'Evento (nome | data | local)', f: (t) => { const [a, b, c] = t.split('|').map(x => (x || '').trim()); return `🎉 *${a.toUpperCase()}*\n\n📅 ${b || 'em breve'}${c ? `\n📍 ${c}` : ''}\n\nNão perca! 💫`; } },
  csorteio: { n: 'Sorteio (prêmio | regras)', f: (t) => { const [a, ...b] = t.split('|'); return `🎁 *SORTEIO!*\n\n🏆 Prêmio: *${a.trim()}*\n\n📋 Como participar:\n${b.join('|').trim() || 'em breve'}\n\nBoa sorte a todos! 🍀`; } },
  cregras: { n: 'Regras (uma por linha ou ;)', f: (t) => `📜 *REGRAS*\n${L}\n${t.split(/[;\n]/).map(x => x.trim()).filter(Boolean).map((x, i) => `${i + 1}. ${x}`).join('\n')}\n${L}` },
  cboasvindas: { n: 'Boas-vindas aos seguidores', f: (t) => `👋 *SEJA BEM-VINDO(A)!*\n\n${t || 'Obrigado por seguir o canal! Aqui você fica por dentro de tudo. Ative o sininho 🔔 para não perder nada.'}` },
  cagradecimento: { n: 'Agradecimento', f: (t) => `💖 *OBRIGADO!*\n\n${t || 'Muito obrigado a todos que acompanham o canal. Vocês são incríveis!'}` },
  cmanutencao: { n: 'Manutenção', f: (t) => `🛠️ *MANUTENÇÃO*\n\n${t || 'Estamos em manutenção por alguns instantes. Logo voltamos!'}\n\n⏳ Obrigado pela paciência.` },
  clancamento: { n: 'Lançamento', f: (t) => `🚀 *LANÇAMENTO*\n${L}\n${t}\n${L}\n🔥 Já disponível!` },
  cconvite: { n: 'Convite (texto | link)', f: (t) => { const [a, b] = t.split('|').map(x => (x || '').trim()); return `💌 *CONVITE*\n\n${a}${b ? `\n\n🔗 ${b}` : ''}`; } },
  clista: { n: 'Lista (itens com ;)', f: (t) => { const [a, ...b] = t.includes('|') ? t.split('|') : ['LISTA', t]; return `📋 *${a.trim().toUpperCase()}*\n\n${b.join('|').split(/[;\n]/).map(x => x.trim()).filter(Boolean).map(x => `• ${x}`).join('\n')}`; } },
  ccitacao: { n: 'Citação (frase | autor)', f: (t) => { const [a, b] = t.split('|').map(x => (x || '').trim()); return `❝ _${a}_ ❞${b ? `\n\n— *${b}*` : ''}`; } },
  cdestaque: { n: 'Destaque', f: (t) => `⭐ *DESTAQUE* ⭐\n\n${t}` },
  cpergunta: { n: 'Pergunta para os seguidores', f: (t) => `❓ *PERGUNTA DO DIA*\n\n${t}\n\n💬 Reaja com um emoji para responder!` },
  calerta: { n: 'Alerta / urgente', f: (t) => `🚨 *URGENTE* 🚨\n\n${t}` },
  cparabens: { n: 'Parabéns (nome | texto)', f: (t) => { const [a, b] = t.split('|').map(x => (x || '').trim()); return `🎂 *PARABÉNS${a ? `, ${a.toUpperCase()}` : ''}!* 🎉\n\n${b || 'Muitas felicidades, saúde e conquistas! 🥳'}`; } },
  cresultado: { n: 'Resultado (título | texto)', f: (t) => { const [a, ...b] = t.split('|'); return `🏆 *RESULTADO: ${a.trim().toUpperCase()}*\n\n${b.join('|').trim()}`; } },
  ccontagem: { n: 'Contagem regressiva (dd/mm/aaaa | evento)', f: (t) => { const [a, b] = t.split('|').map(x => (x || '').trim()); const [d, m, y] = a.split('/').map(Number); const alvo = new Date(y || new Date().getFullYear(), (m || 1) - 1, d || 1); const dias = Math.ceil((alvo - new Date()) / 864e5); return `⏳ *CONTAGEM REGRESSIVA*\n\n${dias > 0 ? `Faltam *${dias} dia(s)*` : dias === 0 ? '*É HOJE!* 🎉' : 'Já passou!'} para *${b || a}* 🗓️`; } }
};

/* ============================ CONTEÚDO COM IA ============================ */
const T = (n, p) => ({ n, p });
const TEMAS = {
  cbomdia: T('Bom dia', 'uma mensagem de bom dia animada e positiva'),
  cboatarde: T('Boa tarde', 'uma mensagem de boa tarde leve'),
  cboanoite: T('Boa noite', 'uma mensagem de boa noite tranquila'),
  cmotivacao: T('Motivação', 'uma mensagem motivacional curta e forte'),
  creflexao: T('Reflexão', 'uma reflexão curta sobre a vida'),
  cfrase: T('Frase do dia', 'uma frase do dia original e marcante'),
  cpiada: T('Piada', 'uma piada curta, leve e sem ofender ninguém'),
  ccharada: T('Charada', 'uma charada com a resposta escondida no fim depois de várias linhas em branco'),
  ccuriosidade: T('Curiosidade', 'uma curiosidade real e surpreendente'),
  cfato: T('Fato aleatório', 'um fato aleatório verdadeiro e interessante'),
  cvocesabia: T('Você sabia?', 'um "Você sabia?" com um fato real'),
  cverdadeoumito: T('Verdade ou mito', 'um "verdade ou mito" sobre um tema comum, com a resposta explicada no fim'),
  cdica: T('Dica do dia', 'uma dica útil do dia a dia'),
  cdicaestudo: T('Dica de estudo', 'uma dica prática de estudo'),
  cdicadinheiro: T('Dica de dinheiro', 'uma dica simples para economizar dinheiro (sem recomendar investimentos específicos)'),
  cdicatech: T('Dica de tecnologia', 'uma dica de celular ou tecnologia'),
  cdicawhats: T('Dica de WhatsApp', 'uma dica pouco conhecida do WhatsApp'),
  cdicaanime: T('Dica de anime', 'uma curiosidade ou dica sobre animes'),
  crecanime: T('Recomendação de anime', 'uma recomendação de anime com sinopse curta sem spoilers'),
  crecmanga: T('Recomendação de mangá', 'uma recomendação de mangá com sinopse curta sem spoilers'),
  crecfilme: T('Recomendação de filme', 'uma recomendação de filme com sinopse curta sem spoilers'),
  crecserie: T('Recomendação de série', 'uma recomendação de série com sinopse curta sem spoilers'),
  crecmusica: T('Recomendação de música', 'uma recomendação de música ou artista, dizendo o estilo'),
  crecjogo: T('Recomendação de jogo', 'uma recomendação de jogo de videogame ou celular'),
  creclivro: T('Recomendação de livro', 'uma recomendação de livro com sinopse curta'),
  cquiz: T('Quiz', 'uma pergunta de quiz de conhecimentos gerais com 4 alternativas (A a D) e a resposta no fim depois de várias linhas em branco'),
  cquizanime: T('Quiz de anime', 'uma pergunta de quiz sobre animes famosos com 4 alternativas e a resposta no fim depois de várias linhas em branco'),
  chistoria: T('Mini história', 'uma mini história original de até 6 linhas com final surpreendente'),
  cpoema: T('Poema', 'um poema original curto de 8 versos'),
  cconselho: T('Conselho', 'um conselho sábio e curto'),
  cdesafio: T('Desafio', 'um desafio divertido e seguro para os seguidores fazerem hoje'),
  cperguntadia: T('Pergunta do dia', 'uma pergunta divertida para os seguidores responderem com reações'),
  cgratidao: T('Gratidão', 'uma mensagem sobre gratidão'),
  camor: T('Amor', 'uma mensagem romântica bonita'),
  camizade: T('Amizade', 'uma mensagem sobre amizade'),
  cfoco: T('Foco', 'uma mensagem sobre foco e disciplina'),
  ccalma: T('Calma', 'uma mensagem calma para um dia difícil'),
  cautoestima: T('Autoestima', 'uma mensagem de autoestima'),
  cprodutividade: T('Produtividade', 'uma dica de produtividade'),
  cmetas: T('Metas', 'uma mensagem sobre metas e conquistas'),
  csegunda: T('Segunda-feira', 'uma mensagem animada de segunda-feira'),
  csextou: T('Sextou', 'uma mensagem divertida de sextou'),
  cfimdesemana: T('Fim de semana', 'uma mensagem de bom fim de semana'),
  cvoltaaulas: T('Volta às aulas', 'uma mensagem de volta às aulas'),
  cferias: T('Férias', 'uma mensagem animada de férias'),
  cprova: T('Boa prova', 'uma mensagem de boa sorte para quem vai fazer prova'),
  cvoltamos: T('Voltamos', 'um anúncio animado de que o canal voltou à ativa'),
  cpausacanal: T('Pausa no canal', 'um aviso educado de que o canal vai dar uma pausa curta'),
  cdesculpas: T('Desculpas pela ausência', 'um pedido de desculpas leve pela ausência de posts'),
  cmeta: T('Meta de seguidores', 'um post comemorando ou pedindo ajuda para bater uma meta de seguidores'),
  cdivulgue: T('Divulgue o canal', 'um pedido simpático para os seguidores compartilharem o canal'),
  cnatal: T('Natal', 'uma mensagem de Feliz Natal'),
  canonovo: T('Ano novo', 'uma mensagem de Feliz Ano Novo'),
  cpascoa: T('Páscoa', 'uma mensagem de Feliz Páscoa'),
  ccarnaval: T('Carnaval', 'uma mensagem animada de Carnaval'),
  csaojoao: T('São João', 'uma mensagem animada de São João'),
  cdiadasmaes: T('Dia das Mães', 'uma mensagem de Dia das Mães'),
  cdiadospais: T('Dia dos Pais', 'uma mensagem de Dia dos Pais'),
  cdiadascriancas: T('Dia das Crianças', 'uma mensagem de Dia das Crianças'),
  cnamorados: T('Dia dos Namorados', 'uma mensagem de Dia dos Namorados'),
  challoween: T('Halloween', 'uma mensagem divertida de Halloween'),
  cdiadoamigo: T('Dia do Amigo', 'uma mensagem de Dia do Amigo'),
  cdiadamulher: T('Dia da Mulher', 'uma mensagem respeitosa de Dia Internacional da Mulher'),
  cdiadoprofessor: T('Dia do Professor', 'uma mensagem de Dia do Professor'),
  cdiadotrabalho: T('Dia do Trabalho', 'uma mensagem de Dia do Trabalhador'),
  cindependencia: T('Independência', 'uma mensagem de 7 de Setembro'),
  cblackfriday: T('Black Friday', 'um post animado de Black Friday'),
  caniversariocanal: T('Aniversário do canal', 'um post comemorando o aniversário do canal')
};
const SIGNOS = { caries: 'Áries', ctouro: 'Touro', cgemeos: 'Gêmeos', ccancer: 'Câncer', cleao: 'Leão', cvirgem: 'Virgem', clibra: 'Libra', cescorpiao: 'Escorpião', csagitario: 'Sagitário', ccapricornio: 'Capricórnio', caquario: 'Aquário', cpeixes: 'Peixes' };
for (const [k, s] of Object.entries(SIGNOS)) TEMAS[k] = T(`Horóscopo de ${s}`, `um horóscopo do dia divertido para o signo de ${s} (é entretenimento)`);
TEMAS.choroscopo = T('Horóscopo de todos os signos', 'um horóscopo do dia divertido, uma linha para cada um dos 12 signos (é entretenimento)');

const FERRAMENTAS_IA = {
  cia: ['Post com IA sobre qualquer tema', (q) => `um post sobre: ${q}`],
  creescrever: ['Reescreve seu texto melhor', (q) => `reescreva este texto como um post bonito, mantendo o sentido: ${q}`],
  cresumir: ['Resume um texto em post', (q) => `resuma em um post curto: ${q}`],
  ctraduzir: ['Traduz (idioma | texto)', (q) => { const [a, ...b] = q.split('|'); return `traduza para ${a.trim()} e responda só com a tradução: ${b.join('|')}`; }],
  chashtags: ['Hashtags para o texto', (q) => `escreva só 10 hashtags em português para este post: ${q}`],
  ctitulos: ['5 títulos para um assunto', (q) => `escreva 5 títulos chamativos, numerados, para um post sobre: ${q}`],
  cideias: ['10 ideias de posts', (q) => `liste 10 ideias de posts para um canal sobre: ${q}`],
  cmelhorar: ['Deixa o texto mais chamativo', (q) => `deixe este post mais chamativo e organizado, com emojis: ${q}`],
  cencurtar: ['Encurta o texto', (q) => `encurte este texto para no máximo 3 linhas: ${q}`],
  cexpandir: ['Aumenta o texto', (q) => `desenvolva este texto em um post completo: ${q}`],
  cemojis: ['Coloca emojis no texto', (q) => `coloque emojis adequados neste texto sem mudar as palavras: ${q}`],
  ccorrigir: ['Corrige o português', (q) => `corrija ortografia e pontuação deste texto e responda só com o texto corrigido: ${q}`]
};

/* ============================ LISTA DE COMANDOS ============================ */
// [nome, categoria, uso, descrição]
const C = [];
const add = (cat, lista) => { for (const [n, uso, d] of lista) C.push({ n, cat, uso, d }); };
add('⚙️ GERENCIAR CANAIS', [
  ['menucanal', '', 'este menu'], ['canais', '', 'lista os canais salvos'], ['addcanal', '<link do canal>', 'salva um canal (o bot precisa ser admin)'],
  ['delcanal', '<nº>', 'tira um canal da lista'], ['usarcanal', '<nº>', 'escolhe o canal ativo'], ['canalativo', '', 'mostra o canal ativo'],
  ['canalinfo', '', 'nome, descrição, seguidores, link'], ['canallink', '', 'link de convite do canal'], ['canalid', '', 'ID @newsletter do canal'],
  ['canalnome', '<nome>', 'muda o nome do canal'], ['canaldesc', '<texto>', 'muda a descrição'], ['canalfoto', '(foto)', 'muda a foto do canal'],
  ['canalsemfoto', '', 'remove a foto do canal'], ['canalseguir', '<link>', 'o bot segue um canal'], ['canaldeixar', '', 'o bot deixa de seguir o canal ativo'],
  ['canalmutar', '', 'silencia o canal no bot'], ['canaldesmutar', '', 'tira o silêncio'], ['canalseguidores', '', 'quantos seguidores tem'],
  ['canaladmins', '', 'quantos administradores tem'], ['canalcriar', '<nome> | <descrição>', 'cria um canal novo no número do bot'],
  ['canalapagar', 'confirmar', 'APAGA o canal ativo (só se o bot for o dono)'], ['canaldono', '<número> confirmar', 'passa a posse do canal'],
  ['canalrebaixar', '<número>', 'tira um admin do canal'], ['canalstatus', '', 'resumo: agenda, automáticos, espelhos'],
  ['canalbuscar', '<link>', 'informações de qualquer canal pelo link'], ['canalconvidar', '', 'manda o convite do canal neste chat'],
  ['canalreset', 'confirmar', 'apaga todas as configurações de canais'], ['comousarcanal', '<comando>', 'explica um comando de canal']
]);
add('📤 POSTAR', [
  ['cpost', '<texto>', 'posta texto no canal'], ['cfoto', '(foto) [legenda]', 'posta foto'], ['cvideo', '(vídeo) [legenda]', 'posta vídeo'],
  ['caudio', '(áudio)', 'posta áudio'], ['cvoz', '(áudio)', 'posta como mensagem de voz'], ['cgif', '(vídeo/gif)', 'posta como GIF'],
  ['cfig', '(figurinha)', 'posta figurinha'], ['cdoc', '(documento)', 'posta documento'], ['clink', '<link> [texto]', 'posta link com prévia'],
  ['cencaminhar', '(responda algo)', 'repassa a mensagem respondida para o canal'], ['cenquete', 'pergunta | op1 | op2...', 'enquete (1 voto)'],
  ['cenquetemulti', 'pergunta | op1 | op2...', 'enquete com vários votos'], ['ccontato', '<nome> | <número>', 'posta um cartão de contato'],
  ['cprevia', '<texto>', 'mostra aqui como vai ficar, sem postar'], ['cconfirmar', '', 'posta o rascunho'], ['cdescartar', '', 'apaga o rascunho'],
  ['crascunho', '', 'mostra o rascunho atual'], ['crepetir', '', 'posta de novo o último post'], ['ctodos', '<texto>', 'posta em TODOS os canais salvos']
]);
add('📝 MODELOS E FONTES', [['cmodelo', '<tipo> <texto>', 'post com modelo pronto (aviso, notícia, sorteio, evento...)'], ['cfonte', '<estilo> <texto>', 'post com letra estilizada (gótico, cursiva...)']]);
add('🎨 ESTILO', [
  ['cestilo', '<0-12>', 'moldura dos posts (0 = sem)'], ['cestilos', '', 'vê todas as molduras'], ['cassinatura', '<texto>', 'assinatura no fim de cada post'],
  ['csemassinatura', '', 'tira a assinatura'], ['crodape', '<texto>', 'rodapé em itálico'], ['csemrodape', '', 'tira o rodapé'],
  ['cemojiauto', 'on/off', 'IA põe emojis em todo post de texto'], ['ctitulo', '<texto>', 'título usado nas molduras'],
  ['clinkfim', 'on/off', 'link do canal no fim de cada post'], ['cconfig', '', 'mostra o estilo atual'], ['cpadrao', '', 'volta o estilo ao normal']
]);
add('⏰ AGENDA E AUTOMÁTICO', [
  ['cagendar', '<dd/mm hh:mm ou hh:mm> | <texto>', 'agenda um post (aceita mídia)'], ['cagendarem', '<30m/2h/1d> | <texto>', 'posta daqui a um tempo'],
  ['cagendados', '', 'lista os agendados'], ['cdesagendar', '<nº>', 'cancela um agendado'], ['climparagenda', '', 'cancela todos'],
  ['cdiario', '<hh:mm> | <texto>', 'post todo dia na hora'], ['cdiarios', '', 'lista os diários'], ['cdeldiario', '<nº>', 'apaga um diário'],
  ['csemanal', '<dia> <hh:mm> | <texto>', 'post toda semana (ex.: sexta 18:00)'], ['csemanais', '', 'lista os semanais'], ['cdelsemanal', '<nº>', 'apaga um semanal'],
  ['cautopost', '<tema> <hh:mm>', 'IA posta sozinha todo dia (ex.: cbomdia 07:00)'], ['cautoposts', '', 'lista os automáticos'], ['cdelautopost', '<nº>', 'apaga um automático'],
  ['cagendaria', '<tema> <hh:mm>', 'IA posta UMA vez na hora marcada'], ['cpausar', '', 'pausa tudo que é automático'], ['cretomar', '', 'volta a postar sozinho'],
  ['cespelho', 'on/off (no grupo)', 'admins mandam "#canal texto" no grupo e vai pro canal'], ['cespelhos', '', 'grupos espelhados'], ['cdelespelho', '<nº>', 'tira um espelho'],
  ['cfilapost', '', 'próximos posts automáticos'], ['chorario', '', 'hora atual usada na agenda']
]);
add('📊 REAÇÕES E NÚMEROS', [
  ['cultimas', '[n]', 'últimos posts com views e reações'], ['creagir', '<emoji> [nº]', 'reage a um post (padrão: o último)'], ['creagirtodas', '<emoji> [n]', 'reage aos últimos n posts'],
  ['cdesreagir', '[nº]', 'tira a reação do bot'], ['cautoreagir', '<emoji>/off', 'reage sozinho a cada post do bot'], ['cviews', '[n]', 'visualizações dos últimos posts'],
  ['creacoes', '[n]', 'reações dos últimos posts'], ['ctop', '', 'post com mais visualizações'], ['crelatorio', '', 'relatório do canal'],
  ['cestatisticas', '', 'quantos posts o bot fez'], ['chistorico', '', 'últimos posts feitos pelo bot'], ['clerpost', '<nº>', 'texto completo de um post do histórico'],
  ['cseguidoreshist', '', 'crescimento de seguidores'], ['cmonitorar', '', 'salva o número de seguidores agora']
]);
add('🤖 IA PARA POSTS', Object.entries(FERRAMENTAS_IA).map(([k, v]) => [k, '<texto>', v[0]]));
add('✨ POSTS PRONTOS COM IA', [['cpronto', '<tema> [detalhe] [agora]', 'a IA escreve um post do tema (bom dia, curiosidade, quiz, Natal...)'], ['choroscopo', '<signo|todos> [agora]', 'horóscopo do dia (entretenimento)']]);
add('🎲 ENQUETES COM IA', [['cenqueteia', '<tema>', 'IA cria a enquete e posta'], ['cenquetequiz', '<tema>', 'enquete estilo quiz']]);

export const COMANDOS = new Map(C.map(c => [c.n, c]));
export const TOTAL = C.length;

/* ============================ MENU ============================ */
export function menuCanal(prefix, nomebot = 'ASTA MD', ativoNome = '') {
  const cats = [...new Set(C.map(c => c.cat))];
  return `📡 *MENU DE CANAIS* — ${TOTAL} comandos\n🤖 ${nomebot}\n📌 Canal ativo: *${ativoNome || 'nenhum'}*\n\n` +
    `💡 *Como começar:*\n1) Deixe o número do bot como *admin* do canal\n2) ${prefix}addcanal <link do canal>\n3) Use os comandos aqui no privado do bot\n_(também dá para digitar o comando dentro do canal — experimental)_\n\n` +
    cats.map(cat => `*${cat}*\n${C.filter(c => c.cat === cat).map(c => `• ${prefix}${c.n}${c.uso ? ` ${c.uso}` : ''} — ${c.d}`).join('\n')}`).join('\n\n') + (global.__astaMegaCanal ? `\n\n*➕ EXTRAS DE CANAL*\n\n${global.__astaMegaCanal(prefix)}` : '');
}

/* ============================ ENVIO ============================ */
// moldura do .tm sem a linha de assinatura do bot (no canal o nome já aparece em cima)
function molde(n, t, titulo = 'AVISO') {
  return decorarTm(n, t, { bot: '§§', titulo }).split('\n').filter(l => !l.includes('§§')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function montarTexto(db, txt, { semEstilo = false } = {}) {
  let t = String(txt || '').trim();
  if (!semEstilo && Number(db.estilo) > 0) t = molde(Number(db.estilo), t, db.titulo);
  const ex = [];
  if (db.rodape) ex.push(`_${db.rodape}_`);
  if (db.assinatura) ex.push(db.assinatura);
  if (db.linkNoFim) { const c = db.canais[db.__alvo] || db.canais[db.ativo]; if (c?.link) ex.push(`🔗 ${c.link}`); }
  return ex.length ? `${t}\n\n${ex.join('\n')}` : t;
}
export async function postar(sock, jid, conteudo, db = ler(), { registrar = true, semEstilo = false, tipo = 'texto' } = {}) {
  db.__alvo = jid;
  const c = { ...conteudo, __semTema: true };
  if (typeof c.text === 'string') c.text = montarTexto(db, c.text, { semEstilo });
  else if (typeof c.caption === 'string' && c.caption.trim()) c.caption = montarTexto(db, c.caption, { semEstilo });
  else if (c.image || c.video) { const ext = montarTexto(db, '', { semEstilo: true }).trim(); if (ext) c.caption = ext; }
  delete db.__alvo;
  const r = await sock.sendMessage(jid, c);
  if (registrar) {
    const d = ler();
    d.historico = [{ jid, tipo, texto: String(c.text || c.caption || c.poll?.name || '').slice(0, 1500), em: Date.now(), id: r?.key?.id || null }, ...(d.historico || [])].slice(0, 60);
    salvar(d);
    if (d.autoReagir) setTimeout(() => reagirUltimo(sock, jid, d.autoReagir).catch(() => { }), 4000);
  }
  return r;
}

/* ============================ MENSAGENS DO CANAL ============================ */
function filhos(n, tag) { const out = []; const anda = (x) => { if (!x || typeof x !== 'object') return; if (x.tag === tag) out.push(x); if (Array.isArray(x.content)) x.content.forEach(anda); }; anda(n); return out; }
export async function buscarPosts(sock, jid, n = 10) {
  const res = await sock.newsletterFetchMessages(jid, Math.min(Math.max(n, 1), 50));
  return filhos(res, 'message').map(m => {
    const views = Number(filhos(m, 'views_count')[0]?.attrs?.count || 0);
    const reacoes = filhos(m, 'reaction').map(r => ({ e: r.attrs?.code, n: Number(r.attrs?.count || 0) })).filter(r => r.e);
    let texto = '';
    try { const pt = filhos(m, 'plaintext')[0]?.content; if (pt) { const msg = proto.Message.decode(pt instanceof Uint8Array ? pt : Buffer.from(pt)); texto = msg.conversation || msg.extendedTextMessage?.text || msg.imageMessage?.caption || msg.videoMessage?.caption || msg.pollCreationMessage?.name || msg.pollCreationMessageV3?.name || (msg.imageMessage ? '[foto]' : msg.videoMessage ? '[vídeo]' : msg.audioMessage ? '[áudio]' : msg.stickerMessage ? '[figurinha]' : ''); } } catch { }
    return { id: m.attrs?.server_id, t: Number(m.attrs?.t || 0) * 1000, views, reacoes, texto };
  }).filter(p => p.id).sort((a, b) => Number(b.id) - Number(a.id));
}
async function reagirUltimo(sock, jid, emoji) { const p = await buscarPosts(sock, jid, 1); if (p[0]) await sock.newsletterReactMessage(jid, p[0].id, emoji); }

/* ============================ IA ============================ */
async function gerarIA(ia, pedido, extra = '') {
  const prompt = `Você escreve posts para um canal do WhatsApp em português do Brasil. Escreva ${pedido}.${extra ? ` Detalhe pedido pelo dono: ${extra}.` : ''}\nRegras: no máximo 700 caracteres; título curto em *negrito* do WhatsApp (um asterisco de cada lado); emojis com moderação; nada ofensivo; não invente notícias nem dados falsos; não use hashtags. Responda SÓ com o post.`;
  const r = await ia.makeCognimaRequest('meta/llama-3.3-70b-instruct', prompt, null);
  const t = r?.data?.choices?.[0]?.message?.content?.trim();
  if (!t) throw new Error('a IA não respondeu agora');
  return t.replace(/^["“]|["”]$/g, '').replace(/\*\*(.+?)\*\*/g, '*$1*');
}
async function gerarEnquete(ia, tema, quiz = false) {
  const r = await ia.makeCognimaRequest('meta/llama-3.3-70b-instruct', `Crie uma enquete ${quiz ? 'de quiz (uma pergunta de conhecimento com 4 alternativas)' : 'divertida'} em português do Brasil sobre: ${tema}. Responda SÓ com JSON assim: {"pergunta":"...","opcoes":["...","...","...","..."]${quiz ? ',"certa":0' : ''}} (2 a 6 opções curtas, até 30 letras cada).`, null);
  const t = r?.data?.choices?.[0]?.message?.content || '';
  const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
  if (!j?.pergunta || !Array.isArray(j.opcoes) || j.opcoes.length < 2) throw new Error('a IA não montou a enquete');
  return { pergunta: String(j.pergunta).slice(0, 250), opcoes: j.opcoes.slice(0, 12).map(o => String(o).slice(0, 100)), certa: j.certa };
}

/* ============================ AGENDADOR ============================ */
let timerAg = null;
export function iniciarAgendador(getSock, ia) {
  if (timerAg) return;
  const ultimoMin = { v: '' };
  timerAg = setInterval(async () => {
    const sock = getSock(); if (!sock?.user) return;
    const db = ler();
    if (db.pausado) return;
    const agora = Date.now(), hm = hhmm(), dia = agoraSP().getDay(), hoje = hojeISO();
    let mudou = false;
    // agendados (uma vez)
    for (const a of [...db.agendados]) {
      if (a.quando > agora) continue;
      db.agendados = db.agendados.filter(x => x !== a); mudou = true;
      try {
        let cont;
        if (a.tema) { cont = { text: TEMAS[a.tema] ? await gerarIA(ia, TEMAS[a.tema].p, a.extra) : a.texto }; }
        else if (a.midia && fs.existsSync(a.midia)) { const b = fs.readFileSync(a.midia); cont = { [a.tipoMidia]: b, ...(a.tipoMidia === 'image' || a.tipoMidia === 'video' ? { caption: a.texto || '' } : {}), ...(a.mimetype ? { mimetype: a.mimetype } : {}), ...(a.ptt ? { ptt: true } : {}) }; }
        else cont = { text: a.texto };
        await postar(sock, a.jid, cont, db, { tipo: 'agendado' });
        if (a.midia) try { fs.unlinkSync(a.midia); } catch { }
      } catch (e) { console.error('[CANAL agendado]', e?.message); }
    }
    if (ultimoMin.v !== hm) {
      ultimoMin.v = hm;
      const due = (x) => x.hora === hm && x.ultimo !== hoje;
      for (const d of db.diarios) if (due(d)) { d.ultimo = hoje; mudou = true; postar(sock, d.jid, { text: d.texto }, db, { tipo: 'diário' }).catch(e => console.error('[CANAL diário]', e?.message)); }
      for (const s of db.semanais) if (s.dia === dia && due(s)) { s.ultimo = hoje; mudou = true; postar(sock, s.jid, { text: s.texto }, db, { tipo: 'semanal' }).catch(e => console.error('[CANAL semanal]', e?.message)); }
      for (const a of db.autoposts) if (due(a)) {
        a.ultimo = hoje; mudou = true;
        (async () => {
          try {
            if (a.tema === 'cenqueteia') { const e = await gerarEnquete(ia, a.extra || 'assunto do dia'); await postar(sock, a.jid, { poll: { name: e.pergunta, values: e.opcoes, selectableCount: 1 } }, db, { tipo: 'auto' }); }
            else await postar(sock, a.jid, { text: await gerarIA(ia, TEMAS[a.tema]?.p || a.tema, a.extra) }, db, { tipo: 'auto' });
          } catch (e) { console.error('[CANAL auto]', e?.message); }
        })();
      }
      // registro diário de seguidores
      if (hm === '23:55') for (const jid of Object.keys(db.canais)) { sock.newsletterMetadata('jid', jid).then(m => { const n = Number(m?.thread_metadata?.subscribers_count || 0); if (n) { const d2 = ler(); (d2.seguidoresHist[jid] = d2.seguidoresHist[jid] || {})[hoje] = n; salvar(d2); } }).catch(() => { }); }
    }
    if (mudou) { const d2 = ler(); d2.agendados = db.agendados; d2.diarios = db.diarios; d2.semanais = db.semanais; d2.autoposts = db.autoposts; salvar(d2); }
  }, 20_000);
}

/* ============================ ESPELHO (grupo -> canal) ============================ */
export async function espelho(ctx) {
  const { nazu, from, info, body, isGroupAdmin, getFileBuffer } = ctx;
  const db = ler(); const jid = db.espelhos[from];
  if (!jid || !isGroupAdmin) return false;
  const m = info.message || {};
  const txt = String(body || '');
  if (!/^#canal\b/i.test(txt.trim())) return false;
  const resto = txt.trim().replace(/^#canal\b/i, '').trim();
  try {
    if (m.imageMessage) await postar(nazu, jid, { image: await getFileBuffer(m.imageMessage, 'image'), caption: resto }, db, { tipo: 'espelho' });
    else if (m.videoMessage) await postar(nazu, jid, { video: await getFileBuffer(m.videoMessage, 'video'), caption: resto }, db, { tipo: 'espelho' });
    else if (resto) await postar(nazu, jid, { text: resto }, db, { tipo: 'espelho' });
    else return false;
    await nazu.sendMessage(from, { react: { text: '📡', key: info.key } }).catch(() => { });
  } catch (e) { await nazu.sendMessage(from, { text: `❌ Não consegui mandar para o canal: ${e?.message || e}` }, { quoted: info }).catch(() => { }); }
  return true;
}

/* ============================ HELPERS DE COMANDO ============================ */
function linkCodigo(q) { const m = String(q || '').match(/whatsapp\.com\/channel\/([\w-]+)/i); return m ? m[1] : null; }
async function resolverCanal(sock, txt) {
  const s = String(txt || '').trim();
  if (/@newsletter$/.test(s)) return sock.newsletterMetadata('jid', s);
  const cod = linkCodigo(s); if (!cod) return null;
  return sock.newsletterMetadata('invite', cod);
}
const infoMeta = (m) => ({
  id: m?.id, nome: m?.thread_metadata?.name?.text || m?.name || '?', desc: m?.thread_metadata?.description?.text || m?.description || '',
  seguidores: Number(m?.thread_metadata?.subscribers_count || m?.subscribers || 0), link: (m?.thread_metadata?.invite || m?.invite) ? `https://whatsapp.com/channel/${m?.thread_metadata?.invite || m?.invite}` : '',
  verificado: (m?.thread_metadata?.verification || m?.verification) === 'VERIFIED', papel: m?.viewer_metadata?.role || '', mudo: m?.viewer_metadata?.mute || ''
});
function lerTempoRel(t) { const m = sa(t).match(/^(\d+)\s*(m|min|minutos?|h|horas?|d|dias?)$/); if (!m) return null; const n = Number(m[1]); return n * (m[2].startsWith('h') ? 3600e3 : m[2].startsWith('d') ? 864e5 : 60e3); }
function lerQuando(t) {
  const s = String(t || '').trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s+(\d{1,2})[:h](\d{2})$/);
  const base = agoraSP(), off = Date.now() - base.getTime();
  if (m) { const y = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : base.getFullYear(); return new Date(y, Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5])).getTime() + off; }
  m = s.match(/^(\d{1,2})[:h](\d{2})$/);
  if (m) { const d = new Date(base); d.setHours(Number(m[1]), Number(m[2]), 0, 0); if (d <= base) d.setDate(d.getDate() + 1); return d.getTime() + off; }
  const rel = lerTempoRel(s); return rel ? Date.now() + rel : null;
}
const horaOk = (h) => /^\d{1,2}[:h]\d{2}$/.test(h || '') ? h.replace('h', ':').padStart(5, '0') : null;

/* ============================ EXECUTAR ============================ */
// famílias de um comando só: .cmodelo aviso <texto>, .cfonte gotico <texto>, .cpronto bomdia, .choroscopo leao
const sem = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const FAMILIAS = {
  cmodelo: () => Object.fromEntries(Object.entries(MODELOS).map(([k, m]) => [k.slice(1), [k, m.n]])),
  cfonte: () => Object.fromEntries(Object.keys(NOMES_FONTES).map(k => [k.slice(1), [k, NOMES_FONTES[k]]])),
  cpronto: () => Object.fromEntries(Object.entries(TEMAS).filter(([k]) => !SIGNOS[k] && k !== 'choroscopo').map(([k, t]) => [k.slice(1), [k, t.n]])),
  choroscopo: () => ({ todos: ['choroscopo', 'todos os signos'], ...Object.fromEntries(Object.entries(SIGNOS).map(([k, s]) => [k.slice(1), [k, s]])) })
};
export async function executar(ctx) {
  if (FAMILIAS[ctx.command] && !ctx.__interno) {
    const mapa = FAMILIAS[ctx.command](); const [a, ...resto] = String(ctx.q || '').trim().split(/\s+/);
    const k = sem(a); const ach = mapa[k] || Object.entries(mapa).find(([c]) => k.length >= 3 && c.startsWith(k))?.[1];
    if (!ach) { await ctx.reply(`📋 *OPÇÕES DE .${ctx.command.toUpperCase()}*\n\n${Object.entries(mapa).map(([c, [, n]]) => `• ${c} — ${n}`).join('\n')}\n\n💡 Exemplo: ${ctx.prefix}${ctx.command} ${Object.keys(mapa)[0]}${ctx.command === 'cpronto' || ctx.command === 'choroscopo' ? '' : ' seu texto aqui'}`); return true; }
    return executar({ ...ctx, command: ach[0], q: resto.join(' '), args: resto, __interno: true, __rotulo: ach[1], __nome: `${ctx.command} ${Object.entries(mapa).find(([, v]) => v === ach)?.[0] || ''}`.trim() });
  }
  const { nazu, from, info, command, q = '', args = [], prefix, reply, sender, getFileBuffer, quotedMessageContent: qm, sendButtons, quickReply, listButton, ia, nomebot, isGroup, isGroupAdmin } = ctx;
  const cmd = COMANDOS.get(command) || (ctx.__interno ? { n: command, uso: '<texto>', d: ctx.__rotulo || '', cat: '' } : null); if (!cmd) return false;
  const db = ler();
  const noCanal = String(from).endsWith('@newsletter');
  const chat = noCanal ? (ctx.chatResposta || from) : from;
  const qInfo = noCanal ? undefined : info;
  const lista = Object.entries(db.canais);
  const alvo = noCanal ? from : db.ativo;
  const nomeAlvo = alvo ? (db.canais[alvo]?.nome || alvo) : '';
  const precisaCanal = () => { if (alvo) return false; reply(`📡 Nenhum canal ativo.\n\n1) Deixe o número do bot como *admin* do canal\n2) ${prefix}addcanal <link do canal>\n3) ${prefix}usarcanal <nº> (se tiver mais de um)`); return true; };
  const ok = (t) => reply(`✅ ${t}${alvo && !noCanal ? `\n📡 ${nomeAlvo}` : ''}`);
  const msgM = info.message || {};
  const pegaMidia = async (tipos) => {
    for (const [msg, tag] of [[msgM, 'own'], [qm || {}, 'q']]) {
      for (const t of tipos) {
        const k = `${t}Message`; const x = msg[k] || msg.documentWithCaptionMessage?.message?.[k];
        if (x) return { buf: await getFileBuffer(x, t === 'sticker' ? 'sticker' : t), tipo: t, mimetype: x.mimetype, nomeArq: x.fileName, de: tag, gif: !!x.gifPlayback, ptt: !!x.ptt };
      }
    }
    return null;
  };
  const textoQ = () => String(q || '').trim() || qm?.conversation || qm?.extendedTextMessage?.text || qm?.imageMessage?.caption || qm?.videoMessage?.caption || '';
  const rascunho = (texto, extra = {}) => {
    if (noCanal) return postar(nazu, alvo, { text: texto }, db, { tipo: extra.tipo || 'canal' });
    const d = ler(); d.rascunhos[sender] = { texto, jid: alvo, ...extra, em: Date.now() }; salvar(d);
    const btns = [quickReply('✅ POSTAR', `${prefix}cconfirmar`), quickReply('❌ DESCARTAR', `${prefix}cdescartar`)];
    if (extra.refazer) btns.splice(1, 0, quickReply('🔄 GERAR OUTRO', extra.refazer));
    return sendButtons(nazu, chat, { text: `📝 *PRÉVIA DO POST* (${nomeAlvo})\n${L}\n${montarTexto(db, texto)}\n${L}\nToque em POSTAR para enviar ao canal.`, footer: nomebot, quoted: qInfo, buttons: btns }).catch(() => reply(`📝 PRÉVIA:\n\n${montarTexto(db, texto)}\n\n✅ ${prefix}cconfirmar · ❌ ${prefix}cdescartar`));
  };
  const n = command;
  const nomeCmd = ctx.__nome || n;

  try {
    /* ---------- MENU / AJUDA ---------- */
    if (n === 'menucanal') { await nazu.sendMessage(chat, { text: menuCanal(prefix, nomebot, nomeAlvo), __semTema: true }, { quoted: qInfo }); return true; }
    if (n === 'comousarcanal') { const c = COMANDOS.get(sa(args[0]).replace(/^\W+/, '')); return reply(c ? `📡 *${prefix}${c.n}* ${c.uso}\n${c.d}\n\n📂 ${c.cat}` : `Use: ${prefix}comousarcanal <comando>\nVeja todos em ${prefix}menucanal`), true; }

    /* ---------- GERENCIAR ---------- */
    if (n === 'canais') {
      if (!lista.length) return reply(`📭 Nenhum canal salvo.\n➕ ${prefix}addcanal <link do canal>`), true;
      const t = `📡 *SEUS CANAIS*\n\n${lista.map(([j, c], i) => `${j === db.ativo ? '👉' : `${i + 1}.`} *${c.nome}*${j === db.ativo ? ' (ativo)' : ''}\n    👥 ${c.seguidores ?? '?'} · ${c.papel || ''}`).join('\n\n')}\n\n🔁 ${prefix}usarcanal <nº>`;
      await sendButtons(nazu, chat, { text: t, footer: nomebot, quoted: qInfo, buttons: [listButton('📡 ESCOLHER CANAL', [{ title: 'Canais', rows: lista.slice(0, 10).map(([j, c], i) => ({ title: `${i + 1}. ${c.nome}`.slice(0, 60), description: j === db.ativo ? 'ativo agora' : 'tocar para usar', id: `${prefix}usarcanal ${i + 1}` })) }])] }).catch(() => reply(t));
      return true;
    }
    if (n === 'addcanal') {
      const meta = await resolverCanal(nazu, q).catch(() => null);
      if (!meta?.id) return reply(`❌ Não achei o canal. Use: ${prefix}addcanal https://whatsapp.com/channel/xxxx`), true;
      const im = infoMeta(meta);
      db.canais[im.id] = { nome: im.nome, link: im.link, seguidores: im.seguidores, papel: im.papel, add: Date.now() };
      if (!db.ativo) db.ativo = im.id;
      salvar(db);
      const admin = /ADMIN|OWNER/i.test(im.papel);
      return reply(`✅ Canal salvo: *${im.nome}*\n👥 ${im.seguidores} seguidores\n${admin ? `🛡️ O bot é ${/OWNER/i.test(im.papel) ? 'DONO' : 'ADMIN'} — pode postar.` : '⚠️ O bot *não* é admin desse canal: ele não vai conseguir postar. Promova o número do bot a admin no canal.'}\n${db.ativo === im.id ? '📌 Já está como canal ativo.' : `📌 Para usar: ${prefix}usarcanal ${Object.keys(db.canais).indexOf(im.id) + 1}`}`), true;
    }
    if (n === 'delcanal' || n === 'usarcanal') {
      const i = parseInt(args[0]) - 1; const e = lista[i];
      if (!e) return reply(`❌ Número inválido. Veja: ${prefix}canais`), true;
      if (n === 'usarcanal') { db.ativo = e[0]; salvar(db); return reply(`📌 Canal ativo: *${e[1].nome}*`), true; }
      delete db.canais[e[0]]; if (db.ativo === e[0]) db.ativo = Object.keys(db.canais)[0] || null; salvar(db); return reply(`🗑️ *${e[1].nome}* saiu da lista.`), true;
    }
    if (n === 'canalativo') return reply(alvo ? `📌 Canal ativo: *${nomeAlvo}*\n🆔 ${alvo}` : 'Nenhum canal ativo.'), true;
    if (n === 'canalreset') { if (!/confirmar/i.test(q)) return reply(`⚠️ Isso apaga canais salvos, agenda, automáticos e estilo.\nPara confirmar: ${prefix}canalreset confirmar`), true; salvar(PADRAO()); return reply('🧹 Configurações de canais zeradas.'), true; }
    if (n === 'canalbuscar') {
      const meta = await resolverCanal(nazu, q).catch(() => null); if (!meta?.id) return reply('❌ Canal não encontrado. Mande o link.'), true;
      const im = infoMeta(meta); return reply(`📡 *${im.nome}*${im.verificado ? ' ☑️' : ''}\n👥 ${im.seguidores} seguidores\n🆔 ${im.id}\n🔗 ${im.link}\n\n${im.desc.slice(0, 500)}`), true;
    }
    if (n === 'canalcriar') {
      const [nome, ...d] = String(q).split('|'); if (!nome?.trim()) return reply(`Use: ${prefix}canalcriar Nome | descrição`), true;
      const c = await nazu.newsletterCreate(nome.trim(), d.join('|').trim() || undefined);
      db.canais[c.id] = { nome: c.name, link: c.invite ? `https://whatsapp.com/channel/${c.invite}` : '', seguidores: c.subscribers || 0, papel: 'OWNER', add: Date.now() }; db.ativo = c.id; salvar(db);
      return reply(`🎉 Canal criado e já ativo: *${c.name}*\n🔗 ${db.canais[c.id].link}`), true;
    }
    if (n === 'canalseguir') { const meta = await resolverCanal(nazu, q).catch(() => null); if (!meta?.id) return reply('❌ Mande o link do canal.'), true; await nazu.newsletterFollow(meta.id); return reply(`✅ O bot agora segue *${infoMeta(meta).nome}*.`), true; }
    if (precisaCanal()) return true;

    if (['canalinfo', 'canallink', 'canalid', 'canalseguidores', 'canalconvidar', 'cmonitorar'].includes(n)) {
      const meta = await nazu.newsletterMetadata('jid', alvo); const im = infoMeta(meta);
      if (db.canais[alvo]) { Object.assign(db.canais[alvo], { nome: im.nome, link: im.link || db.canais[alvo].link, seguidores: im.seguidores, papel: im.papel }); salvar(db); }
      if (n === 'canallink') return reply(`🔗 ${im.link || 'sem link'}`), true;
      if (n === 'canalid') return reply(`🆔 ${alvo}`), true;
      if (n === 'canalseguidores') return reply(`👥 *${im.nome}*: ${im.seguidores.toLocaleString('pt-BR')} seguidores`), true;
      if (n === 'cmonitorar') { const d = ler(); (d.seguidoresHist[alvo] = d.seguidoresHist[alvo] || {})[hojeISO()] = im.seguidores; salvar(d); return reply(`📈 Anotado: ${im.seguidores} seguidores hoje.\n(o bot também anota sozinho todo dia às 23:55)`), true; }
      if (n === 'canalconvidar') { if (noCanal) return true; await nazu.sendMessage(from, { text: `📡 *${im.nome}*\n\n${im.desc.slice(0, 300)}\n\n👉 Siga o canal: ${im.link}` }); return true; }
      return reply(`📡 *${im.nome}*${im.verificado ? ' ☑️' : ''}\n👥 ${im.seguidores.toLocaleString('pt-BR')} seguidores\n🛡️ Papel do bot: ${im.papel || '?'}\n🔕 ${im.mudo === 'ON' ? 'silenciado' : 'com notificações'}\n🆔 ${alvo}\n🔗 ${im.link}\n\n📝 ${im.desc.slice(0, 600) || '(sem descrição)'}`), true;
    }
    if (n === 'canalnome') { if (!q) return reply(`Use: ${prefix}canalnome <novo nome>`), true; await nazu.newsletterUpdateName(alvo, q.slice(0, 100)); if (db.canais[alvo]) { db.canais[alvo].nome = q.slice(0, 100); salvar(db); } return ok(`Nome mudado para *${q.slice(0, 100)}*`), true; }
    if (n === 'canaldesc') { if (!textoQ()) return reply(`Use: ${prefix}canaldesc <texto>`), true; await nazu.newsletterUpdateDescription(alvo, textoQ().slice(0, 2048)); return ok('Descrição atualizada'), true; }
    if (n === 'canalfoto') { const md = await pegaMidia(['image']); if (!md) return reply('📸 Mande ou responda uma foto.'), true; await nazu.newsletterUpdatePicture(alvo, md.buf); return ok('Foto do canal atualizada'), true; }
    if (n === 'canalsemfoto') { await nazu.newsletterRemovePicture(alvo); return ok('Foto removida'), true; }
    if (n === 'canaldeixar') { await nazu.newsletterUnfollow(alvo); return ok('O bot deixou de seguir o canal'), true; }
    if (n === 'canalmutar') { await nazu.newsletterMute(alvo); return ok('Canal silenciado no bot'), true; }
    if (n === 'canaldesmutar') { await nazu.newsletterUnmute(alvo); return ok('Notificações do canal ligadas no bot'), true; }
    if (n === 'canaladmins') { const c = await nazu.newsletterAdminCount(alvo); return reply(`🛡️ O canal tem *${c}* administrador(es).`), true; }
    if (n === 'canalapagar') { if (!/confirmar/i.test(q)) return reply(`⚠️ Isso APAGA o canal *${nomeAlvo}* para sempre.\nPara confirmar: ${prefix}canalapagar confirmar`), true; await nazu.newsletterDelete(alvo); delete db.canais[alvo]; db.ativo = Object.keys(db.canais)[0] || null; salvar(db); return reply('🗑️ Canal apagado.'), true; }
    if (n === 'canaldono' || n === 'canalrebaixar') {
      const num = String(q).replace(/\D/g, ''); if (num.length < 10) return reply(`Use: ${prefix}${n} <número com DDD>${n === 'canaldono' ? ' confirmar' : ''}`), true;
      const jidU = `${num.length <= 11 ? '55' + num : num}@s.whatsapp.net`;
      if (n === 'canaldono') { if (!/confirmar/i.test(q)) return reply(`⚠️ O bot vai deixar de ser dono do canal.\nPara confirmar: ${prefix}canaldono ${num} confirmar`), true; await nazu.newsletterChangeOwner(alvo, jidU); return ok(`Posse passada para ${num}`), true; }
      await nazu.newsletterDemote(alvo, jidU); return ok(`${num} não é mais admin`), true;
    }
    if (n === 'canalstatus') {
      const mine = (x) => x.jid === alvo;
      return reply(`📡 *STATUS — ${nomeAlvo}*\n\n⏰ Agendados: ${db.agendados.filter(mine).length}\n📅 Diários: ${db.diarios.filter(mine).length}\n🗓️ Semanais: ${db.semanais.filter(mine).length}\n🤖 Automáticos com IA: ${db.autoposts.filter(mine).length}\n🪞 Grupos espelhados: ${Object.values(db.espelhos).filter(j => j === alvo).length}\n🎨 Moldura: ${db.estilo} — ${MODELOS_TM[db.estilo]?.nome || ''}\n❤️ Reação automática: ${db.autoReagir || 'off'}\n${db.pausado ? '⏸️ AUTOMÁTICOS PAUSADOS' : '▶️ Automáticos rodando'}\n📤 Posts do bot: ${db.historico.filter(mine).length}`), true;
    }

    /* ---------- POSTAR ---------- */
    const enviar = async (cont, tipo) => { await postar(nazu, alvo, cont, db, { tipo }); if (!noCanal) await reply(`📤 Postado em *${nomeAlvo}*!`); return true; };
    if (n === 'cpost') { const t = textoQ(); if (!t) return reply(`Use: ${prefix}cpost <texto>`), true; return enviar({ text: db.emojiAuto ? await gerarIA(ia, `exatamente este texto, só acrescentando emojis adequados: ${t}`).catch(() => t) : t }, 'texto'); }
    if (n === 'ctodos') {
      const t = textoQ(); if (!t) return reply(`Use: ${prefix}ctodos <texto>`), true;
      let k = 0; for (const j of Object.keys(db.canais)) { try { await postar(nazu, j, { text: t }, db, { tipo: 'todos' }); k++; } catch { } await new Promise(r => setTimeout(r, 1500)); }
      return reply(`📤 Postado em ${k}/${lista.length} canal(is).`), true;
    }
    if (['cfoto', 'cvideo', 'caudio', 'cvoz', 'cgif', 'cfig', 'cdoc'].includes(n)) {
      const tipos = { cfoto: ['image'], cvideo: ['video'], cgif: ['video'], caudio: ['audio', 'video'], cvoz: ['audio', 'video'], cfig: ['sticker'], cdoc: ['document', 'image', 'video', 'audio'] }[n];
      const md = await pegaMidia(tipos); if (!md) return reply(`📎 Mande ou responda ${{ cfoto: 'uma foto', cvideo: 'um vídeo', cgif: 'um vídeo/GIF', caudio: 'um áudio', cvoz: 'um áudio', cfig: 'uma figurinha', cdoc: 'um arquivo' }[n]} com ${prefix}${n}`), true;
      const leg = String(q || '').trim();
      if (n === 'cfoto') return enviar({ image: md.buf, caption: leg }, 'foto');
      if (n === 'cvideo') return enviar({ video: md.buf, caption: leg }, 'vídeo');
      if (n === 'cgif') return enviar({ video: md.buf, gifPlayback: true, caption: leg }, 'gif');
      if (n === 'cfig') return enviar({ sticker: md.buf }, 'figurinha');
      if (n === 'cdoc') return enviar({ document: md.buf, mimetype: md.mimetype || 'application/octet-stream', fileName: md.nomeArq || leg || 'arquivo' }, 'documento');
      return enviar({ audio: md.buf, mimetype: n === 'cvoz' ? 'audio/ogg; codecs=opus' : (md.tipo === 'audio' ? md.mimetype || 'audio/mpeg' : 'audio/mp4'), ptt: n === 'cvoz' }, n === 'cvoz' ? 'voz' : 'áudio');
    }
    if (n === 'clink') { const lk = String(q).match(/https?:\/\/\S+/)?.[0]; if (!lk) return reply(`Use: ${prefix}clink <link> [texto]`), true; const resto = String(q).replace(lk, '').trim(); return enviar({ text: `${resto ? `${resto}\n\n` : ''}🔗 ${lk}` }, 'link'); }
    if (n === 'cencaminhar') {
      if (!qm) return reply('↩️ Responda a mensagem que quer repassar ao canal.'), true;
      const md = await pegaMidia(['image', 'video', 'audio', 'sticker', 'document']);
      if (md?.de === 'q') { const leg = qm.imageMessage?.caption || qm.videoMessage?.caption || ''; const c = md.tipo === 'image' ? { image: md.buf, caption: leg } : md.tipo === 'video' ? { video: md.buf, caption: leg, ...(md.gif ? { gifPlayback: true } : {}) } : md.tipo === 'audio' ? { audio: md.buf, mimetype: md.mimetype || 'audio/mp4', ptt: md.ptt } : md.tipo === 'sticker' ? { sticker: md.buf } : { document: md.buf, mimetype: md.mimetype, fileName: md.nomeArq || 'arquivo' }; return enviar(c, 'encaminhado'); }
      const t = textoQ(); if (!t) return reply('❌ Essa mensagem não tem nada que eu consiga repassar.'), true; return enviar({ text: t }, 'encaminhado');
    }
    if (n === 'cenquete' || n === 'cenquetemulti') {
      const [p, ...ops] = String(q).split('|').map(x => x.trim()).filter(Boolean);
      if (!p || ops.length < 2) return reply(`Use: ${prefix}${n} Pergunta | opção 1 | opção 2 | ...`), true;
      return enviar({ poll: { name: p.slice(0, 250), values: ops.slice(0, 12), selectableCount: n === 'cenquetemulti' ? ops.length : 1 } }, 'enquete');
    }
    if (n === 'ccontato') { const [nm, num] = String(q).split('|').map(x => (x || '').trim()); const dig = String(num || '').replace(/\D/g, ''); if (!nm || dig.length < 10) return reply(`Use: ${prefix}ccontato Nome | 5511999999999`), true; return enviar({ contacts: { displayName: nm, contacts: [{ vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${nm}\nTEL;type=CELL;waid=${dig}:+${dig}\nEND:VCARD` }] } }, 'contato'); }
    if (n === 'cprevia') { const t = textoQ(); if (!t) return reply(`Use: ${prefix}cprevia <texto>`), true; return rascunho(t), true; }
    if (n === 'crascunho') { const r = db.rascunhos[sender]; return reply(r ? `📝 *Rascunho:*\n\n${r.texto || '(enquete)'}\n\n✅ ${prefix}cconfirmar · ❌ ${prefix}cdescartar` : 'Nenhum rascunho.'), true; }
    if (n === 'cdescartar') { delete db.rascunhos[sender]; salvar(db); return reply('🗑️ Rascunho descartado.'), true; }
    if (n === 'cconfirmar') {
      const r = db.rascunhos[sender]; if (!r) return reply('Nenhum rascunho para postar.'), true;
      delete db.rascunhos[sender]; salvar(db);
      await postar(nazu, r.jid || alvo, r.poll ? { poll: r.poll } : { text: r.texto }, ler(), { tipo: r.tipo || 'rascunho' });
      return reply(`📤 Postado em *${db.canais[r.jid]?.nome || nomeAlvo}*!`), true;
    }
    if (n === 'crepetir') { const h = db.historico.find(x => x.jid === alvo && x.texto); if (!h) return reply('Nada para repetir.'), true; return enviar({ text: h.texto }, 'repetido'); }

    /* ---------- MODELOS / FONTES ---------- */
    if (MODELOS[n]) { const t = textoQ(); if (!t && !['cboasvindas', 'cagradecimento', 'cmanutencao'].includes(n)) return reply(`Use: ${prefix}${nomeCmd} <texto>\n(${cmd.d})`), true; return rascunho(MODELOS[n].f(t), { tipo: n }), true; }
    if (NOMES_FONTES[n]) { const t = textoQ(); if (!t) return reply(`Use: ${prefix}${nomeCmd} <texto>`), true; return rascunho(aplicarFonte(n, t), { tipo: n }), true; }

    /* ---------- ESTILO ---------- */
    if (n === 'cestilo') { const v = parseInt(args[0]); if (isNaN(v) || !MODELOS_TM[v]) return reply(`Use: ${prefix}cestilo <0 a ${Object.keys(MODELOS_TM).length - 1}> · ver: ${prefix}cestilos`), true; db.estilo = v; salvar(db); return reply(`🎨 Moldura dos posts: *${v} — ${MODELOS_TM[v].nome}*\n\n${molde(v, 'Exemplo de post no canal ✨', db.titulo)}`), true; }
    if (n === 'cestilos') { await reply(Object.entries(MODELOS_TM).map(([k, m]) => `*${k} — ${m.nome}*${Number(k) === Number(db.estilo) ? ' ✅' : ''}\n${molde(Number(k), 'Exemplo', db.titulo)}`).join('\n\n').slice(0, 6000)); return true; }
    if (n === 'cassinatura') { if (!q) return reply(`Use: ${prefix}cassinatura <texto>`), true; db.assinatura = q.slice(0, 200); salvar(db); return reply(`✍️ Assinatura: ${db.assinatura}`), true; }
    if (n === 'csemassinatura') { db.assinatura = ''; salvar(db); return reply('✍️ Assinatura removida.'), true; }
    if (n === 'crodape') { if (!q) return reply(`Use: ${prefix}crodape <texto>`), true; db.rodape = q.slice(0, 200); salvar(db); return reply(`📎 Rodapé: _${db.rodape}_`), true; }
    if (n === 'csemrodape') { db.rodape = ''; salvar(db); return reply('📎 Rodapé removido.'), true; }
    if (n === 'ctitulo') { if (!q) return reply(`Use: ${prefix}ctitulo <texto>`), true; db.titulo = q.slice(0, 40).toUpperCase(); salvar(db); return reply(`🏷️ Título das molduras: ${db.titulo}`), true; }
    if (n === 'cemojiauto' || n === 'clinkfim') { const k = n === 'cemojiauto' ? 'emojiAuto' : 'linkNoFim'; db[k] = /off|desl/i.test(q) ? false : /on|lig/i.test(q) ? true : !db[k]; salvar(db); return reply(`${db[k] ? '✅ LIGADO' : '⛔ DESLIGADO'}: ${cmd.d}`), true; }
    if (n === 'cpadrao') { Object.assign(db, { estilo: 0, assinatura: '', rodape: '', titulo: 'AVISO', linkNoFim: false, emojiAuto: false }); salvar(db); return reply('🎨 Estilo dos posts voltou ao normal.'), true; }
    if (n === 'cconfig') return reply(`🎨 *ESTILO DOS POSTS*\n\n🖼️ Moldura: ${db.estilo} — ${MODELOS_TM[db.estilo]?.nome}\n🏷️ Título: ${db.titulo}\n✍️ Assinatura: ${db.assinatura || '—'}\n📎 Rodapé: ${db.rodape || '—'}\n🔗 Link no fim: ${db.linkNoFim ? 'sim' : 'não'}\n😀 Emojis com IA: ${db.emojiAuto ? 'sim' : 'não'}\n\n👀 Exemplo:\n${montarTexto(db, 'Exemplo de post')}`), true;

    /* ---------- AGENDA ---------- */
    if (n === 'cagendar' || n === 'cagendarem') {
      const [quandoT, ...txtP] = String(q).split('|'); const texto = txtP.join('|').trim();
      const quando = n === 'cagendarem' ? (lerTempoRel(quandoT.trim()) ? Date.now() + lerTempoRel(quandoT.trim()) : null) : lerQuando(quandoT);
      if (!quando || quando < Date.now() + 30e3) return reply(n === 'cagendar' ? `Use: ${prefix}cagendar 18:30 | texto\nou ${prefix}cagendar 25/12 08:00 | texto\n(responda uma foto/vídeo/áudio para agendar mídia)` : `Use: ${prefix}cagendarem 30m | texto (m, h ou d)`), true;
      const md = await pegaMidia(['image', 'video', 'audio']);
      if (!texto && !md) return reply('❌ Falta o texto (depois do |) ou a mídia.'), true;
      const it = { id: Date.now(), jid: alvo, quando, texto };
      if (md) { fs.mkdirSync(MIDIAS, { recursive: true }); it.midia = path.join(MIDIAS, `${it.id}`); fs.writeFileSync(it.midia, md.buf); it.tipoMidia = md.tipo; it.mimetype = md.mimetype; it.ptt = md.ptt; }
      db.agendados.push(it); salvar(db); return reply(`⏰ Agendado para *${dataBR(quando)}*${md ? ` (com ${md.tipo === 'image' ? 'foto' : md.tipo === 'video' ? 'vídeo' : 'áudio'})` : ''}\n📡 ${nomeAlvo}`), true;
    }
    if (n === 'cagendaria') {
      const [tema, hora] = args; let temaN = sa(tema).replace(/^\W+/, ''); if (!TEMAS[temaN] && TEMAS[`c${temaN}`]) temaN = `c${temaN}`; const h = horaOk(hora);
      if (!TEMAS[temaN] || !h) return reply(`Use: ${prefix}cagendaria <tema> <hh:mm>\nEx.: ${prefix}cagendaria bomdia 07:00\nTemas: veja "POSTS PRONTOS COM IA" no ${prefix}menucanal`), true;
      const quando = lerQuando(h); db.agendados.push({ id: Date.now(), jid: alvo, quando, tema: temaN, extra: args.slice(2).join(' ') }); salvar(db);
      return reply(`⏰ A IA vai postar *${TEMAS[temaN].n}* em ${dataBR(quando)}.`), true;
    }
    if (n === 'cagendados' || n === 'cfilapost') {
      const ag = db.agendados.filter(a => a.jid === alvo).sort((a, b) => a.quando - b.quando);
      if (n === 'cfilapost') return reply(`📋 *PRÓXIMOS POSTS*\n\n${[...ag.map(a => `⏰ ${dataBR(a.quando)} — ${(a.tema ? `IA: ${TEMAS[a.tema]?.n}` : a.texto || `[${a.tipoMidia}]`).slice(0, 50)}`), ...db.diarios.filter(d => d.jid === alvo).map(d => `📅 todo dia ${d.hora} — ${d.texto.slice(0, 40)}`), ...db.autoposts.filter(d => d.jid === alvo).map(d => `🤖 todo dia ${d.hora} — ${TEMAS[d.tema]?.n || d.tema}`)].join('\n') || 'nada programado'}${db.pausado ? '\n\n⏸️ PAUSADO' : ''}`), true;
      return reply(ag.length ? `⏰ *AGENDADOS*\n\n${ag.map((a, i) => `${i + 1}. ${dataBR(a.quando)} — ${(a.tema ? `IA: ${TEMAS[a.tema]?.n}` : a.texto || `[${a.tipoMidia}]`).slice(0, 60)}`).join('\n')}\n\n❌ ${prefix}cdesagendar <nº>` : 'Nenhum post agendado.'), true;
    }
    if (n === 'cdesagendar') { const ag = db.agendados.filter(a => a.jid === alvo).sort((a, b) => a.quando - b.quando); const it = ag[parseInt(args[0]) - 1]; if (!it) return reply('❌ Número inválido.'), true; db.agendados = db.agendados.filter(a => a !== it && a.id !== it.id); if (it.midia) try { fs.unlinkSync(it.midia); } catch { } salvar(db); return reply('🗑️ Agendamento cancelado.'), true; }
    if (n === 'climparagenda') { const k = db.agendados.filter(a => a.jid === alvo).length; db.agendados = db.agendados.filter(a => a.jid !== alvo); salvar(db); return reply(`🧹 ${k} agendamento(s) cancelado(s).`), true; }
    if (n === 'cdiario') { const [hT, ...t] = String(q).split('|'); const h = horaOk(hT.trim()); if (!h || !t.join('|').trim()) return reply(`Use: ${prefix}cdiario 08:00 | texto`), true; db.diarios.push({ jid: alvo, hora: h, texto: t.join('|').trim() }); salvar(db); return reply(`📅 Todo dia às *${h}* vai esse post em ${nomeAlvo}.`), true; }
    if (n === 'csemanal') { const [cab, ...t] = String(q).split('|'); const [diaT, hT] = cab.trim().split(/\s+/); const dia = DIAS.findIndex(d => sa(diaT).startsWith(d.slice(0, 3))); const h = horaOk(hT); if (dia < 0 || !h || !t.join('|').trim()) return reply(`Use: ${prefix}csemanal sexta 18:00 | texto`), true; db.semanais.push({ jid: alvo, dia, hora: h, texto: t.join('|').trim() }); salvar(db); return reply(`🗓️ Toda *${DIAS[dia]}* às *${h}* vai esse post.`), true; }
    if (n === 'cautopost') {
      let temaN = sa(args[0]).replace(/^\W+/, ''); if (!TEMAS[temaN] && TEMAS[`c${temaN}`]) temaN = `c${temaN}`; const h = horaOk(args[1]);
      if (!(TEMAS[temaN] || temaN === 'cenqueteia') || !h) return reply(`Use: ${prefix}cautopost <tema> <hh:mm> [detalhe]\nEx.: ${prefix}cautopost bomdia 07:00\n${prefix}cautopost recanime 19:00 só animes de ação\n${prefix}cautopost cenqueteia 12:00 games\nTemas: os mesmos do ${prefix}cpronto`), true;
      db.autoposts.push({ jid: alvo, tema: temaN, hora: h, extra: args.slice(2).join(' ') }); salvar(db);
      return reply(`🤖 Todo dia às *${h}* a IA posta *${TEMAS[temaN]?.n || 'enquete'}* em ${nomeAlvo}.`), true;
    }
    for (const [lst, nm, ver, del, fmt] of [['diarios', 'DIÁRIOS', 'cdiarios', 'cdeldiario', (d) => `${d.hora} — ${d.texto.slice(0, 50)}`], ['semanais', 'SEMANAIS', 'csemanais', 'cdelsemanal', (d) => `${DIAS[d.dia]} ${d.hora} — ${d.texto.slice(0, 40)}`], ['autoposts', 'AUTOMÁTICOS COM IA', 'cautoposts', 'cdelautopost', (d) => `${d.hora} — ${TEMAS[d.tema]?.n || d.tema}${d.extra ? ` (${d.extra})` : ''}`]]) {
      const meus = db[lst].filter(d => d.jid === alvo);
      if (n === ver) return reply(meus.length ? `📋 *${nm}*\n\n${meus.map((d, i) => `${i + 1}. ${fmt(d)}`).join('\n')}\n\n❌ ${prefix}${del} <nº>` : `Nenhum post ${nm.toLowerCase()}.`), true;
      if (n === del) { const it = meus[parseInt(args[0]) - 1]; if (!it) return reply('❌ Número inválido.'), true; db[lst] = db[lst].filter(d => d !== it); salvar(db); return reply('🗑️ Removido.'), true; }
    }
    if (n === 'cpausar' || n === 'cretomar') { db.pausado = n === 'cpausar'; salvar(db); return reply(db.pausado ? '⏸️ Posts automáticos e agendados PAUSADOS.' : '▶️ Posts automáticos voltaram.'), true; }
    if (n === 'chorario') return reply(`🕒 Agora (horário de Brasília): *${hhmm()}* — ${DIAS[agoraSP().getDay()]}`), true;
    if (n === 'cespelho') {
      if (!isGroup) return reply(`🪞 Use dentro do grupo que vai mandar posts para o canal ativo (${nomeAlvo}).`), true;
      if (/off|desl/i.test(q)) { delete db.espelhos[from]; salvar(db); return reply('🪞 Espelho desligado neste grupo.'), true; }
      db.espelhos[from] = alvo; salvar(db);
      return reply(`🪞 *Espelho ligado!*\nAdmins deste grupo mandam *#canal texto* (ou foto/vídeo com essa legenda) e eu posto em *${nomeAlvo}*.`), true;
    }
    if (n === 'cespelhos' || n === 'cdelespelho') {
      const es = Object.entries(db.espelhos);
      if (n === 'cdelespelho') { const e = es[parseInt(args[0]) - 1]; if (!e) return reply('❌ Número inválido.'), true; delete db.espelhos[e[0]]; salvar(db); return reply('🗑️ Espelho removido.'), true; }
      return reply(es.length ? `🪞 *GRUPOS ESPELHADOS*\n\n${es.map(([g, c], i) => `${i + 1}. ${g.split('@')[0]} → ${db.canais[c]?.nome || c}`).join('\n')}` : 'Nenhum grupo espelhado.'), true;
    }

    /* ---------- REAÇÕES / NÚMEROS ---------- */
    if (['cultimas', 'cviews', 'creacoes', 'ctop', 'crelatorio', 'creagir', 'creagirtodas', 'cdesreagir'].includes(n)) {
      const qtd = Math.min(parseInt(args.find(a => /^\d+$/.test(a))) || (n === 'crelatorio' || n === 'ctop' ? 30 : 5), 50);
      const posts = await buscarPosts(nazu, alvo, qtd);
      if (!posts.length) return reply('📭 Não consegui ler os posts do canal agora.'), true;
      const fmtR = (p) => p.reacoes.map(r => `${r.e}${r.n}`).join(' ') || '—';
      if (n === 'creagir' || n === 'cdesreagir') { const emoji = n === 'cdesreagir' ? null : (args.find(a => !/^\d+$/.test(a)) || '❤️'); const idx = (parseInt(args.find(a => /^\d+$/.test(a))) || 1) - 1; const p = posts[idx]; if (!p) return reply('❌ Post não encontrado.'), true; await nazu.newsletterReactMessage(alvo, p.id, emoji || undefined); return reply(`${emoji ? `${emoji} Reagi` : '🚫 Tirei a reação'} no post: ${p.texto.slice(0, 60) || `#${p.id}`}`), true; }
      if (n === 'creagirtodas') { const emoji = args.find(a => !/^\d+$/.test(a)) || '❤️'; for (const p of posts) { await nazu.newsletterReactMessage(alvo, p.id, emoji).catch(() => { }); await new Promise(r => setTimeout(r, 600)); } return reply(`${emoji} Reagi em ${posts.length} post(s).`), true; }
      if (n === 'ctop') { const p = [...posts].sort((a, b) => b.views - a.views)[0]; return reply(`🏆 *Post mais visto* (entre os últimos ${posts.length})\n\n👁️ ${p.views.toLocaleString('pt-BR')} · ${fmtR(p)}\n📅 ${p.t ? dataBR(p.t) : '?'}\n\n${p.texto.slice(0, 500)}`), true; }
      if (n === 'crelatorio') { const tv = posts.reduce((a, p) => a + p.views, 0), tr = posts.reduce((a, p) => a + p.reacoes.reduce((x, r) => x + r.n, 0), 0); return reply(`📊 *RELATÓRIO — ${nomeAlvo}*\n(últimos ${posts.length} posts)\n\n👁️ Visualizações: ${tv.toLocaleString('pt-BR')} (média ${Math.round(tv / posts.length)})\n❤️ Reações: ${tr} (média ${(tr / posts.length).toFixed(1)})\n🏆 Mais visto: ${Math.max(...posts.map(p => p.views))}\n📤 Posts feitos pelo bot (salvos): ${db.historico.filter(h => h.jid === alvo).length}`), true; }
      return reply(`📰 *ÚLTIMOS POSTS*\n\n${posts.map((p, i) => `${i + 1}. ${(p.texto || `#${p.id}`).replace(/\s+/g, ' ').slice(0, 60)}\n    ${n !== 'creacoes' ? `👁️ ${p.views}` : ''}${n !== 'cviews' ? `  ${fmtR(p)}` : ''}`).join('\n')}\n\n❤️ ${prefix}creagir <emoji> <nº>`), true;
    }
    if (n === 'cautoreagir') { db.autoReagir = /off|desl/i.test(q) || !q ? '' : String(q).trim().split(/\s+/)[0]; salvar(db); return reply(db.autoReagir ? `${db.autoReagir} Vou reagir sozinho a cada post que eu fizer.` : '❤️ Reação automática desligada.'), true; }
    if (n === 'cestatisticas') { const h = db.historico.filter(x => x.jid === alvo); const por = {}; h.forEach(x => { por[x.tipo] = (por[x.tipo] || 0) + 1; }); return reply(`📈 *POSTS DO BOT — ${nomeAlvo}*\n(últimos ${h.length} salvos)\n\n${Object.entries(por).map(([k, v]) => `• ${k}: ${v}`).join('\n') || 'nenhum ainda'}`), true; }
    if (n === 'chistorico') { const h = db.historico.filter(x => x.jid === alvo).slice(0, 15); return reply(h.length ? `🗂️ *HISTÓRICO*\n\n${h.map((x, i) => `${i + 1}. ${dataBR(x.em)} · ${x.tipo}\n    ${(x.texto || '').replace(/\s+/g, ' ').slice(0, 50)}`).join('\n')}\n\n📖 ${prefix}clerpost <nº>` : 'Nenhum post salvo.'), true; }
    if (n === 'clerpost') { const h = db.historico.filter(x => x.jid === alvo)[parseInt(args[0]) - 1]; return reply(h ? `📖 ${dataBR(h.em)} · ${h.tipo}\n\n${h.texto || '(sem texto)'}` : '❌ Número inválido.'), true; }
    if (n === 'cseguidoreshist') { const hs = Object.entries(db.seguidoresHist[alvo] || {}).sort().slice(-14); if (!hs.length) return reply(`📭 Sem histórico ainda. Use ${prefix}cmonitorar (o bot anota sozinho às 23:55).`), true; return reply(`📈 *SEGUIDORES — ${nomeAlvo}*\n\n${hs.map(([d, v], i) => `${d.split('-').reverse().slice(0, 2).join('/')} — ${v}${i ? ` (${v - hs[i - 1][1] >= 0 ? '+' : ''}${v - hs[i - 1][1]})` : ''}`).join('\n')}`), true; }

    /* ---------- IA ---------- */
    if (FERRAMENTAS_IA[n]) { const t = textoQ(); if (!t) return reply(`Use: ${prefix}${n} <texto>\n(${FERRAMENTAS_IA[n][0]})`), true; await reply('🤖 Pensando...'); const out = await gerarIA(ia, FERRAMENTAS_IA[n][1](t)); if (['chashtags', 'ctitulos', 'cideias'].includes(n)) return reply(out), true; return rascunho(out, { tipo: n, refazer: `${prefix}${n} ${t}`.slice(0, 200) }), true; }
    if (n === 'cenqueteia' || n === 'cenquetequiz') {
      const tema = textoQ(); if (!tema) return reply(`Use: ${prefix}${n} <tema>`), true;
      await reply('🎲 Montando a enquete...'); const e = await gerarEnquete(ia, tema, n === 'cenquetequiz');
      const d = ler(); d.rascunhos[sender] = { poll: { name: e.pergunta, values: e.opcoes, selectableCount: 1 }, texto: `📊 ${e.pergunta}\n${e.opcoes.map((o, i) => `${i + 1}) ${o}${n === 'cenquetequiz' && e.certa === i ? ' ✅' : ''}`).join('\n')}`, jid: alvo, tipo: 'enquete IA' }; salvar(d);
      await sendButtons(nazu, chat, { text: `🎲 *PRÉVIA DA ENQUETE*\n\n${d.rascunhos[sender].texto}`, footer: nomebot, quoted: qInfo, buttons: [quickReply('✅ POSTAR', `${prefix}cconfirmar`), quickReply('🔄 OUTRA', `${prefix}${n} ${tema}`.slice(0, 200)), quickReply('❌ DESCARTAR', `${prefix}cdescartar`)] }).catch(() => reply(`${d.rascunhos[sender].texto}\n\n✅ ${prefix}cconfirmar`));
      return true;
    }
    if (TEMAS[n]) {
      const agoraJa = args.some(a => /^agora$/i.test(a)); const extra = args.filter(a => !/^agora$/i.test(a)).join(' ');
      if (!noCanal) await reply(`✨ Gerando *${TEMAS[n].n}*...`);
      const out = await gerarIA(ia, TEMAS[n].p, extra);
      if (agoraJa || noCanal) return enviar({ text: out }, TEMAS[n].n);
      return rascunho(out, { tipo: TEMAS[n].n, refazer: `${prefix}${nomeCmd}${extra ? ` ${extra}` : ''}` }), true;
    }
  } catch (e) {
    console.error(`[CANAL ${n}]`, e?.message || e);
    const m = String(e?.message || e);
    await reply(`❌ Não consegui: ${/not-authorized|forbidden|401|403/i.test(m) ? 'o bot não tem permissão nesse canal (precisa ser admin)' : m.slice(0, 150)}`);
    return true;
  }
  return false;
}

/* ============================ COMANDO DIGITADO DENTRO DO CANAL (experimental) ============================ */
export async function viaCanal(sock, info, { prefix, ownerJid, executarCtx }) {
  const jid = info.key?.remoteJid; if (!String(jid).endsWith('@newsletter')) return false;
  const m = info.message || {};
  const txt = String(m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || '').trim();
  if (!txt.startsWith(prefix)) return false;
  const [cmdRaw, ...resto] = txt.slice(prefix.length).trim().split(/\s+/);
  const command = sa(cmdRaw);
  if (!COMANDOS.has(command)) return false;
  if (!ler().canais[jid]) return false; // só canais salvos com .addcanal
  // tenta apagar o post do comando do canal (se o WhatsApp deixar) e responde no privado do dono
  sock.sendMessage(jid, { delete: info.key }).catch(() => { });
  const reply = (t) => sock.sendMessage(ownerJid, { text: `📡 _(do canal)_ ${t}` });
  await executarCtx({ from: jid, info, command, q: resto.join(' '), args: resto, reply, chatResposta: ownerJid });
  return true;
}
