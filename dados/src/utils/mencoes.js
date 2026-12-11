/**
 * ★彡 ASTA MD 彡★ — MENÇÕES (@) QUE FUNCIONAM
 *
 * Com o sistema novo do WhatsApp (LID), muita gente chega para o bot como um número "falso"
 * (ex.: 221762784600180@lid). Marcar alguém com esse número faz o @ aparecer cinza/em branco
 * em vários celulares. Aqui, antes de enviar QUALQUER mensagem, o bot:
 *   1) troca cada @LID pelo número de telefone da pessoa (quando sabe qual é);
 *   2) garante que todo @número escrito no texto esteja na lista de marcados (e vice-versa),
 *      sempre com o MESMO número — senão o WhatsApp não destaca o @;
 *   3) tira o ":12" de aparelho que às vezes vem grudado no número.
 */
const PARES = global.__astaLidPn || (global.__astaLidPn = new Map()); // lid -> pn (só os dígitos)
const usuario = (j) => String(j || '').split('@')[0].split(':')[0];
const ehLid = (j) => /@lid$/.test(String(j));

export function aprenderPar(lid, pn) {
  const l = usuario(lid), p = usuario(pn);
  if (l && p && l !== p && /^\d{5,}$/.test(l) && /^\d{7,15}$/.test(p)) { PARES.set(l, p); try { global.__astaIdentAprender?.(l, p); } catch { } }
}
export function aprenderMensagem(m) {
  try {
    const k = m?.key || {};
    if (ehLid(k.participant) && (k.participantAlt || k.participantPn)) aprenderPar(k.participant, k.participantAlt || k.participantPn);
    if (ehLid(k.remoteJid) && (k.remoteJidAlt || k.senderPn)) aprenderPar(k.remoteJid, k.remoteJidAlt || k.senderPn);
    if (ehLid(k.participantAlt) && /@s\.whatsapp\.net$/.test(k.participant || '')) aprenderPar(k.participantAlt, k.participant);
  } catch { }
}
export function aprenderGrupo(meta) {
  for (const p of meta?.participants || []) {
    const lid = [p.id, p.lid].find(ehLid);
    const pn = [p.phoneNumber, p.jid, p.id].find(x => /@s\.whatsapp\.net$/.test(String(x || '')));
    if (lid && pn) aprenderPar(lid, pn);
  }
}

async function pnDoLid(sock, lidUser, destino) {
  if (PARES.has(lidUser)) return PARES.get(lidUser);
  try {
    const r = await sock?.signalRepository?.lidMapping?.getPNForLID?.(`${lidUser}@lid`);
    if (r) { aprenderPar(lidUser, r); return usuario(r); }
  } catch { }
  if (String(destino).endsWith('@g.us')) {
    const meta = global.__astaGroupMetaCache?.get?.(destino);
    if (meta) { aprenderGrupo(meta); if (PARES.has(lidUser)) return PARES.get(lidUser); }
  }
  return null;
}

const escaparRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const trocarNoTexto = (t, de, para) => t.replace(new RegExp(`@${escaparRe(de)}(?!\\d)`, 'g'), `@${para}`);

/**
 * Corrige as menções de um conteúdo de mensagem (texto/legenda + mentions/contextInfo.mentionedJid).
 * Devolve o mesmo objeto se nada mudou, ou uma cópia corrigida.
 */
export async function corrigirMencoes(sock, destino, content) {
  if (!content || typeof content !== 'object') return content;
  const campo = typeof content.text === 'string' ? 'text' : typeof content.caption === 'string' ? 'caption' : null;
  let texto = campo ? content[campo] : '';
  const lista0 = Array.isArray(content.mentions) ? content.mentions : Array.isArray(content.contextInfo?.mentionedJid) ? content.contextInfo.mentionedJid : null;
  const temArroba = /@\d{5,}/.test(texto);
  if (!lista0?.length && !temArroba) return content;
  const final = [];
  const add = (j) => { if (j && !final.includes(j)) final.push(j); };
  // 1) cada marcado: tira o aparelho e troca LID -> telefone (no texto também)
  for (const j0 of lista0 || []) {
    if (typeof j0 !== 'string') continue;
    const u = usuario(j0);
    if (!/^\d{5,}$/.test(u)) { add(j0); continue; }
    if (ehLid(j0) || (!j0.includes('@') && u.length > 13)) {
      const pn = await pnDoLid(sock, u, destino);
      if (pn) { texto = trocarNoTexto(texto, u, pn); add(`${pn}@s.whatsapp.net`); continue; }
      add(`${u}@lid`);
      continue;
    }
    // telefone: se o texto escreveu o LID dessa pessoa, troca pelo telefone
    for (const [l, p] of PARES) if (p === u && texto.includes(`@${l}`)) texto = trocarNoTexto(texto, l, p);
    add(`${u}@s.whatsapp.net`);
  }
  // 2) todo @número escrito no texto precisa estar marcado
  if (campo) {
    for (const m of [...texto.matchAll(/@(\d{5,20})(?!\d)/g)]) {
      const t = m[1];
      if (final.some(j => usuario(j) === t)) continue;
      if (PARES.has(t) || t.length > 13) {
        const pn = await pnDoLid(sock, t, destino);
        if (pn) { texto = trocarNoTexto(texto, t, pn); add(`${pn}@s.whatsapp.net`); continue; }
        add(`${t}@lid`);
      } else add(`${t}@s.whatsapp.net`);
    }
  }
  const mudouTexto = campo && texto !== content[campo];
  const mudouLista = JSON.stringify(final) !== JSON.stringify(lista0 || []);
  if (!mudouTexto && !mudouLista) return content;
  const novo = { ...content };
  if (campo) novo[campo] = texto;
  if (Array.isArray(content.mentions) || !content.contextInfo) novo.mentions = final;
  if (content.contextInfo) novo.contextInfo = { ...content.contextInfo, mentionedJid: final };
  return novo;
}
