/**
 * ★彡 ASTA MD 彡★ — ECONOMIA COMPLETA
 *
 *  • REGISTRO: toda moeda que entra ou sai (carteira, banco, dívida) vira uma linha com quem, número,
 *    quanto, o comando e quem fez (o responsável) — guardado em dados/database/economia/ e mostrado
 *    ao vivo no painel. Funciona sozinho: compara a economia antes/depois de cada gravação.
 *  • DÍVIDA: empréstimo no ASTABANK com juros por dia e prazo. Venceu e não pagou → NEGATIVADO
 *    (nome sujo): multa, alguns comandos bloqueados e parte do que ganhar vai direto para a dívida.
 *  • MERCADO: dólar, euro e bitcoin com a cotação REAL (atualiza a cada poucos minutos) + AstaCoin e
 *    Ouro simulados. Dá para investir e resgatar; o bot avisa nos grupos RPG quando sobe/cai muito.
 *  • INFLAÇÃO: quanto mais dinheiro circula no bot, mais os preços da loja, os salários e as cotações
 *    sobem (devagar, no máximo um pouco por hora).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AsyncLocalStorage } from 'async_hooks';
import { EventEmitter } from 'events';
import * as IDENT from '../../utils/identidade.js';
import { nomeDe } from './nomesMemoria.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.resolve(__dirname, '..', '..', '..', 'database');
const DIR = path.join(DB, 'economia');
const F_CFG = path.join(DIR, 'config.json'), F_MERC = path.join(DIR, 'mercado.json'), F_SERIE = path.join(DIR, 'serie.json');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }

const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const hojeISO = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaBR = (t = Date.now()) => Number(new Date(t).toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
const dig = (j) => String(j || '').split('@')[0].split(':')[0];

export const EV = global.__astaEcoEv || (global.__astaEcoEv = new EventEmitter());
EV.setMaxListeners(50);
const ALS = global.__astaEcoALS || (global.__astaEcoALS = new AsyncLocalStorage());

/* ======================= quem está mexendo (contexto) ======================= */
/** marca quem fez as próximas mudanças nesta mensagem (comando, pessoa, grupo) */
export function contexto(ctx) { try { ALS.enterWith(ctx || {}); } catch { } }
export function comContexto(ctx, fn) { return ALS.run(ctx || {}, fn); }
export const ctxAtual = () => ALS.getStore() || null;

/* ======================= configuração ======================= */
export const PADRAO = {
  jurosDia: 2,              // % ao dia sobre a dívida
  prazoDias: 7,             // dias para pagar antes de negativar
  limiteBase: 5000,         // todo mundo pode pegar pelo menos isso
  limitePorNivel: 1000,     // + isso por nível
  limitePatrimonioPct: 50,  // + % do que a pessoa tem (carteira + banco)
  limiteMax: 1e9,           // teto de empréstimo por pessoa
  multaAtrasoPct: 10,       // multa ao negativar
  descontoGanhosPct: 50,    // negativado: % de cada ganho que vai para a dívida
  bloqueiosNegativado: ['apostar', 'aposta', 'bet', 'slots', 'investir', 'emprestimo', 'emprestar', 'pegaremprestimo', 'comprar', 'buy', 'roleta', 'pix', 'transferir', 'doar', 'dobroounada', 'caraoucoroa', 'coinflip', 'moeda', 'cc', 'dado', 'dados', 'dice', 'roulette', 'double', 'blaze', 'crash', 'aviaozinho', 'foguetinho', 'plinko', 'tigrinho', 'slot', 'cacaniquel', 'slotmachine', 'fortunetiger', 'raspadinha', 'raspar', 'caixamisteriosa', 'lootbox', 'abrircaixa', 'bicho', 'jogodobicho', 'corrida', 'cavalos', 'horserace', 'mines', 'minas', 'campominado', 'blackjack', 'bj', '21', 'loteria', 'lottery', 'mega', 'palpite', 'apostarjogo', 'x1', 'apostax1', 'desafiox1', 'apostarrodada', 'cdb', 'seguro', 'emprestar', 'comprarcota', 'depositarbanco', 'cartaocredito', 'lance', 'vaquinha'],
  inflacao: true, inflacaoForca: 0.5, inflacaoMaxHora: 0.5,
  mercado: true, cotacaoReal: true, moedasPorReal: 10, taxaInvestPct: 1,
  formatoValores: 'extenso', // 'extenso' (2,5 mil · 3 milhões) ou 'numero' (2.500 · 3.000.000)
  avisoNoticias: false, avisoEventos: false, avisoCassino: false, avisoTemporada: false, aulaSemTempo: false, // aulaSemTempo: estudar sem esperar entre as aulas
  // avisos automáticos nos grupos: só se ligar no painel
  alertas: true, alertaPct: 3, alertaHoras: 6, alertaMaxDia: 4, alertaHoraIni: 8, alertaHoraFim: 22
};
const CFG_CACHE = { t: 0, v: null };
export function cfg() { if (CFG_CACHE.v && Date.now() - CFG_CACHE.t < 3000) return CFG_CACHE.v; CFG_CACHE.v = { ...PADRAO, ...lerJ(F_CFG, {}) }; CFG_CACHE.t = Date.now(); return CFG_CACHE.v; }
export function salvarCfg(parcial) {
  const atual = lerJ(F_CFG, {});
  for (const [k, v] of Object.entries(parcial || {})) { if (!(k in PADRAO)) continue; atual[k] = v; }
  gravarJ(F_CFG, atual); CFG_CACHE.v = null;
  try { if ('moedasPorReal' in (parcial || {})) { conferirConversao(); salvarMercado(); } } catch { }
  return cfg();
}

/* ======================= valores ======================= */
export const MAX_VALOR = 1e15; // 1 quatrilhão por operação
const MULT = { k: 1e3, kk: 1e6, kkk: 1e9, mil: 1e3, m: 1e6, mi: 1e6, milhao: 1e6, milhoes: 1e6, b: 1e9, bi: 1e9, bilhao: 1e9, bilhoes: 1e9, t: 1e12, tri: 1e12, trilhao: 1e12, trilhoes: 1e12, q: 1e15, qua: 1e15, quatri: 1e15, quatrilhao: 1e15, quatrilhoes: 1e15, quadrilhao: 1e15, quadrilhoes: 1e15, quintilhao: 1e18, quintilhoes: 1e18, reais: 1, real: 1, moedas: 1, moeda: 1 };
/**
 * Lê um valor escrito do jeito que a galera escreve: 1000 · 1.000.000 · 1,5k · 2kk · 3m · 1 bi · 2tri · tudo · metade
 * Devolve número inteiro positivo, ou NaN se não entender.
 */
export function lerValor(txt, saldo) {
  let t = String(txt ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
  if (!t) return NaN;
  if (/^(tudo|all|max|todo|todos)$/.test(t)) return Number.isFinite(saldo) ? Math.floor(saldo) : NaN;
  if (/^(metade|half)$/.test(t)) return Number.isFinite(saldo) ? Math.floor(saldo / 2) : NaN;
  t = t.replace(/(reais|real|moedas?|r\$)$/, '').replace(/^r\$/, '');
  const m = t.match(/^(\d[\d.,]*)([a-z]*)$/);
  if (!m) return NaN;
  let [, n, suf] = m;
  const mult = suf ? MULT[suf] : 1;
  if (!mult) return NaN;
  let v;
  if (suf) v = parseFloat(n.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); // 1,5k  1.5m
  else v = parseFloat(n.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));  // 1.000.000  1,000,000
  v = Math.floor(v * mult);
  return Number.isFinite(v) && v > 0 ? v : NaN;
}
/* ---- valores por extenso: 750 · 2,5 mil · 1,2 milhão · 3,45 milhões · 1 bilhão · 7 quatrilhões ---- */
const ESCALAS = [[1e21, 'sextilhão', 'sextilhões'], [1e18, 'quintilhão', 'quintilhões'], [1e15, 'quatrilhão', 'quatrilhões'], [1e12, 'trilhão', 'trilhões'], [1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões'], [1e3, 'mil', 'mil']];
export const numero = (n) => Math.round(Number(n) || 0).toLocaleString('pt-BR');
/** casas: quantas casas decimais no máximo (o resto é arredondado para baixo, para nunca mostrar mais do que a pessoa tem) */
export function extenso(n, casas = 2) {
  const x = Math.round(Number(n) || 0), v = Math.abs(x), s = x < 0 ? '-' : '';
  if (v < 1000) return s + v.toLocaleString('pt-BR');
  for (const [d, um, varios] of ESCALAS) if (v >= d) {
    const f = 10 ** casas, q = Math.floor(v / d * f + 1e-6) / f;
    return `${s}${q.toLocaleString('pt-BR', { maximumFractionDigits: casas })} ${q < 2 ? um : varios}`;
  }
  return s + v.toLocaleString('pt-BR');
}
export const fmt = (n) => cfg().formatoValores === 'numero' ? numero(n) : extenso(n);
export function abrev(n) {
  if (cfg().formatoValores !== 'numero') return extenso(n, Math.abs(n) >= 1e3 && Math.abs(n) / 10 ** (Math.floor(Math.log10(Math.abs(n)) / 3) * 3) >= 100 ? 0 : 1);
  const v = Math.abs(Number(n) || 0), s = n < 0 ? '-' : '';
  for (const [d, u] of [[1e15, ' qua'], [1e12, ' tri'], [1e9, ' bi'], [1e6, ' mi'], [1e3, ' mil']]) if (v >= d) return s + (v / d).toLocaleString('pt-BR', { maximumFractionDigits: v / d < 10 ? 2 : 1 }) + u;
  return s + numero(v);
}

/* ======================= pessoas (nome e número) ======================= */
export function quem(id) {
  const pn = (() => { try { return IDENT.pnDe(id); } catch { return null; } })();
  const num = pn || (String(id).endsWith('@s.whatsapp.net') ? dig(id) : null);
  return { id, num, lid: String(id).endsWith('@lid') ? dig(id) : null, nome: (() => { try { return nomeDe(id, num ? `${num}@s.whatsapp.net` : null); } catch { return null; } })() };
}

/* ======================= REGISTRO DE MOVIMENTAÇÕES ======================= */
const FOTO = global.__astaEcoFoto || (global.__astaEcoFoto = { ok: false, m: new Map() });
const RECENTES = global.__astaEcoRecentes || (global.__astaEcoRecentes = []);
const HOJE = global.__astaEcoHoje || (global.__astaEcoHoje = { dia: '', entradas: 0, saidas: 0, n: 0 });
const pegar = (u) => ({ w: Number(u?.wallet) || 0, b: Number(u?.bank) || 0, d: Number(u?.divida?.valor) || 0 });
export function iniciarFoto(econ) {
  FOTO.m.clear();
  for (const [id, u] of Object.entries(econ?.users || {})) FOTO.m.set(id, pegar(u));
  FOTO.ok = true;
}
const NAO_DESCONTA = new Set(['coletadivida', 'pagardivida', 'quitar', 'painel', 'emprestimo', 'pegaremprestimo', 'juros', 'inflacao', 'resgatar', 'sacar', 'saque', 'depositar', 'dep']);
const ARQ_DIA = (d) => path.join(DIR, `mov-${d}.jsonl`);
function guardar(lin) {
  carregarDoArquivo();
  RECENTES.push(lin); if (RECENTES.length > 3000) RECENTES.splice(0, RECENTES.length - 3000);
  const d = hojeISO(lin.t);
  if (HOJE.dia !== d) Object.assign(HOJE, { dia: d, entradas: 0, saidas: 0, n: 0 });
  HOJE.n++; if (lin.delta > 0 && lin.campo !== 'divida') HOJE.entradas += lin.delta; else if (lin.delta < 0 && lin.campo !== 'divida') HOJE.saidas -= lin.delta;
  try { fs.appendFileSync(ARQ_DIA(d), JSON.stringify(lin) + '\n'); } catch { }
  try { EV.emit('mov', lin); } catch { }
}
/** chamado pelo saveEconomy ANTES de gravar: acha o que mudou e registra (e cobra o negativado) */
export function registrarSalvamento(econ) {
  if (!econ?.users) return;
  if (!FOTO.ok) { iniciarFoto(econ); return; }
  const ctx = ctxAtual() || {};
  const c = cfg();
  const t = Date.now();
  const porInfo = ctx.por ? quem(ctx.por) : null;
  const base = { cmd: ctx.cmd || 'sistema', por: ctx.por || null, porNome: ctx.porNome || porInfo?.nome || null, porNum: porInfo?.num || null, grupo: ctx.grupo || null, grupoNome: ctx.grupoNome || null };
  const vistos = new Set();
  for (const [id, u] of Object.entries(econ.users)) {
    vistos.add(id);
    const ant = FOTO.m.get(id) || { w: 0, b: 0, d: 0 };
    let cur = pegar(u);
    // NEGATIVADO: parte do que entrou na carteira vai para a dívida
    if (u?.divida?.negativado && cur.w > ant.w && c.descontoGanhosPct > 0 && !NAO_DESCONTA.has(base.cmd) && cur.d > 0) {
      const desc = Math.min(cur.d, Math.floor((cur.w - ant.w) * c.descontoGanhosPct / 100));
      if (desc > 0) {
        u.wallet = cur.w - desc; u.divida.valor = Math.max(0, cur.d - desc);
        if (u.divida.valor <= 0) limparNome(u);
        cur = pegar(u);
        u.__descontou = desc; // o comando pode avisar
      }
    }
    if (cur.w === ant.w && cur.b === ant.b && cur.d === ant.d) continue;
    const p = quem(id);
    for (const [campo, k] of [['carteira', 'w'], ['banco', 'b'], ['divida', 'd']]) {
      const delta = cur[k] - ant[k];
      if (!delta) continue;
      guardar({ t, id, num: p.num, nome: p.nome, campo, delta, saldo: cur[k], ...base, proprio: base.por ? IDENT.mesmaPessoa(base.por, id) : false });
    }
    FOTO.m.set(id, cur);
  }
  for (const [id, ant] of [...FOTO.m]) {
    if (vistos.has(id)) continue;
    FOTO.m.delete(id);
    const tot = ant.w + ant.b;
    if (tot) { const p = quem(id); guardar({ t, id, num: p.num, nome: p.nome, campo: 'conta', delta: -tot, saldo: 0, ...base, obs: 'conta juntada com outra da mesma pessoa (o dinheiro foi junto)' }); }
  }
}
// depois de reiniciar o bot, a memória começa vazia: recarrega do arquivo de hoje (e de ontem)
let __carregouArq = false;
function carregarDoArquivo() {
  if (__carregouArq) return; __carregouArq = true;
  try {
    const hoje = hojeISO(), ontem = hojeISO(Date.now() - 864e5), lidos = [];
    for (const d of [ontem, hoje]) { try { for (const l of fs.readFileSync(ARQ_DIA(d), 'utf-8').trim().split('\n')) { try { lidos.push(JSON.parse(l)); } catch { } } } catch { } }
    const ja = new Set(RECENTES.map(x => x.t + x.id + x.campo + x.delta));
    const novos = lidos.filter(x => !ja.has(x.t + x.id + x.campo + x.delta));
    RECENTES.unshift(...novos.slice(-3000)); RECENTES.sort((a, b) => a.t - b.t); if (RECENTES.length > 3000) RECENTES.splice(0, RECENTES.length - 3000);
    if (HOJE.dia !== hoje) { Object.assign(HOJE, { dia: hoje, entradas: 0, saidas: 0, n: 0 }); for (const x of lidos) { if (hojeISO(x.t) !== hoje) continue; HOJE.n++; if (x.campo !== 'divida') { if (x.delta > 0) HOJE.entradas += x.delta; else HOJE.saidas -= x.delta; } } }
  } catch { }
}
export function recentes(n = 200) { carregarDoArquivo(); return RECENTES.slice(-n).reverse(); }
export function resumoHoje() { carregarDoArquivo(); if (HOJE.dia !== hojeISO()) Object.assign(HOJE, { dia: hojeISO(), entradas: 0, saidas: 0, n: 0 }); return { ...HOJE }; }
/** lê movimentações de um dia (ou de vários) com filtro */
export function movimentos({ dia, dias = 1, id, busca, cmd, limite = 500 } = {}) {
  const out = [];
  const d0 = dia ? new Date(dia + 'T12:00:00-03:00').getTime() : Date.now();
  for (let i = 0; i < Math.min(90, dias) && out.length < limite; i++) {
    const d = hojeISO(d0 - i * 864e5);
    let linhas = [];
    try { linhas = fs.readFileSync(ARQ_DIA(d), 'utf-8').trim().split('\n'); } catch { continue; }
    for (let j = linhas.length - 1; j >= 0 && out.length < limite; j--) {
      let x; try { x = JSON.parse(linhas[j]); } catch { continue; }
      if (id && !IDENT.mesmaPessoa(x.id, id) && !(x.por && IDENT.mesmaPessoa(x.por, id))) continue;
      if (cmd && x.cmd !== cmd) continue;
      if (busca) { const b = busca.toLowerCase(); if (![x.nome, x.num, x.porNome, x.porNum, x.cmd, x.grupoNome, dig(x.id)].some(v => String(v || '').toLowerCase().includes(b))) continue; }
      out.push(x);
    }
  }
  return out;
}
// guarda só 90 dias de registros
function limparAntigos() {
  try {
    const lim = hojeISO(Date.now() - 90 * 864e5);
    for (const f of fs.readdirSync(DIR)) { const m = f.match(/^mov-(\d{4}-\d{2}-\d{2})\.jsonl$/); if (m && m[1] < lim) fs.unlinkSync(path.join(DIR, f)); }
  } catch { }
}

/* ======================= DÍVIDA / EMPRÉSTIMO ======================= */
/** v10.99.1: dinheiro guardado em bancos de jogadores (RABOCARD, PIROCARD…) também conta no patrimônio. Mapa refeito a cada 30 s */
const DEPW = { econ: null, t: 0, m: new WeakMap() };
export function depositosDe(u) {
  const e = globalThis.__astaEcon; if (!e || !u || typeof u !== 'object') return 0;
  if (DEPW.econ !== e || Date.now() - DEPW.t > 30e3) {
    DEPW.econ = e; DEPW.t = Date.now(); DEPW.m = new WeakMap(); const tot = {};
    for (const d of Object.values(e.users || {})) for (const x of [d?.empresa, ...(Array.isArray(d?.empresasExtra) ? d.empresasExtra : [])]) { const dep = x?.banco?.depositos; if (dep) for (const [id, v] of Object.entries(dep)) tot[id] = (tot[id] || 0) + (Number(v) || 0); }
    for (const [id, v] of Object.entries(tot)) { const uu = e.users[id]; if (uu && typeof uu === 'object') DEPW.m.set(uu, v); }
  }
  return DEPW.m.get(u) || 0;
}
const caixaEmpresas = (u) => [u?.empresa, ...(Array.isArray(u?.empresasExtra) ? u.empresasExtra : [])].reduce((a, e) => a + Math.max(0, Number(e?.caixa) || 0), 0);
export const patrimonio = (u) => (Number(u?.wallet) || 0) + (Number(u?.bank) || 0) + valorInvestido(u) + (Number(u?.poupanca?.valor) || 0) + (u?.cdbs || []).reduce((a, x) => a + (Number(x.valor) || 0), 0) + caixaEmpresas(u) + Math.max(0, Number(u?.robo?.aplicado) || 0) + Math.max(0, Number(u?.gestor?.verba) || 0) + depositosDe(u);
/* ===== SCORE DE CRÉDITO (300 a 1000, começa em 500) ===== */
export const scoreDe = (u) => Math.max(300, Math.min(1000, Number(u?.score?.v) || 500));
export function mudarScore(u, delta, motivo = '') {
  if (!u) return 500; const s = u.score = u.score || { v: 500, hist: [] };
  s.v = Math.max(300, Math.min(1000, (Number(s.v) || 500) + delta));
  s.hist = [...(s.hist || []), { t: Date.now(), d: delta, m: motivo }].slice(-15);
  return s.v;
}
export function faixaScore(v) { return v >= 850 ? ['💎 Excelente', 1.6, -0.6] : v >= 680 ? ['🟢 Bom', 1.25, -0.3] : v >= 480 ? ['🟡 Regular', 1, 0] : v >= 380 ? ['🟠 Baixo', 0.7, 0.5] : ['🔴 Muito baixo', 0.4, 1]; } // nome, multiplicador do limite, juros a mais/menos (pontos %)
export function limiteEmprestimo(u) {
  const c = cfg();
  const lim = faixaScore(scoreDe(u))[1] * (c.limiteBase + (Number(u?.level) || 0) * c.limitePorNivel + Math.max(0, (Number(u?.wallet) || 0) + (Number(u?.bank) || 0)) * c.limitePatrimonioPct / 100);
  const ex = 1 + Math.max(0, Math.min(100, Number(u?.limExtra?.emprestimo) || 0)) / 100; /* v10.98: limite extra pedido pelo site */
  return Math.max(0, Math.floor(Math.min(c.limiteMax * ex, lim * ex) - (Number(u?.divida?.valor) || 0)));
}
export function tomarEmprestimo(u, valor) {
  const c = cfg(), agora = Date.now();
  if (u?.divida?.negativado) throw new Error('Você está *negativado*. Pague a dívida antes de pegar outro empréstimo.');
  const lim = limiteEmprestimo(u);
  if (valor > lim) throw new Error(`Seu limite agora é de *${fmt(lim)}* moedas.`);
  const d = u.divida && u.divida.valor > 0 ? u.divida : { valor: 0, tomado: 0, desde: agora, negativado: false };
  d.valor += valor; d.tomado = (d.tomado || 0) + valor; d.ultimaJuros = agora; d.vence = agora + c.prazoDias * 864e5; d.jurosDia = Math.max(0.1, (c.jurosDia + faixaScore(scoreDe(u))[2]) * (global.__astaEventoMult?.juros || 1));
  u.divida = d;
  u.wallet = (Number(u.wallet) || 0) + valor;
  return d;
}
export function limparNome(u) { if (u?.divida) { const pl = u.divida.plano; if (pl?.credor) { const ext = (pl.parcelas || []).reduce((q, p) => q + (p.extra || 0), 0); const pago = Math.max(0, pl.total + ext - (Number(u.divida.valor) || 0)); u.repassesPendentes = [...(u.repassesPendentes || []), { credor: pl.credor, valor: (pl.aRepassar || 0) + Math.max(0, pago - (pl.repassado || 0)), depRestante: pl.depRestante || 0, caixaRestante: pl.caixaRestante || 0, tomado: u.divida.tomado, total: pl.total + ext, perdido: (Number(u.divida.valor) || 0) > 0 }]; } if (pl) { u.historicoEmp = [{ tomado: u.divida.tomado, total: pl.total, n: pl.n, juros: pl.juros, criado: pl.criado, fim: Date.now(), atrasos: pl.atrasos || 0, reneg: pl.renegociacoes || 0, perdoado: (Number(u.divida.valor) || 0) > 0 }, ...(u.historicoEmp || [])].slice(0, 20); } u.divida = { valor: 0, tomado: 0, negativado: false, quitadoEm: Date.now() }; } }
export function pagarDivida(u, valor) {
  const dv = Number(u?.divida?.valor) || 0;
  if (dv <= 0) throw new Error('Você não tem dívida. 🎉');
  const pago = Math.min(valor, dv, Number(u.wallet) || 0);
  if (pago <= 0) throw new Error('Sem saldo na carteira para pagar. Saque do banco primeiro.');
  u.wallet -= pago; u.divida.valor = dv - pago;
  const quitou = u.divida.valor <= 0;
  if (quitou) { const emDia = !u.divida.negativado; limparNome(u); mudarScore(u, emDia ? 25 : 10, emDia ? 'dívida paga em dia' : 'dívida paga (atrasada)'); }
  return { pago, resta: quitou ? 0 : u.divida.valor, quitou };
}
/* ===== COBRANÇA (dono) ===== */
/** penhora: tira à força para pagar a dívida — carteira, depois banco, depois (se incluirInvest) investimentos */
export function penhorar(u, { incluirInvest = true, limite = Infinity } = {}) {
  const D = Number(u?.divida?.valor) || 0;
  if (D <= 0) throw new Error('Essa pessoa não deve nada.');
  const alvo = Math.min(D, limite); let resta = alvo;
  const de = { carteira: 0, banco: 0, investimentos: 0 };
  // seguro patrimônio: a penhora só alcança metade de cada bem
  const prot = u.seguro && u.seguro.ate > Date.now() && ['patrimonio', 'completo'].includes(u.seguro.plano) ? 0.5 : 0;
  const tirar = (campo, nome) => { const t = Math.min(resta, Math.max(0, Number(u[campo]) || 0) * (1 - prot)); if (t > 0) { u[campo] -= Math.floor(t); resta -= Math.floor(t); de[nome] += Math.floor(t); } };
  tirar('wallet', 'carteira'); tirar('bank', 'banco');
  if (resta > 0 && incluirInvest && !prot) for (const k of Object.keys(u.carteiraInvest || {})) { // com seguro, a bolsa fica protegida
    if (resta <= 0) break;
    try { resgatar(u, k, 'tudo'); tirar('wallet', 'investimentos'); } catch { } // vende o ativo e o dinheiro vai para a dívida (o que sobrar fica na carteira)
  }
  const pago = alvo - resta;
  u.divida.valor = Math.max(0, D - pago);
  const quitou = u.divida.valor <= 0; if (quitou) limparNome(u);
  else { u.divida.cobrancas = (u.divida.cobrancas || 0) + 1; u.divida.ultimaCobranca = Date.now(); }
  return { pago, de, resta: quitou ? 0 : u.divida.valor, quitou };
}
/** marca que a pessoa foi cobrada (conta as cobranças) */
export function registrarCobranca(u) { if (u?.divida?.valor > 0) { u.divida.cobrancas = (u.divida.cobrancas || 0) + 1; u.divida.ultimaCobranca = Date.now(); } return u?.divida?.cobrancas || 0; }
/** texto da cobrança que o devedor recebe */
export function textoCobranca(u, nomeBot = 'ASTA MD') {
  const d = u.divida, c = cfg(); const atraso = d.vence && Date.now() > d.vence;
  return `╭━━━⊱ 📨 *COBRANÇA* ⊱━━━╮\n\n🏦 O banco do ${nomeBot} está cobrando sua dívida!\n\n💳 Você deve: *${fmt(d.valor)}* moedas\n📈 Juros: ${d.jurosDia ?? c.jurosDia}% ao dia (a dívida cresce sozinha)\n${d.negativado ? '🚫 Você está *NEGATIVADO*: comandos bloqueados e ' + c.descontoGanhosPct + '% do que ganhar vai para a dívida' : atraso ? '⚠️ *Prazo vencido!* Pague logo para não ser negativado' : `⏳ Vence: ${new Date(d.vence).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`}\n${(d.cobrancas || 0) > 1 ? `📨 Esta é a ${d.cobrancas}ª cobrança\n` : ''}\n💼 Sua carteira: ${fmt(u.wallet)} · 🏦 banco: ${fmt(u.bank)}\n\n⚖️ Se não pagar, o dono pode *penhorar* seus bens (carteira, banco e investimentos).\n╰━━━━━━━━━━━━━━━━━━━━╯`;
}
/** juros desde a última vez + negativa quem passou do prazo. Devolve true se mudou algo. */
export function aplicarJuros(u, agora = Date.now()) {
  const d = u?.divida; if (!d || !(d.valor > 0)) return false;
  if (d.plano) return typeof global.__astaParcAtualizar === 'function' ? global.__astaParcAtualizar(u, agora) : false; // empréstimo parcelado: juros fixos no plano
  const c = cfg();
  const dias = Math.max(0, (agora - (d.ultimaJuros || agora)) / 864e5);
  let mudou = false;
  if (dias > 0.01) { d.valor = Math.ceil(d.valor * Math.pow(1 + (d.jurosDia ?? c.jurosDia) / 100, dias)); d.ultimaJuros = agora; mudou = true; }
  if (!d.negativado && d.vence && agora > d.vence) { d.negativado = true; d.negativadoEm = agora; d.valor = Math.ceil(d.valor * (1 + c.multaAtrasoPct / 100)); mudou = true; mudarScore(u, -80, 'negativado'); }
  return mudou;
}
export function estaBloqueado(u, comando) {
  if (!u?.divida?.negativado) return false;
  const c = String(comando || '').toLowerCase();
  // a lista salva pelo dono + os jogos do cassino (que entraram depois)
  return cfg().bloqueiosNegativado.includes(c) || PADRAO.bloqueiosNegativado.includes(c);
}

/* ======================= MERCADO ======================= */
export const CATEGORIAS = { moeda: '💱 Moedas', cripto: '🪙 Criptomoedas', indice: '🌎 Bolsas do mundo', acao: '🏢 Ações', commodity: '🛢️ Commodities', rpg: '⚔️ Ativos do RPG' };
export const ATIVOS = {
  // moedas do mundo (cotação real). O Real é fixo em reais: em moedas do bot ele só acompanha a inflação (protege dela)
  BRL: { nome: 'Real', emoji: '🇧🇷', cat: 'moeda', fixo: true, apelidos: ['real', 'reais', 'brl'], sim: 'R$', cor: '#16a34a' },
  USD: { nome: 'Dólar', emoji: '💵', cat: 'moeda', real: 'USD', apelidos: ['dolar', 'usd', 'dólar'], sim: '$', cor: '#22c55e' },
  EUR: { nome: 'Euro', emoji: '💶', cat: 'moeda', real: 'EUR', apelidos: ['euro', 'eur'], sim: '€', cor: '#3b82f6' },
  GBP: { nome: 'Libra', emoji: '💷', cat: 'moeda', real: 'GBP', apelidos: ['libra', 'gbp', 'libraesterlina'], sim: '£', cor: '#6366f1' },
  JPY: { nome: 'Iene', emoji: '💴', cat: 'moeda', real: 'JPY', apelidos: ['iene', 'jpy', 'yen'], sim: '¥', cor: '#ef4444' },
  CNY: { nome: 'Yuan', emoji: '🇨🇳', cat: 'moeda', real: 'CNY', apelidos: ['yuan', 'cny', 'renminbi'], sim: '元', cor: '#dc2626' },
  CAD: { nome: 'Dólar canadense', emoji: '🇨🇦', cat: 'moeda', real: 'CAD', apelidos: ['dolarcanadense', 'cad', 'canadense'], sim: 'C$', cor: '#f43f5e' },
  CHF: { nome: 'Franco suíço', emoji: '🇨🇭', cat: 'moeda', real: 'CHF', apelidos: ['franco', 'chf', 'francosuico'], sim: 'Fr', cor: '#e11d48' },
  ARS: { nome: 'Peso argentino', emoji: '🇦🇷', cat: 'moeda', real: 'ARS', apelidos: ['peso', 'ars', 'pesoargentino'], sim: '$a', cor: '#38bdf8' },
  // criptomoedas (cotação real)
  BTC: { nome: 'Bitcoin', emoji: '₿', cat: 'cripto', real: 'BTC', apelidos: ['bitcoin', 'btc'], sim: '₿', cor: '#f59e0b' },
  ETH: { nome: 'Ethereum', emoji: '💠', cat: 'cripto', real: 'ETH', apelidos: ['ethereum', 'eth', 'ether'], sim: 'Ξ', cor: '#8b5cf6' },
  SOL: { nome: 'Solana', emoji: '🌞', cat: 'cripto', real: 'SOL', apelidos: ['solana', 'sol'], sim: 'S', cor: '#14b8a6' },
  LTC: { nome: 'Litecoin', emoji: '🥈', cat: 'cripto', real: 'LTC', apelidos: ['litecoin', 'ltc'], sim: 'Ł', cor: '#94a3b8' },
  XRP: { nome: 'XRP', emoji: '💧', cat: 'cripto', real: 'XRP', apelidos: ['xrp', 'ripple'], sim: 'X', cor: '#0ea5e9' },
  DOGE: { nome: 'Dogecoin', emoji: '🐕', cat: 'cripto', real: 'DOGE', apelidos: ['dogecoin', 'doge'], sim: 'Ð', cor: '#eab308' },
  AUD: { nome: 'Dólar australiano', emoji: '🇦🇺', cat: 'moeda', real: 'AUD', apelidos: ['dolaraustraliano', 'aud', 'australiano'], sim: 'A$', cor: '#0ea5e9' },
  MXN: { nome: 'Peso mexicano', emoji: '🇲🇽', cat: 'moeda', real: 'MXN', apelidos: ['pesomexicano', 'mxn', 'mexicano'], sim: 'M$', cor: '#16a34a' },
  INR: { nome: 'Rupia indiana', emoji: '🇮🇳', cat: 'moeda', real: 'INR', apelidos: ['rupia', 'inr', 'rupiaindiana'], sim: '₹', cor: '#f97316' },
  KRW: { nome: 'Won coreano', emoji: '🇰🇷', cat: 'moeda', real: 'KRW', apelidos: ['won', 'krw', 'woncoreano'], sim: '₩', cor: '#2563eb' },
  CLP: { nome: 'Peso chileno', emoji: '🇨🇱', cat: 'moeda', real: 'CLP', apelidos: ['pesochileno', 'clp', 'chileno'], sim: 'C$', cor: '#dc2626' },
  ZAR: { nome: 'Rand sul-africano', emoji: '🇿🇦', cat: 'moeda', real: 'ZAR', apelidos: ['rand', 'zar'], sim: 'R', cor: '#059669' },
  TRY: { nome: 'Lira turca', emoji: '🇹🇷', cat: 'moeda', real: 'TRY', apelidos: ['lira', 'try', 'liraturca'], sim: '₺', cor: '#e11d48' },
  BNB: { nome: 'BNB', emoji: '🔶', cat: 'cripto', real: 'BNB', apelidos: ['bnb', 'binance', 'binancecoin'], sim: 'B', cor: '#f0b90b' },
  ADA: { nome: 'Cardano', emoji: '🔷', cat: 'cripto', real: 'ADA', apelidos: ['cardano', 'ada'], sim: '₳', cor: '#2563eb' },
  TRX: { nome: 'TRON', emoji: '🔺', cat: 'cripto', real: 'TRX', apelidos: ['tron', 'trx'], sim: 'T', cor: '#ef4444' },
  DOT: { nome: 'Polkadot', emoji: '⚪', cat: 'cripto', real: 'DOT', apelidos: ['polkadot', 'dot'], sim: '●', cor: '#e6007a' },
  AVAX: { nome: 'Avalanche', emoji: '🏔️', cat: 'cripto', real: 'AVAX', apelidos: ['avalanche', 'avax'], sim: 'A', cor: '#e84142' },
  LINK: { nome: 'Chainlink', emoji: '🔗', cat: 'cripto', real: 'LINK', apelidos: ['chainlink', 'link'], sim: 'L', cor: '#2a5ada' },
  SHIB: { nome: 'Shiba Inu', emoji: '🐶', cat: 'cripto', real: 'SHIB', apelidos: ['shiba', 'shib', 'shibainu'], sim: 'S', cor: '#f97316' },
  TON: { nome: 'Toncoin', emoji: '💎', cat: 'cripto', real: 'TON', apelidos: ['toncoin', 'ton'], sim: 'T', cor: '#0098ea' },
  UNI: { nome: 'Uniswap', emoji: '🦄', cat: 'cripto', real: 'UNI', apelidos: ['uniswap', 'uni'], sim: 'U', cor: '#ff007a' },
  XLM: { nome: 'Stellar', emoji: '✨', cat: 'cripto', real: 'XLM', apelidos: ['stellar', 'xlm'], sim: '*', cor: '#64748b' },
  // bolsas do mundo (índices, simulados em cotas)
  IBOV: { nome: 'Ibovespa', emoji: '🇧🇷', cat: 'indice', vol: 0.014, base: 130, apelidos: ['ibovespa', 'ibov', 'bovespa', 'b3'], sim: 'IB', cor: '#16a34a' },
  SP500: { nome: 'S&P 500', emoji: '🇺🇸', cat: 'indice', vol: 0.011, base: 330, apelidos: ['sp500', 's&p500', 'sp', 'snp'], sim: 'SP', cor: '#2563eb' },
  NASDAQ: { nome: 'Nasdaq', emoji: '💻', cat: 'indice', vol: 0.015, base: 110, apelidos: ['nasdaq', 'ndx'], sim: 'NQ', cor: '#7c3aed' },
  DOW: { nome: 'Dow Jones', emoji: '🏛️', cat: 'indice', vol: 0.01, base: 240, apelidos: ['dowjones', 'dow', 'dji'], sim: 'DJ', cor: '#0f766e' },
  NIKKEI: { nome: 'Nikkei', emoji: '🇯🇵', cat: 'indice', vol: 0.014, base: 210, apelidos: ['nikkei', 'japao'], sim: 'NK', cor: '#dc2626' },
  DAX: { nome: 'DAX', emoji: '🇩🇪', cat: 'indice', vol: 0.012, base: 120, apelidos: ['dax', 'alemanha'], sim: 'DX', cor: '#eab308' },
  // ações (simuladas)
  PETR4: { nome: 'Petrobras', emoji: '🛢️', cat: 'acao', vol: 0.022, base: 38, apelidos: ['petr4', 'petrobras', 'petro4'], sim: 'PE', cor: '#15803d' },
  VALE3: { nome: 'Vale', emoji: '⛏️', cat: 'acao', vol: 0.022, base: 60, apelidos: ['vale3', 'vale'], sim: 'VA', cor: '#0d9488' },
  ITUB4: { nome: 'Itaú', emoji: '🏦', cat: 'acao', vol: 0.016, base: 35, apelidos: ['itub4', 'itau', 'itaú'], sim: 'IT', cor: '#f97316' },
  BBAS3: { nome: 'Banco do Brasil', emoji: '🏦', cat: 'acao', vol: 0.018, base: 28, apelidos: ['bbas3', 'bancodobrasil', 'bb'], sim: 'BB', cor: '#facc15' },
  MGLU3: { nome: 'Magalu', emoji: '🛍️', cat: 'acao', vol: 0.04, base: 10, apelidos: ['mglu3', 'magalu', 'magazineluiza'], sim: 'MG', cor: '#2563eb' },
  AAPL: { nome: 'Apple', emoji: '🍎', cat: 'acao', vol: 0.018, base: 1200, apelidos: ['aapl', 'apple'], sim: 'AP', cor: '#94a3b8' },
  MSFT: { nome: 'Microsoft', emoji: '🪟', cat: 'acao', vol: 0.016, base: 2300, apelidos: ['msft', 'microsoft'], sim: 'MS', cor: '#0ea5e9' },
  NVDA: { nome: 'Nvidia', emoji: '🎮', cat: 'acao', vol: 0.032, base: 950, apelidos: ['nvda', 'nvidia'], sim: 'NV', cor: '#76b900' },
  TSLA: { nome: 'Tesla', emoji: '🚗', cat: 'acao', vol: 0.038, base: 1800, apelidos: ['tsla', 'tesla'], sim: 'TS', cor: '#dc2626' },
  AMZN: { nome: 'Amazon', emoji: '📦', cat: 'acao', vol: 0.02, base: 1100, apelidos: ['amzn', 'amazon'], sim: 'AM', cor: '#f59e0b' },
  GOOGL: { nome: 'Google', emoji: '🔎', cat: 'acao', vol: 0.018, base: 950, apelidos: ['googl', 'google', 'alphabet'], sim: 'GO', cor: '#4285f4' },
  META: { nome: 'Meta', emoji: '📱', cat: 'acao', vol: 0.026, base: 3300, apelidos: ['meta', 'facebook', 'fb'], sim: 'ME', cor: '#0866ff' },
  // commodities (simuladas)
  OURO: { nome: 'Ouro', emoji: '🥇', cat: 'commodity', vol: 0.015, base: 3200, apelidos: ['ouro', 'gold'], sim: 'Au', cor: '#eab308' },
  PRATA: { nome: 'Prata', emoji: '🥈', cat: 'commodity', vol: 0.025, base: 40, apelidos: ['prata', 'silver'], sim: 'Ag', cor: '#cbd5e1' },
  PETRO: { nome: 'Petróleo', emoji: '🛢️', cat: 'commodity', vol: 0.03, base: 420, apelidos: ['petroleo', 'petróleo', 'oleo', 'oil'], sim: 'Pt', cor: '#78716c' },
  PLAT: { nome: 'Platina', emoji: '⚪', cat: 'commodity', vol: 0.02, base: 5500, apelidos: ['platina', 'platinum'], sim: 'Pl', cor: '#a1a1aa' },
  COBRE: { nome: 'Cobre', emoji: '🟠', cat: 'commodity', vol: 0.02, base: 50, apelidos: ['cobre', 'copper'], sim: 'Cu', cor: '#c2410c' },
  GAS: { nome: 'Gás natural', emoji: '🔥', cat: 'commodity', vol: 0.035, base: 18, apelidos: ['gas', 'gás', 'gasnatural'], sim: 'Gs', cor: '#3b82f6' },
  CAFE: { nome: 'Café', emoji: '☕', cat: 'commodity', vol: 0.025, base: 30, apelidos: ['cafe', 'café', 'coffee'], sim: 'Cf', cor: '#78350f' },
  SOJA: { nome: 'Soja', emoji: '🌱', cat: 'commodity', vol: 0.018, base: 120, apelidos: ['soja', 'soy'], sim: 'Sj', cor: '#65a30d' },
  MILHO: { nome: 'Milho', emoji: '🌽', cat: 'commodity', vol: 0.018, base: 70, apelidos: ['milho', 'corn'], sim: 'Mi', cor: '#eab308' },
  LITIO: { nome: 'Lítio', emoji: '🔋', cat: 'commodity', vol: 0.03, base: 75, apelidos: ['litio', 'lítio', 'lithium'], sim: 'Li', cor: '#22d3ee' },
  // do RPG (simulados, mais arriscados)
  ASTA: { nome: 'AstaCoin', emoji: '🪙', cat: 'rpg', vol: 0.09, base: 100, apelidos: ['astacoin', 'asta', 'coin'], sim: 'A', cor: '#a855f7' },
  MEME: { nome: 'MemeCoin', emoji: '🐸', cat: 'rpg', vol: 0.25, base: 2, apelidos: ['memecoin', 'meme', 'sapo'], sim: 'M', cor: '#84cc16' },
  CAPY: { nome: 'CapyCoin', emoji: '🦫', cat: 'rpg', vol: 0.15, base: 8, apelidos: ['capycoin', 'capy', 'capivara'], sim: 'C', cor: '#a16207' },
  NAZU: { nome: 'Nazuna Token', emoji: '🌙', cat: 'rpg', vol: 0.12, base: 15, apelidos: ['nazuna', 'nazu', 'nazunatoken'], sim: 'N', cor: '#6366f1' },
  DRAG: { nome: 'Dragon Token', emoji: '🐉', cat: 'rpg', vol: 0.18, base: 50, apelidos: ['dragon', 'drag', 'dragao', 'dragão'], sim: 'D', cor: '#ef4444' },
  GRIM: { nome: 'Grimório', emoji: '📕', cat: 'rpg', vol: 0.1, base: 120, apelidos: ['grimorio', 'grimório', 'grim'], sim: 'G', cor: '#7f1d1d' }
};
export function acharAtivo(txt) {
  const t = String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [k, a] of Object.entries(ATIVOS)) if (k.toLowerCase() === t || a.apelidos.includes(t)) return k;
  return null;
}
const M = global.__astaMercado || (global.__astaMercado = lerJ(F_MERC, null) || { ativos: {}, indice: 1, indiceHist: [], M0: 0, ultimoAlerta: {}, alertasDia: { dia: '', n: 0 } });
M.ativos = M.ativos || {}; M.indiceHist = M.indiceHist || []; M.ultimoAlerta = M.ultimoAlerta || {}; M.alertasDia = M.alertasDia || { dia: '', n: 0 };
for (const [k, a] of Object.entries(ATIVOS)) if (!M.ativos[k]) M.ativos[k] = { base: a.base || 0, brl: null, fonte: a.real ? 'esperando' : 'simulado', hist: [], dias: [] };
const salvarMercado = () => gravarJ(F_MERC, M);
export const indice = () => Number(M.indice) || 1;
const BRL_INICIAL = { USD: 5.5, EUR: 6, GBP: 7.3, JPY: 0.036, CNY: 0.76, CAD: 3.9, CHF: 6.8, ARS: 0.0045, BTC: 500000, ETH: 18000, SOL: 900, LTC: 500, XRP: 12, DOGE: 1.1, AUD: 3.6, MXN: 0.3, INR: 0.065, KRW: 0.0039, CLP: 0.0058, ZAR: 0.3, TRY: 0.16, BNB: 3500, ADA: 3.5, TRX: 1.4, DOT: 40, AVAX: 190, LINK: 80, SHIB: 0.00012, TON: 30, UNI: 40, XLM: 1.5 };
const VOL_SIM = { cripto: 0.05, moeda: 0.012 }; // como cada tipo anda quando a internet cai // até a 1ª cotação real chegar
/** preço em moedas do bot (já com a inflação) */
export function preco(k) {
  const a = M.ativos[k], c = cfg(); if (!a) return 0;
  const b = ATIVOS[k].fixo ? c.moedasPorReal : ATIVOS[k].real ? (a.brl || BRL_INICIAL[k] || 1) * c.moedasPorReal * Math.exp(a.prop || 0) : a.base; // prop: movimento próprio (IA da Bolsa), em volta da cotação de verdade
  return Math.max(0.0001, b * indice());
}
const num = (v) => +Number(v).toPrecision(8);
function variacao(k, ms) {
  const h = M.ativos[k]?.hist || []; if (h.length < 2) return 0;
  const alvo = Date.now() - ms; let ant = h[0];
  for (const p of h) { if (p[0] <= alvo) ant = p; else break; }
  const atual = preco(k);
  return ant[1] ? (atual / ant[1] - 1) * 100 : 0;
}
/* ---- moeda oficial de cada investimento (em que moeda ele é negociado de verdade) ---- */
export const MOEDAS_OFICIAIS = {
  BRL: { nome: 'Real', pais: 'Brasil', sim: 'R$', cor: '#2f7d4f' }, USD: { nome: 'Dólar americano', pais: 'Estados Unidos', sim: 'US$', cor: '#4f7a46' }, EUR: { nome: 'Euro', pais: 'Zona do Euro', sim: '€', cor: '#3c5fa8' },
  GBP: { nome: 'Libra esterlina', pais: 'Reino Unido', sim: '£', cor: '#6a3f8f' }, JPY: { nome: 'Iene', pais: 'Japão', sim: '¥', cor: '#8a5a2b' }, CNY: { nome: 'Yuan', pais: 'China', sim: '元', cor: '#b23b3b' },
  CAD: { nome: 'Dólar canadense', pais: 'Canadá', sim: 'C$', cor: '#a8323e' }, CHF: { nome: 'Franco suíço', pais: 'Suíça', sim: 'Fr', cor: '#c0562a' }, ARS: { nome: 'Peso argentino', pais: 'Argentina', sim: '$', cor: '#3a86b8' },
  AUD: { nome: 'Dólar australiano', pais: 'Austrália', sim: 'A$', cor: '#2b8a8a' }, MXN: { nome: 'Peso mexicano', pais: 'México', sim: 'Mex$', cor: '#4d8b3a' }, INR: { nome: 'Rupia indiana', pais: 'Índia', sim: '₹', cor: '#c07a24' },
  KRW: { nome: 'Won', pais: 'Coreia do Sul', sim: '₩', cor: '#3d5fa0' }, CLP: { nome: 'Peso chileno', pais: 'Chile', sim: 'CLP$', cor: '#a4405a' }, ZAR: { nome: 'Rand', pais: 'África do Sul', sim: 'R', cor: '#5a8a3a' }, TRY: { nome: 'Lira turca', pais: 'Turquia', sim: '₺', cor: '#b5463a' },
  BOT: { nome: 'Moeda do bot', pais: 'RPG', sim: '🪙', cor: '#7a4fb0' }
};
const MOEDA_DE = { IBOV: 'BRL', PETR4: 'BRL', VALE3: 'BRL', ITUB4: 'BRL', BBAS3: 'BRL', MGLU3: 'BRL', NIKKEI: 'JPY', DAX: 'EUR' };
export function moedaOficial(k) { const a = ATIVOS[k]; if (!a) return 'BOT'; if (a.fixo) return 'BRL'; if (a.cat === 'moeda') return a.real; if (MOEDA_DE[k]) return MOEDA_DE[k]; if (a.cat === 'rpg') return 'BOT'; return 'USD'; }
/** quanto vale 1 unidade do ativo na moeda oficial dele (ex.: Apple em US$, Ibovespa em R$). Para moedas: quanto 1 unidade vale em R$ */
export function precoOficial(k) {
  const cod = moedaOficial(k); const m = MOEDAS_OFICIAIS[cod] || MOEDAS_OFICIAIS.BOT; const emReais = ATIVOS[k]?.real ? (M.ativos[k]?.brl || BRL_INICIAL[k] || 1) : preco(k) / Math.max(0.0001, preco('BRL'));
  if (cod === 'BOT') return { cod, sim: 'moedas', valor: preco(k), m };
  if (ATIVOS[k]?.cat === 'moeda' && !ATIVOS[k].fixo) return { cod: 'BRL', sim: 'R$', valor: emReais, m: MOEDAS_OFICIAIS.BRL, de: cod };
  if (cod === 'BRL') return { cod, sim: 'R$', valor: emReais, m };
  const brlDe = (M.ativos[cod]?.brl || BRL_INICIAL[cod] || 1); return { cod, sim: m.sim, valor: emReais / brlDe, m };
}
export const fmtOficial = (o) => { if (!o) return ''; if (o.cod === 'BOT') return ''; const v = o.valor; const t = v >= 1e6 ? abrev(Math.round(v)) : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: v < 1 ? 4 : 2 }); return `${o.sim} ${t}`; };
export function cotacoes() {
  return Object.keys(ATIVOS).map(k => ({ k, ...ATIVOS[k], oficial: precoOficial(k), preco: preco(k), var1h: variacao(k, 36e5), var24h: variacao(k, 864e5), var7d: variacao(k, 7 * 864e5), fonte: M.ativos[k].fonte, brl: M.ativos[k].brl, atualizado: M.ativos[k].atualizado || null }));
}
export function historico(k, periodo = '24h') {
  const ms = { '1h': 36e5, '24h': 864e5, '7d': 7 * 864e5, '30d': 30 * 864e5, '1a': 365 * 864e5 }[periodo] || 864e5;
  const desde = Date.now() - ms;
  if (ms > 7 * 864e5) return (M.ativos[k]?.dias || []).filter(d => d[0] >= desde).map(d => [d[0], d[4]]);
  return (M.ativos[k]?.hist || []).filter(p => p[0] >= desde);
}
export const inflacaoInfo = () => {
  const h = M.indiceHist; const agora = indice();
  const ant = (ms) => { const alvo = Date.now() - ms; let x = h[0]?.[1] || agora; for (const p of h) { if (p[0] <= alvo) x = p[1]; else break; } return x; };
  return { indice: agora, dia: (agora / ant(864e5) - 1) * 100, mes: (agora / ant(30 * 864e5) - 1) * 100, ano: (agora / ant(365 * 864e5) - 1) * 100, hist: h.slice(-720) };
};

const SEM_REAL = new Set(); // pares que a API não tem: ficam simulados (não pede de novo)
/** chegou a cotação de verdade. Se antes o preço era simulado (bot ligando ou internet voltando), a diferença não é mercado: o gráfico antigo é ajustado em vez de mostrar uma queda falsa */
function cotar(k, v) {
  const s = M.ativos[k], era = s.fonte, antes = preco(k), h = s.hist || []; s.brl = v; s.fonte = 'real'; s.atualizado = Date.now(); if (era === 'real') return; s.brlAnt = v; if (!h.length || !(antes > 0)) return;
  const d = Math.log(preco(k) / antes); if (Math.abs(d) < 0.002) return;
  if (global.__astaIaVida?.() && Math.abs(d) < 0.06) { s.prop = (s.prop || 0) - d; return; } // diferença pequena: o preço continua de onde estava e volta aos poucos
  const f = Math.exp(d); for (const p of h) p[1] = num(p[1] * f); for (const x of s.dias || []) for (let i = 1; i <= 4; i++) x[i] *= f;
}
async function buscarReais() {
  const c = cfg();
  const reais = Object.entries(ATIVOS).filter(([, a]) => a.real && !SEM_REAL.has(a.real));
  if (!c.cotacaoReal) throw new Error('desligado');
  const pares = reais.map(([, a]) => `${a.real}-BRL`).join(',');
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 10000);
  const aplicar = (j) => { for (const [k, a] of reais) { const x = j?.[`${a.real}BRL`]; const v = Number(x?.bid); if (v > 0) cotar(k, v); } };
  try {
    const r = await fetch(`https://economia.awesomeapi.com.br/json/last/${pares}`, { signal: ctl.signal });
    if (r.ok) { aplicar(await r.json()); return; }
    if (r.status !== 404 && r.status !== 400) throw new Error('HTTP ' + r.status);
  } finally { clearTimeout(tm); }
  // algum par não existe na API: pede um por um (os que existirem continuam com a cotação real)
  for (const [, a] of reais) {
    try { const c2 = new AbortController(); const t2 = setTimeout(() => c2.abort(), 8000); const r = await fetch(`https://economia.awesomeapi.com.br/json/last/${a.real}-BRL`, { signal: c2.signal }); clearTimeout(t2); if (r.status === 404 || r.status === 400) SEM_REAL.add(a.real); if (r.ok) aplicar(await r.json()); } catch { }
  }
}
const VOL_PROP = { cripto: 0.025, moeda: 0.011 }; // quanto cada tipo mexe por conta própria, por dia
function proximaFase(s, k, vol, dist) { const t = Date.now(), f = global.__astaIaFase?.(k, vol, dist); s.tend = f ? f.tend : gauss() * Math.min(vol * 2, 0.15); s.faseEm = t; s.tendAte = t + (f ? f.horas : 2 + Math.random() * 10) * 36e5; }
function passoSimulado(minutos = 1) {
  const dt = minutos / 1440, vida = !!global.__astaIaVida?.();
  for (const [k, a] of Object.entries(ATIVOS)) {
    const s = M.ativos[k];
    if (a.fixo) { s.fonte = 'real'; s.brl = 1; s.atualizado = Date.now(); continue; }
    if (a.real) {
      const velho = s.fonte !== 'real' || Date.now() - (s.atualizado || 0) > 30 * 60e3; if (velho && !s.brl) s.brl = BRL_INICIAL[k] || 1; if (velho) s.fonte = 'simulado';
      if (vida) { // segue a cotação de verdade, com um movimento só dele em volta (volta para ela aos poucos)
        const vol = VOL_PROP[a.cat] || 0.011; s.prop = Number(s.prop) || 0; if (!Number.isFinite(s.tend) || Date.now() > (s.tendAte || 0)) proximaFase(s, k, vol, s.prop / (vol * 3));
        s.prop = Math.max(-0.25, Math.min(0.25, s.prop - 0.08 * s.prop * dt + s.tend * dt + vol * Math.sqrt(dt) * gauss()));
      } else {
        if (s.prop) { s.prop *= Math.pow(0.97, minutos); if (Math.abs(s.prop) < 1e-5) delete s.prop; }
        if (velho) s.brl *= Math.exp((VOL_SIM[a.cat] || 0.012) * Math.sqrt(dt) * gauss()); // sem internet: anda um pouquinho perto do último valor real
      }
      continue;
    }
    // simulados: movimento próprio, com fases que mudam de tempos em tempos (2 a 12 h) e volta lenta ao preço normal (não explode nem zera)
    const vol = a.vol < 0.05 ? a.vol * 2.5 : a.vol, alvo = a.base, dist = Math.log(s.base / alvo);
    if (!Number.isFinite(s.tend) || Date.now() > (s.tendAte || 0)) proximaFase(s, k, vol, dist / (vol * 6));
    if (Math.random() < 0.002 * minutos) s.pend = (s.pend || 0) + gauss() * vol * 0.6; // notícia só dele
    const pend = (s.pend || 0) * (1 - Math.pow(0.82, minutos)); if (s.pend) { s.pend -= pend; if (Math.abs(s.pend) < 1e-5) delete s.pend; } // notícias e eventos entram no preço em uns 15 minutos, sem degrau no gráfico
    s.base = Math.min(alvo * 20, Math.max(alvo * 0.05, s.base * Math.exp(-0.05 * dist * dt + s.tend * dt + vol * Math.sqrt(dt) * gauss() + pend)));
    s.atualizado = Date.now();
  }
}
/** choque de preço (eventos econômicos): só nos ativos simulados (os reais seguem a cotação de verdade) */
export function choque(k, pct) { const a = ATIVOS[k], s = M.ativos?.[k]; if (!a || !s || a.real || a.fixo) return false; s.pend = (s.pend || 0) + (pct >= 0 ? Math.log(1 + pct / 100) : -Math.log(1 - pct / 100)); return true; } // +10% e depois -10% voltam ao mesmo preço (antes sobrava queda)
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
/* ---- histórico coerente: mudar "moedas por real" não pode parecer que a bolsa subiu/caiu ---- */
// Quando o dono muda a conversão, todos os ativos reais pulam juntos (ex.: +19%). Isso não é mercado.
// Reescala o histórico antigo para a conversão nova, assim a variação 24h/7d e os gráficos mostram só o mercado.
function reescalar(fator, ate = Infinity) {
  for (const k of Object.keys(ATIVOS)) {
    if (!(ATIVOS[k].real || ATIVOS[k].fixo)) continue; const s = M.ativos[k]; if (!s) continue;
    for (const p of s.hist || []) if (p[0] < ate) p[1] = num(p[1] * fator);
    for (const d of s.dias || []) if (d[0] < ate) for (let i = 1; i <= 4; i++) d[i] *= fator;
  }
}
function conferirConversao() {
  const mpr = cfg().moedasPorReal;
  if (M.mpr && M.mpr !== mpr) reescalar(mpr / M.mpr);
  M.mpr = mpr;
}
/** conserta (1 vez) saltos antigos: vários ativos reais pulando juntos na mesma proporção, no mesmo minuto */
function consertarSaltos() {
  if (M.saltosOk >= 1) return 0;
  const reais = Object.keys(ATIVOS).filter(k => ATIVOS[k].real && M.ativos[k]?.hist?.length > 2);
  const saltos = [];
  for (const k of reais) { const h = M.ativos[k].hist; for (let i = 1; i < h.length; i++) { const r = h[i][1] / h[i - 1][1]; if (r > 1.04 || r < 0.96) saltos.push({ k, t: h[i][0], r }); } }
  let n = 0;
  saltos.sort((a, b) => b.t - a.t); // do mais novo para o mais antigo
  const vistos = new Set();
  for (const s0 of saltos) {
    if (vistos.has(s0)) continue;
    const juntos = saltos.filter(x => Math.abs(x.t - s0.t) < 3 * 60e3 && Math.abs(x.r / s0.r - 1) < 0.02);
    juntos.forEach(x => vistos.add(x));
    if (new Set(juntos.map(x => x.k)).size < Math.min(4, reais.length)) continue;
    const r = juntos.reduce((a, x) => a + x.r, 0) / juntos.length;
    reescalar(r, Math.min(...juntos.map(x => x.t))); n++;
  }
  M.saltosOk = 1; M.mpr = M.mpr || cfg().moedasPorReal;
  return n;
}
/* ---- v10.88.2: a inflação não entra nos gráficos ----
   O preço em moedas = valor do ativo × índice da inflação. Quando o índice muda (dono, IA do ASTABANK ou automático),
   todos os ativos pulavam juntos e os gráficos ficavam iguais. Agora o histórico é reescalado para o índice atual:
   gráficos e variações mostram só o movimento do próprio ativo. */
function reescalarTodos(fator, ate = Infinity) {
  if (!(fator > 0) || Math.abs(fator - 1) < 1e-9) return;
  for (const k of Object.keys(ATIVOS)) { const s = M.ativos[k]; if (!s) continue;
    for (const p of s.hist || []) if (p[0] < ate) p[1] = num(p[1] * fator);
    for (const d of s.dias || []) if (d[0] < ate) for (let i = 1; i <= 4; i++) d[i] *= fator; }
}
export function idxEm(t) { const h = M.indiceHist || []; let x = h[0]?.[1] || indice(); for (const p of h) { if (p[0] <= t) x = p[1]; else break; } return x || 1; }
function conferirInflacao() {
  if (!M.inflOk) { /* conserto único: tira do histórico antigo a inflação de cada momento */
    const agora = indice();
    for (const k of Object.keys(ATIVOS)) { const s = M.ativos[k]; if (!s) continue;
      for (const p of s.hist || []) p[1] = num(p[1] * agora / idxEm(p[0]));
      for (const d of s.dias || []) { const f = agora / idxEm(d[0]); for (let i = 1; i <= 4; i++) d[i] *= f; } }
    M.inflOk = 1; M.idxRef = agora; return true;
  }
  if (!M.inflOk2) { /* v10.88.4: tira os pontos de antes do 1º registro da inflação (não dá para saber o índice deles: deixavam tudo -0,5%) e refaz a vela de hoje */
    const t0 = M.indiceHist?.[0]?.[0] || 0;
    for (const k of Object.keys(ATIVOS)) { const s = M.ativos[k]; if (!s) continue; const h = (s.hist || []).filter(p => p[0] >= t0); if (h.length >= 2) s.hist = h;
      const d = s.dias?.[s.dias.length - 1]; if (d) { const dd = hojeISO(d[0]); const pts = (s.hist || []).filter(p => hojeISO(p[0]) === dd).map(p => p[1]); if (pts.length) { d[1] = pts[0]; d[2] = Math.max(...pts); d[3] = Math.min(...pts); d[4] = pts[pts.length - 1]; } } }
    M.inflOk2 = 1; M.idxRef = indice(); return true;
  }
  const atual = indice(); if (M.idxRef && Math.abs(atual / M.idxRef - 1) > 1e-9) { reescalarTodos(atual / M.idxRef); M.idxRef = atual; return true; }
  if (!M.idxRef) M.idxRef = atual; return false;
}
export function consertarHistorico() { let n = 0; try { n = consertarSaltos(); conferirConversao(); if (conferirInflacao()) n++; if (n) salvarMercado(); } catch (e) { console.error('[BOLSA] histórico:', e.message); } return n; }
function amostrar() {
  const t = Date.now(), dia = hojeISO(t);
  consertarHistorico();
  for (const k of Object.keys(ATIVOS)) {
    const s = M.ativos[k], p = preco(k);
    s.hist.push([t, num(p)]);
    const lim = t - 7 * 864e5; while (s.hist.length && s.hist[0][0] < lim) s.hist.shift();
    // vela do dia [t, abre, max, min, fecha]
    const ult = s.dias[s.dias.length - 1];
    if (!ult || hojeISO(ult[0]) !== dia) s.dias.push([t, p, p, p, p]); else { ult[2] = Math.max(ult[2], p); ult[3] = Math.min(ult[3], p); ult[4] = p; }
    if (s.dias.length > 400) s.dias.shift();
  }
}

/* ======================= INFLAÇÃO ======================= */
/** o dono mexe na inflação na hora: pct > 0 baixa (ex.: 10 = preços 10% mais baratos), pct < 0 sobe; zerar = volta ao índice 1.
 *  Também recalibra a base (M0) para a inflação automática não voltar sozinha ao valor antigo. */
export async function ajustarInflacao({ pct = 0, zerar = false } = {}) {
  const c = cfg(); const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy();
  const total = Object.values(econ.users || {}).reduce((a, u) => a + Math.max(0, Number(u.wallet) || 0) + Math.max(0, Number(u.bank) || 0), 0);
  const antes = indice(); let novo = zerar ? 1 : antes * (1 - Number(pct) / 100);
  if (!(novo > 0)) throw new Error('Valor inválido.'); novo = Math.min(50, Math.max(0.5, novo));
  M.indice = novo; try { conferirInflacao(); } catch { } if (c.inflacaoForca > 0) M.M0 = Math.max(1, total) / Math.pow(novo, 1 / c.inflacaoForca);
  M.indiceHist.push([Date.now(), +novo.toFixed(5)]); M.ajustes = [...(M.ajustes || []), [Date.now(), antes, novo]].slice(-50);
  aplicarIndice(econ, DBm); salvarMercado();
  return { antes, depois: novo, variacao: (novo / antes - 1) * 100 };
}
function aplicarIndice(econ, DBm) {
  let mudou = false;
  for (const it of Object.values(econ.shop || {})) { if (!it || typeof it.price !== 'number') continue; if (!it.basePrice) it.basePrice = it.price; const np = Math.max(1, Math.round(it.basePrice * indice())); if (np !== it.price) { it.price = np; mudou = true; } }
  for (const j of Object.values(econ.jobCatalog || {})) { if (!j) continue; for (const [campo, baseCampo] of [['min', 'baseMin'], ['max', 'baseMax']]) { if (typeof j[campo] !== 'number') continue; if (!j[baseCampo]) j[baseCampo] = j[campo]; const nv = Math.max(1, Math.round(j[baseCampo] * indice())); if (nv !== j[campo]) { j[campo] = nv; mudou = true; } } }
  if (mudou) comContexto({ cmd: 'inflacao', porNome: 'Dono' }, () => DBm.saveEconomy(econ));
}
async function inflacaoHora() {
  const c = cfg();
  const DBm = await import('../../utils/database.js');
  const econ = DBm.loadEconomy();
  const us = Object.values(econ.users || {});
  const total = us.reduce((a, u) => a + Math.max(0, Number(u.wallet) || 0) + Math.max(0, Number(u.bank) || 0), 0);
  if (!M.M0) M.M0 = Math.max(total, us.length * 2000, 10000);
  if (c.inflacao) {
    const alvo = Math.min(50, Math.max(0.5, Math.pow(Math.max(1, total) / M.M0, c.inflacaoForca)));
    const passo = c.inflacaoMaxHora / 100;
    const atual = indice();
    M.indice = alvo > atual ? Math.min(alvo, atual * (1 + passo)) : Math.max(alvo, atual * (1 - passo));
  }
  M.indiceHist.push([Date.now(), +indice().toFixed(5)]); try { conferirInflacao(); } catch { }
  if (M.indiceHist.length > 9000) M.indiceHist.splice(0, M.indiceHist.length - 9000);
  // preços da loja e salários acompanham a inflação
  let mudou = false;
  for (const it of Object.values(econ.shop || {})) {
    if (!it || typeof it.price !== 'number') continue;
    if (!it.basePrice) it.basePrice = it.price;
    const np = Math.max(1, Math.round(it.basePrice * indice())); if (np !== it.price) { it.price = np; mudou = true; }
  }
  for (const j of Object.values(econ.jobCatalog || {})) {
    if (!j) continue;
    for (const [campo, baseCampo] of [['min', 'baseMin'], ['max', 'baseMax']]) {
      if (typeof j[campo] !== 'number') continue;
      if (!j[baseCampo]) j[baseCampo] = j[campo];
      const nv = Math.max(1, Math.round(j[baseCampo] * indice())); if (nv !== j[campo]) { j[campo] = nv; mudou = true; }
    }
  }
  if (mudou) comContexto({ cmd: 'inflacao', porNome: 'Mercado' }, () => DBm.saveEconomy(econ));
  salvarMercado();
}

/* ======================= SÉRIE (dinheiro no bot ao longo do tempo) ======================= */
export async function amostraSerie() {
  const DBm = await import('../../utils/database.js');
  const econ = DBm.loadEconomy();
  const us = Object.values(econ.users || {});
  let carteiras = 0, bancos = 0, dividas = 0, investido = 0, negativados = 0, devedores = 0;
  for (const u of us) {
    carteiras += Math.max(0, Number(u.wallet) || 0); bancos += Math.max(0, Number(u.bank) || 0);
    const d = Number(u.divida?.valor) || 0; if (d > 0) { dividas += d; devedores++; if (u.divida.negativado) negativados++; }
    investido += valorInvestido(u);
  }
  const h = resumoHoje();
  const p = { t: Date.now(), carteiras, bancos, total: carteiras + bancos, dividas, investido, jogadores: us.length, devedores, negativados, indice: indice(), entradas: h.entradas, saidas: h.saidas, tesouro: Math.round(Number(econ.treasury) || 0) };
  const serie = lerJ(F_SERIE, []); serie.push(p);
  const lim = Date.now() - 60 * 864e5; while (serie.length && serie[0].t < lim) serie.shift();
  gravarJ(F_SERIE, serie);
  return p;
}
export const serie = () => lerJ(F_SERIE, []);

/* ======================= INVESTIMENTOS ======================= */
export function valorInvestido(u) {
  let v = 0; for (const [k, x] of Object.entries(u?.carteiraInvest || {})) if (ATIVOS[k] && x?.qtd > 0) v += x.qtd * preco(k);
  return Math.floor(v);
}
export function investir(u, k, valor) {
  if (!cfg().mercado) throw new Error('O mercado está fechado pelo dono do bot.');
  if (!ATIVOS[k]) throw new Error('Ativo inválido.');
  if ((Number(u.wallet) || 0) < valor) throw new Error(`Saldo insuficiente na carteira (você tem ${fmt(u.wallet)}).`);
  const p = preco(k), taxa = Math.ceil(valor * cfg().taxaInvestPct / 100), qtd = (valor - taxa) / p;
  if (!(qtd > 0)) throw new Error('Valor muito baixo.');
  u.wallet -= valor;
  u.carteiraInvest = u.carteiraInvest || {};
  const x = u.carteiraInvest[k] || { qtd: 0, custo: 0 };
  x.qtd += qtd; x.custo += valor; x.ultima = Date.now();
  u.carteiraInvest[k] = x;
  return { qtd, preco: p, taxa };
}
export function resgatar(u, k, qtdPedida) {
  const x = u.carteiraInvest?.[k];
  if (!x || !(x.qtd > 0)) throw new Error(`Você não tem ${ATIVOS[k]?.nome || k}.`);
  const qtd = Math.min(x.qtd, qtdPedida === 'tudo' ? x.qtd : Number(qtdPedida) || 0);
  if (!(qtd > 0)) throw new Error('Quantidade inválida.');
  const p = preco(k), bruto = qtd * p, taxa = Math.ceil(bruto * cfg().taxaInvestPct / 100), liquido = Math.floor(bruto - taxa);
  const custo = x.custo * (qtd / x.qtd);
  x.qtd -= qtd; x.custo -= custo;
  if (x.qtd < 1e-9) delete u.carteiraInvest[k];
  u.wallet = (Number(u.wallet) || 0) + liquido;
  return { qtd, preco: p, liquido, taxa, lucro: liquido - custo };
}
export function carteiraInvest(u) {
  return Object.entries(u?.carteiraInvest || {}).filter(([k, x]) => ATIVOS[k] && x.qtd > 0).map(([k, x]) => {
    const atual = x.qtd * preco(k);
    return { k, ...ATIVOS[k], qtd: x.qtd, custo: x.custo, atual, lucro: atual - x.custo, pct: x.custo ? (atual / x.custo - 1) * 100 : 0 };
  });
}

/* ======================= AVISOS (sobe / cai) ======================= */
export async function avisar() {
  const c = cfg(); if (!c.alertas || !c.mercado) return;
  const h = horaBR(); if (h < c.alertaHoraIni || h >= c.alertaHoraFim) return;
  const dia = hojeISO(); if (M.alertasDia.dia !== dia) M.alertasDia = { dia, n: 0 };
  if (M.alertasDia.n >= c.alertaMaxDia) return;
  const sock = global.__nazunaSock; if (!sock?.user) return;
  for (const q of cotacoes()) {
    const lim = q.k === 'BTC' || q.k === 'ASTA' ? c.alertaPct * 1.7 : c.alertaPct;
    if (Math.abs(q.var1h) < lim) continue;
    if (Date.now() - (M.ultimoAlerta[q.k] || 0) < c.alertaHoras * 36e5) continue;
    M.ultimoAlerta[q.k] = Date.now(); M.alertasDia.n++; salvarMercado();
    const sobe = q.var1h > 0;
    const txt = `${sobe ? '📈' : '📉'} *${q.nome.toUpperCase()} ${sobe ? 'SUBINDO' : 'CAINDO'}!*\n\n${q.emoji} ${sobe ? '+' : ''}${q.var1h.toFixed(1).replace('.', ',')}% na última hora\n💰 Agora: *${fmtPreco(q.preco)}* moedas\n📊 24h: ${q.var24h >= 0 ? '+' : ''}${q.var24h.toFixed(1).replace('.', ',')}%\n\n${sobe ? '💡 Quem investiu está lucrando!' : '💡 Pode ser hora de comprar barato…'}\n📈 .bolsa · .investir ${q.apelidos[0]} <valor> · .grafico ${q.apelidos[0]}`;
    try { EV.emit('alerta', { k: q.k, var1h: q.var1h, preco: q.preco, t: Date.now() }); } catch { }
    for (const gid of gruposRPG().slice(0, 25)) {
      try { await sock.sendMessage(gid, { text: txt }); } catch { }
      await new Promise(r => setTimeout(r, 3000));
    }
    break; // um aviso por vez
  }
}
/** um grupo só recebe avisos automáticos do mercado se um admin ligou: .avisosmercado on, ou ligou o RPG na mão (.modorpg on) */
export const grupoRecebeAvisos = (g) => !!g && g.avisosMercado !== false && (g.avisosMercado === true || (g.modorpgManual === true && g.modorpg === true));
function gruposRPG() {
  const dir = path.join(DB, 'grupos'), out = [];
  try { for (const f of fs.readdirSync(dir)) { if (!f.endsWith('@g.us.json')) continue; const g = lerJ(path.join(dir, f), {}); if (grupoRecebeAvisos(g)) out.push(f.replace(/\.json$/, '')); } } catch { }
  return out;
}
export const fmtPreco = (p) => p >= 100 ? fmt(p) : Number(p).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: p < 1 ? 4 : 2 });

/* ======================= RELÓGIOS ======================= */
async function jurosTodos() {
  const DBm = await import('../../utils/database.js');
  const econ = DBm.loadEconomy();
  let mudou = false; const agora = Date.now();
  for (const u of Object.values(econ.users || {})) if (aplicarJuros(u, agora)) mudou = true;
  if (mudou) comContexto({ cmd: 'juros', porNome: 'ASTABANK' }, () => DBm.saveEconomy(econ));
}
export function iniciar() {
  if (global.__astaEcoProIniciado) return; global.__astaEcoProIniciado = true;
  import('./iaBolsa.js').catch(e => console.error('[IA BOLSA]', e.message));
  const nS = consertarHistorico(); if (nS) console.log(`📈 Bolsa: consertei ${nS} salto(s) no histórico causados por mudança de conversão`);
  let min = 0;
  const tique = async () => {
    min++;
    try {
      passoSimulado(1); try { (await import('./iaBolsa.js')).rodada(); } catch (e) { console.error('[IA BOLSA]', e.message); }
      if (cfg().cotacaoReal && (min === 1 || min % 3 === 0)) await buscarReais().catch(() => { });
      if (min === 1 || min % 5 === 0) { amostrar(); salvarMercado(); }
      if (min % 5 === 0) await avisar().catch(() => { });
      if (min === 2 || min % 30 === 0) await jurosTodos().catch(e => console.error('[ECONOMIA] juros:', e.message));
      if (min === 3 || min % 60 === 0) await inflacaoHora().catch(e => console.error('[ECONOMIA] inflação:', e.message));
      if (min === 4 || min % 15 === 0) await amostraSerie().catch(() => { });
      if (min % 1440 === 5) limparAntigos();
    } catch (e) { console.error('[ECONOMIA]', e.message); }
  };
  const t = setInterval(tique, 60e3); t.unref?.();
  setTimeout(tique, 5000).unref?.();
}

/* ======================= GRÁFICO (imagem) ======================= */
const escX = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* ======================= VISUAL "PREGÃO DO REINO" (imagens da bolsa) =======================
 * Fundo azul-abissal, dourado de moeda, verde/vermelho fortes para alta/queda, violeta de grimório.
 * Números e títulos em fonte condensada estilo letreiro (Bahnschrift — vem no Windows 10/11). */
const T = { bg: '#0e0e10', bg2: '#131315', pn: '#161618', ln: '#26262a', tx: '#f2f2f3', tx2: '#a9a9b2', tx3: '#73737c', ouro: '#f2f2f3', ouro2: '#b19cff', up: '#34d399', dn: '#f87171', vi: '#7c5cff' }; // mesmas cores do painel do dono
const FD = `font-family="'Segoe UI', Inter, Roboto, 'DejaVu Sans', sans-serif"`;
const FT = `font-family="'Segoe UI', Inter, Roboto, 'DejaVu Sans', sans-serif"`;
const FONTE = FT;
const corV = (v) => v > 0.005 ? T.up : v < -0.005 ? T.dn : T.tx3;
const pctTxt = (v) => `${v >= 0 ? '+' : ''}${(v || 0).toFixed(2).replace('.', ',')}%`;
const setaV = (v) => v > 0.005 ? '▲' : v < -0.005 ? '▼' : '•';
const escurecer = (hex, f = 0.32) => { const n = parseInt(String(hex).slice(1), 16); const g = (v) => Math.round(v * f).toString(16).padStart(2, '0'); return '#' + g(n >> 16 & 255) + g(n >> 8 & 255) + g(n & 255); };
const mistura = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0'); return '#' + c(16) + c(8) + c(0); };
const SELO = Object.fromEntries(Object.entries(ATIVOS).map(([k, a]) => [k, [a.sim || k[0], a.cor || '#888888']]));
function selo(k, cx, cy, r) { const [t, c1] = SELO[k] || ['?', '#888888']; return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${escurecer(c1, .28)}"/><circle cx="${cx}" cy="${cy}" r="${r - 3}" fill="none" stroke="${c1}" stroke-width="2.5"/><text x="${cx}" y="${cy + r * 0.34}" fill="${c1}" font-size="${t.length > 1 ? r * 0.78 : r * 0.98}" font-weight="700" text-anchor="middle" ${FD}>${escX(t)}</text>`; }
let UID = 0;
/** linha + área: pts [[t,v]] dentro do retângulo */
function area(pts, x, y, w, h, cor, { grade = false, rotulos = false, fmtV = abrev, grossa = 3 } = {}) {
  if (!pts || pts.length < 2) return `<line x1="${x}" x2="${x + w}" y1="${y + h / 2}" y2="${y + h / 2}" stroke="${cor}" stroke-width="2" stroke-dasharray="6 6" opacity=".45"/>`;
  const vs = pts.map(p => p[1]); let mn = Math.min(...vs), mx = Math.max(...vs); const pad = (mx - mn) * .1 || mx * .01 || 1; mn -= pad; mx += pad;
  const t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1;
  const X = (t) => x + (t - t0) / ((t1 - t0) || 1) * w, Y = (v) => y + h - (v - mn) / ((mx - mn) || 1) * h;
  const id = 'a' + (UID++);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  let g = '';
  if (grade) for (let i = 0; i <= 3; i++) { const yy = y + h * i / 3; g += `<line x1="${x}" x2="${x + w}" y1="${yy}" y2="${yy}" stroke="${T.ln}" stroke-width="1" stroke-dasharray="2 6"/>`; if (rotulos) g += `<text x="${x + w + 12}" y="${yy + 7}" fill="${T.tx3}" font-size="19" ${FD}>${escX(fmtV(mx - (mx - mn) * i / 3))}</text>`; }
  const ult = pts[pts.length - 1];
  return `${g}<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".42"/><stop offset=".7" stop-color="${cor}" stop-opacity=".06"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient></defs>
  <path d="${d}L${X(t1).toFixed(1)},${y + h}L${X(t0).toFixed(1)},${y + h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${grossa}" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${X(ult[0])}" cy="${Y(ult[1])}" r="${grossa * 3}" fill="${cor}" opacity=".25"/><circle cx="${X(ult[0])}" cy="${Y(ult[1])}" r="${grossa + 2}" fill="${cor}" stroke="${T.bg}" stroke-width="3"/>`;
}
const fino = (h, n = 60) => { const p = Math.max(1, Math.ceil(h.length / n)); return h.filter((_, i) => i % p === 0 || i === h.length - 1); };
/** fundo com brilho violeta, brilho dourado, hachura diagonal e moedas apagadas */
function fundo(W, H) {
  return `<defs><radialGradient id="gv" cx="1" cy="0" r=".7"><stop offset="0" stop-color="${T.vi}" stop-opacity=".16"/><stop offset="1" stop-color="${T.vi}" stop-opacity="0"/></radialGradient>
  <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#b19cff"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="${T.bg}"/><rect width="${W}" height="${H}" fill="url(#gv)"/>`;
}
function cabecalho(W, titulo, sub, direita = '') {
  return `<g><rect x="44" y="58" width="72" height="72" rx="20" fill="url(#gb)"/><text x="80" y="108" fill="#fff" font-size="38" font-weight="700" text-anchor="middle" ${FT}>A</text>
  <text x="136" y="94" fill="${T.tx}" font-size="44" font-weight="700" letter-spacing="-1" ${FT}>${escX(titulo)}</text>
  <text x="138" y="128" fill="${T.tx3}" font-size="22" ${FT}>${escX(sub)}</text>${direita}</g>`;
}
const rodape = (W, H) => `<text x="${W / 2}" y="${H - 30}" fill="${T.tx3}" font-size="19" text-anchor="middle" ${FT}>★彡 ASTA MD 彡★  ·  valores em moedas do bot</text>`;
const agoraBR = () => new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '');
const png = async (svg) => (await import('sharp')).default(Buffer.from(svg)).png().toBuffer();

/* ---------- .grafico ---------- */
export async function graficoPng(k, periodo = '24h') {
  const a = ATIVOS[k]; if (!a) throw new Error('Ativo inválido.');
  let pts = historico(k, periodo); if (pts.length < 2) pts = [[Date.now() - 36e5, preco(k)], [Date.now(), preco(k)]];
  const W = 1080, H = 780, ys = pts.map(p => p[1]), varp = (ys[ys.length - 1] / ys[0] - 1) * 100, cor = corV(varp);
  const mx = Math.max(...ys), mn = Math.min(...ys);
  const fmtT = (t) => periodo === '24h' || periodo === '1h' ? new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }) : new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  const x0 = 56, w = W - 56 - 130, y0 = 290, h = 300;
  const eixo = [0, 1, 2, 3].map(i => { const t = pts[0][0] + (pts[pts.length - 1][0] - pts[0][0]) * i / 3; return `<text x="${x0 + w * i / 3}" y="${y0 + h + 40}" fill="${T.tx3}" font-size="19" text-anchor="${i === 0 ? 'start' : i === 3 ? 'end' : 'middle'}" ${FD}>${escX(fmtT(t))}</text>`; }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${fundo(W, H)}
  ${selo(k, 92, 100, 42)}
  <text x="152" y="100" fill="${T.tx}" font-size="50" font-weight="700" ${FD}>${escX(a.nome)}</text>
  <text x="154" y="134" fill="${T.tx2}" font-size="22" ${FT}>${escX(M.ativos[k].fonte === 'real' ? 'cotação real' : 'simulado')} · ${escX(periodo)} · ${escX(agoraBR())}</text>
  <text x="56" y="232" fill="${T.tx}" font-size="86" font-weight="700" ${FD}>${escX(fmtPreco(ys[ys.length - 1]))}</text>
  <rect x="${W - 56 - 250}" y="178" width="250" height="64" rx="32" fill="${cor}" fill-opacity=".14" stroke="${cor}" stroke-opacity=".45"/><text x="${W - 56 - 125}" y="222" fill="${cor}" font-size="36" font-weight="700" text-anchor="middle" ${FD}>${setaV(varp)} ${escX(pctTxt(varp))}</text>
  ${area(pts, x0, y0, w, h, cor, { grade: true, rotulos: true, fmtV: fmtPreco, grossa: 3.5 })}${eixo}
  <text x="56" y="${H - 84}" fill="${T.tx2}" font-size="22" ${FT}>Máxima <tspan fill="${T.tx}" font-weight="700">${escX(fmtPreco(mx))}</tspan>    Mínima <tspan fill="${T.tx}" font-weight="700">${escX(fmtPreco(mn))}</tspan></text>
  ${rodape(W, H)}</svg>`;
  return png(svg);
}

/* ---------- .bolsa: imagem (visual novo em cartoesEco.js) ---------- */
export async function cartaoBolsaPng(nomeBot = 'ASTA', cat = null) { return (await import('./cartoesEco.js')).cartaoBolsa(nomeBot, cat); }

/** "moedas", "cripto", "rpg"... → categoria */
export function acharCategoria(t) {
  const x = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/^moeda|^cambio|^dinheiro/.test(x)) return 'moeda';
  if (/^cript|^crypto/.test(x)) return 'cripto';
  if (/^commod|^metal|^materia/.test(x)) return 'commodity';
  if (/^rpg|^jogo/.test(x)) return 'rpg';
  if (/^indic|^bolsas|^mundo|^indices/.test(x)) return 'indice';
  if (/^aca|^aço|^acoes|^stock/.test(x)) return 'acao';
  return null;
}
/** pf (opcional) = portfolio completo (bolsa, poupança, CDB, cotas, bancos) + pf.serie [[t, investido, patrimônio]] */
export async function cartaoInvestPng(u, nome = 'Investidor', pf = null) { return (await import('./cartoesEco.js')).cartaoInvest(u, nome, pf); }
/** visual compartilhado (carnê do empréstimo etc.) */
export const VIS = { T, FD, FT, fundo, cabecalho, rodape, png, escX, agoraBR, corV, area };
