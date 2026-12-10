// ===== Bloqueio por tempo (.block) — v10.37 =====
// Guarda quem não pode usar comandos até uma data (ou para sempre).
// O número é comparado num formato "canônico": sem +55 e sem o 9 extra do celular,
// então 5511987654321, +55 11 98765-4321, 11987654321 e 1187654321 são a MESMA pessoa.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARQ = path.join(__dirname, '..', '..', '..', 'database', 'bloqueiosTempo.json');

export const UNIDADES = {
  minutos: { ms: 60_000, um: 'minuto', varios: 'minutos', emoji: '⏱️' },
  horas: { ms: 3_600_000, um: 'hora', varios: 'horas', emoji: '🕐' },
  dias: { ms: 86_400_000, um: 'dia', varios: 'dias', emoji: '📅' },
  semanas: { ms: 7 * 86_400_000, um: 'semana', varios: 'semanas', emoji: '🗓️' },
  meses: { ms: 30 * 86_400_000, um: 'mês', varios: 'meses', emoji: '🌙' },
  anos: { ms: 365 * 86_400_000, um: 'ano', varios: 'anos', emoji: '🎆' },
  permanente: { ms: 0, um: 'para sempre', varios: 'para sempre', emoji: '♾️' }
};

const sa = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function unidadeDe(txt) {
  const t = sa(txt).replace(/[^a-z]/g, '');
  if (!t) return null;
  if (/^(perm|permanente|permanentemente|sempre|eterno|pra?sempre|parasempre|infinito)/.test(t)) return 'permanente';
  if (/^(m|min|mins|minuto|minutos)$/.test(t)) return 'minutos';
  if (/^(h|hr|hrs|hora|horas)$/.test(t)) return 'horas';
  if (/^(d|dia|dias)$/.test(t)) return 'dias';
  if (/^(s|sem|semana|semanas)$/.test(t)) return 'semanas';
  if (/^(mes|meses|mm)$/.test(t)) return 'meses';
  if (/^(a|ano|anos|y)$/.test(t)) return 'anos';
  return null;
}

// "1 hora", "1h", "3dias", "30 min", "permanente" -> { qtd, unidade }
export function lerTempo(txt) {
  const t = sa(txt).trim();
  if (!t) return null;
  if (unidadeDe(t.split(/\s+/)[0]) === 'permanente') return { qtd: 0, unidade: 'permanente' };
  const m = t.match(/^(\d+(?:[.,]\d+)?)\s*([a-z]+)/);
  if (!m) return null;
  const u = unidadeDe(m[2]);
  const qtd = parseFloat(m[1].replace(',', '.'));
  if (!u || !(qtd > 0)) return null;
  return { qtd, unidade: u };
}

// Só os dígitos -> chave canônica. Brasil vira "BR" + DDD + 8 dígitos (sem o 9).
export function canonico(num) {
  let d = String(num || '').replace(/\D/g, '');
  if (!d) return null;
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2);
  else if (d.startsWith('055') && (d.length === 13 || d.length === 14)) d = d.slice(3);
  else if (d.startsWith('0') && (d.length === 11 || d.length === 12)) d = d.slice(1); // 0 + DDD + número
  if (d.length === 11 && d[2] === '9') d = d.slice(0, 2) + d.slice(3);
  if (d.length === 10) return 'BR' + d;
  if (d.length >= 8 && d.length <= 15) return 'X' + d;
  return null;
}
// Mostra bonito: +55 (11) 9 8765-4321
export function bonito(chave, original) {
  if (chave?.startsWith('BR')) { const n = chave.slice(2); return `+55 (${n.slice(0, 2)}) 9 ${n.slice(2, 6)}-${n.slice(6)}`; }
  return original ? `+${String(original).replace(/\D/g, '')}` : (chave || '').replace(/^X/, '+');
}
// jid para mencionar (formato que o WhatsApp mais usa hoje: com o 9 só se o número tiver 9 dígitos começando em 6-9)
export function jidDe(chave, original) {
  if (chave?.startsWith('BR')) {
    const n = chave.slice(2), ddd = Number(n.slice(0, 2));
    // DDDs até 30 mantêm o 9 no JID; os outros (ex.: 71) normalmente ficam sem
    return `55${ddd <= 30 ? n.slice(0, 2) + '9' + n.slice(2) : n}@s.whatsapp.net`;
  }
  return `${String(original || chave).replace(/\D/g, '')}@s.whatsapp.net`;
}

export function ler() {
  try { const j = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); if (j && typeof j.itens === 'object') return j; } catch { }
  return { itens: {} };
}
export function salvar(db) {
  try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ, JSON.stringify(db, null, 2)); } catch (e) { console.error('[BLOCK] salvar:', e.message); }
  CACHE.t = 0;
}
const CACHE = { t: 0, db: null };
function dbRapido() { if (!CACHE.db || Date.now() - CACHE.t > 15_000) { CACHE.db = ler(); CACHE.t = Date.now(); } return CACHE.db; }

export function bloquear(num, { qtd = 0, unidade = 'permanente', motivo = '', por = '' } = {}) {
  const chave = canonico(num);
  if (!chave) return null;
  const db = ler();
  const ms = UNIDADES[unidade]?.ms || 0;
  const item = { chave, original: String(num).replace(/\D/g, ''), em: Date.now(), ate: unidade === 'permanente' ? 0 : Date.now() + Math.round(qtd * ms), qtd, unidade, motivo, por };
  db.itens[chave] = item; salvar(db);
  return item;
}
export function desbloquear(num) {
  const chave = String(num).startsWith('BR') || String(num).startsWith('X') ? num : canonico(num);
  const db = ler();
  if (!chave || !db.itens[chave]) return false;
  delete db.itens[chave]; salvar(db); return true;
}
// Lista sem os vencidos (e já limpa o arquivo)
export function listar() {
  const db = ler(); let mudou = false;
  for (const [k, v] of Object.entries(db.itens)) if (v.ate && v.ate <= Date.now()) { delete db.itens[k]; mudou = true; }
  if (mudou) salvar(db);
  return Object.values(db.itens).sort((a, b) => b.em - a.em);
}
// Recebe vários números possíveis da pessoa (pn, participantAlt...) e devolve o bloqueio ativo, se houver
export function bloqueioDe(...nums) {
  const db = dbRapido();
  if (!Object.keys(db.itens).length) return null;
  for (const n of nums) {
    const c = canonico(n); if (!c) continue;
    const it = db.itens[c];
    if (!it) continue;
    if (it.ate && it.ate <= Date.now()) { const d = ler(); delete d.itens[c]; salvar(d); continue; }
    return it;
  }
  return null;
}
export function duracaoTexto(qtd, unidade) {
  const U = UNIDADES[unidade]; if (!U) return '?';
  if (unidade === 'permanente') return 'para sempre';
  const q = Number.isInteger(qtd) ? qtd : String(qtd).replace('.', ',');
  return `${q} ${qtd === 1 ? U.um : U.varios}`;
}
export function falta(ate) {
  if (!ate) return 'para sempre';
  let s = Math.max(0, Math.round((ate - Date.now()) / 1000));
  const p = [];
  const a = Math.floor(s / 31_536_000); s %= 31_536_000; if (a) p.push(`${a}a`);
  const d = Math.floor(s / 86400); s %= 86400; if (d) p.push(`${d}d`);
  const h = Math.floor(s / 3600); s %= 3600; if (h && p.length < 2) p.push(`${h}h`);
  const m = Math.floor(s / 60); if (m && p.length < 2) p.push(`${m}min`);
  return p.length ? p.join(' ') : 'menos de 1 min';
}
export const dataBR = (t) => t ? new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'nunca (permanente)';
