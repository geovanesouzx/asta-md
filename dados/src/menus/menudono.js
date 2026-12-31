import { secoes as secoesExtras } from '../funcs/mega/index.js';
import { renderMenu } from './_render.js';

export default async function menuDono(prefix, botName = 'MeuBot', userName = 'Usuário', design = {}) {
  return renderMenu(prefix, botName, userName, design, [
    {
      t: '⚔️ SISTEMA', i: [
        'atualizar — baixa a versão nova do GitHub',
        'atualizar aviso on/off',
        'reiniciar',
        'status · logs',
        'avisos on/off — erros no seu privado',
        'manutencao on/off — só você usa o bot',
        'painelweb on/off — controle pelo navegador',
        'backup — backup COMPLETO (com a sessão) no seu privado',
        'bvpadrao — modelo padrão das boas-vindas p/ todos os grupos',
        'ytdlp · ytdlp atualizar — motor de download',
        'dependencias — FFmpeg/yt-dlp (instala sozinho)',
        'economia on/off — modo leve para PC fraco',
        'backupdados · backupsemanal on/off',
        'limitecmd on/off — máx. de comandos por pessoa',
        'instalarfundo — removedor de fundo local',
        'figfps 30/24/20/auto',
        'menubotoes on/off',
        'barraprogresso on/off',
        'testebotoes <número> — qual formato de botão chega no celular',
        'formatobotoes AUTO/A-F — escolhe o formato dos botões',
        'tutorial'
      ]
    },
    {
      t: '🔐 PERMISSÕES E REGISTRO', i: [
        'addsubdono @user · delsubdono @user',
        'listasubdonos',
        'permsub @user tm — o que cada subdono pode usar',
        'registropv on/off — registro obrigatório no PV',
        'registromodelo — escolher o modelo da imagem do registro',
        'temabot — tema das respostas (grimório / clássico)',
        'enviarnovidades — nota de atualização para todos os grupos',
        'sugestoes — ideias dos usuários (aprovar/recusar)',
        'registrogrupo on/off — registro obrigatório de grupos',
        'registrogrupo analise on/off — você aprova cada registro',
        'aprovargp — pedidos de registro em análise',
        'recusargp <id> [motivo] — recusar (o bot sai do grupo)',
        'gruposregistrados — lista dos grupos registrados',
        'registrogrupomodelo — modelo da imagem do registro de grupo',
        'registrados [busca] · desregistrar @user',
        'addpremium @user · delpremium @user · listprem',
        'resetgold'
      ]
    },
    {
      t: '📢 TRANSMISSÃO (!tm)', i: [
        'tm <texto> — ou responda qualquer mensagem',
        'tmm <texto> — igual ao tm, marcando todos (sem @)',
        'tmmsem <texto> — marca todos e envia a mensagem pura, sem enfeite',
        'menucanal — 223 comandos para controlar seus canais',
        'atualizar auto on/off — instala sozinho quando sair versão nova',
        'block — bloqueia alguém de usar o bot por um tempo (com botões)',
        'block <número> <tempo> — ex.: block 11987654321 3 dias',
        'desblock <número ou nº> · bloqueados — lista e libera',
        'modelostm [nº] — escolhe o visual da transmissão (13 modelos)',
        'beta on/off · beta aqui — comandos novos só em grupos de teste',
        'limitediario <n>/off — limite de comandos por dia (grátis)',
        'relatoriosemanal on/off/agora — resumo da semana no seu PV',
        'relatoriodiario on [hora]/off/agora — resumo de ontem todo dia',
        'legendabvpadrao — legenda padrão das boas-vindas de todos os grupos (nº, texto ou original)',
        'intervalo 5 — tempo mínimo entre comandos (avisos, advertências e restrição)',
        'intervalo aqui · todos · restritos · liberar @user',
        'protecaotm — admins que apagarem transmissões/divdono: avisos, advertências e punições',
        'protecaotm grupos · perdoar <nº> · advertir <nº>',
        'tm enquete Pergunta | op1 | op2',
        'tm direto · tmparar',
        'tmexcluir · tmincluir · tmexcluidos',
        'tmprevia on/off',
        'tmcanal <link>',
        'tmavisos · tmavisos lista · tmavisos ajuda',
        'tmconfig',
        { sub: 'NO PRIVADO' },
        'tm2 · statustm',
        'inscrevertm (o usuário manda no PV)'
      ]
    },
    {
      t: '📣 DIVULGAÇÃO (!divdono)', i: [
        'divdono add · rem · list',
        'divdono msg · send · time · status',
        'divdono img · video · gif · fig',
        'divdono audio · voz · doc',
        'divdono enquete · evento · local · contato',
        'divdono tudo',
        'divdono salvar · itens · veritem',
        'divdono enviaritem · remitem',
        'divdonomidia on/off'
      ]
    },
    {
      t: '🤖 CONFIGURAR O BOT', i: [
        'prefixo · nomebot · nomedono · numerodono',
        'fotobot · fotomenu · videomenu · audiomenu',
        'lermais',
        'configcmdnotfound · setcmdmsg',
        'personalizargrupo',
        'cargos asta',
        { sub: 'DESENHO DO MENU' },
        'designmenu · resetdesign',
        'setheader · settitulo · setitem',
        'setborda · setbordameio · setbordafim',
        'setseparador',
        { sub: 'ASSISTENTE' },
        'setpersonalidade · criarpers · novapers'
      ]
    },
    {
      t: '⚙️ AUTOMAÇÕES', i: [
        'addauto · addautomidia · listauto · delauto',
        'addreact · listreact · delreact',
        'addnopref · listnopref · delnopref'
      ]
    },
    {
      t: '🧩 COMANDOS PERSONALIZADOS', i: [
        'addcmd · addcmdmidia · listcmd · delcmd',
        'testcmd',
        'addcmd-subdono · removecmd-subdono · listcmd-subdono',
        'addalias · listalias · delalias',
        'addblackglobal · listblackglobal · rmblackglobal',
        { sub: 'LIMITES' },
        'cmdlimitar · cmddeslimitar · cmdlimites'
      ]
    },
    {
      t: '🏠 ALUGUEL E DIVULGAÇÃO', i: [
        'modoaluguel',
        'addaluguel · gerarcod',
        'listaraluguel · listaluguel · infoaluguel',
        'estenderaluguel · removeraluguel · limparaluguel',
        'dayfree',
        'setdiv · divulgar',
        { sub: 'INDICAÇÕES' },
        'addindicacao · delindicacao · topindica'
      ]
    },
    {
      t: '💰 ECONOMIA (DONO)', i: [
        'rpgadd @user <valor> [banco] — aceita 2kk, 3m, 1b, 2tri (até 1 quatrilhão)',
        'rpgremove @user <valor|tudo> [banco]',
        'cobrarimposto — gerar e cobrar nos grupos/PV (botões)',
        'cobrarimposto lembrar [pv] · coletar (tira de todo mundo na hora) · cancelar',
        'impostoconfig [faixas|prazo|multa|base|auto|dia|hora]',
        'eventoeco <crise|boom|feirao|happyhour|bolha|petroleo|bonus|encerrar>',
        'autoexclusao liberar @user',
        'cobrar — escolha o devedor nos botões',
        'coletardividas [vencidas|todas|@user] — tira a dívida direto do dinheiro da pessoa, sem confirmação · coletardividas auto <on|off>',
        'cobrar @user pv · grupos · grupo · penhorar · negativar · leilao <empresa|investimentos>',
        'impostoconfig atraso <bloqueio|divida> · multadia <%> · penhora <dias>',
        'linkpublico [on|off|url <https://…>|novo] — página da bolsa e carteiras',
        'linkpublico acoes <on|off> — deixar ou não os jogadores mexerem na conta pelo site',
        'formatovalores <extenso|numero> — 2,5 mil ou 2.500',
        'noticia — publica uma notícia do mercado agora (mexe nas cotações)',
        'tempoaulas on|off — liga/desliga a espera entre as aulas dos cursos',
        'baixarinflacao [5|10|25|zerar|congelar] · subirinflacao 10 — controle da inflação (preços do bot)',
        'semEmojis on/off — tira os emojis de todas as mensagens do bot',
        'iabolsa <ligar|desligar|conferir> · iabolsa moedas <on|off> — IA que equilibra a bolsa e cuida dos gráficos',
        'iabanco — IA que administra o ASTABANK sozinha (inflação, juros, bolsa, impostos, socorro a bancos) · iabanco aovivo',
        'solicitacoesempresa · aprovarempresa <código> · recusarempresa <código> [motivo]',
        'tirardabolsa <código ou @dono> · voltarbolsa <nome>',
        'emprestimos · cobrarparcelas — quem está pagando e cobrar agora',
        'prorrogar @user [n] · prorrogar @user perdoar — prazo / tirar multas',
        'emprestimoconfig [on|off|juros 1=5 6=25|intervalo|multa|bloqueio…]',
        'cobrar todos pv · grupos — no privado ou em cada grupo',
        'perdoardivida @user — limpa o nome',
        'cassino fechar · cassino abrir — tranca ou libera todos os jogos',
        'painel web › Economia — tudo o que entra e sai, ao vivo, com quem fez'
      ]
    },
    {
      t: '🧠 IA (GEMINI E GROQ)', i: ['ia <pedido> — conversa e faz qualquer coisa do bot por você', 'iastatus · iaesquecer', 'chave, modelo e permissões: painel › Mais › IA', 'sem comando: marque o bot, responda ele, comece com o nome dela ou fale no privado']
    },
    {
      t: '🤖 SUB-BOTS', i: ['addsubbot · removesubbot · listarsubbots', 'conectarsubbot · gerarcodigo']
    },
    {
      t: '💎 VIP', i: ['addcmdvip · removecmdvip · listcmdvip', 'togglecmdvip · statsvip · infovip', 'menuvip']
    },
    {
      t: '🛠️ CONTROLE', i: [
        'entrar <link> (ou marque o link) · sairgp',
        'gruposinativos — grupos parados (sair / continuar)',
        'gruposinativos dias 5 · auto on/off · on/off',
        'seradm · sermembro',
        'listagp',
        'bangp · unbangp · listbangp',
        'blockcmdg · unblockcmdg',
        'blockuserg · unblockuserg · listblocks',
        'antibanmarcar',
        'antipv · antipv2 · antipv3 · antipv4',
        'antipvmsg · antispamcmd',
        'modoliteglobal · msgprefix',
        'viewmsg · cases · getcase',
        'iaclear · limpardb · limparrankg',
        'reviverqr · nuke'
      ]
    },
    ...secoesExtras('dono', prefix)
  ]);
}
