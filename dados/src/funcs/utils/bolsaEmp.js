/**
 * ★彡 ASTA MD 彡★ — BOLSA DAS EMPRESAS DOS JOGADORES (v10.82)
 * Em cima das cotas que já existiam (100 cotas por empresa, o dono fica com pelo menos 51):
 *  - código de negociação (ticker) para cada empresa: LANC3, PADA3…
 *  - "humor" do mercado: o preço segue o valor justo × sentimento (lucro crescendo, procura, greve, sinistro, leilão…)
 *    e um pouco de sobe-e-desce natural, sempre limitado a 20% por dia;
 *  - indicadores: variação 24 h e 7 dias, valor de mercado, "a cota se paga em X dias", dividend yield, volume;
 *  - últimos negócios, dividendos pagos, maiores acionistas, notícias;
 *  - alertas de preço e ordens automáticas de compra/venda (executadas pelo tick a cada minuto).
 */
import * as EMP from './empresas.js';
import * as ECO from './economiaPro.js';

const DIA = 864e5;
const ab = (v) => ECO.abrev(Math.round(Number(v) || 0));
const pct = (v) => `${v > 0 ? '+' : ''}${(Number(v) || 0).toFixed(2).replace('.', ',')}%`;

/* ===================== códigos (tickers) ===================== */
const limpa = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const IGNORA = new Set(['DE', 'DA', 'DO', 'DAS', 'DOS', 'E', 'A', 'O', 'THE']);
function sugerirTicker(e) {
  const pal = String(e.nome || '').split(/\s+/).map(limpa).filter(p => p && !IGNORA.has(p));
  let base = pal.length >= 2 ? (pal[0].slice(0, 2) + pal[1].slice(0, 2)) : (pal[0] || limpa(EMP.TIPOS[e.tipo]?.nome) || 'EMPR').slice(0, 4);
  base = (base + 'XXXX').slice(0, 4); return base;
}
/** todas as empresas na bolsa (só a principal de cada dono pode ter cotas) */
export function naBolsa(econ) { const l = []; for (const [did, u] of Object.entries(econ?.users || {})) for (const e of EMP.todasDe(u)) { if (e?.acoes && EMP.TIPOS[e.tipo]) l.push({ donoId: EMP.chaveEmp(did, u, e), dono: did, u, e }); } return l; }
/** garante um código único para cada empresa na bolsa */
export function garantirTickers(econ) {
  const l = naBolsa(econ); const usados = new Set(l.map(x => x.e.acoes.ticker).filter(Boolean)); let mudou = false;
  for (const { e } of l) { if (e.acoes.ticker) continue; const b = sugerirTicker(e); let t = b + '3', n = 4; while (usados.has(t)) t = b + (n++ > 11 ? n : n); usados.add(t); e.acoes.ticker = t; mudou = true; }
  return mudou;
}
/** acha a empresa pelo código (LANC3), pelo começo do nome ou pelo id do dono */
export function achar(econ, txt) {
  garantirTickers(econ); const t = String(txt || '').trim(); if (!t) return null; const T = limpa(t) + (t.match(/\d+$/)?.[0] || '');
  const l = naBolsa(econ);
  return l.find(x => x.donoId === t) || l.find(x => x.e.acoes.ticker === t.toUpperCase()) || l.find(x => x.e.acoes.ticker === T) || l.find(x => limpa(x.e.nome).startsWith(limpa(t)) && limpa(t).length >= 3) || null;
}

/* ===================== humor do mercado ===================== */
/** fator (0,6 a 1,5) que multiplica o valor justo, com os motivos em português */
export function sentimento(e, u) {
  const a = e.acoes || {}; const ag = Date.now(); let f = 1; const mot = [];
  const lh = EMP.lucroHora(e); const ref = Number(a.lucroRef) || lh; const r = ref > 0 ? lh / ref : 1;
  if (r > 1.05) { const d = Math.min(0.2, (r - 1) * 0.5); f += d; mot.push(['lucro crescendo', d]); } else if (r < 0.95) { const d = Math.max(-0.15, (r - 1) * 0.5); f += d; mot.push(['lucro caindo', d]); }
  const neg = (a.neg || []).filter(n => n[0] > ag - DIA); const liq = neg.reduce((s, n) => s + (n[1] === 'venda' ? -n[2] : n[2]), 0);
  if (liq) { const d = Math.max(-0.1, Math.min(0.1, liq * 0.01)); f += d; mot.push([d > 0 ? 'muita procura' : 'muita gente vendendo', d]); }
  const y = yield7d(e); if (y > 1) { const d = Math.min(0.08, y * 0.02); f += d; mot.push(['paga bons dividendos', d]); }
  if (e.greve) { f -= 0.12; mot.push(['equipe em greve', -0.12]); }
  if ((e.sinistroEm || 0) > ag - DIA) { f -= 0.08; mot.push(['sofreu um imprevisto', -0.08]); }
  if (e.leilao) { f -= 0.25; mot.push(['está em leilão', -0.25]); }
  if (u?.divida?.negativado) { f -= 0.15; mot.push(['dono com o nome sujo', -0.15]); }
  if ((e.paradoAte || 0) > ag || (e.criseAte || 0) > ag) { f -= 0.1; mot.push(['parada ou em crise', -0.1]); }
  const bo = Object.values(e.boosts || {}).filter(b => b?.ate > ag && b.pct > 0).length; if (bo) { const d = Math.min(0.06, bo * 0.03); f += d; mot.push(['campanha ativa', d]); }
  const fr = (e.franquias || []).length; if (fr) { const d = Math.min(0.05, fr * 0.01); f += d; mot.push([`${fr} franquia(s)`, d]); }
  if (u?.gestor?.plano && u.gestor.ate > ag) { f += 0.03; mot.push(['tem gestor de IA', 0.03]); }
  if (e.socorroBC?.valor > 0) { f -= 0.05; mot.push(['devendo socorro ao ASTABANK', -0.05]); }
  return { f: Math.min(1.5, Math.max(0.6, f)), mot: mot.sort((x, y2) => Math.abs(y2[1]) - Math.abs(x[1])) };
}
export const humorTxt = (f) => f >= 1.15 ? 'Otimista' : f >= 1.03 ? 'Positivo' : f > 0.97 ? 'Neutro' : f > 0.85 ? 'Cauteloso' : 'Pessimista';

/* ===================== indicadores ===================== */
export function yield7d(e) { const a = e.acoes || {}; const p = Number(a.preco) || EMP.valorJustoCota(e); const s = (a.divs || []).filter(d => d[0] > Date.now() - 7 * DIA).reduce((x, d) => x + d[1], 0); return p > 0 ? s / p * 100 : 0; }
const varDe = (h, p, ms) => { const ant = [...(h || [])].reverse().find(x => x[0] <= Date.now() - ms) || (h || [])[0]; return ant && ant[1] ? (p / ant[1] - 1) * 100 : 0; };
/** diminui a quantidade de pontos sem perder o começo nem o fim do período */
export const afinar = (h, n) => { if (h.length <= n) return h; const p = (h.length - 1) / (n - 1); return Array.from({ length: n }, (_, i) => h[Math.round(i * p)]); };
export function indicadores(x) {
  const { e, u, donoId } = x; EMP.atualizar(e); const a = e.acoes; const p = EMP.precoCota(e); const justo = EMP.valorJustoCota(e); const lh = EMP.lucroHora(e);
  const lucroDiaCota = lh * 24 / 100; const neg24 = (a.neg || []).filter(n => n[0] > Date.now() - DIA); const s = sentimento(e, u);
  const donos = Object.entries(a.donos || {}).sort((q1, q2) => q2[1] - q1[1]); const ofertas = (a.ofertas || []).slice().sort((o1, o2) => o1.preco - o2.preco);
  return {
    donoId, ticker: a.ticker, nome: e.nome, tipo: e.tipo, emoji: EMP.TIPOS[e.tipo]?.emoji || '🏢', tipoNome: EMP.TIPOS[e.tipo]?.nome || e.tipo, nivel: e.nivel || 1, banco: EMP.ehBanco(e),
    preco: p, justo, desconto: justo ? (p / justo - 1) * 100 : 0, var24h: varDe(a.hist, p, DIA), var7d: varDe(a.hist, p, 7 * DIA), valorMercado: p * 100,
    lucroHora: lh, pagaEmDias: lucroDiaCota > 0 ? p / lucroDiaCota : null, yield7d: yield7d(e), divTotal: a.divTotal || 0, divs: (a.divs || []).slice(-10),
    volume24h: neg24.reduce((t, n) => t + n[2] * n[3], 0), negocios24h: neg24.length, neg: (a.neg || []).slice(-8).reverse(),
    aVenda: a.aVenda || 0, noMercado: EMP.cotasNoMercado(e), socios: donos.length, donos: donos.slice(0, 5), ofertas: ofertas.slice(0, 5), nOfertas: ofertas.length,
    humor: s.f, humorTxt: humorTxt(s.f), motivos: s.mot.slice(0, 4), hist: afinar(a.hist || [], 140), ipo: a.ipo || null
  };
}
export function lista(econ) { garantirTickers(econ); return naBolsa(econ).map(indicadores).sort((x, y) => y.valorMercado - x.valorMercado); }
/** índice das empresas: média da variação de 24 h ponderada pelo valor de mercado */
export function indiceEmp(l) { const tot = l.reduce((s, x) => s + x.valorMercado, 0) || 1; return l.reduce((s, x) => s + x.var24h * x.valorMercado / tot, 0); }

/* ===================== notícias ===================== */
export function noticia(econ, txt, tk = null) { econ.noticiasEmp = [...(econ.noticiasEmp || []), { t: Date.now(), txt, tk }].slice(-40); }
export const noticias = (econ, n = 8) => [...(econ?.noticiasEmp || [])].reverse().slice(0, n);

/* ===================== alertas e ordens ===================== */
export function criarAlerta(econ, id, x, alvo) {
  alvo = Math.round(Number(alvo) || 0); if (!(alvo > 0)) throw new Error('Diga o preço do alerta.');
  const p = EMP.precoCota(x.e); const l = (econ.alertasCota = econ.alertasCota || []); if (l.filter(a => a.id === id).length >= 10) throw new Error('Você já tem 10 alertas. Apague algum antes.');
  const a = { id, tk: x.e.acoes.ticker, alvo, dir: alvo >= p ? 'sobe' : 'cai', t: Date.now() }; l.push(a); return { ...a, atual: p };
}
export const alertasDe = (econ, id) => (econ?.alertasCota || []).filter(a => a.id === id);
export function apagarAlerta(econ, id, n) { const meus = alertasDe(econ, id); const a = meus[n - 1]; if (!a) throw new Error('Alerta não encontrado.'); econ.alertasCota = econ.alertasCota.filter(z => z !== a); return a; }
export function criarOrdem(econ, id, tipo, x, qtd, limite) {
  qtd = Math.floor(Number(qtd) || 0); limite = Math.round(Number(limite) || 0); if (!(qtd >= 1)) throw new Error('Diga quantas cotas.'); if (!(limite > 0)) throw new Error('Diga o preço limite.');
  if (!['compra', 'venda'].includes(tipo)) throw new Error('Use compra ou venda.');
  if (tipo === 'venda' && (x.e.acoes.donos?.[id] || 0) < qtd) throw new Error(`Você tem ${x.e.acoes.donos?.[id] || 0} cota(s) dessa empresa.`);
  if (tipo === 'compra' && EMP.donoIdDe(x.donoId) === id) throw new Error('A empresa é sua.');
  const l = (econ.ordensCota = econ.ordensCota || []); if (l.filter(o => o.id === id).length >= 10) throw new Error('Você já tem 10 ordens abertas.');
  const o = { id, tipo, tk: x.e.acoes.ticker, qtd, limite, t: Date.now(), ate: Date.now() + 7 * DIA }; l.push(o); return o;
}
export const ordensDe = (econ, id) => (econ?.ordensCota || []).filter(o => o.id === id);
export function cancelarOrdem(econ, id, n) { const o = ordensDe(econ, id)[n - 1]; if (!o) throw new Error('Ordem não encontrada.'); econ.ordensCota = econ.ordensCota.filter(z => z !== o); return o; }

/** executa uma ordem se der (compra: das cotas à venda da empresa ou da oferta mais barata até o limite; venda: de volta para a empresa) */
function executar(econ, o) {
  const x = achar(econ, o.tk); if (!x) return { fim: true, msg: `A ordem de ${o.tipo} de ${o.tk} foi cancelada: a empresa saiu da bolsa.` };
  const u = econ.users[o.id]; if (!u) return { fim: true }; const p = EMP.precoCota(x.e);
  try {
    if (o.tipo === 'compra') {
      let feito = 0, gasto = 0;
      if (p <= o.limite && (x.e.acoes.aVenda || 0) > 0) { const q = Math.min(o.qtd, x.e.acoes.aVenda, Math.floor((u.wallet || 0) / p)); if (q > 0) { const r = EMP.comprarCota(u, o.id, x.u, q, x.donoId); feito += q; gasto += r.total; } }
      for (const of of (x.e.acoes.ofertas || []).slice().sort((a1, a2) => a1.preco - a2.preco)) { if (feito >= o.qtd || of.preco > o.limite || of.vendedor === o.id) continue; const q = Math.min(o.qtd - feito, of.qtd, Math.floor((u.wallet || 0) / of.preco)); if (q > 0) { const r = EMP.comprarOferta(econ, of.id, u, o.id, q); feito += q; gasto += r.total; } }
      if (!feito) return null; o.qtd -= feito;
      return { fim: o.qtd <= 0, msg: `✅ *Ordem executada:* comprou ${feito} cota(s) da ${x.e.nome} (${x.e.acoes.ticker}) por ${ECO.fmt(gasto)}${o.qtd > 0 ? ` · faltam ${o.qtd}` : ''}.` };
    }
    if (p < o.limite) return null; const tem = x.e.acoes.donos?.[o.id] || 0; const q = Math.min(o.qtd, tem); if (!q) return { fim: true, msg: `A ordem de venda de ${o.tk} acabou: você não tem mais cotas.` };
    const r = EMP.venderCota(u, o.id, x.u, q, x.donoId); o.qtd -= q;
    return { fim: o.qtd <= 0, msg: `✅ *Ordem executada:* vendeu ${q} cota(s) da ${x.e.nome} (${x.e.acoes.ticker}) e recebeu ${ECO.fmt(r.liquido)}.` };
  } catch { return null; } // sem caixa ou sem dinheiro: tenta no próximo minuto
}

/** a inflação muda o valor de todas as empresas na mesma hora: isso não é mercado, então o preço e o gráfico são corrigidos juntos */
function semInflacao(econ, l) {
  const ix = ECO.indice(); if (!(ix > 0)) return;
  if (!econ.idxCotas) { for (const { e } of l) for (const p of e.acoes.hist || []) p[1] = +(p[1] * ix / ECO.idxEm(p[0])).toFixed(2); econ.idxCotas = ix; return; } // 1ª vez: tira do gráfico antigo a inflação que entrou nele
  const f = ix / econ.idxCotas; if (Math.abs(f - 1) < 1e-6) return; econ.idxCotas = ix;
  for (const { e } of l) { const a = e.acoes; if (a.preco) a.preco *= f; if (a.lucroRef) a.lucroRef *= f; for (const p of a.hist || []) p[1] = +(p[1] * f).toFixed(2); }
}
/* ===================== tick (a cada minuto, junto com o extrasEmp) ===================== */
export function tick(econ) {
  const av = []; const ag = Date.now(); garantirTickers(econ); const todas = naBolsa(econ); semInflacao(econ, todas); try { global.__astaIaBolsaEmp ? global.__astaIaBolsaEmp(todas) : import('./iaBolsa.js').then(m => { global.__astaIaBolsaEmp = m.empresas; }).catch(() => { }); } catch (e) { console.error('[IA BOLSA] empresas', e.message); }
  for (const x of todas) {
    const a = x.e.acoes; EMP.atualizar(x.e);
    if (!a.lucroRef || ag - (a.lucroRefEm || 0) > DIA) { a.lucroRef = EMP.lucroHora(x.e); a.lucroRefEm = ag; }
    a.sent = sentimento(x.e, x.u).f;
    if (ag - (a.ruidoEm || 0) > 36e5) { a.ruidoEm = ag; a.ruido = Math.max(-0.06, Math.min(0.06, (Number(a.ruido) || 0) * 0.7 + (Math.random() - 0.5) * 0.03)); } // sobe-e-desce natural, devagar
    const p = EMP.precoCota(x.e);
    EMP.ponto(x.e, p); delete a.histHora;
    // notícia quando mexe muito no dia (1 por empresa por dia)
    const v = varDe(a.hist, p, DIA); const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
    if (Math.abs(v) >= 8 && a.noticiaDia !== hoje) { a.noticiaDia = hoje; const m = sentimento(x.e, x.u).mot[0]; noticia(econ, `${a.ticker} ${v > 0 ? 'dispara' : 'despenca'} ${pct(v)} em 24 h${m ? ` (${m[0]})` : ''}`, a.ticker); }
  }
  // alertas de preço
  const fic = [];
  for (const al of econ.alertasCota || []) { const x = achar(econ, al.tk); if (!x) continue; const p = EMP.precoCota(x.e); if ((al.dir === 'sobe' && p >= al.alvo) || (al.dir === 'cai' && p <= al.alvo)) av.push([al.id, `🔔 *ALERTA DE PREÇO*\n\n${x.e.nome} (${al.tk}) ${al.dir === 'sobe' ? 'subiu para' : 'caiu para'} *${ECO.fmt(p)}* por cota (seu alerta: ${ECO.fmt(al.alvo)}).\nComprar: .comprarcota ${al.tk} · Vender: .vendercota ${al.tk}`]); else fic.push(al); }
  if (econ.alertasCota) econ.alertasCota = fic;
  // ordens automáticas
  const resto = [];
  for (const o of econ.ordensCota || []) { if (o.ate < ag) { av.push([o.id, `⌛ Sua ordem de ${o.tipo} de ${o.tk} venceu (7 dias) sem executar.`]); continue; } const r = executar(econ, o); if (r?.msg) av.push([o.id, r.msg]); if (!r?.fim) resto.push(o); }
  if (econ.ordensCota) econ.ordensCota = resto;
  return av;
}
