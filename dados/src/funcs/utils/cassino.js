/**
 * ★彡 ASTA MD 彡★ — CASSINO
 * Jogos com regras claras e matemática honesta: em média cada jogo devolve (100% − vantagem da casa)
 * do que foi apostado (padrão 97%). Nada de "cartas viciadas".
 *
 * Instantâneos: cara ou coroa, apostar (dobro ou nada), dado, roleta, double, crash, plinko,
 *               tigrinho (caça-níquel 3x3), raspadinha, caixa misteriosa, jogo do bicho, corrida.
 * Interativos:  mines (vai abrindo casas e saca quando quiser) e blackjack (pedir / parar / dobrar).
 * Coletivos:    loteria (sorteio todo dia) e bets (jogos da Liga ASTA, simulados, com odds).
 * Jackpot:      uma parte de toda aposta vai para o pote; sai no tigrinho com 7️⃣7️⃣7️⃣ na linha do meio.
 *
 * O dinheiro entra/sai pela carteira e aparece no registro da economia (painel) automaticamente.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fmt as fmtEco } from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CFG = path.join(DIR, 'cassino-config.json'), F_EST = path.join(DIR, 'cassino.json');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const hojeISO = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaBR = (t = Date.now()) => Number(new Date(t).toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
const fmt = (n) => fmtEco(n);
const fx = (m) => Number(m).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + 'x';
const sorteia = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; } catch { return Math.random(); } };

/* ======================= configuração ======================= */
export const JOGOS = {
  caraoucoroa: { nome: 'Cara ou coroa', emoji: '🪙' }, apostar: { nome: 'Dobro ou nada', emoji: '🎲' }, dado: { nome: 'Dado 1-100', emoji: '🎯' },
  roleta: { nome: 'Roleta', emoji: '🎡' }, double: { nome: 'Double', emoji: '🔴' }, crash: { nome: 'Crash', emoji: '🚀' },
  plinko: { nome: 'Plinko', emoji: '🔻' }, tigrinho: { nome: 'Tigrinho', emoji: '🐯' }, raspadinha: { nome: 'Raspadinha', emoji: '🎟️' },
  caixa: { nome: 'Caixa misteriosa', emoji: '🎁' }, bicho: { nome: 'Jogo do bicho', emoji: '🦁' }, corrida: { nome: 'Corrida de cavalos', emoji: '🏇' },
  mines: { nome: 'Mines', emoji: '💣' }, x1: { nome: 'X1 (contra jogador)', emoji: '⚔️' }, blackjack: { nome: 'Blackjack', emoji: '🃏' }, loteria: { nome: 'Loteria', emoji: '🎰' }, bets: { nome: 'Bets (Liga ASTA)', emoji: '⚽' }
};
export const PADRAO = {
  ligado: true, vantagemCasa: 3, minAposta: 10, maxAposta: 1e12, perdaMaxDia: 0, intervaloSeg: 3,
  jackpotPct: 1, jackpotInicial: 50000, jogosDesligados: [],
  loteriaPreco: 500, loteriaHora: 20, loteriaCasaPct: 10,
  betsIntervaloHoras: 2, betsMargem: 6, avisos: true
};
export const cfg = () => ({ ...PADRAO, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravarJ(F_CFG, a); return cfg(); }
// happy hour (evento econômico) pode baixar a vantagem da casa por algumas horas
const edge = () => { const ev = global.__astaEventoMult?.vantagemCasa; return Math.min(0.5, Math.max(0, Number(ev != null ? Math.min(ev, cfg().vantagemCasa) : cfg().vantagemCasa) / 100)); };

/* ======================= estado + estatísticas ======================= */
const E = global.__astaCassino || (global.__astaCassino = lerJ(F_EST, null) || {});
E.total = E.total || { apostado: 0, pago: 0, n: 0 }; E.dias = E.dias || {}; E.jogos = E.jogos || {}; E.grandes = E.grandes || [];
if (!(E.jackpot > 0)) E.jackpot = cfg().jackpotInicial;
E.loteria = E.loteria || { bilhetes: [], ultimo: null, historico: [] };
E.bets = E.bets || { rodada: 0, jogos: [], apostas: [], resultados: [] };
let tSalvar = null;
const salvar = () => { if (tSalvar) return; tSalvar = setTimeout(() => { tSalvar = null; gravarJ(F_EST, E); }, 1500); tSalvar.unref?.(); };
export const estado = () => E;
export const gravarEstado = () => salvar();

export function nomeJogo(j) { return JOGOS[j] ? `${JOGOS[j].emoji} ${JOGOS[j].nome}` : j; }
/** confere se pode apostar (lança erro com a explicação) */
export function validar(u, jogo, valor) {
  const c = cfg();
  if (!c.ligado) throw new Error('🎰 O cassino está fechado pelo dono do bot.');
  if ((u?.cassino?.autoexclusao || 0) > Date.now()) throw new Error(`🛑 Você pediu para ficar fora do cassino até ${new Date(u.cassino.autoexclusao).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}. Respeitamos sua decisão. 💚`);
  if ((c.jogosDesligados || []).includes(jogo)) throw new Error(`${nomeJogo(jogo)} está desligado pelo dono do bot.`);
  if (!(valor > 0)) throw new Error('Diga quanto quer apostar (ex.: 500, 5k, 2kk, tudo).');
  if (valor < c.minAposta) throw new Error(`Aposta mínima: ${fmt(c.minAposta)} moedas.`);
  if (c.maxAposta > 0 && valor > c.maxAposta) throw new Error(`Aposta máxima: ${fmt(c.maxAposta)} moedas.`);
  if ((Number(u.wallet) || 0) < valor) throw new Error(`Saldo insuficiente na carteira (você tem ${fmt(u.wallet)}).`);
  const cs = u.cassino || {};
  const agora = Date.now();
  if (c.intervaloSeg > 0 && cs.ultima && agora - cs.ultima < c.intervaloSeg * 1000) throw new Error(`Calma! Espere ${Math.ceil((c.intervaloSeg * 1000 - (agora - cs.ultima)) / 1000)}s entre as apostas.`);
  if (c.perdaMaxDia > 0) { const pd = cs.perdaDia?.d === hojeISO() ? cs.perdaDia.v : 0; if (pd >= c.perdaMaxDia) throw new Error(`Você já perdeu ${fmt(pd)} hoje — o limite diário é ${fmt(c.perdaMaxDia)}. Volte amanhã!`); }
}
/** tira a aposta da carteira (início da rodada) */
export function debitar(u, jogo, valor) {
  u.wallet = (Number(u.wallet) || 0) - valor;
  u.cassino = u.cassino || {}; u.cassino.ultima = Date.now();
  // parte da aposta engorda o jackpot (sai do lucro da casa, não do jogador)
  E.jackpot += valor * cfg().jackpotPct / 100;
}
/** paga (pode ser 0) e registra as estatísticas */
export function liquidar(u, jogo, aposta, pago, extra = {}) {
  pago = Math.max(0, Math.floor(pago));
  u.wallet = (Number(u.wallet) || 0) + pago;
  const cs = u.cassino = u.cassino || {};
  cs.apostado = (cs.apostado || 0) + aposta; cs.pago = (cs.pago || 0) + pago; cs.n = (cs.n || 0) + 1;
  if (pago - aposta > (cs.maior || 0)) cs.maior = pago - aposta;
  const d = hojeISO();
  if (pago < aposta) { cs.perdaDia = cs.perdaDia?.d === d ? cs.perdaDia : { d, v: 0 }; cs.perdaDia.v += aposta - pago; }
  for (const alvo of [E.total, E.dias[d] || (E.dias[d] = { apostado: 0, pago: 0, n: 0 }), E.jogos[jogo] || (E.jogos[jogo] = { apostado: 0, pago: 0, n: 0, maior: 0 })]) { alvo.apostado += aposta; alvo.pago += pago; alvo.n++; }
  if (pago - aposta > (E.jogos[jogo].maior || 0)) E.jogos[jogo].maior = pago - aposta;
  const dias = Object.keys(E.dias).sort(); while (dias.length > 120) delete E.dias[dias.shift()];
  if (pago >= aposta * 5 && pago - aposta >= 1000) {
    E.grandes.unshift({ t: Date.now(), id: extra.id || null, nome: extra.nome || null, jogo, aposta, pago, mult: pago / aposta });
    E.grandes = E.grandes.slice(0, 40);
  }
  // seguro cassino: devolve parte da perda
  let cashback = 0;
  if (pago < aposta && u.seguro && u.seguro.ate > Date.now() && ['cassino', 'completo'].includes(u.seguro.plano)) { cashback = Math.floor((aposta - pago) * 0.1); u.wallet += cashback; u.seguro.usado = (u.seguro.usado || 0) + cashback; }
  salvar();
  return { lucro: pago - aposta, pago, cashback };
}
/** atalho para jogo instantâneo: valida, debita, joga e paga */
export function rodada(u, jogo, valor, jogar, extra = {}) {
  validar(u, jogo, valor);
  debitar(u, jogo, valor);
  const r = jogar(valor);
  let pago = Math.max(0, Math.floor(r.pago || 0));
  if (r.jackpot) { E.jackpot *= 1 + (global.__astaEventoMult?.jackpotBonus || 0); pago += Math.floor(E.jackpot); r.jackpotGanho = Math.floor(E.jackpot); E.jackpot = cfg().jackpotInicial; }
  const l = liquidar(u, jogo, valor, pago, extra);
  return { ...r, ...l, aposta: valor, saldo: u.wallet };
}
export function rodape(r) {
  return `\n${r.lucro > 0 ? `✅ *GANHOU ${fmt(r.lucro)}!*` : r.lucro === 0 ? '🤝 *Empatou* — aposta devolvida' : `❌ *Perdeu ${fmt(-r.lucro)}*`}${r.jackpotGanho ? `\n🎉🎉 *JACKPOT! +${fmt(r.jackpotGanho)}* 🎉🎉` : ''}\n${r.cashback ? `\n🛡️ Seguro devolveu ${fmt(r.cashback)}` : ''}\n💼 Carteira: ${fmt(r.saldo)}`;
}

/* ======================= JOGOS INSTANTÂNEOS ======================= */
export function caraOuCoroa(lado) {
  return (aposta) => {
    const saiu = rnd() < 0.5 ? 'cara' : 'coroa';
    const ganhou = saiu === lado;
    return { pago: ganhou ? aposta * 2 * (1 - edge()) : 0, texto: `🪙 *CARA OU COROA*\n\nVocê: *${lado}*\nSaiu: *${saiu === 'cara' ? '🙂 CARA' : '👑 COROA'}*` };
  };
}
export function dobroOuNada() {
  return (aposta) => { const g = rnd() < 0.5; return { pago: g ? aposta * 2 * (1 - edge()) : 0, texto: `🎲 *DOBRO OU NADA*\n\n${g ? '🍀 A sorte sorriu pra você!' : '💨 Não foi dessa vez...'}` }; };
}
export function dado(modo, n) {
  return (aposta) => {
    const r = 1 + Math.floor(rnd() * 100);
    const chance = modo === 'acima' ? (100 - n) / 100 : (n - 1) / 100;
    const mult = (1 - edge()) / chance;
    const g = modo === 'acima' ? r > n : r < n;
    return { pago: g ? aposta * mult : 0, mult, texto: `🎯 *DADO 1-100*\n\nVocê: *${modo} de ${n}* (${(chance * 100).toFixed(0)}% de chance · paga ${fx(mult)})\nSaiu: *${r}* ${g ? '✅' : '❌'}` };
  };
}
const VERMELHOS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
/** roleta europeia: vermelho/preto/par/impar/baixo/alto (2x), duzia1-3/coluna1-3 (3x), número 0-36 (36x) */
export function lerApostaRoleta(txt) {
  const t = String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
  if (/^\d{1,2}$/.test(t) && Number(t) <= 36) return { tipo: 'numero', n: Number(t), paga: 36, nome: `número ${t}` };
  const m = { vermelho: ['cor', 'v', 2, '🔴 vermelho'], red: ['cor', 'v', 2, '🔴 vermelho'], preto: ['cor', 'p', 2, '⚫ preto'], black: ['cor', 'p', 2, '⚫ preto'], par: ['par', 0, 2, 'par'], impar: ['par', 1, 2, 'ímpar'], baixo: ['faixa', 0, 2, '1 a 18'], alto: ['faixa', 1, 2, '19 a 36'] };
  if (m[t]) return { tipo: m[t][0], v: m[t][1], paga: m[t][2], nome: m[t][3] };
  let x = t.match(/^(?:duzia|d)([123])$|^([123])duzia$/); if (x) return { tipo: 'duzia', v: Number(x[1] || x[2]), paga: 3, nome: `${x[1] || x[2]}ª dúzia` };
  x = t.match(/^(?:coluna|c)([123])$/); if (x) return { tipo: 'coluna', v: Number(x[1]), paga: 3, nome: `coluna ${x[1]}` };
  return null;
}
export function roleta(ap) {
  return (aposta) => {
    const n = Math.floor(rnd() * 37);
    const cor = n === 0 ? '🟢' : VERMELHOS.has(n) ? '🔴' : '⚫';
    let g = false;
    if (ap.tipo === 'numero') g = n === ap.n;
    else if (n !== 0) {
      if (ap.tipo === 'cor') g = (ap.v === 'v') === VERMELHOS.has(n);
      else if (ap.tipo === 'par') g = n % 2 === ap.v;
      else if (ap.tipo === 'faixa') g = ap.v === 0 ? n <= 18 : n >= 19;
      else if (ap.tipo === 'duzia') g = Math.ceil(n / 12) === ap.v;
      else if (ap.tipo === 'coluna') g = ((n - 1) % 3) + 1 === ap.v;
    }
    return { pago: g ? aposta * ap.paga : 0, texto: `🎡 *ROLETA*\n\nVocê apostou em: *${ap.nome}* (paga ${fx(ap.paga)})\nA bolinha parou no... ${cor} *${n}*` };
  };
}
export function double(cor) {
  return (aposta) => {
    const n = Math.floor(rnd() * 15); // 0 = branco · 1-7 vermelho · 8-14 preto
    const saiu = n === 0 ? 'branco' : n <= 7 ? 'vermelho' : 'preto';
    const em = { branco: '⚪', vermelho: '🔴', preto: '⚫' };
    const g = saiu === cor, paga = Math.round((1 - edge()) * (cor === 'branco' ? 15 : 15 / 7) * 100) / 100;
    const fila = Array.from({ length: 7 }, () => sorteia(['🔴', '⚫', '🔴', '⚫', '🔴', '⚫', '⚪'])).join('');
    return { pago: g ? aposta * paga : 0, texto: `🔴⚫ *DOUBLE*\n\n${fila} ➜ ${em[saiu]}\nVocê: ${em[cor]} *${cor}* (paga ${fx(paga)})\nSaiu: ${em[saiu]} *${saiu}* (${n})` };
  };
}
export function crash(alvo) {
  return (aposta) => {
    const u = Math.max(1e-9, rnd());
    const ponto = Math.max(1, Math.floor(100 * (1 - edge()) / u) / 100);
    const g = ponto >= alvo;
    const marcas = [1.2, 1.5, 2, 3, 5, 10, 25, 50, 100].filter(x => x < Math.min(ponto, 100));
    const voo = marcas.length ? marcas.map(x => fx(x)).join(' → ') + ' → ' : '';
    return { pago: g ? aposta * alvo : 0, texto: `🚀 *CRASH*\n\nSeu alvo: *${fx(alvo)}* (${(100 * (1 - edge()) / alvo).toFixed(1).replace('.', ',')}% de chance)\n${voo}💥 *explodiu em ${fx(ponto)}*\n${g ? `✅ Você saiu em ${fx(alvo)} antes de explodir!` : '❌ Explodiu antes do seu alvo...'}` };
  };
}
const PLINKO_BASE = {
  baixo: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10],
  medio: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33],
  alto: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170]
};
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
export function tabelaPlinko(risco) {
  const b = PLINKO_BASE[risco] || PLINKO_BASE.medio;
  const ev = b.reduce((a, m, k) => a + m * binom(12, k) / 4096, 0);
  const f = (1 - edge()) / ev;
  return b.map(m => Math.round(m * f * 100) / 100);
}
export function plinko(risco) {
  return (aposta) => {
    const tab = tabelaPlinko(risco);
    let k = 0, cam = '';
    for (let i = 0; i < 12; i++) { const d = rnd() < 0.5; if (d) k++; cam += d ? '↘' : '↙'; }
    const m = tab[k];
    const casas = tab.map((x, i) => i === k ? `[${fx(x)}]` : fx(x)).join(' · ');
    return { pago: aposta * m, mult: m, texto: `🔻 *PLINKO* (risco ${risco})\n\n⚪ ${cam}\n\n${casas}\n\nCaiu em *${fx(m)}*` };
  };
}
/* tigrinho: 3x3, 5 linhas, 🐯 é coringa. 7️⃣7️⃣7️⃣ na linha do meio = JACKPOT */
const SIMB = [['🍒', 30], ['🍋', 24], ['🍊', 20], ['🍇', 15], ['🔔', 10], ['💎', 6], ['7️⃣', 3], ['🐯', 2]];
const PAGA_BASE = { '🍒': 2, '🍋': 3, '🍊': 4, '🍇': 6, '🔔': 10, '💎': 25, '7️⃣': 80, '🐯': 150 };
const LINHAS = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[2, 0], [1, 1], [0, 2]]];
const totSimb = SIMB.reduce((a, s) => a + s[1], 0);
const pS = Object.fromEntries(SIMB.map(([s, w]) => [s, w / totSimb]));
export function tabelaTigrinho() {
  // chance de uma linha dar 3 iguais (coringa 🐯 completa): (p+pw)^3 − pw^3 ; 3 tigres = pw^3
  const pw = pS['🐯'];
  let ev = 0;
  for (const [s] of SIMB) { const p = s === '🐯' ? Math.pow(pw, 3) : Math.pow(pS[s] + pw, 3) - Math.pow(pw, 3); ev += p * PAGA_BASE[s]; }
  const f = (1 - edge() - 0.004) / ev; // 0,4% fica para o jackpot sair de vez em quando
  return Object.fromEntries(Object.entries(PAGA_BASE).map(([s, m]) => [s, Math.round(m * f * 100) / 100]));
}
const girar = () => { let r = rnd() * totSimb; for (const [s, w] of SIMB) { r -= w; if (r <= 0) return s; } return '🍒'; };
export function tigrinho() {
  return (aposta) => {
    const tab = tabelaTigrinho(), g = [[girar(), girar(), girar()], [girar(), girar(), girar()], [girar(), girar(), girar()]];
    let pago = 0; const ganhos = [];
    LINHAS.forEach((ln, i) => {
      const s = ln.map(([a, b]) => g[a][b]); const base = s.find(x => x !== '🐯') || '🐯';
      if (s.every(x => x === base || x === '🐯')) { const v = aposta / 5 * tab[base]; pago += v; ganhos.push(`linha ${i + 1}: ${base} ${fx(tab[base])}`); }
    });
    const jackpot = g[1].every(x => x === '7️⃣');
    return { pago, jackpot, texto: `🐯 *TIGRINHO*\n\n┏━━━━━━━━━┓\n┃ ${g[0].join(' ')} ┃\n┃ ${g[1].join(' ')} ┃ ◀\n┃ ${g[2].join(' ')} ┃\n┗━━━━━━━━━┛\n${ganhos.length ? '🎊 ' + ganhos.join('\n🎊 ') : '😿 nenhuma linha'}${pago > aposta * 4 ? '\n🐯 *O TIGRE SOLTOU A CARTA!*' : ''}\n💰 Jackpot atual: ${fmt(E.jackpot)}` };
  };
}
/* raspadinha e caixa: sorteia o prêmio pela tabela (multiplicadores ajustados para a vantagem da casa) */
const RASPA = [[0, 0.62], [0.5, 0.12], [1, 0.1], [2, 0.08], [5, 0.045], [10, 0.022], [50, 0.0025], [100, 0.0005]];
function ajustar(tab) { const ev = tab.reduce((a, [m, p]) => a + m * p, 0); const f = (1 - edge()) / ev; return tab.map(([m, p]) => [Math.round(m * f * 100) / 100, p]); }
const escolher = (tab) => { let r = rnd(); for (const [m, p] of tab) { r -= p; if (r <= 0) return m; } return tab[0][0]; };
export function raspadinha() {
  return (aposta) => {
    const tab = ajustar(RASPA), m = escolher(tab);
    const simb = ['💰', '💎', '🍀', '⭐', '🔔', '🍒', '👑', '🌙'];
    const premio = m > 0 ? simb[Math.min(simb.length - 1, tab.findIndex(x => x[0] === m))] : null;
    let cel = [];
    if (premio) cel.push(premio, premio, premio);
    const outros = simb.filter(s => s !== premio);
    while (cel.length < 9) { const s = sorteia(outros); if (cel.filter(x => x === s).length < 2) cel.push(s); }
    cel = cel.sort(() => rnd() - 0.5);
    return { pago: aposta * m, mult: m, texto: `🎟️ *RASPADINHA*\n\n${cel.slice(0, 3).join(' ')}\n${cel.slice(3, 6).join(' ')}\n${cel.slice(6).join(' ')}\n\n${m ? `3x ${premio} = *${fx(m)}*` : 'Nenhum trio... 😕'}\n\n📜 Prêmios: ${tab.filter(x => x[0]).map(x => fx(x[0])).join(' · ')}` };
  };
}
export const CAIXAS = { bronze: 1000, prata: 10000, ouro: 100000, diamante: 1000000 };
const CAIXA_TAB = [[0.2, 0.3], [0.5, 0.25], [1, 0.2], [2, 0.14], [5, 0.07], [10, 0.03], [50, 0.009], [200, 0.001]];
export function caixa(tipo) {
  return (aposta) => {
    const tab = ajustar(CAIXA_TAB), m = escolher(tab);
    const raro = m >= 10 ? '🌟 LENDÁRIO' : m >= 5 ? '💜 ÉPICO' : m >= 2 ? '💙 RARO' : m >= 1 ? '💚 COMUM' : '🤍 POBRE';
    return { pago: aposta * m, mult: m, texto: `🎁 *CAIXA ${tipo.toUpperCase()}*\n\n📦 ...abrindo...\n✨ Saiu: *${raro}* — ${fx(m)} (${fmt(aposta * m)} moedas)` };
  };
}
/* jogo do bicho (só a cabeça/1º prêmio): grupo ~24x · dezena ~97x · centena ~970x · milhar ~9.700x */
export const BICHOS = ['avestruz', 'aguia', 'burro', 'borboleta', 'cachorro', 'cabra', 'carneiro', 'camelo', 'cobra', 'coelho', 'cavalo', 'elefante', 'galo', 'gato', 'jacare', 'leao', 'macaco', 'porco', 'pavao', 'peru', 'touro', 'tigre', 'urso', 'veado', 'vaca'];
const EMO_B = ['🦤', '🦅', '🫏', '🦋', '🐕', '🐐', '🐏', '🐪', '🐍', '🐇', '🐎', '🐘', '🐓', '🐈', '🐊', '🦁', '🐒', '🐖', '🦚', '🦃', '🐂', '🐅', '🐻', '🦌', '🐄'];
export function lerBicho(modo, alvo) {
  const t = String(alvo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (modo === 'grupo') { const i = /^\d+$/.test(t) ? Number(t) - 1 : BICHOS.indexOf(t); if (i < 0 || i > 24) return null; return { modo, v: i + 1, paga: Math.round((1 - edge()) * 25 * 100) / 100, nome: `${EMO_B[i]} ${BICHOS[i]} (grupo ${i + 1})` }; }
  const tam = { dezena: 2, centena: 3, milhar: 4 }[modo]; if (!tam || !new RegExp(`^\\d{${tam}}$`).test(t)) return null;
  return { modo, v: t, paga: Math.round((1 - edge()) * { dezena: 100, centena: 1000, milhar: 10000 }[modo] * 100) / 100, nome: `${modo} ${t}` };
}
export function bicho(ap) {
  return (aposta) => {
    const milhar = String(Math.floor(rnd() * 10000)).padStart(4, '0');
    const dz = Number(milhar.slice(2)), grupo = dz === 0 ? 25 : Math.ceil(dz / 4);
    const g = ap.modo === 'grupo' ? grupo === ap.v : milhar.endsWith(ap.v);
    return { pago: g ? aposta * ap.paga : 0, texto: `🦁 *JOGO DO BICHO*\n\nSua aposta: *${ap.nome}* (paga ${fx(ap.paga)})\n🎱 1º prêmio: *${milhar}* — ${EMO_B[grupo - 1]} ${BICHOS[grupo - 1]} (grupo ${grupo})` };
  };
}
/* corrida: 6 cavalos com chances diferentes (o pagamento acompanha) */
export const CAVALOS = [['Relâmpago', 0.3], ['Trovão', 0.22], ['Pé de Pano', 0.17], ['Ventania', 0.13], ['Faísca', 0.1], ['Azarão', 0.08]];
export const pagaCavalo = (i) => Math.round((1 - edge()) / CAVALOS[i][1] * 100) / 100;
export function corrida(escolha) {
  return (aposta) => {
    let r = rnd(), venc = 0; for (let i = 0; i < CAVALOS.length; i++) { r -= CAVALOS[i][1]; if (r <= 0) { venc = i; break; } }
    const ordem = [venc, ...[0, 1, 2, 3, 4, 5].filter(i => i !== venc).sort(() => rnd() - 0.5)];
    const pista = ordem.map((i, p) => `${['🥇', '🥈', '🥉', '4º', '5º', '6º'][p]} ${'🏇'} ${i + 1}. ${CAVALOS[i][0]}`).join('\n');
    return { pago: venc === escolha ? aposta * pagaCavalo(escolha) : 0, texto: `🏇 *CORRIDA DE CAVALOS*\n\nSeu cavalo: *${escolha + 1}. ${CAVALOS[escolha][0]}* (paga ${fx(pagaCavalo(escolha))})\n\n🏁 Chegada:\n${pista}` };
  };
}

/* ======================= MINES (interativo) ======================= */
export const multMines = (bombas, abertas) => { let m = 1 - edge(); for (let i = 0; i < abertas; i++) m *= (25 - i) / (25 - bombas - i); return Math.floor(m * 100) / 100; };
export function minesNovo(u, aposta, bombas) {
  validar(u, 'mines', aposta);
  if (u.cassino?.mines) throw new Error('Você já tem um Mines aberto. Abra casas com .mines <1-25> ou saque com .mines sacar');
  debitar(u, 'mines', aposta);
  const pos = new Set(); while (pos.size < bombas) pos.add(Math.floor(rnd() * 25));
  u.cassino.mines = { aposta, bombas, minas: [...pos], abertas: [], desde: Date.now() };
  return u.cassino.mines;
}
export function minesTabuleiro(g, mostrar = false) {
  let t = '';
  for (let lin = 0; lin < 5; lin++) {
    for (let col = 0; col < 5; col++) {
      const i = lin * 5 + col, aberta = g.abertas.includes(i), mina = g.minas.includes(i);
      t += aberta ? (mina ? '💥' : '💎') : mostrar ? (mina ? '💣' : '▫️') : '🟦';
    }
    t += `   ${lin * 5 + 1}-${lin * 5 + 5}\n`;
  }
  return t;
}
export function minesAbrir(u, casa) {
  const g = u.cassino?.mines; if (!g) throw new Error('Você não tem Mines aberto. Comece com .mines <valor> [bombas]');
  const i = casa - 1; if (!(i >= 0 && i < 25)) throw new Error('Escolha uma casa de 1 a 25.');
  if (g.abertas.includes(i)) throw new Error('Essa casa já foi aberta.');
  g.abertas.push(i);
  if (g.minas.includes(i)) { delete u.cassino.mines; const l = liquidar(u, 'mines', g.aposta, 0); return { fim: true, explodiu: true, g, ...l }; }
  const seguras = g.abertas.length;
  if (seguras >= 25 - g.bombas) return minesSacar(u);
  return { fim: false, g, mult: multMines(g.bombas, seguras), prox: multMines(g.bombas, seguras + 1) };
}
export function minesSacar(u) {
  const g = u.cassino?.mines; if (!g) throw new Error('Você não tem Mines aberto.');
  if (!g.abertas.length) throw new Error('Abra pelo menos 1 casa antes de sacar.');
  const m = multMines(g.bombas, g.abertas.length);
  delete u.cassino.mines;
  const l = liquidar(u, 'mines', g.aposta, g.aposta * m);
  return { fim: true, sacou: true, g, mult: m, ...l };
}

/* ======================= BLACKJACK (interativo) ======================= */
const NAIPES = ['♠️', '♥️', '♦️', '♣️'], VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const carta = () => ({ v: VAL[Math.floor(rnd() * 13)], n: NAIPES[Math.floor(rnd() * 4)] });
export const pontos = (m) => { let t = 0, a = 0; for (const c of m) { if (c.v === 'A') { a++; t += 11; } else t += ['J', 'Q', 'K'].includes(c.v) ? 10 : Number(c.v); } while (t > 21 && a) { t -= 10; a--; } return t; };
export const mao = (m) => m.map(c => `${c.v}${c.n}`).join(' ');
export function bjNovo(u, aposta) {
  validar(u, 'blackjack', aposta);
  if (u.cassino?.bj) throw new Error('Você já tem uma mão aberta: .bj pedir · .bj parar · .bj dobrar');
  debitar(u, 'blackjack', aposta);
  const g = { aposta, eu: [carta(), carta()], banca: [carta(), carta()], desde: Date.now() };
  u.cassino.bj = g;
  if (pontos(g.eu) === 21) return bjFim(u, 'blackjack');
  return { fim: false, g };
}
export function bjAcao(u, acao) {
  const g = u.cassino?.bj; if (!g) throw new Error('Você não tem mão aberta. Comece com .bj <valor>');
  if (acao === 'dobrar') {
    if (g.eu.length !== 2) throw new Error('Só dá pra dobrar com as 2 primeiras cartas.');
    if ((Number(u.wallet) || 0) < g.aposta) throw new Error('Saldo insuficiente para dobrar.');
    debitar(u, 'blackjack', g.aposta); g.aposta *= 2; g.eu.push(carta());
    return pontos(g.eu) > 21 ? bjFim(u, 'estourou') : bjFim(u, 'parar');
  }
  if (acao === 'pedir') { g.eu.push(carta()); const p = pontos(g.eu); if (p > 21) return bjFim(u, 'estourou'); if (p === 21) return bjFim(u, 'parar'); return { fim: false, g }; }
  if (acao === 'parar') return bjFim(u, 'parar');
  throw new Error('Use: pedir, parar ou dobrar');
}
function bjFim(u, como) {
  const g = u.cassino.bj; delete u.cassino.bj;
  const eu = pontos(g.eu);
  let pago = 0, res;
  if (como === 'blackjack') { const bancaBJ = pontos(g.banca) === 21; pago = bancaBJ ? g.aposta : g.aposta * 2.5; res = bancaBJ ? '🤝 Os dois fizeram Blackjack!' : '🃏 *BLACKJACK!* (paga 3 para 2)'; }
  else if (como === 'estourou') { res = `💥 Você estourou (${eu})!`; }
  else {
    while (pontos(g.banca) < 17) g.banca.push(carta());
    const b = pontos(g.banca);
    if (b > 21 || eu > b) { pago = g.aposta * 2; res = b > 21 ? `🎉 A banca estourou (${b})!` : `🎉 ${eu} contra ${b}!`; }
    else if (eu === b) { pago = g.aposta; res = `🤝 Empate em ${eu}`; }
    else res = `😞 ${eu} contra ${b} da banca`;
  }
  const l = liquidar(u, 'blackjack', g.aposta, pago);
  return { fim: true, g, res, ...l };
}

/* ======================= LOTERIA (sorteio diário) ======================= */
export function loteriaComprar(u, id, nome, qtd) {
  const c = cfg(); if (!c.ligado || (c.jogosDesligados || []).includes('loteria')) throw new Error('A loteria está fechada.');
  qtd = Math.max(1, Math.min(1000, Math.floor(qtd)));
  const custo = qtd * c.loteriaPreco;
  if ((Number(u.wallet) || 0) < custo) throw new Error(`${qtd} bilhete(s) custam ${fmt(custo)} — você tem ${fmt(u.wallet)}.`);
  u.wallet -= custo;
  for (let i = 0; i < qtd; i++) E.loteria.bilhetes.push({ id, nome, n: E.loteria.bilhetes.length + 1 });
  E.total.apostado += custo; E.total.n += qtd; const j = E.jogos.loteria || (E.jogos.loteria = { apostado: 0, pago: 0, n: 0, maior: 0 }); j.apostado += custo; j.n += qtd;
  const d = hojeISO(); (E.dias[d] || (E.dias[d] = { apostado: 0, pago: 0, n: 0 })).apostado += custo;
  salvar();
  return { qtd, custo, pote: loteriaPote(), meus: E.loteria.bilhetes.filter(b => b.id === id).length, total: E.loteria.bilhetes.length };
}
export const loteriaPote = () => Math.floor(E.loteria.bilhetes.length * cfg().loteriaPreco * (1 - cfg().loteriaCasaPct / 100));
/** sorteia (chamado pelo relógio): devolve o resultado ou null se ninguém jogou */
export async function loteriaSortear() {
  const bs = E.loteria.bilhetes; if (!bs.length) { E.loteria.ultimo = { t: Date.now(), vazio: true }; salvar(); return null; }
  const pote = loteriaPote(), b = bs[Math.floor(rnd() * bs.length)];
  const DBm = await import('../../utils/database.js'); const ECO = await import('./economiaPro.js');
  const econ = DBm.loadEconomy(); const u = DBm.getEcoUser(econ, b.id);
  u.wallet = (Number(u.wallet) || 0) + pote;
  ECO.comContexto({ cmd: 'loteria', porNome: 'Sorteio da loteria' }, () => DBm.saveEconomy(econ));
  const r = { t: Date.now(), id: b.id, nome: b.nome, bilhete: b.n, pote, bilhetes: bs.length };
  E.loteria.ultimo = r; E.loteria.historico.unshift(r); E.loteria.historico = E.loteria.historico.slice(0, 30); E.loteria.bilhetes = [];
  E.total.pago += pote; E.jogos.loteria.pago += pote; const d = hojeISO(); (E.dias[d] || (E.dias[d] = { apostado: 0, pago: 0, n: 0 })).pago += pote;
  E.grandes.unshift({ t: Date.now(), id: b.id, nome: b.nome, jogo: 'loteria', aposta: cfg().loteriaPreco, pago: pote, mult: pote / cfg().loteriaPreco }); E.grandes = E.grandes.slice(0, 40);
  salvar();
  return r;
}

/* ======================= BETS — Liga ASTA (simulada) ======================= */
export const TIMES = [['Leões do Norte', 84], ['Tubarões FC', 80], ['Dragões do Sul', 82], ['Águias Douradas', 78], ['Falcões Negros', 75], ['Lobos da Serra', 73], ['Tigres de Fogo', 79], ['Corvos Unidos', 70], ['Panteras FC', 76], ['Touros Bravos', 72], ['Raios FC', 68], ['Furacão Azul', 74]];
const poisson = (l) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; };
function probJogo(fa, fb) {
  // força → gols esperados; probabilidades por simulação rápida (estável o bastante)
  const la = 1.1 + (fa - fb) / 25 + 0.25, lb = 1.1 + (fb - fa) / 25;
  let c = 0, e = 0, f = 0; const N = 4000;
  for (let i = 0; i < N; i++) { const a = poisson(Math.max(0.2, la)), b = poisson(Math.max(0.2, lb)); if (a > b) c++; else if (a === b) e++; else f++; }
  return { la: Math.max(0.2, la), lb: Math.max(0.2, lb), p: [c / N, e / N, f / N] };
}
export function betsNovaRodada() {
  const c = cfg(); const mg = Math.max(0, c.betsMargem) / 100;
  const ts = [...TIMES].sort(() => rnd() - 0.5).slice(0, 8);
  const inicio = Date.now() + c.betsIntervaloHoras * 36e5;
  E.bets.rodada++;
  E.bets.jogos = [0, 1, 2, 3].map(i => {
    const [a, b] = [ts[i * 2], ts[i * 2 + 1]]; const pr = probJogo(a[1], b[1]);
    return { id: `${E.bets.rodada}${'ABCD'[i]}`, rodada: E.bets.rodada, casa: a[0], fora: b[0], la: pr.la, lb: pr.lb, odds: pr.p.map(p => Math.max(1.05, Math.round((1 - mg) / p * 100) / 100)), inicio, fim: false };
  });
  salvar();
  return E.bets.jogos;
}
export function betsApostar(u, id, nome, jogoId, palpite, valor) {
  validar(u, 'bets', valor);
  const j = E.bets.jogos.find(x => x.id.toLowerCase() === String(jogoId).toLowerCase());
  if (!j || j.fim) throw new Error('Jogo não encontrado. Veja os jogos abertos com .jogos');
  const k = { casa: 0, '1': 0, empate: 1, x: 1, fora: 2, '2': 2, visitante: 2 }[String(palpite).toLowerCase()];
  if (k === undefined) throw new Error('Palpite: casa, empate ou fora.');
  debitar(u, 'bets', valor);
  E.bets.apostas.push({ id, nome, jogo: j.id, k, valor, odd: j.odds[k], t: Date.now() });
  salvar();
  return { j, k, odd: j.odds[k], retorno: Math.floor(valor * j.odds[k]) };
}
/** encerra os jogos da rodada (relógio): paga quem acertou e abre a próxima */
export async function betsEncerrar() {
  const jogos = E.bets.jogos.filter(j => !j.fim); if (!jogos.length) { betsNovaRodada(); return null; }
  for (const j of jogos) { j.gc = poisson(j.la); j.gf = poisson(j.lb); j.res = j.gc > j.gf ? 0 : j.gc === j.gf ? 1 : 2; j.fim = true; }
  const DBm = await import('../../utils/database.js'); const ECO = await import('./economiaPro.js');
  const econ = DBm.loadEconomy();
  const pagos = [];
  const ids = new Set(jogos.map(j => j.id));
  const daRodada = E.bets.apostas.filter(a => ids.has(a.jogo));
  for (const a of daRodada) {
    const j = jogos.find(x => x.id === a.jogo); const u = DBm.getEcoUser(econ, a.id);
    const pago = j.res === a.k ? Math.floor(a.valor * a.odd) : 0;
    liquidar(u, 'bets', a.valor, pago, { id: a.id, nome: a.nome });
    if (pago) pagos.push({ ...a, pago });
  }
  ECO.comContexto({ cmd: 'bets', porNome: 'Liga ASTA (resultado)' }, () => DBm.saveEconomy(econ));
  E.bets.apostas = E.bets.apostas.filter(a => !ids.has(a.jogo));
  E.bets.resultados.unshift(...jogos.map(j => ({ id: j.id, casa: j.casa, fora: j.fora, gc: j.gc, gf: j.gf, t: Date.now(), apostas: daRodada.filter(a => a.jogo === j.id).length })));
  E.bets.resultados = E.bets.resultados.slice(0, 40);
  const novos = betsNovaRodada();
  salvar();
  return { jogos, pagos, novos, apostas: daRodada.length };
}
export const textoJogo = (j) => `*${j.id}* ${j.casa} x ${j.fora}\n   🏠 casa ${String(j.odds[0]).replace('.', ',')} · 🤝 empate ${String(j.odds[1]).replace('.', ',')} · ✈️ fora ${String(j.odds[2]).replace('.', ',')}`;

/* ======================= relógio (loteria + bets + avisos) ======================= */
function gruposRPG() {
  const dir = path.resolve(DIR, '..', 'grupos'), out = [];
  try { for (const f of fs.readdirSync(dir)) { if (!f.endsWith('@g.us.json')) continue; const g = lerJ(path.join(dir, f), {}); if (g.avisosCassino !== false && g.avisosMercado !== false && (g.avisosMercado === true || (g.modorpgManual === true && g.modorpg === true))) out.push(f.replace(/\.json$/, '')); } } catch { }
  return out;
}
async function anunciar(txt) {
  const c = cfg(); if (!c.avisos) return;
  try { const ECO = await import('./economiaPro.js'); if (!ECO.cfg().avisoCassino) return; } catch { return; } // só se ligar no painel
  const h = horaBR(); if (h < 8 || h >= 23) return;
  const sock = global.__nazunaSock; if (!sock?.user) return;
  for (const gid of gruposRPG().slice(0, 25)) { try { await sock.sendMessage(gid, { text: txt }); } catch { } await new Promise(r => setTimeout(r, 3000)); }
}
export function iniciar() {
  if (global.__astaCassinoIniciado) return; global.__astaCassinoIniciado = true;
  if (!E.bets.jogos.length) betsNovaRodada();
  const tique = async () => {
    try {
      const c = cfg();
      // bets: quando chega a hora do jogo, sai o resultado e abre a próxima rodada
      const aberto = E.bets.jogos.find(j => !j.fim);
      if (!aberto || Date.now() >= aberto.inicio) {
        const r = await betsEncerrar();
        if (r && r.apostas > 0) {
          const P = '.';
          await anunciar(`⚽ *LIGA ASTA — RESULTADOS*\n\n${r.jogos.map(j => `${j.casa} *${j.gc} x ${j.gf}* ${j.fora}`).join('\n')}\n\n${r.pagos.length ? `💰 Ganharam: ${r.pagos.slice(0, 8).map(p => `${p.nome || 'alguém'} +${fmt(p.pago)}`).join(' · ')}` : '😬 Ninguém acertou dessa vez!'}\n\n🆕 Próxima rodada aberta! Veja com ${P}jogos`);
        }
      }
      // loteria: sorteio uma vez por dia na hora marcada
      const d = hojeISO();
      if (horaBR() >= c.loteriaHora && E.loteria.diaSorteio !== d) {
        E.loteria.diaSorteio = d; salvar();
        const r = await loteriaSortear();
        if (r) await anunciar(`🎰 *LOTERIA — RESULTADO*\n\n🎫 Bilhete vencedor: *#${r.bilhete}*\n🏆 ${r.nome || 'Ganhador'} levou *${fmt(r.pote)}* moedas!\n🎟️ ${fmt(r.bilhetes)} bilhetes vendidos\n\n💡 Compre para amanhã: .loteria comprar 5`);
      }
    } catch (e) { console.error('[CASSINO]', e.message); }
  };
  const t = setInterval(tique, 60e3); t.unref?.();
  setTimeout(tique, 8000).unref?.();
}
export const fmtM = fmt;
