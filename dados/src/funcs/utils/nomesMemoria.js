/**
 * ★彡 ASTA MD 彡★ — MEMÓRIA DE NOMES
 * Quando alguém entra num grupo o WhatsApp manda só o número, sem o nome. O bot aprende o nome de quem
 * manda mensagem (pushName) e guarda aqui — assim as molduras de boas-vindas/saída mostram o nome da pessoa.
 * Guarda por número e por LID (dados/database/nomes.json).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as IDENT from '../../utils/identidade.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARQ = path.resolve(__dirname, '..', '..', '..', 'database', 'nomes.json');
const MAPA = global.__astaNomes || (global.__astaNomes = new Map()); // dígitos -> nome
let carregado = false, timer = null;
const dig = (j) => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '');
const valido = (n) => { const t = String(n || '').trim(); return t.length >= 1 && t.length <= 60 && !/^[\d\s+()-]+$/.test(t) && !/^~?\s*$/.test(t); };

function carregar() {
  if (carregado) return; carregado = true;
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(ARQ, 'utf-8')))) if (!MAPA.has(k)) MAPA.set(k, v); } catch { }
}
function salvar() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    try {
      if (MAPA.size > 20000) { const k = [...MAPA.keys()].slice(0, MAPA.size - 20000); for (const x of k) MAPA.delete(x); }
      fs.mkdirSync(path.dirname(ARQ), { recursive: true });
      fs.writeFileSync(ARQ + '.tmp', JSON.stringify(Object.fromEntries(MAPA))); fs.renameSync(ARQ + '.tmp', ARQ);
    } catch { }
  }, 15000);
  timer.unref?.();
}
function guardar(id, nome) {
  const d = dig(id); if (!d || !valido(nome)) return;
  const n = String(nome).trim().slice(0, 60);
  if (MAPA.get(d) !== n) { MAPA.delete(d); MAPA.set(d, n); salvar(); }
}

/** chamado para toda mensagem recebida */
export function aprender(info) {
  try {
    carregar();
    if (!info?.pushName || info.key?.fromMe) return;
    const k = info.key || {};
    const quem = k.participant || k.remoteJid;
    if (!quem || String(quem).endsWith('@g.us') || String(quem).endsWith('@broadcast') || String(quem).endsWith('@newsletter')) return;
    guardar(quem, info.pushName);
    for (const alt of [k.participantAlt, k.participantPn, k.senderPn, k.remoteJidAlt]) if (alt) guardar(alt, info.pushName);
  } catch { }
}
/* v10.85: outras fontes de nome quando o pushName não foi aprendido — contador dos grupos, nome do registro e o dono (config) */
const DB = path.resolve(__dirname, '..', '..', '..', 'database');
const util = (n) => valido(n) && /[\p{L}\p{N}]/u.test(String(n).replace(/[\u200b-\u200f\u2060\ufeff\ufff0-\uffff]/g, '')); // tem letra ou número (não só pontos/caracteres invisíveis)
let EXTRA = { t: 0, m: new Map() };
function extras() {
  if (Date.now() - EXTRA.t < 60e3) return EXTRA.m; const m = new Map();
  try { const dir = path.join(DB, 'grupos'); for (const f of fs.readdirSync(dir)) { if (!f.endsWith('.json')) continue; try { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')); for (const c of j.contador || []) { const d = dig(c?.id); if (d && util(c.pushname) && !m.has(d)) m.set(d, String(c.pushname).trim().slice(0, 60)); } } catch { } } } catch { }
  try { const r = JSON.parse(fs.readFileSync(path.join(DB, 'registros.json'), 'utf-8')); for (const [k, u] of Object.entries(r.users || {})) if (util(u?.nome)) { const n = String(u.nome).trim().slice(0, 60); if (!m.has(dig(k))) m.set(dig(k), n); if (u.jid && !m.has(dig(u.jid))) m.set(dig(u.jid), n); } } catch { }
  try { const c = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8')); if (c.nomedono) for (const x of [c.numerodono, c.lidowner]) if (x) m.set(dig(x), String(c.nomedono)); } catch { }
  EXTRA = { t: Date.now(), m }; return m;
}
/** nome conhecido de um jid (LID ou número): pushName aprendido → contador dos grupos → registro → dono; tenta também a outra forma (LID ⇄ número) */
export function nomeDe(...ids) {
  carregar();
  const todos = []; for (const id of ids) { if (!id) continue; todos.push(id); try { for (const f of IDENT.formas(String(id).includes('@') ? id : `${dig(id)}@s.whatsapp.net`)) todos.push(f); } catch { } }
  for (const id of todos) { const d = dig(id); if (d && MAPA.has(d)) { const n = MAPA.get(d); if (util(n)) return n; } }
  const ex = extras(); for (const id of todos) { const d = dig(id); if (d && ex.has(d)) return ex.get(d); }
  return null; // só pontos ou caracteres invisíveis: melhor mostrar o rótulo do que um nome em branco
}
/** nome ou, sem nome, um rótulo amigável (nunca o LID com "+" na frente, que parece telefone) */
export function rotulo(id, num = null) {
  const n = nomeDe(id, num ? `${num}@s.whatsapp.net` : null); if (n && util(n)) return n;
  const p = num || (() => { try { return IDENT.pnDe(id); } catch { return null; } })();
  if (p) { const d = String(p); return d.length >= 12 && d.startsWith('55') ? `+55 ${d.slice(2, 4)} ${d.slice(4, -4)}-${d.slice(-4)}` : '+' + d; }
  return `Jogador ${dig(id).slice(-4)}`;
}

/** contatos que o WhatsApp manda (contacts.upsert / contacts.update): usa o nome do perfil (notify) */
export function aprenderContatos(lista) {
  try {
    carregar();
    for (const c of [].concat(lista || [])) {
      const nome = c?.notify || c?.verifiedName;
      if (!nome) continue;
      for (const id of [c.id, c.lid, c.phoneNumber, c.jid]) if (id) guardar(id, nome);
    }
  } catch { }
}

/**
 * Espera o nome aparecer. Quando alguém entra pelo link, pede para entrar ou sai sozinho, a notificação do
 * grupo traz o nome do perfil da pessoa, mas ela pode chegar uns instantes DEPOIS do aviso de entrada.
 */
export async function esperarNome(ids, ms = 4000) {
  const fim = Date.now() + ms;
  let n = nomeDe(...ids);
  while (!n && Date.now() < fim) { await new Promise(r => setTimeout(r, 250)); n = nomeDe(...ids); }
  return n;
}
/** número de telefone (dígitos) de um LID, se o bot souber */
export function numeroDe(id) { try { return IDENT.pnDe(id) || null; } catch { return null; } }
