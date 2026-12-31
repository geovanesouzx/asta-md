/**
 * ★彡 ASTA MD 彡★ — PERGUNTAS DO BOT (fluxo com botões)
 *
 * Ex.: .investir → botões com os ativos → toca em "Dólar" → o bot pergunta "quanto?" →
 * a PRÓXIMA mensagem dessa pessoa (só dela, só nesse chat) vira o valor: ".investir dolar <resposta>".
 * Mensagens de outras pessoas são ignoradas. "cancelar" desiste. Expira sozinha.
 */
const P = global.__astaPerguntas || (global.__astaPerguntas = new Map());
const chave = (chat, quem) => `${chat}|${String(quem || '').split(':')[0]}`;

/**
 * @param modelo  comando sem o prefixo; "{v}" é trocado pela resposta (se não tiver, a resposta vai no fim)
 * @param opts    { segundos = 120, tipo = 'valor' | 'texto', rotulo }
 */
export function perguntar(chat, quem, modelo, opts = {}) {
  P.set(chave(chat, quem), { modelo: String(modelo), ate: Date.now() + (opts.segundos || 120) * 1000, tipo: opts.tipo || 'valor', rotulo: opts.rotulo || '', max: Number.isFinite(opts.max) ? opts.max : null });
  if (P.size > 2000) { const agora = Date.now(); for (const [k, v] of P) if (v.ate < agora) P.delete(k); }
}
export function pendente(chat, quem) {
  const k = chave(chat, quem), r = P.get(k);
  if (!r) return null;
  if (r.ate < Date.now()) { P.delete(k); return null; }
  return r;
}
export const limpar = (chat, quem) => P.delete(chave(chat, quem));

/** limpa o jeito que a pessoa escreve o valor: "R$ 2.500,00" · "5 mil" · "1 milhão" · "300 moedas" · ".2500" */
export function limparValor(t) {
  return String(t || '').trim().toLowerCase()
    .replace(/^[.!#/]+/, '')                       // digitou com o prefixo (".2500")
    .replace(/^r\$\s*/, '').replace(/^\$\s*/, '')
    .replace(/\s*(moedas?|coins?|reais|real|conto|contos|pila|pilas|dinheiro)$/i, '')
    .replace(/,00$/, '')
    .replace(/\s+/g, '').trim();
}
/**
 * transforma a resposta da pessoa no comando completo.
 * Devolve { cmd } se entendeu, { erro: true } se parece um valor mas está errado, ou null se não é resposta (conversa normal).
 * lerValor (opcional) valida o número de verdade.
 */
export function montar(r, resposta, lerValor) {
  const bruto = String(resposta || '').trim();
  if (!bruto || bruto.length > 60 || /\n/.test(bruto)) return null;
  let t = bruto;
  if (r.tipo === 'valor') {
    t = limparValor(bruto);
    const pareceValor = /^\d/.test(t) || /^(tudo|metade|all|max|half|todo|todos)$/.test(t);
    if (!pareceValor) return null; // conversa normal: ignora e continua esperando
    if (lerValor) { const v = lerValor(t, r.max ?? 1e18); if (!(v > 0)) return { erro: true }; if (r.max != null && v > r.max) return { acima: true, v }; }
  }
  return { cmd: r.modelo.includes('{v}') ? r.modelo.replace('{v}', t) : `${r.modelo} ${t}` };
}

export const CANCELAR = /^(cancelar|cancela|sair|parar|desistir|nao|não)$/i;
