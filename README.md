<p align="center">
  <img 
    src="dados/midias/menu.jpg"
    width="500"
    height="420"
    style="border-radius: 50%; object-fit: cover;"
  />
</p>

<h1 align="center">★彡 ASTA MD 彡★</h1>

<p align="center">
  Dono: <b>★彡 GEOVANE MD 彡★</b> · <a href="https://wa.me/5575920016995">wa.me/5575920016995</a><br>
  <sub>Baseado no projeto open source <a href="https://github.com/DevTokyo2/nazuna">Nazuna</a> — créditos ao Hiudy e ao DevTokyo</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/STATUS-ATIVO-success?style=for-the-badge" alt="Status: Ativo" />
  <img src="https://img.shields.io/badge/VERSÃO-v10.49.0-blue?style=for-the-badge" alt="Versão" />
  <img src="https://img.shields.io/github/stars/geovanesouzx/asta-md?style=for-the-badge&color=yellow&label=Estrelas" alt="Estrelas" />
  <img src="https://img.shields.io/github/forks/geovanesouzx/asta-md?style=for-the-badge&color=blue&label=Forks" alt="Forks" />
</p>

<p align="center"><i>Projeto em desenvolvimento contínuo e ativo.</i></p>

<p align="center">
  <a href="https://wa.me/5575920016995">
    <img src="https://img.shields.io/badge/Falar%20com%20o%20Dono-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Falar com o dono" />
  </a>
  <a href="https://www.whatsapp.com/channel/0029VbDCw6a9Bb63biHjXz18">
    <img src="https://img.shields.io/badge/Canal%20Oficial-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Canal oficial" />
  </a>
  <a href="https://github.com/geovanesouzx/asta-md">
    <img src="https://img.shields.io/badge/Repositório-ASTA%20MD-181717?style=for-the-badge&logo=github" alt="Repositório ASTA MD" />
  </a>
  <a href="https://github.com/DevTokyo2/nazuna">
    <img src="https://img.shields.io/badge/Projeto%20Base-Nazuna-8A2BE2?style=for-the-badge&logo=github" alt="Projeto base Nazuna" />
  </a>
</p>

---

## 📚 Sumário

- [🆕 Novidades](#-novidades)
  - [🆕 Última atualização](#-última-atualização-v10490)
  - [📖 O novo menu](#-o-novo-menu)
  - [📋 Tudo o que foi adicionado, melhorado e consertado](#-tudo-o-que-foi-adicionado-melhorado-e-consertado)
- [⚔️ Sobre o ASTA MD](#️-sobre-o-asta-md)
- [📊 O Legado em Números](#-o-legado-em-números)
- [📋 Todos os Comandos](#-todos-os-comandos)
- [📥 Instalação](#-instalação)
  - [📱 Termux (Android)](#-termux-android)
  - [🪟 Windows](#-windows)
  - [🐧 Linux](#-linux)
  - [☁️ VPS (24 horas online)](#️-vps-24-horas-online)
  - [🍎 macOS](#-macos)
  - [🖥️ Hospedagens de bot (Pterodactyl e similares)](#️-hospedagens-de-bot-pterodactyl-e-similares)
- [❓ Perguntas Frequentes](#-perguntas-frequentes)
- [💸 Vale a pena pagar a API?](#-vale-a-pena-pagar-a-api)
- [🏆 Créditos](#-créditos)
- [📜 Termos de Uso](#-termos-de-uso)

---

## 🆕 Novidades

<!-- NOVIDADES:INICIO (última versão + tudo o que foi adicionado, organizado por assunto; detalhes de cada versão no LEIA-ME-ASTA-MD.txt) -->
<p align="center">
  <img src="https://img.shields.io/badge/VERSÃO-v10.49.0-blue?style=for-the-badge" alt="v10.49.0" />
</p>

### 🆕 Última atualização (v10.49.0)

- 🛡️ **Proteção das transmissões** (`.protecaotm`): se os admins de um grupo apagarem as mensagens de transmissão ou de `.divdono`, o bot avisa *3 vezes* e depois o **grupo** leva advertências. Punições configuráveis: admins sem comandos, comandos bloqueados no grupo (o tempo você escolhe — horas, dias, semanas, meses ou anos) e, no fim, o bot **sai do grupo** avisando para falarem com você. Configura por comando, por botões, respondendo sem comando ou pelo **painel web**. `.advgrupo` mostra a situação do grupo
- ⏱️ **Intervalo de comandos**: agora a pessoa recebe *3 avisos de spam* antes de levar a advertência (antes eram só 2)
- 🥔 **`.low` com som**: a figurinha low de vídeo, de figurinha animada com som e de figurinha parada com som agora mantém o áudio
- 🔒 **Economia protegida**: `.adicionardinheiro`, `.removerdinheiro`, `.adicionaritem`, `.removeritem`, `.setlevel` e `.resetarjogador` estavam abertos para **qualquer membro** — agora só dono e subdonos (com limite de 1 trilhão por vez)
- 🐛 **Comandos que davam erro, consertados**: `.rankrep`, `.rep`, `.denunciar`, `.denuncias`, `.presente`, fixar nota, `.subbots`, `.removesubbot`, `.resumirchat`/`.historia`/`.recomendar`/tradução quando a IA não responde, e todos os menus depois do `.removerfotomenu`
- ⌨️ Atalhos novos para nomes que o pessoal digitava e não existiam: `.aposta`, `.dinheiro`, `.antilink`, `.antispam`, `.fecha`, `.itens`, `.citar`, `.filho(s)`, `.habilidade`, `.doardinheiro` e outros


- 💰 **Economia do RPG consertada**: a mesma pessoa podia ter duas contas (uma pelo LID e outra pelo número, com ou sem o 9) — o dinheiro entrava numa e o saldo era lido na outra, por isso aparecia tudo zerado. Agora é **uma conta só por pessoa** e as contas repetidas são juntadas automaticamente (somando carteira, banco e itens)
- 🏦 Carteira, banco, depositar, sacar, pix, comprar e salário testados com uma economia de verdade; dinheiro dado pelo painel direto no banco também aumenta o limite do banco (antes ficava "banco cheio")
- 🖥️ **Painel → Economia**: mostra o número certo de cada pessoa e o botão ➕ dá ou tira moedas direto naquela conta
- 👥 **Painel → Grupos → "Todos os grupos de uma vez"**: ligar/desligar qualquer função em todos os grupos (boas-vindas, botões, proteções, X9, contador, RPG, parabéns…), imagem de boas-vindas para todos, atividade somada de todos os grupos (mais ativos, parados há 7+ dias), mensagem para todos e abrir/fechar todos
- 🧩 Mais opções no painel por grupo: mensagem de saída, figurinha/cartão nas boas-vindas, aceitar regras, anti link inteligente, anti botões, anti flood de figurinhas, modo advertência, X9, guardar contador, modo RPG e parabéns automático
- 📝 **40 legendas novas de boas-vindas** (31 a 50 simples, 51 a 70 com enfeites) no `.legendabv` e `.legendabvpadrao`
- 📥 **Kwai**: o link compartilhado junto com texto ("Assista ao vídeo… https://k.kwai.com/…") dava "Invalid URL" — agora o bot pega só o link, e se o Kwai mudar a página ele tenta outro jeito de baixar


- 📝 **`.legendabvpadrao`** (dono): escolhe a legenda de boas-vindas padrão de todos os grupos (modelo 1 a 70, texto próprio ou a original)

- 🖥️ **Painel web com visual todo novo**: maior e mais espaçoso, início com boas-vindas, "Saúde do bot" e cartões ao vivo; no celular o menu abre de lado. Testado em 5 tamanhos de tela
- ⏱️ **Intervalo de comandos no painel**: ligar, tempo, avisos, advertências, restrição, grupos, privado, admins, restritos e liberar
- 🃏 **Cartas no painel**: todas as cartas, colecionadores e grupos com cartas; opções novas nos grupos (cartas, ranking mensal, boas-vindas em vídeo) e relatório diário nas configurações
- 💬 **`.intervalo` por botões e respostas sem comando**: toque na opção e responda só digitando (ex.: 10, 12h, o número da pessoa)

- ⏱️ **`.intervalo 5`** (dono): tempo mínimo entre um comando e outro. Quem flooda recebe avisos; 3 avisos = 1 advertência; 3 advertências = 24h sem usar o bot. Tudo configurável (tempo, grupos, avisos, advertências, duração) e avisado no seu privado

- 🃏 **Cartas colecionáveis**: 51 cartas em 4 raridades aparecem no grupo (`.colecao on`), `.capturar`, `.cartadiaria`, `.album` em imagem, `.darcarta`, `.trocarcarta` e `.rankcartas`
- 🛡️ **`.protecao leve|media|rigida`**: liga várias proteções de uma vez
- 🏆 **`.rankmensal`**: pódio de quem mais conversou, postado sozinho todo dia 1
- 📊 **`.relatoriodiario`**: resumo de ontem no seu privado todo dia
- 🎬 **`.bvvideo`**: boas-vindas em vídeo
- 🎙️ **`.figaudio`**: figurinha com o que foi falado num áudio
- 🖥️ **Painel**: telas de Economia (dar/tirar moedas, mais ricos), Respostas automáticas e Aluguel (renovar, códigos, modo aluguel)

- 📝 **`.legendabv`**: o adm escolhe na lista e a legenda já vira a padrão do grupo; `.legendabv 5` usa o modelo 5 e `.legendabv padrao` volta a do bot

- 🎨 **Painel web com ícones Lucide e Uicons by Flaticon**, menu com busca (Ctrl K), seções e modo "só ícones"
- 🖌️ **Aparência**: tema claro/escuro, 6 paletas de fundo, 8 cores, cantos, espaçamento e tamanho do texto
- 🗓️ **Agendados**: mensagens que o bot manda sozinho (uma vez, toda hora, todo dia ou toda semana)
- 👥 **Grupos**: atividade dos 7 dias, editar nome/descrição/foto, promover/rebaixar/remover membros e marcar todos
- 📎 **Qualquer arquivo** no enviar e na transmissão (foto, vídeo, áudio como voz, documento) e opção de marcar todos
- 🧰 **Manutenção**: tamanho dos dados, limpar temporários e cache, backup e reinício; **Subdonos** em Usuários

- 🖥️ **Painel web refeito de novo**: visual limpo e sóbrio, barra de abas embaixo no celular (como app) e 8 cores
- ⚡ **Tudo em tempo real**: comandos, console, números, gráficos e transmissão chegam na hora, sem atualizar a página

- 🖥️ **Painel web novo** (`.painelweb on`): visual novo, funciona bem no celular, tema claro/escuro e 8 cores. Tem início ao vivo com gráficos, grupos (20 opções por grupo, mensagem, membros, link, abrir/fechar, sair), transmissão com imagem e prévia, enviar mensagem, modelos com prévia, bloqueados e registrados, estatísticas, histórico, lista de comandos, console ao vivo, configurações (perfil do WhatsApp e mídia do menu) e atualização em um clique
- ➕ **`.add`**: adiciona por número, @menção, contato ou **marcando uma mensagem antiga** de quem saiu ou foi removido. Se a privacidade da pessoa bloquear, o convite vai no privado
- 🔗 **`.entrar`**: entra pelo link escrito ou **marcando a mensagem com o link** (vários links de uma vez)
- 💬 **Respostas normais**: sem o tema Black Clover e sem os símbolos que quebravam (o tema volta com `.temabot grimorio`)
- ✂️ O `.block` pergunta só o necessário

- 🐞 **`.instalarfundo`** volta a instalar no npm novo (11.17+ e 12), que bloqueia os scripts de instalação dos pacotes
- 🔕 Mídia que o WhatsApp não entregou (visualização única ou expirada) não aparece mais como erro no `.logs` nem gera aviso para o dono

- 🪪 **20 modelos profissionais de registro**: credencial, passaporte, certificado, black card, ingresso VIP, crachá, capa de revista, cartão de embarque, medalha e mais. O cartão aparece por cima da foto de perfil desfocada, com sombra e brilho
- 👤 **`.registromodelo`**: agora 50 modelos (31 a 50 são os profissionais)
- 👥 **`.registrogrupomodelo`**: agora 30 modelos (11 a 30 são os profissionais)
- 🐞 Os modelos 11 a 30 do `.registromodelo` agora também saem na imagem de quem termina o registro

- 🧹 **Sem repetição**: os 6.648 comandos variados viraram **223 comandos com opção** (ex.: `.scor azul`, `.efeito bass 10`, `.fecharas 22:30`). Sem a opção, o comando mostra a lista
- 📜 **Menus organizados**: um comando embaixo do outro em todos os menus
- ⚡ **+309 atalhos** (ex.: `.m` → menu, `.tocar` → play, `.fx` → efeito, `.mfig` → menufig)
- 📡 **Menu de canais** agora aparece nos botões do `.menu` (seção DONO) e tem o mesmo visual dos outros menus
- ➕ **+6.648 comandos**: 500 ou mais em cada menu (figurinhas, edições, áudio/vídeo, logos, VIP, admin, brincadeiras, RPG, membros, ferramentas, downloads, dono e canais)
- 📖 **`.menuextras`** lista tudo por menu e **`.comousar <comando>`** explica cada um
- 🛡️ Proteções novas no admin: anti por tipo, por site, por país, modo lento, horários de abrir/fechar
- 📡 **`.menucanal`**: 223 comandos para canais — postar, modelos, fontes, agenda, posts diários e automáticos com IA, enquetes, reações e visualizações
- ⚡ **Atualização automática**: achou versão nova no GitHub, o bot instala sozinho e manda a nota (`.atualizar auto off` para só avisar)
- 🎨 Moldura de blocos (▛▀▜) trocada por uma limpa
- 🐞 **Correções**: erro em mensagens com códigos/links (ex.: abcdef12) e backup da economia no Windows
- ⚡ **Aviso de atualização na hora**: o bot confere o GitHub a cada 1 segundo (antes eram 2 minutos)
- 🔒 **`.block`**: bloqueia alguém de usar o bot por tempo (minutos a anos, ou permanente), com botões e o número em qualquer formato
- 📋 **`.bloqueados`** e **`.desblock`**: lista com o tempo que falta e botão para liberar
- 🥔 **`.low`**: figurinha em qualidade de meme, bem estragada de propósito (níveis 1, 2 e 3; vídeo com som chiado)
- 📡 **`.tmmsem`**: marca todo mundo e envia a mensagem pura, sem enfeite; `.modelostm` tem 13 visuais para a transmissão
- 🎨 **Figurinhas novas**: `.slote` (álbum inteiro), `.sanimar`, `.smeme`, `.sremix` e `.packgp`
- 📥 **Downloads**: `.playlist`, `.cortar`, `.meusdownloads`, `.fila` e link da fonte na legenda
- 🖼️ **Fotos**: `.restaurar`, `.filtro`, `.colagem` e `.recortar`
- 🎮 **Jogos**: `.bandeira`, `.emojigame`, `.missaodiaria`, `.temporada` e chefão do grupo (`.boss` / `.atacar`)
- 🛡️ **Admin**: `.painelgp` com botões, `.antispamgp`, `.regrasprimeira`, `.relatoriogp`, `.backupgp` e despedida com imagem
- 🧠 **IA**: `.resumirlink`, `.corrigir`, `.traduzirfig` e memória do grupo (`.memoriagp`)
- 👑 **Dono**: `.beta`, `.limitediario`, relatório semanal no PV, registro de grupo que vence e botão "Ver o que mudou" na nota

### 📖 O novo menu

```
⠀⠀⠀☘️ ━━━━━━━━━━━━━━━ ☘️
   𝐆𝐑𝐈𝐌𝐎́𝐑𝐈𝐎 𝐃𝐄 𝐀𝐒𝐓𝐀 𝐌𝐃
⠀⠀⠀⠀⠀☘️ ━━━━━━━━━━━━━━━ ☘️

╔═══════ ◈ 𝐌𝐀𝐆𝐎 ◈ ═══════╗
║ 🧙 Nome: Geovane
║ 🌙 Boa noite, mago!
║ 📅 09/12/2026 · ⏰ 21:30
║ 🔮 Prefixo: [ . ]
║ 📜 Feitiços: 1.039
║ ⚙️ Versão: v10.32.0
╚═════════════════════════╝

  ⚔️ ═══〘 𝐌𝐄𝐍𝐔 𝐏𝐑𝐈𝐍𝐂𝐈𝐏𝐀𝐋 〙═══ ⚔️
  ║
  ╠ ✦ .menufig
  ╠ ✦ .menudown
  ╠ ✦ .menubn
  ╠ ✦ .menumemb
  ╠ ✦ .ferramentas
  ╠ ✦ .alteradores
  ╠ ✦ .menuedits
  ╠ ✦ .menulogos
  ╠ ✦ .menurpg
  ╠ ✦ .menuvip
  ╠ ✦ .topcmd
  ║
  ╚══════════ ☘️ ═════════

  🛡️ ═══〘 𝐀𝐃𝐌𝐈𝐍𝐈𝐒𝐓𝐑𝐀𝐂̧𝐀̃𝐎 〙═══ 🛡️
  ║
  ╠ ✦ .menuadm
  ╠ ✦ .menudono
  ║
  ╚══════════ ☘️ ═════════

💡 .menu → menu com botões · .dono → falar com o dono

  「 ☘️ Nunca desista, esse é o meu mahō! 」
```

### 📋 Tudo o que foi adicionado, melhorado e consertado

<details open>
  <summary><strong>☘️ Tema Grimório (visual novo) (5)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.menu` | Menu no estilo Grimório: painel do mago com nome, saudação, data, hora, prefixo, total de comandos e versão. |
| Respostas aleatórias | Toda resposta sorteia moldura, título, abertura e frase final; nunca repete a última que saiu. |
| Todos os comandos | Play, downloads, botões, registros, rankings e jogos são reorganizados no novo visual automaticamente. |
| Barra de progresso | Seis estilos de barra e vinte frases para cada etapa: trabalhando, enviando e pronto. |
| `.temabot` | Dono troca entre tema Grimório e Clássico, com prévia e botões. |

</details>

<details>
  <summary><strong>📥 Downloads (15)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.baixar <link>` | Baixa de mais de 1.800 sites; pergunta com botões: vídeo, áudio ou fotos. |
| `.baixar foto <link>` | Baixa até 20 fotos do post no arquivo original, sem compressão. |
| `.autobaixar on/off` | Mandou link de vídeo, o bot pergunta sozinho se quer vídeo, áudio ou fotos. |
| `.x` `.twitter` `.pinterest` | Mostram os botões vídeo, áudio e fotos; fotos do X e Pinterest vêm originais. |
| `.tiktok` `.instagram` `.facebook` `.kwai` | Botões vídeo, áudio e fotos; carrosséis e posts de fotos vêm completos. |
| `.play <nome>` | Mostra a música com capa e botões ÁUDIO, VÍDEO e abrir no YouTube. |
| `.spotify` `.soundcloud` | Spotify busca o nome e baixa pelo YouTube; SoundCloud procura no próprio site. |
| Melhor qualidade | Vídeo até 1080p (cai sozinho se passar do limite) e áudio mp3 320 kbps. |
| `.ytdlp` | Mostra o motor de download, versão e último erro; `.ytdlp atualizar` força atualização. |
| `.s <link>` | Baixa o vídeo ou foto do link e já transforma em figurinha. |
| `.playlist <link> [n]` | Baixa até 10 músicas de uma playlist do YouTube e envia em áudio. |
| `.cortar <link> 0:30 1:00` | Baixa só o trecho escolhido do vídeo (até 3 minutos). |
| `.meusdownloads` | Seus 5 últimos links baixados, com botão para baixar de novo. |
| `.fila` | Mostra quantas tarefas pesadas estão rodando e quantas esperam. |
| Link na legenda | Vídeos baixados por link mostram título, autor, duração e o link original. |

</details>

<details>
  <summary><strong>🖼️ Fotos em HD (7)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.hd` | Responda uma foto: melhora a qualidade até 1280 px, com IA quando o PC suporta. |
| `.fullhd` | Melhora até 1920 px e manda também como arquivo sem compressão. |
| `.hd anime` | Usa o modelo de IA próprio para desenhos e anime. |
| `.restaurar` | Conserta foto antiga: tira granulado, ajusta cores e aumenta a qualidade com IA. |
| `.filtro <nome>` | Dez filtros: pb, vintage, neon, cinema, anime, frio, quente, desfoque, negativo, nítido. |
| `.colagem` | Junta suas últimas 2 a 6 fotos numa colagem só. |
| `.recortar` | Acha o rosto ou a pessoa principal e recorta em círculo ou quadrado. |

</details>

<details>
  <summary><strong>🎨 Figurinhas (18)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.s` | Figurinha nítida em 512 px; vídeo até 30 s com som; escolha trecho: `.s 0:15 10`. |
| `.sc` `.squadrado` `.scorte` | Redonda, quadrada de verdade, ou sem tarjas pretas; todas mantêm o som. |
| `.sfundo` `.rmbg` | Tira o fundo de fotos, vídeos e figurinhas no próprio PC. |
| `.sl <texto>` | Figurinha com legenda estilo meme, mantendo o som do vídeo. |
| `.stexto <1-8> <texto>` | Figurinha de texto estilizada: neon, ouro, quadrinho, fofo, arco-íris, hacker e outros. |
| `.ssom <link>` | Figurinha animada com o som de um vídeo do TikTok ou YouTube. |
| `.sefeito` `.svoz` `.trocarsom` `.sfala` | Efeitos de vídeo, vozes, trocar o som ou figurinha falando um texto. |
| `.ssoff` `.scoff` `.sqoff`… | Qualquer comando com “off” no fim faz a figurinha sem som. |
| `.toimg` `.tovideo` `.togif` | Converte figurinha sem bordas brancas ou pretas; o tovideo recupera o som. |
| `.autofigu` | No privado, toda foto ou vídeo enviado vira figurinha automaticamente. |
| `.figsrecentes` `.topfig` | Reenvia as últimas figurinhas do grupo ou mostra o ranking das mais mandadas. |
| `.pack` | Junta até 30 figurinhas e reenvia todas com o mesmo nome de pacote. |
| `.slote [n]` | Suas últimas fotos e vídeos (um álbum inteiro) viram figurinhas de uma vez. |
| `.sanimar <efeito>` | Foto vira figurinha animada: zoom, pulsar, tremer, girar ou brilho. |
| `.smeme cima \| baixo` | Figurinha de meme com texto em cima e embaixo. |
| `.sremix` | Junta duas fotos lado a lado numa figurinha. |
| `.packgp` | Pack de figurinhas do grupo: add, ver, tirar e limpar (até 60). |
| `.low [1-3]` | Figurinha em qualidade de meme: foto, vídeo ou figurinha bem estragada, com som chiado. |

</details>

<details>
  <summary><strong>👋 Boas-vindas e registro no privado (8)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.bemvindo 1` | Mostra a prévia dos 30 modelos de imagem com sua foto e botão para escolher. |
| `.legendabv` | Sem texto, mostra as 30 legendas prontas; com texto, salva a sua legenda. |
| `.legendabvmodelos` | Trinta legendas prontas com prévia e botão ✅ USAR ESTA. |
| `.bvpadrao <1-30>` | Dono escolhe o modelo padrão para grupos que nunca escolheram um. |
| `.bvbotoes` | Botões REGRAS, MENU e APRESENTE-SE depois das boas-vindas. |
| `.apresentar` | Modelo para o novato se apresentar: nome, idade, cidade, signo e mais. |
| `.registropv on/off` | No privado, quem não tem registro só usa o bot depois de se registrar. |
| `.registromodelo` | Dono escolhe entre 50 modelos a imagem de quem se registra (31 a 50 profissionais). |

</details>

<details>
  <summary><strong>🔐 Registro de grupos (10)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.registrogrupo on/off` | Grupo sem registro fica bloqueado; todo comando mostra o botão REGISTRAR GRUPO. |
| `.registrargp` | Adm lê os termos de uso e aceita; não-adm recebe aviso marcado. |
| Aviso ao dono | Cada grupo registrado chega no privado do dono com link, ID, membros, adms e quem registrou. |
| `.registrogrupo analise on` | Dono aprova ou recusa cada pedido de registro pelos botões no privado. |
| `.aprovargp` `.recusargp` | Aprova o grupo ou recusa com motivo; ao recusar, o bot sai do grupo. |
| `.desregistrargp` | Cancela o registro com confirmação; o bot avisa e sai do grupo. |
| `.gruposregistrados` | Lista os grupos registrados e os pedidos em análise. |
| `.registrogrupomodelo` | Dono escolhe entre 30 modelos a imagem do certificado do grupo (11 a 30 profissionais). |
| `.termosgrupo` | Mostra os termos de uso do bot para grupos. |
| `.registrogrupo dias <n>` | O registro vence depois de X dias e um adm precisa renovar. |

</details>

<details>
  <summary><strong>🛡️ Administração (19)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.punir @user` | Painel com botões advertir, silenciar uma hora ou banir. |
| `.mutar @user 30m` | Silencia por tempo, apagando as mensagens da pessoa até o prazo. |
| `.advs` `.mutados` `.rankddd` | Advertências com motivo, lista de silenciados e DDD dos membros. |
| `.inativos [dias]` | Lista quem não fala há dias, com botão para remover. |
| `.verificarnovato on` | Quem entra precisa tocar SOU HUMANO, senão é removido. |
| `.regrasaceite on` | Novato só fala depois de tocar LI E ACEITO nas regras. |
| `.antigringo` `.antiimg` `.antivideo`… | Bloqueios por país, tipo de mídia, contato e catálogo. |
| `.antilinkpro` `.linkspermitidos` | Apaga links de sites não liberados; você escolhe a lista permitida. |
| `.antifig limite 5` | Limita figurinhas por minuto; quem passar leva aviso ou fica silenciado. |
| `.bangeral` | Remove todos os membros comuns, com confirmação só de adms. |
| `.modonoturno 23:00 07:00` | Fecha e abre o grupo sozinho com mensagens de boa noite e bom dia. |
| `.resumo` | Cartão em imagem com mensagens do dia, horário de pico e top 3. |
| `.votacao` `.sorteiobotao` | Votação e sorteio com botões e resultado automático em imagem. |
| `.painelgp` | Painel com botões para ligar e desligar as proteções do grupo. |
| `.antispamgp on/off` | Apaga quem manda a mesma mensagem em 3 ou mais grupos. |
| `.regrasprimeira on/off` | Manda as regras na primeira mensagem de cada pessoa no grupo. |
| `.relatoriogp` | Cartão com mensagens, entradas, horário de pico e quem mais falou na semana. |
| `.backupgp` `.restaurargp` | Salva as configurações do grupo num arquivo e restaura em qualquer grupo. |
| `.saidamodelo [nº]` | Imagem de despedida nos mesmos 30 modelos das boas-vindas. |

</details>

<details>
  <summary><strong>🎮 Jogos e brincadeiras (16)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| Brincadeiras consertadas | Todas as 321 brincadeiras testadas; links de foto fora do ar não travam mais. |
| `.duelo @user [aposta]` | Duelo de magia Black Clover com botões ataque, magia, defesa e cura. |
| `.torneio criar 8` | Torneio de duelos com botões entrar e sair; começa sozinho quando lota. |
| `.quizanime` `.adivinhaanime` | Quiz e imagem desfocada de anime; quem acertar primeiro ganha moedas. |
| `.forcaanime` `.quemdisse` | Forca de anime e adivinhar quem do grupo mandou a frase. |
| `.pet` `.lojinha` `.meuperfil` | Pet virtual, loja de títulos, cores e bônus, e cartão de perfil. |
| `.apostacorrida` `.tesouro` | Corrida de cavalos com apostas e caça ao tesouro com baú. |
| `.vod` `.minado` `.caraoucoroa` | Verdade ou desafio com botões, campo minado e cara ou coroa apostado. |
| `.casar` `.casal` | Pedido com botões ACEITO/RECUSO; casal mostra dias juntos e dá moedas. |
| `.podio` | Ranking em imagem de pódio com fotos dos que mais falam. |
| `.euamor_*` `.interesses_*` `.saude_*` | Sessenta e nove brincadeiras de medidor com textos variados. |
| `.bandeira` | Mostra uma bandeira; quem acertar o país primeiro ganha moedas. |
| `.emojigame` | Adivinhe o filme, série ou anime pelos emojis e ganhe moedas. |
| `.missaodiaria` | Quatro missões por dia (mensagens, comandos, figurinhas, jogos) que pagam moedas. |
| `.temporada` | Ranking do mês dos jogos com títulos; zera todo dia 1º. |
| `.boss` `.atacar` | Chefão do grupo; todos atacam e as moedas são divididas pelo dano. |

</details>

<details>
  <summary><strong>🧰 Ferramentas (10)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.cotacao` `.dolar` `.btc` | Cotação de moedas e criptomoedas em tempo real. |
| `.cep` `.ddd` `.feriados` | Busca endereço, região do DDD e feriados do ano. |
| `.validarcpf` `.validarcnpj` | Confere se os dígitos de CPF ou CNPJ são válidos. |
| `.bhaskara` `.raizquadrada` `.dinextenso` | Calcula equação, raiz e escreve valores por extenso. |
| `.gerarsenha [tamanho]` | Gera senhas fortes só para você. |
| `.encurtar <link>` | Encurta links pelo TinyURL. |
| `.comousar <comando>` | Explica para que serve e como usar qualquer comando. |
| `.menu <palavra>` | Procura comandos por assunto, como figurinha ou ban. |
| `.maisusados` | Os 10 comandos mais usados no grupo, com botões para usar. |
| `.comousar` com exemplo | Além de explicar, agora mostra um exemplo pronto de como usar. |

</details>

<details>
  <summary><strong>🧠 IA e organização (9)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.assistente` | Conversa com o Asta, personalidade masculina e determinada. |
| `.assistentevoz on` | O Asta responde também em áudio. |
| `.resumir [n]` | A IA resume as últimas mensagens do grupo. |
| `.agendar` | Agenda mensagens únicas ou repetidas: todo dia, dias úteis ou fim de semana. |
| `.evento` `.lembrete` | Evento nativo do WhatsApp e lembretes com botões adiar e feito. |
| `.resumirlink <link>` | Lê a notícia ou artigo e resume em tópicos com IA. |
| `.corrigir <texto>` | Corrige ortografia e pontuação e mostra o que mudou. |
| `.traduzirfig` | Lê o texto da figurinha ou foto e traduz para português. |
| `.memoriagp add <fato>` | Fatos que a IA do grupo sempre sabe ao responder. |

</details>

<details>
  <summary><strong>📡 Transmissões (7)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.tm` | Envia qualquer mensagem para todos os grupos com prévia e confirmação. |
| Intervalo de 10 s | Espera dez segundos entre grupos e mostra o tempo total estimado. |
| `.tmm` | Igual ao tm, mas marca todos os membros sem aparecer o @. |
| `.tmparar` `.tmexcluir` | Interrompe a transmissão ou tira um grupo da lista. |
| `.divdono` | Agenda divulgações com mídia em rodízio, um item por dia. |
| `.tmmsem` | Marca todo mundo e envia a mensagem pura, sem cabeçalho nem enfeite. |
| `.modelostm` | Treze visuais para a transmissão, com prévia e botão para escolher. |

</details>

<details>
  <summary><strong>👑 Dono e sistema (26)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| `.atualizar` | Atualiza direto do GitHub mantendo sessão, dados e configurações. |
| Nota de atualização | Depois de atualizar, chega uma capa com a versão e a nota completa de tudo que mudou. |
| `.enviarnovidades` | Envia a capa e a nota para todos os grupos marcando todos, com prévia e confirmação. |
| Aviso de versão nova | O bot confere o GitHub a cada 1 segundo e avisa o dono na hora, com botão ATUALIZAR. |
| `.sugestao <ideia>` | Qualquer pessoa manda uma ideia; o dono recebe com o nome, grupo e botões aprovar/recusar. |
| `.sugestoes` | Dono vê as ideias pendentes, aprova ou recusa com recado; quem sugeriu é avisado. |
| `.novidades` | Qualquer pessoa vê a capa e a nota curtinha da versão atual; `.novidades 10.30.0` mostra a daquela versão. |
| `enviar-github.bat` | Envia a atualização para o GitHub e bloqueia se a apikey estiver preenchida. |
| `.backup` `.backupdados` | Backup completo com sessão ou só dos dados, no seu privado. |
| `.status` `.logs` | Conexão, quedas, fila, memória, versão do WhatsApp e erros recentes. |
| `.painelweb on` | Painel no navegador (e no celular) com status ao vivo, grupos, transmissão, modelos, usuários, estatísticas, console e configurações. |
| `.permsub @user tm` | Libera comandos específicos para cada subdono. |
| `.manutencao on` | Só o dono usa comandos; os outros recebem aviso. |
| `.gruposinativos` | Avisa grupos parados e sai com sua confirmação. |
| `.economia on/off` | Modo leve para PC fraco: menos processamento e vídeos em 480p. |
| `.limitecmd` | Limita cada pessoa a poucos comandos seguidos, evitando flood. |
| `.dependencias` | Mostra e instala sozinho FFmpeg, yt-dlp e demais programas. |
| `.beta on/off` | Comandos novos funcionam só nos grupos de teste antes de liberar. |
| `.limitediario <n>` | Limite de comandos por dia para quem é grátis; premium não tem limite. |
| `.relatoriosemanal` | Todo domingo às 20h chega no PV um resumo da semana do bot. |
| `.oquemudou` | Botão na capa da nota mostra tudo o que mudou na versão. |
| `.sugestoes feita <nº>` | Marca a sugestão como adicionada e avisa quem deu a ideia. |
| `.block` | Bloqueia alguém de usar o bot por minutos, horas, dias, meses, anos ou para sempre, com botões. |
| `.desblock` `.bloqueados` | Lista quem está bloqueado e quanto falta; libera com um toque. |
| `.menucanal` | 223 comandos para controlar canais pelo privado do bot: postar, agendar, IA, enquetes e números. |
| `.atualizar auto on/off` | Com auto ligado, versão nova no GitHub é instalada sozinha e chega a nota. |

</details>

<details>
  <summary><strong>🔧 Correções e estabilidade (10)</strong></summary>

<br>

| Comando | Como funciona |
|---|---|
| Menções (@) | Toda marcação usa o número certo da pessoa; o @ fica azul com o nome, nunca em branco. |
| Mensagens atrasadas | Depois de muito tempo desligado, o bot pede os lotes e volta a responder rápido. |
| Terminal limpo | O aviso de mensagens atrasadas não fica mais repetindo para sempre. |
| Figurinhas nítidas | Mede o vídeo inteiro e prioriza 512 px antes de reduzir qualidade. |
| Som do tovideo | O som das figurinhas fica guardado sete dias, mesmo reiniciando o bot. |
| Mídia fora do ar | Link de foto ou GIF quebrado não derruba comando; envia só o texto. |
| Conexão | Quedas 403, 408 e 503 tratadas com espera certa, sem apagar a sessão. |
| Configurações mantidas | Instalar o zip por cima não apaga suas configurações nem o banner. |
| Avisos de erro | Erro em comando chega no privado do dono com quem usou e onde. |
| Fila de pesados | No máximo dois comandos pesados por vez; os outros aguardam na fila. |

</details>

<!-- NOVIDADES:FIM -->

---

## ⚔️ Sobre o ASTA MD

O **ASTA MD** é uma versão modificada e ampliada da **[Nazuna Bot](https://github.com/DevTokyo2/nazuna)**, mantida por **★彡 GEOVANE MD 彡★**.

A Nazuna foi criada pelo **[Hiudy](https://github.com/hiudyy)** e hoje é mantida pelo **[DevTokyo](https://github.com/DevTokyo2)**. O ASTA MD parte dessa base e adiciona figurinhas com som, menu com botões, transmissões completas, novos comandos de figurinha, visualização única e muito mais, com tema masculino inspirado no Asta (Black Clover ⚔️).

Este repositório é **público e open source**. O ASTA MD **não é a versão oficial da Nazuna** — para a Nazuna original, acesse o [repositório do DevTokyo](https://github.com/DevTokyo2/nazuna).

> ⚔️ *Desistir não é o meu tipo de magia!*

---

## 📊 O Legado em Números

<div align="center">

| Métrica | Valor |
|---------|-------|
| 🏷️ Versão atual | ![Versão](https://img.shields.io/badge/v10.49.0-blue?style=flat-square) |
| 🧩 Comandos | ![Comandos](https://img.shields.io/badge/1440_comandos_(2902_com_atalhos)-brightgreen?style=flat-square) |
| ⭐ Estrelas | ![Stars](https://img.shields.io/github/stars/geovanesouzx/asta-md?style=flat-square&color=yellow) |
| 🍴 Forks | ![Forks](https://img.shields.io/github/forks/geovanesouzx/asta-md?style=flat-square&color=blue) |
| 📝 Commits | ![Commits](https://img.shields.io/github/commit-activity/t/geovanesouzx/asta-md?style=flat-square&color=purple) |
| 💾 Tamanho do Repo | ![Size](https://img.shields.io/github/repo-size/geovanesouzx/asta-md?style=flat-square&color=orange) |
| 🕒 Última atualização | ![Last commit](https://img.shields.io/github/last-commit/geovanesouzx/asta-md?style=flat-square&color=lightgrey) |
| 🌐 Linguagem Principal | ![Language](https://img.shields.io/github/languages/top/geovanesouzx/asta-md?style=flat-square&color=teal) |
| 🧬 Projeto base | [![Nazuna](https://img.shields.io/github/stars/DevTokyo2/nazuna?style=flat-square&label=Nazuna&color=8A2BE2)](https://github.com/DevTokyo2/nazuna) |

</div>

<p align="center">
  <img src="https://count.getloli.com/@asta-md?name=asta-md&theme=booru-lewd&padding=8&offset=0&align=top&scale=2&pixelated=1&darkmode=1" alt="Visitas" />
  <br/>
  <sub>Total de visitas ao repositório</sub>
</p>

---

## 📋 Todos os Comandos

<p align="center">
  <img src="https://img.shields.io/badge/TOTAL-1440_COMANDOS-brightgreen?style=for-the-badge" alt="1440 comandos" />
  <img src="https://img.shields.io/badge/COM_ATALHOS-2902-blue?style=for-the-badge" alt="2902 com atalhos" />
</p>

> 🔢 O ASTA MD tem **1.440 comandos** — ou **2.902** contando os atalhos (ex.: `.b` = `.ban`).
> O prefixo padrão é `.` (no seu bot pode ser outro). Mandando um comando sem nada, o bot explica pra que serve e como usar.

<div align="center">

| Categoria | Comandos |
|-----------|:--------:|
| 🎨 Figurinhas | 48 |
| 📥 Downloads | 22 |
| 🎮 Jogos e Brincadeiras | 403 |
| 👥 Membros | 39 |
| 🧰 Ferramentas | 48 |
| 🎚️ Áudio e Vídeo | 45 |
| 🎞️ Edições | 6 |
| 🖌️ Logos | 38 |
| 🗡️ RPG e Economia | 125 |
| 🛡️ Administração | 154 |
| 👑 Dono | 177 |
| 📡 Canais | 112 |
| ➕ Mais comandos da v10.40 (veja abaixo) | 223 |
| **TOTAL** | **1440** |

</div>

<details>
  <summary><strong>🎨 Figurinhas (47)</strong></summary>

<br>

`.s` · `.sc` · `.squadrado` · `.scorte` · `.sfundo` · `.sl` · `.ssom` · `.sticker2` · `.autofigu` · `.stexto` · `.figsrecentes` · `.ssoff` · `.scoff` · `.sqoff` · `.scorteoff` · `.sfundooff` · `.sloff` · `.s2off` · `.sefeitooff` · `.revelar` · `.somfig` · `.sefeito` · `.svoz` · `.trocarsom` · `.sfala` · `.emojimix` · `.ttp` · `.attp` · `.brat` · `.bratvid` · `.qc` · `.rgtake` · `.take` · `.rename` · `.toimg` · `.tovideo` · `.pack` · `.topfig` · `.figurinhas` · `.figualeatoria` · `.soundinfo` · `.slote` · `.sanimar` · `.smeme` · `.sremix` · `.packgp` · `.low`

</details>

<details>
  <summary><strong>📥 Downloads (22)</strong></summary>

<br>

`.baixar` · `.baixaraudio` · `.autobaixar` · `.play` · `.play2` · `.spotify` · `.soundcloud` · `.letra` · `.playvid` · `.tiktok` · `.instagram` · `.igstory` · `.facebook` · `.twitter` · `.kwai` · `.pinterest` · `.gdrive` · `.mediafire` · `.playlist` · `.cortar` · `.meusdownloads` · `.fila`

</details>

<details>
  <summary><strong>🎮 Jogos e Brincadeiras (392)</strong></summary>

<br>

`.duelo` · `.torneio` · `.adivinha` · `.forcaanime` · `.quemdisse` · `.quizanime` · `.quizrank` · `.pet` · `.lojinha` · `.meuperfil` · `.jogodavelha` · `.connect4` · `.uno` · `.batalhanaval` · `.dueloquiz` · `.digitar` · `.forca` · `.wordle` · `.anagrama` · `.stop` · `.memoria` · `.quiz` · `.cacapalavras` · `.eununca` · `.vab` · `.chance` · `.quando` · `.sorte` · `.sn` · `.ppt` · `.suicidio` · `.brincadeira` · `.namorar` · `.casar` · `.casal` · `.shipo` · `.relacionamento` · `.casais` · `.terminar` · `.trair` · `.historicotraicao` · `.conselho` · `.conselhobiblico` · `.cantada` · `.piada` · `.charada` · `.motivacional` · `.elogio` · `.reflexao` · `.fato` · `.abraco` · `.beijo` · `.cafune` · `.tapa` · `.soco` · `.chute` · `.morder` · `.lamber` · `.tomate` · `.explodir` · `.matar` · `.beijob` · `.tapar` · `.sexo` · `.surubao` · `.goza` · `.mamar` · `.gay` · `.burro` · `.inteligente` · `.otaku` · `.fiel` · `.infiel` · `.corno` · `.gado` · `.gostoso` · `.feio` · `.rico` · `.pobre` · `.pirocudo` · `.nazista` · `.ladrao` · `.safado` · `.vesgo` · `.bebado` · `.machista` · `.homofobico` · `.racista` · `.chato` · `.sortudo` · `.azarado` · `.forte` · `.fraco` · `.pegador` · `.otario` · `.macho` · `.bobo` · `.nerd` · `.preguicoso` · `.trabalhador` · `.brabo` · `.lindo` · `.malandro` · `.simpatico` · `.engracado` · `.charmoso` · `.misterioso` · `.carinhoso` · `.humilde` · `.desumilde` · `.ciumento` · `.corajoso` · `.covarde` · `.esperto` · `.talarico` · `.chorao` · `.brincalhao` · `.bolsonarista` · `.petista` · `.comunista` · `.lulista` · `.traidor` · `.bandido` · `.cachorro` · `.vagabundo` · `.pilantra` · `.mito` · `.padrao` · `.comedia` · `.psicopata` · `.fortao` · `.global` · `.independente` · `.infantil` · `.inseguro` · `.introvertido` · `.irresponsavel` · `.lider` · `.liberal` · `.local` · `.maduro` · `.magrelo` · `.moderno` · `.nervoso` · `.offline` · `.online` · `.otimista` · `.patriotico` · `.pessimista` · `.pratico` · `.programador` · `.rainha` · `.realista` · `.religioso` · `.responsavel` · `.romantico` · `.rural` · `.saudavel` · `.seguidor` · `.serio` · `.social` · `.solitario` · `.sonhador` · `.supersticioso` · `.tecnologico` · `.tradicional` · `.urbano` · `.viajante` · `.visionario` · `.zueiro` · `.billionario` · `.gamer` · `.poderoso` · `.vencedor` · `.senhor` · `.lesbica` · `.burra` · `.corna` · `.gostosa` · `.feia` · `.rica` · `.bucetuda` · `.ladra` · `.safada` · `.vesga` · `.bebada` · `.homofobica` · `.chata` · `.sortuda` · `.azarada` · `.fraca` · `.pegadora` · `.otaria` · `.boba` · `.preguicosa` · `.trabalhadora` · `.braba` · `.linda` · `.malandra` · `.simpatica` · `.engracada` · `.charmosa` · `.misteriosa` · `.carinhosa` · `.ciumenta` · `.corajosa` · `.esperta` · `.talarica` · `.chorona` · `.brincalhona` · `.traidora` · `.bandida` · `.cachorra` · `.vagabunda` · `.ateia` · `.aventureira` · `.bagunceira` · `.calma` · `.caseira` · `.cetica` · `.confiante` · `.conservadora` · `.cosmopolita` · `.criativa` · `.dependente` · `.digital` · `.dorminhoca` · `.doente` · `.economica` · `.estudiosa` · `.extrovertida` · `.fofoqueira` · `.fortona` · `.gastadora` · `.insegura` · `.introvertida` · `.madura` · `.magrela` · `.moderna` · `.nervosa` · `.patriotica` · `.pratica` · `.programadora` · `.religiosa` · `.romantica` · `.sedentaria` · `.seguidora` · `.seria` · `.solitaria` · `.sonhadora` · `.supersticiosa` · `.tecnologica` · `.urbana` · `.vencedora` · `.visionaria` · `.zueira` · `.bilionaria` · `.poderosa` · `.senhora` · `.rankgay` · `.rankburro` · `.rankinteligente` · `.rankotaku` · `.rankfiel` · `.rankinfiel` · `.rankcorno` · `.rankgado` · `.rankgostoso` · `.rankrico` · `.rankpobre` · `.rankforte` · `.rankpegador` · `.rankmacho` · `.ranknerd` · `.ranktrabalhador` · `.rankbrabo` · `.ranklindo` · `.rankmalandro` · `.rankengracado` · `.rankcharmoso` · `.rankvisionario` · `.rankpoderoso` · `.rankvencedor` · `.ranklesbica` · `.rankburra` · `.rankcorna` · `.rankgada` · `.rankgostosa` · `.rankrica` · `.rankpegadora` · `.ranktrabalhadora` · `.rankbraba` · `.ranklinda` · `.rankmalandra` · `.rankengracada` · `.rankcharmosa` · `.rankvisionaria` · `.rankpoderosa` · `.rankvencedora` · `.modobn` `.minado` · `.adivinhaanime` · `.apostacorrida` · `.tesouro` · `.pegar` · `.vod` · `.caraoucoroa` · `.roletarussa` · `.euamor` · `.interesses` · `.saudebrincadeira` · `.frasedeamor` · `.frasebonita` · `.frasecriativas` · `.ansiedade` · `.deboche` · `.indiretas` · `.raiva` · `.recado` · `.euamor_amigos` · `.euamor_animais` · `.euamor_artes` · `.euamor_aventura` · `.euamor_cachorro` · `.euamor_carro` · `.euamor_chocolate` · `.euamor_chuva` · `.euamor_ciencia` · `.euamor_comida` · `.euamor_cozinhar` · `.euamor_esporte` · `.euamor_familia` · `.euamor_festas` · `.euamor_filmes` · `.euamor_flor` · `.euamor_futebol` · `.euamor_gato` · `.euamor_livros` · `.euamor_mae` · `.euamor_musica` · `.euamor_natureza` · `.euamor_novelas` · `.euamor_pai` · `.euamor_pizza` · `.euamor_sol` · `.euamor_series` · `.euamor_teatro` · `.euamor_tecnologia` · `.euamor_viagens` · `.interesses_aeroporto` · `.interesses_academia` · `.interesses_biblioteca` · `.interesses_casa` · `.interesses_cinema` · `.interesses_curso` · `.interesses_estadio` · `.interesses_escola` · `.interesses_festa` · `.interesses_hospital` · `.interesses_livraria` · `.interesses_museu` · `.interesses_onibus` · `.interesses_parque` · `.interesses_praia` · `.interesses_restaurante` · `.interesses_rua` · `.interesses_shopping` · `.interesses_supermercado` · `.interesses_trabalho` · `.saude_alimentacao_saudavel` · `.saude_cardiovascular` · `.saude_condicionamento_fisico` · `.saude_digestiva` · `.saude_equilibrio_emocional` · `.saude_exercicios_diarios` · `.saude_flexibilidade` · `.saude_geral` · `.saude_hidratacao` · `.saude_imunologica` · `.saude_mental` · `.saude_mental_trabalho` · `.saude_muscular` · `.saude_ossea` · `.saude_relacionamentos` · `.saude_relaxamento` · `.saude_respiratoria` · `.saude_rotina_sono` · `.saude_energia_fisica` · `.bandeira` · `.emojigame` · `.missaodiaria` · `.temporada`

</details>

<details>
  <summary><strong>👥 Membros (39)</strong></summary>

<br>

`.podio` · `.apresentar` · `.perfil` · `.meustatus` · `.registrar` · `.meuregistro` · `.afk` · `.voltei` · `.mention` · `.ping` · `.statusbot` · `.statusgp` · `.regras` · `.resumo` · `.resumir` · `.agendados` · `.aniversario` · `.cargos` · `.zipbot` · `.gitbot` · `.rankativo` · `.rankinativo` · `.totalcmd` · `.topcmd` · `.conquistas` · `.caixa` · `.presente` · `.inv` · `.rep` · `.toprep` · `.denunciar` · `.denuncias` · `.roles` · `.role.vou` · `.role.nvou` · `.role.confirmados` · `.novidades` · `.sugestao` · `.maisusados`

</details>

<details>
  <summary><strong>🧰 Ferramentas (48)</strong></summary>

<br>

`.comousar` · `.tradutor` · `.tts` · `.transcrever` · `.calc` · `.hora` · `.clima` · `.qrcode` · `.lerqr` · `.ssweb` · `.encurtalink` · `.upload` · `.verificar` · `.removebg` · `.gerarnick` · `.nota` · `.notas` · `.lembrete` · `.meuslembretes` · `.apagalembrete` · `.horoscopo` · `.signos` · `.estatisticas` `.cotacao` · `.dolar` · `.euro` · `.btc` · `.dinextenso` · `.bhaskara` · `.raizquadrada` · `.gerarsenha` · `.cep` · `.ddd` · `.feriados` · `.validarcpf` · `.validarcnpj` · `.encurtar` · `.tagme` · · `.hd` · `.fullhd` · `.filtro` · `.colagem` · `.recortar` · `.restaurar` · `.resumirlink` · `.corrigir` · `.traduzirfig` · `.oquemudou`

</details>

<details>
  <summary><strong>🎚️ Áudio e Vídeo (45)</strong></summary>

<br>

`.cortarvideo` · `.tomp3` · `.videorapido` · `.videolento` · `.videoreverso` · `.videoloop` · `.videomudo` · `.pretoebranco` · `.sepia` · `.espelhar` · `.rotacionar` · `.rmbg` · `.upscale` · `.cortaraudio` · `.velocidade` · `.normalizar` · `.vozmenino` · `.vozmulher` · `.vozhomem` · `.vozcrianca` · `.vozgrave` · `.vozrapida` · `.vozlenta` · `.vozeco` · `.vozcaverna` · `.bass` · `.bass2` · `.bass3` · `.bassbn` · `.grave` · `.aumentarvolume` · `.equalizar` · `.overdrive` · `.pitch` · `.lowpass` · `.audiorapido` · `.audiolento` · `.audioreverso` · `.reverb` · `.eco` · `.chorus` · `.phaser` · `.flanger` · `.tremolo` · `.vibrato`

</details>

<details>
  <summary><strong>🎞️ Edições (6)</strong></summary>

<br>

`.jornal` · `.cinema` · `.blackwhite` · `.desfoque` · `.wojakreaction` · `.camera`

</details>

<details>
  <summary><strong>🖌️ Logos (38)</strong></summary>

<br>

`.amongus` · `.royal` · `.mascotemetal` · `.firework` · `.summerbeach` · `.cloudsky` · `.techstyle` · `.watercolor` · `.ligatures` · `.graffitistyle` · `.frozen` · `.colorful` · `.balloon` · `.multicolor` · `.metal` · `.doubleexposure` · `.mascoteneon` · `.eraser` · `.america` · `.snow` · `.sunset` · `.halloween` · `.blood` · `.hallobat` · `.cemiterio` · `.ffavatar` · `.vintage3d` · `.hollywood` · `.glitch` · `.galaxy` · `.glossy` · `.dragonfire` · `.pubgavatar` · `.comics` · `.pornhub` · `.avengers` · `.marvel` · `.deadpool`

</details>

<details>
  <summary><strong>🗡️ RPG e Economia (125)</strong></summary>

<br>

`.perfilrpg` · `.carteira` · `.equipamentos` · `.missoes` · `.toprpg` · `.rankglobal` · `.ranklvl` · `.meustats` · `.evoluir` · `.prestige` · `.streak` · `.reivindicar` · `.speedup` · `.boost` · `.diario` · `.dep` · `.sacar` · `.pix` · `.doar` · `.loja` · `.comprar` · `.vender` · `.vagas` · `.emprego` · `.demitir` · `.habilidades` · `.desafiosemanal` · `.desafiomensal` · `.investir` · `.sell` · `.propriedades` · `.cprop` · `.cprops` · `.tributos` · `.work` · `.mine` · `.fish` · `.caçar` · `.coletar` · `.colher` · `.explore` · `.plantar` · `.plantacao` · `.sementes` · `.cook` · `.receitas` · `.ingredientes` · `.eat` · `.vendercomida` · `.dados` · `.coinflip` · `.crash` · `.slots` · `.apostar` · `.roleta` · `.blackjack` · `.corrida` · `.loteria` · `.leilao` · `.topriqueza` · `.duelrpg` · `.arena` · `.assaltar` · `.crime` · `.guerra` · `.desafio` · `.masmorra` · `.bossrpg` · `.eventos` · `.dungeon` · `.class` · `.forge` · `.enchant` · `.dismantle` · `.reparar` · `.materiais` · `.precos` · `.casa` · `.auction` · `.mercado` · `.listar` · `.cmerc` · `.meusan` · `.cancelar` · `.divorciar` · `.abracarrpg` · `.beijarrpg` · `.baterrpg` · `.proteger` · `.familia` · `.arvore` · `.adotaruser` · `.deserdar` · `.vote` · `.criarcla` · `.cla` · `.convidar` · `.expulsar` · `.aceitarconvite` · `.recusarconvite` · `.rmconvite` · `.sair` · `.pets` · `.adotar` · `.feed` · `.train` · `.evolve` · `.petbattle` · `.petbet` · `.renamepet` · `.equippet` · `.unequippet` · `.lojapremium` · `.comprarpremium` · `.rpgadd` · `.rpgremove` · `.rpgsetlevel` · `.rpgadditem` · `.rpgremoveitem` · `.rpgresetplayer` · `.rpgresetglobal` · `.rpgstats` · `.modorpg` · `.boss` · `.atacar`

</details>

<details>
  <summary><strong>🛡️ Administração (149)</strong></summary>

<br>

`.ban` · `.add` · `.ban2` · `.bangeral` · `.inativos` · `.promover` · `.rebaixar` · `.punir` · `.mutar` · `.mute` · `.desmute` · `.mute2` · `.desmute2` · `.adv` · `.rmadv` · `.listadv` · `.roletaban` · `.bam` · `.setbammsg` · `.blockuser` · `.unblockuser` · `.listblocksgp` · `.addblacklist` · `.delblacklist` · `.listblacklist` · `.blockcmd` · `.unblockcmd` · `.bemvindo` · `.bemvindo2` · `.legendabv` · `.fotobv` · `.set-fotobv` · `.set-bannerbv` · `.rmfotobv` · `.bvcard` · `.bvfig` · `.bvbotoes` · `.verificarnovato` · `.regrasaceite` · `.addregra` · `.delregra` · `.saida` · `.legendasaiu` · `.fotosaiu` · `.rmfotosaiu` · `.solicitacoes` · `.aprovar` · `.recusarsolic` · `.marcar` · `.hidetag` · `.del` · `.limpar` · `.nomegp` · `.descgrupo` · `.fotogrupo` · `.linkgp` · `.grupo` · `.opengp` · `.modonoturno` · `.automsg` · `.limitmessage` · `.dellimitmessage` · `.banghost` · `.setprefix` · `.fotomenugrupo` · `.infoperso` · `.agendar` · `.desagendar` · `.enquete` · `.votacao` · `.evento` · `.sorteio` · `.sorteiobotao` · `.figdia` · `.rankingsemanal` · `.role.criar` · `.role.alterar` · `.role.excluir` · `.anticategoria` · `.antilinkgp` · `.antilinkcanal` · `.antilinkhard` · `.antilinksoft` · `.antilinkpro` · `.linkspermitidos` · `.antifig` · `.antiflood` · `.antidoc` · `.antiloc` · `.antibtn` · `.antistickerplus` · `.antiporn` · `.antistatus` · `.antitoxic` · `.antipalavra` · `.x9` · `.wladd` · `.wl.remove` · `.wl.lista` · `.atividade` · `.checkativo` · `.limparrank` · `.resetrank` · `.mantercontador` · `.addmod` · `.delmod` · `.listmods` · `.grantmodcmd` · `.revokemodcmd` · `.listmodcmds` · `.parcerias` · `.addparceria` · `.delparceria` · `.modoparceria` · `.addautoadm` · `.addautoadmidia` · `.listautoadm` · `.delautoadm` · `.autorespostas` · `.autorepo` · `.modolite` · `.soadm` · `.autodl` · `.autosticker` · `.autotranscrever` · `.assistente` · `.assistentevoz` · `.minmessage` · `.cmdlimit` `.antiimg` · `.antivideo` · `.antiaudio` · `.anticontato` · `.anticatalogo` · `.antigringo` · `.rankddd` · `.mutados` · `.advs` · · `.legendabvmodelos` · `.registrargp` · `.desregistrargp` · `.termosgrupo` · `.painelgp` · `.antispamgp` · `.regrasprimeira` · `.relatoriogp` · `.backupgp` · `.restaurargp` · `.memoriagp` · `.saidamodelo`

</details>

<details>
  <summary><strong>👑 Dono (173)</strong></summary>

<br>

`.atualizar` · `.reiniciar` · `.status` · `.logs` · `.avisos` · `.manutencao` · `.painelweb` · `.backup` · `.bvpadrao` · `.ytdlp` · `.dependencias` · `.economia` · `.backupdados` · `.backupsemanal` · `.limitecmd` · `.instalarfundo` · `.figfps` · `.menubotoes` · `.testebotoes` · `.formatobotoes` · `.tutorial` · `.addsubdono` · `.delsubdono` · `.listasubdonos` · `.permsub` · `.registropv` · `.registromodelo` · `.registrados` · `.desregistrar` · `.addpremium` · `.delpremium` · `.listprem` · `.resetgold` · `.tm` · `.tmm` · `.tmparar` · `.tmexcluir` · `.tmincluir` · `.tmexcluidos` · `.tmprevia` · `.tmcanal` · `.tmavisos` · `.tmconfig` · `.tm2` · `.statustm` · `.inscrevertm` · `.divdono` · `.divdonomidia` · `.prefixo` · `.nomebot` · `.nomedono` · `.numerodono` · `.fotobot` · `.fotomenu` · `.videomenu` · `.audiomenu` · `.lermais` · `.configcmdnotfound` · `.setcmdmsg` · `.personalizargrupo` · `.designmenu` · `.resetdesign` · `.setheader` · `.settitulo` · `.setitem` · `.setborda` · `.setbordameio` · `.setbordafim` · `.setseparador` · `.setpersonalidade` · `.criarpers` · `.novapers` · `.addauto` · `.addautomidia` · `.listauto` · `.delauto` · `.addreact` · `.listreact` · `.delreact` · `.addnopref` · `.listnopref` · `.delnopref` · `.addcmd` · `.addcmdmidia` · `.listcmd` · `.delcmd` · `.testcmd` · `.addcmd-subdono` · `.removecmd-subdono` · `.listcmd-subdono` · `.addalias` · `.listalias` · `.delalias` · `.addblackglobal` · `.listblackglobal` · `.rmblackglobal` · `.cmdlimitar` · `.cmddeslimitar` · `.cmdlimites` · `.modoaluguel` · `.addaluguel` · `.gerarcod` · `.listaraluguel` · `.listaluguel` · `.infoaluguel` · `.estenderaluguel` · `.removeraluguel` · `.limparaluguel` · `.dayfree` · `.setdiv` · `.divulgar` · `.addindicacao` · `.delindicacao` · `.topindica` · `.addsubbot` · `.removesubbot` · `.listarsubbots` · `.conectarsubbot` · `.gerarcodigo` · `.addcmdvip` · `.removecmdvip` · `.listcmdvip` · `.togglecmdvip` · `.statsvip` · `.infovip` · `.menuvip` · `.entrar` · `.sairgp` · `.gruposinativos` · `.seradm` · `.sermembro` · `.listagp` · `.bangp` · `.unbangp` · `.listbangp` · `.blockcmdg` · `.unblockcmdg` · `.blockuserg` · `.unblockuserg` · `.listblocks` · `.antibanmarcar` · `.antipv` · `.antipv2` · `.antipv3` · `.antipv4` · `.antipvmsg` · `.antispamcmd` · `.modoliteglobal` · `.msgprefix` · `.viewmsg` · `.cases` · `.getcase` · `.iaclear` · `.limpardb` · `.limparrankg` · `.reviverqr` · `.nuke` · `.registrogrupo` · `.gruposregistrados` · `.registrogrupomodelo` · `.aprovargp` · `.recusargp` · `.temabot` · `.enviarnovidades` · `.sugestoes` · `.modelostm` · `.tmmsem` · `.beta` · `.limitediario` · `.relatoriosemanal` · `.block` · `.desblock` · `.bloqueados`

</details>

<details>
  <summary><strong>📡 Canais (112)</strong></summary>

<br>

`.menucanal` · `.canais` · `.addcanal` · `.delcanal` · `.usarcanal` · `.canalativo` · `.canalinfo` · `.canallink` · `.canalid` · `.canalnome` · `.canaldesc` · `.canalfoto` · `.canalsemfoto` · `.canalseguir` · `.canaldeixar` · `.canalmutar` · `.canaldesmutar` · `.canalseguidores` · `.canaladmins` · `.canalcriar` · `.canalapagar` · `.canaldono` · `.canalrebaixar` · `.canalstatus` · `.canalbuscar` · `.canalconvidar` · `.canalreset` · `.comousarcanal` · `.cpost` · `.cfoto` · `.cvideo` · `.caudio` · `.cvoz` · `.cgif` · `.cfig` · `.cdoc` · `.clink` · `.cencaminhar` · `.cenquete` · `.cenquetemulti` · `.ccontato` · `.cprevia` · `.cconfirmar` · `.cdescartar` · `.crascunho` · `.crepetir` · `.ctodos` · `.cmodelo` · `.cfonte` · `.cestilo` · `.cestilos` · `.cassinatura` · `.csemassinatura` · `.crodape` · `.csemrodape` · `.cemojiauto` · `.ctitulo` · `.clinkfim` · `.cconfig` · `.cpadrao` · `.cagendar` · `.cagendarem` · `.cagendados` · `.cdesagendar` · `.climparagenda` · `.cdiario` · `.cdiarios` · `.cdeldiario` · `.csemanal` · `.csemanais` · `.cdelsemanal` · `.cautopost` · `.cautoposts` · `.cdelautopost` · `.cagendaria` · `.cpausar` · `.cretomar` · `.cespelho` · `.cespelhos` · `.cdelespelho` · `.cfilapost` · `.chorario` · `.cultimas` · `.creagir` · `.creagirtodas` · `.cdesreagir` · `.cautoreagir` · `.cviews` · `.creacoes` · `.ctop` · `.crelatorio` · `.cestatisticas` · `.chistorico` · `.clerpost` · `.cseguidoreshist` · `.cmonitorar` · `.cia` · `.creescrever` · `.cresumir` · `.ctraduzir` · `.chashtags` · `.ctitulos` · `.cideias` · `.cmelhorar` · `.cencurtar` · `.cexpandir` · `.cemojis` · `.ccorrigir` · `.cpronto` · `.choroscopo` · `.cenqueteia` · `.cenquetequiz`

</details>

<details>
  <summary><strong>➕ Mais comandos da v10.40 (223)</strong></summary>

<br>

Cada um faz uma coisa; a opção vai depois do nome. Sem opção, o bot mostra a lista.

**🎨 FIGURINHAS** (14)

- `.scor <cor>` — figurinha tingida de uma cor
- `.sborda <cor>` — figurinha com borda colorida
- `.sfundocor <cor>` — figurinha com fundo colorido
- `.sforma <formato> [cor]` — figurinha em formato (coração, estrela...) com borda opcional
- `.sfiltro <filtro>` — figurinha com filtro (pb, sépia, desfoque, pixel...)
- `.sgrad <tema>` — figurinha com degradê por cima
- `.sduo <tema>` — figurinha em duas cores
- `.smoldura <tipo>` — figurinha com moldura (polaroid, filme, TV...)
- `.sleg <cima|meio|baixo> <texto>` — figurinha com legenda de meme
- `.svfx <efeito>` — figurinha animada com efeito (vídeo ou GIF)
- `.ttpcor <cor> <texto>` — figurinha de texto colorida
- `.ttpestilo <estilo> <texto>` — figurinha de texto com estilo (neon, fogo, balão...)
- `.ttpfonte <fonte> <texto>` — figurinha de texto com outra fonte
- `.ttpgrad <tema> <texto>` — figurinha de texto em degradê

**🖼️ EDIÇÕES DE FOTO** (15)

- `.fotocor <cor>` — foto tingida de uma cor
- `.fotoborda <cor>` — foto com borda colorida
- `.fotofiltro <filtro>` — foto com filtro (pb, sépia, desenho, pixel...)
- `.fotoforma <formato> [cor]` — recorta a foto em formato (coração, estrela...)
- `.fotograd <tema>` — foto com degradê por cima
- `.fotoduo <tema>` — foto em duas cores
- `.fotomoldura <tipo>` — foto com moldura (polaroid, quadro, neon...)
- `.fototamanho <tamanho>` — recorta no tamanho certo (story, capa do YouTube...)
- `.fotoencaixe <tamanho>` — encaixa a foto no tamanho sem cortar
- `.fotoleg <cima|meio|baixo> <texto>` — escreve um texto na foto
- `.fotocard <cor> <texto>` — cria uma imagem de texto com fundo colorido
- `.fotocardgrad <tema> <texto>` — imagem de texto com fundo em degradê
- `.fotozoom <1.2 a 5>` — zoom no centro da foto
- `.fotogirar <graus>` — gira a foto em qualquer ângulo
- `.fotocantos <pixels>` — arredonda os cantos da foto

**🎚️ ÁUDIO E VÍDEO** (11)

- `.efeito <efeito> [nível]` — efeito no áudio (nightcore, bass 10, eco 3, tommais 2...)
- `.vsom <efeito> [nível]` — o mesmo efeito, mas no som de um vídeo
- `.vfx <efeito>` — efeito no vídeo (reverso, boomerang, glitch, vhs...)
- `.paraformato <formato>` — converte áudio/vídeo para mp3, ogg, wav, flac...
- `.vtamanho <tamanho>` — deixa o vídeo no tamanho certo (story, quadrado...)
- `.vprimeiros <segundos>` — só os primeiros segundos do vídeo
- `.vultimos <segundos>` — só os últimos segundos do vídeo
- `.vfps <quadros>` — muda os quadros por segundo do vídeo
- `.vqualidade <144 a 1080>` — muda a resolução do vídeo
- `.vmudo` — tira o som do vídeo
- `.vcor <cor>` — deixa o vídeo com um tom de cor

**🖌️ LOGOS** (13)

- `.logoneon [cor] <texto>` — logo estilo neon (cor opcional no começo)
- `.logogradiente [cor] <texto>` — logo estilo degradê (cor opcional no começo)
- `.logocontorno [cor] <texto>` — logo estilo contorno (cor opcional no começo)
- `.logosombra [cor] <texto>` — logo estilo sombra longa (cor opcional no começo)
- `.logotresd [cor] <texto>` — logo estilo 3d (cor opcional no começo)
- `.logometal [cor] <texto>` — logo estilo metálico (cor opcional no começo)
- `.logovidro [cor] <texto>` — logo estilo vidro (cor opcional no começo)
- `.logoretro [cor] <texto>` — logo estilo retrô anos 80 (cor opcional no começo)
- `.logoglitch [cor] <texto>` — logo estilo glitch (cor opcional no começo)
- `.logoassinatura [cor] <texto>` — logo estilo assinatura (cor opcional no começo)
- `.logocaixa [cor] <texto>` — logo estilo caixa (cor opcional no começo)
- `.logocarimbo [cor] <texto>` — logo estilo carimbo (cor opcional no começo)
- `.logoplaca [cor] <texto>` — logo estilo placa (cor opcional no começo)

**💎 VIP** (2)

- `.wallpaper <padrão> [cor] [texto] [pc]` — papel de parede (12 padrões × 40 cores)
- `.wallgrad <tema> [texto] [pc]` — papel de parede em degradê

**🛡️ ADMINISTRAÇÃO** (24)

- `.antitipo <tipo> [on/off]` — apaga um tipo de mensagem (foto, áudio, figurinha...)
- `.antisite <site> [on/off]` — apaga links de um site (YouTube, TikTok, apostas...)
- `.antipais <país> [on/off]` — remove números de um país
- `.membrosddd <ddd>` — lista quem é de um DDD
- `.fecharas <hh:mm> [off]` — fecha o grupo todo dia nesse horário
- `.abriras <hh:mm> [off]` — abre o grupo todo dia nesse horário
- `.fecharpor <tempo>` — fecha agora e abre sozinho depois (ex.: 30m, 2h)
- `.mutarpor <tempo> @pessoa` — muta a pessoa por um tempo (apaga as mensagens dela)
- `.modolento <segundos|off>` — cada pessoa só manda 1 mensagem a cada X segundos
- `.limitemsg <n|off>` — máximo de mensagens por minuto por pessoa
- `.limitecar <n|off>` — máximo de letras por mensagem
- `.antirepetir <n|off>` — apaga quem repetir a mesma mensagem X vezes
- `.palavrabloq <palavra>` — proíbe uma palavra no grupo
- `.palavralib <palavra>` — libera uma palavra proibida
- `.palavrasbloq` — lista as palavras proibidas
- `.protecoesextras` — mostra as proteções extras ligadas
- `.limparprotecoes` — desliga todas as proteções extras e horários
- `.avisopronto <tipo> [texto]` — manda um aviso pronto marcando todos
- `.enquetepronta <tema>` — manda uma enquete pronta
- `.sortearmembros <quantidade>` — sorteia membros do grupo
- `.topativos [quantidade]` — quem mais falou nos últimos 7 dias
- `.inativosdias <dias>` — quem não mandou nada nesses dias
- `.nomegpfonte <fonte> [nome]` — muda o nome do grupo com letra estilizada
- `.descpronta <número>` — põe uma descrição pronta no grupo

**🎮 BRINCADEIRAS** (6)

- `.quanto <adjetivo> [@pessoa]` — quanto a pessoa é algo (ex.: .quanto fofo @fulano)
- `.rankde <adjetivo>` — ranking dos mais "algo" do grupo
- `.quemvai <ação>` — sorteia quem vai fazer algo (ex.: .quemvai pagar o lanche)
- `.chancede <algo> [@pessoa]` — a chance de algo acontecer (ex.: .chancede ficar rico)
- `.rolar <NdM>` — rola dados (ex.: .rolar 2d6, .rolar d20)
- `.numeroate <máximo>` — número aleatório de 1 até o máximo

**🗡️ RPG** (15)

- `.job <profissão>` — trabalha numa profissão e ganha moedas (a cada 30 min)
- `.cacada [item]` — caçar (item à sua escolha ou aleatório, a cada 2 min)
- `.minera [item]` — minerar (item à sua escolha ou aleatório, a cada 2 min)
- `.pesca [item]` — pescar (item à sua escolha ou aleatório, a cada 2 min)
- `.planta [item]` — plantar (item à sua escolha ou aleatório, a cada 2 min)
- `.cozinha [item]` — cozinhar (item à sua escolha ou aleatório, a cada 2 min)
- `.forja [item]` — forjar (item à sua escolha ou aleatório, a cada 2 min)
- `.mochila` — mostra seus itens, atributos e progresso
- `.venderitem <item|tudo>` — vende itens da mochila
- `.daritem <item> @pessoa` — dá seus itens para alguém
- `.expedicao <lugar>` — explora um lugar atrás de tesouro (risco!)
- `.treinoatr <atributo>` — treina um atributo (50 moedas, a cada 10 min)
- `.subirandar [andar]` — enfrenta o próximo andar da masmorra (até 50)
- `.arenaluta <nível 1-20>` — luta na arena apostando moedas
- `.apostamoedas <valor>` — aposta moedas (quase 50% de dobrar)

**👥 MEMBROS** (9)

- `.horaem <cidade>` — que horas são em outra cidade do mundo
- `.pais <nome>` — bandeira, capital, continente e língua de um país
- `.estado <sigla>` — capital, região e DDDs de um estado
- `.corinfo <cor>` — mostra uma cor com o código HEX e RGB
- `.elemento <símbolo>` — informações de um elemento químico
- `.planeta <nome>` — informações de um planeta
- `.calendario [mês]` — calendário do mês
- `.signoinfo <signo>` — datas e elemento de um signo
- `.faltam <feriado>` — quantos dias faltam para um feriado

**🧰 FERRAMENTAS** (94)

- `.converter <valor> <de> <para>` — converte unidades (km mi, kg lb, c f, gb mb...)
- `.maiusculo <texto>` — TUDO EM MAIÚSCULO
- `.minusculo <texto>` — tudo em minúsculo
- `.capitalizar <texto>` — Primeira Letra Maiúscula
- `.alternado <texto>` — aLtErNaDo
- `.inverter <texto>` — texto ao contrário
- `.inverterpalavras <texto>` — palavras na ordem inversa
- `.semacento <texto>` — remove acentos
- `.slug <texto>` — vira-slug-de-link
- `.espacado <texto>` — e s p a ç a d o
- `.semespacos <texto>` — remove os espaços
- `.embaralhar <texto>` — embaralha as letras
- `.contar <texto>` — conta letras, palavras e linhas
- `.binario <texto>` — texto → binário
- `.debinario <texto>` — binário → texto
- `.hexa <texto>` — texto → hexadecimal
- `.dehexa <texto>` — hexadecimal → texto
- `.base64 <texto>` — texto → base64
- `.debase64 <texto>` — base64 → texto
- `.morse <texto>` — texto → código morse
- `.demorse <texto>` — morse → texto
- `.rot13 <texto>` — cifra ROT13
- `.urlcodificar <texto>` — codifica para link
- `.urldecodificar <texto>` — decodifica link
- `.leet <texto>` — l33t sp34k
- `.duplicar <texto>` — repete o texto 2x
- `.ordenarlinhas <texto>` — ordena as linhas A-Z
- `.semrepetidas <texto>` — tira linhas repetidas
- `.numerarlinhas <texto>` — numera as linhas
- `.palindromo <texto>` — é palíndromo?
- `.extrairnumeros <texto>` — pega só os números
- `.extrairlinks <texto>` — pega só os links
- `.extrairemails <texto>` — pega só os e-mails
- `.extrairhashtags <texto>` — pega só as hashtags
- `.contarvogais <texto>` — conta as vogais
- `.primeiraletra <texto>` — iniciais de cada palavra
- `.frequencia <texto>` — letras que mais aparecem
- `.sobrescrito <texto>` — ˢᵒᵇʳᵉˢᶜʳⁱᵗᵒ
- `.bolhas <texto>` — 🅑🅞🅛🅗🅐🅢
- `.parenteses <texto>` — ⒫⒜⒭⒠⒩⒯⒠⒮⒠⒮
- `.hash <md5|sha1|sha256|sha512> <texto>` — gera o hash de um texto
- `.fonte <estilo> <texto>` — escreve com letra estilizada
- `.base <de> <para> <número>` — muda a base de um número (bin, oct, dec, hex)
- `.porcentagem <n1> <n2>` — X% de Y → porcentagem 15 200
- `.quantoporcento <n1> <n2>` — A é quantos % de B
- `.aumento <n1> <n2>` — valor com aumento de %
- `.desconto <n1> <n2>` — valor com desconto de %
- `.variacao <n1> <n2>` — variação % entre dois valores
- `.regradetres <n1> <n2> <n3>` — regra de 3: a b c → x
- `.jurossimples <n1> <n2> <n3>` — capital taxa% meses
- `.juroscompostos <n1> <n2> <n3>` — capital taxa% meses
- `.gorjeta <n1> <n2> <n3>` — conta % pessoas
- `.dividirconta <n1> <n2>` — valor pessoas
- `.media <números>` — média de vários números
- `.soma <números>` — soma vários números
- `.maior <números>` — maior número
- `.menor <números>` — menor número
- `.mediana <números>` — mediana
- `.mdc <n1> <n2>` — máximo divisor comum
- `.mmc <n1> <n2>` — mínimo múltiplo comum
- `.fatorial <n1>` — n!
- `.fibonacci <n1>` — n-ésimo de Fibonacci
- `.primo <n1>` — é primo?
- `.potencia <n1> <n2>` — a elevado a b
- `.raiz <n1>` — raiz quadrada
- `.raizcubica <n1>` — raiz cúbica
- `.log <n1>` — logaritmo base 10
- `.ln <n1>` — logaritmo natural
- `.seno <n1>` — seno (graus)
- `.cosseno <n1>` — cosseno (graus)
- `.tangente <n1>` — tangente (graus)
- `.areacirculo <n1>` — área do círculo (raio)
- `.areaquadrado <n1>` — área do quadrado (lado)
- `.arearetangulo <n1> <n2>` — área do retângulo (base altura)
- `.areatriangulo <n1> <n2>` — área do triângulo (base altura)
- `.areatrapezio <n1> <n2> <n3>` — área do trapézio (B b h)
- `.perimetrocirculo <n1>` — perímetro do círculo (raio)
- `.volumecubo <n1>` — volume do cubo (lado)
- `.volumeesfera <n1>` — volume da esfera (raio)
- `.volumecilindro <n1> <n2>` — volume do cilindro (raio altura)
- `.volumecaixa <n1> <n2> <n3>` — volume da caixa (c l a)
- `.hipotenusa <n1> <n2>` — hipotenusa (catetos)
- `.imc <n1> <n2>` — IMC (peso altura)
- `.idade <n1>` — idade pelo ano de nascimento
- `.consumo <n1> <n2>` — km/l (km litros)
- `.custoviagem <n1> <n2> <n3>` — km  km/l  preço do litro
- `.bhaskara2 <n1> <n2> <n3>` — raízes de ax²+bx+c
- `.romano <n1>` — número → romano
- `.gerarsenhaforte [tamanho]` — senha forte (vai no seu privado)
- `.gerauuid` — gera um UUID
- `.coraleatoria` — uma cor aleatória (HEX)
- `.simounao` — sim, não ou talvez
- `.escolher <opção1, opção2...>` — escolhe uma das opções
- `.tabuadade <número>` — tabuada de qualquer número

**📥 DOWNLOADS** (1)

- `.linkinfo <link>` — título, autor, duração e visualizações de um link

**👑 DONO** (11)

- `.recado <nº ou texto>` — muda o recado (bio) do bot — sem nada mostra 50 prontos
- `.recadofonte <fonte> <texto>` — recado do bot com letra estilizada
- `.nomebotfonte <fonte> [nome]` — nome do perfil do bot com letra estilizada
- `.presenca <tipo>` — mostra o bot online, digitando, gravando...
- `.fotobotcor <cor> [texto]` — foto do bot com fundo colorido e o nome
- `.fotobotgrad <tema> [texto]` — foto do bot em degradê
- `.fotobotlogo <estilo> [cor] [texto]` — foto do bot em formato de logo
- `.fotobotfundo <padrão> [cor] [texto]` — foto do bot com fundo de padrões
- `.cfg <opção> [on/off]` — liga/desliga opções do config.json
- `.diagnostico` — memória, tempo ligado, versão, grupos e sistema
- `.maioresgrupos [quantidade]` — os maiores grupos do bot

**📡 CANAIS** (8)

- `.cposttitulo <tipo> <texto>` — posta com um título pronto (🔥 IMPERDÍVEL, 🎮 GAMER...)
- `.cenqpronta <tema>` — posta uma enquete pronta
- `.cfaltam <feriado>` — posta quantos dias faltam para um feriado
- `.ccard <cor> <texto>` — posta uma imagem de texto com fundo colorido
- `.ccardgrad <tema> <texto>` — posta uma imagem de texto em degradê
- `.clogo <estilo> [cor] <texto>` — posta uma logo com o texto
- `.carte <padrão> <texto>` — posta uma arte com fundo de padrões
- `.chash <tema>` — hashtags prontas de um tema

</details>

<details>
  <summary><strong>⚡ Atalhos novos (309)</strong></summary>

<br>

| Comando | Atalhos |
|---|---|
| `.menu` | `.m` `.cmds` `.cmd` `.inicio` |
| `.menufig` | `.mfig` `.menufigu` `.menufigurinha` `.menufigurinhas` `.figmenu` `.stickers2menu` |
| `.menudown` | `.mdown` `.menubaixar` |
| `.menubn` | `.mbn` `.menujogos` `.jogosmenu` |
| `.menuadm` | `.madm` |
| `.menudono` | `.mdono` `.menuowner` `.donomenu` |
| `.menurpg` | `.mrpg` `.rpgmenu` |
| `.menulogo` | `.mlogo` `.menulogos2` `.logomenu` |
| `.menuedits` | `.medits` `.menuedicao` `.menuedicoes` |
| `.menumemb` | `.mmemb` `.menumembro` |
| `.menucanal` | `.mcanal` `.canalmenu` `.menucanais2` |
| `.ferramentas` | `.ferr` `.mferr` |
| `.alteradores` | `.alt` `.malt` |
| `.menuvip` | `.mvip` |
| `.menuextras` | `.mextras` `.maiscomandos` |
| `.ping` | `.pong` `.latencia` `.velocidadebot` |
| `.dono` | `.owner` `.contatodono` |
| `.s` | `.figu` `.fig2` `.sticker3` `.figurinha2` `.fazerfig` `.fazerfigurinha` |
| `.sc` | `.figredonda` `.figcirculo` `.stickerredondo` |
| `.sfundo` | `.tirarfundo` `.rmfundo` |
| `.toimg` | `.paraimg` `.figparafoto` `.stickerparafoto` |
| `.tovideo` | `.paravideo` `.figparavideo` |
| `.take` | `.roubarfig` `.pegarfig` |
| `.ttp` | `.textofig` |
| `.attp` | `.textoanimado` `.figtextoanimada` |
| `.play` | `.tocar` `.musica` `.som` `.song` `.ouvir` |
| `.playvid` | `.video2` `.clipe` `.ytvideo` |
| `.tiktok` | `.tk` `.tt2` `.tiktokdl` |
| `.instagram` | `.ig2` `.insta` `.instadl` |
| `.twitter` | `.tw` `.twdl` |
| `.facebook` | `.fb2` `.face` |
| `.pinterest` | `.pinter` |
| `.spotify` | `.spot` `.spt` |
| `.soundcloud` | `.sc2` `.scloud` |
| `.baixar` | `.baixe` `.vimeo` `.dailymotion` `.twitch` `.reddit` `.bandcamp` `.mixcloud` `.bilibili` `.rumble` `.odysee` `.streamable` `.imgur` `.tumblr` `.flickr` `.ted` `.coub` `.likee` `.threads` `.bluesky` `.linkedin` |
| `.baixaraudio` | `.mp3link` |
| `.hidetag` | `.marcartodos` `.todos` `.tagall` |
| `.promover` | `.daradm` |
| `.rebaixar` | `.tiraradm` |
| `.mutar` | `.mute3` `.silenciar` |
| `.antilinkgp` | `.antilinkgrupo` `.antigp` |
| `.regras` | `.rules` `.regrasgp` |
| `.sorteio` | `.sortear2` `.sorteiogp` |
| `.tm` | `.transmissao` `.broadcast` `.bc` |
| `.tmm` | `.transmissaomarcando` `.bcmarcar` |
| `.atualizar` | `.update2` `.attbot` |
| `.reiniciar` | `.restart2` |
| `.block` | `.bloq` `.bloquearnumero` |
| `.desblock` | `.desbloq` `.liberarnumero` |
| `.bloqueados` | `.bloqlista` `.listabloqueados` |
| `.novidades` | `.news` `.oquehadenovo` |
| `.low` | `.lowfig` `.baixaqualidade2` `.figlow2` `.estragar` |
| `.slote` | `.figlote2` `.albumfig` |
| `.scor` | `.figcor` `.stickercor` |
| `.sborda` | `.figborda` |
| `.sfiltro` | `.figfiltro` |
| `.sforma` | `.figforma` `.formato` |
| `.smoldura` | `.figmoldura` |
| `.svfx` | `.figanim` `.efeitofig` |
| `.ttpcor` | `.textocor` |
| `.ttpestilo` | `.textoestilo` |
| `.ttpfonte` | `.textofonte` |
| `.ttpgrad` | `.textograd` |
| `.fotocor` | `.fcor` |
| `.fotofiltro` | `.ffiltro` `.filtrofoto` |
| `.fotoforma` | `.fforma` |
| `.fotomoldura` | `.fmoldura` `.molduraf` |
| `.fototamanho` | `.ftam` `.tamanhofoto` |
| `.fotocard` | `.card` `.cardtexto` |
| `.fotozoom` | `.fzoom` |
| `.fotogirar` | `.girarfoto` `.fgirar` |
| `.efeito` | `.fx` `.efeitoaudio` `.audiofx` |
| `.vsom` | `.efeitosomvideo` |
| `.vfx` | `.efeitovideo` `.videofx` |
| `.paraformato` | `.formato2` `.converteraudio` |
| `.vmudo` | `.semsom` |
| `.logoneon` | `.neon2` `.lneon` |
| `.logometal` | `.lmetal` |
| `.logoretro` | `.lretro` |
| `.logoglitch` | `.lglitch` |
| `.logovidro` | `.lvidro` |
| `.logocaixa` | `.lcaixa` |
| `.logoplaca` | `.lplaca` |
| `.logocarimbo` | `.lcarimbo` |
| `.logosombra` | `.lsombra` |
| `.logotresd` | `.logo3d` `.l3d` |
| `.logoassinatura` | `.lassinatura` `.assinaturalogo` |
| `.logogradiente` | `.lgrad` |
| `.logocontorno` | `.lcontorno` |
| `.wallpaper` | `.wall` `.papeldeparede` `.fundo2` |
| `.wallgrad` | `.wallg` |
| `.antitipo` | `.antimidia` `.anti2` |
| `.antisite` | `.antilink2` `.bloquearsite` |
| `.antipais` | `.antiestrangeiro` `.antipaisgp` |
| `.fecharas` | `.fecharhora` `.horafechar` |
| `.abriras` | `.abrirhora` `.horaabrir` |
| `.fecharpor` | `.fechartempo` |
| `.mutarpor` | `.mutetempo` |
| `.modolento` | `.lento` `.slowmode` |
| `.protecoesextras` | `.protecoes` |
| `.avisopronto` | `.avisogp` |
| `.enquetepronta` | `.enquetegrupo` |
| `.sortearmembros` | `.sortearpessoa` `.sorteargente` |
| `.topativos` | `.maisativos` |
| `.inativosdias` | `.inativos2` `.sumidos` |
| `.nomegpfonte` | `.nomegrupofonte` |
| `.descpronta` | `.descricaopronta` |
| `.quanto` | `.porcentagem2` `.pct` |
| `.rankde` | `.rankdos` `.rankdas` |
| `.quemvai` | `.quem2` `.quemeh` `.quemsera2` |
| `.chancede` | `.chance2` |
| `.rolar` | `.roll` `.dado2` |
| `.numeroate` | `.numerorandom` `.aleatorio` |
| `.job` | `.trabalho` |
| `.cacada` | `.cacar2` |
| `.minera` | `.minerar2` |
| `.pesca` | `.pescar2` |
| `.planta` | `.plantar2` `.colher2` |
| `.cozinha` | `.cozinhar2` |
| `.forja` | `.forjar2` |
| `.mochila` | `.bag` `.inventario2` |
| `.venderitem` | `.venderitens` `.sell2` |
| `.daritem` | `.doaritem` |
| `.expedicao` | `.explorar2` |
| `.treinoatr` | `.treinaratributo` |
| `.subirandar` | `.proximoandar` |
| `.arenaluta` | `.arena2` `.luta` |
| `.apostamoedas` | `.apostar2` |
| `.horaem` | `.horario2` |
| `.pais` | `.paisinfo` `.country` |
| `.estado` | `.uf` `.estadoinfo` |
| `.corinfo` | `.cor2` `.corhex` |
| `.elemento` | `.quimica` `.tabelaperiodica` |
| `.planeta` | `.planetainfo` |
| `.calendario` | `.cal` `.mes2` |
| `.signoinfo` | `.signo2` `.zodiaco` |
| `.faltam` | `.quantofalta` `.diasate` |
| `.converter` | `.conv` `.unidade` |
| `.hash` | `.gerarhash` |
| `.fonte` | `.letras` `.fontes2` |
| `.base` | `.baseconverter` |
| `.gerarsenhaforte` | `.senhaforte` `.novasenha` |
| `.escolher` | `.decidir` |
| `.tabuadade` | `.tab` |
| `.linkinfo` | `.infolink` `.vidinfo` |
| `.recado` | `.bio` `.biobot` |
| `.presenca` | `.online2` `.presence` |
| `.fotobotcor` | `.pfpcor` |
| `.fotobotlogo` | `.pfplogo` |
| `.fotobotgrad` | `.pfpgrad` |
| `.fotobotfundo` | `.pfpfundo` |
| `.cfg` | `.config2` `.opcao` |
| `.diagnostico` | `.diag` `.saudebot` |
| `.maioresgrupos` | `.grupostop` |
| `.cpost` | `.postar` `.postcanal` |
| `.cfoto` | `.postarfoto` |
| `.cvideo` | `.postarvideo` |
| `.cenquete` | `.enquetecanal` |
| `.cagendar` | `.agendarpost` |
| `.cposttitulo` | `.posttitulo` |
| `.cpronto` | `.postpronto` |
| `.cmodelo` | `.modelopost` |
| `.cfonte` | `.fontepost` |
| `.canais` | `.meuscanais` |
| `.addcanal` | `.adicionarcanal` `.salvarcanal` |
| `.canalinfo` | `.infocanal` |

</details>

---

## 📥 Instalação

> **Requisitos:** Node.js 20 ou mais novo, Git e FFmpeg. Os comandos abaixo já instalam tudo.
> Na primeira vez, o bot instala as dependências sozinho e pergunta como conectar (**QR Code** ou **código de pareamento**).

### 📱 Termux (Android)

Copie e cole **um único comando** no Termux:

```bash
yes | pkg update -y && yes | pkg upgrade -y -o Dpkg::Options::=--force-confnew && pkg install -y git ffmpeg && (command -v node >/dev/null 2>&1 || pkg install -y nodejs-lts) && cd ~ && (test -d asta-md || git clone --depth 1 https://github.com/geovanesouzx/asta-md) && cd asta-md && npm start
```

O que esse comando faz:
1. Atualiza o Termux e responde "sim" sozinho às perguntas da atualização.
2. Instala o Git, o FFmpeg e o Node.js (se você ainda não tiver).
3. Baixa o ASTA MD na pasta pessoal do Termux (se já estiver baixado, não apaga nada).
4. Instala as dependências e liga o bot.
5. Pergunta **uma vez** se o bot deve ficar **sempre ligado** — responda `s`.

**🔋 Bot sempre ligado no celular**
- Ao abrir o Termux, o bot liga sozinho em segundo plano (nunca abre duas cópias).
- Se o bot fechar ou travar, ele religa sozinho em 5 segundos.
- Para ligar também quando o **celular reiniciar**: instale o app **[Termux:Boot](https://f-droid.org/packages/com.termux.boot/)** (F-Droid) e abra ele uma vez.
- Em **Configurações → Apps → Termux → Bateria**, escolha **Sem restrições** (senão o Android fecha o Termux).
- Comandos no Termux: `asta-log` (ver o console) · `asta-parar` · `asta-reiniciar` · `asta-iniciar`
- As figurinhas usam todos os núcleos do processador do celular (menos 1, para o bot continuar respondendo).

<details>
  <summary><strong>📌 Dicas e problemas comuns no Termux</strong></summary>

<br>

- **Use o Termux do [F-Droid](https://f-droid.org/packages/com.termux/) ou do [GitHub](https://github.com/termux/termux-app/releases).** O Termux da Play Store está abandonado e não instala mais pacotes.
- **Erro de repositório / mirror** (`unable to locate package`, `repository is under maintenance`): rode `termux-change-repo`, escolha outro mirror e cole o comando de novo.
- **Instale na pasta pessoal (`~`), não em `/sdcard`.** O armazenamento compartilhado não aceita links simbólicos e o `npm` falha lá.
- O módulo de figurinhas (sharp) não tem versão pronta para Android. O bot detecta isso e instala sozinho a versão compatível (WebAssembly).
- `.sfundo` em vídeo e o `.instalarfundo` não funcionam no Termux (o removedor de fundo local não roda no Android). Em foto, o `.sfundo` usa a API.
- **Para ligar de novo depois:** `asta-iniciar` (ou `cd ~/asta-md && sh iniciar.sh`)
- **Para atualizar:** `cd ~/asta-md && git pull && npm start`
</details>

### 🪟 Windows

**Opção 1 — PowerShell (um único comando):** abra o **PowerShell** e cole:

```powershell
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements; winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements; winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements; $env:Path=[Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User'); cd $HOME; if (!(Test-Path asta-md)) { git clone --depth 1 https://github.com/geovanesouzx/asta-md }; cd asta-md; npm.cmd start
```

**Opção 2 — CMD (Prompt de Comando):**

1. Instale os programas:
```bat
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements & winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements & winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
```
2. **Feche e abra o CMD de novo** (para ele enxergar os programas novos) e cole:
```bat
cd %USERPROFILE% && git clone --depth 1 https://github.com/geovanesouzx/asta-md && cd asta-md && npm start
```

**Depois de instalado:** dê dois cliques no **`iniciar.bat`** dentro da pasta `asta-md`. Ele abre o bot da pasta certa e reinicia sozinho se o bot fechar.

<details>
  <summary><strong>📌 Sem winget?</strong></summary>

<br>

O winget vem no Windows 10 (atualizado) e no Windows 11. Se não tiver, instale manualmente:
- Node.js LTS: https://nodejs.org
- Git: https://git-scm.com/download/win
- FFmpeg: https://www.gyan.dev/ffmpeg/builds/ (baixe o *full*, extraia em `C:\ffmpeg` e adicione `C:\ffmpeg\bin` ao PATH)

Depois, use o passo 2 da Opção 2.
</details>

### 🐧 Linux

**Ubuntu / Debian / Mint (e VPS com esses sistemas):**

```bash
sudo apt update && sudo apt install -y git ffmpeg curl ca-certificates && curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs && (test -d asta-md || git clone --depth 1 https://github.com/geovanesouzx/asta-md) && cd asta-md && npm start
```

**Fedora:**

```bash
sudo dnf install -y git nodejs npm ffmpeg-free && (test -d asta-md || git clone --depth 1 https://github.com/geovanesouzx/asta-md) && cd asta-md && npm start
```

**Arch / Manjaro:**

```bash
sudo pacman -Syu --noconfirm git nodejs npm ffmpeg && (test -d asta-md || git clone --depth 1 https://github.com/geovanesouzx/asta-md) && cd asta-md && npm start
```

### ☁️ VPS (24 horas online)

1. Instale com o comando do **Linux** acima (a maioria das VPS usa Ubuntu ou Debian).
2. Na primeira vez, conecte o WhatsApp (QR Code ou código) e espere aparecer que conectou.
3. Aperte `Ctrl + C` e deixe o bot rodando em segundo plano com o **PM2**:

```bash
sudo npm install -g pm2 && pm2 start npm --name asta-md -- start && pm2 save && pm2 startup
```

Comandos úteis: `pm2 logs asta-md` (ver o console) · `pm2 restart asta-md` · `pm2 stop asta-md`

### 🍎 macOS

```bash
brew install node git ffmpeg && (test -d asta-md || git clone --depth 1 https://github.com/geovanesouzx/asta-md) && cd asta-md && npm start
```

> Precisa do [Homebrew](https://brew.sh) instalado.

### 🖥️ Hospedagens de bot (Pterodactyl e similares)

1. Baixe o projeto em **Code → Download ZIP** e envie para a hospedagem.
2. Use uma imagem/egg de **Node.js 20 ou mais novo** com **FFmpeg**.
3. Comando de inicialização: `npm start`
4. Conecte pelo console com o **código de pareamento** (mais fácil que o QR em painel).

---

# ❓ Perguntas Frequentes

<details>
  <summary><strong>💰 É pago?</strong></summary>

Não. O ASTA MD é gratuito e open source.

Alguns comandos usam a Vex API, que é paga (veja [Vale a pena pagar a API?](#-vale-a-pena-pagar-a-api)).
</details>

<details>
  <summary><strong>🛠️ O projeto ainda recebe atualizações?</strong></summary>

Sim. O ASTA MD continua em desenvolvimento ativo pelo ★彡 GEOVANE MD 彡★.
</details>

<details>
  <summary><strong>🔄 Como atualizar o bot?</strong></summary>

**Pelo WhatsApp (mais fácil):** mande `.atualizar` no privado do bot (só o dono).
O bot mostra a versão nova e o que mudou. Toque em **✅ ATUALIZAR AGORA** (ou digite `.atualizar sim`) e pronto: ele baixa, aplica, instala o que precisar e reinicia sozinho.

O que **não** muda: a sessão do WhatsApp, os dados dos grupos e usuários (`dados/database`), o seu `config.json` (só ganha opções novas), o seu banner e as suas mídias. Antes de trocar qualquer arquivo, o bot faz um backup em `dados/database/backups-atualizacao`.

- `.atualizar aviso on/off` → o bot te avisa no privado quando sair versão nova (ligado por padrão)
- `.atualizar forcar` → reinstala a versão do GitHub mesmo sem versão nova
- Pelo terminal: `npm run update`

> Quem está numa versão **anterior à v10.7.4** precisa atualizar uma vez do jeito manual (baixar o ZIP e extrair por cima, ou `git pull`). Depois disso, o `.atualizar` faz tudo sozinho.
</details>

<details>
  <summary><strong>📱 Funciona em qualquer celular?</strong></summary>

Sim, desde que o WhatsApp seja compatível com multi-dispositivos (aparelhos conectados).
</details>

<details>
  <summary><strong>🔊 A figurinha com som não toca para algumas pessoas</strong></summary>

O som só aparece para quem já tem o recurso de figurinha com som no WhatsApp (atualize o app). Quem ainda não tem vê uma figurinha comum.
</details>

<details>
  <summary><strong>⚡ Figurinhas demorando ou o celular/PC esquentando</strong></summary>

O bot converte várias figurinhas ao mesmo tempo numa fila: no **PC**, metade dos núcleos do processador (2 a 4); no **Termux**, todos os núcleos menos 1. Num lote grande, as figurinhas esperam a vez em vez de dar erro.

Para mudar, coloque no `dados/src/config.json`:

```json
"ffmpegSimultaneos": 3
```

- Número **maior** → lotes mais rápidos (esquenta mais)
- Número **menor** → mais leve para o aparelho

No Termux, deixe o bot com o **wake lock** ativo (ele ativa sozinho) e a bateria do Termux em **Sem restrições**, senão o Android deixa o processador lento com a tela apagada.
</details>

<details>
  <summary><strong>🔐 Aparece "Bad MAC" / "Failed to decrypt message" no console</strong></summary>

É normal em bots: a "chave de conversa" com alguma pessoa ficou desatualizada. O WhatsApp pede para reenviar a mensagem e a chave se acerta sozinha.

Se ficar repetindo **sempre com o mesmo número**: desligue o bot e apague, em `dados/database/qr-code`, só os arquivos que começam com `session-NUMERO`. **Nunca** apague o `creds.json` (senão precisa conectar de novo).

⚠️ Se aparecer com muita gente o tempo todo, confira se não tem **duas cópias do bot ligadas** com o mesmo número (no Termux, use `asta-parar` e depois `asta-iniciar`).
</details>

<details>
  <summary><strong>👤 Como virar dono do bot?</strong></summary>

1️⃣ Ligue o bot e use o comando `.lid` (`.` = prefixo do bot)

2️⃣ Abra o arquivo `dados/src/config.json`

3️⃣ Procure por `"lidowner"`

4️⃣ Troque o valor pelo que o bot te enviou no `.lid` — exemplo: `"lidowner": "848285828@lid"`

5️⃣ Troque também `"numerodono"` e `"nomedono"` pelos seus

6️⃣ Salve, reinicie o bot e use os comandos de dono!
</details>

<details>
  <summary><strong>*️⃣ Como alterar o prefixo do bot?</strong></summary>

Com o número do dono configurado, use `.prefixo` seguido do novo símbolo:

```
.prefixo !
```

Os botões do menu continuam funcionando com qualquer prefixo.
</details>

<details>
  <summary><strong>💸 Como ativar e configurar a chave da API?</strong></summary>

1️⃣ Crie sua conta em https://vexapi.com.br e escolha um plano em https://vexapi.com.br/plans

2️⃣ No painel (https://vexapi.com.br/docs), copie sua API-key

3️⃣ Com o número do dono configurado, use:

```
.apikey SUA_CHAVE_AQUI
```

4️⃣ Espere o bot reiniciar e use os comandos que dependem da API.

🔒 Nunca envie seu `config.json` para ninguém: ele guarda a sua chave.
</details>

<details>
  <summary><strong>🔧 Posso usar minha própria API?</strong></summary>

Pode, mas não damos suporte. O bot já vem integrado com a Vex API para facilitar.
</details>

<details>
  <summary><strong>🤝 Como contribuir?</strong></summary>

Abra uma Issue ou um Pull Request neste repositório, ou fale com o dono pelo [WhatsApp](https://wa.me/5575920016995).
</details>

---

# 💸 Vale a pena pagar a API?

O bot funciona muito bem sem a API, mas com a **Vex API** você libera comandos de download, edição de imagem, música e muito mais:

<div align="center">

| Comando | Descrição |
|---------|-----------|
| 🎵 `play` | Baixa um áudio com informações de um vídeo do YouTube |
| 🎬 `playvid` | Baixa um vídeo diretamente do YouTube |
| 📱 `tiktok` | Baixa vídeos do TikTok sem marca d'água |
| 📸 `instagram` | Baixa fotos e vídeos do Instagram |
| 📘 `facebook` | Baixa vídeos do Facebook |
| 🎞️ `kwai` | Baixa vídeos do Kwai |
| 📌 `pinterest` | Baixa imagens e vídeos do Pinterest |
| ✂️ `removebg` | Remove o fundo de uma foto (sem o `.instalarfundo`) |
| 🖼️ `canvas de welcome` | Gera uma imagem de boas-vindas personalizada para o grupo |
| 🎤 `letra` | Busca a letra de uma música |
| 🟢 `spotify download` | Baixa músicas diretamente do Spotify |
| 🅰️ `logos 1 texto` | Gera logos estilizadas com um texto |
| 🅱️ `logos 2 textos` | Gera logos estilizadas com dois textos |
| 📃 `transcrever` | Converte áudios para texto |
| 📑 `autotranscrever` | Detecta áudios no grupo e transforma em texto |
</div>

> Acesse [vexapi.com.br/plans](https://vexapi.com.br/plans) e escolha o plano ideal para o seu uso.

---

## 🏆 Créditos

<p align="center">
  <img src="https://img.shields.io/badge/OBRIGADO-❤️-ff69b4?style=for-the-badge" />
</p>

<div align="center">

| Quem | Papel |
|------|-------|
| 👑 **★彡 GEOVANE MD 彡★** · [wa.me/5575920016995](https://wa.me/5575920016995) | Dono e desenvolvedor do **ASTA MD** |
| 🧬 **[DevTokyo](https://github.com/DevTokyo2)** | Mantenedor atual da **[Nazuna Bot](https://github.com/DevTokyo2/nazuna)**, base deste projeto |
| 🌱 **[Hiudy](https://github.com/hiudyy)** | Criador original da Nazuna Bot |
| 🤝 **Contribuidores da Nazuna** | Tudo o que construíram até aqui |
| 📚 **[Baileys](https://github.com/WhiskeySockets/Baileys)** | Biblioteca de conexão com o WhatsApp |

</div>

<p align="center">Contribuidores da Nazuna, base do ASTA MD:</p>

<p align="center">
  <a href="https://github.com/DevTokyo2/nazuna/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=DevTokyo2/nazuna&columns=10&anon=1" />
  </a>
</p>

<p align="center">
  <sub>ASTA MD por ★彡 GEOVANE MD 彡★ • Baseado na <a href="https://github.com/DevTokyo2/nazuna">Nazuna</a> (Hiudy & DevTokyo)</sub>
</p>

---

## 📜 Termos de Uso

> Ao utilizar o ASTA MD, você concorda com os termos abaixo.

<details>
  <summary><strong>📌 Clique aqui para ler os Termos de Uso completos</strong></summary>

<br>

### 🔓 Uso Open Source
O ASTA MD é **open source** e deve permanecer assim. Ele é baseado na Nazuna Bot, que também é open source: **mantenha os créditos** ao ASTA MD e à Nazuna (Hiudy e DevTokyo) em qualquer cópia ou versão modificada. O arquivo original **não pode ser comercializado**.

### 🏷️ Não é a versão oficial da Nazuna
O ASTA MD é uma versão modificada e **não é** uma versão oficial do projeto Nazuna. O repositório oficial da Nazuna é mantido pelo [DevTokyo](https://github.com/DevTokyo2/nazuna), único responsável pelas versões oficiais dela.

### 🔄 Modificações
Você pode clonar e modificar o ASTA MD livremente para uso próprio, mantendo os créditos.

### ⚠️ Isenção de Responsabilidade
Não nos responsabilizamos caso seu número seja **banido do WhatsApp**. O WhatsApp está em constante atualização e proíbe cada vez mais o uso de bots. Use com consciência e por sua conta e risco.

<br>
<p align="center">
  <sub>Estes termos podem ser atualizados a qualquer momento pelo mantenedor do projeto.</sub>
</p>

</details>
