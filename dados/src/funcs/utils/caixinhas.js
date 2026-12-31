/**
 * ★彡 ASTA MD 彡★ — CAIXINHAS
 * Guardar dinheiro com nome e meta ("Subir a empresa", "Reserva"...). O dinheiro fica DENTRO da poupança
 * (conta no patrimônio e rende os juros dela): cada caixinha é uma parte separada com nome.
 * Os juros que a poupança rende são divididos entre as caixinhas na proporção do que cada uma guarda.
 */
import * as FIN from './financas.js';

const MAX = 8;
const L = (u) => (Array.isArray(u.caixinhas) ? u.caixinhas : (u.caixinhas = []));
const soma = (l) => l.reduce((a, c) => a + (Number(c.valor) || 0), 0);
const limpaNome = (s) => String(s || '').replace(/[\p{C}*_~`<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 28);
/** acerta as caixinhas com a poupança: reparte os juros novos e, se a pessoa tirou da poupança pelo WhatsApp, diminui junto */
function sync(u) {
  const p = FIN.poupanca(u), l = L(u), R = Number(p.rendeu) || 0;
  if (u.cxRef == null || u.cxRef > R) u.cxRef = R;
  const d = R - u.cxRef, s = soma(l);
  if (d > 0 && s > 0) { const antes = Math.max(1, p.valor - d), parte = d * Math.min(1, s / antes); for (const c of l) c.valor = (Number(c.valor) || 0) + parte * (Number(c.valor) || 0) / s; }
  u.cxRef = R;
  const s2 = soma(l); if (s2 > p.valor) { const f = p.valor > 0 ? p.valor / s2 : 0; for (const c of l) c.valor = (Number(c.valor) || 0) * f; }
  return p;
}
const acha = (u, id) => { const c = L(u).find(x => x.id === String(id || '')); if (!c) throw new Error('Caixinha não encontrada. Atualize a página.'); return c; };
export function lista(u) { sync(u); return L(u).map(c => ({ id: c.id, nome: c.nome, meta: Number(c.meta) || 0, valor: Math.floor(Number(c.valor) || 0), criada: c.criada || 0 })); }
export const total = (u) => lista(u).reduce((a, c) => a + c.valor, 0);
export function criar(u, nome, meta = 0) {
  const l = L(u); if (l.length >= MAX) throw new Error(`Você já tem ${MAX} caixinhas. Apague uma para criar outra.`);
  const n = limpaNome(nome); if (n.length < 2) throw new Error('Dê um nome para a caixinha.');
  if (l.some(c => c.nome.toLowerCase() === n.toLowerCase())) throw new Error('Já existe uma caixinha com esse nome.');
  const c = { id: Math.random().toString(36).slice(2, 8), nome: n, meta: Math.max(0, Math.floor(Number(meta) || 0)), valor: 0, criada: Date.now() }; l.push(c); return c;
}
export function guardar(u, id, v) { sync(u); const c = acha(u, id); FIN.poupancaDepositar(u, v); c.valor = (Number(c.valor) || 0) + v; return { c, valor: v }; }
export function tirar(u, id, v) {
  sync(u); const c = acha(u, id); const tem = Math.floor(Number(c.valor) || 0); if (tem < 1) throw new Error('Essa caixinha está vazia.');
  const r = FIN.poupancaSacar(u, Math.min(v, tem)); c.valor = Math.max(0, (Number(c.valor) || 0) - r.sacado); if (c.valor < 1) c.valor = 0; return { c, valor: r.sacado };
}
export function editar(u, id, { nome, meta } = {}) {
  const c = acha(u, id); if (nome != null && nome !== '') { const n = limpaNome(nome); if (n.length < 2) throw new Error('Dê um nome para a caixinha.'); c.nome = n; }
  if (meta != null && meta !== '') c.meta = Math.max(0, Math.floor(Number(meta) || 0)); return c;
}
export function apagar(u, id) {
  sync(u); const c = acha(u, id), tem = Math.floor(Number(c.valor) || 0); let volta = 0;
  if (tem >= 1) volta = FIN.poupancaSacar(u, tem).sacado;
  u.caixinhas = L(u).filter(x => x !== c); return { nome: c.nome, volta };
}
