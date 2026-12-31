/**
 * ★彡 ASTA MD 彡★ — relatórios dos robôs fáceis de ler
 * Pega a lista do que o robô/gestor fez e devolve em blocos: resultado, o que comprou, o que vendeu
 * (com o motivo em português simples) e o que mais ele cuidou. Ações repetidas viram uma linha só.
 */
import * as ECO from './economiaPro.js';
import { plurais } from './clareza.js';

const EMO = /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B05}-\u{2B55}\u{231A}-\u{23FF}](?:\u{FE0F})?(?:\u{200D}[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}](?:\u{FE0F})?)*)/gu;
const UNI = '(?:\\s*(?:mil|milhões|milhão|bilhões|bilhão|trilhões|trilhão|quatrilhões|quatrilhão|quintilhões|quintilhão|mi|bi|tri|k)\\b)?';
const V = `[+-]?\\d[\\d.,]*${UNI}`;
const VAL = new RegExp(`(${V})(?![\\w%])`, 'gi');
export const semEmoji = (t) => String(t || '').replace(EMO, '').replace(/₿\s*/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\(\s*\)/g, '').trim();
const ab = (v) => ECO.abrev(Math.round(v));
const lerV = (s) => { s = String(s || '').trim().replace(/[.,]$/, ''); const n = ECO.lerValor(s.replace(/^[+-]/, ''), 0); return Number.isFinite(n) ? (s.startsWith('-') ? -n : n) : 0; };
const vezes = (n) => `${n} ${n === 1 ? 'vez' : 'vezes'}`;
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;

/* motivos antigos (de antes da v10.92) em português simples */
const motivoClaro = (m, perdeu) => {
  m = String(m || '').replace(/\s*·\s*seguro devolveu.*$/i, '').trim(); let x;
  if ((x = m.match(/^travou o lucro: caiu -?([\d,.]+%)/i))) return perdeu ? `o preço caiu ${x[1]} depois de subir` : `garantiu o lucro quando o preço começou a cair`;
  if ((x = m.match(/^stop[^(]*\(-?([\d,.]+%)\)/i))) return `o preço caiu ${x[1]} e ele vendeu para não perder mais`;
  if ((x = m.match(/^lucro garantido \(\+?([\d,.]+%)\)/i))) return `subiu ${x[1]} e ele garantiu parte do lucro`;
  if (/^tendência de queda/i.test(m)) return 'o preço está em queda'; if (/^começou a cair/i.test(m)) return 'começou a cair e ele vendeu metade'; if (/^proteção: mercado/i.test(m)) return 'o mercado todo está caindo';
  return m;
};
/** entende uma ação: { tipo: compra|venda|coleta|outro, nome, valor, lucro, seguro, motivo, empresa, txt } */
export function entender(bruto) {
  let t = semEmoji(bruto), empresa = ''; const e = t.match(/^\[([^\]]+)\]\s*/); if (e) { empresa = e[1]; t = t.slice(e[0].length).trim(); }
  const base = { empresa, txt: t }; let m;
  if ((m = t.match(new RegExp(`^Comprou ([^:]+): (${V})`, 'i')))) return { ...base, tipo: 'compra', nome: m[1].trim(), valor: lerV(m[2]) };
  if ((m = t.match(new RegExp(`^Compra na queda: (.+?) caiu .*comprou (${V})`, 'i')))) return { ...base, tipo: 'compra', nome: m[1].trim(), valor: lerV(m[2]) };
  if ((m = t.match(new RegExp(`^(?:Aporte do dia:|Aplicou) (${V}) em (?!num? )([^(]+)`, 'i')))) return { ...base, tipo: 'compra', nome: m[2].trim(), valor: lerV(m[1]) };
  if (!/^Vendeu \d+ cota/i.test(t) && (m = t.match(new RegExp(`^Vendeu (.+?) por (${V})\\s*(?:\\((${V})\\)|: (sem lucro nem perda|(?:lucro|perda) de (${V})))`, 'i')))) {
    const lucro = m[3] ? lerV(m[3]) : /^perda/i.test(m[4]) ? -lerV(m[5]) : m[5] ? lerV(m[5]) : 0; const s = t.match(new RegExp(`seguro devolveu (${V})`, 'i')); const mo = t.match(/Motivo: (.+?)(?:\.\s+O seguro.*)?$/i) || t.match(/\) — (.+)$/);
    return { ...base, tipo: 'venda', nome: m[1].trim(), valor: lerV(m[2]), lucro, seguro: s ? lerV(s[1]) : 0, motivo: motivoClaro(mo?.[1], lucro < 0) };
  }
  if ((m = t.match(new RegExp(`^Coletou (${V})(?: (?:do caixa|e guardou no banco))*(?:\\s*\\((?:imposto|já descontado o imposto de) (${V})\\))?(.*)$`, 'i'))) && !/alugu|empresa\(s\)|do caixa de/i.test(t)) return { ...base, tipo: 'coleta', valor: lerV(m[1]), imposto: m[2] ? lerV(m[2]) : 0, banco: /banco/.test(t) };
  return { ...base, tipo: 'outro' };
}

/** frases repetidas viram uma só, com o total */
export function linhas(lista, max = 8) {
  const G = new Map();
  for (const bruto of lista || []) {
    const t = semEmoji(bruto); if (!t) continue; const nums = [...t.replace(/\([^)]*\)/g, '').matchAll(VAL)].map(m => m[1]).filter(x => /\d/.test(x));
    const modelo = t.replace(/\([^)]*\)/g, '').replace(VAL, '#').replace(/[+-]?\d[\d.,]*\s*%/g, '#').replace(/\s{2,}/g, ' ').trim();
    const g = G.get(modelo) || { n: 0, total: 0, ultimo: t }; g.n++; g.ultimo = t; if (nums[0]) g.total += Math.abs(lerV(nums[0])); G.set(modelo, g);
  }
  const out = [...G.entries()].map(([mod, g]) => {
    if (g.n === 1) return plurais(g.ultimo).replace(/\s—\s/g, ': ');
    const um = (mod.match(/#/g) || []).length; if (um === 1 && g.total) { let feita = false; return plurais(mod.replace('#', () => { feita = true; return ab(g.total); })).replace(/\s—\s/g, ': ') + (feita ? ` (somando ${vezes(g.n)})` : ''); }
    return `${plurais(g.ultimo).replace(/\s—\s/g, ': ')} (${vezes(g.n)}, esta foi a última)`;
  });
  const resto = out.length - max; return resto > 0 ? [...out.slice(0, max), `e mais ${resto} ${resto === 1 ? 'ação' : 'ações'}`] : out;
}

const juntar = (l) => { const M = new Map(); for (const x of l) { const g = M.get(x.nome) || { nome: x.nome, n: 0, valor: 0, lucro: 0, seguro: 0, motivo: '' }; g.n++; g.valor += x.valor; g.lucro += x.lucro || 0; g.seguro += x.seguro || 0; g.motivo = x.motivo || g.motivo; M.set(x.nome, g); } return [...M.values()].sort((a, b) => b.valor - a.valor); };
const cortar = (l, max, nome) => l.length > max + 1 ? [...l.slice(0, max), `• e mais ${l.length - max} ${nome}`] : l;
/** o que sobrou de lucro ou perda numa venda, já com o seguro */
const saldoVenda = (g) => { const r = g.lucro + g.seguro; if (Math.abs(r) < 1) return g.seguro > 0 ? 'sem perda (o seguro cobriu)' : 'sem lucro nem perda'; return r > 0 ? `lucro de ${ab(r)}` : `perda de ${ab(-r)}${g.seguro > 0 ? ' (o seguro cobriu uma parte)' : ''}`; };

/** relatório em blocos. curto: no máximo 4 itens por bloco */
export function relatorio(lista, { max = 5 } = {}) {
  const L = (lista || []).map(entender); const C = L.filter(x => x.tipo === 'compra'), Vd = L.filter(x => x.tipo === 'venda'), K = L.filter(x => x.tipo === 'coleta'), O = L.filter(x => x.tipo === 'outro'); const b = [];
  if (Vd.length) { const luc = Vd.reduce((a, x) => a + x.lucro, 0), seg = Vd.reduce((a, x) => a + x.seguro, 0), r = luc + seg; b.push(Math.abs(r) < 1 ? `➖ *Resultado: empate*${seg > 0 ? `\nAs vendas perderam ${ab(seg)}, mas o seguro devolveu tudo.` : ''}` : `${r > 0 ? '🟢' : '🔴'} *Resultado: ${r > 0 ? 'lucro' : 'perda'} de ${ab(Math.abs(r))}*${seg > 0 ? `\nO seguro devolveu ${ab(seg)}.` : ''}`); }
  if (Vd.length) { const g = juntar(Vd); b.push(`*Vendeu*\n${cortar(g.map(x => `• ${x.nome}: ${ab(x.valor)}, ${saldoVenda(x)}${x.motivo ? `\n  _${cap(x.motivo)}_` : ''}`), max, 'ativos').join('\n')}`); }
  if (C.length) { const g = juntar(C), tot = C.reduce((a, x) => a + x.valor, 0); b.push(`*Comprou* (total ${ab(tot)})\n${cortar(g.map(x => `• ${x.nome}: ${ab(x.valor)}${x.n > 1 ? ` em ${x.n} compras` : ''}`), max, 'ativos').join('\n')}`); }
  if (K.length) { const tot = K.reduce((a, x) => a + x.valor, 0), imp = K.reduce((a, x) => a + x.imposto, 0), emps = new Set(K.map(x => x.empresa)).size; b.push(`*Recebeu das empresas*\n• ${ab(tot)} do caixa${emps > 1 ? ` de ${emps} empresas` : ''}${K.every(x => x.banco) ? ', guardado no banco' : ''}${imp > 0 ? `\n• ${ab(imp)} já pagos de imposto` : ''}`); }
  if (O.length) { const ls = linhas(O.map(x => (x.empresa ? `${x.empresa}: ` : '') + x.txt), max + 1); b.push(`*${b.length ? 'Também fez' : 'O que fez'}*\n${ls.map(x => `• ${cap(x)}`).join('\n')}`); }
  return b.join('\n\n');
}
/** uma linha: "12 compras, 6 vendas" */
export function placar(lista) { const L = (lista || []).map(entender); const c = L.filter(x => x.tipo === 'compra').length, v = L.filter(x => x.tipo === 'venda').length, o = L.length - c - v; return [c && `${c} ${c === 1 ? 'compra' : 'compras'}`, v && `${v} ${v === 1 ? 'venda' : 'vendas'}`, o && `${o} ${o === 1 ? 'outra ação' : 'outras ações'}`].filter(Boolean).join(', '); }

/** mensagem completa de resumo para o privado */
export function resumoPv(titulo, lista, { desde = null, rodape = '', sub = '' } = {}) {
  const hm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return `*${titulo}*${sub ? `\n${sub}` : ''}${desde ? `\n_Das ${hm(desde)} às ${hm(Date.now())}_` : ''}\n\n${relatorio(lista)}${rodape ? `\n\n${rodape}` : ''}`;
}
