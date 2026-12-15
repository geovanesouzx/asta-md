/**
 * ★彡 ASTA MD 彡★ — PROTEÇÃO DAS TRANSMISSÕES (!protecaotm)
 *
 * O bot guarda o ID de cada mensagem de transmissão (!tm, painel, avisos) e de divulgação (!divdono)
 * que ele manda nos grupos. Se um admin do grupo APAGAR uma delas, conta para o grupo:
 *
 *   N mensagens apagadas dentro do período  →  1 advertência para o GRUPO
 *   advertências  →  punições que o dono escolhe:
 *     • restrição: os admins do grupo ficam sem usar os comandos do bot por um tempo
 *     • bloqueio:  ninguém do grupo usa comandos do bot por um tempo
 *     • saída:     o bot avisa e sai do grupo (podem falar com o dono para analisar)
 *
 * As advertências expiram depois de um tempo (configurável). Tudo é avisado ao dono.
 * Arquivo: dados/database/protecaoTm.json
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARQ = path.resolve(__dirname, '..', '..', '..', 'database', 'protecaoTm.json');

const H = 3600_000, D = 24 * H;
export const PADRAO = {
  ativo: false,
  tm: true, // transmissões (!tm, painel, avisos)
  divdono: true, // divulgação do dono
  limite: 3, // avisos (cada mensagem apagada é 1 aviso)…
  periodo: 7 * D, // …dentro deste tempo; a próxima apagada depois dos avisos = 1 advertência
  advRestricao: 1, tempoRestricao: 1 * D, // 0 = não usa
  advBloqueio: 2, tempoBloqueio: 3 * D,
  advSaida: 3, // 0 = o bot nunca sai
  validadeAdv: 30 * D, // a advertência some depois disso (0 = nunca)
  avisarGrupo: true,
  avisarDono: true
};

let DB = null, timer = null;
function db() {
  if (DB) return DB;
  try { DB = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); } catch { DB = {}; }
  DB.cfg = { ...PADRAO, ...(DB.cfg || {}) };
  DB.msgs = DB.msgs || {};
  DB.grupos = DB.grupos || {};
  return DB;
}
function salvar(agora = false) {
  const gravar = () => { timer = null; try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ + '.tmp', JSON.stringify(db())); fs.renameSync(ARQ + '.tmp', ARQ); } catch { try { fs.writeFileSync(ARQ, JSON.stringify(db())); } catch { } } };
  if (agora) { if (timer) clearTimeout(timer); return gravar(); }
  if (!timer) { timer = setTimeout(gravar, 3000); timer.unref?.(); }
}

export const cfg = () => db().cfg;
export function mudar(ch, v) { db().cfg[ch] = v; salvar(true); return db().cfg; }

/* ---------------- tempo em texto ---------------- */
const UN = [[/^(s|seg|segs?|segundos?)$/, 1000], [/^(m|min|mins?|minutos?)$/, 60_000], [/^(h|hr|hrs|horas?)$/, H], [/^(d|dia|dias)$/, D], [/^(sem|semanas?|w)$/, 7 * D], [/^(mes|mês|meses|mm)$/, 30 * D], [/^(a|ano|anos|y)$/, 365 * D]];
/** "30min", "12h", "3 dias", "2 semanas", "1 mês", "1 ano" → ms (sem unidade = dias) */
export function lerTempo(t, unidadePadrao = D) {
  const s = String(t || '').trim().toLowerCase().replace(',', '.');
  if (/^(nunca|sempre|off|0)$/.test(s)) return 0;
  const m = s.match(/^(\d+(?:\.\d+)?)\s*([a-zêç]*)$/);
  if (!m) return null;
  const n = Number(m[1]); if (!(n > 0)) return null;
  if (!m[2]) return Math.round(n * unidadePadrao);
  const u = UN.find(([r]) => r.test(m[2]));
  return u ? Math.round(n * u[1]) : null;
}
export function txtTempo(ms) {
  if (!ms) return 'nunca';
  const parte = (v, s, p) => `${+v.toFixed(1)} ${v === 1 ? s : p}`;
  if (ms >= 365 * D && ms % (365 * D) === 0) return parte(ms / (365 * D), 'ano', 'anos');
  if (ms >= 30 * D && ms % (30 * D) === 0) return parte(ms / (30 * D), 'mês', 'meses');
  if (ms >= 7 * D && ms % (7 * D) === 0) return parte(ms / (7 * D), 'semana', 'semanas');
  if (ms >= D) return parte(ms / D, 'dia', 'dias');
  if (ms >= H) return parte(ms / H, 'hora', 'horas');
  return parte(Math.max(1, ms / 60_000), 'minuto', 'minutos');
}
export const falta = (ate) => txtTempo(Math.max(60_000, Math.ceil((ate - Date.now()) / 60_000) * 60_000));
export const dataBR = (t) => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

/* ---------------- registro das mensagens enviadas ---------------- */
const NOMES = { tm: 'transmissão', divdono: 'divulgação do dono' };
export const nomeTipo = (t) => NOMES[t] || t;
/** guarda o ID da mensagem que o bot mandou no grupo (só dá para apagar "para todos" por ~2 dias, guardamos 3) */
export function registrar(tipo, gid, res) {
  try {
    const id = res?.key?.id; if (!id || !String(gid).endsWith('@g.us')) return;
    const d = db(); d.msgs[id] = { g: gid, t: tipo, em: Date.now() };
    const corte = Date.now() - 3 * D;
    if (Object.keys(d.msgs).length > 3000 || Math.random() < 0.02) for (const [k, v] of Object.entries(d.msgs)) if (v.em < corte) delete d.msgs[k];
    salvar();
  } catch { }
}
/** devolve uma cópia do sock que registra tudo o que ele mandar para grupos */
export function comRegistro(sock, tipo) {
  if (!sock || !tipo) return sock;
  return new Proxy(sock, {
    get(alvo, k) {
      if (k === 'sendMessage') return async (jid, conteudo, opts) => { const r = await alvo.sendMessage(jid, conteudo, opts); registrar(tipo, jid, r); return r; };
      const v = alvo[k];
      return typeof v === 'function' ? v.bind(alvo) : v;
    }
  });
}

/* ---------------- grupo ---------------- */
function grupo(gid) { const d = db(); return d.grupos[gid] || (d.grupos[gid] = { apagadas: [], adv: [], historico: [] }); }
function limpar(g) {
  const c = cfg(), agora = Date.now();
  g.apagadas = (g.apagadas || []).filter(a => agora - a.em < c.periodo);
  g.adv = (g.adv || []).filter(a => !c.validadeAdv || agora - a.em < c.validadeAdv);
  if (g.punicao && g.punicao.ate && g.punicao.ate <= agora) delete g.punicao;
  return g;
}
function hist(g, txt) { g.historico = [{ em: Date.now(), txt }, ...(g.historico || [])].slice(0, 30); }

/**
 * Alguém apagou uma mensagem no grupo. Se era uma transmissão/divulgação do bot, conta.
 * Devolve null (não era) ou { tipo, apagadas, limite, adv, punicao, novaAdv }
 */
export function apagou(gid, msgId, quem) {
  const d = db(), c = d.cfg, reg = d.msgs[msgId];
  if (!reg || reg.g !== gid) return null;
  delete d.msgs[msgId];
  if (!c.ativo || !c[reg.t]) { salvar(); return null; }
  const g = limpar(grupo(gid)), agora = Date.now();
  g.apagadas.push({ em: agora, por: quem || null, tipo: reg.t });
  hist(g, `${quem ? '+' + String(quem).split('@')[0] : 'um admin'} apagou uma ${nomeTipo(reg.t)}`);
  const out = { tipo: reg.t, apagadas: g.apagadas.length, limite: c.limite, adv: g.adv.length, novaAdv: false, punicao: null, c };
  // as primeiras N apagadas são só AVISOS; a próxima depois dos avisos vira advertência
  if (g.apagadas.length > c.limite) {
    g.apagadas = [];
    g.adv.push({ em: agora });
    out.novaAdv = true; out.adv = g.adv.length; out.apagadas = 0;
    hist(g, `levou a advertência ${g.adv.length}`);
    out.punicao = punir(gid, g);
  }
  salvar(true);
  return out;
}
/** escolhe a punição pelo número de advertências */
function punir(gid, g) {
  const c = cfg(), n = g.adv.length, agora = Date.now();
  if (c.advSaida && n >= c.advSaida) { g.punicao = { tipo: 'saida', em: agora }; hist(g, 'o bot saiu do grupo'); return g.punicao; }
  if (c.advBloqueio && n >= c.advBloqueio) { g.punicao = { tipo: 'bloqueio', em: agora, ate: agora + c.tempoBloqueio }; hist(g, `bloqueio de comandos por ${txtTempo(c.tempoBloqueio)}`); return g.punicao; }
  if (c.advRestricao && n >= c.advRestricao) { g.punicao = { tipo: 'restricao', em: agora, ate: agora + c.tempoRestricao }; hist(g, `admins sem comandos por ${txtTempo(c.tempoRestricao)}`); return g.punicao; }
  return null;
}
/** punição ativa do grupo agora (restricao | bloqueio) ou null */
export function punicaoDe(gid) {
  const g = db().grupos[gid]; if (!g?.punicao) return null;
  if (g.punicao.tipo === 'saida') return null;
  if (g.punicao.ate && g.punicao.ate <= Date.now()) { delete g.punicao; hist(g, 'punição terminou'); salvar(); return null; }
  return g.punicao;
}
export function situacao(gid) { const g = limpar(grupo(gid)); return { apagadas: g.apagadas.length, adv: g.adv.length, punicao: g.punicao || null, historico: g.historico || [], c: cfg() }; }
/** perdoa: zera apagadas, advertências e punição */
export function perdoar(gid) { const g = grupo(gid); g.apagadas = []; g.adv = []; delete g.punicao; hist(g, 'o dono perdoou o grupo'); salvar(true); return true; }
/** o dono aplica uma advertência na mão */
export function advertir(gid) { const g = limpar(grupo(gid)); g.adv.push({ em: Date.now() }); hist(g, `advertência ${g.adv.length} dada pelo dono`); const p = punir(gid, g); salvar(true); return { adv: g.adv.length, punicao: p }; }
/** grupos com alguma coisa (apagadas, advertências ou punição) */
export function lista() {
  const out = [];
  for (const [gid, g0] of Object.entries(db().grupos)) { const g = limpar(g0); if (g.apagadas.length || g.adv.length || g.punicao) out.push({ gid, apagadas: g.apagadas.length, adv: g.adv.length, punicao: g.punicao || null, ultimo: g.historico?.[0] || null }); }
  return out.sort((a, b) => b.adv - a.adv || b.apagadas - a.apagadas);
}

/* ---------------- textos ---------------- */
export function resumoRegras(c = cfg()) {
  const l = [`⚠️ Cada mensagem apagada é *1 aviso*. Depois de *${c.limite} aviso(s)* em *${txtTempo(c.periodo)}*, a próxima apagada = *1 advertência* para o grupo`];
  if (c.advRestricao) l.push(`⚠️ *${c.advRestricao}* adv. → admins sem comandos do bot por *${txtTempo(c.tempoRestricao)}*`);
  if (c.advBloqueio) l.push(`🚫 *${c.advBloqueio}* adv. → comandos bloqueados no grupo por *${txtTempo(c.tempoBloqueio)}*`);
  if (c.advSaida) l.push(`🚪 *${c.advSaida}* adv. → o bot sai do grupo`);
  l.push(`⏳ Cada advertência vale por *${c.validadeAdv ? txtTempo(c.validadeAdv) : 'para sempre'}*`);
  return l.join('\n');
}
export const nomePunicao = (p) => !p ? 'nenhuma' : p.tipo === 'restricao' ? 'admins sem comandos' : p.tipo === 'bloqueio' ? 'comandos bloqueados' : 'o bot saiu';

/* ---------------- perguntas (respostas sem comando / botões) ---------------- */
export const PERGUNTAS = {
  limite: { p: '⚠️ Quantos avisos antes da advertência?', dica: 'Responda só com o número (1 a 50). Cada mensagem apagada é um aviso.', bot: [['1', '1'], ['2', '2'], ['3', '3'], ['5', '5']] },
  periodo: { p: '📅 Em quanto tempo os avisos contam?', dica: 'Responda com o tempo: 12h · 3 dias · 1 semana · 1 mês · 1 ano', bot: [['1 dia', '1d'], ['1 semana', '1 semana'], ['1 mês', '1 mes'], ['1 ano', '1 ano']] },
  advRestricao: { p: '⚠️ Com quantas advertências os admins ficam sem comandos?', dica: 'Responda com o número (0 = não usar essa punição)', bot: [['1', '1'], ['2', '2'], ['Não usar', '0']] },
  tempoRestricao: { p: '⏳ Por quanto tempo os admins ficam sem comandos?', dica: 'Responda com o tempo: 12h · 1 dia · 3 dias · 1 semana', bot: [['12 horas', '12h'], ['1 dia', '1d'], ['3 dias', '3d'], ['1 semana', '1 semana']] },
  advBloqueio: { p: '🚫 Com quantas advertências os comandos são bloqueados no grupo?', dica: 'Responda com o número (0 = não usar essa punição)', bot: [['2', '2'], ['3', '3'], ['Não usar', '0']] },
  tempoBloqueio: { p: '⏳ Por quanto tempo os comandos ficam bloqueados?', dica: 'Responda com o tempo: 1 dia · 3 dias · 1 semana · 1 mês', bot: [['1 dia', '1d'], ['3 dias', '3d'], ['1 semana', '1 semana'], ['1 mês', '1 mes']] },
  advSaida: { p: '🚪 Com quantas advertências o bot sai do grupo?', dica: 'Responda com o número (0 = o bot nunca sai)', bot: [['3', '3'], ['4', '4'], ['5', '5'], ['Nunca sair', '0']] },
  validadeAdv: { p: '🧹 Depois de quanto tempo uma advertência some?', dica: 'Responda com o tempo: 1 semana · 1 mês · 3 meses · 1 ano · nunca', bot: [['1 semana', '1 semana'], ['1 mês', '1 mes'], ['3 meses', '3 meses'], ['Nunca', 'nunca']] }
};
/** aplica a resposta de uma pergunta. Devolve { ok, msg } */
export function aplicar(campo, txt) {
  const t = String(txt || '').trim();
  if (['limite', 'advRestricao', 'advBloqueio', 'advSaida'].includes(campo)) {
    const n = parseInt(t.replace(/\D/g, '') || (/^(n[aã]o|nunca|off)/i.test(t) ? '0' : ''), 10);
    const min = campo === 'limite' ? 1 : 0;
    if (!Number.isInteger(n) || n < min || n > 50) return { ok: false, msg: `❌ Mande um número de ${min} a 50.` };
    mudar(campo, n);
    const nomes = { limite: `⚠️ Agora são *${n}* aviso(s) antes da advertência.`, advRestricao: n ? `⚠️ Com *${n}* advertência(s) os admins ficam sem comandos.` : '⚠️ Restrição dos admins *desligada*.', advBloqueio: n ? `🚫 Com *${n}* advertência(s) os comandos são bloqueados.` : '🚫 Bloqueio de comandos *desligado*.', advSaida: n ? `🚪 Com *${n}* advertência(s) o bot sai do grupo.` : '🚪 O bot *nunca* sai do grupo por isso.' };
    return { ok: true, msg: `✅ ${nomes[campo]}` };
  }
  if (['periodo', 'tempoRestricao', 'tempoBloqueio', 'validadeAdv'].includes(campo)) {
    const ms = lerTempo(t);
    if (ms === null || (ms === 0 && campo !== 'validadeAdv') || ms < 10 * 60_000 && ms !== 0 || ms > 10 * 365 * D) return { ok: false, msg: '❌ Não entendi o tempo. Exemplos: 12h · 3 dias · 2 semanas · 1 mês · 1 ano' };
    mudar(campo, ms);
    const nomes = { periodo: `📅 Os avisos contam dentro de *${txtTempo(ms)}*.`, tempoRestricao: `⏳ Admins sem comandos por *${txtTempo(ms)}*.`, tempoBloqueio: `⏳ Comandos bloqueados por *${txtTempo(ms)}*.`, validadeAdv: ms ? `🧹 Cada advertência some depois de *${txtTempo(ms)}*.` : '🧹 As advertências *nunca* somem.' };
    return { ok: true, msg: `✅ ${nomes[campo]}` };
  }
  return { ok: false, msg: '❌ Opção desconhecida.' };
}
