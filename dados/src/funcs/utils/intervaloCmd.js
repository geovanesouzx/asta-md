/**
 * ★彡 ASTA MD 彡★ — INTERVALO ENTRE COMANDOS (!intervalo)
 * O dono define um tempo mínimo entre um comando e outro (ex.: 5 segundos).
 * Quem manda comando antes do tempo recebe um aviso. A cada X avisos → 1 advertência.
 * Com Y advertências → fica Z horas sem poder usar o bot. Tudo é avisado ao dono.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARQ = path.resolve(__dirname, '..', '..', '..', 'database', 'intervaloCmd.json');

export const PADRAO = { ativo: false, seg: 5, grupos: 'todos', pv: true, avisosPorAdv: 3, advPorRestricao: 3, restricaoHoras: 24, avisarDono: true, isentarAdmins: false };

let D = null;
const ler = () => { if (D) return D; try { D = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); } catch { D = {}; } D.cfg = { ...PADRAO, ...(D.cfg || {}) }; D.users = D.users || {}; return D; };
let _t = null;
const salvar = () => { if (_t) return; _t = setTimeout(() => { _t = null; try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ + '.tmp', JSON.stringify(D, null, 2)); fs.renameSync(ARQ + '.tmp', ARQ); } catch (e) { console.error('[INTERVALO salvar]', e.message); } }, 800); };

export const cfg = () => ler().cfg;
export function mudar(ch, v) { ler().cfg[ch] = v; salvar(); return D.cfg; }

/** "5", "5s", "2m", "1h", "1min" → segundos */
export function lerSeg(t) {
  const m = String(t || '').trim().toLowerCase().replace(',', '.').match(/^(\d+(?:\.\d+)?)\s*(s|seg|segs|segundos?|m|min|mins|minutos?|h|hr|hrs|horas?)?$/);
  if (!m) return null;
  const n = Number(m[1]), u = (m[2] || 's')[0];
  return Math.round(u === 'h' ? n * 3600 : u === 'm' ? n * 60 : n);
}
export const txtTempo = (seg) => seg >= 3600 ? `${+(seg / 3600).toFixed(1)}h` : seg >= 60 ? `${+(seg / 60).toFixed(1)} min` : `${seg} seg`;
export const falta = (ms) => { const s = Math.max(1, Math.ceil(ms / 1000)); if (s < 60) return `${s} seg`; const m = Math.ceil(s / 60); if (m < 60) return `${m} min`; const h = Math.floor(m / 60); return `${h}h${m % 60 ? ` ${m % 60}min` : ''}`; };

/** chave da pessoa: número (sem +55 e sem o 9, para valer igual em qualquer formato) */
export function chave(num) {
  let d = String(num || '').split('@')[0].split(':')[0].replace(/\D/g, '');
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2);
  if (d.length === 11 && d[2] === '9') d = d.slice(0, 2) + d.slice(3);
  return d || String(num || '');
}
export const usuario = (k) => { const u = ler().users[k] || (D.users[k] = { avisos: 0, adv: 0, restritoAte: 0, ultimo: 0, total: 0 }); return u; };
export const vale = (from, isGroup) => { const c = cfg(); if (!c.ativo) return false; if (!isGroup) return c.pv !== false; return c.grupos === 'todos' || (Array.isArray(c.grupos) && c.grupos.includes(from)); };

/**
 * Confere antes de rodar o comando. Devolve:
 *  { ok: true } → pode usar
 *  { ok: false, tipo: 'restrito' | 'espera' | 'adv' | 'restringiu', ... } → não roda o comando
 */
export function conferir(k, from, isGroup, numOrig) {
  const c = cfg(), u = usuario(k), agora = Date.now();
  if (numOrig) u.num = String(numOrig).split('@')[0].split(':')[0];
  if (u.restritoAte && u.restritoAte > agora) return { ok: false, tipo: 'restrito', ate: u.restritoAte, u };
  if (u.restritoAte && u.restritoAte <= agora) { u.restritoAte = 0; salvar(); }
  if (!vale(from, isGroup)) return { ok: true };
  const espera = c.seg * 1000 - (agora - (u.ultimo || 0));
  if (espera <= 0) { u.ultimo = agora; salvar(); return { ok: true }; }
  // mandou antes do tempo
  u.avisos = (u.avisos || 0) + 1; u.total = (u.total || 0) + 1;
  // primeiro avisa N vezes que é spam; só na vez seguinte vem a advertência
  if (u.avisos <= c.avisosPorAdv) { salvar(); return { ok: false, tipo: 'espera', espera, avisos: u.avisos, c, u }; }
  u.avisos = 0; u.adv = (u.adv || 0) + 1;
  if (u.adv < c.advPorRestricao) { salvar(); return { ok: false, tipo: 'adv', adv: u.adv, c, u }; }
  u.adv = 0; u.restritoAte = agora + c.restricaoHoras * 3600_000; u.restricoes = (u.restricoes || 0) + 1; salvar();
  return { ok: false, tipo: 'restringiu', ate: u.restritoAte, c, u };
}
export function liberar(k) { const u = ler().users[k]; if (!u) return false; u.avisos = 0; u.adv = 0; u.restritoAte = 0; salvar(); return true; }
export function restringir(k, horas, numOrig) { const u = usuario(k); if (numOrig) u.num = numOrig; u.restritoAte = Date.now() + horas * 3600_000; u.avisos = 0; u.adv = 0; salvar(); return u.restritoAte; }
export const restritos = () => Object.entries(ler().users).filter(([, u]) => u.restritoAte > Date.now()).map(([k, u]) => ({ k, ...u }));
export const comAdv = () => Object.entries(ler().users).filter(([, u]) => (u.adv || 0) > 0 && !(u.restritoAte > Date.now())).map(([k, u]) => ({ k, ...u }));

/* ===== perguntas por botão / resposta sem comando ===== */
export const PERGUNTAS = {
  tempo: { p: '⏱️ Quanto tempo entre um comando e outro?', dica: 'Responda só com o tempo: 5 · 10s · 1m', bot: [['3 seg', '3'], ['5 seg', '5'], ['10 seg', '10'], ['30 seg', '30']] },
  avisos: { p: '⚠️ Quantos avisos de spam antes da advertência?', dica: 'Responda só com o número (1 a 20)', bot: [['2', '2'], ['3', '3'], ['5', '5']] },
  adv: { p: '🚫 Quantas advertências até ficar sem o bot?', dica: 'Responda só com o número (1 a 20)', bot: [['2', '2'], ['3', '3'], ['5', '5']] },
  restricao: { p: '⏳ Quanto tempo a pessoa fica sem usar o bot?', dica: 'Responda com o tempo: 30m · 12h · 24h · 48h', bot: [['1 hora', '1h'], ['12 horas', '12h'], ['24 horas', '24h'], ['48 horas', '48h']] },
  liberar: { p: '✅ Quem você quer liberar?', dica: 'Mande o número (com DDD) ou marque a pessoa', bot: [] },
  restringir: { p: '🚫 Quem você quer restringir?', dica: 'Mande o número e o tempo. Ex.: 11 98765-4321 24h', bot: [] }
};
/** aplica a resposta de uma pergunta. Devolve { ok, msg } */
export function aplicar(campo, txt, { mencao } = {}) {
  const t = String(txt || '').trim();
  const c = cfg();
  if (campo === 'tempo') { const s = lerSeg(t.replace(/\s+/g, '')); if (!(s >= 1 && s <= 3600)) return { ok: false, msg: 'Não entendi o tempo. Ex.: 5 · 10s · 1m (de 1 seg a 1 hora)' }; mudar('seg', s); mudar('ativo', true); return { ok: true, msg: `⏱️ Intervalo *ligado*: ${txtTempo(s)} entre um comando e outro.` }; }
  if (campo === 'avisos' || campo === 'adv') { const n = parseInt(t); if (!(n >= 1 && n <= 20)) return { ok: false, msg: 'Mande um número de 1 a 20.' }; mudar(campo === 'avisos' ? 'avisosPorAdv' : 'advPorRestricao', n); return { ok: true, msg: campo === 'avisos' ? `⚠️ Agora *${n}* avisos = 1 advertência.` : `🚫 Agora *${n}* advertências = ${c.restricaoHoras}h sem usar o bot.` }; }
  if (campo === 'restricao') { const s = /^\d+(\.\d+)?$/.test(t) ? Number(t) * 3600 : lerSeg(t.replace(/\s+/g, '')); if (!(s >= 60 && s <= 720 * 3600)) return { ok: false, msg: 'Não entendi o tempo. Ex.: 30m · 12h · 24h' }; mudar('restricaoHoras', +(s / 3600).toFixed(2)); return { ok: true, msg: `⏳ A restrição agora dura *${txtTempo(s)}*.` }; }
  if (campo === 'liberar') { const d = String(mencao || t).split('@')[0].replace(/\D/g, ''); if (d.length < 8) return { ok: false, msg: 'Mande o número com DDD ou marque a pessoa.' }; return { ok: true, msg: liberar(chave(d)) ? `✅ +${d} está livre: avisos, advertências e restrição zerados.` : `+${d} não tinha aviso nem restrição.` }; }
  if (campo === 'restringir') {
    const partes = t.split(/\s+/); const tok = partes.length > 1 && /^\d+(\.\d+)?\s*(h|m|min|s|seg|horas?|minutos?)$/i.test(partes.at(-1)) ? partes.pop() : null;
    const d = String(mencao || partes.join(' ')).split('@')[0].replace(/\D/g, ''); if (d.length < 8) return { ok: false, msg: 'Mande o número com DDD (e o tempo, se quiser). Ex.: 11 98765-4321 24h' };
    const h = tok ? (lerSeg(tok) || 0) / 3600 : c.restricaoHoras; if (!(h > 0)) return { ok: false, msg: 'Tempo inválido.' };
    const ate = restringir(chave(d), h, d);
    return { ok: true, msg: `🚫 +${d} restrito por ${txtTempo(Math.round(h * 3600))} (até ${new Date(ate).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}).` };
  }
  return { ok: false, msg: 'Opção inválida.' };
}
