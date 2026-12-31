/**
 * ★彡 ASTA MD  彡★ — TEMPORADA MENSAL, RESUMO DA SEMANA E METAS
 *  • Temporada: todo mês, ranking de 💰 mais rico, 📈 quem mais cresceu e 🏢 maior empresa. Na virada do mês
 *    o bot paga os prêmios (do tesouro), anuncia com imagem do pódio nos grupos RPG e começa outra.
 *  • Resumo da semana: domingo à noite, cada um que mexeu na economia recebe no privado como foi a semana.
 *  • Metas: 3 diárias + 2 semanais (trabalhar, investir, depositar...), com prêmio ao completar.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_T = path.join(DIR, 'temporada-eco.json'), F_M = path.join(DIR, 'metas.json'), F_CFG = path.join(DIR, 'temporada-config.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravar = (f, o) => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { } };
const fmt = ECO.fmt;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const mesSP = () => hojeSP().slice(0, 7);
function semanaSP() { const d = new Date(hojeSP() + 'T12:00:00Z'); const dia = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - dia); return d.toISOString().slice(0, 10); } // segunda-feira da semana

export const PADRAO = { temporada: true, premios: [5000000, 2000000, 1000000], categorias: { rico: true, cresceu: true, empresa: true }, resumoSemanal: true, resumoDia: 0, resumoHora: 20, metas: true, premioMetasMult: 1 };
export const cfg = () => ({ ...PADRAO, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravar(F_CFG, a); return cfg(); }
export const CATS = { rico: '💰 Mais rico', cresceu: '📈 Quem mais cresceu', empresa: '🏢 Maior empresa' };

/* ======================= TEMPORADA ======================= */
export const estadoT = () => lerJ(F_T, { mes: '', inicio: 0, iniPat: {}, historico: [] });
function nomeDe(id) { const p = ECO.quem(id); return p.nome || (p.num ? `+${p.num}` : String(id).split('@')[0]); }
export async function ranking(econ) {
  const st = estadoT(); let EMP = null; try { EMP = await import('./empresas.js'); } catch { }
  const l = Object.entries(econ.users || {}).map(([id, u]) => { const pat = ECO.patrimonio(u); return { id, nome: nomeDe(id), pat, cresceu: pat - (st.iniPat?.[id] ?? pat), empresa: u.empresa && EMP ? EMP.valorEmpresa(EMP.atualizar(u.empresa)) : 0, empNome: u.empresa?.nome }; }).filter(x => x.pat > 0 || x.empresa > 0);
  return { rico: [...l].sort((a, b) => b.pat - a.pat).slice(0, 10), cresceu: [...l].filter(x => x.cresceu > 0).sort((a, b) => b.cresceu - a.cresceu).slice(0, 10), empresa: [...l].filter(x => x.empresa > 0).sort((a, b) => b.empresa - a.empresa).slice(0, 10) };
}
export const premiosAgora = () => cfg().premios.map(v => Math.round(v * inf()));
export function garantirTemporada(econ) { const st = estadoT(); return st.mes ? st : novaTemporada(econ); }
function novaTemporada(econ) { const st = estadoT(); st.mes = mesSP(); st.inicio = Date.now(); st.iniPat = {}; for (const [id, u] of Object.entries(econ.users || {})) st.iniPat[id] = Math.round(ECO.patrimonio(u)); gravar(F_T, st); return st; }
/** fecha a temporada: paga os prêmios e devolve o resultado (para anunciar) */
export async function fecharTemporada(econ) {
  const st = estadoT(); const c = cfg(); const r = await ranking(econ); const pr = premiosAgora(); const res = { mes: st.mes, cats: {} };
  for (const k of Object.keys(CATS)) {
    if (!c.categorias[k]) continue;
    res.cats[k] = r[k].slice(0, 3).map((x, i) => { const u = econ.users[x.id]; const v = pr[i] || 0; if (u && v) { u.wallet = (Number(u.wallet) || 0) + v; econ.treasury = Math.max(0, (Number(econ.treasury) || 0) - v); TES.registrar('temporada', -v, `${CATS[k]} ${i + 1}º`); } return { ...x, premio: v }; });
  }
  st.historico = [{ mes: st.mes, fim: Date.now(), cats: res.cats }, ...(st.historico || [])].slice(0, 24); gravar(F_T, st);
  return res;
}
export async function podioPng(res, titulo) {
  const { T, FD, FT, fundo, cabecalho, rodape, png, escX } = ECO.VIS;
  const W = 1080, P = 44; let y = 180, corpo = '';
  const cores = ['#fbbf24', '#cbd5e1', '#d97706'];
  for (const [k, l] of Object.entries(res.cats)) {
    if (!l?.length) continue;
    corpo += `<text x="${P}" y="${y + 30}" fill="${T.tx}" font-size="30" font-weight="700" ${FT}>${escX(CATS[k].replace(/^\S+\s/, ''))}</text>`; y += 50;
    const bw = (W - 2 * P - 32) / 3, ordem = [1, 0, 2], alt = [150, 200, 120];
    ordem.forEach((i, j) => {
      const x = l[i]; if (!x) return; const h = alt[i], xx = P + j * (bw + 16), yy = y + 210 - h;
      corpo += `<text x="${xx + bw / 2}" y="${yy - 64}" fill="${T.tx}" font-size="24" font-weight="700" text-anchor="middle" ${FT}>${escX(String(x.nome).slice(0, 18))}</text>
      <text x="${xx + bw / 2}" y="${yy - 30}" fill="${T.tx3}" font-size="20" text-anchor="middle" ${FT}>${escX(k === 'empresa' ? (x.empNome || '').slice(0, 20) : ECO.abrev(k === 'cresceu' ? x.cresceu : x.pat))}</text>
      <rect x="${xx}" y="${yy}" width="${bw}" height="${h}" rx="18" fill="${cores[i]}" fill-opacity=".18" stroke="${cores[i]}" stroke-opacity=".6"/>
      <text x="${xx + bw / 2}" y="${yy + 62}" fill="${cores[i]}" font-size="54" font-weight="700" text-anchor="middle" ${FD}>${i + 1}º</text>
      ${x.premio ? `<text x="${xx + bw / 2}" y="${yy + 100}" fill="${T.tx2}" font-size="20" text-anchor="middle" ${FT}>+${escX(ECO.abrev(x.premio))}</text>` : ''}`;
    });
    y += 250;
  }
  const H = y + 60;
  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${fundo(W, H)}${cabecalho(W, titulo, 'temporada da economia')}${corpo}${rodape(W, H)}</svg>`);
}

/* ======================= RESUMO DA SEMANA ======================= */
export async function resumoSemana(econ, id) {
  const u = econ.users?.[id]; if (!u) return null;
  const movs = ECO.movimentos({ id, dias: 7, limite: 3000 }).filter(m => m.campo !== 'divida');
  let entrou = 0, saiu = 0; const por = {};
  for (const m of movs) { if (m.delta > 0) entrou += m.delta; else saiu -= m.delta; por[m.cmd || '?'] = (por[m.cmd || '?'] || 0) + m.delta; }
  const top = Object.entries(por).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const imposto = -(por.imposto || 0) - (por.pagarimposto || 0);
  let investiu = null; try { const PORT = await import('./portfolio.js'); const s = PORT.serieDe(id, '7d'); if (s.length > 1) investiu = s.at(-1)[1] - s[0][1]; } catch { }
  const rank = Object.entries(econ.users || {}).map(([k, x]) => [k, ECO.patrimonio(x)]).sort((a, b) => b[1] - a[1]).findIndex(([k]) => k === id) + 1;
  return { n: movs.length, entrou, saiu, saldo: entrou - saiu, top, imposto, investiu, rank, pat: ECO.patrimonio(u), parcelas: u.divida?.plano ? u.divida.valor : 0 };
}
export const textoResumo = (r, nome = '') => `📅 *SUA SEMANA${nome ? ' — ' + nome.toUpperCase() : ''}*\n\n💵 Entrou: *${fmt(r.entrou)}*\n💸 Saiu: *${fmt(r.saiu)}*\n${r.saldo >= 0 ? '📈' : '📉'} Resultado: *${r.saldo >= 0 ? '+' : ''}${fmt(r.saldo)}*\n${r.top.length ? `\n🏅 O que mais deu dinheiro:\n${r.top.map(([c, v]) => `• .${c}: +${fmt(v)}`).join('\n')}\n` : ''}${r.investiu != null ? `\n📊 Investimentos: ${r.investiu >= 0 ? '+' : ''}${fmt(r.investiu)} na semana` : ''}${r.imposto > 0 ? `\n🏛️ Imposto pago: ${fmt(r.imposto)}` : ''}${r.parcelas ? `\n🧾 Falta do empréstimo: ${fmt(r.parcelas)}` : ''}\n\n🏆 Você está em *${r.rank}º* no ranking (patrimônio ${fmt(r.pat)})\n💡 .metas · .temporadaeco · .investimentos`;

/* ======================= METAS ======================= */
const CASSINO = ['apostar', 'aposta', 'bet', 'slots', 'roleta', 'dobroounada', 'caraoucoroa', 'coinflip', 'dado', 'crash', 'plinko', 'tigrinho', 'mines', 'blackjack', 'bj', 'raspadinha', 'double', 'bicho', 'corrida', 'x1', 'apostarrodada'];
export const POOL_D = [
  { id: 'trab3', nome: 'Trabalhe 3 vezes', cmds: ['trabalhar', 'work', 'bico'], alvo: 3, premio: 2000 },
  { id: 'invest1', nome: 'Faça 1 investimento', cmds: ['investir', 'invest', 'comprarativo', 'compraem', 'cdb', 'poupanca'], alvo: 1, premio: 1500 },
  { id: 'dep1', nome: 'Deposite em algum banco', cmds: ['depositar', 'dep', 'depositarbanco'], alvo: 1, premio: 1000 },
  { id: 'pix2', nome: 'Faça 2 pix', cmds: ['pix', 'transferir'], alvo: 2, premio: 1000 },
  { id: 'diario', nome: 'Pegue o prêmio diário', cmds: ['diario', 'daily'], alvo: 1, premio: 800 },
  { id: 'cas3', nome: 'Jogue 3 vezes no cassino', cmds: CASSINO, alvo: 3, premio: 1200 },
  { id: 'cota1', nome: 'Compre uma cota de empresa', cmds: ['comprarcota', 'compraroferta', 'investir'], alvo: 1, premio: 2500, so: 'cota' },
  { id: 'minerar2', nome: 'Minere, pesque ou explore 2 vezes', cmds: ['minerar', 'mine', 'pescar', 'fish', 'explorar', 'explore', 'cacar', 'hunt'], alvo: 2, premio: 1200 }
];
export const POOL_S = [
  { id: 'trab20', nome: 'Trabalhe 20 vezes', cmds: ['trabalhar', 'work', 'bico'], alvo: 20, premio: 15000 },
  { id: 'inv5', nome: 'Faça 5 investimentos', cmds: ['investir', 'invest', 'comprarativo', 'compraem', 'cdb', 'poupanca', 'comprarcota', 'compraroferta'], alvo: 5, premio: 12000 },
  { id: 'dep5', nome: 'Deposite 5 vezes', cmds: ['depositar', 'dep', 'depositarbanco'], alvo: 5, premio: 8000 },
  { id: 'parc2', nome: 'Pague 2 parcelas de empréstimo', cmds: ['pagarparcela'], alvo: 2, premio: 10000 },
  { id: 'cas15', nome: 'Jogue 15 vezes no cassino', cmds: CASSINO, alvo: 15, premio: 9000 },
  { id: 'diario5', nome: 'Pegue o diário 5 dias', cmds: ['diario', 'daily'], alvo: 5, premio: 10000 }
];
function sortear(pool, n, semente) { let h = 0; for (const ch of semente) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const l = [...pool]; const r = []; while (r.length < n && l.length) { h = (h * 1103515245 + 12345) >>> 0; r.push(l.splice(h % l.length, 1)[0]); } return r; }
const MET = global.__astaMetas || (global.__astaMetas = { d: null, ult: new Map() });
function dados() { if (!MET.d) MET.d = lerJ(F_M, { dia: '', semana: '', users: {} }); const d = MET.d; const h = hojeSP(), s = semanaSP(); if (d.dia !== h) { d.dia = h; for (const u of Object.values(d.users)) { u.d = {}; u.rd = []; } } if (d.semana !== s) { d.semana = s; for (const u of Object.values(d.users)) { u.s = {}; u.rs = []; } } return d; }
let salvarT = null; const salvarMetas = () => { clearTimeout(salvarT); salvarT = setTimeout(() => gravar(F_M, MET.d), 1500); };
export function metasDe(id) {
  const d = dados(); const u = d.users[id] || { d: {}, s: {}, rd: [], rs: [] };
  const dia = sortear(POOL_D, 3, id + d.dia), sem = sortear(POOL_S, 2, id + d.semana), m = cfg().premioMetasMult * inf();
  return { dia: dia.map(x => ({ ...x, prog: Math.min(x.alvo, u.d?.[x.id] || 0), feita: (u.d?.[x.id] || 0) >= x.alvo, pega: (u.rd || []).includes(x.id), premio: Math.round(x.premio * m) })), sem: sem.map(x => ({ ...x, prog: Math.min(x.alvo, u.s?.[x.id] || 0), feita: (u.s?.[x.id] || 0) >= x.alvo, pega: (u.rs || []).includes(x.id), premio: Math.round(x.premio * m) })) };
}
function contar(id, cmd) {
  if (!cfg().metas) return; const d = dados(); const k = `${id}|${cmd}`, agora = Date.now();
  if (agora - (MET.ult.get(k) || 0) < 1500) return; MET.ult.set(k, agora); if (MET.ult.size > 5000) MET.ult.clear();
  const u = d.users[id] = d.users[id] || { d: {}, s: {}, rd: [], rs: [] }; const ms = metasDe(id);
  for (const x of ms.dia) if (x.cmds.includes(cmd) && (!x.so || cmd !== 'investir')) u.d[x.id] = (u.d[x.id] || 0) + 1;
  for (const x of ms.sem) if (x.cmds.includes(cmd)) u.s[x.id] = (u.s[x.id] || 0) + 1;
  salvarMetas();
}
/** paga as metas completas ainda não resgatadas */
export function resgatar(econ, id) {
  const d = dados(); const u = d.users[id] = d.users[id] || { d: {}, s: {}, rd: [], rs: [] }; const ms = metasDe(id); const eu = econ.users?.[id]; if (!eu) throw new Error('Conta não encontrada.');
  let t = 0; const pegas = [];
  for (const x of ms.dia) if (x.feita && !x.pega) { t += x.premio; u.rd.push(x.id); pegas.push(x.nome); }
  for (const x of ms.sem) if (x.feita && !x.pega) { t += x.premio; u.rs.push(x.id); pegas.push(x.nome); }
  if (!t) throw new Error('Nenhuma meta completa para resgatar ainda. Veja com .metas');
  eu.wallet = (Number(eu.wallet) || 0) + t; const doTes = Math.min(t, Math.max(0, Number(econ.treasury) || 0)); if (doTes) { econ.treasury -= doTes; TES.registrar('missoes', -doTes, 'metas'); }
  salvarMetas(); return { total: t, pegas };
}

/* metas: conta as ações assim que o módulo carrega (não depende do relógio) */
if (!global.__astaMetasOuvindo) { global.__astaMetasOuvindo = true; ECO.EV.on('mov', (m) => { try { if (m.cmd && m.id && (m.proprio || m.por === m.id)) contar(m.id, String(m.cmd).toLowerCase()); } catch { } }); }

/* ======================= RELÓGIO ======================= */
export function iniciar() {
  if (global.__astaTempIniciado) return; global.__astaTempIniciado = true;
  const tique = async () => {
    try {
      const DBm = await import('../../utils/database.js'); const c = cfg(); const st = estadoT(); const sock = global.__nazunaSock;
      if (c.temporada) {
        if (!st.mes) { novaTemporada(DBm.loadEconomy()); }
        else if (st.mes !== mesSP()) {
          const econ = DBm.loadEconomy(); const res = await fecharTemporada(econ); DBm.saveEconomy(econ); novaTemporada(econ);
          try {
            const FIN = await import('./financas.js'); const txt = `🏆 *FIM DA TEMPORADA ${res.mes}!*\n\n${Object.entries(res.cats).map(([k, l]) => `${CATS[k]}\n${l.map((x, i) => `${['🥇', '🥈', '🥉'][i]} ${x.nome}${x.premio ? ` (+${fmt(x.premio)})` : ''}`).join('\n')}`).join('\n\n')}\n\n🚀 Começou a temporada ${mesSP()}! Ranking: .temporadaeco`;
            await FIN.anunciar(txt, 'temporada');
          } catch { }
        }
      }
      // resumo semanal (domingo à noite)
      const agora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
      if (c.resumoSemanal && sock?.user && agora.getDay() === c.resumoDia && agora.getHours() === c.resumoHora && st.ultimoResumo !== semanaSP()) {
        const s2 = estadoT(); s2.ultimoResumo = semanaSP(); gravar(F_T, s2);
        const econ = DBm.loadEconomy(); const ativos = new Set(ECO.movimentos({ dias: 7, limite: 20000 }).map(m => m.id));
        let n = 0; for (const id of ativos) { if (n >= 150 || !econ.users?.[id]) continue; const r = await resumoSemana(econ, id); if (!r || r.n < 3) continue; await sock.sendMessage(id, { text: textoResumo(r) }).catch(() => { }); n++; await new Promise(z => setTimeout(z, 2500)); }
      }
    } catch (e) { console.error('[TEMPORADA]', e.message); }
  };
  setTimeout(tique, 60e3).unref?.(); const t = setInterval(tique, 10 * 60e3); t.unref?.();
}
