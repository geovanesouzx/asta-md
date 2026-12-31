/**
 * ★彡 ASTA MD 彡★ — RESPOSTAS CLARAS
 * Toda mensagem e todo botão do bot passam por aqui antes de sair:
 *  • plural certo: "1 cota(s)" vira "1 cota", "3 cota(s)" vira "3 cotas"
 *  • uma informação por linha: "Nível 3 · caixa 5 mil · lucro 2 mil" vira três linhas
 *  • sem molduras desenhadas (╭━│├) em volta das respostas
 *  • botões com nome de gente e sem palavra cortada no meio
 * Não mexe em: menus, jogos de tabuleiro, códigos (```), nem em textos escritos por você
 * (transmissão, boas-vindas, regras...), que já saem marcados com __semTema.
 */
const loja = () => { try { return global.__astaCtxBotoes?.getStore?.() || null; } catch { return null; } };
const NAO_MEXE = /^(menu|help|ajuda$|transmit|bc|broadcast|agendar|desagendar|totag|hidetag|marcar|cita|anunciar$|anuncio|divdono|divulg|aviso$|avisar|automsg|automensag|autorespo|addauto|addcmd|setbam|recado|notas?$|sticker|brat|attp|ttp|qc$|tm\d*$|regras|legenda|bemvindo|saida|gerarnick|nick|fonte|letras?$|lyrics|gpt|ia$|gemini|chat|nazuna|traduz|transcrev|totext|ocr|resumir|historia|jogodavelha|ttt|connect4|lig4|batalhanaval|uno|forca|xadrez|dama|sudoku|mines|campominado|ascii|bordas?|molduras?|logs?$|gerarsenha|senha|cases$|console|changelog|arvore|registrar)/i;

/* ---------- plural ---------- */
const plural = (base, suf) => /^ões$/i.test(suf) ? (/ão$/i.test(base) ? base.slice(0, -2) + 'ões' : base + 'ões') : /^ns$/i.test(suf) ? base.replace(/m$/i, '') + 'ns' : /^is$/i.test(suf) ? base.replace(/[il]$/i, '') + 'is' : /^es$/i.test(suf) && /ês$/i.test(base) ? base.slice(0, -2) + 'eses' : base + suf;
const NUM = '(?<![\\w,.])(\\*?_?(\\d[\\d.,]*)(?: (?:mil|milhão|milhões|bilhão|bilhões|trilhão|trilhões))?\\*?_?)';
const RE_PL = new RegExp(`${NUM}((?:[ \\t]+[^\\s·|,;:.()\\d]+(?:\\((?:s|as|os|es|ões|ns|is)\\))?\\*?){1,6})`, 'giu');
const RE_PAL = /([\p{L}-]+)\((s|as|os|es|ões|ns|is)\)/giu;
export function plurais(t) {
  if (!/\((s|as|os|es|ões|ns|is|m)\)/i.test(t)) return t;
  t = t.replace(/falta\(m\) (\d+)/g, (_m, q) => `${q === '1' ? 'falta' : 'faltam'} ${q}`);
  return t.replace(RE_PL, (m, n, dig, resto) => {
    if (!/\((s|as|os|es|ões|ns|is)\)/i.test(resto)) return m; const um = /^1$/.test(dig) && !/mil|bilh|trilh/.test(n);
    return n + resto.replace(RE_PAL, (_x, b, s) => um ? b : plural(b, s));
  });
}

/* ---------- molduras ---------- */
const SO_RISCO = /^[\s‎]*[╭╮╰╯│├┤└┘┌┐┬┴┼┃║╔╗╚╝╠╣╦╩╬═━─┈┉┄┅┊┋╎▬▭_⊱⊰◜❁◞]{3,}[\s‎]*$|^[\s]*[╭╮╰╯┌┐└┘╔╗╚╝┏┓┗┛│┃║━─═]+[\s]*$/u;
const INI = /^[\s‎]*[╭╰│├└┌┃║╔╚╠┊┏┗┣╎]+[═━─┈┉┄┅⊰⊱❰❲「『【\s]*/u, FIM = /[\s⊰⊱❱❳」』】]*[═━─┈┉┄┅]{2,}[╮╯┐┘╗╝╣┓┛┫]?[\s]*$|[\s]*[⊱⊰]+[╮╯]?[\s]*$|[\s]+[│┃║╮╯╣]+[\s]*$/u;
const tabuleiro = (ls) => ls.filter(l => /[⬜⬛🟦🟥🟨🟩🔵🔴⚪]{3,}|(\d️⃣.*){3,}|│.*│.*│|┃.*┃.*┃|^\s*\|.*\|.*\|/u.test(l)).length >= 2;
function semMoldura(ls) {
  if (!ls.some(l => /[╭╰│├└┌┃║╔╚╠┊┏┗┣╎]/u.test(l))) return ls;
  return ls.map(l => {
    if (SO_RISCO.test(l)) return /^[\s]*[╭┌┏╔]/u.test(l) ? null : ''; if (!INI.test(l) && !FIM.test(l)) return l;
    const item = /^[\s│┃]*[├└]/u.test(l); let x = l.replace(INI, '').replace(INI, '').replace(FIM, '').trimEnd(); return item && x && !/^[•\-]/.test(x) ? `• ${x}` : x;
  }).filter(l => l !== null);
}

/* ---------- uma informação por linha ---------- */
function partes(l) { // separa em " · " fora de parênteses
  const out = []; let n = 0, a = ''; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n = Math.max(0, n - 1); if (!n && l.startsWith(' · ', i)) { out.push(a); a = ''; i += 2; } else a += c; } out.push(a); return out.map(x => x.trim()).filter(Boolean);
}
const visivel = (s) => s.replace(/[*_~‎]/g, '').length;
const par = (s, c) => (s.split(c).length - 1) % 2 === 0;
const nPartes = (l) => l.includes(' · ') ? partes(l.trim()).length : 0;
export function umaPorLinha(l, C = null) {
  if (!l.includes(' · ')) return l; const marca = (l.match(/^(\s*)([_*])(?=\S)(.*\S)\2\s*$/) || null); let ind = (l.match(/^\s*/) || [''])[0], corpo = l.trim(), env = '';
  if (marca && !marca[3].includes(marca[2])) { env = marca[2]; corpo = marca[3]; }
  const ps = partes(corpo); if (ps.length < 2) return l;
  if (/^\W{0,6}[.!#/][a-zà-ú]/iu.test(corpo.replace(/^[^\w.!#/]+/u, '')) && !/:\s/.test(ps[0])) { const cs = ps.filter(p => /^\W{0,6}[.!#/][a-z]/iu.test(p)); return cs.length === ps.length ? ps.map(p => ind + p).join('\n') : ind + env + ps.join(', ') + env; } // comandos: um por linha
  const cmds = ps.filter(p => /^\W{0,4}[.!#/][a-z]/i.test(p.replace(/^[^\w.!#/]+/, ''))).length; if (cmds >= ps.length - 1 && visivel(corpo) <= 90) return l; // lista de comandos
  const maior = C?.max.get(ps.length) ?? visivel(corpo); if (maior <= 38 || (ps.length === 2 && visivel(corpo) <= 42)) return l;                                                  // cabe numa linha do celular
  if (ps.some(p => !par(p, '*') || !par(p, '_') && !/@\S*_|\w_\w/.test(p))) return l;                                              // negrito atravessando o separador
  const curtos = ps.slice(1).filter(p => visivel(p) <= 14 && !/[:\d]/.test(p)).length === ps.length - 1; if (curtos && (C?.n.get(ps.length) || 1) < 2) return ind + env + ps.join(', ') + env; // enumeração
  if ((C?.n.get(ps.length) || 1) < 2 && ps.slice(1).every(p => visivel(p) <= 9)) return ind + env + ps.join(', ') + env;
  const topico = /^([•\-▸✦]|\d+[.)ºª])\s/.test(corpo); const EI = /^\p{Extended_Pictographic}/u; const comE = EI.test(corpo), rot = /^[^:]{2,28}:\s/.test(ps[0]); const rec = topico || ind.length ? (ind.length > 2 ? ind : '  ') : '';
  return ps.map((p, i) => { const q = i && /^[a-zà-ú]/.test(p) && !/^(x|kk|mi)\b/.test(p) ? p[0].toUpperCase() + p.slice(1) : p; return (i ? (rec || ((comE && !EI.test(p)) || (rot && !/^[^:]{2,28}:\s/.test(p) && !EI.test(p)) ? '    ' : '')) : ind) + env + q + env; }).join('\n');
}
const GLOSS = { level: 'Nível', streak: 'Dias seguidos', prestige: 'Prestígio', 'win rate': 'Taxa de vitórias', hp: 'Vida', karma: 'Carma', boss: 'Chefe', mining: 'Mineração', working: 'Trabalho', fishing: 'Pesca', exploring: 'Exploração', hunting: 'Caça', forging: 'Forja', crime: 'Crime', cooking: 'Cozinha', farming: 'Plantação', exp: 'Experiência' };
const portugues = (l) => l.replace(/^([^\p{L}\d]*)(Level|Streak|Prestige|Win Rate|HP|Karma|Boss|Mining|Working|Fishing|Exploring|Hunting|Forging|Crime|Cooking|Farming|EXP|XP)(\*?):(?=\s)/iu, (m, a, w, b) => GLOSS[w.toLowerCase()] ? `${a}${GLOSS[w.toLowerCase()]}${b}:` : m).replace(/(\bHP): (?=\d)/g, 'Vida: ').replace(/\bATK:? (?=[+\-]?\d)/g, 'Ataque ').replace(/\bDEF:? (?=[+\-]?\d)/g, 'Defesa ').replace(/\b(?:Lv|Nv|Lvl)\.? ?(\d+)\+/g, 'nível $1 ou mais').replace(/\b(?:Lv|Nv|Lvl)\.? ?(\d+)/g, 'nível $1').replace(/([\d](?: ?(?:mil|milhão|milhões|bilhão|bilhões|trilhão|trilhões))?\*?)\/h(?![\w])/g, '$1 por hora');
// contagem certa: "1 usos" vira "1 uso"; "2 milhões moedas" vira "2 milhões de moedas"; 1,234,567 vira 1.234.567
const numeros = (l) => l.replace(/(?<![\d.,])1 (usos|usuários|comandos|mensagens|vezes|dias|horas|minutos|segundos|pessoas|membros|grupos|jogadores|empresas|cotas|sócios|vendas|compras|itens|pontos|níveis|vagas|parcelas|lances|turnos|trabalhos|jogadas|unidades|roubos|bilhetes|clientes|franquias)\b/g, (_m, w) => '1 ' + ({ mensagens: 'mensagem', vezes: 'vez', jogadores: 'jogador', itens: 'item', níveis: 'nível' }[w] || w.replace(/s$/, ''))).replace(/\b(milhão|milhões|bilhão|bilhões|trilhão|trilhões) moedas/g, '$1 de moedas').replace(/(?<![\d.,])\d{1,3}(?:,\d{3}){2,}(?![\d,])/g, m => m.replace(/,/g, '.')).replace(/(?<![\d.,])(\d{1,3}),(\d{3})-(\d{1,3}),(\d{3})(?!\d)/g, '$1.$2 a $3.$4').replace(/\*\*([^*\n]+)\*\*/g, '*$1*').replace(/^(\s*(?:\d+\. )?)(\p{Extended_Pictographic}\uFE0F?|₿) \*\2 /u, '$1$2 *')
  .replace(/(?<![\d.,])(\d{5,9})(?= (?:cotas|moedas|mensagens|XP|unidades|jogadores)\b)/g, m => Number(m).toLocaleString('pt-BR')).replace(/(\d(?: (?:mil|milhão|milhões|bilhão|bilhões))?)–(?=\d)/g, '$1 a ').replace(/\((?:nv|lvl) (\d+)\)/g, '(nível $1)').replace(/(\d+) func\./g, (_m, q) => `${q} ${q === '1' ? 'funcionário' : 'funcionários'}`).replace(/\bLevel (?=\d)/g, 'Nível ').replace(/(\d) EXP\b/g, '$1 XP').replace(/\bSPD(:?\*?:?) ?(?=[+\d])/g, 'Velocidade$1 ')
  .replace(/(?<![.!#/\w])(P|p)restige\b/g, (_m, p) => (p === 'P' ? 'Prestígio' : 'prestígio')).replace(/(?<![.!#/\w])PRESTIGE\b/g, 'PRESTÍGIO').replace(/(?<![.!#/\w])Streak\b/g, 'Sequência').replace(/(?<![.!#/\w])STREAK\b/g, 'SEQUÊNCIA').replace(/(?<![.!#/\w])streak\b/g, 'sequência').replace(/\b(seu|Seu) (sequência|Sequência)/g, (_m, a, w) => `${a === 'Seu' ? 'Sua' : 'sua'} ${w.toLowerCase()}`).replace(/\bCooldowns? reduzidos?/g, 'Tempo de espera reduzido');
const setas = (l) => l.replace(/➜/g, '→').replace(/(\d[\d.,]*(?:\s?(?:%|mil|milhões|milhão|bilhões|bilhão))?(?: por hora)?\*?)\s→\s(?=\*?[+-]?\d)/g, '$1 para ').replace(/^(\s*[•▸-]\s[^→:]{1,32}?)\s→\s([^→]+)$/, '$1: $2');

/** deixa um texto do bot fácil de ler */
export function clarear(texto, { cmd = loja()?.command, moldura = true } = {}) {
  if (typeof texto !== 'string' || texto.length < 6) return texto;
  if (cmd && NAO_MEXE.test(cmd)) return texto; if (texto.includes('```') || /^‎{20}/.test(texto) || /֗💜⭟|⭟|ฺꕸ/.test(texto)) return texto;
  if (!cmd) return plurais(texto); // fora de comando (textos do grupo, avisos já prontos): só acerta o plural
  let ls = plurais(texto.replace(/\r/g, '')).split('\n'); if (ls.length > 160 || tabuleiro(ls)) return texto;
  if (moldura && (cmd || loja())) ls = semMoldura(ls);
  const C = { max: new Map(), n: new Map() }; for (const l of ls) { const k = nPartes(l); if (k > 1) { C.max.set(k, Math.max(C.max.get(k) || 0, visivel(l.trim()))); C.n.set(k, (C.n.get(k) || 0) + 1); } } // linhas parecidas quebram do mesmo jeito
  ls = ls.map(l => /`/.test(l) ? l : setas(numeros(portugues(l)))).flatMap(l => l.length > 600 || /`/.test(l) ? [l] : umaPorLinha(l, C).split('\n'));
  // título repetido logo abaixo do primeiro
  const nu = (s) => String(s || '').replace(/[^\p{L}\d ]/gu, '').trim().toLowerCase(); const cheias = ls.map((l, i) => [l, i]).filter(([l]) => l.trim()); if (cheias.length > 2 && nu(cheias[0][0]) && nu(cheias[0][0]) === nu(cheias[1][0])) ls.splice(cheias[1][1], 1);
  return ls.join('\n').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- botões ---------- */
const SIGLAS = new Set(['CDB', 'PIX', 'RPG', 'VIP', 'IA', 'CEO', 'PV', 'IP', 'HD', 'ADM', 'ADMS', 'DDD', 'ID', 'XP', 'MP3', 'MP4', 'PDF', 'QR', 'BC', 'IPO', 'TM', 'ASTA', 'MD', 'ASTABANK', 'GEOVANE', 'NSFW', 'FIPE', 'CPF', 'CEP', 'BR', 'EUA', 'PTT', 'GIF', 'OK', 'AFK', 'ADV', 'URL', 'API']);
export function corta(s, n) { s = String(s || '').trim(); if ([...s].length <= n) return s; const c = [...s].slice(0, n - 1).join(''); const e = c.lastIndexOf(' '); return (e > n * 0.55 ? c.slice(0, e) : c).replace(/[\s·,:(—-]+$/, '') + '…'; }
export function rotulo(t, max = 32) {
  let s = String(t || '').replace(/\s+/g, ' ').trim(); if (!s) return s;
  const b = s.match(/^[【\[]\s*(\S+?)\s*[】\]]\s*(.+?)\s*[【\[]\s*\1\s*[】\]]$/u); if (b) s = `${b[1]} ${b[2]}`;
  if (/(^|[^\p{L}\d])\p{Lu}{4,}(?![\p{L}\d])/u.test(s) && !/^\W*[.!/#]/.test(s)) { s = s.replace(/\p{L}[\p{L}\d]*/gu, w => w === w.toUpperCase() && !SIGLAS.has(w) && !/\d/.test(w) && !(w.length < 2) || w === 'À' || w === 'E' || w === 'O' || w === 'A' ? w.toLowerCase() : w).replace(/^([^\p{L}]*)(\p{Ll})/u, (_m, a, c) => a + c.toUpperCase()); }
  return corta(plurais(s), max);
}
/** arruma a lista de botões do WhatsApp (nomes, itens e descrições) */
export function botoes(bts) {
  return (bts || []).map(b => { try {
    const j = JSON.parse(b.buttonParamsJson || '{}'); if (j.display_text) j.display_text = rotulo(j.display_text);
    if (Array.isArray(j.sections)) { j.title = rotulo(j.title, 28); j.sections = j.sections.map(s => ({ ...s, title: rotulo(s.title, 40), rows: (s.rows || []).map(r => ({ ...r, title: rotulo(r.title, 60), ...(r.description ? { description: corta(plurais(String(r.description)).replace(/^[🎯\s]+(?=\d+% de)/u, '').replace(/ · /g, ', '), 72) } : {}) })) })); }
    return { ...b, buttonParamsJson: JSON.stringify(j) };
  } catch { return b; } });
}

/* ---------- nome bonito de um comando (para botões criados pelo texto) ---------- */
const NOMES = { saldo: 'Saldo', meubanco: 'Meu banco', carteira: 'Carteira', depositar: 'Depositar', sacar: 'Sacar', pix: 'Fazer pix', extrato: 'Extrato', investir: 'Investir', resgatar: 'Resgatar', investimentos: 'Meus investimentos', bolsa: 'Ver a bolsa', bolsaempresas: 'Bolsa das empresas', minhascotas: 'Minhas cotas', cdb: 'CDB', poupanca: 'Poupança', emprestimo: 'Pedir empréstimo', simularemprestimo: 'Simular empréstimo', parcelas: 'Minhas parcelas', pagarparcela: 'Pagar parcela', quitaremprestimo: 'Quitar empréstimo', score: 'Meu score', cartaocredito: 'Cartão de crédito', fatura: 'Fatura', divida: 'Minha dívida', pagardivida: 'Pagar dívida', imposto: 'Meu imposto', pagarimposto: 'Pagar imposto', empresa: 'Minha empresa', minhaempresa: 'Minha empresa', empresas: 'Tipos de empresa', minhasempresas: 'Minhas empresas', empresasavenda: 'Empresas à venda', vagasempresas: 'Vagas de emprego', aprimorar: 'Aprimorar', estoque: 'Estoque', repor: 'Repor estoque', gestor: 'Gestor', robo: 'Robô investidor', pilototal: 'Piloto Total', cassino: 'Cassino', trabalhar: 'Trabalhar', bico: 'Fazer um bico', vagas: 'Vagas', cursos: 'Cursos', carreira: 'Carreira', menu: 'Menu', menurpg: 'Menu RPG', perfilrpg: 'Meu perfil', meustats: 'Minhas estatísticas', inv: 'Inventário', equipar: 'Equipar', evoluir: 'Evoluir', loja: 'Loja', missoes: 'Missões', metas: 'Metas', conquistas: 'Conquistas', temporadaeco: 'Temporada', toprpg: 'Ranking RPG', arvore: 'Árvore da família', familia: 'Família', pets: 'Meus pets', cla: 'Meu clã', role: 'Ver rolê', roles: 'Rolês do grupo', torneio: 'Torneio', leilao: 'Leilões', mercado: 'Mercado', impostos: 'Impostos', sistema: 'Meus sistemas', comprarpremium: 'Comprar item', emprestimoconfig: 'Regras do empréstimo', emprestimos: 'Empréstimos', tributos: 'Tributos', registrar: 'Registrar', cofre: 'Cofre', imoveis: 'Imóveis', loteria: 'Loteria', streak: 'Dias seguidos', reivindicar: 'Pegar prêmio', prestige: 'Prestígio', temporada: 'Temporada', ordens: 'Minhas ordens', personalizargrupo: 'Personalizar grupo', setpersonalidade: 'Personalidade', painelgp: 'Painel do grupo', gerarcodigo: 'Gerar código', infovip: 'Sobre o VIP', menuvip: 'Menu VIP', dono: 'Falar com o dono' };
const SUBS = { ver: '', lista: 'lista', status: 'situação', info: 'informações', precos: 'preços', candidatos: 'candidatos', vagas: 'vagas', ranking: 'ranking', top: 'ranking', ajuda: 'ajuda', coletar: 'coletar', divulgar: 'divulgar', abrir: 'abrir', aceitar: 'aceitar', semana: 'semana', hoje: 'hoje', mes: 'mês', contratar: 'contratar', tudo: 'tudo', credito: 'crédito' };
export function nomeCmd(k, prefix = '.') { const [c, sub] = String(k).toLowerCase().split(' '); const n = NOMES[c]; const s = sub ? (SUBS[sub] ?? sub) : ''; return n ? (s ? `${n}: ${s}` : n) : `Usar ${prefix}${k}`; }

/** escreve uma lista curta de fatos, um por linha, pulando os vazios */
export const linhas = (...l) => l.flat().filter(x => x !== null && x !== undefined && x !== false && x !== '').join('\n');
