/**
 * ★彡 ASTA MD 彡★ — PEDIR MAIS LIMITE (cartão e empréstimo)
 * A pessoa pede pelo site; o banco analisa na hora pelo score e pelo nome limpo.
 * Aprovado: o limite sobe uma porcentagem (até +100% no total). Um pedido de cada tipo a cada 24 horas.
 */
const ESPERA = 24 * 36e5, MAX = 100;
const TIPOS = { cartao: 'cartão de crédito', emprestimo: 'empréstimo' };
export const extra = (u, t) => Math.max(0, Math.min(MAX, Number(u?.limExtra?.[t]) || 0));
export const mult = (u, t) => 1 + extra(u, t) / 100;
export function proximo(u, t) { const q = Number(u?.limPedido?.[t]) || 0; return q + ESPERA > Date.now() ? q + ESPERA : 0; }
export function pedir(u, t, score) {
  if (!TIPOS[t]) throw new Error('Escolha cartão ou empréstimo.');
  const prox = proximo(u, t); if (prox) { const h = Math.ceil((prox - Date.now()) / 36e5); throw new Error(`Você já pediu hoje. Pode pedir de novo em ${h} ${h === 1 ? 'hora' : 'horas'}.`); }
  u.limPedido = { ...(u.limPedido || {}), [t]: Date.now() };
  if (u.divida?.negativado || (Number(u.divida?.valor) || 0) > 0) return { ok: false, motivo: 'Você tem dívida em aberto. Pague a dívida e peça de novo amanhã.' };
  if (extra(u, t) >= MAX) return { ok: false, motivo: 'Seu limite já está no máximo que o banco libera.' };
  const pct = score >= 800 ? 50 : score >= 700 ? 35 : score >= 600 ? 25 : score >= 500 ? 15 : 0;
  if (!pct) return { ok: false, motivo: `Seu score é ${score}. O banco aumenta o limite a partir de 500. Pague as contas em dia para o score subir.` };
  const antes = extra(u, t), novo = Math.min(MAX, antes + pct); u.limExtra = { ...(u.limExtra || {}), [t]: novo };
  return { ok: true, pct: novo - antes, total: novo, nome: TIPOS[t] };
}
