/**
 * ★彡 ASTA MD  彡★ — EMPRÉSTIMO PARCELADO + COBRANÇA AUTOMÁTICA
 *
 * Como funciona:
 *  • A pessoa escolhe o valor e em quantas parcelas paga. Os juros (no total) vêm de uma tabela que o dono
 *    edita no painel: quanto mais parcelas, mais caro. O score e o fiador mexem nos juros.
 *  • É gravado como a dívida normal (u.divida) com um "plano" — então .cobrar, penhora, score, painel e o
 *    desconto automático dos ganhos continuam funcionando. O que já foi pago = total do plano − o que falta.
 *  • Cobrança automática: quando uma parcela vence, o bot tira sozinho da carteira (e do banco, se o dono
 *    deixar). Não tendo saldo, a pessoa fica BLOQUEADA: só funcionam os comandos de pagar/ganhar dinheiro
 *    (lista no painel). Parcela atrasada leva multa + juros por dia. Pagou, desbloqueia na hora.
 *  • Extras: simulador, adiantar parcelas, quitar com desconto, renegociar, fiador, carnê em imagem e histórico.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F_CFG = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'parcelado-config.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const fmt = ECO.fmt, ab = ECO.abrev;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const dataBR = (t) => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export const LIBERADOS_PADRAO = ['parcelas', 'carne', 'carnê', 'meuemprestimo', 'pagarparcela', 'pagarparcelas', 'quitaremprestimo', 'renegociar', 'pagardivida', 'quitar', 'pagaremprestimo', 'divida', 'dívida', 'minhadivida', 'emprestimo', 'empréstimo', 'simularemprestimo', 'historicoemprestimos', 'carteira', 'saldo', 'bal', 'banco', 'sacar', 'saque', 'depositar', 'dep', 'trabalhar', 'work', 'bico', 'diario', 'daily', 'menu', 'ping'];
export const PADRAO = {
  ligado: true,
  juros: { 1: 5, 2: 9, 3: 13, 4: 17, 5: 21, 6: 25, 8: 34, 10: 44, 12: 55 }, // % sobre o valor pego, no total
  intervaloH: 24,          // tempo entre parcelas (horas)
  carenciaH: 0,            // tempo extra até a 1ª parcela
  multaPct: 10,            // multa da parcela que atrasa (uma vez)
  jurosAtrasoDia: 3,       // % ao dia sobre o que está atrasado
  bloqueioAposH: 0,        // horas de atraso até bloquear (0 = na hora)
  cobrarDoBanco: true,     // a cobrança automática também tira do banco
  lembreteH: 6,            // avisa no privado X horas antes se não tiver saldo
  descontoQuitacaoPct: 50, // quitar antes: desconto de X% dos juros das parcelas que ainda não venceram
  renegociar: true, renegociarJurosPct: 15, renegociarVezes: 1,
  fiador: true, fiadorDescontoPct: 20, fiadorCobrarAposH: 24,
  avisarPv: true, avisarGrupo: true,
  liberados: LIBERADOS_PADRAO
};
const CFG_C = { t: 0, v: null };
export function cfg() { if (CFG_C.v && Date.now() - CFG_C.t < 3000) return CFG_C.v; const a = lerJ(F_CFG, {}); CFG_C.v = { ...PADRAO, ...a, juros: a.juros && Object.keys(a.juros).length ? a.juros : PADRAO.juros }; CFG_C.t = Date.now(); return CFG_C.v; }
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; try { fs.mkdirSync(path.dirname(F_CFG), { recursive: true }); fs.writeFileSync(F_CFG, JSON.stringify(a, null, 2)); } catch { } CFG_C.v = null; return cfg(); }

/* ======================= TABELA E SIMULAÇÃO ======================= */
/** multiplicador dos juros: score (bom paga menos), fiador (desconto) e evento (crise encarece) */
export function fatorJuros(u, comFiador = false) {
  const adj = ECO.faixaScore(ECO.scoreDe(u))[2]; // -0.6 (excelente) … +1 (muito baixo)
  let f = Math.max(0.4, 1 + adj * 0.3);
  if (comFiador) f *= 1 - cfg().fiadorDescontoPct / 100;
  return f * (global.__astaEventoMult?.juros || 1);
}
export function opcoes(u, valor, comFiador = false) {
  const f = fatorJuros(u, comFiador);
  return Object.entries(cfg().juros).map(([n, p]) => [Number(n), Number(p)]).filter(([n]) => n >= 1).sort((a, b) => a[0] - b[0]).map(([n, p]) => {
    const pct = Math.round(p * f * 10) / 10, total = Math.ceil(valor * (1 + pct / 100));
    return { n, pct, total, parcela: Math.ceil(total / n), juros: total - valor };
  });
}
export const maxParcelas = () => Math.max(...Object.keys(cfg().juros).map(Number));

/* ======================= ESTADO DO CARNÊ ======================= */
export const temPlano = (u) => !!(u?.divida?.plano && u.divida.valor > 0);
export function estado(u, agora = Date.now()) {
  const d = u?.divida, pl = d?.plano; if (!pl) return null;
  const extras = pl.parcelas.reduce((a, p) => a + (p.extra || 0), 0);
  const pago = Math.max(0, pl.total + extras - (Number(d.valor) || 0));
  let acum = 0; const parcelas = [];
  for (const p of pl.parcelas) {
    const devido = p.valor + (p.extra || 0), ini = acum; acum += devido;
    const coberto = Math.max(0, Math.min(devido, pago - ini)), falta = devido - coberto;
    const st = falta <= 0 ? 'paga' : p.vence <= agora ? 'atrasada' : coberto > 0 ? 'parcial' : 'aberta';
    parcelas.push({ ...p, devido, coberto, falta, st, atrasoH: st === 'atrasada' ? (agora - p.vence) / 36e5 : 0 });
  }
  const atrasadas = parcelas.filter(p => p.st === 'atrasada');
  const prox = parcelas.find(p => p.falta > 0) || null;
  return { pl, parcelas, pago, resta: Number(d.valor) || 0, pagas: parcelas.filter(p => p.st === 'paga').length, atrasadas, valorAtrasado: atrasadas.reduce((a, p) => a + p.falta, 0), proxima: prox, maiorAtrasoH: Math.max(0, ...atrasadas.map(p => p.atrasoH)) };
}
export function bloqueado(u, agora = Date.now()) {
  if (!temPlano(u)) return false;
  const e = estado(u, agora); return !!e.atrasadas.length && e.maiorAtrasoH >= cfg().bloqueioAposH;
}

/* ======================= PEGAR ======================= */
export function tomar(u, valor, n, { gid = null, fiador = null, credor = null, mult = 1, fonte = null } = {}) {
  const c = cfg();
  if (!c.ligado) throw new Error('O empréstimo parcelado está desligado pelo dono.');
  if (u?.divida?.valor > 0) throw new Error(`Você ainda deve *${fmt(u.divida.valor)}*. Pague (ou quite) antes de pegar outro.`);
  valor = Math.floor(valor); if (!(valor >= 100)) throw new Error('O mínimo é 100 moedas.');
  const lim = ECO.limiteEmprestimo(u); if (valor > lim) throw new Error(`Seu limite agora é *${fmt(lim)}* (sobe com score e dinheiro guardado).`);
  const op0 = opcoes(u, valor, !!fiador).find(o => o.n === Number(n)); const op = op0 && mult !== 1 ? (() => { const pct = Math.round(op0.pct * mult * 10) / 10, total = Math.ceil(valor * (1 + pct / 100)); return { n: op0.n, pct, total, parcela: Math.ceil(total / op0.n), juros: total - valor }; })() : op0; if (!op) throw new Error(`Parcelas disponíveis: ${Object.keys(c.juros).join(', ')}.`);
  const agora = Date.now(), iv = c.intervaloH * 36e5;
  const base = Math.floor(op.total / op.n);
  const parcelas = Array.from({ length: op.n }, (_, i) => ({ n: i + 1, valor: i === op.n - 1 ? op.total - base * (op.n - 1) : base, vence: agora + c.carenciaH * 36e5 + iv * (i + 1), extra: 0 }));
  u.divida = { valor: op.total, tomado: valor, desde: agora, negativado: false, jurosDia: 0, vence: parcelas.at(-1).vence, plano: { n: op.n, juros: op.pct, total: op.total, intervaloH: c.intervaloH, criado: agora, gid, fiador, parcelas, atrasos: 0, renegociacoes: 0, ...(credor ? { credor, depRestante: fonte?.dep || 0, caixaRestante: fonte?.caixa || 0, repassado: 0, aRepassar: 0 } : {}) } };
  u.wallet = (Number(u.wallet) || 0) + valor;
  return { ...op, parcelas };
}

/* ======================= ATUALIZAR (multa, juros de atraso, score, bloqueio) ======================= */
export function atualizar(u, agora = Date.now()) {
  const d = u?.divida; if (!d?.plano || !(d.valor > 0)) return false;
  const c = cfg(); let mudou = false;
  const e = estado(u, agora);
  if (d.plano.credor) { const dl = e.pago - (d.plano.repassado || 0); if (dl > 0) { d.plano.aRepassar = (d.plano.aRepassar || 0) + dl; d.plano.repassado = e.pago; mudou = true; } }
  for (const p of e.parcelas) {
    const orig = d.plano.parcelas[p.n - 1];
    if (p.st === 'paga') { if (!orig.ok) { orig.ok = true; orig.pagaEm = agora; if (!orig.multou) try { ECO.mudarScore(u, 5, 'parcela paga em dia'); } catch { } mudou = true; } continue; }
    if (p.st !== 'atrasada') continue;
    if (!orig.multou) { const m = Math.ceil(p.falta * c.multaPct / 100); orig.extra = (orig.extra || 0) + m; d.valor += m; orig.multou = agora; orig.ultimoJuros = agora; d.plano.atrasos = (d.plano.atrasos || 0) + 1; try { ECO.mudarScore(u, -25, 'parcela atrasada'); } catch { } mudou = true; continue; }
    const dias = (agora - (orig.ultimoJuros || orig.vence)) / 864e5;
    if (dias >= 1 / 24) { const j = Math.ceil(p.falta * c.jurosAtrasoDia / 100 * dias); if (j > 0) { orig.extra = (orig.extra || 0) + j; d.valor += j; } orig.ultimoJuros = agora; mudou = true; }
  }
  // espelha no "negativado": assim X% de tudo que a pessoa ganha vai sozinho para a dívida
  const bl = bloqueado(u, agora);
  if (bl !== !!d.negativado) { d.negativado = bl; if (bl) d.negativadoEm = agora; mudou = true; }
  return mudou;
}
global.__astaParcAtualizar = atualizar;

/* ======================= PAGAR ======================= */
/** tira da carteira e (se der) do banco */
function debitar(u, v, banco = true) {
  let t = Math.min(v, Math.max(0, Number(u.wallet) || 0)); u.wallet = (Number(u.wallet) || 0) - t;
  if (banco && t < v) { const b = Math.min(v - t, Math.max(0, Number(u.bank) || 0)); u.bank = (Number(u.bank) || 0) - b; t += b; }
  return Math.floor(t);
}
function abater(u, v) { u.divida.valor = Math.max(0, u.divida.valor - v); if (u.divida.valor <= 0) { ECO.limparNome(u); try { ECO.mudarScore(u, 20, 'empréstimo quitado'); } catch { } return true; } atualizar(u); return false; }
/** paga as próximas `qtd` parcelas (ou o que der) */
export function pagarParcelas(u, qtd = 1) {
  const e = estado(u); if (!e) throw new Error('Você não tem empréstimo parcelado.');
  const alvo = e.parcelas.filter(p => p.falta > 0).slice(0, Math.max(1, qtd)).reduce((a, p) => a + p.falta, 0);
  const tirou = debitar(u, alvo, true); if (!(tirou > 0)) throw new Error(`Sem saldo: precisa de ${fmt(alvo)} (carteira ${fmt(u.wallet)} · banco ${fmt(u.bank)}).`);
  const quitou = abater(u, tirou);
  return { pago: tirou, faltou: alvo - tirou, quitou, e: quitou ? null : estado(u) };
}
/** quanto custa quitar agora (com desconto nos juros das parcelas que ainda não venceram) */
export function valorQuitacao(u) {
  const e = estado(u); if (!e) return null; const pl = e.pl, c = cfg();
  const fracJuros = pl.juros / (100 + pl.juros);
  const futuro = e.parcelas.filter(p => p.st === 'aberta' || p.st === 'parcial').reduce((a, p) => a + Math.min(p.falta, p.valor), 0);
  const desconto = Math.floor(futuro * fracJuros * c.descontoQuitacaoPct / 100);
  return { total: e.resta, desconto, pagar: Math.max(0, e.resta - desconto) };
}
export function quitar(u) {
  const q = valorQuitacao(u); if (!q) throw new Error('Você não tem empréstimo parcelado.');
  const tem = Math.max(0, Number(u.wallet) || 0) + Math.max(0, Number(u.bank) || 0);
  if (tem < q.pagar) throw new Error(`Para quitar agora precisa de *${fmt(q.pagar)}* (já com ${fmt(q.desconto)} de desconto). Você tem ${fmt(tem)} na carteira + banco.`);
  debitar(u, q.pagar, true); u.divida.valor = 0; ECO.limparNome(u);
  try { ECO.mudarScore(u, 30, 'empréstimo quitado antes'); } catch { }
  return q;
}
/** renegocia o que falta em novas parcelas (para quem atrasou e ficou bloqueado) */
export function renegociar(u, n) {
  const c = cfg(); const e = estado(u); if (!e) throw new Error('Você não tem empréstimo parcelado.');
  if (!c.renegociar) throw new Error('Renegociação desligada pelo dono.');
  if ((e.pl.renegociacoes || 0) >= c.renegociarVezes) throw new Error(`Você já renegociou ${c.renegociarVezes}x este empréstimo.`);
  n = Math.floor(Number(n)); if (!(n >= 1 && n <= maxParcelas())) throw new Error(`Escolha de 1 a ${maxParcelas()} parcelas.`);
  const total = Math.ceil(e.resta * (1 + c.renegociarJurosPct / 100)), agora = Date.now(), iv = c.intervaloH * 36e5, base = Math.floor(total / n);
  const pl = e.pl;
  pl.parcelas = Array.from({ length: n }, (_, i) => ({ n: i + 1, valor: i === n - 1 ? total - base * (n - 1) : base, vence: agora + iv * (i + 1), extra: 0 }));
  if (pl.credor) { const dl = e.pago - (pl.repassado || 0); if (dl > 0) pl.aRepassar = (pl.aRepassar || 0) + dl; pl.repassado = 0; }
  pl.total = total; pl.n = n; pl.renegociacoes = (pl.renegociacoes || 0) + 1; pl.renegociadoEm = agora;
  u.divida.valor = total; u.divida.vence = pl.parcelas.at(-1).vence; u.divida.negativado = false;
  try { ECO.mudarScore(u, -15, 'renegociou empréstimo'); } catch { }
  return { total, n, parcela: base, acrescimo: total - e.resta };
}
/** dono: dá mais prazo (empurra as parcelas em aberto) */
export function prorrogar(u, intervalos = 1) {
  const e = estado(u); if (!e) throw new Error('Essa pessoa não tem empréstimo parcelado.');
  const add = Math.max(1, intervalos) * e.pl.intervaloH * 36e5, agora = Date.now();
  for (const p of e.pl.parcelas) { const st = e.parcelas[p.n - 1]; if (st.falta > 0) { p.vence = Math.max(p.vence, agora) + add; delete p.ultimoJuros; } }
  u.divida.vence = e.pl.parcelas.at(-1).vence; atualizar(u);
  return estado(u);
}
/** dono: tira multas e juros de atraso */
export function perdoarAtraso(u) {
  const e = estado(u); if (!e) throw new Error('Essa pessoa não tem empréstimo parcelado.');
  let t = 0; for (const p of e.pl.parcelas) { if (p.extra && e.parcelas[p.n - 1].falta > 0) { const tira = Math.min(p.extra, e.parcelas[p.n - 1].falta); p.extra -= tira; t += tira; } }
  u.divida.valor = Math.max(0, u.divida.valor - t); return t;
}

/* ======================= COBRANÇA AUTOMÁTICA ======================= */
/** tenta cobrar o que venceu. Devolve o que aconteceu (para avisar). */
export function cobrarAuto(u, econ, agora = Date.now()) {
  if (!temPlano(u)) return null; const c = cfg();
  atualizar(u, agora);
  const e = estado(u, agora); if (!e.valorAtrasado) return null;
  const antesBloq = !!u.divida.plano.avisouBloqueio;
  const tirou = debitar(u, e.valorAtrasado, c.cobrarDoBanco);
  let fiadorPagou = 0;
  if (tirou < e.valorAtrasado && e.pl.fiador && c.fiador && e.maiorAtrasoH >= c.fiadorCobrarAposH) {
    const f = econ?.users?.[e.pl.fiador]; if (f) { fiadorPagou = debitar(f, e.valorAtrasado - tirou, true); e.pl.fiadorPagou = (e.pl.fiadorPagou || 0) + fiadorPagou; if (fiadorPagou) try { ECO.mudarScore(f, -10, 'pagou como fiador'); } catch { } }
  }
  const total = tirou + fiadorPagou;
  const pagasAntes = e.pagas;
  const quitou = total > 0 ? abater(u, total) : false;
  const depois = quitou ? null : estado(u, agora);
  const bl = !quitou && bloqueado(u, agora);
  if (!quitou) { u.divida.plano.avisouBloqueio = bl ? (u.divida.plano.avisouBloqueio || agora) : 0; }
  if (!total && antesBloq === bl) return null; // nada mudou
  return { tirou, fiadorPagou, quitou, pagasNovas: (depois?.pagas ?? e.pl.n) - pagasAntes, bloqueou: bl && !antesBloq, bloqueado: bl, desbloqueou: !bl && antesBloq, e: depois };
}
/** avisos de "vai vencer e você não tem saldo" */
export function precisaLembrete(u, agora = Date.now()) {
  if (!temPlano(u)) return null; const c = cfg(); const e = estado(u, agora); const p = e.proxima;
  if (!p || p.st === 'atrasada' || p.vence - agora > c.lembreteH * 36e5) return null;
  const orig = e.pl.parcelas[p.n - 1]; if (orig.lembrou) return null;
  orig.lembrou = agora;
  const tem = Math.max(0, Number(u.wallet) || 0) + (c.cobrarDoBanco ? Math.max(0, Number(u.bank) || 0) : 0);
  return { p, tem, falta: Math.max(0, p.falta - tem) };
}

/* ======================= FIADOR ======================= */
const PROP = global.__astaFiador || (global.__astaFiador = new Map());
export function pedirFiador(gid, devedor, fiador, valor, n) { if (devedor === fiador) throw new Error('Você não pode ser seu próprio fiador.'); const p = { gid, devedor, fiador, valor, n, ate: Date.now() + 3 * 60e3 }; PROP.set(`${gid}|${fiador}`, p); return p; }
export const pedidoFiador = (gid, fiador) => { const p = PROP.get(`${gid}|${fiador}`); return p && p.ate > Date.now() ? p : null; };
export const recusarFiador = (gid, fiador) => PROP.delete(`${gid}|${fiador}`);

/* ======================= TEXTOS ======================= */
const ICO = { paga: '✅', atrasada: '🔴', parcial: '🟡', aberta: '⏳' };
export function textoCarne(u, nome = 'Você') {
  const e = estado(u); if (!e) return null; const c = cfg();
  const bl = bloqueado(u);
  return `╭━━━⊱ 🧾 *CARNÊ DO EMPRÉSTIMO* ⊱━━━╮\n\n👤 ${nome}\n💰 Pegou *${fmt(u.divida.tomado)}* em *${e.pl.n}x* (+${String(e.pl.juros).replace('.', ',')}%)\n📊 Pagas: *${e.pagas}/${e.pl.n}* · falta *${fmt(e.resta)}*${e.pl.fiador ? '\n🤝 Com fiador' : ''}\n${bl ? `\n🚫 *BLOQUEADO*: ${fmt(e.valorAtrasado)} atrasado. Só os comandos de pagar e ganhar dinheiro funcionam até pagar.\n` : e.atrasadas.length ? `\n⚠️ ${fmt(e.valorAtrasado)} atrasado — pague para não ser bloqueado\n` : ''}\n${e.parcelas.map(p => `${ICO[p.st]} ${String(p.n).padStart(2, '0')} · ${fmt(p.devido)}${p.extra ? ` (+${fmt(p.extra)} atraso)` : ''} · ${p.st === 'paga' ? 'paga' : (p.st === 'atrasada' ? 'venceu ' : 'vence ') + dataBR(p.vence)}${p.st === 'parcial' ? ` · falta ${fmt(p.falta)}` : ''}`).join('\n')}\n\n🤖 Cobrança automática: no vencimento o bot tira da carteira${c.cobrarDoBanco ? ' e do banco' : ''}.\n╰━━━━━━━━━━━━━━━━━━━━╯`;
}
export function textoBloqueio(u, prefixo = '.') {
  const e = estado(u);
  return `🚫 *VOCÊ ESTÁ BLOQUEADO*\n\nTem parcela do empréstimo atrasada: *${fmt(e.valorAtrasado)}*.\nAté pagar, só funcionam os comandos de pagar e de ganhar dinheiro (${prefixo}trabalhar, ${prefixo}diario…).\n\n💳 ${prefixo}pagarparcela — paga o atrasado\n🧾 ${prefixo}parcelas — ver o carnê${cfg().renegociar && (e.pl.renegociacoes || 0) < cfg().renegociarVezes ? `\n🔁 ${prefixo}renegociar — dividir de novo o que falta` : ''}\n\n💡 Com bloqueio, ${ECO.cfg().descontoGanhosPct}% do que você ganhar já vai direto para a parcela.`;
}

/* ======================= CARNÊ EM IMAGEM ======================= */
export async function carnePng(u, nome = 'Você') {
  const e = estado(u); if (!e) throw new Error('Sem empréstimo.');
  const { T, FD, FT, fundo, cabecalho, rodape, png, escX } = ECO.VIS;
  const W = 1080, P = 44; let y = 180;
  const bl = bloqueado(u); const pct = e.pago / (e.pago + e.resta || 1);
  let corpo = `<rect x="${P}" y="${y}" width="${W - 2 * P}" height="230" rx="30" fill="${T.pn}" stroke="${bl ? T.dn : T.ln}" stroke-width="${bl ? 3 : 1}"/>
  <text x="${P + 34}" y="${y + 54}" fill="${T.tx2}" font-size="23" ${FT}>Falta pagar</text>
  <text x="${P + 30}" y="${y + 138}" fill="${bl ? T.dn : T.ouro}" font-size="92" font-weight="700" ${FD}>${escX(fmt(e.resta))}</text>
  <text x="${W - P - 34}" y="${y + 54}" fill="${T.tx2}" font-size="23" text-anchor="end" ${FT}>pegou ${escX(ab(u.divida.tomado))} em ${e.pl.n}x · +${escX(String(e.pl.juros).replace('.', ','))}%</text>
  <text x="${W - P - 34}" y="${y + 120}" fill="${T.tx}" font-size="54" font-weight="700" text-anchor="end" ${FD}>${e.pagas}/${e.pl.n} <tspan fill="${T.tx3}" font-size="28">pagas</tspan></text>
  <rect x="${P + 34}" y="${y + 168}" width="${W - 2 * P - 68}" height="18" rx="9" fill="${T.ln}"/><rect x="${P + 34}" y="${y + 168}" width="${Math.max(18, (W - 2 * P - 68) * pct)}" height="18" rx="9" fill="${bl ? T.dn : T.up}"/>
  <text x="${P + 34}" y="${y + 214}" fill="${bl ? T.dn : T.tx2}" font-size="20" font-weight="${bl ? 700 : 400}" ${FT}>${bl ? `BLOQUEADO — ${escX(fmt(e.valorAtrasado))} atrasado` : e.proxima ? `próxima: ${escX(fmt(e.proxima.falta))} em ${escX(dataBR(e.proxima.vence))}` : 'tudo pago'}</text>`;
  y += 266;
  const cols = 2, gap = 14, tw = (W - 2 * P - gap) / cols, th = 104;
  const cor = { paga: T.up, atrasada: T.dn, parcial: T.ouro, aberta: T.tx3 };
  const rot = { paga: 'paga', atrasada: 'atrasada', parcial: 'parcial', aberta: 'em aberto' };
  e.parcelas.forEach((p, i) => {
    const x = P + (i % cols) * (tw + gap), yy = y + Math.floor(i / cols) * (th + gap), c = cor[p.st];
    corpo += `<rect x="${x}" y="${yy}" width="${tw}" height="${th}" rx="20" fill="${T.pn}" stroke="${c}" stroke-opacity="${p.st === 'aberta' ? .3 : .6}"/>
    <rect x="${x}" y="${yy}" width="8" height="${th}" rx="4" fill="${c}"/>
    <text x="${x + 30}" y="${yy + 44}" fill="${T.tx3}" font-size="22" font-weight="700" ${FD}>${String(p.n).padStart(2, '0')}</text>
    <text x="${x + 74}" y="${yy + 46}" fill="${T.tx}" font-size="32" font-weight="700" ${FD}>${escX(fmt(p.devido))}</text>
    <text x="${x + 74}" y="${yy + 80}" fill="${T.tx2}" font-size="19" ${FT}>${p.st === 'paga' ? 'paga' : (p.st === 'atrasada' ? 'venceu ' : 'vence ') + escX(dataBR(p.vence))}</text>
    <text x="${x + tw - 22}" y="${yy + 46}" fill="${c}" font-size="22" font-weight="700" text-anchor="end" ${FD}>${rot[p.st]}</text>
    ${p.extra ? `<text x="${x + tw - 22}" y="${yy + 80}" fill="${T.dn}" font-size="18" text-anchor="end" ${FT}>+${escX(ab(p.extra))} atraso</text>` : ''}`;
  });
  y += Math.ceil(e.parcelas.length / cols) * (th + gap) + 20;
  const H = y + 70;
  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${fundo(W, H)}${cabecalho(W, 'Carnê do empréstimo', `${String(nome).slice(0, 30)} · ${ECO.VIS.agoraBR()}`)}${corpo}${rodape(W, H)}</svg>`);
}

/* ======================= RELÓGIO ======================= */
export function iniciar() {
  if (global.__astaParcIniciado) return; global.__astaParcIniciado = true;
  const tique = async () => {
    try {
      const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy(); const c = cfg(); const sock = global.__nazunaSock;
      const avisos = []; let mudou = false;
      for (const [id, u] of Object.entries(econ.users || {})) {
        if (!temPlano(u)) continue;
        const r = cobrarAuto(u, econ); if (r) { mudou = true; avisos.push([id, u, r]); }
        const l = precisaLembrete(u); if (l) { mudou = true; if (l.falta > 0) avisos.push([id, u, { lembrete: l }]); }
        if (atualizar(u)) mudou = true;
      }
      if (mudou) ECO.comContexto({ cmd: 'pagarparcela', porNome: 'Cobrança automática' }, () => DBm.saveEconomy(econ));
      if (!sock?.user) return;
      const P = global.__astaPrefixoAtual || '.';
      for (const [id, u, r] of avisos) {
        const tag = `@${String(id).split('@')[0]}`; let txt;
        if (r.lembrete) txt = `⏰ *PARCELA VENCENDO*\n\nA parcela ${r.lembrete.p.n} (*${fmt(r.lembrete.p.falta)}*) vence ${dataBR(r.lembrete.p.vence)}.\nVocê tem ${fmt(r.lembrete.tem)} — faltam *${fmt(r.lembrete.falta)}*.\n\nSe não tiver saldo no vencimento, seus comandos ficam bloqueados até pagar.\n💡 ${P}trabalhar · ${P}parcelas`;
        else if (r.quitou) txt = `🎉 *EMPRÉSTIMO QUITADO!*\n\nA cobrança automática pagou a última parcela (${fmt(r.tirou + r.fiadorPagou)}). Nome limpo!`;
        else if (r.bloqueou) txt = textoBloqueio(u, P);
        else if (r.pagasNovas > 0 || r.tirou > 0) txt = `🤖 *COBRANÇA AUTOMÁTICA*\n\nTirei *${fmt(r.tirou)}* da sua carteira${c.cobrarDoBanco ? '/banco' : ''}${r.fiadorPagou ? ` e *${fmt(r.fiadorPagou)}* do seu fiador` : ''} para a parcela do empréstimo.\n📊 Pagas: ${r.e.pagas}/${r.e.pl.n} · falta ${fmt(r.e.resta)}${r.desbloqueou ? '\n✅ *Desbloqueado!* Seus comandos voltaram.' : r.bloqueado ? `\n🚫 Ainda falta ${fmt(r.e.valorAtrasado)} atrasado — continua bloqueado.` : ''}`;
        else if (r.desbloqueou) txt = '✅ *Desbloqueado!* Suas parcelas atrasadas foram pagas.';
        if (!txt) continue;
        if (c.avisarPv) await sock.sendMessage(id, { text: txt }).catch(() => { });
        const gid = u.divida?.plano?.gid || r.e?.pl?.gid;
        if (c.avisarGrupo && gid && (r.bloqueou || r.quitou)) await sock.sendMessage(gid, { text: r.quitou ? `🎉 ${tag} quitou o empréstimo!` : `🚫 ${tag} está *bloqueado* por parcela atrasada do empréstimo (${fmt(r.e?.valorAtrasado || 0)}).\n💳 ${P}pagarparcela`, mentions: [id] }).catch(() => { });
        if (r.fiadorPagou && u.divida?.plano?.fiador) await sock.sendMessage(u.divida.plano.fiador, { text: `🤝 *VOCÊ PAGOU COMO FIADOR*\n\nTirei ${fmt(r.fiadorPagou)} seus para a parcela atrasada de ${tag}.` , mentions: [id] }).catch(() => { });
      }
    } catch (e) { console.error('[PARCELAS]', e.message); }
  };
  setTimeout(tique, 20e3).unref?.(); const t = setInterval(tique, 120e3); t.unref?.();
}
