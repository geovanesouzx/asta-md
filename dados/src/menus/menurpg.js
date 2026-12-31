import { secoes as secoesExtras } from '../funcs/mega/index.js';
import { renderMenu } from './_render.js';

export default async function menuRPG(prefix, botName = 'MeuBot', userName = 'Usuário', design = {}) {
  return renderMenu(prefix, botName, userName, design, [
    {
      t: '👤 PERFIL', i: [
        'perfilrpg · carteira',
        'inv · equipamentos',
        'conquistas · missoes',
        'toprpg · rankglobal · ranklvl',
        'meustats'
      ]
    },
    {
      t: '📈 EVOLUÇÃO', i: [
        'evoluir · prestige',
        'streak · reivindicar',
        'speedup · boost'
      ]
    },
    {
      t: '💰 ECONOMIA', i: [
        'diario — recompensa diária',
        'dep <valor|all> · sacar <valor|all>',
        'pix @user <valor> · doar @user <valor>',
        'valores: 5k · 2kk · 3m · 1b · tudo · metade',
        'loja — com botões: comida, energia, estudo, sorte e baús',
        'compraritem <item> [qtd] · comprar <item> · vender <item> <qtd>',
        'mochila · usar <item> · bonus — seus bônus ativos',
        'habilidades',
        'desafiosemanal · desafiomensal',
        { sub: 'BOLSA (TEMPO REAL)' },
        'bolsa [moedas|cripto|commodities|rpg] — 20 ativos, cartão em imagem',
        'investir — escolha o ativo nos botões e diga o valor',
        'investir <ativo> <valor> · resgatar <ativo> <qtd|tudo>',
        'investimentos · grafico <ativo> <24h|7d|30d>',
        'inflacao',
        'stoploss <ativo> <%|preço> · vendaem <ativo> <preço> · compraem <ativo> <preço> <valor>',
        'ordens · cancelarordem <nº> · noticias — notícias que mexem no mercado',
        { sub: 'EMPRÉSTIMO E DÍVIDA' },
        'emprestimo <valor> <parcelas>x [@fiador] — parcelado, cobrança automática',
        'parcelas — carnê · pagarparcela [qtd] · quitaremprestimo (com desconto)',
        'renegociar [parcelas] · simularemprestimo <valor> · historicoemprestimos',
        'fiador aceitar|recusar · pagardivida <valor|tudo>',
        'divida [@user] · devedores',
        'score — seu score de crédito (muda limite e juros)',
        { sub: 'IMPOSTO' },
        'imposto — seu boleto ou quanto pagaria',
        'pagarimposto [valor|tudo]',
        { sub: 'POUPANÇA, CDB E SEGURO' },
        'poupanca · poupanca depositar/sacar <valor>',
        'cdb · cdb <7|15|30> <valor> · cdb resgatar',
        'seguro · seguro <cassino|patrimonio|completo> [cartao]',
        'investimentos — imagem + link com gráficos no privado',
        { sub: 'APP DO BANCO' },
        'meubanco · app — sua conta: saldos, extrato, Pix, cobranças, cartões, mover dinheiro',
        'saldo — tudo que você tem, conta por conta · extrato [dias]',
        'chavepix — cadastrar chave (celular, apelido, e-mail, aleatória) · chavepix apagar',
        'enviarpix @pessoa <valor> · pixchave <chave> <valor> [banco] · comprovante',
        'cobrarpix @pessoa <valor> [motivo] — ela recebe o botão de pagar · cobrancas',
        'mover — carteira ⇄ ASTABANK ⇄ bancos de jogadores',
        'cartoes — cartão principal e virtuais, bloquear, subir para Gold/Platinum/Black',
        'cartoes pedir — cartão de um banco de jogador · cartoes usar <banco> · cartoes fatura <banco>',
        'cartoesbanco — (dono de banco) dar cartões aos clientes: limite, juros, anuidade, bloquear',
        { sub: 'ROBÔS DE IA' },
        'robo — robô investidor: você aplica e ele rende todo dia (nunca negativo)',
        'robo assinar basico|plus|pro|elite|master|lendario · robo aplicar 10k|tudo · robo resgatar tudo',
        'robo historico · robo tarefa reinvestir|alugueis|contas on|off · robo pausar · robo cancelar',
        'gestor — cuida das suas empresas · gestor assinar estagiario|gestor|executivo|ceo|presidente|magnata',
        'gestor config · gestor agora · gestor hora 18 · gestor verba 20 · gestor destino banco|carteira',
        { sub: 'CARTÃO DE CRÉDITO' },
        'cartaocredito · fatura · fatura pagar <valor> · cartaocredito sacar <valor>',
        { sub: 'EMPRESAS' },
        'minhaempresa — gerencie tudo da sua empresa com botões',
        'minhaempresa divulgartodos — divulga as vagas em todos os grupos do bot (taxa ao ASTABANK)',
        'empresa — abrir, coletar, melhorar',
        'empresa contratar/demitir @user · empresa nome <nome>',
        'empresas — ranking',
        'aprimorar [item] — marketing, automação, cofre, segurança, armazém, cofre-forte, agências, mesa de crédito',
        'empresa melhorar — até o nível 50 (Pequena → Média → Grande → Corporação → Império)',
        'empresa melhorar 5 · empresa melhorar max — vários níveis de uma vez (com taxa de urgência)',
        'aprimorar marketing 3 · aprimorar cofreForte max — vários níveis de um aprimoramento',
        'empresa vagas <qtd> [salário] · empresa salario <valor> · empresa candidatos',
        'pagarfuncionarios — paga todos e avisa cada um no privado',
        'ajustarsalario <valor> (todos) · ajustarsalario @pessoa <valor> (só uma pessoa)',
        'vagasempresas — quem está contratando · candidatar @dono · sairdaempresa',
        'empresa precos · empresa preco <produto> <valor> (estabelecimentos)',
        'lugares [tipo] — cafeteria, bar, boate, academia, hotel... · visitar @dono · consumir @dono <produto>',
        'comprarempresa @dono <valor> · venderempresa aceitar|recusar',
        'anunciarempresa <preço> · empresasavenda · comprarempresa <código>',
        'solicitarempresa <tipo> <nome> (pedir empresa de graça ao dono) · solicitarempresa status',
        'empresasgratis · obterempresa <código> (pegar empresa doada pelo dono)',
        'empresa credito — seu banco empresta para os clientes · aprovarcredito/recusarcredito <nº>',
        'empresa ipo <cotas> <preço> — abrir capital · empresa juros <0 a 0.8> (bancos)',
        { sub: 'BOLSA DOS JOGADORES E BANCOS' },
        'investimentos — manda o link do seu site: empresas, banco, bolsa e robôs',
        'codigosite · sairdosite — código para liberar um aparelho · tirar todos os aparelhos',
        'iabolsa [ativo] — a IA explica o mercado ou analisa um ativo',
        'bolsaempresas · acaoempresa <código> · comprarcota <código> <qtd> · vendercota <código> <qtd|tudo> · minhascotas',
        'ordemcota compra|venda <código> <qtd> <preço> · alertacota <código> <preço> · noticiasempresas',
        'bancos · depositarbanco @dono <valor> · sacarbanco @dono <valor> · meusbancos',
        'abrirconta [@dono] · minhascontas · fecharconta @dono — .depositar/.sacar perguntam o banco',
        'investirbanco — ações dos bancos na bolsa · impostoempresa — imposto de empresas/bancos',
        'minhasempresas — até 5 empresas: trocar a da frente, coletar todas · empresa promover/rebaixar/cargo @pessoa · empresa multa',
        'transferencia @dono — mudar de emprego pagando a multa da empresa atual · sairdaempresa',
        'licitacoes — contratos do governo: dê o menor lance e ganhe · missaodupla @amigo — meta em dupla em 24 h',
        'empresa depositar · retirar · dividendo · negociar (greve) · mercado (concorrência e diploma)',
        'empresa acoes — impulsionar a empresa: promoção, campanha, fidelidade, evento do dia e parceria',
        'minhasempresas — até 5 empresas: trocar a da frente, coletar todas · empresa promover/rebaixar/cargo @pessoa · empresa multa',
        'transferencia @dono — mudar de emprego pagando a multa da empresa atual · sairdaempresa',
        'licitacoes — contratos do governo: dê o menor lance e ganhe · missaodupla @amigo — meta em dupla em 24 h',
        'empresa depositar · retirar · dividendo · negociar (greve) · mercado (concorrência e diploma)',
        'empresa acoes — impulsionar a empresa: promoção, campanha, fidelidade, evento do dia e parceria',
        'cedulas — moedas oficiais (real, dólar, euro…) com as cédulas e o câmbio de hoje · bolsa bolsas · bolsa acoes',
        'anunciarcota @dono <qtd> <preço> · ofertas · compraroferta <nº> · cancelaroferta <nº>',
        'creditobanco — pedir empréstimo a um banco de jogador (score visível)',
        { sub: 'CIDADE' },
        'estoque · repor [qtd] · fornecedores · fornecedor @dono — estabelecimentos precisam de estoque',
        'franquia [abrir] — sua empresa em outra cidade (grupo), +15% de lucro cada',
        'avaliar @dono <1 a 5> · seguroempresa [contratar] — cobre assalto, incêndio, crise e multa',
        'empresa divulgar — anúncio de vaga com botão; os pedidos chegam no seu privado',
        'leiloesempresas · lanceempresa @dono <valor> · leiloarempresa — negativado 3 dias = falência e leilão',
        'prefeito · votarprefeito @pessoa · prefeito imposto <0 a 5> · apurar (adm)',
        'imoveis · comprarterreno · construir <nº> <casa|loja|galpao|predio> [@construtora]',
        'coletaraluguel · alugarimovel <nº> @dono <valor/dia> · aceitaraluguel @dono · venderimovel <nº>',
        'conjunta @pessoa · conjunta aceitar/depositar/sacar/encerrar — rende 0,8% ao dia',
        'roubar @pessoa · denunciar @ladrão · procurados — falhou = multa e 30 min preso',
        'trofeus · perfileco [@pessoa] — cartão em imagem · campeonato — grupos disputam o PIB do mês',
        { sub: 'TEMPORADA E METAS' },
        'temporadaeco — ranking do mês com prêmios · minhasemana — resumo da semana',
        'metas · resgatarmetas — metas do dia e da semana',
        { sub: 'GRUPO: COFRE, VAQUINHA, LEILÃO' },
        'cofre · cofre doar <valor> · cofre votar · cofre voto <opção>',
        'vaquinha · vaquinha criar <meta> <para quê> · vaquinha doar',
        'emprestar @user <valor> <juros%> <dias> · contratos · pagarcontrato <id> <valor|tudo>',
        'leiloes · lance <id> <valor>',
        { sub: 'EVENTOS' },
        'eventoeco — crise, boom, happy hour…',
        { sub: 'AÇÕES ANTIGAS' },
        'acoesantigas · sell <ação> <qtd>',
        'propriedades · cprop <id> · cprops'
      ]
    },
    {
      t: '⛏️ TRABALHO E COLETA', i: [
        { sub: 'EMPREGOS (54 PROFISSÕES)' },
        'vagas — escolha com botões · emprego <vaga>',
        'trabalhar · horaextra · bico',
        'carreira — cargo, promoção, nível profissional',
        'cursos · estudar <curso> — diplomas liberam empregos',
        'salarios · rankcarreira · demitir',
        { sub: 'COLETA' },
        { g: ['work', 'mine', 'fish', 'caçar', 'coletar', 'colher', 'explore'], n: 4 },
        { sub: 'FAZENDA E COZINHA' },
        'plantar <planta> · plantacao · sementes',
        'cook <receita> · receitas · ingredientes',
        'eat <comida> · vendercomida <item>'
      ]
    },
    {
      t: '🎰 CASSINO', i: [
        'cassino — todos os jogos e regras',
        { sub: 'RÁPIDOS' },
        'apostar <valor> — dobro ou nada',
        'caraoucoroa <cara|coroa> <valor>',
        'dado <valor> [acima|abaixo] [nº]',
        'roleta <valor> <cor|par|duzia1|nº>',
        'double <valor> <vermelho|preto|branco>',
        'crash <valor> <alvo>',
        'plinko <valor> [baixo|medio|alto]',
        'tigrinho <valor> — jackpot 7️⃣7️⃣7️⃣',
        'raspadinha <valor>',
        'caixamisteriosa <bronze|prata|ouro|diamante>',
        'bicho <valor> <grupo|dezena|milhar> <palpite>',
        'corrida <valor> <cavalo 1-6>',
        { sub: 'DE ESTRATÉGIA' },
        'mines <valor> [bombas] · mines <1-25> · mines sacar',
        'blackjack <valor> · bj pedir · bj parar · bj dobrar',
        { sub: 'COLETIVOS' },
        'loteria · loteria comprar <qtd>',
        'jogos — Liga ASTA · palpite <jogo> <casa|empate|fora> <valor>',
        'minhasbets',
        { sub: 'RANKING' },
        'meucassino · rankcassino · jackpot',
        { sub: 'CONTRA OUTROS JOGADORES' },
        'x1 @user <valor> [dados|moeda] — aceitar/recusar nos botões',
        'roletaaovivo — todos apostam na mesma rodada',
        { sub: 'CUIDADO' },
        'autoexclusao <1d|7d|30d> — se bloquear do cassino',
        'leilao · topriqueza'
      ]
    },
    {
      t: '⚔️ COMBATE E AVENTURA', i: [
        'duelrpg @user · arena',
        'torneio — torneio do RPG',
        'assaltar @user · crime',
        'guerra · desafio',
        'masmorra · bossrpg · eventos',
        { sub: 'DUNGEONS' },
        'dungeon — lista',
        'dungeon criar <tipo> · entrar <id>',
        'dungeon iniciar · sair',
        { sub: 'CLASSES' },
        'class — ver classes · class <nome> — escolher'
      ]
    },
    {
      t: '🔨 FORJA', i: [
        'forge <item> · enchant',
        'dismantle <item> · reparar <item>',
        'materiais · precos'
      ]
    },
    {
      t: '🏠 CASA', i: ['casa', 'casa comprar <tipo> · coletar', 'casa decorar <item>']
    },
    {
      t: '🛒 MERCADO', i: [
        'auction — leilão de jogadores',
        'auction vender <item> <preço> · comprar <nº>',
        'auction meus · cancelar <nº>',
        { sub: 'MERCADO GERAL' },
        'mercado · listar <item> <preço>',
        'cmerc <nº> · meusan · cancelar <nº>'
      ]
    },
    {
      t: '💞 SOCIAL E FAMÍLIA', i: [
        'casar @user · namorar @user',
        'divorciar · terminar',
        'relacionamento · casais',
        'abracarrpg · beijarrpg · baterrpg · proteger @user',
        'familia · arvore',
        'adotaruser @user · deserdar @user',
        'rep · vote @user'
      ]
    },
    {
      t: '🛡️ CLÃS', i: [
        'criarcla <nome> · cla',
        'convidar @user · expulsar @user',
        'aceitarconvite <clã> · recusarconvite <clã>',
        'rmconvite @user · sair'
      ]
    },
    {
      t: '🐾 PETS DO RPG', i: [
        'pets · adotar <pet>',
        'feed <nº> · train <nº> · evolve <nº>',
        'petbattle <nº> · petbet <valor> <nº> @user',
        'renamepet <nº> <nome>',
        'equippet <nº> <item> · unequippet <nº>'
      ]
    },
    {
      t: '💎 PREMIUM', i: ['lojapremium · comprarpremium <item>', 'presente @user <item>']
    },
    {
      t: '👑 ADMIN DO RPG', i: [
        'rpgadd @user <valor> · rpgremove @user <valor>',
        'rpgsetlevel @user <nível>',
        'rpgadditem @user <item> <qtd>',
        'rpgremoveitem @user <item> <qtd>',
        'rpgresetplayer @user',
        'rpgresetglobal confirmar',
        'rpgstats'
      ]
    },
    ...secoesExtras('rpg', prefix)
  ], { rodape: `💡 O RPG já vem ligado nos grupos e no privado. Adm desliga com ${prefix}modorpg off. Todo mundo começa com 1 mil.` });
}
