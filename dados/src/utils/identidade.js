/**
 * ★彡 ASTA MD 彡★ — IDENTIDADE ÚNICA (LID ↔ número)
 *
 * No WhatsApp novo a mesma pessoa pode chegar como "221762784600180@lid" (LID) ou como
 * "5575920016995@s.whatsapp.net" (número) — e, no Brasil, o número ainda pode vir com ou sem o 9.
 * Se cada formato virar uma conta diferente, o dinheiro entra numa e o saldo é lido na outra.
 *
 * Aqui o bot guarda quais LIDs e números são da mesma pessoa (em memória e em arquivo, para não
 * esquecer quando reinicia) e devolve sempre a MESMA chave para a mesma pessoa.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.resolve(__dirname, '..', '..', 'database');
const ARQ = path.join(DB, 'identidades.json');

const PARES = global.__astaLidPn || (global.__astaLidPn = new Map()); // lid (dígitos) -> pn (dígitos)
const usuario = (j) => String(j || '').split('@')[0].split(':')[0];
const soDig = (j) => usuario(j).replace(/\D/g, '');

let carregado = false, mudou = false, timer = null;
function carregar() {
  if (carregado) return; carregado = true;
  try { const d = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); for (const [l, p] of Object.entries(d.pares || {})) if (!PARES.has(l)) PARES.set(l, p); } catch { }
  // o dono: config.json já diz o LID e o número dele
  try {
    const c = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'config.json'), 'utf-8'));
    const l = usuario(c.lidowner), p = String(c.numerodono || '').replace(/\D/g, '');
    if (/^\d{5,}$/.test(l) && /^\d{10,15}$/.test(p)) PARES.set(l, p);
  } catch { }
  // também aproveita o cache número → LID que o bot já mantém
  try {
    const c = JSON.parse(fs.readFileSync(path.join(DB, 'jid_lid_cache.json'), 'utf-8'));
    for (const [jid, lid] of Object.entries(c.mappings || {})) { if (!String(lid).includes('@lid')) continue; const l = usuario(lid), p = usuario(jid); if (/^\d{5,}$/.test(l) && /^\d{7,15}$/.test(p) && !PARES.has(l)) PARES.set(l, p); }
  } catch { }
}
function salvarDepois() {
  mudou = true; if (timer) return;
  timer = setTimeout(() => { timer = null; if (!mudou) return; mudou = false; try { fs.mkdirSync(DB, { recursive: true }); fs.writeFileSync(ARQ + '.tmp', JSON.stringify({ pares: Object.fromEntries(PARES) })); fs.renameSync(ARQ + '.tmp', ARQ); } catch { } }, 4000);
  timer.unref?.();
}

/** guarda que este LID e este número são a mesma pessoa */
export function aprender(lid, pn) {
  carregar();
  const l = usuario(lid), p = usuario(pn);
  if (!l || !p || l === p || !/^\d{5,}$/.test(l) || !/^\d{7,15}$/.test(p)) return;
  if (PARES.get(l) !== p) { PARES.set(l, p); salvarDepois(); }
}

/** variações de um número brasileiro (com e sem o 9) */
export function variantesBR(d) {
  d = String(d || '').replace(/\D/g, '');
  if (!/^55\d{10,11}$/.test(d)) return [d];
  const ddd = d.slice(2, 4), r = d.slice(4);
  return r.length === 9 && r[0] === '9' ? [d, `55${ddd}${r.slice(1)}`] : r.length === 8 ? [d, `55${ddd}9${r}`] : [d];
}
const ehLid = (j) => /@lid$/.test(String(j || ''));
/** LID (dígitos) da pessoa, se o bot souber */
export function lidDe(id) {
  carregar();
  if (ehLid(id)) return usuario(id);
  const vs = new Set(variantesBR(soDig(id)));
  for (const [l, p] of PARES) if (vs.has(p)) return l;
  return null;
}
/** número (dígitos) da pessoa, se o bot souber */
export function pnDe(id) {
  carregar();
  if (!ehLid(id)) return soDig(id) || null;
  return PARES.get(usuario(id)) || null;
}
/** chave única da pessoa: o LID quando o bot sabe, senão o número */
export function canon(id) {
  if (!id || typeof id !== 'string') return id;
  if (/@g\.us$|@newsletter$|@broadcast$/.test(id)) return id;
  const l = lidDe(id);
  if (l) return `${l}@lid`;
  const d = soDig(id);
  return d ? `${d}@s.whatsapp.net` : id;
}
/** todas as formas conhecidas da mesma pessoa (para achar contas antigas) */
export function formas(id) {
  const out = new Set();
  const l = lidDe(id), p = pnDe(id) || (!ehLid(id) ? soDig(id) : null);
  if (l) { out.add(`${l}@lid`); }
  if (p) for (const v of variantesBR(p)) out.add(`${v}@s.whatsapp.net`);
  if (id && typeof id === 'string') out.add(id.includes(':') ? id.split(':')[0] + '@' + id.split('@')[1] : id);
  return [...out];
}
export const mesmaPessoa = (a, b) => canon(a) === canon(b);
global.__astaIdentAprender = (l, p) => aprender(l, p);
