// Menu ADMINISTRAÇÃO (adm): proteções por tipo, por site, por país, horários, modo lento, limites, avisos, enquetes...
import { dbLer, dbSalvar, sorte, sa, agoraSP } from './base.js';
import { aplicarFonte } from '../canal/canal.js';

export const TIPOS = {
  imagem: ['fotos', (m) => !!m.imageMessage], video: ['vídeos', (m) => !!m.videoMessage && !m.videoMessage.gifPlayback], audio: ['áudios', (m) => !!m.audioMessage],
  figurinha: ['figurinhas', (m) => !!m.stickerMessage], documento: ['documentos', (m) => !!(m.documentMessage || m.documentWithCaptionMessage)], contato: ['contatos', (m) => !!(m.contactMessage || m.contactsArrayMessage)],
  localizacao: ['localizações', (m) => !!(m.locationMessage || m.liveLocationMessage)], enquete: ['enquetes', (m) => !!(m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3)],
  visualizacaounica: ['visualização única', (m) => !!(m.viewOnceMessage || m.viewOnceMessageV2 || m.viewOnceMessageV2Extension || m.imageMessage?.viewOnce || m.videoMessage?.viewOnce)],
  gif: ['GIFs', (m) => !!m.videoMessage?.gifPlayback], mencaomassa: ['marcar mais de 5 pessoas', (m) => ((m.extendedTextMessage?.contextInfo?.mentionedJid) || []).length > 5],
  textolongo: ['textos com mais de 1500 letras', (m, t) => t.length > 1500], caps: ['mensagens TODAS EM MAIÚSCULO', (m, t) => t.length >= 12 && t === t.toUpperCase() && /[A-Z]{8}/.test(t)],
  emojis: ['mensagens só de emoji em excesso (10+)', (m, t) => (t.match(/\p{Extended_Pictographic}/gu) || []).length >= 10], numero: ['números de telefone', (m, t) => /(\+?\d[\d\s().-]{9,}\d)/.test(t)],
  email: ['e-mails', (m, t) => /[\w.+-]+@[\w-]+\.[\w.]+/.test(t)], convitegrupo: ['convites de grupo', (m, t) => /chat\.whatsapp\.com\//i.test(t)], linkcanal: ['links de canal', (m, t) => /whatsapp\.com\/channel\//i.test(t)],
  evento: ['eventos', (m) => !!m.eventMessage], arabe: ['letras árabes/cirílicas em massa', (m, t) => (t.match(/[؀-ۿЀ-ӿ]/g) || []).length > 15],
  zalgo: ['texto bugado (zalgo/travas)', (m, t) => (t.match(/[̀-ͯ҉]/g) || []).length > 30 || t.length > 6000], pix: ['chaves e cobranças PIX', (m, t) => /\bpix\b|copia e cola|br\.gov\.bcb/i.test(t)]
};
export const SITES = {
  youtube: ['YouTube', 'youtube.com|youtu.be'], tiktok: ['TikTok', 'tiktok.com'], instagram: ['Instagram', 'instagram.com|instagr.am'], facebook: ['Facebook', 'facebook.com|fb.watch|fb.com'],
  twitter: ['X/Twitter', 'twitter.com|x.com|t.co'], kwai: ['Kwai', 'kwai.com|kw.ai'], discord: ['Discord', 'discord.gg|discord.com'], telegram: ['Telegram', 't.me|telegram.me|telegram.org'],
  shopee: ['Shopee', 'shopee.com|shope.ee'], mercadolivre: ['Mercado Livre', 'mercadolivre.com|mercadolibre.com|meli.la'], amazon: ['Amazon', 'amazon.com|amzn.to'], aliexpress: ['AliExpress', 'aliexpress.com|a.aliexpress'],
  shein: ['Shein', 'shein.com'], temu: ['Temu', 'temu.com'], magalu: ['Magalu', 'magazineluiza.com|magalu.com'], twitch: ['Twitch', 'twitch.tv'], reddit: ['Reddit', 'reddit.com|redd.it'],
  pinterest: ['Pinterest', 'pinterest.com|pin.it'], linkedin: ['LinkedIn', 'linkedin.com|lnkd.in'], snapchat: ['Snapchat', 'snapchat.com'], spotify: ['Spotify', 'spotify.com|spoti.fi'],
  deezer: ['Deezer', 'deezer.com|deezer.page.link'], soundcloud: ['SoundCloud', 'soundcloud.com'], linktree: ['Linktree', 'linktr.ee'], bitly: ['Bit.ly', 'bit.ly'],
  encurtadores: ['encurtadores de link', 'tinyurl.com|cutt.ly|is.gd|rebrand.ly|shorturl.at|encurtador.com.br|ow.ly|bit.ly'], drive: ['Google Drive', 'drive.google.com|docs.google.com'],
  mediafire: ['MediaFire', 'mediafire.com'], mega: ['MEGA', 'mega.nz|mega.io'], dropbox: ['Dropbox', 'dropbox.com'], github: ['GitHub', 'github.com'], roblox: ['Roblox', 'roblox.com'],
  steam: ['Steam', 'steampowered.com|steamcommunity.com'], epicgames: ['Epic Games', 'epicgames.com'], netflix: ['Netflix', 'netflix.com'], globo: ['Globo', 'globo.com|glo.bo'],
  uol: ['UOL', 'uol.com.br'], threads: ['Threads', 'threads.net'], bluesky: ['Bluesky', 'bsky.app'], tumblr: ['Tumblr', 'tumblr.com'], vk: ['VK', 'vk.com'], okru: ['OK.ru', 'ok.ru'],
  likee: ['Likee', 'likee.video'], wame: ['wa.me (contato direto)', 'wa.me|api.whatsapp.com'], blogspot: ['Blogspot', 'blogspot.com'], wordpress: ['WordPress', 'wordpress.com'],
  wix: ['Wix', 'wixsite.com|wix.com'], hotmart: ['Hotmart', 'hotmart.com|go.hotmart'], kiwify: ['Kiwify', 'kiwify.com|pay.kiwify'], eduzz: ['Eduzz', 'eduzz.com'], monetizze: ['Monetizze', 'monetizze.com'],
  apostas: ['sites de aposta', 'bet365|blaze\\.|stake\\.|betano|sportingbet|pixbet|estrelabet|vaidebet|betnacional|superbet|kto\\.|esportesdasorte|f12\\.bet|novibet|parimatch|1xbet|brazino|betfair'],
  pornografia: ['sites adultos', 'xvideos|pornhub|xnxx|redtube|xhamster|onlyfans|privacy\\.com'], piratas: ['sites de pirataria', 'thepiratebay|1337x|torrent|megafilmeshd|redecanais|filmesonline'],
  vagas: ['golpes de "vaga/renda extra"', 'renda-?extra|ganhe-?dinheiro|trabalhe-?em-?casa'], loterias: ['rifas e sorteios online', 'rifa|sorteio\\.online|bilhete'],
  googleforms: ['Google Forms', 'forms.gle|docs.google.com/forms'], canva: ['Canva', 'canva.com|canva.link'], capcut: ['CapCut', 'capcut.com'], gofundme: ['vaquinhas', 'vakinha.com|gofundme.com|kickante'],
  picpay: ['PicPay', 'picpay.me|picpay.com'], nubank: ['Nubank (links)', 'nubank.com.br|nu.bank'], mercadopago: ['Mercado Pago', 'mpago.la|mercadopago.com'], paypal: ['PayPal', 'paypal.me|paypal.com'],
  freefire: ['Free Fire', 'ff.garena.com|freefire'], minecraft: ['Minecraft', 'minecraft.net'], playstore: ['Play Store', 'play.google.com'], appstore: ['App Store', 'apps.apple.com'],
  apk: ['arquivos APK', '\\.apk\\b|apkpure|apkmirror|modapk'], ifood: ['iFood', 'ifood.com'], uber: ['Uber', 'uber.com'], olx: ['OLX', 'olx.com'], kick: ['Kick', 'kick.com'], tinder: ['Tinder', 'tinder.com']
};
export const PAISES = {
  eua: ['EUA/Canadá', '1'], russia: ['Rússia', '7'], egito: ['Egito', '20'], africadosul: ['África do Sul', '27'], grecia: ['Grécia', '30'], holanda: ['Holanda', '31'], belgica: ['Bélgica', '32'],
  franca: ['França', '33'], espanha: ['Espanha', '34'], hungria: ['Hungria', '36'], italia: ['Itália', '39'], romenia: ['Romênia', '40'], suica: ['Suíça', '41'], austria: ['Áustria', '43'],
  reinounido: ['Reino Unido', '44'], dinamarca: ['Dinamarca', '45'], suecia: ['Suécia', '46'], noruega: ['Noruega', '47'], polonia: ['Polônia', '48'], alemanha: ['Alemanha', '49'],
  peru: ['Peru', '51'], mexico: ['México', '52'], cuba: ['Cuba', '53'], argentina: ['Argentina', '54'], chile: ['Chile', '56'], colombia: ['Colômbia', '57'], venezuela: ['Venezuela', '58'],
  malasia: ['Malásia', '60'], australia: ['Austrália', '61'], indonesia: ['Indonésia', '62'], filipinas: ['Filipinas', '63'], novazelandia: ['Nova Zelândia', '64'], singapura: ['Singapura', '65'],
  tailandia: ['Tailândia', '66'], japao: ['Japão', '81'], coreia: ['Coreia do Sul', '82'], vietna: ['Vietnã', '84'], china: ['China', '86'], turquia: ['Turquia', '90'], india: ['Índia', '91'],
  paquistao: ['Paquistão', '92'], afeganistao: ['Afeganistão', '93'], srilanka: ['Sri Lanka', '94'], myanmar: ['Myanmar', '95'], ira: ['Irã', '98'], marrocos: ['Marrocos', '212'],
  argelia: ['Argélia', '213'], tunisia: ['Tunísia', '216'], libia: ['Líbia', '218'], senegal: ['Senegal', '221'], mali: ['Mali', '223'], costadomarfim: ['Costa do Marfim', '225'],
  gana: ['Gana', '233'], nigeria: ['Nigéria', '234'], camaroes: ['Camarões', '237'], angola: ['Angola', '244'], etiopia: ['Etiópia', '251'], quenia: ['Quênia', '254'], tanzania: ['Tanzânia', '255'],
  uganda: ['Uganda', '256'], mocambique: ['Moçambique', '258'], zambia: ['Zâmbia', '260'], zimbabue: ['Zimbábue', '263'], portugal: ['Portugal', '351'], irlanda: ['Irlanda', '353'],
  ucrania: ['Ucrânia', '380'], bolivia: ['Bolívia', '591'], equador: ['Equador', '593'], paraguai: ['Paraguai', '595'], uruguai: ['Uruguai', '598'], bangladesh: ['Bangladesh', '880'],
  arabiasaudita: ['Arábia Saudita', '966'], emirados: ['Emirados Árabes', '971'], israel: ['Israel', '972'], iraque: ['Iraque', '964'], kuwait: ['Kuwait', '965']
};
export const DDDS = { 11: 'SP (São Paulo)', 12: 'SP (S. José dos Campos)', 13: 'SP (Santos)', 14: 'SP (Bauru)', 15: 'SP (Sorocaba)', 16: 'SP (Ribeirão Preto)', 17: 'SP (S. José do Rio Preto)', 18: 'SP (Presidente Prudente)', 19: 'SP (Campinas)', 21: 'RJ (Rio de Janeiro)', 22: 'RJ (Campos)', 24: 'RJ (Volta Redonda)', 27: 'ES (Vitória)', 28: 'ES (Cachoeiro)', 31: 'MG (Belo Horizonte)', 32: 'MG (Juiz de Fora)', 33: 'MG (Gov. Valadares)', 34: 'MG (Uberlândia)', 35: 'MG (Poços de Caldas)', 37: 'MG (Divinópolis)', 38: 'MG (Montes Claros)', 41: 'PR (Curitiba)', 42: 'PR (Ponta Grossa)', 43: 'PR (Londrina)', 44: 'PR (Maringá)', 45: 'PR (Foz do Iguaçu)', 46: 'PR (Pato Branco)', 47: 'SC (Joinville)', 48: 'SC (Florianópolis)', 49: 'SC (Chapecó)', 51: 'RS (Porto Alegre)', 53: 'RS (Pelotas)', 54: 'RS (Caxias do Sul)', 55: 'RS (Santa Maria)', 61: 'DF (Brasília)', 62: 'GO (Goiânia)', 63: 'TO (Palmas)', 64: 'GO (Rio Verde)', 65: 'MT (Cuiabá)', 66: 'MT (Rondonópolis)', 67: 'MS (Campo Grande)', 68: 'AC (Rio Branco)', 69: 'RO (Porto Velho)', 71: 'BA (Salvador)', 73: 'BA (Ilhéus)', 74: 'BA (Juazeiro)', 75: 'BA (Feira de Santana)', 77: 'BA (Vitória da Conquista)', 79: 'SE (Aracaju)', 81: 'PE (Recife)', 82: 'AL (Maceió)', 83: 'PB (João Pessoa)', 84: 'RN (Natal)', 85: 'CE (Fortaleza)', 86: 'PI (Teresina)', 87: 'PE (Petrolina)', 88: 'CE (Juazeiro do Norte)', 89: 'PI (Picos)', 91: 'PA (Belém)', 92: 'AM (Manaus)', 93: 'PA (Santarém)', 94: 'PA (Marabá)', 95: 'RR (Boa Vista)', 96: 'AP (Macapá)', 97: 'AM (Coari)', 98: 'MA (São Luís)', 99: 'MA (Imperatriz)' };

export const AVISOS = {
  reuniao: '📅 *REUNIÃO*\nTeremos uma reunião em breve. Fiquem atentos ao horário que será informado!', manutencao: '🛠️ *MANUTENÇÃO*\nO grupo pode ficar fechado por alguns minutos para ajustes.',
  regras: '📜 *LEIAM AS REGRAS!*\nAs regras estão na descrição do grupo. Quem desrespeitar pode ser removido.', boasvindas: '👋 *SEJAM BEM-VINDOS!*\nApresentem-se e leiam as regras. Bom papo!',
  evento: '🎉 *EVENTO CHEGANDO!*\nPreparem-se: em breve teremos novidades no grupo!', festa: '🥳 *HOJE TEM FESTA NO GRUPO!*\nChama os amigos e bora interagir!',
  silencio: '🤫 *HORA DO SILÊNCIO*\nVamos manter o grupo tranquilo agora, por favor.', foco: '🎯 *FOCO NO ASSUNTO*\nVamos manter as conversas no tema do grupo.',
  semflood: '🚫 *SEM FLOOD*\nEvitem mandar muitas mensagens seguidas.', semspam: '🚫 *SEM SPAM/DIVULGAÇÃO*\nDivulgação sem permissão dá remoção.',
  respeito: '🤝 *RESPEITO ACIMA DE TUDO*\nSem ofensas, preconceito ou brigas.', golpe: '⚠️ *CUIDADO COM GOLPES*\nNunca passem códigos, senhas ou PIX para desconhecidos!',
  bomdia: '☀️ *BOM DIA, GRUPO!*\nQue hoje seja incrível para todos!', boanoite: '🌙 *BOA NOITE, GRUPO!*\nDescansem bem!', fimdesemana: '🏖️ *BOM FIM DE SEMANA!*\nAproveitem!',
  fechando: '🔒 *O GRUPO VAI FECHAR EM 5 MINUTOS.*', abrindo: '🔓 *GRUPO ABERTO!* Podem conversar.', inativos: '💤 *LIMPEZA DE INATIVOS EM BREVE*\nQuem não interage pode ser removido.',
  sorteio: '🎁 *SORTEIO EM BREVE!*\nFiquem ligados nas regras para participar.', enquete: '📊 *TEM ENQUETE NOVA!* Votem aí em cima.', live: '🔴 *LIVE AGORA!* Corre que já começou!',
  novidade: '✨ *NOVIDADE NO GRUPO!* Confiram as mensagens fixadas.', parabens: '🎂 *PARABÉNS AOS ANIVERSARIANTES DO MÊS!* 🥳', agradecimento: '💖 *OBRIGADO A TODOS* por fazerem parte do grupo!',
  ajuda: '🆘 *PRECISA DE AJUDA?* Chame um administrador no privado.', bot: '🤖 *COMANDOS DO BOT*\nUse o menu para ver tudo o que eu faço!', link: '🔗 *CONVIDE AMIGOS!* Peça o link a um administrador.',
  feriado: '🎌 *BOM FERIADO A TODOS!*', prova: '📚 *BOA SORTE NAS PROVAS, GALERA!*', ultimoaviso: '❗ *ÚLTIMO AVISO*\nQuem continuar quebrando as regras será removido.', chamada: '📣 *CHAMADA GERAL!* Todo mundo responde aqui, por favor.', vagas: '💼 *TEM VAGA DE ADMIN!* Interessados chamem os admins no privado.'
};
export const ENQUETES = {
  horario: ['Qual o melhor horário para o grupo?', ['Manhã', 'Tarde', 'Noite', 'Madrugada']], diadasemana: ['Qual o melhor dia para eventos?', ['Sexta', 'Sábado', 'Domingo', 'Durante a semana']],
  regras: ['As regras do grupo estão boas?', ['Sim', 'Precisam mudar', 'Mais rígidas', 'Mais leves']], tema: ['Sobre o que mais querem falar?', ['Jogos', 'Animes', 'Música', 'Memes', 'Filmes']],
  bot: ['O que acham do bot?', ['Muito bom', 'Bom', 'Pode melhorar', 'Ruim']], evento: ['Querem um evento no grupo?', ['Sim!', 'Talvez', 'Não']],
  comida: ['Comida favorita?', ['Pizza', 'Hambúrguer', 'Açaí', 'Lasanha', 'Sushi']], estacao: ['Estação do ano favorita?', ['Verão', 'Outono', 'Inverno', 'Primavera']],
  pet: ['Cachorro ou gato?', ['Cachorro', 'Gato', 'Os dois', 'Nenhum']], cafe: ['Café ou chá?', ['Café', 'Chá', 'Nenhum', 'Os dois']],
  musica: ['Estilo musical favorito?', ['Funk', 'Sertanejo', 'Rock', 'Pop', 'Rap/Trap', 'Gospel']], jogo: ['Plataforma de jogo?', ['Celular', 'PC', 'Console', 'Não jogo']],
  serie: ['Série ou filme?', ['Série', 'Filme', 'Anime', 'Novela']], praia: ['Praia ou campo?', ['Praia', 'Campo', 'Cidade', 'Casa']], dormir: ['Que horas você dorme?', ['Antes das 22h', '22h–0h', '0h–2h', 'Depois das 2h']],
  admins: ['Precisamos de mais admins?', ['Sim', 'Não', 'Talvez']], sorteio: ['Prêmio do próximo sorteio?', ['Figurinhas VIP', 'Cargo especial', 'Moedas do bot', 'Surpresa']],
  fixar: ['Fixamos uma mensagem de regras?', ['Sim', 'Não']], nomegrupo: ['Mudamos o nome do grupo?', ['Sim', 'Não', 'Sugiro outro']], fotogrupo: ['Mudamos a foto do grupo?', ['Sim', 'Não']]
};
export const DESCS = [
  '📜 REGRAS\n1. Respeito sempre\n2. Sem spam ou divulgação\n3. Sem conteúdo +18\n4. Sem flood\n5. Admins têm a palavra final',
  '🚫 Proibido: links, flood, ofensas, golpes e conteúdo impróprio.\n✅ Permitido: conversar, se divertir e ajudar os outros.', '🤝 Grupo de amizade. Seja gentil, ajude quem chegou e divirta-se!',
  '🎮 Grupo de games. Respeite todos os jogadores, sem toxicidade e sem divulgação de outros grupos.', '🍥 Grupo de animes. Spoilers só com aviso! Respeite o gosto dos outros.',
  '📚 Grupo de estudos. Foco no conteúdo, dúvidas são bem-vindas, sem correntes.', '💼 Grupo profissional. Mensagens objetivas, sem memes e sem áudios longos.',
  '🎵 Grupo de música. Compartilhe sons, respeite gostos e sem pirataria.', '⚽ Grupo de futebol. Zoeira saudável, sem ofensas a times ou torcedores.',
  '🛒 Grupo de vendas. Um anúncio por dia por pessoa, com preço e contato. Sem golpes.', '🙏 Grupo de oração. Respeito, fé e amor ao próximo. Sem política.',
  '😂 Grupo de memes. Zoeira liberada, mas sem preconceito e sem +18.', '👨‍👩‍👧 Grupo da família. Respeito, carinho e sem correntes falsas.', '🏫 Grupo da turma. Avisos da escola e ajuda nas matérias.',
  '🎨 Grupo de arte. Mostre seus trabalhos e dê críticas construtivas.', '📢 Grupo de avisos. Só admins mandam mensagens.', '🤖 Grupo com bot. Use os comandos com moderação, sem flood de comandos.',
  '🌙 Grupo noturno. Papo leve e respeito ao horário de silêncio dos outros.', '📈 Grupo de investimentos. Ninguém aqui dá recomendação garantida; cuidado com golpes.', '🐾 Grupo de pets. Fotos dos bichinhos liberadas e sem maus-tratos.'
];

export function regrasDoGrupo(gd) { gd.mega = gd.mega || {}; const m = gd.mega; m.anti = m.anti || {}; m.sites = m.sites || {}; m.paises = m.paises || {}; m.mutados = m.mutados || {}; m.palavras = m.palavras || []; return m; }

/* ---------------- aplicação (chamada em toda mensagem de grupo) ---------------- */
const ULT = new Map(), CONT = new Map(), REP = new Map(), AV = new Map();
export async function vigiar(ctx) {
  const { groupData: gd, info, sender, from, nazu, isGroupAdmin, isOwnerOrSub, isBotAdmin, body } = ctx;
  const m = gd?.mega; if (!m || isGroupAdmin || isOwnerOrSub || info.key.fromMe) return false;
  const msg = info.message || {}; const t = String(body || '');
  let motivo = null;
  const ate = m.mutados[sender]; if (ate) { if (ate > Date.now()) motivo = 'você está mutado'; else { delete m.mutados[sender]; ctx.salvarGp(); } }
  if (!motivo) for (const [k, on] of Object.entries(m.anti)) if (on && TIPOS[k]?.[1](msg, t)) { motivo = `${TIPOS[k][0]} não são permitidos aqui`; break; }
  if (!motivo && t && Object.keys(m.sites).length) for (const [k, on] of Object.entries(m.sites)) if (on && SITES[k] && new RegExp(SITES[k][1], 'i').test(t)) { motivo = `links de ${SITES[k][0]} não são permitidos`; break; }
  if (!motivo && m.palavras.length && t) { const tn = sa(t); const p = m.palavras.find(w => tn.includes(w)); if (p) motivo = 'palavra proibida'; }
  if (!motivo && m.limiteCar && t.length > m.limiteCar) motivo = `limite de ${m.limiteCar} letras por mensagem`;
  const ch = `${from}|${sender}`;
  if (!motivo && m.lento) { const u = ULT.get(ch) || 0; if (Date.now() - u < m.lento * 1000) motivo = `modo lento: 1 mensagem a cada ${m.lento}s`; ULT.set(ch, Date.now()); }
  if (!motivo && m.limiteMsg) { const c = (CONT.get(ch) || []).filter(x => Date.now() - x < 60_000); c.push(Date.now()); CONT.set(ch, c); if (c.length > m.limiteMsg) motivo = `limite de ${m.limiteMsg} mensagens por minuto`; }
  if (!motivo && m.antiflood && t) { const r = REP.get(ch) || { t: '', n: 0 }; if (r.t === t) r.n++; else { r.t = t; r.n = 1; } REP.set(ch, r); if (r.n >= m.antiflood) motivo = `mesma mensagem repetida ${r.n} vezes`; }
  if (!motivo && Object.keys(m.paises).length) { const num = String(info.key.participantAlt || (sender.endsWith('@s.whatsapp.net') ? sender : '')).split('@')[0]; const p = Object.entries(m.paises).find(([k, on]) => on && PAISES[k] && num && num.startsWith(PAISES[k][1]) && !(PAISES[k][1] === '1' && num.startsWith('1') && num.length !== 11)); if (p && isBotAdmin) { await nazu.groupParticipantsUpdate(from, [sender], 'remove').catch(() => { }); await nazu.sendMessage(from, { text: `🌍 Número de *${PAISES[p[0]][0]}* removido (anti-país ligado).` }).catch(() => { }); return true; } }
  if (!motivo) return false;
  if (isBotAdmin) await nazu.sendMessage(from, { delete: info.key }).catch(() => { });
  if (Date.now() - (AV.get(ch) || 0) > 60_000) { AV.set(ch, Date.now()); await nazu.sendMessage(from, { text: `🚫 @${sender.split('@')[0]}, ${motivo}.${isBotAdmin ? '' : '\n(eu precisaria ser admin para apagar)'}`, mentions: [sender] }).catch(() => { }); }
  return true;
}

/* ---------------- horários de abrir/fechar (todos os grupos) ---------------- */
let timerH = null;
export function iniciarHorarios(getSock) {
  if (timerH) return; let ult = '';
  timerH = setInterval(async () => {
    const d = agoraSP(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const db = dbLer('horariosgp', {}); const sock = getSock(); if (!sock?.user) return;
    let mudou = false;
    for (const [gid, h] of Object.entries(db)) {
      if (h.reabrirEm && h.reabrirEm <= Date.now()) { delete h.reabrirEm; mudou = true; sock.groupSettingUpdate(gid, 'not_announcement').then(() => sock.sendMessage(gid, { text: '🔓 Grupo aberto de novo! (fim do tempo fechado)' })).catch(() => { }); }
      if (ult === hm) continue;
      if ((h.fechar || []).includes(hm)) sock.groupSettingUpdate(gid, 'announcement').then(() => sock.sendMessage(gid, { text: `🔒 Grupo fechado automaticamente (${hm}).` })).catch(() => { });
      if ((h.abrir || []).includes(hm)) sock.groupSettingUpdate(gid, 'not_announcement').then(() => sock.sendMessage(gid, { text: `🔓 Grupo aberto automaticamente (${hm}).` })).catch(() => { });
    }
    ult = hm; if (mudou) dbSalvar('horariosgp', db);
  }, 20_000);
}

export function gerar() {
  const L = [];
  const A = (n, d, run, grupo) => L.push({ n, d, run, menu: 'adm', grupo, adm: true });
  const toggle = (obj, k, rotulo) => async (ctx) => {
    const m = regrasDoGrupo(ctx.groupData); const v = String(ctx.args[0] || '').toLowerCase();
    m[obj][k] = ['on', 'ligar', '1'].includes(v) ? true : ['off', 'desligar', '0'].includes(v) ? false : !m[obj][k];
    ctx.salvarGp();
    return ctx.reply(`${m[obj][k] ? '✅ LIGADO' : '⛔ DESLIGADO'}: ${rotulo}${!ctx.isBotAdmin ? '\n⚠️ Preciso ser admin para apagar/remover.' : ''}`);
  };
  for (const [k, [n]] of Object.entries(TIPOS)) A(`anti${k}`, `apaga ${n} de quem não é admin`, toggle('anti', k, `anti ${n}`), 'Anti por tipo de mensagem');
  for (const [k, [n]] of Object.entries(SITES)) A(`antilink${k}`, `apaga links de ${n}`, toggle('sites', k, `anti-link de ${n}`), 'Anti-link por site');
  for (const [k, [n, c]] of Object.entries(PAISES)) A(`antipais${k}`, `remove números de ${n} (+${c})`, toggle('paises', k, `anti-país ${n} (+${c})`), 'Anti-país');
  for (const [ddd, r] of Object.entries(DDDS)) A(`membrosddd${ddd}`, `lista quem é do DDD ${ddd} — ${r}`, async (ctx) => {
    const ps = ctx.groupMetadata?.participants || [];
    const nums = ps.map(p => String(p.phoneNumber || (String(p.id).endsWith('@s.whatsapp.net') ? p.id : '')).split('@')[0]).filter(Boolean);
    const daqui = nums.filter(n => n.startsWith(`55${ddd}`));
    return ctx.reply(`📍 *DDD ${ddd}* — ${r}\n👥 ${daqui.length} de ${ps.length} membro(s)${daqui.length ? `\n\n${daqui.slice(0, 50).map(n => `• +${n}`).join('\n')}` : ''}${nums.length < ps.length ? `\n\n_(${ps.length - nums.length} membro(s) aparecem sem número para o bot)_` : ''}`);
  }, 'Membros por DDD');
  const horario = (tipo, hm) => async (ctx) => {
    const db = dbLer('horariosgp', {}); const h = db[ctx.from] = db[ctx.from] || {}; h[tipo] = h[tipo] || [];
    if (/off|tirar|remover/i.test(ctx.q)) h[tipo] = h[tipo].filter(x => x !== hm); else if (!h[tipo].includes(hm)) h[tipo].push(hm);
    dbSalvar('horariosgp', db);
    return ctx.reply(`⏰ ${tipo === 'fechar' ? '🔒 Fechar' : '🔓 Abrir'} o grupo todo dia às *${hm}*: ${h[tipo].includes(hm) ? 'LIGADO' : 'DESLIGADO'}\n📋 Fechar: ${(h.fechar || []).join(', ') || '—'} · Abrir: ${(h.abrir || []).join(', ') || '—'}\n💡 Para tirar: ${ctx.prefix}${ctx.command} off`);
  };
  for (let hh = 0; hh < 24; hh++) for (const mm of ['00', '30']) { const hm = `${String(hh).padStart(2, '0')}:${mm}`, nm = `${String(hh).padStart(2, '0')}h${mm === '30' ? '30' : ''}`; A(`fechar${nm}`, `fecha o grupo todo dia às ${hm}`, horario('fechar', hm), 'Fechar todo dia'); A(`abrir${nm}`, `abre o grupo todo dia às ${hm}`, horario('abrir', hm), 'Abrir todo dia'); }
  const DUR = { '5m': 5, '10m': 10, '15m': 15, '30m': 30, '1h': 60, '2h': 120, '3h': 180, '6h': 360, '12h': 720, '24h': 1440 };
  for (const [k, min] of Object.entries(DUR)) {
    A(`fecharpor${k}`, `fecha o grupo agora e abre sozinho depois de ${k}`, async (ctx) => { await ctx.nazu.groupSettingUpdate(ctx.from, 'announcement'); const db = dbLer('horariosgp', {}); (db[ctx.from] = db[ctx.from] || {}).reabrirEm = Date.now() + min * 60_000; dbSalvar('horariosgp', db); return ctx.reply(`🔒 Grupo fechado por *${k}*. Eu abro sozinho depois.`); }, 'Fechar por um tempo');
    A(`mutar${k}`, `muta a pessoa marcada por ${k} (as mensagens dela são apagadas)`, async (ctx) => { const alvo = ctx.menc_os2; if (!alvo) return ctx.reply(`Marque ou responda a pessoa: ${ctx.prefix}${ctx.command} @pessoa`); regrasDoGrupo(ctx.groupData).mutados[alvo] = Date.now() + min * 60_000; ctx.salvarGp(); return ctx.nazu.sendMessage(ctx.from, { text: `🔇 @${alvo.split('@')[0]} mutado por *${k}*.`, mentions: [alvo] }); }, 'Mutar por um tempo');
  }
  const limite = (chave, rot) => (v) => async (ctx) => { const m = regrasDoGrupo(ctx.groupData); m[chave] = /off/i.test(ctx.q) || m[chave] === v ? 0 : v; ctx.salvarGp(); return ctx.reply(m[chave] ? `✅ ${rot(v)}` : '⛔ Desligado.'); };
  for (const s of [5, 10, 15, 30, 60, 120, 300]) A(`modolento${s}`, `cada pessoa só manda 1 mensagem a cada ${s}s`, limite('lento', (v) => `Modo lento: 1 mensagem a cada ${v}s`)(s), 'Limites');
  for (const n of [3, 5, 8, 10, 12, 15, 20, 30]) A(`limitemsg${n}`, `no máximo ${n} mensagens por minuto por pessoa`, limite('limiteMsg', (v) => `Máximo de ${v} mensagens por minuto`)(n), 'Limites');
  for (const n of [100, 200, 300, 500, 800, 1000, 1500, 2000]) A(`limitecar${n}`, `mensagens com no máximo ${n} letras`, limite('limiteCar', (v) => `Máximo de ${v} letras por mensagem`)(n), 'Limites');
  for (const n of [2, 3, 4, 5, 6, 8, 10, 15]) A(`antiflood${n}`, `apaga quem repetir a mesma mensagem ${n} vezes`, limite('antiflood', (v) => `Anti-flood: ${v} repetições`)(n), 'Limites');
  A('palavrabloq', 'bloqueia uma palavra no grupo', async (ctx) => { const w = sa(ctx.q).trim(); if (!w) return ctx.reply(`Use: ${ctx.prefix}palavrabloq <palavra>`); const m = regrasDoGrupo(ctx.groupData); if (!m.palavras.includes(w)) m.palavras.push(w); ctx.salvarGp(); return ctx.reply(`🚫 Palavra bloqueada: *${w}*`); }, 'Palavras');
  A('palavralib', 'libera uma palavra bloqueada', async (ctx) => { const m = regrasDoGrupo(ctx.groupData); m.palavras = m.palavras.filter(x => x !== sa(ctx.q).trim()); ctx.salvarGp(); return ctx.reply('✅ Palavra liberada.'); }, 'Palavras');
  A('palavrasbloq', 'lista as palavras bloqueadas', async (ctx) => ctx.reply(`🚫 *Palavras bloqueadas:* ${regrasDoGrupo(ctx.groupData).palavras.join(', ') || 'nenhuma'}`), 'Palavras');
  A('protecoesextras', 'mostra todas as proteções extras ligadas', async (ctx) => { const m = regrasDoGrupo(ctx.groupData); const on = (o) => Object.entries(o).filter(([, v]) => v).map(([k]) => k); const h = dbLer('horariosgp', {})[ctx.from] || {}; return ctx.reply(`🛡️ *PROTEÇÕES EXTRAS*\n\n📵 Tipos: ${on(m.anti).join(', ') || '—'}\n🔗 Sites: ${on(m.sites).join(', ') || '—'}\n🌍 Países: ${on(m.paises).join(', ') || '—'}\n🐢 Modo lento: ${m.lento ? m.lento + 's' : '—'}\n⏱️ Msgs/min: ${m.limiteMsg || '—'} · Letras: ${m.limiteCar || '—'} · Flood: ${m.antiflood || '—'}\n🚫 Palavras: ${m.palavras.length}\n🔇 Mutados: ${Object.keys(m.mutados).length}\n⏰ Fechar: ${(h.fechar || []).join(', ') || '—'} · Abrir: ${(h.abrir || []).join(', ') || '—'}`); }, 'Palavras');
  A('limparprotecoes', 'desliga todas as proteções extras', async (ctx) => { delete ctx.groupData.mega; ctx.salvarGp(); const db = dbLer('horariosgp', {}); delete db[ctx.from]; dbSalvar('horariosgp', db); return ctx.reply('🧹 Todas as proteções extras e horários foram desligados.'); }, 'Palavras');
  for (const [k, t] of Object.entries(AVISOS)) A(`aviso${k}`, `manda o aviso pronto "${t.split('\n')[0].replace(/[*]/g, '')}" marcando todos`, async (ctx) => ctx.nazu.sendMessage(ctx.from, { text: `${t}${ctx.q ? `\n\n${ctx.q}` : ''}`, mentions: (ctx.groupMetadata?.participants || []).map(p => p.id) }), 'Avisos prontos');
  for (const [k, [p, ops]] of Object.entries(ENQUETES)) A(`enquetegp${k}`, `enquete pronta: ${p}`, async (ctx) => ctx.nazu.sendMessage(ctx.from, { poll: { name: p, values: ops, selectableCount: 1 } }), 'Enquetes prontas');
  for (let n = 1; n <= 10; n++) A(`sortear${n}`, `sorteia ${n} membro(s) do grupo`, async (ctx) => { const ps = (ctx.groupMetadata?.participants || []).map(p => p.id).filter(j => !j.startsWith(String(ctx.nazu.user?.id || '').split(':')[0])); const out = []; const pool = [...ps]; while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return ctx.nazu.sendMessage(ctx.from, { text: `🎲 *SORTEADO(S):*\n${out.map((j, i) => `${i + 1}. @${j.split('@')[0]}`).join('\n')}`, mentions: out }); }, 'Sorteios');
  for (const n of [3, 5, 10, 15, 20, 25, 30, 40, 50, 100]) A(`topativos${n}`, `os ${n} que mais falaram nos últimos 7 dias`, async (ctx) => { const st = ctx.getGroupStats(ctx.from, 7); const top = Object.entries(st.users || {}).sort((a, b) => b[1] - a[1]).slice(0, n); return ctx.nazu.sendMessage(ctx.from, { text: `🔥 *TOP ${n} MAIS ATIVOS (7 dias)*\n\n${top.map(([j, c], i) => `${i + 1}. @${j.split('@')[0]} — ${c}`).join('\n') || 'Sem dados ainda.'}`, mentions: top.map(([j]) => j) }); }, 'Atividade');
  for (const dias of [1, 2, 3, 5, 7, 14, 21, 30]) A(`inativos${dias}d`, `quem não mandou nada em ${dias} dia(s)`, async (ctx) => { const st = ctx.getGroupStats(ctx.from, dias); const ativos = new Set(Object.keys(st.users || {})); const ina = (ctx.groupMetadata?.participants || []).filter(p => !p.admin && !ativos.has(p.id)).map(p => p.id); return ctx.nazu.sendMessage(ctx.from, { text: `💤 *INATIVOS HÁ ${dias} DIA(S):* ${ina.length}\n\n${ina.slice(0, 60).map(j => `• @${j.split('@')[0]}`).join('\n')}`, mentions: ina.slice(0, 60) }); }, 'Atividade');
  for (const f of ['cnegrito', 'citalico', 'cnegritoitalico', 'cgotico', 'ccursiva', 'cduplo', 'cmono', 'ccirculo', 'cquadrado', 'clargo', 'cpequeno', 'cinvertido', 'criscado', 'csublinhado']) A(`nomegp${f.slice(1)}`, `muda o nome do grupo para a letra ${f.slice(1)}`, async (ctx) => { const novo = aplicarFonte(f, ctx.q || ctx.groupMetadata?.subject || '').slice(0, 100); await ctx.nazu.groupUpdateSubject(ctx.from, novo); return ctx.reply(`✅ Nome do grupo: ${novo}`); }, 'Nome estilizado');
  DESCS.forEach((d, i) => A(`descmodelo${i + 1}`, `põe a descrição pronta nº ${i + 1}: ${d.split('\n')[0].slice(0, 40)}`, async (ctx) => { await ctx.nazu.groupUpdateDescription(ctx.from, d); return ctx.reply(`✅ Descrição trocada:\n\n${d}`); }, 'Descrições prontas'));
  return L;
}
export { sorte };
