/**
 * ★彡 ASTA MD  彡★ — PROTEÇÃO DA ECONOMIA
 *  • Alertas (no privado do dono e no painel): alguém ganhou muito de repente; várias contas mandando
 *    dinheiro para a mesma pessoa (cara de multicontas ou de bug sendo explorado).
 *  • Limite diário de pix e de doação por pessoa (configurável; dono e subdonos não têm limite).
 *  • Registro do que o dono e os subdonos fizeram (dar/tirar dinheiro, perdoar, cobrar, imposto…).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CFG = path.join(DIR, 'protecao-config.json'), F_AL = path.join(DIR, 'alertas.json'), F_AUD = path.join(DIR, 'auditoria.jsonl');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const fmt = ECO.fmt;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

export const PADRAO = {
  alertas: true, alertaPv: true,
  ganhoMin: 5000000, ganhoPct: 300, ganhoJanelaMin: 60,  // ganhou mais que isto (e mais que X% do que tinha) em 1h
  funilContas: 4, funilJanelaMin: 60,                     // N contas diferentes mandando para a mesma pessoa em 1h
  limitePixDia: 0, limiteDoarDia: 0                        // 0 = sem limite
};
// comandos do dono que não contam como "ganho suspeito" (ele mesmo deu)
const IGNORAR = new Set(['painel', 'adicionardinheiro', 'rpgadd', 'removerdinheiro', 'rpgremove', 'juros', 'inflacao', 'resgatar', 'sacar', 'saque', 'depositar', 'dep', 'social', 'imposto', 'cobrar']);
const ENVIOS = new Set(['pix', 'transferir', 'doar', 'presente', 'pagarcontrato', 'emprestar']);
export const cfg = () => ({ ...PADRAO, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravarJ(F_CFG, a); return cfg(); }

/* ======================= ALERTAS ======================= */
const AL = global.__astaAlertas || (global.__astaAlertas = lerJ(F_AL, []));
const JAN = global.__astaProtJanela || (global.__astaProtJanela = { ganhos: new Map(), funil: new Map(), avisado: new Map() });
export const alertas = () => AL;
function alertar(tipo, id, texto, dados = {}) {
  const chave = `${tipo}|${id}`; const ult = JAN.avisado.get(chave) || 0;
  if (Date.now() - ult < 6 * 36e5) return; // no máximo 1 aviso do mesmo tipo/pessoa a cada 6 h
  JAN.avisado.set(chave, Date.now());
  const a = { t: Date.now(), tipo, id, texto, ...dados, visto: false };
  AL.unshift(a); if (AL.length > 300) AL.length = 300; gravarJ(F_AL, AL);
  try { ECO.EV.emit('alerta-prot', a); } catch { }
  const c = cfg(); const sock = global.__nazunaSock;
  if (c.alertaPv && sock?.user) {
    try {
      const conf = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8'));
      const dono = `${String(conf.numerodono || '').replace(/\D/g, '')}@s.whatsapp.net`;
      if (dono.length > 20) sock.sendMessage(dono, { text: `🚨 *ALERTA DA ECONOMIA*\n\n${texto}\n\n🖥️ Veja no painel: Economia ➜ Proteção` }).catch(() => { });
    } catch { }
  }
}
export function marcarVistos() { for (const a of AL) a.visto = true; gravarJ(F_AL, AL); }
function analisar(m) {
  const c = cfg(); if (!c.alertas || m.campo === 'divida') return;
  const agora = Date.now();
  // 1) ganho súbito
  if (m.delta > 0 && !IGNORAR.has(m.cmd)) {
    const l = (JAN.ganhos.get(m.id) || []).filter(x => agora - x.t < c.ganhoJanelaMin * 60e3); l.push({ t: agora, v: m.delta, cmd: m.cmd }); JAN.ganhos.set(m.id, l);
    const soma = l.reduce((a, x) => a + x.v, 0); const antes = Math.max(1, (m.saldo || 0) - soma);
    if (soma >= c.ganhoMin * inf() && soma / antes * 100 >= c.ganhoPct) {
      const porCmd = {}; for (const x of l) porCmd[x.cmd] = (porCmd[x.cmd] || 0) + x.v;
      alertar('ganho', m.id, `💸 ${m.nome || m.num || m.id.split('@')[0]} ganhou *${fmt(soma)}* em ${c.ganhoJanelaMin} min (tinha ~${fmt(antes)}).\nDe onde veio: ${Object.entries(porCmd).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${fmt(v)}`).join(' · ')}`, { valor: soma, nome: m.nome, num: m.num });
    }
  }
  // 2) várias contas mandando para a mesma pessoa
  if (m.delta > 0 && ENVIOS.has(m.cmd) && m.por && m.por !== m.id) {
    const l = (JAN.funil.get(m.id) || []).filter(x => agora - x.t < c.funilJanelaMin * 60e3); l.push({ t: agora, de: m.por, v: m.delta, deNome: m.porNome }); JAN.funil.set(m.id, l);
    const contas = new Set(l.map(x => x.de));
    if (contas.size >= c.funilContas) alertar('funil', m.id, `🕵️ *${contas.size} contas diferentes* mandaram dinheiro para ${m.nome || m.num || m.id.split('@')[0]} em ${c.funilJanelaMin} min (total ${fmt(l.reduce((a, x) => a + x.v, 0))}).\nQuem mandou: ${[...new Set(l.map(x => x.deNome || x.de.split('@')[0]))].slice(0, 8).join(', ')}\nPode ser multicontas juntando dinheiro.`, { contas: [...contas], nome: m.nome, num: m.num });
  }
}

/* ======================= LIMITES DIÁRIOS ======================= */
/** lança erro se passar do limite do dia; senão, soma ao contador. tipo: 'pix' | 'doar' */
export function checarLimite(u, tipo, valor) {
  const c = cfg(); const lim = (tipo === 'pix' ? c.limitePixDia : c.limiteDoarDia) * inf();
  if (!(lim > 0)) return;
  const l = u.limites = u.limites?.dia === hoje() ? u.limites : { dia: hoje(), pix: 0, doar: 0 };
  if ((l[tipo] || 0) + valor > lim) throw new Error(`🛡️ Limite diário de ${tipo === 'pix' ? 'pix/transferência' : 'doação'}: ${fmt(lim)}. Hoje você já mandou ${fmt(l[tipo] || 0)}; dá para mais ${fmt(Math.max(0, lim - (l[tipo] || 0)))}.`);
  l[tipo] = (l[tipo] || 0) + valor;
}

/* ======================= REGISTRO DOS DONOS ======================= */
export const CMDS_AUDITADOS = new Set(['adicionardinheiro', 'rpgadd', 'removerdinheiro', 'rpgremove', 'perdoardivida', 'limparnome', 'cobrar', 'cobrardivida', 'cobrarimposto', 'impostoconfig', 'configimposto', 'eventoeco', 'autoexclusao', 'cassino', 'resetrpg', 'avisosmercado', 'cobrancasgrupo']);
export function registrar(e) { try { fs.appendFileSync(F_AUD, JSON.stringify({ t: Date.now(), ...e }) + '\n'); } catch { } }
export function auditoria(limite = 300) {
  try { const l = fs.readFileSync(F_AUD, 'utf-8').trim().split('\n').filter(Boolean); return l.slice(-limite).reverse().map(x => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean); } catch { return []; }
}

export function iniciar() {
  if (global.__astaProtIniciado) return; global.__astaProtIniciado = true;
  ECO.EV.on('mov', (m) => { try { analisar(m); } catch { } });
}
