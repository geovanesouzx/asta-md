// Bloqueio por tempo (!block): o dono impede um número de usar os comandos por X tempo.
// Aceita número em qualquer formato: +55 75 9xxxx-xxxx, 5575..., 75... (sem DDI), com ou sem o 9.
import fs from 'fs';
import path from 'path';

let ARQ = null;
let cache = null;
export function iniciar(dirDatabase) {
  if (ARQ) return;
  ARQ = path.join(dirDatabase, 'bloqueioTempo.json');
}
function ler() {
  if (cache) return cache;
  try { cache = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); } catch { cache = {}; }
  if (!cache || typeof cache !== 'object') cache = {};
  return cache;
}
function salvar() { try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ, JSON.stringify(cache, null, 2)); } catch (e) { console.error('[BLOCK salvar]', e?.message); } }

/** Normaliza o que o dono digitou para o número completo com DDI (só dígitos). */
export function normalizarNumero(txt) {
  let d = String(txt || '').split('@')[0].replace(/\D/g, '');
  if (!d) return null;
  d = d.replace(/^0+/, '');
  if (d.length === 8 || d.length === 9) return null;         // sem DDD não dá para saber
  if (d.length === 10 || d.length === 11) d = '55' + d;        // DDD + número (Brasil)
  if (d.length < 10 || d.length > 15) return null;
  return d;
}
/** Variações do mesmo número brasileiro (com e sem o 9 depois do DDD). */
export function variantes(num) {
  const d = String(num || '').replace(/\D/g, '');
  const out = new Set([d]);
  if (d.startsWith('55')) {
    if (d.length === 13 && d[4] === '9') out.add(d.slice(0, 4) + d.slice(5));
    if (d.length === 12) out.add(d.slice(0, 4) + '9' + d.slice(4));
  }
  return [...out];
}

export const UNIDADES = {
  minutos: { ms: 60_000, nome: ['minuto', 'minutos'], emoji: '⏱️' },
  horas: { ms: 3_600_000, nome: ['hora', 'horas'], emoji: '🕐' },
  dias: { ms: 86_400_000, nome: ['dia', 'dias'], emoji: '📅' },
  semanas: { ms: 7 * 86_400_000, nome: ['semana', 'semanas'], emoji: '🗓️' },
  meses: { ms: 30 * 86_400_000, nome: ['mês', 'meses'], emoji: '🌙' },
  anos: { ms: 365 * 86_400_000, nome: ['ano', 'anos'], emoji: '🎆' },
  permanente: { ms: null, nome: ['para sempre', 'para sempre'], emoji: '♾️' }
};
export function unidadeDe(txt) {
  const t = String(txt || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  if (!t) return null;
  if (/^(perm|permanente|permanentemente|sempre|eterno|pra sempre|para sempre|infinito)/.test(t)) return 'permanente';
  if (/^(min|minuto|minutos|m)$/.test(t)) return 'minutos';
  if (/^(h|hr|hrs|hora|horas)$/.test(t)) return 'horas';
  if (/^(d|dia|dias)$/.test(t)) return 'dias';
  if (/^(sem|semana|semanas|w)$/.test(t)) return 'semanas';
  if (/^(mes|meses|mm)$/.test(t)) return 'meses';
  if (/^(a|ano|anos|y)$/.test(t)) return 'anos';
  return null;
}
/** "1 hora", "3 dias", "30min", "2h", "permanente" → { unidade, qtd } */
export function lerDuracao(txt) {
  const t = String(txt || '').trim();
  if (unidadeDe(t) === 'permanente') return { unidade: 'permanente', qtd: 0 };
  const m = t.match(/^(\d+(?:[.,]\d+)?)\s*([a-zA-Zçãéêí ]+)$/);
  if (!m) return null;
  const u = unidadeDe(m[2]);
  const q = parseFloat(m[1].replace(',', '.'));
  if (!u || !(q > 0)) return null;
  return { unidade: u, qtd: q };
}
export function textoDuracao(unidade, qtd) {
  const U = UNIDADES[unidade];
  if (!U) return '?';
  if (unidade === 'permanente') return 'para sempre';
  return `${String(qtd).replace('.', ',')} ${qtd === 1 ? U.nome[0] : U.nome[1]}`;
}
export function falta(ms) {
  if (ms == null) return 'para sempre';
  const s = Math.max(0, Math.round(ms / 1000));
  const a = Math.floor(s / 31536000), d = Math.floor((s % 31536000) / 86400), h = Math.floor((s % 86400) / 3600), mi = Math.floor((s % 3600) / 60);
  return [a && `${a}a`, d && `${d}d`, h && `${h}h`, (mi || (!a && !d && !h)) && `${mi || 1}min`].filter(Boolean).slice(0, 3).join(' ');
}

export function bloquear(num, unidade, qtd, extra = {}) {
  const db = ler();
  const U = UNIDADES[unidade];
  const ate = U.ms == null ? null : Date.now() + Math.round(U.ms * qtd);
  db[num] = { ate, unidade, qtd, em: Date.now(), ...extra };
  salvar();
  return db[num];
}
export function desbloquear(num) {
  const db = ler();
  let ok = false;
  for (const v of variantes(num)) if (db[v]) { delete db[v]; ok = true; }
  for (const [k, r] of Object.entries(db)) if (r.lid && variantes(num).includes(k) === false && String(r.lid) === String(num)) { delete db[k]; ok = true; }
  if (ok) salvar();
  return ok;
}
export function listar() {
  const db = ler();
  let mudou = false;
  for (const [k, r] of Object.entries(db)) if (r.ate != null && r.ate <= Date.now()) { delete db[k]; mudou = true; }
  if (mudou) salvar();
  return Object.entries(db).map(([num, r]) => ({ num, ...r }));
}
/** Procura um bloqueio ativo para qualquer um dos identificadores (jid, lid, pn). */
export function checar(ids = []) {
  const db = ler();
  if (!Object.keys(db).length) return null;
  const dig = new Set();
  for (const id of ids) { const d = String(id || '').split('@')[0].split(':')[0].replace(/\D/g, ''); if (d) dig.add(d); }
  for (const [num, r] of Object.entries(db)) {
    const bate = variantes(num).some(v => dig.has(v)) || (r.lid && dig.has(String(r.lid)));
    if (!bate) continue;
    if (r.ate != null && r.ate <= Date.now()) { delete db[num]; salvar(); return null; }
    return { num, ...r };
  }
  return null;
}
