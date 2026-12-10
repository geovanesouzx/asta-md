// ★彡 ASTA MD 彡★ — ATALHOS (v10.40)
// "comando: atalho1 atalho2 ..." — cada atalho só vale se NÃO for o nome de outro comando
// (o comando de verdade sempre ganha) e se o comando de destino existir.
const LISTA = `
menu: m help ajuda comandos cmds cmd lista painel inicio start
menufig: mfig menufigu menufigurinha menufigurinhas figmenu stickers2menu
menudown: mdown menubaixar menudownload menudownloads downmenu
menubn: mbn menujogos menubrincadeira menubrincadeiras jogosmenu
menuadm: madm menuadmin menuadmins admmenu
menudono: mdono menuowner donomenu
menurpg: mrpg rpgmenu
menulogo: mlogo menulogos2 logomenu
menuedits: medits menuedicao menuedicoes
menumemb: mmemb menumembro menumembros
menucanal: mcanal canalmenu menucanais2
ferramentas: ferr tools menuferramentas mferr
alteradores: alt menualteradores malt
menuvip: mvip vipmenu
menuextras: mextras maiscomandos
ping: pong latencia velocidadebot
dono: owner criador contatodono
s: figu fig2 stk sticker3 figurinha2 fazerfig fazerfigurinha
sc: figredonda figcirculo stickerredondo
sfundo: semfundo tirarfundo rmfundo
toimg: paraimg figparafoto stickerparafoto
tovideo: paravideo figparavideo
take: roubarfig pegarfig
ttp: textofig figtexto
attp: textoanimado figtextoanimada
play: tocar musica som song ouvir
playvid: video2 clipe ytvideo
tiktok: tk tt2 tiktokdl
instagram: ig2 insta instadl
twitter: tw xdl twdl
facebook: fb2 face fbdl
pinterest: pin pinter
spotify: spot spt
soundcloud: sc2 scloud
baixar: dl download baixe link vimeo dailymotion twitch reddit bandcamp mixcloud bilibili rumble odysee streamable imgur tumblr flickr ted coub likee threads bluesky linkedin
baixaraudio: dlaudio baixarmp3 mp3link
hidetag: marcar marcartodos todos tagall
ban: banir remover kick expulsar
promover: promote daradm
rebaixar: demote tiraradm
mutar: mute3 silenciar
antilinkgp: antilinkgrupo antigp
bemvindo: bv boasvindas welcome
regras: rules regrasgp
sorteio: sortear2 sorteiogp
tm: transmissao broadcast bc
tmm: transmissaomarcando bcmarcar
atualizar: update2 attbot
reiniciar: restart2 reboot
block: bloq bloquearnumero
desblock: desbloq liberarnumero
bloqueados: bloqlista listabloqueados
sugestao: sugerir ideia
novidades: news oquehadenovo
low: lowfig baixaqualidade2 figlow2 estragar
slote: figlote2 albumfig
scor: figcor stickercor
sborda: figborda
sfiltro: figfiltro
sforma: figforma formato
smoldura: figmoldura
svfx: figanim efeitofig
ttpcor: textocor
ttpestilo: textoestilo
ttpfonte: textofonte
ttpgrad: textograd
fotocor: fcor
fotofiltro: ffiltro filtrofoto
fotoforma: fforma
fotomoldura: fmoldura molduraf
fototamanho: ftam tamanhofoto
fotocard: card cardtexto
fotozoom: fzoom
fotogirar: girarfoto fgirar
efeito: fx efeitoaudio audiofx
vsom: efeitosomvideo
vfx: efeitovideo videofx
paraformato: formato2 converteraudio
vmudo: semsom tirarsom
logoneon: neon2 lneon
logometal: lmetal
logoretro: lretro
logoglitch: lglitch
logovidro: lvidro
logocaixa: lcaixa
logoplaca: lplaca
logocarimbo: lcarimbo
logosombra: lsombra
logotresd: logo3d l3d
logoassinatura: lassinatura assinaturalogo
logogradiente: lgrad
logocontorno: lcontorno
wallpaper: wall papeldeparede fundo2
wallgrad: wallg
antitipo: antimidia anti2
antisite: antilink2 bloquearsite
antipais: antiestrangeiro antipaisgp
fecharas: fecharhora horafechar
abriras: abrirhora horaabrir
fecharpor: fechartempo
mutarpor: mutetempo
modolento: lento slowmode
protecoesextras: protecoes
avisopronto: avisogp
enquetepronta: enquetegrupo
sortearmembros: sortearpessoa sorteargente
topativos: maisativos rankativos
inativosdias: inativos2 sumidos
nomegpfonte: nomegrupofonte
descpronta: descricaopronta
quanto: porcentagem2 pct
rankde: rankdos rankdas
quemvai: quem2 quemeh quemsera2
chancede: chance2
rolar: roll dado2
numeroate: numerorandom aleatorio
job: trabalho emprego
cacada: cacar2 hunt
minera: minerar2 mine
pesca: pescar2 fish
planta: plantar2 colher2
cozinha: cozinhar2 cook
forja: forjar2 forge
mochila: bag inventario2
venderitem: venderitens sell2
daritem: doaritem
expedicao: explorar2 aventura
treinoatr: treinaratributo
subirandar: proximoandar
arenaluta: arena2 luta
apostamoedas: apostar2 bet
horaem: horario2 fuso
pais: paisinfo country
estado: uf estadoinfo
corinfo: cor2 corhex
elemento: quimica tabelaperiodica
planeta: planetainfo
calendario: cal mes2
signoinfo: signo2 zodiaco
faltam: quantofalta diasate
converter: conv unidade
hash: gerarhash
fonte: letra letras fontes2
base: baseconverter
gerarsenhaforte: senhaforte novasenha
escolher: escolha decidir
tabuadade: tab
linkinfo: infolink vidinfo
recado: bio biobot
presenca: online2 presence
fotobotcor: pfpcor
fotobotlogo: pfplogo
fotobotgrad: pfpgrad
fotobotfundo: pfpfundo
cfg: config2 opcao
diagnostico: diag saudebot
maioresgrupos: grupostop
cpost: postar postcanal
cfoto: postarfoto
cvideo: postarvideo
cenquete: enquetecanal
cagendar: agendarpost
cposttitulo: posttitulo
cpronto: postpronto
cmodelo: modelopost
cfonte: fontepost
canais: meuscanais
addcanal: adicionarcanal salvarcanal
canalinfo: infocanal
`;

export function montar(existe) {
  const mapa = {};
  for (const ln of LISTA.trim().split('\n')) {
    const [alvo, resto] = ln.split(':'); if (!resto) continue;
    const a = alvo.trim();
    if (!existe(a)) continue;
    for (const x of resto.trim().split(/\s+/)) { const k = x.toLowerCase(); if (!k || existe(k) || mapa[k]) continue; mapa[k] = a; }
  }
  return mapa;
}
