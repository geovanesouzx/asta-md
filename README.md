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
  <img src="https://img.shields.io/badge/VERSÃO-v10.99.4-blue?style=for-the-badge" alt="Versão" />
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
  - [🆕 Última atualização](#-última-atualização-v10994)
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
  <img src="https://img.shields.io/badge/VERSÃO-v10.99.4-blue?style=for-the-badge" alt="v10.99.4" />
</p>

### 🆕 Última atualização (v10.99.4)

- **Link dos jogadores funcionando em hospedagem** (BoxMine World, Pterodactyl e parecidos).
  - Quando o bot roda num servidor que dá uma porta pública (a da aba **Rede**), o site passa a ouvir nessa porta e o link vira `http://IP:PORTA`, sem depender do Cloudflare.
  - O bot descobre a porta e o IP sozinho. Se não der, use `.linkpublico porta 25565` e `.linkpublico ip 1.2.3.4`.
  - Se a hospedagem der um domínio (aba **Domínios e proxy**) apontando para essa porta, use `.linkpublico url https://seu-dominio`.
  - `.linkpublico modo auto|direto|tunel` escolhe o jeito. No PC continua usando o Cloudflare.

### 🔙 v10.99.3

- **App: campos de valor com o teclado normal.** Dá para digitar `1k`, `2m`, `3b`, `4t`, `5 mil` ou `tudo`, que é mais rápido. Os campos de quantidade (cotas, estoque) continuam com o teclado de números.

### 🔙 v10.99.2

- **Gestor e robô trabalham a cada 1 segundo, em todos os planos:**
  - o gestor coleta o lucro, paga imposto e salário, repõe estoque, contrata e o resto a cada segundo;
  - o robô rende, coleta aluguéis e paga as contas a cada segundo.
- **Planos do gestor:** a diferença entre eles agora é o bônus de lucro, as horas de caixa, o desconto no imposto e as tarefas.
- **Histórico sem poluir:** entra um resumo da coleta por minuto e dos aluguéis por hora.
- **Grupos parados: botão "📢 Avisar o grupo".**
  - Quando um grupo fica parado, além de Sair, Continuar e Sempre ficar, agora dá para avisar o grupo primeiro: o bot manda lá que vai sair se ninguém conversar.
  - O prazo padrão é 2 dias (`.gruposinativos prazo 2`). Se alguém falar, tudo volta ao normal; se continuar parado, o bot pergunta de novo ao dono.
  - Também tem "Avisar todos" na lista (`.gruposinativos avisartodos`).
- **Pouco peso no PC:** os registros do tesouro e do imposto das empresas são gravados juntos uma vez por minuto. Num teste com 13 gestores, usou cerca de 2% de um núcleo.

### 🔙 v10.99.1

- **Patrimônio de verdade no app:** o primeiro cartão do início agora mostra tudo o que a pessoa tem, somado: carteira, ASTABANK, contas nos bancos de jogadores (RABOCARD, PIROCARD…), poupança e caixinhas, CDB, bolsa, cotas, robô e caixa das empresas. Logo abaixo aparece "Onde está seu dinheiro", com cada parte, o valor e quanto ela é do total. Tocando no cartão, abre a tela Patrimônio com tudo.
- "Minhas contas" mostra todos os bancos mesmo antes de liberar o aparelho.
- O cartão Investimentos não conta mais o dinheiro guardado nos bancos (ele já aparece nas contas).
- O patrimônio do bot (ranking, painel e impostos) agora conta o dinheiro nos bancos de jogadores e o caixa de todas as empresas da pessoa.
- **IA do ASTABANK virou a guardiã de tudo:** a cada 10 minutos ela confere as contas, os bancos de jogadores, as empresas, os robôs, os gestores e a bolsa. Regra de ouro: **ela nunca tira dinheiro de ninguém**. Ela só:
  - conserta valores quebrados;
  - devolve dinheiro preso (robô vencido, aplicado acima do teto, verba de gestor vencido);
  - cobre com o cofre o caixa negativo de bancos de jogadores;
  - baixa juros acima do máximo;
  - mantém a IA da Bolsa ligada e corta quedas coletivas.
- **Ao vivo, a cada 1 segundo:**
  - o robô rende segundo a segundo, e no app aparece "Rendendo agora: +X por segundo";
  - o gestor mostra a contagem para a próxima rodada e a última ação;
  - no painel, as abas de Robôs e da IA do ASTABANK se atualizam sozinhas, com a lista do que a IA está fazendo e a contagem das próximas tarefas.
- **Inflação:** a IA agora só segura a subida dos preços. Ela não derruba mais os preços que já estão valendo, porque isso diminuía os salários e os ganhos.

### 🔙 v10.99.0

**Robô, gestor, IA do ASTABANK, IA da Bolsa e bancos de jogadores refeitos do zero** (os antigos davam prejuízo)
- **Robô investidor novo:** você aplica um valor (`.robo aplicar 10k` ou `tudo`) e ele rende todo dia, entre o mínimo e o máximo do plano: mais quando a bolsa está boa, e **nunca negativo**. Ele não compra nem vende na bolsa, então não existe prejuízo. Resgate quando quiser (`.robo resgatar tudo`). Planos maiores rendem mais, aceitam mais dinheiro e pagam suas contas em dia.
- **Gestor novo:** cuida de todas as suas empresas, coleta **só o lucro**, paga salários e o imposto da empresa, repõe estoque, renova o seguro e contrata. Nunca tira dinheiro do seu banco nem põe dinheiro no caixa. Os planos maiores dão mais lucro, mais horas de caixa e desconto no imposto.
- **Quem tinha plano:** recebeu de volta o valor dos dias que faltavam. Tudo dos robôs antigos foi zerado, e quem tinha plano ou empresa ganhou o robô Lendário e o gestor Magnata por 4 semanas.
- **IA do ASTABANK nova:** cuida da inflação, dos juros, da reserva do cofre (de onde sai o rendimento dos robôs) e dos impostos. Não aposta mais o dinheiro do cofre na bolsa e vendeu o que a IA antiga tinha lá.
- **IA da Bolsa nova:** cada ativo tem as suas fases, que duram de 6 a 18 horas. Em média a bolsa sobe um pouco mais do que cai, e quando quase tudo cai junto ela corta parte das quedas.
- **Bancos de jogadores novos:** o dinheiro dos clientes fica guardado inteiro (saque sempre funciona) e rende 0,4% ao dia para o banco. Os juros dos clientes vão até 0,3% ao dia, então o banco sempre lucra. O crédito do banco sai só do caixa.

**Coleta das empresas corrigida**
- O dinheiro que o dono põe no caixa não paga mais imposto na coleta, não trava o lucro e sai sem taxa. Antes, o gestor punha dinheiro do banco no caixa e coletava de novo, e o saldo ia caindo.
- O caixa não apaga mais o dinheiro que passava do teto.

**Site:** o site antigo foi removido. Tudo dele agora está no app: empresa completa (melhorias, impulsos, loja, banco, bolsa, franquias e venda), mercado de empresas, trabalho, imóveis, cotas de empresas e ordens automáticas. O `/bolsa` virou a bolsa pública do app.

**Imagens novas** do `.bolsa` e do `.investimentos`: uma frase que explica o dia, gráfico com escala e horários, barras de quem mais subiu e caiu e a divisão do dinheiro.

### 🔙 v10.98.1

- **Link mais estável:** o Cloudflare agora usa uma conexão comum (HTTP/2), que muitos provedores de internet não bloqueiam, como acontecia com a conexão antiga. O que acontece com o link (no ar, caiu, erro) fica anotado no diagnóstico. A mensagem no privado avisa que o endereço muda quando o bot reinicia.
- **Link aparece no painel:** antes o link só ligava quando alguém mandava .bolsa ou .investimentos, então a aba "Link dos jogadores" ficava sem endereço. Agora abrir a aba já liga o link, e em até 1 minuto aparecem o link da bolsa e o link do seu banco, cada um com os botões Abrir e Copiar.

### 🔙 v10.98.0

**Site do link virou um app de banco de verdade**
- **Layout novo de app:** cartão no centro, atalhos (Pix, Transferir, Investir, Mais) e barra de baixo com Início, Banco, Investir, Negócios e Robôs. Branco e verde, com tema escuro e o olho para esconder os valores.
- **Pix com todos os contatos:** a lista mostra todo mundo que tem nome no bot, com busca por nome, número ou chave. Também dá para digitar uma chave Pix, ver e criar as suas chaves e ver o comprovante depois de enviar.
- **Cobrar alguém:** você manda uma cobrança e a pessoa recebe o aviso no privado. As cobranças que você fez e as que recebeu aparecem em Pagar.
- **Cartões:** pedir outra categoria de cartão, criar e apagar cartões virtuais, bloquear e desbloquear cada cartão, ver e pagar a fatura.
- **Pedir mais limite:** de cartão e de empréstimo, uma vez por dia. Quanto maior o score, maior o aumento (até 100% a mais no total). Quem tem dívida não consegue pedir.
- Também estão no app: transferir entre contas, caixinhas, poupança, CDB, empréstimo (simular, pedir, pagar parcela, quitar), impostos e dívidas, bolsa com gráfico e compra e venda, empresas, robôs e extrato com filtros.
- O site antigo continua no link com `?classico=1` no final.

**Painel:** a barra de cima ficou branca, com o logo verde e a aba aberta sublinhada, e os números ficaram maiores.

### 🔙 v10.97.1

- **Painel sem arquivo velho guardado:** o navegador guardava o visual do painel por 7 dias com o mesmo nome, então às vezes mostrava uma versão antiga misturada com a nova. Agora o nome muda sozinho sempre que o visual muda.

### 🔙 v10.97.0

- **Bot mais rápido:** os robôs gastavam muito processador porque cada conta de data e hora criava um formatador novo, milhares de vezes por segundo. Agora o formatador é reaproveitado (cerca de 20 vezes mais rápido) e a lista de empresas na bolsa fica guardada por 2 segundos. No teste com a economia real, o uso de processador dos robôs caiu de 17% para 3%.
- **Visual de volta ao de antes:** o site dos jogadores, o painel e as imagens voltaram ao visual da v10.95. As caixinhas continuam no site, em Banco → Caixinhas.
- Robôs e gestores continuam sem mandar mensagem no privado.

### 🔙 v10.96.1

- **Robôs e gestores não mandam mais mensagem no privado:** resumos, relatório do dia, vigia, fim do plano, salário pago pelo gestor e avisos de mudança de plano. Cada pessoa acompanha tudo pelo site. Para ligar de novo: painel → Robôs de IA → Ajustes → **Mensagens no privado**.

### 🔙 v10.96.0

**Visual novo em roxo e branco: site dos jogadores, painel e imagens**
- **Site dos jogadores (link):**
  - tela inicial nova: foto e saudação, o olho que esconde os valores, ajuda e avisos no topo;
  - blocos de Conta, Cartão de crédito (fatura, limite e pagar), Caixinhas e investimentos, e Tudo o que você tem;
  - cartões arredondados, botões redondos, gráficos com degradê e tema claro e escuro.
- **Painel do dono:** mesmo visual, com barra clara, menu em pílulas, cartões e botões arredondados.
- **Imagens do bot:** cores roxas e topo com degradê.
- A cor padrão agora é o **Roxo**. Dá para trocar em Bot → Aparência do painel.

**Funções novas no site**
- **Pergunte à Asta:** responde quanto você tem, quanto gastou ou ganhou (hoje, na semana ou no mês), quanto deve, como estão as empresas e dá dicas. Ela só lê a conta e não mexe em nada.
- **Atalhos fixáveis:** escolha os 4 botões da tela inicial (Pix, Investir, Caixinha, Coletar, Trabalhar, Mover, Empréstimo, Cartão, Bolsa, Extrato, Robôs, Imóveis).
- **Caixinhas:** guarde dinheiro com nome e meta (até 8). O dinheiro fica na poupança, rende todo dia e conta no patrimônio. Fica em Banco → Caixinhas.
- **Avisos:** o sino mostra o que precisa resolver e as últimas movimentações.
- **Extrato com filtros:** Tudo, Entradas ou Saídas, busca e o total que entrou e saiu.
- **Esconder valores:** o olho borra os números da tela.

### 🔙 v10.95.1

- **Código do site com botão de copiar:** o código de 6 números que o bot manda no privado para liberar o aparelho agora vem com o botão **Copiar código**. É só tocar e colar no site.

### 🔙 v10.95.0

- **Coleta de dívidas sem confirmação:** o bot tira o que a pessoa deve direto da carteira, do banco e da poupança. Dá para coletar de todos ou de uma pessoa, no painel (Banco > Dívidas) ou com `.coletardividas`.
- **Coleta automática:** de hora em hora coleta as dívidas vencidas. Liga e desliga com `.coletardividas auto on` ou `off`.
- **Você escolhe de onde tirar:** carteira, banco, poupança, caixa das empresas e investimentos. Sempre sobra uma reserva na carteira e a pessoa recebe um aviso no privado.

### 🔙 v10.94.0

- **IA da Bolsa:** vigia todos os gráficos a cada minuto, equilibra quantos ativos sobem e quantos caem, conserta gráficos com erro e explica o mercado em português no site, no painel e no WhatsApp (`.iabolsa` ou `.iabolsa bitcoin`).
- **Moedas e criptos com movimento próprio:** continuam seguindo a cotação de verdade, mas não caem mais todas juntas. Para voltar a copiar a cotação exata: `.iabolsa moedas off`.
- **Gráficos das empresas consertados:** a inflação não derruba mais todas ao mesmo tempo e o gráfico de 7 dias guarda mesmo 7 dias.
- **Gráficos sem quedas falsas:** ligar o bot, a internet voltar, eventos e notícias não criam mais degraus. Moedas baratas não andam mais em degraus.

### 🔙 v10.93.0

- **O site dos jogadores virou um app:** dá para abrir, pedir, administrar e vender empresas, contratar equipe, investir, mandar Pix, mover dinheiro, pagar contas, trabalhar, estudar, cuidar de imóveis e ajustar robôs, com os mesmos preços e regras do WhatsApp.
- **Seguro:** o link sozinho só deixa ver. Para mexer, a pessoa libera o aparelho com um código de 6 números que o bot manda no privado. `.codigosite` pede um código e `.sairdosite` tira todos os aparelhos.
- **Dono:** `.linkpublico acoes off` deixa o site só para ver.
- **Robôs e gestores investindo melhor:** só compram quando o ganho esperado paga as taxas, seguram mais tempo e saem quando a tendência vira. O gestor agora também vende o que comprou.
- **Cotas com limite:** no máximo 5% do patrimônio (2% por empresa), somando robô e gestor.

### 🔙 v10.92.0

- **Todas as respostas mais fáceis de ler:** uma informação por linha, plural certo, sem molduras e em português simples. Vale para textos, legendas, listas e botões.
- **Resumo do robô e do gestor refeito:** mostra primeiro se deu lucro ou perda (já com o seguro), depois o que vendeu e por quê, o que comprou e o que mais fez.
- **Botões com nome claro** e sem palavra cortada.
- **Consertos:** `.resgatar btc 5k` agora vende 5 mil em moedas (antes vendia tudo); aceita também `50%`. Dividendo só é pago se a empresa tiver sócios. `.robo tarefa` mostra a lista.

### 🔙 v10.91.0

- **Tirar empresas da bolsa:** no painel (uma, várias ou todas) e no WhatsApp com `.tirardabolsa <código>`, `.tirardabolsa @dono` ou `.tirardabolsa todas`. Coloque `bloquear` no fim para ela não voltar. `.voltarbolsa <nome>` libera. Os sócios recebem pelas cotas.
- **Até 5 empresas por pessoa** funcionando: abrir, pedir, ganhar de doação, comprar, receber pelo painel, coletar, trocar e pôr na bolsa. Use o número: `.empresa 2`, `.empresa 2 coletar`, `.empresa trocar 2`.
- **Painel sem piscar** e sem pular para o fim da página quando atualiza.
- **Textos, números, botões e tabelas alinhados** no PC e no celular.

### 🔙 v10.90.1

**Painel, site dos jogadores e imagens com o mesmo visual**
- **Imagens do .bolsa, .investimentos, .moedas, .bolsaempresas e .acaoempresa** refeitas no estilo do site.
- **Site dos jogadores no celular:** barra embaixo com Resumo, Investidos, Bolsa, Negócios e Extrato. Nada passa da largura da tela e tocar num comando copia ele.
- **Menus próprios:** listas de escolha, busca de pessoas, calendário e dicas agora são do site, não do navegador. A busca acha nomes com letras enfeitadas ou sem acento.
- **Botão de voltar** do celular e do PC em todas as telas, janelas e menus.
- **Barra de rolagem própria**, fina e por cima da página, no lugar da do Windows.
- **Sem pulos:** a tela só troca quando a nova está pronta, e as atualizações mudam só o que mudou.
- **De volta:** ranking de altas e quedas, raridade, maiores movimentos, resumo por mercado, faixa de cotações (ligue em Aparência), atalhos de Registros e Manutenção no início, cor do fundo, cantos e posição do menu.
- **Doze cores de destaque** em Bot → Aparência do painel, valendo para o painel, o site e as imagens.

### 🔙 v10.89.0

**Painel web e páginas dos jogadores refeitos do zero**
- **Painel do dono:** sete áreas na barra de cima (Início, Economia, Bolsa, Banco, Grupos, Mensagens e Bot) e, na lateral, só as páginas da área aberta. No celular, as áreas ficam embaixo e as páginas em abas.
- **Bolsa:** lista de ativos com busca e ordem de um lado e a ficha do ativo do outro, com gráfico em linha ou velas.
- **Carteira do jogador:** patrimônio, evolução e todos os investimentos em tabelas (quanto pagou, quanto vale, resultado), mais empresa, robôs e extrato.
- **Visual:** tema claro, escuro ou automático e quatro cores, em Bot → Aparência do painel.
- **Configurações:** os campos do bot são salvos juntos no botão "Salvar tudo".

**Correção:** trocar de página muito rápido podia mostrar o conteúdo de outra página.

### 🔙 v10.88.4

**Empresas na bolsa também podem ficar nas extras**
- Dá para receber ou comprar uma empresa com cotistas mesmo já tendo outra na bolsa. Ela entra nas suas empresas extras e continua na bolsa com o próprio código: comprar e vender cotas, ordens, dividendos e ofertas, tudo segue funcionando.
- Trocar qual empresa fica na frente também funciona com as duas na bolsa.
- Só bancos com clientes ainda precisam ficar na frente.

**IA do ASTABANK como reguladora** (novas funções no painel → IA do ASTABANK)
- **Correção rápida da inflação:** se o índice ficar mais de 25% longe da meta, volta até 10% a cada 10 minutos (antes eram 3% a cada 50 minutos).
- **Saúde da bolsa:** a cada 30 minutos, se 60% ou mais dos ativos caem juntos (ou sobem demais juntos), acerta de 3 a 6 ativos sorteados, cada um com um valor diferente.
- **Impostos regulados:** a cada 12 horas, sobe meio ponto nas alíquotas com inflação alta e baixa meio ponto com inflação baixa (limites mínimo e máximo no painel).
- **Dívidas reguladas:** a cada 6 horas, juros acima do máximo baixam, e dívida sem plano não passa de 3× o valor pego (o resto dos juros é perdoado).

**Correção:** as moedas apareciam todas com −0,5% por causa de um ponto antigo do histórico. Corrigido.

### 🔙 v10.88.3

- **Cada ativo da bolsa anda sozinho:**
  - cada ativo simulado tem a própria tendência, que muda a cada 2 a 12 horas;
  - a oscilação ficou mais viva;
  - cada um tem as próprias notícias (saltos raros).
- **A IA do ASTABANK não empurra mais todos juntos:** ela "segurava" quase todos os ativos ao mesmo tempo (+2% a cada 5 min), porque as quedas da inflação pareciam quedas da bolsa. Agora cada ativo tem a própria espera (40 a 100 min), o empurrão varia e são no máximo 2 por rodada.

### 🔙 v10.88.2

- **Gráficos da bolsa sem a inflação:** quando o índice de inflação mudava (pelo dono, pela IA do ASTABANK ou sozinho), todos os ativos pulavam juntos e os gráficos ficavam iguais. Agora o histórico é ajustado ao índice atual, e gráficos e variações (1h, 24h, 7d) mostram só o movimento de cada ativo. O histórico antigo é consertado sozinho na primeira vez que o bot liga.

### 🔙 v10.88.1

- **Presente de robô ou gestor sem aviso:** quando o dono dá um plano pelo painel, para uma pessoa ou para várias, ninguém recebe mensagem no PV. A pessoa só descobre quando usar `.robo` ou `.gestor`, que mostra "🎁 Surpresa!" na primeira vez.

### 🔙 v10.88.0

**Robôs investindo em tudo de novo (modo Ativo)**
- **Correção importante:** na v10.87 um erro fazia o robô travar na primeira compra (por isso ficava parado). Corrigido.
- **Novo "Jeito de investir"** (painel → Robôs de IA → Ajustes):
  - **Ativo** (padrão): investe em tudo que está subindo, o tempo todo, como era antes. São até 60 compras por hora, sem escudo e sem trava do dia.
  - **Protegido:** escudo quando todos os mercados caem e trava do dia de 3%.
- Compra em fatias menores, para espalhar o dinheiro em mais ativos, e reforça as posições boas. Pode recomprar 10 minutos depois de vender.
- **Gestor mais ativo:**
  - coleta o caixa com mais frequência;
  - usa a verba guardada no banco para crescer;
  - sobe de nível com o dinheiro do banco quando o nível se paga em menos de 4 dias (até 30% do banco por dia).

### 🔙 v10.87.0

**Robôs investindo de verdade (menos cotas, mais bolsa)**
- **Cotas de empresas viraram complemento:**
  - no máximo 15% do limite;
  - o robô só compra mais cotas se já tiver pelo menos o dobro na bolsa;
  - 1 compra a cada 3 a 6 horas.
- **Diversifica:** compra primeiro o melhor ativo de cada mercado que ainda não tem (moedas, cripto, metais, índices, ações), depois o resto.
- **Escudo por mercado:** se só as criptos ou só as moedas estão caindo, ele evita aquele mercado e continua comprando nos outros. Só para tudo quando todos caem forte.
- **Mais ativo:** sinal um pouco menos exigente, aceita ativos que caíram até 5% no dia e voltaram a subir, e faz de 4 a 8 compras por hora (conforme o plano). A trava do dia passou de 1,5% para 3%.
- **Já começa no máximo:** quem assina ou ganha um robô ou gestor (pelo painel, pelo Piloto Total ou pelo "Dar gestor" da empresa) já recebe tudo ligado:
  - robô: perfil mais forte do plano, limite máximo, todas as tarefas e usando o banco quando o plano permite;
  - gestor: todas as tarefas, verba máxima para crescer e metade do lucro na bolsa.
- **O dinheiro guardado volta a ser investido:** o que o robô guardou no banco (vendas e reserva) volta para ele investir, em qualquer plano. Antes, no plano Básico, esse dinheiro ficava parado.

### 🔙 v10.86.0

**Dar robô e gestor para várias pessoas de uma vez (painel → Robôs de IA)**
- Em "Para quem", escolha uma das opções:
  - uma pessoa ou várias pessoas (busca e adiciona);
  - todo mundo;
  - todos que têm empresa;
  - quem ainda não tem esse plano;
  - todos de um grupo.
- Cada pessoa recebe no PV: "🎁 Você foi contemplado!". Os avisos saem um a cada 2 s para não travar o WhatsApp.
- O gestor só vai para quem tem empresa. O painel mostra quantos receberam e quantos foram pulados.

**Doar empresas (painel → Empresas e bancos)**
- **Criar a doação:** você escolhe tipo, nome, nível, caixa inicial e quantas unidades. Pode pôr uma mensagem e deixar só para quem não tem empresa.
- **Divulgar:** marque os grupos e divulgue. A mensagem vai com o botão **🎁 Obter empresa**, e quem chega primeiro leva.
- **Quando acaba:** a doação fecha sozinha e você é avisado no PV de cada pessoa que pegou. O painel mostra quem pegou e dá para cancelar.
- **Para os jogadores:** `.empresasgratis` mostra as doações abertas e `.obterempresa <código>` pega uma empresa.

### 🔙 v10.85.0

**Nomes das pessoas em todas as telas do painel**
- Além do nome aprendido nas mensagens, o bot também procura o nome:
  - no contador de mensagens dos grupos;
  - no nome do registro (`.registrar`);
  - no nome do dono (config);
  - na outra forma da mesma pessoa (LID ⇄ número).
- Nomes que são só pontos ou caracteres invisíveis não aparecem mais em branco.
- Quem não tem nome aparece com o telefone formatado (ex.: +55 11 98765-4321). Se o bot não souber o telefone, aparece como "Jogador 1234". O LID não aparece mais com "+" como se fosse telefone.
- Telas que mostravam só número passaram a mostrar o nome:
  - membros do grupo;
  - advertências e restrições;
  - ranking de figurinhas;
  - subdonos;
  - quem mais usa o bot nas estatísticas.

### 🔙 v10.84.1

**Nome da empresa respondendo a mensagem**
- No `.solicitarempresa`, depois de escolher o tipo, o bot pergunta o nome e a pessoa **responde a mensagem com o nome** (vale por 5 minutos; *cancelar* desiste).
- Saiu o botão "Usar nome de...".

### 🔙 v10.84.0

**Pedir empresa de graça**
- **No WhatsApp:**
  - `.solicitarempresa` mostra a lista de tipos com botões e pede o nome. Também dá para mandar direto: `.solicitarempresa padaria Padaria do Zé`.
  - `.solicitarempresa status` mostra os seus pedidos e `.solicitarempresa cancelar` desiste.
  - Cada pessoa pode ter 1 pedido esperando. Depois de ganhar uma empresa, espera alguns dias para pedir outra (você escolhe quantos).
- **O dono é avisado no PV** com os botões **Aprovar** e **Recusar**. Também dá para usar `.solicitacoesempresa`, `.aprovarempresa <código>` e `.recusarempresa <código> [motivo]`.
- **No painel (Empresas e bancos)**, cada pedido aparece como um cartão:
  - você muda **tipo, nome, nível, caixa inicial e vagas**;
  - depois **aprova e cria** ou **recusa** (com motivo).
- Também no painel: ligar/desligar os pedidos, o nível e o caixa padrão, os dias de espera e o histórico dos pedidos decididos.
- **Aprovada**, a empresa é criada de graça: vira a principal ou uma extra (até 5). A pessoa é avisada no PV, e na recusa recebe o motivo.

### 🔙 v10.83.0

**Gráficos com informação em todo lugar**
- Imagens da `.bolsa`, `.investimentos`, `.bolsaempresas` e `.acaoempresa`:
  - linhas de grade com os valores;
  - horários embaixo;
  - máxima e mínima marcadas e o ponto de agora.
- O gráfico de velas do destaque mostra "24 h atrás / 12 h atrás / agora".
- No painel (aba Bolsa) e no site dos links, o gráfico do índice tem os mesmos valores, horários e máxima/mínima.

**Desenho do cartão ASTABANK no fundo azul**
- O cartão azul da aba Bolsa do painel ganhou os desenhos dourados do cartão ASTABANK.
- Embaixo dele aparecem maior alta, maior queda e o ativo que mais mexeu na última hora.

**Dar robô e gestor de presente (painel → Robôs de IA)**
- Escolha a pessoa (busca por nome ou número), o que dar (robô investidor, gestor de empresa ou Piloto Total), o plano e os dias.
- A pessoa não paga nada e é avisada no PV. Se ela já tem o mesmo plano, os dias são somados.
- Nas tabelas de robôs e gestores: **+7 dias**, **Pausar/Ligar** e **Encerrar**.

**Novas funções dos robôs**
- Robô investidor:
  - relatório do dia no PV às 21h;
  - vigia que avisa se o patrimônio cair mais de 5% no dia;
  - coleta o caixa das suas empresas quando você não tem gestor;
  - guarda 10% do troco da carteira na poupança.
- Gestor:
  - promove quem está há mais tempo no cargo (1 por dia, e o funcionário é avisado);
  - paga dividendo extra aos sócios quando o caixa sobra (a ação fica mais atraente).

### 🔙 v10.82.0

**Bolsa das empresas, bem mais completa**
- **Código de cada empresa** (ex.: `LABO3`): compre, venda e consulte usando o código, sem precisar marcar o dono.
- **Preço com humor**: a cota segue o valor justo, que sobe ou desce conforme o que acontece com a empresa:
  - sobe com lucro crescendo, muita procura, bons dividendos, campanha, franquias e gestor;
  - cai com greve, imprevisto, leilão, dono com nome sujo e dívida de socorro;
  - tem também um sobe-e-desce natural, sempre limitado a 20% por dia.
- **Ficha da empresa**: `.acaoempresa <código>` manda uma imagem com:
  - gráfico, valor de mercado, valor justo, "a cota se paga em X dias" e dividendo dos últimos 7 dias;
  - volume, sócios, "por que o preço está assim", maiores sócios, ofertas de jogadores e últimos negócios.
- **`.bolsaempresas` com imagem**: índice das empresas, maior alta, maior queda, melhor dividendo, tabela e notícias.
- **Ordens automáticas**: `.ordemcota compra|venda <código> <qtd> <preço>`. O bot compra ou vende sozinho quando o preço chega (confere a cada minuto, vale 7 dias).
- **Alertas de preço**: `.alertacota <código> <preço>` avisa no PV.
- **Notícias**: `.noticiasempresas`, com IPO, dividendo extra e altas ou quedas fortes.
- **`.minhascotas`**: mostra lucro ou prejuízo de cada cota e os dividendos já recebidos.
- O site dos links e o painel mostram tudo isso (código, humor, dividendo, gráfico).

**Passar empresa com sócios**
- Uma empresa com cotistas ou clientes agora pode ir para quem já tem empresa: ela vira a principal e a antiga vai para as extras.
- Só não dá se as duas tiverem cotistas ou clientes. Isso vale para o painel, as vendas e o leilão.

### 🔙 v10.81.0

**Nova imagem da bolsa (.bolsa) e novo site**
- Visual de app de corretora, com as cores do cartão ASTABANK (azul de nota e dourado).
- No topo: índice do mercado com gráfico das 24 h, quantos sobem e quantos caem e a inflação.
- **Destaque do dia**: gráfico de velas de 1 h, variação em 1 h, 24 h e 7 dias, e investidores.
- **Mercados**: um cartão por mercado com a média e uma tira de cor por ativo.
- **Ranking**: posição, raridade pelo risco (Comum, Raro, Épico, Lendário), preço, preço oficial, 24 h, 7 dias e mini gráfico.
- **Onde a galera investe**: quanto os jogadores têm em cada ativo.
- O site dos links ganhou o mesmo destaque, os mercados (tocar filtra) e o ranking com abas Altas, Quedas e Mais agitados.

**Fim do plano: tudo no banco**
- Quando o robô ou o gestor vence, ele vende o que comprou na bolsa, coleta o caixa das empresas, paga a alavancagem que pegou e **guarda tudo no banco**.
- A pessoa recebe no PV o que foi feito. Dá para desligar com `.robo aofim off` ou `.gestor aofim off`.

**Empresas: venda e várias por pessoa**
- `.anunciarempresa <preço>`: põe a empresa à venda por preço fixo (`#2` para outra empresa). `.anunciarempresa cancelar` tira da venda.
- `.empresasavenda`: lista as empresas à venda. `.comprarempresa <código>` compra na hora.
- Quem já tem empresa pode comprar, arrematar em leilão ou receber outra (até 5). Ela entra como empresa extra.
- O gestor, o imposto, as greves e os diplomas valem para **todas** as empresas da pessoa. O relatório do gestor mostra as extras.

**Painel: editor de empresas**
- Mostra todas as empresas de cada pessoa (principal e extras), com etiquetas "à venda" e "em leilão".
- **Trocar o dono**: busca por nome ou número, escolhe se o caixa fica com o dono atual e avisa os dois no PV.
- **Vender**: anunciar por preço fixo, vender direto para alguém ou abrir leilão (com lance mínimo e horas). Também dá para tirar da venda ou cancelar o leilão.
- **Tornar principal** para as empresas extras.

**Correção**
- O gestor não mostrava as ações no "ao vivo", no histórico nem nos avisos do PV: um comentário no código engolia essa parte. Corrigido.

### 🔙 v10.80.1

**Robôs que protegem o dinheiro**
- **O que fazia perder**:
  - o robô comprava e vendia a cada segundo (cada operação paga taxa);
  - o stop disparava logo depois da compra, por causa da própria taxa e das mudanças de inflação;
  - ele "se protegia" no Real, que sobe e desce com a inflação.
- **Agora**:
  - o stop e o alvo olham só a variação do preço desde a compra (sem taxa e sem inflação);
  - segura cada posição pelo menos 30 min (só vende antes se cair o dobro do stop);
  - compra só com sinal forte e subindo, no máximo 4 compras por hora.
- **Escudo**: com o mercado caindo, o robô para de comprar e o dinheiro fica **guardado no banco**, onde o valor não muda (nada de Real). Posições antigas no Real são vendidas e o dinheiro vai para o banco.
- **Trava do dia**: se a bolsa tirar mais de 1,5% do patrimônio num dia, ele para de comprar até o dia seguinte.
- **Seguro maior**: Elite devolve 30%, Master 60% e **Lendário devolve 100% de cada prejuízo** na bolsa.
- **Gestor**: só aplica o lucro na bolsa com o mercado forte; senão guarda no banco.

### 🔙 v10.80.0

**Até 5 empresas, cargos, transferência com multa**
- **Até 5 empresas por pessoa**: `.empresa abrir` funciona mesmo já tendo empresa; todas lucram o tempo todo. `.minhasempresas` lista todas, troca a da frente (`.empresa trocar 2`) e coleta todas de uma vez (`.empresa coletartodas`). O gestor cuida de todas (nas extras ele não mexe na bolsa nem divulga vagas).
- **Cargos**: Estagiário → Atendente → Supervisor → Gerente → Diretor (só 1). `.empresa promover @pessoa`, `.empresa rebaixar @pessoa`, `.empresa cargo @pessoa gerente`, `.empresa cargos`. Cargo mais alto ganha mais e rende mais lucro para a empresa. Quem é contratado começa como Estagiário.
- **Quem já trabalha não é contratado direto**: o botão *Me candidatar* avisa "você já trabalha na X" e oferece **Mudar de emprego**, pagando a **multa de saída** da empresa atual (vai para o caixa dela) só quando o novo patrão contrata. `.transferencia @dono` faz o mesmo. O dono define a multa com `.empresa multa <valor>`.
- `.sairdaempresa` avisa o patrão; demitir limpa o cargo e o salário.

### 🔙 v10.79.2

- **Vagas de emprego só no grupo onde a pessoa está**: o `.empresa divulgar` manda o anúncio (com o botão *Me candidatar*) apenas no grupo em que o comando foi usado, de graça, a cada 20 min por grupo. Acabou a divulgação paga em todos os grupos; o gestor divulga 1x por dia só no grupo da empresa.

### 🔙 v10.79.1

**Franquias refeitas e banco corrigido**
- **Franquias de qualquer lugar**: o `.franquia` lista as cidades (grupos do bot com Modo RPG) com quantas pessoas cada uma tem — é só tocar para abrir lá, até pelo privado. Antes só dava abrindo dentro do outro grupo.
- Cada franquia dá **+10% a +20%** de lucro (cidade maior, bônus maior); o limite sobe 1 a cada 10 níveis (5 → até 10). Dá para **fechar** uma franquia (volta 30%). O grupo recebe um aviso da nova franquia e o `.minhaempresa` mostra as franquias e o bônus.
- **Banco corrigido**: o `.minhaempresa` dava erro em banco recém-aberto (o banco nascia sem a "conta" dos clientes). Agora o banco já nasce pronto e os bancos antigos se ajeitam sozinhos.

### 🔙 v10.79.0

**Robôs com crédito, licitações, greves, concorrência e modo sem emojis**
- **Robôs pegam e pagam empréstimos**:
  - o investidor (Elite para cima) alavanca quando o mercado está forte e devolve em até 3 dias;
  - pega um empréstimo de emergência para não atrasar imposto;
  - paga a dívida sozinho.
- **Gestor usa crédito**:
  - do CEO para cima, pega empréstimo para subir de nível quando o nível se paga em menos de 5 dias;
  - paga a dívida do dono;
  - põe dinheiro no caixa quando fica baixo;
  - negocia greves, dá aumento preventivo;
  - disputa licitações sozinho.
- **`.licitacoes`**: o ASTABANK abre contratos do governo (merenda, obras, internet nas escolas, festa da cidade, satélite…) para cada ramo; ganha o **menor lance** quando fecha e o dinheiro cai na carteira.
- **Sindicato e greve**: se o lucro cresce muito e o salário não sobe há mais de 7 dias, a equipe pode parar (lucro pela metade). `.empresa negociar` → aumento ou bônus.
- **Concorrência**: muitas empresas do mesmo ramo dividem os clientes (até −25%); a líder do ramo ganha +8%. **Diploma do dono no ramo dá +10%**. Veja em `.empresa mercado`.
- **Caixa da empresa**: `.empresa depositar` (põe dinheiro da carteira) e `.empresa retirar` (tira com taxa de 5%). **`.empresa dividendo`** paga dividendo extra aos cotistas (a cota sobe 3%).
- **`.missaodupla @amigo`**: em 24 h os dois juntam uma meta de patrimônio novo; se conseguirem, cada um ganha 20% da meta.
- **`.semEmojis on`** (dono): tira os emojis de tudo o que o bot manda — mensagens, legendas e botões.

### 🔙 v10.78.0

**51 tipos de empresa, especialidades e novas ações do dono**
- **+25 tipos de empresa** (agora são 51): sorveteria, açougue, pet shop, floricultura, lavanderia, hamburgueria, restaurante japonês, barbearia, estúdio de tatuagem, lan house, estúdio de música, autoescola, clínica odontológica, agência de viagens, parque de diversões, arena de eventos, emissora de TV, operadora de telefonia, laboratório farmacêutico, shopping, usina solar, companhia aérea, seguradora, big tech e empresa espacial — muitas com produtos próprios. A lista do `.empresa abrir` agora vem separada por tamanho (pequenas, médias, grandes, gigantes, impérios).
- **Especialidade de cada ramo** (bônus automático): movimento à noite (+20% das 18h às 2h), de dia (+15% das 9h às 17h), fim de semana (+25%), clientela fiel (+1% por dia aberta, até +20%), receita estável (+8% sempre), eventos lotados (eventos rendem o dobro) e escala tecnológica (+1% por nível acima do 10).
- **`.empresa acoes`** (também em `.minhaempresa › Crescer › Impulsionar`):
  - promoção relâmpago (+30% por 2 h);
  - campanha de marketing (+15% por 24 h);
  - programa de fidelidade (+8% por 7 dias);
  - evento especial do dia (cada ramo tem o seu, pode lotar ou flopar);
  - parcerias entre empresas (`.empresa parceria @dono`, as duas ganham +6%).
- **Gestor** do Executivo para cima liga promoção, campanha e fidelidade sozinho quando o caixa paga; Presidente e Magnata também fazem o evento do dia.

### 🔙 v10.77.2

- **Painel › Robôs › Ao vivo refeito**: bem maior, com foto de iniciais de cada pessoa, plano, a ação em letra grande, etiqueta colorida (Compra, Venda, Guardou, Conta paga, Bolsa) e "há X s". Chega **em tempo real** (a cada 1,5 s, sem redesenhar a página), com animação em cada ação nova, filtros (Robôs, Gestores, Compras, Vendas, Contas, Bolsa) e contadores ao vivo (ações no último minuto, compras e vendas do dia, checagens).

### 🔙 v10.77.1

- **Painel: faixa de cotações mais lenta** — com 66 ativos ela passava rápido demais para ler. Agora a velocidade acompanha a quantidade de ativos (cerca de 4,5 s para cada um passar) e continua parando quando o mouse fica em cima.

### 🔙 v10.77.0

**Robôs e gestores a cada segundo, editor de velocidade e ASTABANK só segura a bolsa**
- **Robôs e gestores ao vivo**: agora o sistema checa todo segundo. O Trader Básico e o Gestor Estagiário agem a cada 1 minuto; todos os outros planos agem a cada segundo. As mensagens no PV saem em segundo plano (os robôs não param esperando o WhatsApp) e a economia é gravada no máximo a cada 3 s.
- **Painel › Editor da economia › Robôs e gestores**: muda a velocidade (em segundos) e o preço de cada modelo. Também em Painel › Robôs › Configurar cada modelo.
- **Quem contratou é avisado**: a cada mudança num modelo (velocidade, preço, funções…), quem tem aquele plano recebe no privado o que mudou ("Velocidade: a cada 1 min → a cada 30 s").
- **IA do ASTABANK só segura a bolsa**: em vez de negociar para lucrar, ela compra quando um ativo despenca (mais de 3% em 1 hora ou 9% em 24 h) e o preço para de cair. Vale para bolsas do mundo, ações, commodities e ativos do RPG (moedas e criptos com cotação real não dá para mexer). Negociar para lucrar virou opção, desligada (`.iabanco alternar especular`).

### 🔙 v10.76.0

**Relatórios limpos, 66 ativos, cédulas das moedas e IAs que protegem as empresas**
- **Relatórios dos robôs sem poluição**: ações repetidas viram uma linha só (ex.: "Guardou no Real — 6x · total 44,6 bi"), com placar de compras/vendas e resultado, sem emojis. Vale para o resumo no PV, o ao vivo, o `robo/gestor/iabanco agora` e os relatórios.
- **Robô mais calmo**: a proteção no Real acontece no máximo 1x por hora (e não passa de 40%), o Real não é mais vendido como "lucro garantido" e o dinheiro parado só vai pro Real a cada 6 h.
- **66 ativos na bolsa**: +7 moedas (dólar australiano, peso mexicano, rupia, won, peso chileno, rand, lira), +10 criptos (BNB, Cardano, TRON, Polkadot, Avalanche, Chainlink, Shiba, Toncoin, Uniswap, Stellar), **bolsas do mundo** (Ibovespa, S&P 500, Nasdaq, Dow Jones, Nikkei, DAX), **ações** (Petrobras, Vale, Itaú, BB, Magalu, Apple, Microsoft, Nvidia, Tesla, Amazon, Google, Meta), +7 commodities e +4 ativos do RPG. Filtros novos: `.bolsa bolsas` e `.bolsa acoes`.
- **Moeda oficial de cada investimento**: cada ativo mostra também o preço na moeda em que é negociado (Apple em US$, Ibovespa em R$, Nikkei em ¥…), no cartão da bolsa e no painel.
- **`.cedulas`**: imagem com as cédulas (desenho próprio, ilustrativo) de 16 moedas oficiais e o câmbio de hoje em reais e em moedas do bot.
- **Gestores protegem a empresa**: anti-falência (quita a dívida do dono antes do leilão), sustentar a ação (recompra cotas quando o preço cai abaixo do justo) e capitalizar (põe dinheiro do dono quando o banco ou o caixa fica sem dinheiro).
- **IA do ASTABANK segura as empresas**: fundo de estabilização (compra cotas de empresas que caíram demais e vende quando se recuperam; os dividendos vão para o cofre) e resgate de empresas perto da falência (compra cotas e paga a dívida do dono).

### 🔙 v10.75.0

**IA do ASTABANK ao vivo (1 segundo, 24h), muito mais funções nos 3 robôs e painel sem emojis**
- **IA do ASTABANK**: vem ligada e olha tudo **a cada 1 segundo, 24h** (ajustável). Grava só quando faz algo. Novas funções:
  - ajusta a taxa do Pix e o limite de empréstimo pela inflação;
  - débito automático da dívida de quem está negativado e tem saldo no banco;
  - vende da bolsa antes de emitir moeda;
  - relatório diário no PV do dono.
  - O `.iabanco aovivo` atualiza a cada 5 s por 10 min, e a aba do painel a cada 2 s.
- **Robô investidor**:
  - paga a fatura do cartão;
  - mantém uma reserva de emergência na poupança;
  - faz um aporte diário no ativo mais forte;
  - rebalanceia (nenhum ativo passa de 40%);
  - compra na queda (ativo que caiu forte e voltou a subir).
- **Robô gestor**:
  - ajusta o salário da equipe pelo lucro;
  - fecha as vagas quando a equipe enche;
  - liga e ajusta os cartões do banco pelo caixa;
  - devolve logo o socorro do ASTABANK;
  - reforça a segurança depois de um sinistro.
- **Painel e página pública sem emojis**: todos os emojis viram ícones SVG (Lucide), inclusive os que vêm do bot (nomes de ativos, empresas, registros dos robôs).

### 🔙 v10.74.0

**🏦 IA do ASTABANK + gestores na hora + botões que não somem**
- **`.iabanco`** (dono): uma IA que administra o banco central sozinha.
  - Segura a inflação perto da meta e mexe nos juros dos empréstimos, como uma Selic.
  - Aplica parte do cofre na bolsa: compra o que sobe, vende no stop/alvo e trava o lucro, sempre descontando a inflação.
  - Emite moeda quando o cofre fica abaixo da reserva.
  - Coleta o imposto das pessoas e das empresas todo dia.
  - Socorre bancos de jogadores sem dinheiro e cobra de volta com juros.
  - Auxílio opcional para jogadores quebrados.
  - Comandos: `ligar`, `desligar`, `agora`, `aovivo`, `log`, `carteira`, `vendertudo`, `meta`, `bolsa`, `intervalo`, `reserva`, `faixa`, `stop`, `alvo`, `alternar <função>`.
- **Painel › ASTABANK › IA do banco central**: aba para monitorar tudo ao vivo — cofre, bolsa, índice x meta, juros, carteira do cofre, bancos socorridos, registro de cada ação, liga/desliga de cada função e todos os ajustes.
- **Gestores na hora**: só o Estagiário age a cada 15 min, os outros agem todo minuto. Mais vantagens por plano: Gestor +3% de lucro e +6h de caixa; Executivo +6%, −5% de imposto e +12h; CEO +10%, −10% e +18h; Presidente +15%, −20% e +24h; Magnata +25%, −30% e +36h.
- **Botões não somem mais** depois de confirmar algo (Assinar, Ativar, Sim…): a resposta mantém os botões dos próximos passos. Antes aparecia "Escolha abaixo" sem nenhum botão.

### 🔙 v10.73.0

**🤖 IAs investem em empresas, gestor ao vivo e botões revisados**
- **Robô investidor** agora compra e vende **cotas das empresas dos jogadores** (escolhe as que mais rendem dividendos e estão baratas), pega **pechinchas** anunciadas abaixo do valor justo, vende quando a empresa vai mal, **aplica em CDB** e resgata os vencidos e **renova o seguro patrimônio**. Cada modelo libera mais funções (Pro: CDB e cotas; Elite: pechinchas e dividendos; Master/Lendário: seguro e sócio vigilante).
- **Robô gestor** funciona igual ao robô: age sozinho no intervalo do plano, manda o resumo no PV e tem **`.gestor aovivo`** (também no `.minhaempresa › Operação`) mostrando a última checagem, a próxima e tudo o que ele fez. CEO+ compra cotas de outras empresas com o lucro; Presidente/Magnata recompra as cotas da própria empresa anunciadas baratas.
- **Divulgar vagas em vários grupos**: escolha em quantos grupos anunciar (3, 5, 10, 20 ou todos) — o preço muda conforme a quantidade — confirme e o anúncio chega em cada grupo **com o botão “Me candidatar”** (antes podia chegar sem botões).
- **Botões revisados**: telas de valor (pagar fatura, depositar, sacar, doar, X1…) mostram **25% / Metade / Tudo** direto, sem esconder num menu; `.divida` tem Pagar tudo / Pagar parte; `.caixa` virou botões e passou a cobrar da carteira (corrigido o erro “economia inválida”); respostas que só tinham “📋 Menu” agora trazem botões do mesmo assunto (dinheiro, crédito, investimentos, empresa, cassino, RPG, pets, clã, mercado, imóveis).

### 🔙 v10.72.0

**💳 Bancos dos jogadores dão cartão de crédito + `.meubanco` para todo mundo**
- **`.meubanco`** agora é a conta de qualquer usuário (o app do ASTABANK): saldos, extrato, Pix, cobranças, chaves, mover dinheiro e todos os cartões. O painel do dono de banco virou `.creditobanco` e também está dentro do `.minhaempresa` (seção Banco: clientes e crédito, cartões, juros e crédito automático).
- **`.cartoesbanco`** (dono de banco): liga os cartões do banco e escolhe o limite máximo por cliente, os juros por dia da fatura atrasada e a anuidade; vê quantos cartões emitiu, quanto está em uso, quem está atrasado e bloqueia ou muda o limite de um cliente.
- **Clientes**: `.cartoes pedir` lista os bancos que dão cartão com o limite que você teria (pelo score); depois `.cartoes usar <banco>` faz as compras no crédito irem para esse cartão, e `.cartoes fatura <banco>` paga.
- **Como funciona o dinheiro**: o que o cliente gasta sai do caixa do banco (todo minuto); a fatura fecha no mês, vence dia 10 e o pagamento volta para o caixa do banco; atrasou, cobra juros por dia, derruba o score e bloqueia o cartão. O banco só emite até o que o caixa aguenta (caixa + 30% dos depósitos + 2 dias de lucro). A anuidade entra no caixa do banco.
- Painel › ASTABANK › Bancos supervisionados mostra os cartões de cada banco (em uso, limites, atrasados).

### 🔙 v10.71.1

**🔥 Controle da inflação com botão**
- **`.baixarinflacao`** (dono/subdono): menu com Baixar 5% / 10% / 25% / 50%, voltar ao índice 1, subir 10% e congelar/ligar a inflação automática. Também `.baixarinflacao 10`, `.subirinflacao 5`, `.baixarinflacao zerar`.
- Os preços mudam na hora (loja, cursos, empresas, robôs) e a inflação automática passa a contar a partir do valor novo — ela não volta sozinha para o valor antigo.
- Painel › ASTABANK: os mesmos botões (com confirmação) e o índice atual. O `.inflacao` mostra os botões para o dono.

### 🔙 v10.71.0

**🤖 Robôs e gestores bem mais ativos + painel que não pula sozinho**
- **Robô investidor:** entra em mais oportunidades (sinal mais sensível, posição menor quando o sinal é fraco), começa diversificado, **trava o lucro** quando um ativo cai do topo, reduz pela metade quando começa a cair e põe o dinheiro parado no Real para não perder para a inflação.
- **Gestor:** coleta com o caixa a 35% (ou a cada 2 h), guarda 50% de cada coleta para crescer e ganhou tarefas novas em todos os planos — **abrir vagas** quando falta gente, **divulgar as vagas em todos os grupos** (CEO+, 1x por dia, pagando a taxa ao ASTABANK) e **pôr a empresa na bolsa / repor cotas à venda** (Presidente+). O Estagiário agora também repõe o estoque e manda relatório; o Gestor também contrata, renova o seguro e investe no crescimento.
- **Painel:** a tela não se mexe mais enquanto você usa — ela só se atualiza sozinha depois de ~15 s sem rolar, clicar ou digitar, e no máximo a cada 10 s.
- Os robôs só gravam a economia quando fazem algo de verdade (antes gravavam todo minuto e faziam o painel atualizar à toa).

### 🔙 v10.70.1

**📈 Bolsa no editor de empresas do painel**
- Na lista de empresas, as que estão fora da bolsa ganharam o botão **📈 Bolsa** (25 cotas pelo preço justo, num toque).
- No **Editar**: pôr na bolsa escolhendo quantas cotas (atalhos 10/25/49) e o preço; para quem já está na bolsa, mudar as cotas à venda e o preço da cota, ver os sócios e **tirar da bolsa** (cada sócio recebe pelo preço atual — da carteira do dono e, se faltar, do cofre do ASTABANK).
- **Criar empresa** tem a opção de já criar na bolsa.

### 🔙 v10.70.0

**🏢 Minha empresa + 🏦 ASTABANK, o banco central**
- **`.minhaempresa`** — o painel do dono da empresa, tudo com botões: caixa (com % cheio), lucro, valor, equipe, imposto, bolsa e gestor; menu com coletar, pagar salários, ajustar salário, subir 1/5/máximo de níveis, aprimoramentos, funcionários (demitir e salário de cada um), candidatos, abrir vagas, divulgar, abrir capital, preços, estoque, seguro, franquias, robô gestor, mudar nome e vender.
- **Divulgar vagas em todos os grupos** (`.minhaempresa divulgartodos`): o anúncio com o botão *Me candidatar* vai para todos os grupos do bot com RPG. Custa uma taxa paga ao ASTABANK (fixa + por grupo, sobe com a inflação), com intervalo entre divulgações. Divulgar só no grupo atual continua grátis.
- **Abrir capital (IPO) com botões**: qualquer empresa escolhe 10, 25 ou 49 cotas no preço justo (ou 20% acima/abaixo) sem digitar números.
- **O banco do bot agora se chama ASTABANK** — é o banco central: recebe os impostos de todas as empresas, as taxas do Pix, as assinaturas dos robôs, as categorias de cartão e as divulgações de vagas.
- **Painel › ASTABANK** (seção própria na barra lateral): cofre em destaque, dinheiro nas contas dos clientes, dívidas a receber, gráfico do cofre, de onde vem e para onde vai o dinheiro (7/30/90 dias), impostos de cada empresa (cobrar, perdoar, cobrar todas de uma vez), maiores correntistas, bancos de jogadores supervisionados, injetar/retirar dinheiro do cofre e todas as taxas e juros num lugar só (Pix, empréstimo, bolsa, imposto das empresas e dos bancos, alvará, divulgação de vagas, FGC).

### 🔙 v10.69.1

**🏢 Editor de empresas no painel + preços dos robôs em mil/milhões/bilhões**
- Painel › Dinheiro › Empresas e bancos: botão **Criar empresa** (escolhe o dono pelo número, o tipo, o nome, o nível e o caixa — de graça para a pessoa) e **Editar** em cada empresa.
- O editor muda nome, tipo, nível, caixa, salário, vagas, estoque, juros do banco, cada aprimoramento e o preço de cada produto, e tem ações rápidas: **promover** ou rebaixar N níveis, **tudo no máximo**, pôr dinheiro no caixa, perdoar imposto, **transferir** para outro dono, dar ou tirar o **robô gestor** (plano e dias), demitir funcionários e fechar a empresa.
- Painel › Robôs de IA › **Preços dos modelos**: todos os preços dos robôs e gestores numa lista só, escritos do jeito que você fala (125 mil · 3 milhões · 2,5 bi · 1 tri), com o preço que o jogador paga hoje (com a inflação) do lado. O editor de cada modelo também aceita assim.

### 🔙 v10.69.0

**🏦 App do banco (ASTA BANK) — tudo com botões**
- **`.app`** — o app do banco: saldo de todas as contas, investido, cartão, chaves Pix e cobranças, com um menu que abre em janela para cada função.
- **`.saldo`** (tudo, conta por conta, com patrimônio líquido) e **`.extrato [dias]`** (entradas e saídas).
- **Chaves Pix** (`.chavepix`): celular, @apelido, e-mail ou aleatória (até 5). Quem souber a chave manda Pix sem precisar te marcar.
- **Pix por chave ou marcando** (`.enviarpix` / `.pixchave`): pergunta para quem e quanto, mostra a confirmação, deixa escolher carteira ou banco e manda o comprovante para os dois. `.comprovante` lista os últimos.
- **Cobranças** (`.cobrarpix @pessoa 500 pizza`): a pessoa recebe os botões Pagar (carteira) / Pagar (banco) / Recusar; quem cobrou é avisado. `.cobrancas` mostra as suas.
- **Mover dinheiro** (`.mover`): carteira ⇄ banco do bot ⇄ bancos de jogadores (dá até para abrir conta num banco novo direto daqui).
- **Cartões** (`.cartoes`): imagem do cartão, cartões virtuais (até 3, mesmo limite), bloquear/desbloquear (todos bloqueados = crédito travado) e categorias Gold (×1,6), Platinum (×2,5) e Black (×4 no limite) conforme o score.

### 🔙 v10.68.1

**🖼️ Imagens novas da bolsa e dos investimentos + página da bolsa refeita**
- As imagens do `.bolsa` e do `.investimentos` no WhatsApp ganharam o visual da "cédula" (o mesmo da página web): bloco azul com gravura dourada, Em alta / Em queda, mapa do mercado com cores proporcionais, empresas na bolsa, evolução, divisão do dinheiro e posições com mini-gráficos.
- Página web da bolsa refeita: cédula com a média do mercado e a barra de quem sobe/cai, Em alta / Em queda, mapa do mercado, tabela de cotações (preço, 1h, 24h, 7 dias e gráfico) com busca, filtros e ordenação.
- Página da carteira no celular: topo em duas linhas (nada cortado), abas grudadas no lugar certo, números dos gráficos abreviados (mi, bi) para não sair da tela, e o texto não aumenta sozinho no navegador do WhatsApp.
- Gráficos ignoram picos errados (um ponto absurdo não achata mais a linha).
- Botões: quando um comando tem mais de 3 opções, elas aparecem num menu que abre em janela (antes só apareciam 3). `.robo` e `.gestor` mostram todos os modelos assim, com preço e descrição.

### 🔙 v10.68.0

**🪪 Página web dos jogadores refeita do zero**
- O link pessoal (`.investimentos`) e a página da bolsa ganharam um visual novo: a **"cédula"** com o patrimônio em destaque e gravura desenhada na hora, tema **claro e escuro** (lembra a escolha), fontes próprias e números sempre em mil / milhões / bilhões.
- Carteira em **abas**: Resumo · Bolsa · Renda fixa · Empresa · **Robôs** · Extrato. A aba Robôs mostra o robô investidor e o gestor da empresa com o que fizeram por último; a aba Empresa mostra nível, porte, lucro, funcionários, estoque e aprimoramentos.
- Bolsa com **termômetro do mercado** (mapa de calor), busca, filtro por categoria e ordenação; tocar num ativo abre uma folha com preço, variação de 1h/24h/7d, gráfico (24h/7 dias/30 dias) e a sua posição nele.
- Dá para ir da carteira para a bolsa sem sair do link, e tudo se atualiza sozinho a cada minuto.

### 🔙 v10.67.1

**💸 Robôs pela metade do preço**
- Robô investidor (por semana): Básico **125 mil** · Plus **1,5 mi** · Pro **7,5 mi** · Elite **30 mi** · Master **90 mi** · Lendário **250 mi**.
- Gestor de empresa (por semana): Estagiário **200 mil** · Gestor **4 mi** · Executivo **20 mi** · CEO **75 mi** · Presidente **200 mi** · Magnata **500 mi**.
- Piloto Total cai junto (Lendário + Magnata com 20% off). Os preços ainda sobem com a inflação e podem ser mudados no painel.

### 🔙 v10.67.0

**🔴 Robôs ao vivo, mais modelos, Básico barato e promoção automática**
- **Tudo ao vivo:** os robôs e gestores rodam **todo minuto** (antes a cada 10 min / 1 hora). Cada modelo tem o seu ritmo: Básico 15 min, Plus 5, Pro 2, Elite/Master/Lendário **todo minuto**; Estagiário 30 min, Gestor 15, Executivo 10, CEO 5, Presidente 2, Magnata **todo minuto** (editável no painel).
- **`.robo aovivo` / `.gestor aovivo`** — manda uma mensagem que **se atualiza sozinha a cada minuto** (por 15 min) com a carteira, o lucro e as últimas jogadas.
- **Painel › Robôs de IA › Ao vivo agora** — feed em tempo real do que cada robô e gestor está fazendo.
- Avisos no PV chegam **juntos a cada 30 min** (configurável), para não lotar o privado; depois de vender um ativo o robô espera 30 min para recomprar (evita vai e volta).
- A rodada dos robôs abre e salva a economia de uma vez, sem pausas no meio, para nunca atropelar um comando de alguém.
- Painel: quantidades e valores dos investimentos (e preços grandes da bolsa) agora aparecem em mil, milhões, bilhões, quatrilhões… em vez de números enormes grudados.
- **Robô investidor:** Básico agora custa **250 mil/semana** (para todo mundo poder usar). Novos modelos: **Plus** (3 mi), **Master** (180 mi — devolve 25% de cada prejuízo) e **Lendário** (500 mi — até 30 ativos, stop de 2%, devolve 50% de cada prejuízo).
- **Gestor de empresa:** novo **Estagiário** (400 mil), **Presidente** (400 mi — ajusta preços pelo estoque, quita o imposto da empresa, +10% de lucro) e **Magnata** (1 bi — abre franquias sozinho, +25% de lucro).
- **Promoção automática:** quem já tinha o modelo mais alto (Elite / CEO) foi promovido de graça para o novo topo (Lendário / Magnata) pelo tempo que faltava, com aviso no PV. Vale também para os próximos topos.
- **Configuração de cada modelo no painel** (Dinheiro › Robôs de IA › Configurar cada modelo): nome, emoji, descrição, preço, dias, intervalo, máximo de ativos, taxa, stop/alvo padrão, stop mínimo, limite de uso, seguro de prejuízo, bancos, notícias, proteção, perfis liberados, tarefas da vida financeira; nos gestores: bônus de lucro, verba e bolsa máximas e tarefas. Dá para tirar um modelo da lista e voltar ao padrão.
- Piloto Total agora junta o Lendário + o Magnata.

### 🔙 v10.66.0

**🤖 Robôs de IA na economia + subir vários níveis + coletar impostos**
- **Robô investidor (`.robo`)** — uma "IA" paga por semana que cuida da sua bolsa: compra o que está subindo, vende no **stop de prejuízo**, garante o **alvo de lucro**, segue as notícias e se protege no Real quando o mercado cai. Planos **Básico / Pro / Elite** (caros, crescem com a inflação). Ajustes: perfil, stop, alvo, limite, de onde tira o dinheiro (carteira, banco do bot, bancos de jogadores), ativos, avisos no PV, `.robo agora`, `.robo historico`.
- **Vida financeira no piloto automático** — o robô paga impostos e parcelas, quita dívidas, coleta aluguéis, guarda o dinheiro solto no banco (com reserva) e procura o banco de jogador que rende mais (cada tarefa liga/desliga com `.robo tarefa`).
- **Robô gestor de empresa (`.gestor`)** — planos **Gestor / Executivo / CEO**: coleta o caixa, **paga os funcionários todo dia** no horário escolhido, repõe estoque, renova o seguro, usa uma verba para subir de nível e comprar aprimoramentos, contrata candidatos, aplica parte do lucro na bolsa e ajusta os juros do banco. Relatório diário no PV.
- **Piloto Total (`.pilototal`)** — Trader Elite + Gestor CEO juntos com 20% de desconto: a IA cuida da vida financeira inteira e da empresa.
- **Subir vários níveis de uma vez** — `.empresa melhorar 5` / `max` e `.aprimorar marketing 3` / `max`, com **taxa de urgência** (+15% por nível extra, até +150%).
- **Estudar sem esperar** — `.tempoaulas off` (dono) ou painel › Banco central › Estudos: cada `.estudar` já é uma aula.
- **Coletar todos os impostos** — botão no painel (Impostos) e `.cobrarimposto coletar`: tira de cada boleto aberto na hora e manda para o tesouro.
- Painel: nova aba **Dinheiro › Robôs de IA** (quem assinou, lucro, operações, ligar/desligar e preço).

### 🔙 v10.65.1

- 🎓 **Tempo das aulas pela metade**: o padrão entre um `.estudar` e outro caiu de 20 para **10 minutos**.
- ✏️ **Editor do painel** (Dinheiro › Controle › Editor › Cursos): nova coluna **"Minutos entre aulas"** para cada curso (0 = sem espera). A mensagem do bot mostra o tempo certo de cada curso.

### 🔙 v10.65.0

- ⬆️ **Empresas vão até o nível 50** (antes era 10), com 5 portes: 🌱 Pequena (1–10), 🏬 Média (11–20), 🏙️ Grande (21–30), 🌐 Corporação (31–40) e 👑 Império (41–50). Depois do nível 10, o lucro cresce mais por nível e a melhoria fica mais cara.
- 🔧 **Aprimoramentos** (`.aprimorar`), comprados à parte e com vários níveis cada:
  - Para todas: 📣 Marketing (+6% de lucro), 🤖 Automação (+8%), 🗄️ Cofre (+12 h de lucro guardado) e 🛡️ Segurança (menos imprevistos e prejuízos).
  - Para estabelecimentos: 📦 Armazém (+250 de estoque).
  - Para bancos: 🏦 Cofre-forte (+60% no limite de depósitos, até 15 níveis), 🏢 Agências (+10% de lucro e +2 vagas) e 💳 Mesa de crédito (pode emprestar mais dos depósitos).
- 🏦 **Limite de depósitos dos bancos muito maior**: 60 dias de lucro + 30 dias por nível, × cofre-forte. Um banco nível 1 sai de ~374 milhões para ~1,1 bilhão, e no topo (nível 50 com cofre-forte 15) passa de **trilhões**. No painel (Dinheiro › Empresas e bancos) dá para multiplicar o limite de todos os bancos.
- 🛟 **Fundo garantidor**: o limite por cliente subiu de 1 milhão para **100 milhões** (corrigido pela inflação).

### 🔙 v10.64.1

- 🏠 **Início mais útil**: saudação e atalhos numa linha só; a saúde do bot virou uma fileira de indicadores; números numa faixa; gráfico de atividade grande com o "Agora" ao lado; embaixo ficam os mais usados, os comandos por hora, a economia agora e o dinheiro mexendo ao vivo. Acabou o espaço vazio.
- 👥 **Pessoas em tabela** por padrão, com linhas mais compactas (os cartões continuam no botão "Cartões").
- 🕯️ **Velas (candles) na Bolsa**: botão Linha/Velas no gráfico do ativo. Cada vela mostra abertura, máxima, mínima, fechamento e variação ao passar o mouse.
- 📊 **Comparar períodos**: em Gráficos › Uso e › Por grupo, os comandos por dia aparecem ao lado do período anterior, com a variação no topo (▲/▼ %). Em Gráficos › Dinheiro, o que entrou aparece ao lado do período anterior.

### 🔙 v10.64.0

- 🖥️ **Painel redesenhado do zero** (estilo "mesa de operações", pesquisado para não ter cara de IA):
  - **Todos os botões na barra lateral**: Início, Dinheiro (com todas as seções da economia: Visão, Mercado, Crédito, Jogos, Controle), Gráficos, Grupos e mensagens, Proteção, Visual e Sistema. Os grupos abrem e fecham, e o painel lembra quais você deixou abertos.
  - **As informações usam 100% da largura** da tela. Saíram as pílulas e os menus duplos de dentro das páginas.
  - Visual novo: fonte IBM Plex Sans (local, sem depender do Google), cor de destaque azul-cobalto no lugar do violeta, painéis com filete fino em vez de cartões grandes, números em faixa e menos sombra e gradiente. O violeta e as outras cores continuam em Aparência.
  - **Bolsa em tabela** (estilo terminal): ativo, preço, 24h, tendência e fonte numa lista. O gráfico do ativo escolhido fica fixo ao lado.
- 📈 **Gráficos novos com uPlot** (o mesmo motor de gráficos do Grafana): régua com o valor ao passar o mouse, legenda com os valores, **zoom arrastando** (dois cliques voltam) e redesenho no tamanho da tela. Vale para todos os gráficos de linha do painel (Início, Economia, Bolsa, Gráficos, inflação...).
- 💵 `.pagarfuncionarios` agora **avisa cada funcionário no privado** que o dinheiro caiu, e o dono recebe botões para ajustar.
- ✏️ **`.ajustarsalario`**: `.ajustarsalario 5k` muda o salário de todos e `.ajustarsalario @pessoa 8k` muda o de uma pessoa só, que também é avisada no privado.

### 🔙 v10.63.1

- 🔕 **Avisos automáticos nos grupos só quando você liga**: notícias do mercado, eventos, loteria/liga e fim da temporada agora têm cada um o seu interruptor no painel (Dinheiro › Controle › Banco central › Avisos), e começam **desligados**. Além disso, só recebem avisos os grupos onde um admin ligou com `.avisosmercado on` (ou ligou o RPG na mão com `.modorpg on`).
- 🏆 **Acabou o spam de troféus**: na primeira vez, os troféus que a pessoa já tinha são marcados em silêncio. Depois, o aviso no privado vai só para quem usou o bot nas últimas 24h, no máximo 1 por dia, e com pausa entre as mensagens.

### 🔙 v10.63.0

- 🧠 **IA que controla o bot** (Google Gemini ou Groq):
  - **Painel › Mais › IA (Gemini e Groq)**: escolha o provedor, cole a chave, carregue a lista de modelos e escolha um. Lá também ficam nome, personalidade, quando ela responde, permissões, comandos proibidos, moderação, um chat de teste e o registro do que ela fez.
  - **Com comando**: `.ia <pedido>` (ex.: `.ia abre uma cafeteria pra mim`, `.ia quanto eu tenho?`). Também tem `.iastatus` e `.iaesquecer`.
  - **Sem comando**: ela responde quando marcam ou respondem o bot, quando a mensagem começa com o nome dela e no privado (cada opção liga e desliga no painel).
  - **Ela age de verdade**: roda qualquer comando do bot **em nome de quem pediu**, e o próprio comando confere a permissão. Um membro nunca consegue fazer coisa de admin ou de dono pela IA. Ela também procura o comando certo sozinha. Só o dono pode pedir para ela mandar mensagem a outros chats ou listar grupos.
  - **Moderação automática** (`.iamoderar on` no grupo): a IA apaga spam, golpes e ofensas pesadas (e divulgação, se ligar).
  - 🔒 As chaves ficam só em `dados/database/ia-agente.json`: não vão para o zip nem para o GitHub, e o painel mostra só o final delas.

### 🔙 v10.62.0

- 🏙️ **A cidade**:
  - 📦 **Estoque e fornecedores**: estabelecimentos gastam 1 unidade por venda e repõem com `.repor`. Fábrica, supermercado, transportadora e padaria da galera podem ser **fornecedores** (`.fornecedor @dono`) e ficam com 80% da compra.
  - 🗺️ **Franquias**: `.franquia abrir` coloca sua empresa em outro grupo (cada grupo é uma cidade), com +15% de lucro por franquia.
  - ⭐ **Avaliações**: depois de comprar, a pessoa dá de 1 a 5 estrelas. A nota mexe no lucro e no preço da cota.
  - 🔨 **Falência e leilão**: quem fica negativado por 3 dias tem a empresa leiloada (`.leiloesempresas`, `.lanceempresa`). O dono também pode leiloar (`.leiloarempresa`).
  - 🛡️ **Seguro empresarial** (`.seguroempresa`) contra imprevistos aleatórios: assalto, incêndio, crise no setor e fiscalização.
  - 🏛️ **Prefeito do grupo**: eleição mensal (`.votarprefeito`, `.apurar`). O prefeito cobra até 5% de imposto nas compras da cidade e fica com metade.
  - 🏠 **Imóveis**: terrenos e construções (casa, ponto comercial, galpão, prédio). A construtora da galera recebe pela obra. O aluguel é passivo ou pago por uma empresa inquilina, que ganha bônus de lucro.
  - 💞 **Conta conjunta** (`.conjunta @pessoa`): rende 0,8% ao dia e divide o saldo ao encerrar.
  - 🦹 **Roubo e polícia**: `.roubar` com chance, multa e cadeia. A vítima pode `.denunciar` em até 1 hora. Também tem `.procurados`.
  - 🏆 **20 troféus** com prêmio (`.trofeus`), **cartão de perfil** em imagem (`.perfileco`) e **campeonato entre grupos** pelo PIB do mês (`.campeonato`).
  - 🎉 **Eventos novos**: feriado (estabelecimentos vendem em dobro), Black Friday (loja com 30% de desconto) e apagão.
- 📢 **Vagas com botão**: `.empresa divulgar` posta a vaga com o botão **Me candidatar**. O pedido chega no **privado do dono** com Contratar/Recusar, e o candidato recebe a resposta.
- 🔘 **Botões em todos os comandos**: os comandos citados na resposta viram botões automaticamente; quando não há nenhum, aparece um botão "Menu".
- 🖥️ Painel:
  - Na Economia, o menu agora tem os 5 grupos em cima e as seções embaixo, sem barra rolando de lado.
  - Novas abas **Cidade** (eventos com um toque, ajuste "economia mais difícil/fácil", alertas, campeonato, prefeituras, leilões) e **Mapa da economia** (quem controla o quê).
  - Alinhamento e textos arrumados no tema claro.
  - **Alertas no seu privado** quando alguém ganha rápido demais, um banco fica sem dinheiro ou o tesouro fica baixo.

### 🔙 v10.61.0

- 🖥️ **Painel de admin com estrutura nova, estilo app de banco**: 5 áreas fixas (Início, Dinheiro, Gráficos, Grupos e Mais). No PC fica uma barra lateral estreita com ícones; no celular, uma barra embaixo. As páginas de cada área aparecem em pílulas no topo, e o resto do painel fica em **Mais**, numa grade de atalhos. A Economia perdeu o menu duplo: as seções viraram pílulas.
- 📊 **Gráficos novos** (nova área **Gráficos**), todos com dica ao passar o mouse/dedo, legenda e redesenho automático no tamanho da tela:
  - **Dinheiro**: dinheiro em circulação (carteiras, bancos, bolsa), onde está o dinheiro, entrou × saiu por dia, saldo de cada dia, o que mais mexe no dinheiro, horário em que mais mexe, faixas de riqueza, mais ricos, concentração, dívidas e tesouro, jogadores.
  - **Uso do bot**: comandos e pessoas por dia, mapa de calor (dia da semana × hora), comandos mais usados, quem mais usa, grupos mais ativos.
  - **Por pessoa**: patrimônio, carteira e banco ao longo do tempo, ganhou × gastou, de onde vem e para onde vai o dinheiro, comandos por dia e quando usa o bot. Também abre pelo botão "Ver gráficos" na ficha da pessoa.
  - **Por grupo**: comandos e pessoas por dia, mapa de calor, comandos e membros mais ativos. Também abre pelo botão "Gráficos" na janela do grupo.

### 🔙 v10.60.0

- ⚔️ **Modo RPG ligado por padrão** em todos os grupos e também no **privado**. Um admin desliga com `.modorpg off`. Quem manda qualquer mensagem já ganha a conta com **1 mil moedas**.
- 🏪 **Estabelecimentos**: cafeteria, padaria, bar, boate, academia, cinema, hotel, pizzaria, farmácia, livraria, salão, supermercado, hospital, escola (e lanchonete/restaurante agora vendem também). O pessoal entra com `.lugares` e `.visitar @dono`, compra com botões, ganha bônus e o dinheiro vai para o caixa do dono. O dono muda os preços com `.empresa preco`.
- 🏗️ Novas empresas: transportadora, construtora e mineradora.
- 💼 **Vagas e salário**: `.empresa vagas 2 5k`, `.empresa salario`, `.empresa candidatos` (contratar/recusar com botão). O pessoal vê em `.vagasempresas` e se candidata com `.candidatar @dono`. `.pagarfuncionarios` paga todo mundo de uma vez (caixa → carteira do dono). Bancos podem ter mais funcionários.
- 🛍️ **Loja nova com botões**: comida, energia, estudo, sorte e baús. Os itens vão para a `.mochila`; use com `.usar`. Bônus ativos em `.bonus`.
- 🏦 Bancos de jogador **emprestam** (`.empresa credito`, `.creditobanco`), com **fundo garantidor** pago pelo tesouro se o banco quebrar.
- 📉 **Ordens automáticas** (`.stoploss`, `.vendaem`, `.compraem`, `.ordens`) e **notícias** que mexem no mercado (`.noticias`).
- 🤝 **Mercado de cotas** entre jogadores (`.anunciarcota`, `.ofertas`) e **compra de empresas** (`.comprarempresa`).
- 🏆 **Temporada mensal** com prêmios (`.temporadaeco`), **resumo da semana** (`.minhasemana`) e **metas** diárias/semanais (`.metas`).
- 🖥️ Painel: as **empresas e bancos dos jogadores aparecem na Bolsa** (com gráfico e sócios), aba **Tesouro**, exportar planilha, e ao dar/tirar dinheiro dá para escolher **carteira, banco do bot ou um banco de jogador**.

### 🔙 v10.59.1

- 📈 O `.investir` agora mostra os **bancos e empresas da galera que abriram capital** junto com os ativos da bolsa. Também dá para investir direto: `.investir @dono 3` ou `.investir <nome da empresa> 3` (quantidade de cotas).

### 🔙 v10.59.0

- 🏦 **Banco na bolsa**: quem tem banco/cooperativa e **mais de 100 milhões** de patrimônio pode abrir o capital (`.empresa ipo`). As ações dos bancos aparecem no `.bolsa` (imagem e link) e em `.investirbanco`, com botão para comprar. O mínimo é configurável no painel.
- 🏧 **Contas nos bancos**: `.abrirconta`, `.minhascontas`, `.fecharconta`. O `.depositar` e o `.sacar` perguntam **em qual banco** (o do bot ou os bancos onde a pessoa tem conta), e toda confirmação mostra de qual banco foi.
- 🏛️ **Imposto de empresas e bancos**: retido na hora do `.empresa coletar` — % do lucro (empresas 10%, bancos 15%) + alvará diário sobre o valor da empresa; vai para o tesouro. `.impostoempresa` · painel › Empresas e bancos.
- 🖥️ **Painel arrumado**: não pula mais para o topo nem troca de aba sozinho, sem "carregando" piscando, atualiza no máximo a cada 8 s; visual original de volta (a paleta Reino foi retirada) e ícones das abas novas consertados.
- 🎨 Imagens do `.bolsa`, `.investimentos`, `.grafico` e do carnê no mesmo visual do painel.

### 🔙 v10.58.0

- 🧾 **Empréstimo parcelado**: `.emprestimo 5k 6x` — os juros vêm de uma tabela que o dono edita no painel (quanto mais parcelas, mais caro); score bom paga menos.
- 🤖 **Cobrança automática**: no vencimento o bot tira sozinho da carteira (e do banco). Sem saldo, a pessoa fica **bloqueada**: só funcionam os comandos de pagar e de ganhar dinheiro (lista editável no painel) e metade do que ela ganhar vai direto para a parcela. Pagou, desbloqueia na hora. Aviso no privado antes de vencer.
- ➕ **Junto**: carnê em imagem (`.parcelas`), adiantar parcelas (`.pagarparcela`), quitar com desconto nos juros (`.quitaremprestimo`), `.renegociar`, fiador com juros menores (`.emprestimo 5k 6x @amigo` → `.fiador aceitar`), `.simularemprestimo`, `.historicoemprestimos`. Dono: `.emprestimos`, `.cobrarparcelas`, `.prorrogar @pessoa`, `.emprestimoconfig`.
- 🖥️ **Painel → Economia → Empréstimos**: tabela de juros com simulador, todas as regras, quem está pagando (parcelas em barrinhas) e ações (cobrar, dar prazo, tirar multa, perdoar).
- 🌐 **Página do link refeita** no estilo do painel do dono, e o bot só manda o link depois que ele já está respondendo (antes podia abrir sem carregar).

### 🔙 v10.57.0

- 🎨 **Visual novo "Pregão do Reino"** (azul-abissal, dourado de moeda, violeta de grimório): imagens do `.bolsa` (mapa de calor do mercado + destaques com gráfico), `.investimentos` (extrato com gráfico de evolução, divisão do dinheiro e mini-gráfico em cada ativo) e `.grafico` refeitas; o painel ganhou a paleta **Reino** (padrão, dá para trocar em Aparência).
- 🌐 **Link público com gráficos**: o `.investimentos` manda no privado um link **só da pessoa** com a carteira ao vivo (evolução 24h/7d/30d, divisão, CDBs, poupança, cotas, bancos, operações) e o `.bolsa` manda o link da bolsa completa. Servidor separado, só leitura, via túnel grátis do Cloudflare (baixado sozinho). O painel do dono continua só no PC. `.linkpublico`
- 💰 **Valores por extenso**: 2,5 mil · 3,45 milhões · 1,2 bilhão · 7 quatrilhões (no bot, nas imagens e no painel). A galera pode digitar dos dois jeitos. `.formatovalores extenso|numero`
- 📉 **Bolsa corrigida**: mudar "moedas por real" fazia todos os ativos reais pularem juntos e parecia que a bolsa estava subindo. Agora o histórico é reescalado (e os saltos antigos foram consertados), e o `.investir` explica a taxa (começa em −taxa e quanto precisa subir para empatar).
- ⏳ **Imposto só no RPG e com atraso que piora**: vale só para quem está em grupo com Modo RPG; quem não paga fica com a economia travada em níveis (🟡 → 🟠 → 🔴 → ⚖️ penhora) e multa diária.
- 🏦 **Bancos de jogadores e bolsa das empresas**: empresas tipo banco/cooperativa aceitam depósitos e pagam juros (com limites para não quebrar); donos podem abrir capital (`.empresa ipo`) e os outros compram cotas (`.bolsaempresas`, `.comprarcota`, `.vendercota`, `.bancos`, `.depositarbanco`).
- 🤝 **Social**: cofre do grupo com votação (`.cofre`), vaquinha (`.vaquinha`), empréstimo entre jogadores (`.emprestar`, `.contratos`), leilão de bens penhorados (`.cobrar @user leilao`, `.leiloes`, `.lance`) e **cartão de crédito** (`.cartaocredito`, `.fatura`; abrir empresa, seguro, CDB e curso aceitam `cartao`).
- 🛡️ **Proteção**: alerta no privado do dono (ganho de repente, várias contas mandando para a mesma pessoa), limite diário de pix e doação, e registro de tudo que dono/subdonos fazem.
- 🖥️ **Painel → Economia reorganizado** em grupos, com abas novas: Investimentos (gráficos por pessoa), Empresas e bancos, Cartões e P2P, Cofres e leilões, Proteção, **Editor** (salários, cursos, loja e prêmios) e Link público.

### 🔙 v10.56.0

- 🏛️ **Imposto (Receita do bot)**: o dono gera uma rodada (`.cobrarimposto` ou pelo painel) e **cada pessoa recebe um boleto de acordo com a grana dela** (carteira + banco, em faixas progressivas como o imposto de renda — configuráveis). O bot **anuncia em cada grupo quanto cada um deve**, com botão *🧾 Pagar meu imposto*, ou manda no privado. Pagamento parcial, carteira e banco, lembrete antes de vencer, e **quem não paga fica com o valor + multa como dívida**. Pode cobrar sozinho todo mês. `.imposto`, `.pagarimposto`, `.impostoconfig`. Painel: **Economia → Impostos** (rodadas, quem pagou, editor de faixas, ajustes)
- 📊 **Score de crédito** (300 a 1000): sobe pagando dívida e imposto em dia, cai atrasando. Muda o limite e os juros do empréstimo. `.score`
- 🐷 **Poupança** (rende todo dia), 🔒 **CDB** (7/15/30 dias, rende mais) e 🛡️ **Seguros** (cassino devolve 10% das perdas; patrimônio protege metade dos bens na penhora)
- 🏢 **Empresas dos jogadores**: abra uma das 8 empresas, colete o lucro por hora, melhore até o nível 10 e **contrate outros jogadores** (eles recebem parte de cada coleta). `.empresa`, `.empresas`
- 🌍 **Eventos econômicos aleatórios**: crise, boom, feirão de juros, happy hour no cassino, bolha do AstaCoin, crise do petróleo e dia do trabalhador — mudam salários, juros, preços e a vantagem da casa por algumas horas, avisados nos grupos. O dono pode começar um com `.eventoeco`
- ⚔️ **X1** (`.x1 @pessoa 10k`) com botões aceitar/recusar, 🎡 **roleta ao vivo** (`.roletaaovivo`: todo mundo aposta na mesma rodada) e 🛑 **autoexclusão do cassino** (`.autoexclusao 7d`)
- 💾 **Backup automático diário** dos dados em `dados/backups-auto` (fora da pasta database), com página **Backups** no painel para fazer, restaurar (guardando antes o estado atual) e apagar
- 🔐 A chave da IA (NVIDIA) saiu do código: agora fica no `config.json` (`apikey_nvidia`) e não vai para o GitHub
- 💼 `.carteira` mostra poupança, CDB, empresa, imposto a pagar, score e seguro

### 🔙 v10.55.3

- 💵 **Botões de valor de acordo com o saldo**: em vez de sempre 100 / 1k / 10k, os botões mostram 10%, 25% e metade do que a pessoa tem, e o botão **💰 Outros valores** abre uma lista com 75%, tudo e valores redondos até o saldo
- ⌨️ **Qualquer valor digitado funciona**: `750`, `2.500`, `2,5k`, `5 mil`, `1 milhão`, `R$ 300`, `300 moedas`, `.2500`, `tudo`, `metade`. Se digitar mais do que tem, o bot avisa e deixa tentar de novo; se escrever algo que não é valor, ele explica. Conversa normal continua sendo ignorada

### 🔙 v10.55.2

- 📢 **Cobrança nos grupos**: `.cobrar @pessoa grupos` marca o devedor com a cobrança em **todos os grupos em que ele está** junto com o bot; `.cobrar todos grupos` manda, em cada grupo, a lista de quem dali está devendo (com botões *Pagar tudo* / *Pagar uma parte*). Um grupo de cada vez, sem sobrecarregar o WhatsApp. Admins podem desligar no grupo deles com `.cobrancasgrupo off`. No painel: botões **📢 Nos grupos** e **📢 Cobrar nos grupos**

### 🔙 v10.55.1

- 📨 **Cobrança de dívidas pelo dono** (`.cobrar`): escolha o devedor nos botões e cobre **no privado** (a pessoa recebe a cobrança com botões *Pagar tudo* / *Pagar uma parte*), **no grupo** (marcando), **negative** (com multa) ou **penhore os bens** — o bot tira à força da carteira, depois do banco e depois da bolsa até quitar. `.cobrar todos` cobra todo mundo de uma vez. No painel (Economia → Dívidas e na ficha) há os botões **Cobrar**, **Penhorar** e **Cobrar todos**, e a tabela mostra quantas vezes cada um já foi cobrado

### 🔙 v10.55.0

- 🎰 **Cassino de verdade** (`.cassino`): 16 jogos com regras claras e matemática honesta (a casa fica com ~3% em média, ajustável) — dobro ou nada, cara ou coroa, dado, roleta europeia, double, crash, plinko, **tigrinho com jackpot acumulado**, raspadinha, caixa misteriosa, jogo do bicho, corrida de cavalos, **mines** e **blackjack** interativos, **loteria com sorteio diário** e **bets da Liga ASTA** (jogos com odds e resultado automático). `.meucassino`, `.rankcassino`, `.jackpot`. Os jogos antigos (viciados) foram trocados
- 🔘 **Tudo com botões e perguntas**: `.investir` mostra os ativos para tocar, depois o bot **pergunta o valor** — e só quem pediu pode responder (os outros são ignorados; *cancelar* desiste). Vale para resgatar, gráfico, empréstimo, pagar dívida, depositar, sacar, pix e todos os jogos do cassino
- 💼 **54 empregos** em 10 áreas (do estagiário ao astronauta), com **cargos e promoção** (Júnior → Lenda), **nível profissional**, **cursos e faculdades** (`.cursos`, `.estudar`), eventos no trabalho, hora extra, bico e ranking. Empregos especiais: **investidor** (dividendos da carteira), banqueiro, day trader, magnata, youtuber/influencer que viralizam
- 📈 **Bolsa com 20 ativos**: Real, dólar, euro, libra, iene, yuan, dólar canadense, franco suíço, peso argentino, bitcoin, ethereum, solana, litecoin, XRP, dogecoin, ouro, prata, petróleo, AstaCoin e MemeCoin. `.bolsa` e `.investimentos` agora mandam um **cartão em imagem** (com filtro: `.bolsa cripto`)
- 🖥️ **Painel → Economia refeito do zero**: menu lateral, letreiro da bolsa, concentração de riqueza, fluxo por hora, mapa de calor, grupos mais movimentados, pódio, cartões de pessoas, **aba Cassino** (lucro da casa, retorno real de cada jogo, liga, loteria, ajustes) e **Banco central** (dar para todos, cobrar imposto, perdoar todas as dívidas)
- ⚡ **Painel inteiro ao vivo**: qualquer mudança nos dados (pelo WhatsApp, pelo painel ou sozinha) aparece na hora em todas as páginas, sem recarregar

### 🔙 v10.54.0

- 💰 **Economia completa no painel web** (Economia → 6 abas): números do dinheiro no bot, gráfico do dinheiro ao longo do tempo, **cada moeda que entra ou sai ao vivo** com o nome e o número da pessoa, o comando, o grupo e **quem fez** (o responsável), busca e exportação para planilha, ficha de cada pessoa (dar, tirar, definir, perdoar, negativar, zerar), mercado, dívidas e ajustes. O Início também mostra a "Economia agora"
- 📈 **Bolsa em tempo real**: dólar, euro e bitcoin com a **cotação real** + Ouro e AstaCoin simulados — `.bolsa`, `.investir dolar 5k`, `.resgatar dolar tudo`, `.investimentos`, `.grafico bitcoin 7d`. O bot **avisa nos grupos RPG** quando um ativo sobe ou cai muito (`.avisosmercado on/off`)
- 🔥 **Inflação**: quanto mais dinheiro circula, mais sobem os preços da loja, os salários e as cotações (`.inflacao`)
- 💳 **Empréstimo, dívida e negativação**: `.emprestimo 10k` (juros por dia e prazo), `.pagardivida tudo`, `.divida`, `.devedores`. Quem não paga no prazo fica **negativado**: multa, comandos como apostar/pix/comprar bloqueados e metade do que ganhar vai direto para a dívida. O dono perdoa com `.perdoardivida @pessoa` ou pelo painel
- 🔢 **Valores grandes**: até 1 quatrilhão por vez, aceitando 1.000.000 · 5k · 2kk · 3m · 1b · 2tri (no bot e no painel). Antes o painel dizia "inválido" com pontos e o `.pix 10.000` mandava só 10
- 🐛 Corrigido: `.casal`, `.rankinfiel` e outras brincadeiras davam erro em grupos novos; `.pix`/`.doar` para quem tem LID de 13 dígitos

### 🔙 v10.53.1

- 💝 **`.doar` agora doa para a pessoa**: `.doar @pessoa 5000` (ou respondendo a mensagem dela) tira da sua carteira e coloca na carteira dela, sem taxa. Sem marcar ninguém, continua sendo a doação para o tesouro do RPG — e a resposta deixa isso claro
- 💸 **Dinheiro que "sumia" no `.pix` / `.transferir` / `.doar` / `.presente` / `.roubar`**: quando a pessoa era marcada pelo número de telefone, o bot criava uma conta separada e ela não via o dinheiro. Agora toda marcação (e toda mensagem respondida) é ligada à conta certa da pessoa
- 🎁 `.presente @pessoa item 2` lê o item certo mesmo com a marcação antes; dá para responder a mensagem da pessoa
- 🎒 `.inventario` mostra também ingredientes (peixe, carne…) e materiais (minérios)
- 🎞️ **Figurinhas animadas mais fluidas**: antes ficavam com 9–13 quadros por segundo (travadas); agora 15–24, com a qualidade só um pouco menor. As figurinhas guardadas no cache são refeitas
- 🖥️ **Painel web voltou ao visual clássico**, mantendo as páginas novas (Registros, Conta e diagnóstico, Comandos bloqueados, Sub-bots) e as opções novas

### 🔙 v10.53.0

- 🫧 **Painel web estilo Liquid Glass** (desfeito na v10.53.1 — voltou o visual clássico): vidro fosco sobre um fundo de luz em movimento, menu lateral flutuante, barra de baixo flutuante no celular, botões e chaves no estilo iOS, tema claro e escuro
- 🎨 **Aparência**: 6 fundos de luz (Aurora, Oceano, Pôr do sol, Floresta, Neon rosa, Grafite), 9 cores de destaque, vidro forte/leve/sem (para PC fraco) e fundo animado ou parado
- 🪪 **Página Registros**: ligar/desligar registro de grupo, análise e PV; aprovar ou recusar pedidos (o grupo recebe a moldura); registrar um grupo ou **todos de uma vez**; remover/renovar; editar os termos e a validade
- 🩺 **Página Conta e diagnóstico**: número do bot, restrição do WhatsApp, mensagens enviadas e recusadas, versões (bot, Baileys, WhatsApp Web), modelos de IA fora do ar, diagnóstico do dia, link do painel com botão de copiar e **trocar a senha**
- 🚫 **Página Comandos bloqueados** (bloquear/liberar um comando para todo mundo) e **Sub-bots** (reconectar/remover)
- ⚙️ Mais opções em Configurações: barra de progresso, modo economia, limite de comandos, ajuda automática, botões no !play, figurinhas com som (segundos), motivo da manutenção
- 🏠 Início e Grupos redesenhados (grupos em cartões)

### 🔙 v10.52.2

- 🖥️ **Painel web ligado por padrão**: abre junto com o bot e o link aparece no terminal (se a porta 3000 estiver ocupada, usa a próxima). A porta e a senha do link ficam em `dados/database/painel.json` e não somem ao atualizar. `.web`, `.linkweb` ou `.painelweb` mostram o link; `.painelweb novasenha` troca a senha; `.painelweb off` desliga
- 🔐 **Registro de grupo e de PV ligados por padrão**
- 🤖 **Comandos de IA voltaram**: o modelo `meta/llama-3.3-70b-instruct` saiu do ar na NVIDIA e derrubou `.resumir`, `.corrigir`, `.traduzir` e outros. Agora, quando um modelo sai do ar, o bot troca sozinho para outro que funcione

### 🔙 v10.52.1

- 👤 **Nome de quem entra no grupo**: quem entra pelo link, pede para entrar ou sai sozinho já aparece com o **nome do perfil** na moldura — o bot pega o nome da própria notificação do grupo (o mesmo que o WhatsApp mostra para os membros), mesmo que a pessoa nunca tenha falado
- 📇 O bot também aprende nomes pelos contatos que o WhatsApp sincroniza

### 🔙 v10.52.0

- 🖼️ **60 molduras em todos os sistemas**: boas-vindas (`.bemvindo 1`, `.bvpadrao`), saída (`.saidamodelo`), registro no privado (`.registromodelo`) e registro de grupo (`.registrogrupomodelo`) usam agora o **mesmo catálogo de 60 molduras** — cada uma com os textos certos para entrada, saída ou registro
- 👤 **Nome e número em todas**: a moldura mostra o **nome** da pessoa e, logo embaixo, o **número** dela (ex.: +55 11 98765-4321). No registro de grupo, embaixo do nome do grupo aparecem os membros e adms
- 🧠 **O bot aprende os nomes**: o WhatsApp não manda o nome de quem entra no grupo, então o bot guarda o nome de quem já mandou mensagem (`dados/database/nomes.json`) e usa nas boas-vindas e na saída
- ✨ **Molduras mais bonitas**: os modelos 1 a 5 foram refeitos, o registro de grupo ganhou brilho e destaque, e os textos de saída/registro foram corrigidos (sem "BEM-VINDO" na despedida)
- 🗂️ A prévia mostra as 60 com a sua foto, nome e número, separadas em 6 seções; o painel web também lista as 60
- 🔁 O modelo de registro de grupo que você já usava é convertido sozinho para o número novo (antigos 1–10 → 51–60, 11–30 → 31–50)

### 🔙 v10.51.0

- 📸 **Live Photo vira figurinha animada** nos comandos de figurinha que já existem (`.s`, `.s2`, `.sc`, `.sl`, `.squadrado`, `.scorte`, `.slote` e `.low`): marque a Live Photo ou mande o comando na legenda dela. Sai **com som** quando o movimento tem áudio; `.soff` ou `.s mudo` = sem som
- 🥔 **`.low` em foto refeito**: em vez de quadrados cinza, agora fica no estilo "foto pequena esticada" — borrada, com compressão, mas mantendo as cores e dando para reconhecer (níveis 1, 2 e 3)

### 🔙 v10.50.2


- ⏸️ **Pausa automática quando o WhatsApp restringe a conta do bot.** Enquanto a restrição durar, o bot não tenta responder (cada resposta recusada pode aumentar a restrição) e volta sozinho quando ela acabar, sem precisar reiniciar

### 🔙 v10.50.1


- ⛔ **O bot agora mostra quando o WhatsApp recusa as respostas.** Antes o envio "dava certo" no terminal, mas o WhatsApp devolvia um código de recusa depois (ex.: 463 = conta restrita) e ninguém via. Agora aparece em vermelho no terminal, fica em `dados/database/diagnostico/` e no `.diagnostico`
- 🔒 Ao conectar, o bot pergunta ao WhatsApp se a conta está **restrita** e até quando, e avisa no terminal

### 🔙 v10.50.0


- 📡 **Conexão atualizada: Baileys 7.0.0-rc14 → 7.2.1.** O WhatsApp mudou partes do protocolo em novembro/dezembro (status num formato novo, reenvio de mensagens). Na versão antiga o bot podia ficar *conectado mas sem responder*: o comando chegava, era processado, mas a resposta não aparecia. A 7.2.1 corrige o reenvio recusado pelo servidor (erro 479), o envio que falhava inteiro por causa de um aparelho e os status novos
- 🔄 O bot atualiza o Baileys **sozinho** ao iniciar quando a versão instalada for diferente da pedida (não precisa apagar a pasta `node_modules`)
- 🩺 **Diagnóstico em arquivo**: toda resposta que falhar ou demorar, todo erro e toda queda de conexão ficam anotados em `dados/database/diagnostico/` (um arquivo por dia, guarda 7 dias). O `.diagnostico` mostra quantas respostas saíram, quantas falharam e a versão do Baileys
- 🔊 Figurinha com som continua funcionando (a 7.2.1 já entende esse formato)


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
| 🏷️ Versão atual | ![Versão](https://img.shields.io/badge/v10.65.1-blue?style=flat-square) |
| 🧩 Comandos | ![Comandos](https://img.shields.io/badge/1623_comandos_(3280_com_atalhos)-brightgreen?style=flat-square) |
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
  <img src="https://img.shields.io/badge/TOTAL-1623_COMANDOS-brightgreen?style=for-the-badge" alt="1623 comandos" />
  <img src="https://img.shields.io/badge/COM_ATALHOS-3280-blue?style=for-the-badge" alt="3280 com atalhos" />
</p>

> 🔢 O ASTA MD tem **1.452 comandos** — ou **2.936** contando os atalhos (ex.: `.b` = `.ban`).
> O prefixo padrão é `.` (no seu bot pode ser outro). Mandando um comando sem nada, o bot explica pra que serve e como usar.

<div align="center">

| Categoria | Comandos |
|-----------|:--------:|
| 🎨 Figurinhas | 48 |
| 📥 Downloads | 22 |
| 🎮 Jogos e Brincadeiras | 403 |
| 👥 Membros | 39 |
| 🧰 Ferramentas | 51 |
| 🎚️ Áudio e Vídeo | 45 |
| 🎞️ Edições | 6 |
| 🖌️ Logos | 38 |
| 🗡️ RPG e Economia | 285 |
| 🛡️ Administração | 157 |
| 👑 Dono | 194 |
| 📡 Canais | 112 |
| ➕ Mais comandos da v10.40 (veja abaixo) | 223 |
| **TOTAL** | **1623** |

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
