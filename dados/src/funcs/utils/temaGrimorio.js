/**
 * ★彡 ASTA MD 彡★ — TEMA GRIMÓRIO
 * Respostas do bot com o visual do menu "Grimório de Asta MD".
 * Cada função tem no mínimo 20 variações (títulos, textos e frases finais) sorteadas a cada uso,
 * sem repetir a última que saiu.
 */

/* ---------- letras em negrito serifado (𝐀𝐁𝐂), mantendo acentos ---------- */
export function negrito(t) {
  return String(t).normalize('NFD').replace(/[A-Za-z0-9]/g, (c) => {
    const n = c.charCodeAt(0);
    if (n >= 65 && n <= 90) return String.fromCodePoint(0x1D400 + n - 65);
    if (n >= 97 && n <= 122) return String.fromCodePoint(0x1D41A + n - 97);
    return String.fromCodePoint(0x1D7CE + n - 48);
  });
}

/* ---------- sorteio sem repetir o último ---------- */
const ultimo = new Map();
export function sortear(chave, lista) {
  if (!Array.isArray(lista) || !lista.length) return '';
  if (lista.length === 1) return lista[0];
  let i;
  do { i = Math.floor(Math.random() * lista.length); } while (i === ultimo.get(chave));
  ultimo.set(chave, i);
  return lista[i];
}
const preencher = (t, v = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));

/* ---------- molduras (sorteadas também) ---------- */
const MOLDURAS = [
  { top: (t) => `╔═══════ ◈ ${t} ◈ ═══════╗`, mid: '║ ', bot: '╚═══════════ ☘️ ═══════════╝' },
  { top: (t) => `☘️ ━━━━〘 ${t} 〙━━━━ ☘️`, mid: '┃ ✦ ', bot: '☘️ ━━━━━━━━━━━━━━━━━━━━ ☘️' },
  { top: (t) => `╭─────── ✧ ${t} ✧ ───────╮`, mid: '│ ', bot: '╰─────────── ☘️ ───────────╯' },
  { top: (t) => `⚔️ ═══〘 ${t} 〙═══ ⚔️\n║`, mid: '╠ ✦ ', bot: '║\n╚══════════ ☘️ ═════════' },
  { top: (t) => `📖 ━━━ 「 ${t} 」 ━━━ 📖`, mid: '  ⟢ ', bot: '  ⋆ ˚｡⋆ ☘️ ⋆｡˚ ⋆' },
  { top: (t) => `┏━━━━━━ ❖ ${t} ❖ ━━━━━━┓`, mid: '┃ ', bot: '┗━━━━━━━━━━ ☘️ ━━━━━━━━━━┛' }
];

/* ---------- frases finais (35) ---------- */
export const FRASES = [
  'Nunca desista, esse é o meu mahō!', 'Superar os limites é o nosso jeito de ser.', 'Um grimório só brilha nas mãos de quem não desiste.',
  'Mana não se compra: se conquista.', 'Até o trevo de quatro folhas começou pequeno.', 'Quem treina todo dia não tem medo do amanhã.',
  'Seja o capitão da sua própria história.', 'Magia é vontade transformada em ação.', 'Os fortes protegem, não humilham.',
  'O impossível só dura até alguém tentar.', 'Cada página virada é um feitiço novo.', 'A espada pesa menos para quem tem um objetivo.',
  'Sorte é treino encontrando oportunidade.', 'Quem cai e levanta fica mais forte.', 'Nenhum feitiço é grande demais para a determinação.',
  'Seu grimório escolheu você por um motivo.', 'A anti-magia corta tudo, menos a vontade.', 'Brilhe como a primeira estrela da noite.',
  'Sonhos grandes pedem passos firmes.', 'Respeite o seu esquadrão.', 'O trevo protege quem segue em frente.',
  'Até os reis magos já foram aprendizes.', 'Treine em silêncio, vença com estilo.', 'Toda lenda começou com um "eu consigo".',
  'Mais um passo rumo ao topo, mago.', 'O vento da magia sopra a seu favor.', 'Que o seu grimório nunca fique em branco.',
  'Força de verdade é não desistir dos amigos.', 'Um mago sem limites é um mago livre.', 'Escreva sua lenda, uma página por vez.',
  'Quem tem um sonho não tem tempo a perder.', 'O trevo de cinco folhas guarda os teimosos.', 'Cada desafio é só mais um treino.',
  'Mana cheia, coração firme.', 'Siga em frente: o reino espera por você.'
];
export const frase = () => `「 ☘️ ${sortear('frase', FRASES)} 」`;

/* ---------- TEXTOS (cada chave: títulos + textos, 20+ cada) ---------- */
export const T = {
  sucesso: {
    titulos: ['FEITIÇO CONCLUÍDO', 'MAGIA LANÇADA', 'MISSÃO CUMPRIDA', 'PÁGINA ESCRITA', 'TREVO BRILHOU', 'MANA CANALIZADA', 'FEITO, MAGO', 'VITÓRIA DO ESQUADRÃO', 'GRIMÓRIO ATUALIZADO', 'ENCANTAMENTO PRONTO', 'SELO APLICADO', 'TUDO CERTO', 'RITUAL COMPLETO', 'INVOCAÇÃO FEITA', 'ORDEM CUMPRIDA', 'MAGIA PERFEITA', 'ESTRELA CONQUISTADA', 'DEU CERTO', 'PODER LIBERADO', 'MISSÃO DE RANK S'],
    textos: ['Feito com sucesso, {nome}!', 'Prontinho, {nome}! O feitiço saiu perfeito.', 'Missão cumprida, {nome}. Pode conferir!', 'Tudo certo por aqui, {nome}! ✨', 'O trevo brilhou: deu tudo certo, {nome}!', 'Magia lançada sem errar um detalhe, {nome}.', 'Pronto! Até o Rei Mago ficaria orgulhoso, {nome}.', 'Concluído! Mais uma página no seu grimório, {nome}.', 'Feito! Nem precisei gastar muita mana, {nome}.', 'Ordem recebida e cumprida, {nome}! ⚔️', 'Prontinho! Seu esquadrão agradece, {nome}.', 'Sucesso total, {nome}! Rank S nessa missão.', 'Tá feito, {nome}! Pode seguir em frente.', 'Encantamento finalizado com estilo, {nome}.', 'Terminei! Foi mais rápido que um feitiço de vento, {nome}.', 'Concluído, {nome}! O grimório anotou tudo.', 'Pronto, {nome}! Missão marcada como completa.', 'Deu certo, {nome}! Nada resiste à determinação.', 'Feito! A mana fluiu direitinho, {nome}.', 'Tudo pronto, {nome}! Mais uma estrela para o esquadrão. ⭐']
  },
  erro: {
    titulos: ['FEITIÇO FALHOU', 'MAGIA INSTÁVEL', 'O GRIMÓRIO TRAVOU', 'MANA DESCONTROLADA', 'PÁGINA RASGADA', 'RITUAL INTERROMPIDO', 'ALGO DEU ERRADO', 'SELO QUEBRADO', 'INVOCAÇÃO FALHOU', 'MAGIA DISPERSA', 'TREVO MURCHOU', 'TROPEÇO MÁGICO', 'CANALIZAÇÃO FALHOU', 'FEITIÇO RICOCHETEOU', 'ENCANTO DESFEITO', 'MAGIA EM PANE', 'PORTAL FECHOU', 'NÉVOA NO CAMINHO', 'FALHA NA MISSÃO', 'MANA ESGOTOU NO MEIO'],
    textos: ['A magia se desfez no meio do caminho. Tente de novo em alguns segundos.', 'Meu grimório travou aqui. Bora tentar mais uma vez?', 'A mana saiu do controle. Respira e tenta de novo daqui a pouco.', 'Rasgou uma página do feitiço! Tenta novamente, por favor.', 'Algo interrompeu o ritual. Manda o comando de novo em instantes.', 'O feitiço ricocheteou e voltou. Tenta de novo, mago!', 'Deu um tropeço mágico aqui. Já pode tentar outra vez.', 'O selo quebrou antes de terminar. Tenta mais uma vez daqui a pouco.', 'Não consegui completar a invocação. Tente de novo em instantes.', 'A magia se dispersou. Espera uns segundos e tenta de novo.', 'Até os melhores magos erram às vezes. Tenta novamente!', 'Uma névoa atrapalhou o feitiço. Bora repetir?', 'O portal fechou antes da hora. Manda de novo, por favor.', 'Algo deu errado do meu lado. Não foi culpa sua: tenta de novo!', 'Perdi a concentração no meio do feitiço. Tenta mais uma vez?', 'O trevo murchou dessa vez... mas na próxima vai! Tenta de novo.', 'Deu ruim no ritual. Espera um pouquinho e tenta outra vez.', 'A mana acabou no meio do caminho. Recarrega e tenta de novo!', 'Esse feitiço resistiu. Tenta novamente em alguns segundos.', 'Falhou, mas mago de verdade não desiste. Manda de novo! ⚔️']
  },
  aguarde: {
    titulos: ['ABRINDO O GRIMÓRIO', 'REUNINDO MANA', 'CONJURANDO', 'PREPARANDO O FEITIÇO', 'CANALIZANDO MAGIA', 'LENDO AS PÁGINAS', 'INVOCANDO', 'MISSÃO EM ANDAMENTO', 'AFIANDO A ESPADA', 'CONCENTRANDO', 'RITUAL INICIADO', 'TRAÇANDO O SELO', 'ACORDANDO O GRIMÓRIO', 'CHAMANDO O ESQUADRÃO', 'MISTURANDO POÇÕES', 'ABRINDO O PORTAL', 'CARREGANDO A MANA', 'ESCREVENDO O FEITIÇO', 'AQUECENDO A MAGIA', 'TRABALHANDO NISSO'],
    textos: ['Aguarde um instante, {nome}...', 'Já estou nisso, {nome}! Só um momento.', 'Reunindo mana... segura aí, {nome}.', 'Folheando o grimório atrás do feitiço certo...', 'Preparando tudo com carinho, {nome}. Já volto!', 'Um segundinho, {nome}: a magia está carregando.', 'Concentrando energia... quase lá!', 'Afiando a espada antes do golpe, aguenta aí!', 'Missão aceita! Trabalhando nela agora, {nome}.', 'Desenhando o círculo mágico... só um instante.', 'Chamei o esquadrão, já já fica pronto!', 'O portal está abrindo, aguarde, {nome}...', 'Misturando as poções... não vai demorar.', 'Lendo as runas antigas, um momento...', 'Recebido, {nome}! O feitiço já está a caminho.', 'Aquecendo o grimório, aguenta firme!', 'Juntando as peças do encantamento...', 'Só um instante, mago. Magia boa leva um tempinho.', 'O trevo está girando... já volto com o resultado!', 'Calma que o feitiço vem, {nome}! ☘️']
  },
  soDono: {
    titulos: ['GRIMÓRIO SELADO', 'ACESSO REAL', 'SELO DO REI MAGO', 'PÁGINA PROIBIDA', 'ÁREA DO DONO', 'MAGIA PROIBIDA', 'SÓ O REI MAGO', 'CÂMARA REAL', 'TRONO DO REI', 'RELÍQUIA SAGRADA', 'FEITIÇO REAL', 'SALA DO TRONO', 'CHAVE DO REINO', 'COROA EXIGIDA', 'PERGAMINHO REAL', 'DECRETO REAL', 'SELO DOURADO', 'ACESSO NEGADO', 'MAGIA SUPREMA', 'SÓ COM A COROA'],
    textos: ['Esse feitiço é exclusivo do 👑 *Rei Mago* (meu dono).', 'Só o meu dono pode abrir essa página do grimório.', 'Calma aí! Esse poder pertence apenas ao meu dono. 👑', 'Essa magia é real: só o dono pode lançar.', 'Página proibida! Apenas o meu criador tem a chave.', 'Nem os capitães podem usar isso: é do meu dono.', 'Esse comando fica na sala do trono. Só o dono entra. 👑', 'Desculpa, {nome}: esse feitiço é só do meu dono.', 'Sem coroa, sem acesso! Comando exclusivo do dono.', 'Esse selo só se abre com a mão do meu dono.', 'Relíquia sagrada: apenas o dono pode tocar.', 'Isso aqui é decreto real: só o dono decide.', 'Até tentei, mas esse poder é só do meu dono. 🔒', 'Comando reservado ao Rei Mago deste reino.', 'Essa magia é forte demais: só o dono controla.', 'A chave do reino fica com o meu dono, {nome}.', 'Esse pergaminho tem o selo dourado do dono.', 'Apenas o meu mestre pode usar esse feitiço.', 'Ops! Área do dono. Volte para os feitiços do menu. 📖', 'Respeito o seu poder, {nome}, mas esse é do meu dono. 👑']
  },
  soAdm: {
    titulos: ['SÓ CAPITÃES', 'COMANDO DE CAPITÃO', 'PATENTE EXIGIDA', 'ORDEM DOS CAPITÃES', 'ACESSO DE CAPITÃO', 'SALA DOS CAPITÃES', 'MAGIA DE COMANDO', 'POSTO DE LIDERANÇA', 'ESCUDO DOS ADMS', 'GRIMÓRIO DE CAPITÃO', 'SELO DOS LÍDERES', 'FUNÇÃO DE ADM', 'DIREITO DE CAPITÃO', 'PODER DE LÍDER', 'HIERARQUIA MÁGICA', 'RESERVADO AOS ADMS', 'PATENTE INSUFICIENTE', 'COMANDO RESTRITO', 'BRASÃO DE CAPITÃO', 'ORDEM DO ESQUADRÃO'],
    textos: ['Só os 🛡️ *capitães* (adms) podem usar esse feitiço.', 'Esse poder é dos adms do grupo, {nome}.', 'Você ainda não tem patente de capitão para isso. 🛡️', 'Feitiço de liderança: só administradores.', 'Peça para um adm lançar esse feitiço, {nome}!', 'Esse comando é da sala dos capitães. Só adms entram.', 'Precisa ser adm para usar esse poder.', 'Ordem do esquadrão: só os líderes (adms) decidem isso.', 'Desculpa, {nome}, essa magia é só para administradores.', 'Sem o brasão de capitão, sem esse feitiço! 🛡️', 'Esse grimório só abre para os adms do grupo.', 'Só quem lidera o esquadrão pode fazer isso.', 'Comando restrito aos administradores, {nome}.', 'Chama um capitão! Esse feitiço é só para adms.', 'Isso aqui exige patente de adm, mago.', 'Poder de liderança detectado como ausente. Só adms! 😅', 'Esse selo só se rompe com a mão de um adm.', 'Feitiço reservado aos capitães do grupo.', 'Primeiro vira capitão, depois usa esse feitiço. 😉', 'Apenas os adms do grupo têm acesso a esse poder. 🛡️']
  },
  botAdm: {
    titulos: ['SEM MANA SUFICIENTE', 'PRECISO DE PODER', 'PATENTE DO BOT', 'MAGIA BLOQUEADA', 'ME PROMOVE', 'FALTA AUTORIDADE', 'GRIMÓRIO FRACO', 'SELO TRAVADO', 'PODER LIMITADO', 'ME DÁ O BRASÃO', 'ESPADA SEM FIO', 'MÃOS ATADAS', 'ACESSO DO BOT', 'PRECISO SER ADM', 'MANA BLOQUEADA', 'ORDEM IMPOSSÍVEL', 'SEM PERMISSÃO', 'FEITIÇO TRAVADO', 'PROMOÇÃO NECESSÁRIA', 'PODER INSUFICIENTE'],
    textos: ['Eu preciso ser *adm do grupo* para lançar esse feitiço.', 'Me promove a adm e eu faço isso na hora! 🛡️', 'Sem ser adm, minha magia não alcança isso.', 'Minhas mãos estão atadas: preciso ser administrador.', 'Me dá o brasão de capitão (adm) que eu resolvo!', 'Pra isso funcionar eu preciso ser adm, {nome}.', 'Meu grimório está fraco aqui: me torne adm.', 'O WhatsApp só deixa eu fazer isso sendo adm do grupo.', 'Promove o bot a adm e manda de novo! ⚔️', 'Sem patente de adm não dá, mago. Me promove?', 'Espada sem fio: preciso ser adm para esse golpe.', 'Esse feitiço exige que eu seja administrador do grupo.', 'Um adm pode me promover? Aí eu lanço esse feitiço.', 'Não tenho autoridade aqui ainda: me torna adm!', 'Quero ajudar, mas preciso ser adm do grupo primeiro.', 'Me coloca como adm e eu cuido disso pra vocês.', 'Faltou poder: só consigo fazer isso sendo adm.', 'Esse selo só abre se eu for administrador.', 'Primeiro me promove, depois eu mostro a magia. 😉', 'Preciso da patente de capitão (adm) para isso. 🛡️']
  },
  soGrupo: {
    titulos: ['SÓ NO REINO', 'MAGIA DE GRUPO', 'FEITIÇO COLETIVO', 'PRECISA DE ESQUADRÃO', 'SÓ EM GRUPO', 'CAMPO DE BATALHA', 'MAGIA DE GUILDA', 'ARENA NECESSÁRIA', 'FEITIÇO DE TIME', 'ONDE ESTÁ O ESQUADRÃO', 'PORTAL ERRADO', 'LUGAR ERRADO', 'SALÃO DA GUILDA', 'MAGIA SOCIAL', 'NO GRUPO, POR FAVOR', 'TREINO EM EQUIPE', 'MISSÃO DE GRUPO', 'BASE DO ESQUADRÃO', 'FEITIÇO PÚBLICO', 'PRAÇA DO REINO'],
    textos: ['Esse feitiço só funciona dentro de um *grupo*, {nome}!', 'Aqui no privado não rola: usa num grupo. 🏰', 'Essa magia precisa de um esquadrão. Tenta num grupo!', 'Feitiço coletivo: só funciona em grupo.', 'Leva esse comando pra um grupo que eu lanço lá.', 'Portal errado! Esse comando é para grupos.', 'Sem esquadrão não tem como, mago. Usa em grupo.', 'Essa missão é em equipe: só em grupos.', 'Ops, esse feitiço só abre na arena (grupo).', 'Manda esse comando num grupo que funciona!', 'Magia de guilda: precisa estar num grupo.', 'Aqui sozinho não dá, {nome}. Chama o grupo!', 'Esse poder é só para o salão da guilda (grupos).', 'Comando exclusivo de grupos, mago.', 'No privado essa magia não acontece. Tenta no grupo!', 'Precisa de plateia: só funciona em grupo. 🎭', 'Missão de grupo detectada. Vai lá no grupo!', 'Esse feitiço precisa de mais gente: use num grupo.', 'Só no reino (grupo) esse feitiço tem efeito.', 'Leva pro grupo, {nome}! Lá eu faço acontecer. ☘️']
  },
  naoEncontrado: {
    titulos: ['FEITIÇO DESCONHECIDO', 'PÁGINA EM BRANCO', 'NÃO ACHEI NO GRIMÓRIO', 'MAGIA INEXISTENTE', 'RUNA ESTRANHA', 'ESSE NÃO EXISTE', 'GRIMÓRIO NÃO RECONHECE', 'PALAVRA SEM PODER', 'FEITIÇO PERDIDO', 'COMANDO FANTASMA', 'PÁGINA ARRANCADA', 'ENCANTO ERRADO', 'SÍLABA ERRADA', 'MAGIA NÃO CATALOGADA', 'NADA ENCONTRADO', 'TROCOU AS LETRAS?', 'FEITIÇO INVENTADO', 'ISSO NÃO É MAGIA', 'MANA SEM DESTINO', 'O TREVO NÃO SABE'],
    textos: ['"{cmd}" não está no meu grimório.', 'Procurei em todas as páginas e não achei "{cmd}".', '"{cmd}"? Essa magia eu não conheço, {nome}.', 'Acho que essa runa está errada: "{cmd}".', 'Nenhum feitiço chamado "{cmd}" por aqui.', 'O grimório piscou e disse: "{cmd}" não existe.', 'Hmm, "{cmd}" não é um comando meu.', 'Trocou alguma letra? "{cmd}" não existe.', 'Essa página ("{cmd}") foi arrancada... ou nunca existiu.', '"{cmd}" parece feitiço inventado! 😅', 'Não reconheço "{cmd}", mago.', 'Folheei tudo e nada de "{cmd}".', 'Essa palavra não tem poder aqui: "{cmd}".', 'O trevo não sabe o que é "{cmd}".', 'Comando fantasma detectado: "{cmd}". 👻', 'Hmm... "{cmd}" não consta nos registros mágicos.', '"{cmd}" não respondeu ao chamado. Será que digitou certo?', 'Nem o Rei Mago conhece "{cmd}".', 'Ainda não aprendi "{cmd}". Que tal ver o menu?', 'Essa magia ("{cmd}") não está catalogada.']
  },
  limite: {
    titulos: ['MANA ESGOTADA', 'RESPIRA, MAGO', 'CALMA AÍ', 'GRIMÓRIO QUENTE', 'FEITIÇOS DEMAIS', 'DESCANSO OBRIGATÓRIO', 'RECARREGANDO MANA', 'PAUSA MÁGICA', 'DEVAGAR', 'SOBRECARGA', 'ESPADA AQUECIDA', 'TEMPO DE RECARGA', 'ESPERA UM POUCO', 'RITMO ALTO DEMAIS', 'MANA NO ZERO', 'ESFRIANDO O GRIMÓRIO', 'MUITO RÁPIDO', 'PISA NO FREIO', 'COOLDOWN', 'MAGIA EM PAUSA'],
    textos: ['Você lançou feitiços demais de uma vez! Espere *{seg}s*.', 'Calma, mago! Recupere a mana por *{seg}s*.', 'Meu grimório esquentou. Volta em *{seg}s*!', 'Muitos comandos seguidos! Respira *{seg}s* e tenta de novo.', 'Tempo de recarga: *{seg}s*. Aproveita pra tomar uma água 💧', 'Devagar, {nome}! Mais *{seg}s* e você pode de novo.', 'Sobrecarga de magia! Espera *{seg}s*.', 'A espada precisa esfriar: *{seg}s*.', 'Pisa no freio, mago! *{seg}s* de pausa.', 'Mana no zero. Recarregando por *{seg}s*...', 'Ritmo alto demais! Volta em *{seg}s*.', 'Feitiços demais! Dá um tempinho de *{seg}s*.', 'Até o Asta descansa às vezes. Espera *{seg}s*.', 'Cooldown ativo: *{seg}s*.', 'Respira fundo... *{seg}s* e tá liberado.', 'Muito rápido, {nome}! Espera *{seg}s*.', 'Pausa mágica de *{seg}s*, já volto a te atender.', 'O trevo pediu descanso: *{seg}s*. ☘️', 'Seu grimório precisa de *{seg}s* para recarregar.', 'Opa, opa! *{seg}s* de espera e seguimos.']
  },
  ligado: {
    titulos: ['MAGIA DESPERTADA', 'SELO ROMPIDO', 'PODER ATIVADO', 'FEITIÇO LIGADO', 'TREVO ACESO', 'GRIMÓRIO ABERTO', 'MANA LIBERADA', 'ENCANTO ATIVO', 'RUNAS ACESAS', 'PORTAL ABERTO', 'ESPADA DESEMBAINHADA', 'LUZ ACESA', 'ATIVADO', 'BRASÃO ERGUIDO', 'MODO LIGADO', 'MAGIA EM AÇÃO', 'FEITIÇO DESPERTO', 'PÁGINA ABERTA', 'PODER EM USO', 'SELO LIBERADO'],
    textos: ['✦ {recurso}: ✅ *LIGADO*', '✦ {recurso} foi despertado! ✅', '✦ {recurso}: ✅ *ATIVADO* com sucesso.', '✦ O selo se rompeu: {recurso} ✅ *LIGADO*.', '✦ {recurso} está ativo agora! ✅', '✦ Mana liberada para {recurso}: ✅ *LIGADO*.', '✦ Prontinho! {recurso} ✅ *ATIVO*.', '✦ {recurso}: ✅ *LIGADO*. Divirtam-se!', '✦ O trevo acendeu: {recurso} ✅.', '✦ {recurso} entrou em ação! ✅', '✦ Feitiço ligado: {recurso} ✅.', '✦ {recurso}: ✅ *ON*.', '✦ As runas brilharam: {recurso} ✅ *LIGADO*.', '✦ {recurso} desembainhado e pronto! ✅', '✦ Ativado, capitão! {recurso} ✅.', '✦ {recurso} agora funciona aqui. ✅', '✦ Pode usar! {recurso} ✅ *LIGADO*.', '✦ O grimório abriu a página de {recurso}. ✅', '✦ {recurso}: ✅ *DESPERTO*.', '✦ Magia liberada! {recurso} ✅.']
  },
  desligado: {
    titulos: ['MAGIA SELADA', 'SELO APLICADO', 'PODER DESLIGADO', 'FEITIÇO ADORMECIDO', 'TREVO APAGADO', 'GRIMÓRIO FECHADO', 'MANA BLOQUEADA', 'ENCANTO DESFEITO', 'RUNAS APAGADAS', 'PORTAL FECHADO', 'ESPADA GUARDADA', 'LUZ APAGADA', 'DESATIVADO', 'BRASÃO ABAIXADO', 'MODO DESLIGADO', 'MAGIA EM REPOUSO', 'FEITIÇO DORMINDO', 'PÁGINA FECHADA', 'PODER EM PAUSA', 'SELO FECHADO'],
    textos: ['✦ {recurso}: ❌ *DESLIGADO*', '✦ {recurso} foi selado. ❌', '✦ {recurso}: ❌ *DESATIVADO*.', '✦ Selo aplicado: {recurso} ❌ *DESLIGADO*.', '✦ {recurso} adormeceu. ❌', '✦ Mana bloqueada para {recurso}: ❌.', '✦ Prontinho! {recurso} ❌ *INATIVO*.', '✦ {recurso}: ❌ *OFF*.', '✦ O trevo apagou: {recurso} ❌.', '✦ {recurso} saiu de cena. ❌', '✦ Feitiço desligado: {recurso} ❌.', '✦ {recurso} guardado na bainha. ❌', '✦ As runas apagaram: {recurso} ❌ *DESLIGADO*.', '✦ Desativado, capitão! {recurso} ❌.', '✦ {recurso} não funciona mais aqui. ❌', '✦ Página de {recurso} fechada. ❌', '✦ {recurso}: ❌ *EM REPOUSO*.', '✦ Magia pausada: {recurso} ❌.', '✦ {recurso} voltou a dormir. ❌', '✦ Grimório fechado para {recurso}. ❌']
  },
  marqueAlguem: {
    titulos: ['ALVO NECESSÁRIO', 'MIRE EM ALGUÉM', 'QUEM É O ALVO?', 'FALTOU O ALVO', 'MARQUE ALGUÉM', 'SEM DESTINO', 'ESCOLHA UM MAGO', 'FEITIÇO SEM ALVO', 'APONTE A VARINHA', 'MIRA VAZIA', 'QUEM VAI SER?', 'PRECISO DE UM NOME', 'ALVO NÃO ENCONTRADO', 'MAGIA PERDIDA', 'NINGUÉM MARCADO', 'ESCOLHA UMA VÍTIMA', 'SELECIONE O ALVO', 'MAGIA DIRECIONADA', 'CADÊ A PESSOA?', 'MIRA, MAGO'],
    textos: ['Marque alguém para lançar esse feitiço! Ex.: {cmd} @fulano', 'Esse feitiço precisa de um alvo. Marque ou responda a mensagem de alguém.', 'Em quem eu lanço isso, {nome}? Marque a pessoa!', 'Faltou marcar alguém. Ex.: {cmd} @fulano', 'Aponta a varinha! Marque um mago para receber a magia.', 'Sem alvo, o feitiço se perde no ar. Marque alguém!', 'Quem vai ser? Marque a pessoa ou responda a mensagem dela.', 'Preciso de um alvo: {cmd} @fulano', 'Mira vazia! Marque alguém, {nome}.', 'Escolha um mago para esse feitiço (marque ou responda).', 'Cadê a pessoa? Marque ela no comando!', 'Esse poder precisa de destino: marque alguém.', 'Ninguém foi marcado... em quem eu jogo isso? 😅', 'Responda a mensagem de alguém ou marque com @.', 'Feitiço direcionado! Diga o alvo: {cmd} @fulano', 'A magia está pronta, só falta o alvo!', 'Marque o escolhido e eu faço o resto. ⚔️', 'Sem alvo não rola, {nome}. Marque alguém!', 'Use assim: {cmd} @fulano (ou responda a mensagem).', 'Escolha a vítima... digo, o alvo! 😏 Marque alguém.']
  },
  bnDesligado: {
    titulos: ['BRINCADEIRAS SELADAS', 'DIVERSÃO TRANCADA', 'MODO SÉRIO ATIVO', 'TREVO DORMINDO', 'ARENA FECHADA', 'SALÃO DE JOGOS FECHADO', 'FESTA CANCELADA', 'MAGIA DIVERTIDA SELADA', 'SEM BRINCADEIRAS', 'GRIMÓRIO SÉRIO', 'PORTÃO DOS JOGOS', 'DIVERSÃO EM PAUSA', 'MODO BN DESLIGADO', 'BRINQUEDOS GUARDADOS', 'PARQUE FECHADO', 'RISADAS SELADAS', 'HORA DO SILÊNCIO', 'JOGOS BLOQUEADOS', 'SALA DE TREINO FECHADA', 'DIVERSÃO PROIBIDA'],
    textos: ['As brincadeiras estão seladas neste grupo. Um capitão libera com *{prefixo}modobn on*', 'O salão de jogos está fechado! Peça a um adm: *{prefixo}modobn on*', 'Modo sério ativado aqui 😐. Adm libera com *{prefixo}modobn on*', 'Brincadeiras desligadas. Chama um adm pra usar *{prefixo}modobn on*!', 'A diversão está em pausa. Libera com *{prefixo}modobn on* (adm).', 'Sem brincadeiras por enquanto... adm, manda *{prefixo}modobn on*!', 'Os brinquedos foram guardados. *{prefixo}modobn on* traz de volta.', 'Arena fechada! Um adm abre com *{prefixo}modobn on*.', 'Esse grupo está sem brincadeiras. Adm: *{prefixo}modobn on*', 'O trevo da diversão está dormindo. Acorda com *{prefixo}modobn on*!', 'Festa cancelada... a não ser que um adm use *{prefixo}modobn on* 🎉', 'Risadas seladas! Libera com *{prefixo}modobn on*.', 'Hora do silêncio aqui. Adm, *{prefixo}modobn on* pra liberar!', 'Brincadeiras bloqueadas. Peça pro capitão: *{prefixo}modobn on*', 'O parque está fechado hoje. *{prefixo}modobn on* abre!', 'Diversão proibida (por enquanto). Adm usa *{prefixo}modobn on*.', 'Esse feitiço é de brincadeira, mas elas estão desligadas. *{prefixo}modobn on*', 'Grimório sério demais aqui! Adm: *{prefixo}modobn on*', 'Os jogos estão trancados. A chave é *{prefixo}modobn on* (adm).', 'Sem bagunça por agora! Um adm libera com *{prefixo}modobn on*.']
  }
};

/* ---------- barra de progresso ---------- */
export const BARRAS = [
  (p) => { const n = Math.round(p / 10); return `${'✦'.repeat(n)}${'✧'.repeat(10 - n)} ${p}%`; },
  (p) => { const n = Math.round(p / 10); return `☘️${'━'.repeat(n)}${'┈'.repeat(10 - n)}☘️ ${p}%`; },
  (p) => { const n = Math.round(p / 10); return `〘${'▰'.repeat(n)}${'▱'.repeat(10 - n)}〙 ${p}%`; },
  (p) => { const n = Math.round(p / 10); return `⟦${'◆'.repeat(n)}${'◇'.repeat(10 - n)}⟧ ${p}%`; },
  (p) => { const n = Math.round(p / 10); return `⚔️${'█'.repeat(n)}${'░'.repeat(10 - n)} ${p}%`; },
  (p) => { const n = Math.round(p / 10); return `💧${'●'.repeat(n)}${'○'.repeat(10 - n)} ${p}%`; }
];
export const ETAPAS = {
  trabalhando: ['Conjurando o feitiço...', 'Reunindo mana...', 'Traçando o círculo mágico...', 'Folheando o grimório...', 'Afiando a espada...', 'Misturando as poções...', 'Canalizando a magia...', 'Lendo as runas...', 'Abrindo o portal...', 'Concentrando energia...', 'Chamando o esquadrão...', 'Escrevendo a página...', 'Aquecendo o grimório...', 'Desenhando o selo...', 'Juntando os ingredientes...', 'Treinando o golpe...', 'Polindo o resultado...', 'Ajustando os detalhes...', 'Carregando a mana...', 'Quase lá, mago...'],
  enviando: ['Enviando pelo portal...', 'Entregando o feitiço...', 'O mensageiro está a caminho...', 'Voando até você...', 'Atravessando o reino...', 'Lançando na sua direção...', 'Descendo do céu mágico...', 'Chegando em instantes...', 'A coruja já saiu...', 'Embalando com carinho...', 'Último passo do ritual...', 'Selando o envelope mágico...', 'Teleportando...', 'Abrindo o portal de entrega...', 'A magia está viajando...', 'Finalizando a entrega...', 'Entregando com estilo...', 'Correndo até aí...', 'Mandando pelo vento...', 'Já já chega...'],
  pronto: ['Feitiço concluído!', 'Magia entregue!', 'Missão cumprida!', 'Ritual completo!', 'Pronto, mago!', 'Entregue com sucesso!', 'O trevo brilhou!', 'Página escrita!', 'Tudo certo!', 'Invocação feita!', 'Rank S!', 'Perfeito!', 'Chegou!', 'Encanto finalizado!', 'Concluído!', 'Feito com estilo!', 'Prontinho!', 'Vitória!', 'Selo aplicado!', 'Ufa, terminei!']
};
export function barra(p, etapa = 'trabalhando', titulo) {
  const b = sortear('barraEstilo', BARRAS);
  const tit = negrito(titulo || (p >= 100 ? 'FEITIÇO CONCLUÍDO' : 'CONJURANDO'));
  return `╔═══ ☘️ ${tit} ☘️ ═══╗\n║ 🔮 ${sortear('etapa_' + etapa, ETAPAS[etapa] || ETAPAS.trabalhando)}\n║ ${b(Math.round(p))}\n╚═════════════════════╝`;
}

/* ---------- montar uma resposta completa ---------- */
export function msg(tipo, v = {}, { comFrase = Math.random() < 0.5 } = {}) {
  const def = T[tipo];
  if (!def) return '';
  const m = sortear('moldura', MOLDURAS);
  const titulo = negrito(sortear(tipo + '_t', def.titulos));
  const corpo = preencher(sortear(tipo + '_x', def.textos), v).split('\n').map(l => m.mid + l).join('\n');
  return `${m.top(titulo)}\n${corpo}\n${m.bot}${comFrase ? `\n${frase()}` : ''}`;
}

export const RODAPES = ['☘️ 𝐆𝐫𝐢𝐦𝐨́𝐫𝐢𝐨 𝐝𝐞 𝐀𝐬𝐭𝐚 𝐌𝐃 ☘️', '⚔️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐄𝐬𝐪𝐮𝐚𝐝𝐫𝐚̃𝐨 𝐓𝐨𝐮𝐫𝐨𝐬 𝐍𝐞𝐠𝐫𝐨𝐬', '📖 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐆𝐫𝐢𝐦𝐨́𝐫𝐢𝐨 𝐝𝐞 𝟓 𝐟𝐨𝐥𝐡𝐚𝐬', '☘️ 𝐀𝐒𝐓𝐀 𝐌𝐃 ☘️ 𝐒𝐮𝐩𝐞𝐫𝐞 𝐬𝐞𝐮𝐬 𝐥𝐢𝐦𝐢𝐭𝐞𝐬', '✦ 𝐀𝐬𝐭𝐚 𝐌𝐃 ✦ 𝐍𝐮𝐧𝐜𝐚 𝐝𝐞𝐬𝐢𝐬𝐭𝐚', '🗡️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐀𝐧𝐭𝐢-𝐦𝐚𝐠𝐢𝐚 𝐚𝐭𝐢𝐯𝐚', '☘️ 𝐎 𝐫𝐞𝐢𝐧𝐨 𝐝𝐞 𝐀𝐬𝐭𝐚 𝐌𝐃', '📜 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐅𝐞𝐢𝐭𝐢𝐜̧𝐨𝐬 𝐬𝐞𝐦 𝐥𝐢𝐦𝐢𝐭𝐞', '⚔️ 𝐌𝐚𝐠𝐢𝐚 𝐝𝐞 𝐀𝐬𝐭𝐚 𝐌𝐃', '☘️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐑𝐞𝐢 𝐌𝐚𝐠𝐨 𝐞𝐦 𝐭𝐫𝐞𝐢𝐧𝐨', '🌙 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐌𝐚𝐠𝐢𝐚 𝐝𝐚 𝐧𝐨𝐢𝐭𝐞', '✧ 𝐀𝐬𝐭𝐚 𝐌𝐃 ✧ 𝐄𝐬𝐜𝐫𝐞𝐯𝐚 𝐬𝐮𝐚 𝐥𝐞𝐧𝐝𝐚', '☘️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐌𝐚𝐧𝐚 𝐜𝐡𝐞𝐢𝐚', '🛡️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐏𝐫𝐨𝐭𝐞𝐠𝐞𝐧𝐝𝐨 𝐨 𝐫𝐞𝐢𝐧𝐨', '📖 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐏𝐚́𝐠𝐢𝐧𝐚 𝐧𝐨𝐯𝐚', '⚔️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐑𝐚𝐧𝐤 𝐒', '☘️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐓𝐫𝐞𝐯𝐨 𝐝𝐚 𝐬𝐨𝐫𝐭𝐞', '✦ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐒𝐞𝐦𝐩𝐫𝐞 𝐞𝐦 𝐟𝐫𝐞𝐧𝐭𝐞', '🗡️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐄𝐬𝐩𝐚𝐝𝐚 𝐞 𝐠𝐫𝐢𝐦𝐨́𝐫𝐢𝐨', '☘️ 𝐀𝐬𝐭𝐚 𝐌𝐃 · 𝐎 𝐦𝐚𝐠𝐨 𝐪𝐮𝐞 𝐧𝐚̃𝐨 𝐝𝐞𝐬𝐢𝐬𝐭𝐞'];
export const rodape = () => sortear('rodape', RODAPES);

/* =====================================================================
 *  MAIS CATEGORIAS (20+ cada)
 * ===================================================================== */
Object.assign(T, {
  rpgDesligado: {
    titulos: ['AVENTURA SELADA', 'REINO ADORMECIDO', 'RPG DESLIGADO', 'MASMORRA FECHADA', 'GUILDA FECHADA', 'MUNDO RPG PAUSADO', 'PORTÃO DA AVENTURA', 'MAPA ENROLADO', 'TAVERNA FECHADA', 'MISSÕES SUSPENSAS', 'ARENA TRANCADA', 'HERÓIS DESCANSANDO', 'CAMPANHA PAUSADA', 'FORJA APAGADA', 'DRAGÃO DORMINDO', 'BAÚ TRANCADO', 'REINO EM PAZ', 'SEM AVENTURA', 'PERGAMINHO FECHADO', 'JORNADA PAUSADA'],
    textos: ['O mundo RPG está selado aqui. Um adm libera com *{prefixo}modorpg*', 'A taverna está fechada! Adm, use *{prefixo}modorpg* para abrir.', 'Sem aventuras por enquanto: *{prefixo}modorpg* desperta o reino.', 'A masmorra está trancada. Peça a um adm: *{prefixo}modorpg*', 'Os heróis estão descansando. Acorde todos com *{prefixo}modorpg*!', 'Modo RPG desligado neste grupo. Adm: *{prefixo}modorpg*', 'O mapa da aventura está enrolado. *{prefixo}modorpg* abre de novo.', 'A guilda fechou as portas. Libera com *{prefixo}modorpg* (adm).', 'O dragão está dormindo... um adm acorda com *{prefixo}modorpg* 🐉', 'Missões suspensas! Ative com *{prefixo}modorpg*.', 'A forja apagou. Acenda com *{prefixo}modorpg*!', 'Esse feitiço é do mundo RPG, que está desligado. *{prefixo}modorpg*', 'A campanha está pausada. Capitão, manda *{prefixo}modorpg*!', 'O baú do RPG está trancado. A chave: *{prefixo}modorpg*', 'Reino em paz demais... ative o RPG com *{prefixo}modorpg* ⚔️', 'Aventura? Só com *{prefixo}modorpg* ligado, mago!', 'A jornada ainda não começou aqui. Adm: *{prefixo}modorpg*', 'Pergaminho do RPG fechado. Abra com *{prefixo}modorpg*.', 'Sem RPG neste grupo (ainda). *{prefixo}modorpg* resolve!', 'Os portões da aventura estão fechados. *{prefixo}modorpg* abre!']
  },
  semSaldo: {
    titulos: ['BOLSA VAZIA', 'SEM MOEDAS', 'TESOURO INSUFICIENTE', 'COFRE SECO', 'OURO EM FALTA', 'BAÚ VAZIO', 'FALTOU GRANA', 'DÍVIDA MÁGICA', 'CARTEIRA LEVE', 'SEM FUNDOS', 'MOEDAS EM FALTA', 'TESOURO ZERADO', 'BANCO DO REINO NEGOU', 'BOLSO FURADO', 'ECONOMIA APERTADA', 'POBREZA MÁGICA', 'SALDO BAIXO', 'FALTA DE OURO', 'MERCADOR RECUSOU', 'CRÉDITO NEGADO'],
    textos: ['Você não tem moedas suficientes para isso, mago.', 'Sua bolsa está leve demais! Junte mais moedas.', 'O mercador olhou sua carteira e recusou. 😅', 'Faltou ouro! Trabalhe um pouco e volte.', 'Saldo insuficiente. Que tal um {prefixo}trabalhar?', 'O baú está vazio... precisa de mais moedas.', 'O banco do reino negou: saldo baixo.', 'Moedas em falta! Junte mais e tente de novo.', 'Seu tesouro não cobre esse valor.', 'Bolso furado detectado! 💸 Faltam moedas.', 'Sem fundos para essa compra, mago.', 'A economia está apertada... junte mais moedas!', 'Seu cofre está seco. Volte com mais ouro.', 'Nem com desconto dá! Faltam moedas.', 'Primeiro enche a bolsa, depois gasta! 💰', 'Valor alto demais para o seu saldo.', 'Até o Asta treinou antes de ter dinheiro. Bora juntar!', 'Saldo zerado (ou quase). Tente um valor menor.', 'O ouro não está do seu lado hoje. 🪙', 'Faltou grana para esse feitiço.']
  },
  indisponivel: {
    titulos: ['MAGIA EM DESCANSO', 'SISTEMA DORMINDO', 'PORTAL EM REPARO', 'GRIMÓRIO EM MANUTENÇÃO', 'VOLTO JÁ', 'FORA DO AR', 'RECARREGANDO', 'PAUSA TÉCNICA', 'OFICINA FECHADA', 'MAGO CANSADO', 'ENERGIA BAIXA', 'SELO TEMPORÁRIO', 'EM CONSERTO', 'TORRE EM OBRAS', 'MANA EM FALTA', 'CAMINHO BLOQUEADO', 'AGUARDANDO REPARO', 'FEITIÇO EM PAUSA', 'INDISPONÍVEL', 'VOLTE MAIS TARDE'],
    textos: ['Essa magia está descansando agora. Tente mais tarde.', 'O sistema está fora do ar por enquanto.', 'Esse portal está em reparo. Volte daqui a pouco!', 'Grimório em manutenção nessa página.', 'Esse recurso tirou uma pausa. Tente mais tarde.', 'A torre dessa magia está em obras. Volte depois!', 'Mana em falta nesse sistema. Tente daqui a pouco.', 'Esse feitiço está em pausa técnica.', 'Volto já! Esse recurso está sendo ajustado.', 'Caminho bloqueado por enquanto. Tente mais tarde.', 'O mago responsável está descansando. Volte depois!', 'Esse sistema está recarregando. Aguenta um pouco.', 'Oficina fechada agora. Tente mais tarde.', 'Feitiço temporariamente selado. Já já volta!', 'Esse recurso está indisponível no momento.', 'Energia baixa nesse portal. Tente de novo depois.', 'A magia está em conserto. Paciência, mago!', 'Esse grimório está trancado por enquanto.', 'Aguardando reparo nessa magia. Volte mais tarde.', 'Fora do ar por um tempinho. Já volta! ☘️']
  },
  aviso: { titulos: ['ATENÇÃO, MAGO', 'AVISO DO GRIMÓRIO', 'ALGO ERRADO', 'CUIDADO', 'PARE AÍ', 'ALERTA MÁGICO', 'OPA!', 'NÃO FOI DESSA VEZ', 'OBSTÁCULO', 'RUNA VERMELHA', 'SINAL DE ALERTA', 'BARREIRA MÁGICA', 'ESPERA AÍ', 'AVISO DO ESQUADRÃO', 'TRAVA MÁGICA', 'CAMINHO FECHADO', 'MAGIA BLOQUEADA', 'ATENÇÃO', 'FREIO MÁGICO', 'O GRIMÓRIO AVISA'] },
  info: { titulos: ['NOTA DO GRIMÓRIO', 'INFORMAÇÃO', 'PERGAMINHO', 'SAIBA QUE', 'REGISTRO MÁGICO', 'ANOTAÇÃO', 'O TREVO INFORMA', 'MENSAGEM DO REINO', 'PÁGINA INFORMATIVA', 'FICA A DICA', 'NOTÍCIA DO ESQUADRÃO', 'RELATÓRIO', 'CONSULTA', 'DIÁRIO DO MAGO', 'ARQUIVO REAL', 'LEMBRETE', 'INFO DO GRIMÓRIO', 'RUNAS DIZEM', 'BOLETIM MÁGICO', 'DETALHES'] },
  ban: { titulos: ['EXILIADO DO REINO', 'EXPULSO DO ESQUADRÃO', 'PORTAL DE SAÍDA', 'BANIMENTO REAL', 'JULGAMENTO FEITO', 'ESPADA DA JUSTIÇA', 'FORA DO REINO', 'SENTENÇA CUMPRIDA', 'ANTI-MAGIA APLICADA', 'CAPITÃO DECIDIU', 'ADEUS, MAGO', 'RUA!', 'PORTÃO FECHADO', 'MARCA DO EXÍLIO', 'ORDEM DE EXPULSÃO', 'GUARDA REAL AGIU', 'GOLPE FINAL', 'LIMPEZA NO REINO', 'EXPULSÃO MÁGICA', 'TCHAU TCHAU'] },
  adv: { titulos: ['MARCA DE AVISO', 'ADVERTÊNCIA', 'CARTÃO AMARELO', 'ALERTA DO CAPITÃO', 'SELO DE ADVERTÊNCIA', 'ÚLTIMO AVISO?', 'RUNA DE ALERTA', 'CUIDADO, MAGO', 'REGISTRO NO GRIMÓRIO', 'PENALIDADE', 'AVISO OFICIAL', 'PUXÃO DE ORELHA', 'MARCA NEGRA', 'FICHA SUJA', 'ORDEM DO ESQUADRÃO', 'SENTENÇA LEVE', 'OLHA O COMPORTAMENTO', 'CAPITÃO DE OLHO', 'ANOTADO!', 'CONTA REGRESSIVA'] },
  mute: { titulos: ['FEITIÇO DO SILÊNCIO', 'BOCA SELADA', 'MAGIA MUDA', 'SILÊNCIO NO REINO', 'VOZ CONGELADA', 'SELO DO SILÊNCIO', 'SHHH!', 'PALAVRAS PRESAS', 'MODO MUDO', 'MORDAÇA MÁGICA', 'GRIMÓRIO FECHADO', 'QUIETINHO AÍ', 'SOM CORTADO', 'TEMPO DE SILÊNCIO', 'ENCANTO DO SONO', 'LÍNGUA AMARRADA', 'SILENCIADO', 'VOZ DEVOLVIDA', 'FALA LIBERADA', 'SELO REMOVIDO'] },
  cargo: { titulos: ['NOVA PATENTE', 'CERIMÔNIA REAL', 'BRASÃO ENTREGUE', 'PROMOÇÃO NO ESQUADRÃO', 'CAPITÃO NOMEADO', 'PATENTE RETIRADA', 'MUDANÇA DE POSTO', 'DECRETO DO CAPITÃO', 'HIERARQUIA ATUALIZADA', 'ORDEM CUMPRIDA', 'NOVO LÍDER', 'BRASÃO RECOLHIDO', 'RANK ALTERADO', 'POSTO DEFINIDO', 'HONRA CONCEDIDA', 'CARGO ATUALIZADO', 'CORONAÇÃO', 'VOLTOU A SOLDADO', 'GUILDA REORGANIZADA', 'PATENTE ATUALIZADA'] },
  ping: { titulos: ['ESTADO DA MANA', 'PULSO DO GRIMÓRIO', 'VELOCIDADE MÁGICA', 'STATUS DO REINO', 'ENERGIA DO MAGO', 'RADAR MÁGICO', 'BATIMENTO DO BOT', 'MEDIDOR DE MANA', 'VELOCIDADE DO VENTO', 'RELATÓRIO DO ESQUADRÃO', 'TERMÔMETRO MÁGICO', 'SINAL DO TREVO', 'FÔLEGO DO MAGO', 'CONEXÃO MÁGICA', 'RAIO-X DO BOT', 'CHECAGEM REAL', 'PONTARIA DA MANA', 'RITMO DA MAGIA', 'VITALIDADE', 'DIAGNÓSTICO MÁGICO'] },
  comoUsar: { titulos: ['PÁGINA DO GRIMÓRIO', 'COMO LANÇAR', 'MANUAL DO MAGO', 'LIÇÃO DE MAGIA', 'PERGAMINHO DE INSTRUÇÕES', 'AULA NA ACADEMIA', 'SEGREDO DO FEITIÇO', 'GUIA DO ESQUADRÃO', 'RECEITA MÁGICA', 'CAPÍTULO DO GRIMÓRIO', 'ENSINAMENTO', 'MODO DE USO', 'ESTUDO DE RUNAS', 'TREINO GUIADO', 'APRENDA O FEITIÇO', 'LIVRO DE MAGIAS', 'DICA DO CAPITÃO', 'MAPA DO FEITIÇO', 'INSTRUÇÕES REAIS', 'ESCOLA DE MAGIA'] }
});
for (const k of ['aviso', 'info', 'ban', 'adv', 'mute', 'cargo', 'ping', 'comoUsar']) T[k].textos = T[k].textos || [];

/** Põe uma mensagem já pronta dentro de uma moldura com título sorteado. */
export function enquadrar(tipo, texto, { comFrase = Math.random() < 0.35 } = {}) {
  const def = T[tipo] || T.info;
  const m = sortear('moldura', MOLDURAS);
  const titulo = negrito(sortear(tipo + '_t', def.titulos));
  const corpo = String(texto).trim().split('\n').map(l => (l.trim() ? m.mid + l : m.mid.replace(/[✦⟢]\s*$/, '').trimEnd())).join('\n');
  return `${m.top(titulo)}\n${corpo}\n${m.bot}${comFrase ? `\n${frase()}` : ''}`;
}

/* =====================================================================
 *  TEMA NAS MENSAGENS: reconhece a resposta e troca pela versão Grimório
 * ===================================================================== */
const ehTemaAtivo = () => (global.__astaTema || 'grimorio') !== 'classico';
const tirarIcone = (t) => t.replace(/^\s*(✅|❌|⚠️|🚫|⛔|ℹ️|❗|💡|🔒)\s*/u, '').replace(/\s*💔\s*$/u, '').trim();
const REGRAS = [
  { re: /^(❌\s*)?(🐝\s*)?(ops!?\s*)?(ocorreu|deu) (um )?erro( interno| inesperado| ao processar sua solicitação)?[\s.!💔🥺]*(tente novamente[^\n]*)?[\s.!💔🥺]*$/i, tipo: 'erro', max: 160 },
  { re: /(apenas|exclusivo|somente|só|restrito)\s+(para\s+|ao\s+|a\s+)?(o\s+)?(meu\s+)?(dono|criador)|apenas o dono do bot|^🚫 só o dono/i, tipo: 'soDono', max: 120 },
  { re: /^(❌\s*)?(eu\s+)?preciso ser (adm|admin|administrador)|^(❌\s*)?o bot precisa ser (adm|admin)/i, tipo: 'botAdm', max: 90 },
  { re: /(você|vc) precisa ser (um )?(adm|admin|administrador)|apenas administradores|restrito a administradores|só admins|exclusivo para administradores|apenas para administradores|somente administradores podem usar/i, tipo: 'soAdm', max: 140 },
  { re: /^(❌\s*|⚠️\s*|🚫\s*)?(isso |este comando |esse comando )?(s[oó]|apenas|somente) (pode ser usado |funciona )?(em|num|nos|dentro de um) grupos?|^(❌\s*)?use num grupo/i, tipo: 'soGrupo', max: 120 },
  { re: /modo brincadeira (não|nao) (está|esta) ativo|modo brincadeira está desligado/i, tipo: 'bnDesligado', max: 140 },
  { re: /modo rpg desativado|apenas em grupos com modo rpg/i, tipo: 'rpgDesligado', max: 160 },
  { re: /^(❌\s*)?(marque|mencione) (alguém|um usuário|uma pessoa|a pessoa)[\s.!🙄]*$/i, tipo: 'marqueAlguem', max: 60 },
  { re: /saldo insuficiente|não tem moedas suficientes|dinheiro insuficiente/i, tipo: 'semSaldo', max: 90 },
  { re: /^(aguarde|um momento|só um instante)[^\n]{0,25}$|^⏳ aguarde[.…\s]*$/i, tipo: 'aguarde', max: 50 }
];
const ENQUADRAR = [
  { re: /\b(banid[oa]|expuls[oa])\b|removid[oa]s? do grupo/i, tipo: 'ban' },
  { re: /\badvert[eê]ncia/i, tipo: 'adv' },
  { re: /\b(mutad[oa]|silenciad[oa]|desmutad[oa])\b/i, tipo: 'mute' },
  { re: /\b(promovid[oa]|rebaixad[oa])\b/i, tipo: 'cargo' },
  { re: /temporariamente indisponível/i, tipo: 'indisponivel' }
];
export function temaTexto(texto) {
  if (!ehTemaAtivo() || typeof texto !== 'string') return texto;
  const t = texto.trim();
  if (!t || t.length > 600 || /☘️|╔═|┏━|╭─|⚔️ ═══/.test(t) || t.startsWith('```')) return texto;
  const prefixo = global.__astaPrefixoAtual || '.';
  for (const r of REGRAS) if (t.length <= r.max && r.re.test(t)) return msg(r.tipo, { nome: 'mago', prefixo });
  const linhas = t.split('\n');
  if (linhas.length > 14) return texto;
  const cab = /^\s*(✅|❌|⚠️|🚫|⛔|ℹ️)/u.exec(t)?.[1];
  for (const r of ENQUADRAR) if (cab && r.re.test(t)) return enquadrar(r.tipo, tirarIcone(t));
  if (cab === '✅') return enquadrar('sucesso', tirarIcone(t));
  if (cab === '❌' || cab === '⚠️' || cab === '🚫' || cab === '⛔') return enquadrar('aviso', tirarIcone(t));
  if (cab === 'ℹ️') return enquadrar('info', tirarIcone(t));
  return texto;
}
export const temaAtivo = ehTemaAtivo;

/* barra de progresso de uma sessão (mesmo estilo do começo ao fim) */
export function sessaoBarra() {
  const estilo = BARRAS[Math.floor(Math.random() * BARRAS.length)];
  const fraseT = sortear('etapa_trabalhando', ETAPAS.trabalhando);
  const fraseE = sortear('etapa_enviando', ETAPAS.enviando);
  const tituloT = negrito(sortear('barra_t', T.aguarde.titulos));
  return {
    render(p, etapa, fase = 'trabalhando') {
      const pr = Math.round(p);
      if (fase === 'pronto') return `╔═══ ☘️ ${negrito(sortear('sucesso_t', T.sucesso.titulos))} ☘️ ═══╗\n║ ✨ ${etapa}\n║ ${estilo(100)}\n╚═══════════════════════╝`;
      return `╔═══ ☘️ ${tituloT} ☘️ ═══╗\n║ ${etapa}\n║ 🔮 ${fase === 'enviando' ? fraseE : fraseT}\n║ ${estilo(pr)}\n╚═══════════════════════╝`;
    }
  };
}

/* =====================================================================
 *  ESTILO UNIVERSAL — qualquer mensagem de qualquer comando
 *  Reorganiza o texto (tira as bordas antigas, acha o título, mantém as informações)
 *  e monta de novo no estilo Grimório, com título, abertura, marcadores e moldura sorteados
 *  conforme o ASSUNTO do comando.
 * ===================================================================== */
MOLDURAS.push(
  { top: (t) => `◤━━━━━━ ☘️ ${t} ☘️ ━━━━━━◥`, mid: '┃ ', bot: '◣━━━━━━━━━ ⚔️ ━━━━━━━━━◢' },
  { top: (t) => `⟬ 📖 ⟭ ═══ ${t} ═══ ⟬ 📖 ⟭`, mid: '│ ⟡ ', bot: '╰═══════════ ☘️ ═══════════╯' },
  { top: (t) => `⋆｡˚ ☘️ ${t} ☘️ ˚｡⋆\n╭─────────────────────╮`, mid: '│ ', bot: '╰──────── ✧ ☘️ ✧ ────────╯' },
  { top: (t) => `╭━━━━ ⚔️ ${t} ⚔️ ━━━━╮`, mid: '┃ ', bot: '╰━━━━━━━━ ☘️ ━━━━━━━━╯' }
);
const MARCADORES = ['✦', '⟢', '➳', '◈', '❖', '✧', '⊹', '➤', '⚝', '♢'];

const A = (titulos, aberturas) => ({ titulos, aberturas });
export const ASSUNTOS = {
  musica: A(['INVOCAÇÃO MUSICAL', 'MELODIA ENCONTRADA', 'CANÇÃO DO GRIMÓRIO', 'SOM DO REINO', 'BALADA MÁGICA', 'HINO INVOCADO', 'TRILHA DO MAGO', 'FEITIÇO SONORO', 'ÁUDIO CONJURADO', 'MÚSICA NA MANA', 'ORQUESTRA MÁGICA', 'NOTAS ENCANTADAS', 'RITMO DO TREVO', 'SINFONIA DO REINO', 'CANTO DOS MAGOS', 'VIBRAÇÃO MÁGICA', 'ECO DO GRIMÓRIO', 'PLAYLIST DO REINO', 'ACORDE MÁGICO', 'SOM INVOCADO'],
    ['🎶 O grimório encontrou a sua música:', '🎧 Sintonizei a melodia certa:', '🎼 Sua canção foi invocada:', '🎵 Olha o que a mana achou:', '🎶 Música localizada no reino:', '🎤 Prepare os ouvidos, mago:', '🎧 O trevo dançou com essa:', '🎼 Encontrei nas páginas sonoras:', '🎵 Aqui está o seu som:', '🎶 Invocação musical concluída:', '🎧 Essa é das boas:', '🎼 Melodia pronta para tocar:', '🎵 Busquei longe, mas achei:', '🎶 Seu pedido chegou ao palco:', '🎧 O reino inteiro vai ouvir:', '🎼 Detalhes da canção:', '🎵 Seu feitiço sonoro:', '🎶 Que comece o show:', '🎧 Achei a faixa:', '🎼 A música escolhida foi:']),
  video: A(['INVOCAÇÃO DE VÍDEO', 'VISÃO DO GRIMÓRIO', 'CENA ENCONTRADA', 'ESPELHO MÁGICO', 'FILME DO REINO', 'IMAGENS CONJURADAS', 'BOLA DE CRISTAL', 'REGISTRO VISUAL', 'CLIPE INVOCADO', 'PERGAMINHO ANIMADO', 'TELA MÁGICA', 'VÍDEO NA MANA', 'PROJEÇÃO MÁGICA', 'CENA DO MAGO', 'MEMÓRIA VISUAL', 'JANELA DO REINO', 'VISÃO ENCANTADA', 'GRAVAÇÃO MÁGICA', 'PORTAL DE VÍDEO', 'DOWNLOAD CONJURADO'],
    ['🎬 O espelho mágico mostrou:', '📹 Encontrei o vídeo:', '🎞️ A bola de cristal revelou:', '🎬 Sua cena foi invocada:', '📺 Olha o que achei no reino:', '🎥 Projeção pronta:', '🎬 Vídeo localizado, mago:', '📹 Detalhes da gravação:', '🎞️ O grimório gravou isso:', '🎬 Preparando a sessão de cinema:', '📺 Aqui está:', '🎥 Visão encontrada:', '🎬 Puxei pelo portal:', '📹 Conjurado com sucesso:', '🎞️ Registro encontrado:', '🎬 Pipoca na mão, mago:', '📺 A tela mágica acendeu:', '🎥 Olha só:', '🎬 Achei nas páginas do reino:', '📹 Seu vídeo:']),
  figurinha: A(['ARTE MÁGICA', 'FIGURINHA CONJURADA', 'SELO ARTÍSTICO', 'ATELIÊ DO MAGO', 'PINCEL ENCANTADO', 'ESTAMPA DO REINO', 'CRIAÇÃO MÁGICA', 'TINTA DE MANA', 'OBRA DO GRIMÓRIO', 'ADESIVO ENCANTADO', 'MAGIA DA ARTE', 'PALETA MÁGICA', 'RETRATO MÁGICO', 'ESTÚDIO DO TREVO', 'FIGURA INVOCADA', 'DESENHO RÚNICO', 'ARTE DO REINO', 'GALERIA MÁGICA', 'MOLDE ENCANTADO', 'STICKER DO MAGO'],
    ['🎨 Direto do ateliê do mago:', '🖌️ O pincel encantado trabalhou:', '🎨 Sua arte mágica:', '🖼️ Saiu do forno do grimório:', '🎨 Criação concluída:', '🖌️ Tinta de mana aplicada:', '🎨 Olha que obra:', '🖼️ Do estúdio do trevo:', '🎨 Arte conjurada:', '🖌️ Pintado com magia:', '🎨 Estampa pronta:', '🖼️ Galeria atualizada:', '🎨 O artista do reino fez:', '🖌️ Detalhes da arte:', '🎨 Prontinha pra usar:', '🖼️ Moldada com carinho:', '🎨 Feitiço artístico:', '🖌️ Retoques mágicos feitos:', '🎨 Sua figurinha:', '🖼️ Do grimório pra você:']),
  busca: A(['ORÁCULO DO REINO', 'BUSCA MÁGICA', 'RESPOSTA DAS RUNAS', 'BIBLIOTECA DO GRIMÓRIO', 'VISÃO DO ORÁCULO', 'PERGAMINHO ENCONTRADO', 'SABER ANTIGO', 'CONSULTA MÁGICA', 'ARQUIVO REAL', 'OLHO QUE TUDO VÊ', 'MAPA DO SABER', 'PESQUISA ENCANTADA', 'RELATÓRIO DAS RUNAS', 'CONHECIMENTO INVOCADO', 'TOMO REVELADO', 'SABEDORIA DO TREVO', 'LUPA MÁGICA', 'ESTANTE DO REINO', 'ENCICLOPÉDIA MÁGICA', 'RESPOSTA ENCONTRADA'],
    ['🔮 O oráculo respondeu:', '📚 Encontrei na biblioteca do grimório:', '🔍 A lupa mágica achou:', '📜 As runas revelam:', '🔮 Veja o que descobri:', '📚 Dos arquivos do reino:', '🔍 Resultado da busca:', '📜 Pergaminho encontrado:', '🔮 A visão foi clara:', '📚 Conhecimento invocado:', '🔍 Vasculhei tudo e achei:', '📜 Anotado no grimório:', '🔮 O saber antigo diz:', '📚 Página encontrada:', '🔍 Busquei por você:', '📜 Relatório das runas:', '🔮 Aqui está a resposta:', '📚 Direto da estante mágica:', '🔍 Olha só o que tem:', '📜 Informações encontradas:']),
  jogo: A(['ARENA DO REINO', 'DESAFIO MÁGICO', 'JOGO DOS MAGOS', 'TORNEIO DO TREVO', 'DUELO DE MENTES', 'CAMPO DE TREINO', 'PARTIDA ENCANTADA', 'COLISEU MÁGICO', 'PROVA DO MAGO', 'GINCANA DO REINO', 'TABULEIRO RÚNICO', 'RODADA MÁGICA', 'COMPETIÇÃO DO GRIMÓRIO', 'JOGO DA SORTE', 'MISSÃO DIVERTIDA', 'BATALHA AMISTOSA', 'SALÃO DE JOGOS', 'DESAFIO DO TREVO', 'JOGADA MÁGICA', 'PLACAR DO REINO'],
    ['🎮 Que comecem os jogos:', '⚔️ A arena está aberta:', '🎲 Os dados mágicos rolaram:', '🏆 Hora do desafio:', '🎮 Partida em andamento:', '⚔️ Prepare-se, mago:', '🎲 Sorte ou habilidade?', '🏆 O placar diz:', '🎮 Jogada registrada:', '⚔️ Duelo de mentes:', '🎲 O tabuleiro mudou:', '🏆 Rodada mágica:', '🎮 Bora jogar:', '⚔️ Só os fortes vencem:', '🎲 O grimório sorteou:', '🏆 Competição no reino:', '🎮 Atenção, jogadores:', '⚔️ Desafio lançado:', '🎲 Vamos ver quem ganha:', '🏆 Status do jogo:']),
  economia: A(['TESOURO DO REINO', 'COFRE MÁGICO', 'BANCO DO GRIMÓRIO', 'BOLSA DE OURO', 'MERCADO DO REINO', 'MOEDAS ENCANTADAS', 'FORTUNA DO MAGO', 'TESOURARIA REAL', 'BAÚ DE OURO', 'COMÉRCIO MÁGICO', 'CAIXA DO ESQUADRÃO', 'RIQUEZA DO TREVO', 'CÂMBIO MÁGICO', 'EXTRATO REAL', 'ECONOMIA DO REINO', 'OURO CONJURADO', 'CONTA DO MAGO', 'LOJA DO REINO', 'NEGÓCIO MÁGICO', 'PATRIMÔNIO'],
    ['💰 Extrato do cofre mágico:', '🪙 As moedas tilintaram:', '💎 Sua fortuna no reino:', '💰 O banco do grimório informa:', '🪙 Negócio fechado:', '💎 Tesouro atualizado:', '💰 Movimentação registrada:', '🪙 O mercador anotou:', '💎 Ouro na conta:', '💰 Seu patrimônio:', '🪙 Transação mágica:', '💎 A tesouraria real diz:', '💰 Bolsa conferida:', '🪙 Contas do mago:', '💎 Riqueza do trevo:', '💰 Câmbio feito:', '🪙 Saldo mágico:', '💎 Baú aberto:', '💰 Economia do reino:', '🪙 Olha o ouro:']),
  rpg: A(['CRÔNICAS DO REINO', 'AVENTURA MÁGICA', 'DIÁRIO DO HERÓI', 'MISSÃO DO ESQUADRÃO', 'TAVERNA DO TREVO', 'FORJA ENCANTADA', 'MASMORRA', 'GUILDA DOS MAGOS', 'JORNADA ÉPICA', 'FICHA DO HERÓI', 'CAMPANHA RÚNICA', 'TERRA DOS MAGOS', 'BATALHA ÉPICA', 'LENDA EM CURSO', 'MAPA DA AVENTURA', 'TESOURO DA MASMORRA', 'ACAMPAMENTO', 'QUEST DO REINO', 'SAGA DO GRIMÓRIO', 'HEROÍSMO'],
    ['⚔️ As crônicas registram:', '🗺️ A aventura continua:', '🏰 Notícias da guilda:', '⚔️ Diário do herói:', '🗡️ Da forja encantada:', '🐉 Na masmorra:', '🏰 A taverna comenta:', '⚔️ Missão atualizada:', '🗺️ No mapa do reino:', '🛡️ Ficha do herói:', '⚔️ Mais uma página da saga:', '🗡️ Golpe registrado:', '🐉 O dragão observa:', '🏰 Relatório da campanha:', '⚔️ A lenda cresce:', '🗺️ Jornada em curso:', '🛡️ Status do aventureiro:', '⚔️ Resultado da batalha:', '🗡️ Equipamento conferido:', '🏰 O esquadrão informa:']),
  admin: A(['COMANDO DO CAPITÃO', 'ORDEM DO ESQUADRÃO', 'CONSELHO DO REINO', 'DECRETO DO GRUPO', 'SALA DE COMANDO', 'GUARDA REAL', 'LEI DO REINO', 'GESTÃO MÁGICA', 'PAINEL DO CAPITÃO', 'MURALHA DO GRUPO', 'ESTRATÉGIA REAL', 'TORRE DE VIGIA', 'BRASÃO DO GRUPO', 'ORDEM CUMPRIDA', 'CONFIGURAÇÃO RÚNICA', 'PROTEÇÃO DO REINO', 'REGISTRO DO CAPITÃO', 'CONTROLE MÁGICO', 'QUARTEL GENERAL', 'CÓDIGO DO ESQUADRÃO'],
    ['🛡️ Ordem do capitão:', '⚔️ O esquadrão foi avisado:', '🏰 Decreto do grupo:', '🛡️ A guarda real informa:', '📜 Registro da sala de comando:', '⚔️ Atualização no reino:', '🏰 Painel do capitão:', '🛡️ Proteção ajustada:', '📜 Lei aplicada:', '⚔️ Comando executado:', '🏰 Torre de vigia reporta:', '🛡️ Configuração rúnica:', '📜 O conselho decidiu:', '⚔️ Muralha reforçada:', '🏰 Gestão mágica:', '🛡️ Estado do grupo:', '📜 Anotado pelo capitão:', '⚔️ Estratégia definida:', '🏰 Notícia do quartel:', '🛡️ Atenção, esquadrão:']),
  registro: A(['SELO DO REINO', 'REGISTRO REAL', 'PACTO DO GRIMÓRIO', 'JURAMENTO MÁGICO', 'ALIANÇA FIRMADA', 'CERTIDÃO MÁGICA', 'ARQUIVO DO REINO', 'CONTRATO RÚNICO', 'BRASÃO CONCEDIDO', 'INSCRIÇÃO NA GUILDA', 'TRATADO DO TREVO', 'PERGAMINHO OFICIAL', 'CARTÓRIO MÁGICO', 'LIVRO DE REGISTROS', 'PROTOCOLO REAL', 'CARTA DO REINO', 'ACORDO ENCANTADO', 'SELAMENTO', 'MATRÍCULA MÁGICA', 'DOCUMENTO RÚNICO'],
    ['📜 Do livro de registros do reino:', '🖋️ O escrivão real anotou:', '📜 Pacto selado no grimório:', '🏰 O reino informa:', '🖋️ Assinado com tinta de mana:', '📜 Aliança registrada:', '🏰 Arquivo oficial:', '🖋️ Juramento aceito:', '📜 Certidão mágica:', '🏰 Protocolo real:', '🖋️ Inscrição na guilda:', '📜 Tratado do trevo:', '🏰 Atenção, capitães:', '🖋️ Documento oficial:', '📜 Novidade no cartório mágico:', '🏰 Selo do reino:', '🖋️ Carta oficial:', '📜 Registro atualizado:', '🏰 Comunicado real:', '🖋️ O grimório certifica:']),
  perfil: A(['FICHA DO MAGO', 'GRIMÓRIO PESSOAL', 'IDENTIDADE MÁGICA', 'PERFIL DO REINO', 'CARTÃO DO MAGO', 'RETRATO RÚNICO', 'STATUS DO MAGO', 'PASSAPORTE MÁGICO', 'DOSSIÊ ENCANTADO', 'REGISTRO PESSOAL', 'BRASÃO DO MAGO', 'HISTÓRIA DO MAGO', 'NÍVEL DE MANA', 'CREDENCIAL', 'LIVRO DA VIDA', 'MARCAS DO MAGO', 'CARTEIRA MÁGICA', 'CADASTRO DO REINO', 'ESPELHO DO MAGO', 'PERGAMINHO PESSOAL'],
    ['🧙 A ficha do mago:', '📖 Do grimório pessoal:', '🪪 Identidade mágica:', '🧙 Perfil consultado:', '📖 O espelho do mago mostra:', '🪪 Credenciais:', '🧙 Status atual:', '📖 Anotações sobre o mago:', '🪪 Registro pessoal:', '🧙 Brasão e conquistas:', '📖 Dossiê encantado:', '🪪 Cartão do reino:', '🧙 Nível de mana:', '📖 Página do mago:', '🪪 Cadastro:', '🧙 Retrato rúnico:', '📖 História até aqui:', '🪪 Passaporte mágico:', '🧙 Olha só quem é:', '📖 Detalhes do perfil:']),
  ranking: A(['PÓDIO DO REINO', 'HALL DA FAMA', 'RANKING MÁGICO', 'TABELA DOS MAGOS', 'TOP DO GRIMÓRIO', 'CLASSIFICAÇÃO REAL', 'LISTA DE HONRA', 'LEGENDAS DO REINO', 'MAIS PODEROSOS', 'PLACAR GERAL', 'TORNEIO DO TREVO', 'ESCADA DA FAMA', 'CAMPEÕES', 'HIERARQUIA MÁGICA', 'RANK DOS MAGOS', 'MURAL DA GLÓRIA', 'ELITE DO REINO', 'COROAS DO GRUPO', 'TOP DO ESQUADRÃO', 'LIGA DOS MAGOS'],
    ['🏆 O hall da fama do reino:', '👑 Os campeões são:', '🥇 Classificação atual:', '🏆 Pódio atualizado:', '👑 Lista de honra:', '🥇 Os mais poderosos:', '🏆 Ranking mágico:', '👑 A elite do grupo:', '🥇 Tabela dos magos:', '🏆 Mural da glória:', '👑 Quem manda aqui:', '🥇 Top do esquadrão:', '🏆 Placar geral:', '👑 Coroas distribuídas:', '🥇 Escada da fama:', '🏆 Os lendários:', '👑 Legendas do reino:', '🥇 Liga dos magos:', '🏆 Os destaques:', '👑 Confira o ranking:']),
  diversao: A(['MAGIA DIVERTIDA', 'TREVO DA ZOEIRA', 'BRINCADEIRA DO REINO', 'MEDIDOR MÁGICO', 'FEITIÇO ENGRAÇADO', 'RISADA DO GRIMÓRIO', 'PALCO DO REINO', 'ORÁCULO DA ZOEIRA', 'MAGIA DA FOFOCA', 'TERMÔMETRO MÁGICO', 'ENCANTO HILÁRIO', 'FESTA DOS MAGOS', 'PERGAMINHO CÔMICO', 'CIRCO DO REINO', 'BOLA DE CRISTAL', 'CHARADA MÁGICA', 'DIVERSÃO RÚNICA', 'BRINCADEIRA REAL', 'MAGIA DO RISO', 'LOUCURA DO TREVO'],
    ['😂 O grimório da zoeira revelou:', '🔮 A bola de cristal diz:', '🎭 No palco do reino:', '😂 Medição concluída:', '🔮 O oráculo da zoeira falou:', '🎭 Atenção, plateia:', '😂 Olha isso:', '🔮 As runas não mentem:', '🎭 Brincadeira da vez:', '😂 Segura essa:', '🔮 Previsão mágica:', '🎭 Espetáculo do grupo:', '😂 O termômetro mágico marcou:', '🔮 Resultado oficial (ou não):', '🎭 Diversão garantida:', '😂 Prepara pra rir:', '🔮 Visão revelada:', '🎭 O circo chegou:', '😂 A magia do riso diz:', '🔮 O trevo da zoeira decidiu:']),
  util: A(['FERRAMENTA MÁGICA', 'OFICINA DO MAGO', 'UTILIDADE ENCANTADA', 'CAIXA DE FERRAMENTAS', 'ENGENHOCA RÚNICA', 'CÁLCULO MÁGICO', 'LABORATÓRIO', 'ALQUIMIA', 'BANCADA DO REINO', 'INSTRUMENTO RÚNICO', 'CONVERSOR MÁGICO', 'MECANISMO ENCANTADO', 'APARATO DO GRIMÓRIO', 'TECNOMAGIA', 'ARTEFATO ÚTIL', 'RESULTADO DO ALQUIMISTA', 'OFICINA DO TREVO', 'INVENÇÃO MÁGICA', 'ENGENHARIA RÚNICA', 'SERVIÇO DO REINO'],
    ['🛠️ Direto da oficina do mago:', '⚗️ O alquimista calculou:', '🔧 Resultado da ferramenta:', '🛠️ Feito na bancada:', '⚗️ Do laboratório do reino:', '🔧 Engenhoca acionada:', '🛠️ Pronto pra uso:', '⚗️ Fórmula aplicada:', '🔧 Conversão mágica:', '🛠️ Resultado:', '⚗️ Experimento concluído:', '🔧 A máquina rúnica diz:', '🛠️ Caixa de ferramentas aberta:', '⚗️ Alquimia feita:', '🔧 Mecanismo ativado:', '🛠️ Aqui está:', '⚗️ Análise concluída:', '🔧 Artefato pronto:', '🛠️ Serviço do reino:', '⚗️ Dados processados:']),
  config: A(['RUNAS DE CONFIGURAÇÃO', 'PAINEL DE MAGIA', 'AJUSTE RÚNICO', 'CHAVE MÁGICA', 'ALAVANCA DO REINO', 'MODO DO GRIMÓRIO', 'INTERRUPTOR ENCANTADO', 'SELO DE AJUSTE', 'CONTROLE DA MANA', 'CONFIGURAÇÃO REAL', 'ENGRENAGEM MÁGICA', 'SINTONIA RÚNICA', 'PREFERÊNCIAS DO MAGO', 'MESA DE CONTROLE', 'CALIBRAGEM', 'CRISTAL DE AJUSTE', 'PAINEL DO TREVO', 'COMANDO RÚNICO', 'REGULAGEM MÁGICA', 'CONFIG DO REINO'],
    ['⚙️ Painel de magia:', '🔧 Ajuste rúnico:', '⚙️ Estado atual do feitiço:', '🔩 Alavanca do reino:', '⚙️ Configuração conferida:', '🔧 Calibrando a mana:', '⚙️ O interruptor encantado:', '🔩 Sintonia rúnica:', '⚙️ Controle da mana:', '🔧 Mesa de controle:', '⚙️ Ajuste registrado:', '🔩 Engrenagem mágica:', '⚙️ Preferências do grimório:', '🔧 Selo de ajuste:', '⚙️ Situação da magia:', '🔩 Regulagem feita:', '⚙️ Cristal de ajuste:', '🔧 Modo do grimório:', '⚙️ Escolha o caminho:', '🔩 Painel do trevo:']),
  geral: A(['PÁGINA DO GRIMÓRIO', 'MENSAGEM DO REINO', 'PERGAMINHO', 'NOTA MÁGICA', 'O TREVO INFORMA', 'ARQUIVO MÁGICO', 'DIÁRIO DO MAGO', 'RECADO RÚNICO', 'CARTA DO ESQUADRÃO', 'AVISO DO REINO', 'RELATO MÁGICO', 'ESCRITO ANTIGO', 'CRÔNICA DO DIA', 'BOLETIM DO GRIMÓRIO', 'PALAVRA DO MAGO', 'TINTA DE MANA', 'FOLHA ENCANTADA', 'REGISTRO MÁGICO', 'MENSAGEM RÚNICA', 'CAPÍTULO NOVO'],
    ['📖 O grimório diz:', '☘️ Uma mensagem do reino:', '📜 Está escrito:', '✨ O trevo informa:', '📖 Página aberta:', '☘️ Atenção, mago:', '📜 Anotação do grimório:', '✨ Recado mágico:', '📖 Leia com atenção:', '☘️ Do diário do mago:', '📜 Registro do dia:', '✨ Novidade no reino:', '📖 Folha encantada:', '☘️ A mana revela:', '📜 Escrito com magia:', '✨ Boletim do grimório:', '📖 Aqui vai:', '☘️ O esquadrão avisa:', '📜 Mensagem rúnica:', '✨ Capítulo novo:'])
};

const PISTAS = [
  ['registro', /registr|termos|aprovargp|recusargp|grupos?registrados|cadastr/],
  ['musica', /^(play|play2|spotify|soundcloud|ytmp3|baixaraudio|baixarmp3|letra|shazam|musica|tomp3|playaudio)|m[uú]sica|[aá]udio encontrado/],
  ['video', /^(playvid|ytmp4|tiktok|tt|instagram|ig|igstory|facebook|fb|twitter|x|kwai|pinterest|baixar|baixarvideo|mediafire|gdrive|threads|capcut|likee)|v[ií]deo encontrado|download/],
  ['figurinha', /^(s|sticker|sticker2|fig|figu|sc|squadrado|scorte|sfundo|sbg|sl|ssom|ttp|attp|brat|bratvid|take|rename|toimg|tovideo|togif|emojimix|qc|stexto|somfig|figsrecentes|figurinhas)$|figurinha|sticker/],
  ['ranking', /^rank|^top|ranking|p[oó]dio/],
  ['economia', /saldo|pix|deposit|sacar|trabalhar|loja|comprar|vender|banco|carteira|apost|daily|diario|minerar|pescar|cacar|leil[aã]o|boost|moedas|investir|roubar/],
  ['rpg', /rpg|cl[aã]|guilda|^pet|invent[aá]rio|masmorra|forj|equip|dungeon|aventura|miss[aã]o|heroi|her[oó]i/],
  ['jogo', /jogo|velha|forca|quiz|wordle|anagrama|^uno|minado|duelo|connect4|batalha|memoria|^stop|digitar|adivinha|corrida|tesouro|cacapalavras|^vod|roleta|^ppt|caraoucoroa|torneio|partida/],
  ['perfil', /perfil|^me$|nivel|level|^xp|ficha|^status|conquista/],
  ['busca', /pesquis|google|wiki|^img|imagem|^pin|lyrics|clima|tempo|signo|dicion|traduz|anime|filme|serie|^yts|playstore|apk|cep|noticia/],
  ['config', /^(anti|modo|auto|config|limite|similaridade|barraprogresso|bemvindo|registrogrupo|registropv|temabot|so)|ativad|desativad|ligad|desligad/],
  ['admin', /^(ban|kick|add|promover|rebaixar|mute|desmute|adv|rmadv|regras|fechar|abrir|marcar|hidetag|totag|grupo|gp|limpar|setdesc|setname|linkgp|revogar|mutados|advs|inativos|blacklist|lista)/],
  ['util', /calc|bhaskara|raiz|senha|cpf|extenso|converter|ssweb|qrcode|encurtar|tts|totext|ping|hora|data/],
  ['diversao', /chance|quando|sorte|^sn$|casal|shipo|cantada|piada|charada|frase|conselho|abraco|beijo|tapa|gay|burro|gostos|rank/]
];
function assuntoDe(cmd, titulo) {
  const c = String(cmd || '').toLowerCase(), t = String(titulo || '').toLowerCase();
  for (const [a, re] of PISTAS) if (re.test(c)) return a;
  for (const [a, re] of PISTAS) if (re.test(t)) return a;
  return 'geral';
}

const DECOR = /^[\s│┃┊║├└┌┐┘┤┬┴┼╠╚╔╗╝╣╦╩╬╭╮╯╰┣┗┏┓┛━─═⊰⊱❁◜◞◟◝•·➤➥▸►✦⟢⋆˚｡✧❖◈⌁▰▱]+$/u;
const LIMPA_INICIO = /^[\s│┃┊║├└┌╠╚╔╭╰┣┗┏─━═⊱➤➥▸►]+(?=\S)/u;
const LIMPA_FIM = /[\s│┃┊║┤╣╗╝╮╯┓┛━─═⊰]+$/u;
const EMOJI_INICIO = /^(\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9]️?⃣)/u;
const ehTabuleiro = (linhas) => linhas.filter(l => (l.match(/[🟩🟨🟥🟦🟧🟪⬜⬛🔴🟡⚪⚫❌⭕💣🚩]/gu) || []).length >= 4).length >= 2;
const ehProsa = (linhas) => {
  const cheias = linhas.filter(l => l.trim());
  if (!cheias.length) return true;
  if (cheias.length <= 2 && cheias.join(' ').length <= 350) return false;
  const estruturadas = cheias.filter(l => EMOJI_INICIO.test(l.trim()) || /\*[^*]+\*/.test(l) || /:\s/.test(l.slice(0, 40)));
  const media = cheias.reduce((a, l) => a + l.length, 0) / cheias.length;
  return estruturadas.length / cheias.length < 0.3 && media > 70;
};

/** estilo universal (não mexe em mensagens que já estão no tema, tabuleiros, código e textos corridos) */
export function estilizar(texto, { cmd } = {}) {
  if (!ehTemaAtivo() || typeof texto !== 'string') return texto;
  const bruto = texto.replace(/\r/g, '');
  const t = bruto.trim();
  if (t.length < 18 || t.length > 3500) return texto;
  if (/☘️ ━|═ ☘️ ═|☘️ ═══|⋆ ☘️ ⋆|〘|◤━|▛▀|╭━━━━ ⚔️|⟬ 📖/.test(t)) return texto;   // já está no tema
  if (t.includes('```') || /^>/.test(t)) return texto;
  let linhas = t.split('\n');
  if (linhas.length > 80 || ehTabuleiro(linhas) || ehProsa(linhas)) return texto;
  // tira bordas antigas
  linhas = linhas.map(l => l.replace(LIMPA_INICIO, '').replace(LIMPA_FIM, '')).map(l => (DECOR.test(l) ? '' : l));
  while (linhas.length && !linhas[0].trim()) linhas.shift();
  while (linhas.length && !linhas[linhas.length - 1].trim()) linhas.pop();
  linhas = linhas.filter((l, i, a) => l.trim() || (a[i - 1] || '').trim());
  if (!linhas.length) return texto;
  // título
  let tituloOrig = '', iconeOrig = '';
  const l0 = linhas[0].trim();
  const semEmoji = l0.replace(/(\p{Extended_Pictographic}️?|‍)/gu, '').replace(/[*_~]/g, '').replace(/[⊰⊱『』「」【】〘〙❰❱«»]/g, '').replace(/\s+/g, ' ').trim();
  const pareceTitulo = linhas.length > 1 && semEmoji.length >= 3 && semEmoji.length <= 45 && !/[.?!:]$/.test(semEmoji) && !/:\s*\S/.test(semEmoji) &&
    (/^\S*\s*\*[^*]+\*\s*\S*$/u.test(l0) || (semEmoji === semEmoji.toUpperCase() && /[A-ZÀ-Ý]{3}/.test(semEmoji)));
  if (pareceTitulo) {
    tituloOrig = semEmoji;
    iconeOrig = (l0.match(/\p{Extended_Pictographic}️?/u) || [''])[0];
    linhas.shift();
    while (linhas.length && !linhas[0].trim()) linhas.shift();
  }
  const assunto = assuntoDe(cmd, tituloOrig || l0);
  const P = ASSUNTOS[assunto] || ASSUNTOS.geral;
  const m = sortear('moldura', MOLDURAS);
  const mk = sortear('marcador', MARCADORES);
  const titulo = negrito(sortear('ass_t_' + assunto, P.titulos));
  const saida = [m.top(titulo)];
  const midVazio = m.mid.replace(/[✦⟢⟡]\s*$/, '').trimEnd();
  if (tituloOrig) saida.push(`${m.mid}${iconeOrig ? iconeOrig + ' ' : ''}*${tituloOrig.replace(/\*/g, '')}*`);
  if (Math.random() < 0.7) saida.push(`${m.mid}${sortear('ass_a_' + assunto, P.aberturas)}`);
  if (saida.length > 1) saida.push(midVazio);
  for (const l of linhas) {
    if (!l.trim()) { saida.push(midVazio); continue; }
    let lt = l.trim();
    const midTemMarca = /[✦⟢⟡]\s*$/.test(m.mid);
    if (/^[•\-◦▪·]\s+/.test(lt)) lt = lt.replace(/^[•\-◦▪·]\s+/, midTemMarca ? '' : `${mk} `);
    else if (!midTemMarca && !(EMOJI_INICIO.test(lt) || /^[@*_]/.test(lt) || /^\d+[.)º°]/.test(lt) || lt.startsWith(mk))) lt = `${mk} ${lt}`;
    saida.push(m.mid + lt);
  }
  saida.push(m.bot);
  if (Math.random() < 0.45) saida.push(frase());
  return saida.join('\n');
}

/** usado pelo envio: primeiro as respostas padrão (erro, permissão...), depois o estilo universal */
export function temaCompleto(texto, ctx = {}) {
  if (!ehTemaAtivo() || typeof texto !== 'string') return texto;
  const r = temaTexto(texto);
  if (r !== texto) return r;
  const cmd = ctx.cmd ?? global.__astaCtxBotoes?.getStore?.()?.command;
  return estilizar(texto, { cmd }).replace(/\s*💔\s*$/u, ' ☘️');
}
