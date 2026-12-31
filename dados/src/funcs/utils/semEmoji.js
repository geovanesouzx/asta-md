/**
 * ★彡 ASTA MD 彡★ — modo sem emojis (o dono liga com .semEmojis on)
 * Tira os emojis de tudo o que o bot manda (texto, legenda e botões). Símbolos simples (★ • ▸ ✓) ficam.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'sem-emojis.json');
let C = { t: 0, v: false };
export const ligado = () => { if (Date.now() - C.t > 5000) { try { C = { t: Date.now(), v: !!JSON.parse(fs.readFileSync(F, 'utf-8')).ligado }; } catch { C = { t: Date.now(), v: false }; } } return C.v; };
export function definir(on) { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify({ ligado: !!on })); C = { t: Date.now(), v: !!on }; return C.v; }
const EMO = /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B05}-\u{2B07}\u{2B1B}\u{2B1C}\u{2B50}\u{2B55}\u{231A}\u{231B}\u{23E9}-\u{23FA}\u{2194}-\u{21AA}\u{2934}\u{2935}\u{3030}\u{303D}\u{3297}\u{3299}\u{00A9}\u{00AE}\u{2122}\u{2139}](?:\u{FE0F})?(?:\u{200D}[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}](?:\u{FE0F})?)*)|\u{FE0F}|\u{20E3}/gu;
const MANTER = new Set(['★', '☆', '✓', '✔', '✦', '✧', '•', '▸', '▶', '◆', '◇', '♪', '✿', '❀', '⚬']);
export function limpar(t) {
  if (typeof t !== 'string' || !t) return t;
  return t.replace(EMO, (m) => MANTER.has(m.replace(/\u{FE0F}/gu, '')) ? m.replace(/\u{FE0F}/gu, '') : (m === '✅' ? '✓' : m === '❌' ? '✗' : m === '⚠️' || m === '⚠' ? '!' : ''))
    .replace(/^[ \t]+/gm, (s) => s).replace(/[ \t]{2,}/g, ' ').replace(/^ (?=\S)/gm, '').replace(/\*\s+/g, (s) => s.length > 1 && /\*\s+\S/.test(s) ? '*' : s);
}
/** envolve o socket: tudo o que sair passa pelo filtro quando o modo estiver ligado */
export function envolver(sock) {
  if (!sock || sock.__semEmoji) return sock; const orig = sock.sendMessage.bind(sock);
  sock.sendMessage = (jid, content, o) => { if (ligado() && content && typeof content === 'object') { if (typeof content.text === 'string') content = { ...content, text: limpar(content.text) }; if (typeof content.caption === 'string') content = { ...content, caption: limpar(content.caption) }; if (typeof content.footer === 'string') content = { ...content, footer: limpar(content.footer) }; } return orig(jid, content, o); };
  sock.__semEmoji = true; return sock;
}
