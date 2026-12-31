/**
 * ★彡 ASTA MD 彡★ — EMPREGOS, CARREIRA E CURSOS
 * Cada emprego paga uma faixa própria (corrigida pela inflação do bot), sobe de cargo com o tempo
 * (Júnior → Pleno → Sênior → Chefe → Lenda) e alguns pedem nível e diploma.
 * Empregos especiais: investidor (dividendos da carteira), banqueiro (rende sobre o banco),
 * day trader (pode ganhar ou perder), magnata (uma fatia do patrimônio), e os "virais" (youtuber, influencer…).
 */
import * as ECO from './economiaPro.js';

export const AREAS = {
  inicio: '🧹 Primeiro emprego', comercio: '🛍️ Comércio', tecnologia: '💻 Tecnologia', saude: '🩺 Saúde', arte: '🎭 Arte e mídia',
  esporte: '⚽ Esporte', publico: '🏛️ Serviço público', financas: '📈 Finanças', aventura: '🚀 Aventura', lenda: '👑 Lendários'
};
// [nome, emoji, área, nível mínimo, curso, min, max, minutos de descanso, especial?]
const J = (nome, emoji, area, nivel, curso, min, max, cd = 15, esp = null) => ({ nome, emoji, area, nivel, curso, min, max, cd, esp });
export const EMPREGOS = {
  estagiario: J('Estagiário', '🧑‍💼', 'inicio', 0, null, 80, 140),
  entregador: J('Entregador', '🛵', 'inicio', 0, null, 90, 160),
  garcom: J('Garçom', '🍽️', 'inicio', 0, null, 90, 150),
  caixa: J('Operador de caixa', '🛒', 'inicio', 0, null, 100, 150),
  faxineiro: J('Faxineiro', '🧹', 'inicio', 0, null, 70, 130),
  pedreiro: J('Ajudante de pedreiro', '🧱', 'inicio', 0, null, 110, 170),
  panfleteiro: J('Panfleteiro', '📄', 'inicio', 0, null, 60, 120, 10),
  vendedor: J('Vendedor', '🛍️', 'comercio', 3, null, 150, 260),
  feirante: J('Feirante', '🥬', 'comercio', 3, null, 140, 240),
  padeiro: J('Padeiro', '🥖', 'comercio', 3, null, 140, 230),
  barbeiro: J('Barbeiro', '💈', 'comercio', 4, null, 160, 270),
  motorista: J('Motorista de app', '🚗', 'comercio', 5, null, 170, 290),
  cozinheiro: J('Chef de cozinha', '👨‍🍳', 'comercio', 6, 'gastronomia', 200, 340),
  mecanico: J('Mecânico', '🔧', 'comercio', 6, 'mecanica', 210, 330),
  designer: J('Designer', '🎨', 'tecnologia', 8, 'design', 220, 360),
  programador: J('Programador', '💻', 'tecnologia', 10, 'programacao', 300, 480),
  devjogos: J('Dev de jogos', '🎮', 'tecnologia', 12, 'programacao', 320, 540),
  cientista: J('Cientista de dados', '📊', 'tecnologia', 15, 'dados', 400, 650),
  hacker: J('Hacker ético', '🕵️', 'tecnologia', 18, 'seguranca', 420, 720),
  enfermeiro: J('Enfermeiro', '💉', 'saude', 10, 'enfermagem', 280, 420),
  veterinario: J('Veterinário', '🐾', 'saude', 14, 'veterinaria', 380, 600),
  dentista: J('Dentista', '🦷', 'saude', 16, 'odontologia', 420, 680),
  medico: J('Médico', '🩺', 'saude', 20, 'medicina', 650, 1000, 20),
  cirurgiao: J('Cirurgião', '🫀', 'saude', 32, 'medicina', 1000, 1600, 25),
  fotografo: J('Fotógrafo', '📸', 'arte', 5, 'artes', 200, 380),
  musico: J('Músico', '🎸', 'arte', 5, null, 100, 520),
  dj: J('DJ', '🎧', 'arte', 6, null, 180, 480),
  escritor: J('Escritor', '✍️', 'arte', 8, null, 120, 720),
  ator: J('Ator', '🎭', 'arte', 12, 'artes', 300, 900),
  youtuber: J('Youtuber', '📹', 'arte', 8, null, 40, 400, 20, 'viral'),
  streamer: J('Streamer', '🎙️', 'arte', 8, null, 60, 380, 20, 'viral'),
  influencer: J('Influencer', '📱', 'arte', 12, null, 80, 450, 20, 'viral'),
  personal: J('Personal trainer', '🏋️', 'esporte', 6, 'edfisica', 220, 360),
  lutador: J('Lutador de MMA', '🥊', 'esporte', 15, 'edfisica', 300, 1300, 30, 'risco'),
  jogador: J('Jogador de futebol', '⚽', 'esporte', 25, 'edfisica', 600, 2400, 30, 'risco'),
  professor: J('Professor', '📚', 'publico', 8, 'licenciatura', 260, 390),
  policial: J('Policial', '👮', 'publico', 12, 'policia', 320, 480),
  bombeiro: J('Bombeiro', '🚒', 'publico', 12, 'policia', 330, 490),
  advogado: J('Advogado', '⚖️', 'publico', 18, 'direito', 500, 850),
  juiz: J('Juiz', '👨‍⚖️', 'publico', 35, 'direito', 1100, 1700, 25),
  politico: J('Político', '🏛️', 'publico', 40, 'direito', 800, 3200, 30, 'risco'),
  contador: J('Contador', '🧮', 'financas', 10, 'contabilidade', 350, 560),
  corretor: J('Corretor de imóveis', '🏠', 'financas', 14, null, 200, 1500, 20),
  economista: J('Economista', '📉', 'financas', 20, 'economia', 600, 1000, 20),
  investidor: J('Investidor', '📈', 'financas', 10, 'economia', 200, 400, 30, 'investidor'),
  daytrader: J('Day trader', '💹', 'financas', 14, 'economia', 0, 0, 20, 'trader'),
  banqueiro: J('Banqueiro', '🏦', 'financas', 25, 'administracao', 400, 700, 30, 'banqueiro'),
  ceo: J('CEO', '👔', 'financas', 45, 'mba', 1600, 3200, 30),
  mergulhador: J('Mergulhador', '🤿', 'aventura', 12, null, 300, 700, 20, 'risco'),
  garimpeiro: J('Garimpeiro', '⛏️', 'aventura', 8, null, 50, 1000, 20, 'risco'),
  piloto: J('Piloto de avião', '✈️', 'aventura', 30, 'aviacao', 850, 1350, 25),
  astronauta: J('Astronauta', '🚀', 'aventura', 60, 'engenharia', 2200, 4200, 45),
  presidente: J('Presidente', '🎖️', 'lenda', 80, 'mba', 4000, 8000, 60),
  magnata: J('Magnata', '💎', 'lenda', 100, 'mba', 3000, 6000, 60, 'magnata')
};
// cursos: preço (corrigido pela inflação) e quantas aulas (.estudar uma vez por aula)
export const CURSOS = {
  gastronomia: { nome: 'Gastronomia', emoji: '🍳', preco: 2000, aulas: 3, min: 10 },
  mecanica: { nome: 'Mecânica', emoji: '🔧', preco: 3000, aulas: 3, min: 10 },
  artes: { nome: 'Artes cênicas', emoji: '🎭', preco: 5000, aulas: 4, min: 10 },
  design: { nome: 'Design', emoji: '🎨', preco: 5000, aulas: 4, min: 10 },
  edfisica: { nome: 'Educação física', emoji: '🏃', preco: 8000, aulas: 4, min: 10 },
  licenciatura: { nome: 'Licenciatura', emoji: '📚', preco: 8000, aulas: 5, min: 10 },
  programacao: { nome: 'Programação', emoji: '💻', preco: 12000, aulas: 5, min: 10 },
  enfermagem: { nome: 'Enfermagem', emoji: '💉', preco: 15000, aulas: 5, min: 10 },
  policia: { nome: 'Academia de polícia', emoji: '👮', preco: 18000, aulas: 5, min: 10 },
  contabilidade: { nome: 'Contabilidade', emoji: '🧮', preco: 20000, aulas: 5, min: 10 },
  dados: { nome: 'Ciência de dados', emoji: '📊', preco: 25000, aulas: 6, min: 10 },
  seguranca: { nome: 'Segurança digital', emoji: '🔐', preco: 30000, aulas: 6, min: 10 },
  economia: { nome: 'Economia', emoji: '📈', preco: 40000, aulas: 6, min: 10 },
  veterinaria: { nome: 'Veterinária', emoji: '🐾', preco: 50000, aulas: 7, min: 10 },
  odontologia: { nome: 'Odontologia', emoji: '🦷', preco: 60000, aulas: 7, min: 10 },
  administracao: { nome: 'Administração', emoji: '🏦', preco: 60000, aulas: 7, min: 10 },
  direito: { nome: 'Direito', emoji: '⚖️', preco: 80000, aulas: 8, min: 10 },
  engenharia: { nome: 'Engenharia aeroespacial', emoji: '🛰️', preco: 150000, aulas: 10, min: 10 },
  medicina: { nome: 'Medicina', emoji: '🩺', preco: 150000, aulas: 10, min: 10 },
  aviacao: { nome: 'Aviação', emoji: '✈️', preco: 200000, aulas: 8, min: 10 },
  mba: { nome: 'MBA', emoji: '👔', preco: 300000, aulas: 10, min: 10 }
};
export const CARGOS = [['Júnior', 1, 0], ['Pleno', 1.35, 15], ['Sênior', 1.8, 40], ['Chefe', 2.5, 90], ['Lenda', 3.5, 180]]; // nome, multiplicador, trabalhos para chegar
const AULA_MIN = 10; // minutos entre aulas (padrão; cada curso pode ter o seu no Editor do painel)

const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const sem = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
export function acharEmprego(t) { const x = sem(t); if (!x) return null; if (EMPREGOS[x]) return x; return Object.keys(EMPREGOS).find(k => sem(EMPREGOS[k].nome) === x || sem(EMPREGOS[k].nome).startsWith(x)) || null; }
export function acharCurso(t) { const x = sem(t); if (!x) return null; if (CURSOS[x]) return x; return Object.keys(CURSOS).find(k => sem(CURSOS[k].nome) === x || sem(CURSOS[k].nome).startsWith(x)) || null; }
export const precoCurso = (k) => Math.round(CURSOS[k].preco * inf());
export const faixa = (k, cargo = 0) => { const j = EMPREGOS[k], m = CARGOS[cargo][1] * inf(); return [Math.round(j.min * m), Math.round(j.max * m)]; };
export const temCurso = (u, c) => !c || !!u?.diplomas?.[c];
/** nível profissional: sobe trabalhando (3 turnos = 1 nível; bico conta meio). Usa o maior entre ele e o nível do RPG */
export const nivelProf = (u) => Math.max(Number(u?.level) || 0, Math.floor((Number(u?.xpTrabalho) || 0) / 3));
export const xpParaNivel = (n) => n * 3;
// empregos do sistema antigo que não existem mais
export const LEGADO = { gerente: 'vendedor' };
export function podeTrabalhar(u, k) {
  const j = EMPREGOS[k]; const nv = nivelProf(u);
  if (j.oculto) return 'esse emprego foi fechado pelo dono do bot';
  if (nv < j.nivel) return `precisa do nível profissional ${j.nivel} (você está no ${nv} · sobe trabalhando)`;
  if (!temCurso(u, j.curso)) return `precisa do diploma de ${CURSOS[j.curso].emoji} ${CURSOS[j.curso].nome} (.estudar ${j.curso})`;
  if (j.esp === 'investidor' && ECO.valorInvestido(u) < 10000 * inf()) return `precisa ter pelo menos ${ECO.fmt(10000 * inf())} investidos na bolsa`;
  return null;
}
export function carreira(u) {
  const c = u.carreira = u.carreira || {};
  if (c.job !== u.job) { // trocou de emprego: começa de novo como júnior
    if (c.job) { c.historico = [...(c.historico || []), { job: c.job, vezes: c.vezes || 0, cargo: c.cargo || 0 }].slice(-10); }
    Object.assign(c, { job: u.job, vezes: 0, cargo: 0, desde: Date.now() });
  }
  c.total = c.total || 0; c.vezes = c.vezes || 0; c.cargo = c.cargo || 0;
  return c;
}
const sorte = (a, b) => a + Math.random() * (b - a);
const EVENTOS_BONS = ['🌟 O chefe elogiou seu trabalho: bônus!', '💌 Um cliente deixou uma gorjeta generosa!', '🏆 Você foi o funcionário do dia!', '⚡ Rendeu o dobro hoje, ninguém te segurou!', '🎁 Bateu a meta: bônus de produtividade!'];
const EVENTOS_RUINS = ['😤 Levou uma bronca e descontaram um pouco.', '🚌 Chegou atrasado e perdeu parte do dia.', '☕ Derrubou café no computador do chefe…', '🤒 Ficou meio doente e rendeu pouco.'];
const FALAS = {
  entregador: ['entregou 14 pedidos debaixo de chuva', 'fez entregas pela cidade toda'], garcom: ['atendeu 30 mesas', 'equilibrou 8 pratos de uma vez'], programador: ['corrigiu um bug em produção', 'subiu uma funcionalidade nova'], medico: ['salvou um paciente no plantão', 'fez 20 consultas'], cirurgiao: ['fez uma cirurgia de 6 horas', 'operou com perfeição'],
  youtuber: ['postou um vídeo novo', 'fez uma live de 3 horas'], streamer: ['fez live com raid de 2 mil pessoas', 'ficou 8 horas jogando ao vivo'], influencer: ['fechou uma publi', 'postou stories o dia todo'], jogador: ['jogou 90 minutos', 'fez um golaço'], lutador: ['subiu no octógono', 'lutou 3 rounds'],
  policial: ['fez a ronda no bairro', 'prendeu um ladrão de galinha'], bombeiro: ['apagou um incêndio', 'resgatou um gato da árvore'], professor: ['corrigiu 80 provas', 'deu 6 aulas'], advogado: ['ganhou uma causa', 'fez uma audiência'], juiz: ['deu uma sentença histórica', 'julgou 12 processos'],
  hacker: ['achou uma falha e avisou a empresa', 'protegeu um banco de um ataque'], astronauta: ['consertou um painel da estação espacial', 'deu uma volta na Terra'], piloto: ['fez um voo internacional', 'pousou suave na neblina'], garimpeiro: ['peneirou o rio o dia todo', 'cavou fundo na mina'], mergulhador: ['mergulhou numa plataforma de petróleo', 'achou um naufrágio']
};
/**
 * Calcula o trabalho (não grava nada além do próprio usuário). Devolve { ganho, linhas, promovido, cargo }.
 * bonus = bônus de itens/habilidades (0.1 = +10%)
 */
export function trabalhar(u, bonus = 0, { extra = false } = {}) {
  const k = u.job, j = EMPREGOS[k]; const c = carreira(u);
  const mult = CARGOS[c.cargo][1] * inf() * (1 + Math.max(0, bonus)) * (global.__astaEventoMult?.salario || 1); // eventos econômicos (crise/boom) mexem no salário
  let ganho = 0; const linhas = [];
  const fala = (FALAS[k] ? FALAS[k][Math.floor(Math.random() * FALAS[k].length)] : 'trabalhou duro');
  if (j.esp === 'investidor') {
    const inv = ECO.valorInvestido(u); const pct = sorte(0.004, 0.012);
    ganho = Math.round(Math.min(inv * pct, 5e6 * inf()) + sorte(j.min, j.max) * mult);
    linhas.push(`📈 Seus investimentos (${ECO.abrev(inv)}) pagaram dividendos de ${(pct * 100).toFixed(2).replace('.', ',')}%`);
  } else if (j.esp === 'banqueiro') {
    const banco = Math.max(0, Number(u.bank) || 0); const pct = sorte(0.003, 0.008);
    ganho = Math.round(Math.min(banco * pct, 4e6 * inf()) + sorte(j.min, j.max) * mult);
    linhas.push(`🏦 O banco rendeu ${(pct * 100).toFixed(2).replace('.', ',')}% sobre os seus ${ECO.abrev(banco)} guardados`);
  } else if (j.esp === 'trader') {
    const base = Math.max(2000 * inf(), Math.min((Number(u.wallet) || 0) * 0.02, 3e6 * inf()));
    const r = sorte(-0.45, 0.85); ganho = Math.round(base * r + 150 * mult);
    linhas.push(ganho >= 0 ? `💹 Operou ${ECO.abrev(base)} e acertou a tendência (${r >= 0 ? '+' : ''}${(r * 100).toFixed(0)}%)` : `📉 Operou ${ECO.abrev(base)} e o mercado virou contra você (${(r * 100).toFixed(0)}%)`);
  } else if (j.esp === 'magnata') {
    const pat = ECO.patrimonio(u); const pct = sorte(0.0015, 0.004);
    ganho = Math.round(Math.min(pat * pct, 2e7 * inf()) + sorte(j.min, j.max) * mult);
    linhas.push(`💎 Suas empresas renderam ${(pct * 100).toFixed(2).replace('.', ',')}% do seu patrimônio`);
  } else if (j.esp === 'viral') {
    const v = Math.random(); let m = 1;
    if (v > 0.97) { m = 12; linhas.push('🔥🔥 *VIRALIZOU!* Milhões de visualizações!'); } else if (v > 0.85) { m = 3.5; linhas.push('📈 Bombou! Muita gente compartilhou.'); } else if (v < 0.15) { m = 0.3; linhas.push('🦗 Flopou… quase ninguém viu.'); }
    ganho = Math.round(sorte(j.min, j.max) * mult * m);
    linhas.push(`🎬 Você ${fala}`);
  } else {
    ganho = Math.round(sorte(j.min, j.max) * mult);
    linhas.push(`${j.emoji} Você ${fala}`);
    if (j.esp === 'risco' && Math.random() < 0.12) { ganho = Math.round(ganho * 0.2); linhas.push('🤕 Se machucou no meio do trabalho e recebeu só uma parte.'); u.__descansoExtra = 30; }
  }
  // eventos do dia (só no trabalho normal)
  if (!['trader'].includes(j.esp)) {
    const e = Math.random();
    if (e < 0.12) { ganho = Math.round(ganho * 1.5); linhas.push(EVENTOS_BONS[Math.floor(Math.random() * EVENTOS_BONS.length)]); }
    else if (e > 0.94) { ganho = Math.round(ganho * 0.7); linhas.push(EVENTOS_RUINS[Math.floor(Math.random() * EVENTOS_RUINS.length)]); }
  }
  // dias seguidos trabalhando: até +20%
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const ontem = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  if (c.ultimoDia !== hoje) { c.seguidos = c.ultimoDia === ontem ? (c.seguidos || 0) + 1 : 1; c.ultimoDia = hoje; }
  if (c.seguidos > 1 && ganho > 0) { const b = Math.min(0.2, (c.seguidos - 1) * 0.04); ganho = Math.round(ganho * (1 + b)); linhas.push(`🔥 ${c.seguidos} dias seguidos trabalhando: +${Math.round(b * 100)}%`); }
  { const bs = u.buffs?.salario; if (bs && bs.ate > Date.now() && ganho > 0) { ganho = Math.round(ganho * (1 + bs.v / 100)); linhas.push(`☕ ${bs.nome || 'Bônus'}: +${bs.v}%`); } }
  if (extra) { ganho = Math.round(ganho * 0.6); linhas.push('🌙 Hora extra: 60% do normal'); }
  u.wallet = (Number(u.wallet) || 0) + ganho;
  c.vezes++; c.total += ganho;
  const nvAntes = nivelProf(u); u.xpTrabalho = (Number(u.xpTrabalho) || 0) + 1; const subiuNivel = nivelProf(u) > nvAntes;
  let promovido = false;
  while (c.cargo < CARGOS.length - 1 && c.vezes >= CARGOS[c.cargo + 1][2]) { c.cargo++; promovido = true; }
  return { ganho, linhas, promovido, subiuNivel, nivel: nivelProf(u), cargo: CARGOS[c.cargo][0], c, j };
}
export function descanso(k) { return (EMPREGOS[k]?.cd || 15) * 60e3; }
/** próximo cargo e quanto falta */
export function proximo(c) { const n = CARGOS[c.cargo + 1]; return n ? { nome: n[0], falta: n[2] - c.vezes, mult: n[1], pct: Math.min(100, (c.vezes - CARGOS[c.cargo][2]) / (n[2] - CARGOS[c.cargo][2]) * 100) } : null; }
export const barra = (p, n = 10) => '▰'.repeat(Math.round(p / 100 * n)) + '▱'.repeat(n - Math.round(p / 100 * n));

/* ===== cursos ===== */
export function estudar(u, k) {
  const cs = CURSOS[k]; u.diplomas = u.diplomas || {};
  if (u.diplomas[k]) throw new Error(`Você já tem o diploma de ${cs.nome}.`);
  const e = u.estudando;
  if (e && e.curso !== k) throw new Error(`Você já está fazendo ${CURSOS[e.curso].emoji} ${CURSOS[e.curso].nome} (${e.feitas}/${e.total} aulas). Termine com .estudar`);
  if (!e) {
    const p = precoCurso(k);
    if ((Number(u.wallet) || 0) < p) throw new Error(`A matrícula em ${cs.nome} custa ${ECO.fmt(p)} — você tem ${ECO.fmt(u.wallet)} na carteira.`);
    u.wallet -= p;
    u.estudando = { curso: k, feitas: 0, total: cs.aulas, prox: 0, pago: p };
  }
  const s = u.estudando;
  if (ECO.cfg().aulaSemTempo) s.prox = 0;
  if (Date.now() < s.prox) { const m = Math.ceil((s.prox - Date.now()) / 6e4); throw new Error(`📖 Próxima aula de ${cs.nome} em ${m} min. Descanse a cabeça!`); }
  s.feitas++; s.prox = Date.now() + (Number(cs.min) >= 0 ? Number(cs.min) : AULA_MIN) * 60e3;
  if (s.feitas >= s.total) { u.diplomas[k] = Date.now(); delete u.estudando; return { formou: true, cs, feitas: s.feitas, total: s.total, matricula: !e ? s.pago : 0 }; }
  return { formou: false, cs, feitas: s.feitas, total: s.total, matricula: !e ? s.pago : 0 };
}
/* ===== bicos (sem emprego) ===== */
const BICOS = [['🚗', 'lavou o carro do vizinho'], ['🐕', 'passeou com 5 cachorros'], ['📦', 'ajudou numa mudança'], ['🌱', 'cortou a grama de uma casa'], ['🧒', 'foi babá por uma tarde'], ['💻', 'formatou o PC de um tio'], ['🎂', 'vendeu bolo de pote'], ['🛒', 'empacotou compras no mercado'], ['📸', 'fotografou um aniversário'], ['🎨', 'pintou um muro']];
export function bico(u) {
  const [e, t] = BICOS[Math.floor(Math.random() * BICOS.length)];
  const g = Math.round(sorte(40, 190) * inf()); u.wallet = (Number(u.wallet) || 0) + g; u.xpTrabalho = (Number(u.xpTrabalho) || 0) + 0.5;
  return { ganho: g, texto: `${e} Você ${t}` };
}
