/**
 * ★彡 ASTA MD 彡★ — COBRANÇA NOS GRUPOS
 * Acha os grupos em que o devedor está junto com o bot e manda a cobrança lá (marcando a pessoa),
 * ou, em cada grupo, uma lista de quem dali está devendo. Admins podem desligar com .cobrancasgrupo off.
 * Envia em segundo plano, com uma pausa entre os grupos (não sobrecarrega o WhatsApp).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import { mesmaPessoa } from '../../utils/identidade.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR_GRUPOS = path.resolve(__dirname, '..', '..', '..', 'database', 'grupos');
const PAUSA = 3000, MAX_GRUPOS = 40;
const esperar = (ms) => new Promise(r => setTimeout(r, ms));
const dig = (j) => String(j || '').split('@')[0].split(':')[0];
export const ligadoNoGrupo = (gid) => { try { return JSON.parse(fs.readFileSync(path.join(DIR_GRUPOS, gid + '.json'), 'utf-8')).cobrancas !== false; } catch { return true; } };
export const ehMembro = (g, id) => (g.participants || []).some(p => [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).some(x => x === id || dig(x) === dig(id) || (() => { try { return mesmaPessoa(x, id); } catch { return false; } })()));

/** todos os grupos do bot (com membros) */
export async function grupos(sock) {
  const c = global.__astaCobrancaGrupos;
  if (c && Date.now() - c.t < 120e3) return c.l;
  let todos = Object.values(await sock.groupFetchAllParticipating?.().catch(() => ({})) || {});
  if (!todos.length && global.__astaGroupMetaCache) { try { todos = [...global.__astaGroupMetaCache.values()].map(x => x?.data || x?.value || x).filter(g => g?.id && g.participants); } catch { } }
  // grupo só de admins: só manda se o bot for admin lá
  const botAdm = (g) => (g.participants || []).some(p => [p.id, p.lid, p.phoneNumber].some(x => x && (dig(x) === dig(sock.user?.id) || dig(x) === dig(sock.user?.lid))) && p.admin);
  const l = todos.filter(g => !g.announce || botAdm(g));
  global.__astaCobrancaGrupos = { t: Date.now(), l };
  return l;
}
export async function gruposDoDevedor(sock, id) { return (await grupos(sock)).filter(g => ligadoNoGrupo(g.id) && ehMembro(g, id)); }

async function enviar(sock, gid, texto, mentions, prefixo) {
  try {
    const BM = await import('./buttonMenu.js');
    await BM.sendButtons(sock, gid, { text: texto, footer: '★彡 ASTA MD 彡★ · cobrança', mentions, buttons: [BM.quickReply('💳 Pagar tudo', `${prefixo}pagardivida tudo`), BM.quickReply('💵 Pagar uma parte', `${prefixo}pagardivida`), BM.quickReply('📋 Ver minha dívida', `${prefixo}divida`)] });
    return true;
  } catch {
    try { await sock.sendMessage(gid, { text: `${texto}\n\n💡 ${prefixo}pagardivida tudo`, mentions }); return true; } catch { return false; }
  }
}

/** cobra UMA pessoa em todos os grupos dela. Chama aoTerminar({ grupos, enviados }) no fim. */
export async function cobrarPessoaNosGrupos(sock, id, u, { prefixo = '.', nomeBot = 'ASTA MD', aoTerminar } = {}) {
  const gs = (await gruposDoDevedor(sock, id)).slice(0, MAX_GRUPOS);
  if (!gs.length) return gs;
  ECO.registrarCobranca(u);
  const texto = `📢 @${dig(id)}\n\n${ECO.textoCobranca(u, nomeBot)}`;
  (async () => { let ok = 0; for (const g of gs) { if (await enviar(sock, g.id, texto, [id], prefixo)) ok++; await esperar(PAUSA); } try { await aoTerminar?.({ grupos: gs.length, enviados: ok, nomes: gs.map(g => g.subject) }); } catch { } })();
  return gs;
}

/** em cada grupo, uma mensagem com os devedores que estão nele */
export async function cobrarTodosNosGrupos(sock, econ, { prefixo = '.', nomeBot = 'ASTA MD', aoTerminar } = {}) {
  const dev = Object.entries(econ.users || {}).filter(([, u]) => { ECO.aplicarJuros(u); return u?.divida?.valor > 0; });
  if (!dev.length) return { grupos: 0, devedores: 0 };
  const planos = [];
  for (const g of (await grupos(sock))) {
    if (!ligadoNoGrupo(g.id)) continue;
    const aqui = dev.filter(([id]) => ehMembro(g, id)).sort((a, b) => b[1].divida.valor - a[1].divida.valor).slice(0, 30);
    if (aqui.length) planos.push([g, aqui]);
  }
  if (!planos.length) return { grupos: 0, devedores: 0 };
  const cobrados = new Set();
  for (const [, aqui] of planos) for (const [id, u] of aqui) if (!cobrados.has(id)) { cobrados.add(id); ECO.registrarCobranca(u); }
  (async () => {
    let ok = 0;
    for (const [g, aqui] of planos.slice(0, MAX_GRUPOS)) {
      const total = aqui.reduce((a, [, u]) => a + u.divida.valor, 0);
      const txt = `📢 *COBRANÇA GERAL* — banco do ${nomeBot}\n\n${aqui.length === 1 ? 'Este membro está' : 'Estes membros estão'} devendo:\n\n${aqui.map(([id, u], i) => `${i + 1}. @${dig(id)} — *${ECO.fmt(u.divida.valor)}*${u.divida.negativado ? ' 🚫 negativado' : u.divida.vence < Date.now() ? ' ⚠️ vencida' : ''}`).join('\n')}\n\n💰 Total: ${ECO.fmt(total)}\n💳 Paguem com ${prefixo}pagardivida tudo\n⚖️ Quem não pagar pode ter os bens *penhorados*.`;
      if (await enviar(sock, g.id, txt, aqui.map(([id]) => id), prefixo)) ok++;
      await esperar(PAUSA);
    }
    try { await aoTerminar?.({ grupos: planos.length, enviados: ok, devedores: cobrados.size }); } catch { }
  })();
  return { grupos: planos.length, devedores: cobrados.size };
}
