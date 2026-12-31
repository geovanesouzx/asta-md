/**
 * ★彡 ASTA MD 彡★ — IMPOSTO (RECEITA DO BOT)
 *
 * O dono (por comando ou pelo painel) gera uma "rodada" de imposto: cada pessoa recebe um boleto
 * com o valor de acordo com o que tem (carteira + banco, faixas progressivas como o imposto de renda:
 * cada parte do dinheiro paga a alíquota da sua faixa). O bot anuncia nos grupos quanto cada um deve,
 * com botão para pagar. Quem não paga até o vencimento: o valor + multa vira dívida (com juros e
 * negativação, do sistema de empréstimos). O que é pago vai para o tesouro.
 * Pode rodar sozinho todo mês (dia e hora configuráveis).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CFG = path.join(DIR, 'impostos-config.json'), F_EST = path.join(DIR, 'impostos.json');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const hojeBR = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaBR = () => Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
const diaBR = () => Number(new Date().toLocaleString('en-US', { day: 'numeric', timeZone: 'America/Sao_Paulo' }));
const fmt = ECO.fmt;

export const PADRAO = {
  ligado: true,
  // [a partir de quanto, alíquota %] — cada parte do dinheiro paga a alíquota da própria faixa
  faixas: [[0, 0], [10000, 2], [100000, 4], [1000000, 6], [100000000, 8], [10000000000, 10]],
  base: 'carteira+banco', // 'carteira+banco' | 'banco' | 'carteira' | 'patrimonio' (inclui a bolsa)
  prazoDias: 3, multaPct: 20, minimo: 10,
  automatico: false, diaDoMes: 1, horaCobranca: 12,
  anunciarGrupos: true, avisarPv: false, lembreteHoras: 24,
  atraso: 'bloqueio',   // 'bloqueio' (trava a economia e piora com o tempo) | 'divida' (vira dívida com multa)
  multaDiaPct: 10,      // no modo bloqueio: a multa sobe isto por dia de atraso (além da multa inicial)
  penhoraDias: 7        // no modo bloqueio: com tantos dias de atraso a Receita penhora sozinha
};
export const cfg = () => { const c = { ...PADRAO, ...lerJ(F_CFG, {}) }; c.faixas = (Array.isArray(c.faixas) && c.faixas.length ? c.faixas : PADRAO.faixas).map(([a, p]) => [Number(a) || 0, Number(p) || 0]).sort((x, y) => x[0] - y[0]); return c; };
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravarJ(F_CFG, a); return cfg(); }
const E = global.__astaImpostos || (global.__astaImpostos = lerJ(F_EST, null) || {});
E.rodadas = E.rodadas || []; E.arrecadado = E.arrecadado || 0;
const salvarEst = () => gravarJ(F_EST, E);
export const estado = () => E;

/** "10k:2, 100k:4, 1m:6" → [[0,0],[10000,2],...] */
export function lerFaixas(txt) {
  const l = String(txt || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(p => { const [a, b] = p.split(/[:=]/); const v = a.trim() === '0' ? 0 : ECO.lerValor(a.trim()); return [v, Number(String(b || '').replace('%', '').replace(',', '.'))]; });
  if (!l.length || l.some(([a, p]) => !(a >= 0) || !(p >= 0 && p <= 100))) throw new Error('Formato: 10k:2, 100k:4, 1m:6 (a partir de quanto : porcentagem)');
  if (!l.some(([a]) => a === 0)) l.unshift([0, 0]);
  return l.sort((x, y) => x[0] - y[0]);
}
export function baseDe(u, c = cfg()) {
  const w = Math.max(0, Number(u?.wallet) || 0), b = Math.max(0, Number(u?.bank) || 0);
  if (c.base === 'banco') return b; if (c.base === 'carteira') return w;
  if (c.base === 'patrimonio') return w + b + ECO.valorInvestido(u);
  return w + b;
}
/** quanto a pessoa pagaria agora + a conta faixa por faixa */
export function calcular(u, c = cfg()) {
  const base = baseDe(u, c); let total = 0; const partes = [];
  c.faixas.forEach(([de, pct], i) => {
    const ate = c.faixas[i + 1]?.[0] ?? Infinity; if (base <= de) return;
    const parte = Math.min(base, ate) - de; const v = parte * pct / 100;
    if (parte > 0) partes.push({ de, ate, pct, parte, v }); total += v;
  });
  total = Math.floor(total);
  return { base, valor: total < c.minimo ? 0 : total, partes, efetiva: base ? total / base * 100 : 0, faixa: [...c.faixas].reverse().find(([de]) => base > de)?.[1] || 0 };
}
export const pendente = (u) => (u?.imposto && !u.imposto.pago && u.imposto.valor - (u.imposto.pagoParcial || 0) > 0) ? u.imposto : null;
export const restante = (u) => { const b = pendente(u); return b ? Math.max(0, b.valor - (b.pagoParcial || 0)) : 0; };

const DIR_GRUPOS = path.resolve(DIR, '..', 'grupos');
export const grupoTemRpg = (gid) => { try { const g = JSON.parse(fs.readFileSync(path.join(DIR_GRUPOS, gid + '.json'), 'utf-8')); return (g.modorpgManual ? g.modorpg === true : true); } catch { return true; } };
/** grupos do bot com o Modo RPG ligado (opcional: só um grupo) */
export const grupoAvisos = (gid) => { try { const g = JSON.parse(fs.readFileSync(path.join(DIR_GRUPOS, gid + '.json'), 'utf-8')); return g.avisosMercado !== false && (g.avisosMercado === true || (g.modorpgManual === true && g.modorpg === true)); } catch { return false; } };
export async function gruposRpg(sock, soGrupo = null) { const COB = await import('./cobranca.js'); return (await COB.grupos(sock)).filter(g => grupoTemRpg(g.id) && (!soGrupo || g.id === soGrupo)); }
/** quem está em pelo menos um grupo com RPG: o imposto só vale para essas contas */
export async function contasNoRpg(sock, econ, soGrupo = null) {
  const COB = await import('./cobranca.js'); const gs = await gruposRpg(sock, soGrupo); const ids = new Set();
  for (const id of Object.keys(econ.users || {})) if (gs.some(g => COB.ehMembro(g, id))) ids.add(id);
  return { ids, grupos: gs.length };
}
/** cria a rodada: um boleto para cada um que tem imposto a pagar (só quem está em grupo com RPG, se `contas` vier) */
export function gerarRodada(econ, { porNome = 'Dono', contas = null, grupo = null } = {}) {
  const c = cfg(); if (!c.ligado) throw new Error('O imposto está desligado.');
  const id = `${hojeBR()}-${String(E.rodadas.length + 1).padStart(3, '0')}`, agora = Date.now(), vence = agora + c.prazoDias * 864e5;
  let n = 0, total = 0, isentos = 0, somados = 0, fora = 0;
  for (const [uid, u] of Object.entries(econ.users || {})) {
    if (contas && !contas.has(uid)) { fora++; continue; } // não está em grupo com RPG
    const r = calcular(u, c);
    if (!(r.valor > 0)) { isentos++; continue; }
    const ant = pendente(u);
    const resto = ant ? restante(u) : 0; if (ant) somados++;
    u.imposto = { rodada: id, valor: r.valor + resto, base: r.base, efetiva: r.efetiva, criado: agora, vence, pago: false, pagoParcial: 0, anterior: resto || 0 };
    n++; total += r.valor + resto; void uid;
  }
  const rod = { id, criada: agora, vence, por: porNome, n, total, isentos, somados, fora, grupo, arrecadado: 0, pagos: 0, vencidos: 0, base: c.base, faixas: c.faixas };
  E.rodadas.unshift(rod); E.rodadas = E.rodadas.slice(0, 36); E.ultimaAuto = E.ultimaAuto || null; salvarEst();
  return rod;
}
const rodada = (id) => E.rodadas.find(r => r.id === id);
/** paga (carteira primeiro, depois banco). valor = Infinity paga tudo */
export function pagar(u, valor = Infinity, econ = null) {
  const b = pendente(u); if (!b) throw new Error('Você não tem imposto para pagar. 🎉');
  const falta = restante(u);
  const quer = Math.min(falta, valor);
  const tem = Math.max(0, Number(u.wallet) || 0) + Math.max(0, Number(u.bank) || 0);
  if (tem <= 0) throw new Error('Você não tem dinheiro na carteira nem no banco.');
  const pago = Math.min(quer, tem);
  const daCarteira = Math.min(pago, Math.max(0, Number(u.wallet) || 0)); u.wallet -= daCarteira;
  const doBanco = pago - daCarteira; if (doBanco > 0) u.bank -= doBanco;
  b.pagoParcial = (b.pagoParcial || 0) + pago;
  const quitou = b.pagoParcial >= b.valor;
  if (quitou) { b.pago = true; b.pagoEm = Date.now(); if (b.vence >= Date.now()) { try { ECO.mudarScore?.(u, +15, 'imposto em dia'); } catch { } } }
  if (econ) { econ.treasury = (Number(econ.treasury) || 0) + pago; TES.registrar('imposto', pago); }
  E.arrecadado += pago; const r = rodada(b.rodada); if (r) { r.arrecadado += pago; if (quitou) r.pagos++; } salvarEst();
  return { pago, daCarteira, doBanco, quitou, resta: quitou ? 0 : b.valor - b.pagoParcial };
}
/** coleta todos os boletos em aberto de uma vez (tira da carteira e do banco de cada um) */
export function coletarTodos(econ) {
  let n = 0, total = 0, quitados = 0, parciais = 0, semDinheiro = 0;
  for (const u of Object.values(econ.users || {})) {
    if (!pendente(u)) continue; n++;
    try { const r = pagar(u, Infinity, econ); total += r.pago; if (r.quitou) quitados++; else parciais++; } catch { semDinheiro++; }
  }
  return { n, total, quitados, parciais, semDinheiro };
}
/** boletos vencidos viram dívida (com multa). Devolve quantos venceram. */
export function vencer(econ, agora = Date.now()) {
  const c = cfg(); let n = 0;
  if (c.atraso === 'bloqueio' && agora !== Infinity) {
    for (const u of Object.values(econ.users || {})) {
      const a = atraso(u, agora); if (!a) continue;
      const b = a.b; if (!b.valorOriginal) { b.valorOriginal = b.valor; const r0 = rodada(b.rodada); if (r0) r0.vencidos++; n++; }
      const novo = Math.ceil(b.valorOriginal * (1 + a.multaPct / 100));
      if (novo !== b.valor) { b.valor = novo; n++; }
      if ((b.nivelAplicado || 0) < a.nivel) { // castigo no score ao piorar de nível
        try { ECO.mudarScore?.(u, a.nivel === 1 ? -15 : a.nivel === 2 ? -25 : -35, `imposto atrasado (nível ${a.nivel})`); } catch { }
        b.nivelAplicado = a.nivel; n++;
      }
      if (a.nivel >= 3) { const hoje = new Date(agora).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); if (b.diaScore !== hoje) { b.diaScore = hoje; try { ECO.mudarScore?.(u, -10, 'imposto atrasado'); } catch { } n++; } }
      if (a.nivel >= 4) { // penhora da Receita
        let falta = restante(u); const de = { carteira: 0, banco: 0, bolsa: 0 };
        const tirar = (campo, nome) => { const t = Math.min(falta, Math.max(0, Number(u[campo]) || 0)); if (t > 0) { u[campo] -= t; falta -= t; de[nome] += t; } };
        tirar('wallet', 'carteira'); tirar('bank', 'banco');
        for (const k of Object.keys(u.carteiraInvest || {})) { if (falta <= 0) break; try { ECO.resgatar(u, k, 'tudo'); tirar('wallet', 'bolsa'); } catch { } }
        const pago = restante(u) - falta;
        if (pago > 0) { b.pagoParcial = (b.pagoParcial || 0) + pago; econ.treasury = (Number(econ.treasury) || 0) + pago; TES.registrar('imposto', pago, 'penhora'); E.arrecadado += pago; const r = rodada(b.rodada); if (r) r.arrecadado += pago; b.penhorado = (b.penhorado || 0) + pago; b.penhoraDe = de; }
        if (restante(u) <= 0) { b.pago = true; b.pagoEm = agora; const r = rodada(b.rodada); if (r) r.pagos++; }
        n++;
      }
    }
    if (n) salvarEst();
    return n;
  }
  for (const u of Object.values(econ.users || {})) {
    const b = pendente(u); if (!b || b.vence > agora) continue;
    const resto = restante(u), multa = Math.floor(resto * c.multaPct / 100), v = resto + multa;
    const d = u.divida && u.divida.valor > 0 ? u.divida : { valor: 0, tomado: 0, desde: agora, negativado: false };
    d.valor += v; d.tomado = (d.tomado || 0); d.ultimaJuros = d.ultimaJuros || agora; d.vence = Math.min(d.vence || Infinity, agora + ECO.cfg().prazoDias * 864e5); d.jurosDia = d.jurosDia ?? ECO.cfg().jurosDia;
    d.impostos = (d.impostos || 0) + v; u.divida = d;
    b.pago = false; b.vencido = true; b.viraDivida = v; b.valor = b.pagoParcial || 0; // sai da lista de boletos abertos
    try { ECO.mudarScore?.(u, -40, 'imposto vencido'); } catch { }
    const r = rodada(b.rodada); if (r) r.vencidos++;
    n++;
  }
  if (n) salvarEst();
  return n;
}
export function vencerAgora(econ) { let n = 0; for (const u of Object.values(econ.users || {})) { const b = pendente(u); if (b && b.vence > Date.now()) { b.vence = Date.now() - 1000; n++; } } vencer(econ); return n; }
export function cancelar(econ, id = null) { let n = 0; for (const u of Object.values(econ.users || {})) { const b = pendente(u); if (b && (!id || b.rodada === id)) { b.cancelado = true; b.valor = b.pagoParcial || 0; b.pago = true; n++; } } return n; }
export function perdoar(u) { const b = pendente(u); if (!b) throw new Error('Essa pessoa não tem imposto aberto.'); b.perdoado = true; b.valor = b.pagoParcial || 0; b.pago = true; return true; }

/* ===== ATRASO: bloqueio da economia que piora com o tempo ===== */
const RPG_ECO = 'perfilrpg dinheiro carteira banco depositar dep sacar saque transferir pix pixchave enviarpix fazerpix pagarcobranca cobrarpix pedirpix mover moverdinheiro loja lojarps comprar buy itens inventario inv minerar mine pescar fish explorar explore cacar caçar hunt mercado listar comprarmercado cmerc meusanuncios meusan cancelar propriedades comprarpropriedade cprop coletarpropriedades cprops habilidade habilidades desafiosemanal desafiomensal materiais precos preços vender reparar desafio forjar forge crime assaltar roubar cozinhar cook receitas plantar cultivar plant farm colher coletar harvest plantacao plantação horta comer eat vendercomida ingredientes sementes diario daily boss';
const OUTROS_ECO = 'cassino casino cassinos apostar aposta bet dobroounada caraoucoroa coinflip moeda cc dado dados dice roleta roulette double blaze crash aviaozinho foguetinho plinko tigrinho slots slot cacaniquel slotmachine fortunetiger raspadinha raspar caixamisteriosa lootbox abrircaixa bicho jogodobicho corrida cavalos horserace mines minas campominado blackjack bj 21 loteria lottery mega palpite apostarjogo x1 apostax1 desafiox1 roletaaovivo rodada rodadaaovivo apostarrodada bolsa cotacoes cotações investir invest comprarativo resgatar venderativo sacarinvest emprestimo empréstimo pegaremprestimo doar presente vagas empregos emprego trabalhar work trampar horaextra bico freela estudar empresa minhaempresa poupanca poupança cdb cdbs seguro seguros casa house lar leilao leilaorpg leiloar acoesantigas sell vaquinha cofre emprestar emprestarpara contratos pagarcontrato cartaocredito fatura lance leiloes comprarcota vendercota depositarbanco sacarbanco bolsaempresas bancos minhascotas meusbancos pagarcontrato';
export const CMDS_ECONOMIA = new Set(`${RPG_ECO} ${OUTROS_ECO}`.split(/\s+/).filter(Boolean));
// sempre liberados (para ver a situação e pagar)
export const LIBERADOS = new Set('imposto impostos tributos meuimposto boleto receita pagarimposto pagartributo carteira dinheiro perfilrpg banco divida dívida minhadivida pagardivida quitar pagaremprestimo score meuscore'.split(' '));
// nível 1: o que já trava logo no primeiro dia de atraso
const NIVEL1 = new Set('cassino casino apostar aposta bet dobroounada caraoucoroa coinflip moeda cc dado dados dice roleta roulette double blaze crash aviaozinho foguetinho plinko tigrinho slots slot cacaniquel slotmachine fortunetiger raspadinha raspar caixamisteriosa lootbox abrircaixa bicho jogodobicho corrida cavalos horserace mines minas campominado blackjack bj 21 loteria lottery mega palpite apostarjogo x1 apostax1 desafiox1 roletaaovivo apostarrodada investir invest comprarativo resgatar venderativo sacarinvest emprestimo empréstimo pegaremprestimo transferir pix doar presente empresa minhaempresa cdb cdbs poupanca poupança comprar buy loja leilao leiloar vaquinha emprestar emprestarpara cartaocredito lance comprarcota vendercota depositarbanco cofre'.split(' '));
export const NIVEIS = [null,
  { nome: '🟡 Atrasado', faz: 'cassino, bolsa, pix, doações, empréstimos, empresa, poupança e compras bloqueados' },
  { nome: '🟠 Dinheiro travado', faz: 'TODOS os comandos de economia bloqueados (sacar, depositar, trabalhar…)' },
  { nome: '🔴 Bloqueio total', faz: 'tudo bloqueado, a multa continua subindo e o score cai todo dia' },
  { nome: '⚖️ Penhora', faz: 'a Receita tira à força o que a pessoa deve' }];
/** situação de atraso do imposto: { dias, nivel 1-4, multaPct } ou null */
export function atraso(u, agora = Date.now()) {
  const b = pendente(u); if (!b || b.vence > agora) return null;
  const c = cfg(), dias = (agora - b.vence) / 864e5;
  const nivel = dias < 1 ? 1 : dias < 3 ? 2 : dias < c.penhoraDias ? 3 : 4;
  return { dias, nivel, multaPct: Math.min(300, c.multaPct + Math.floor(dias) * c.multaDiaPct), b };
}
/** devolve a mensagem de bloqueio (ou null se pode usar o comando) */
export function bloqueio(u, comando) {
  if (cfg().atraso !== 'bloqueio') return null;
  const cmd = String(comando || '').toLowerCase();
  if (LIBERADOS.has(cmd) || !CMDS_ECONOMIA.has(cmd)) return null;
  const a = atraso(u); if (!a) return null;
  if (a.nivel === 1 && !NIVEL1.has(cmd)) return null;
  const falta = restante(u);
  return `🏛️ *IMPOSTO ATRASADO — ${NIVEIS[Math.min(3, a.nivel)].nome.toUpperCase()}*\n\nVocê não pagou o imposto no prazo (${Math.floor(a.dias * 24)}h de atraso).\n🔒 ${NIVEIS[Math.min(3, a.nivel)].faz}.\n\n🧾 Deve agora: *${fmt(falta)}* (multa de ${a.multaPct}% e subindo ${cfg().multaDiaPct}% por dia)\n${a.nivel < 3 ? `⏳ Em ${a.nivel === 1 ? 'menos de 1 dia' : Math.ceil(3 - a.dias) + ' dia(s)'} fica pior.` : `⚖️ Com ${cfg().penhoraDias} dias de atraso, a Receita penhora seus bens.`}\n\n💡 Pague e tudo volta ao normal na hora.`;
}

/* ===== textos ===== */
export function tabelaFaixas(c = cfg()) {
  return c.faixas.map(([de, pct], i) => { const ate = c.faixas[i + 1]?.[0]; return `• ${ate ? `${ECO.abrev(de)} a ${ECO.abrev(ate)}` : `acima de ${ECO.abrev(de)}`}: *${String(pct).replace('.', ',')}%*`; }).join('\n');
}
export function textoBoleto(u, nomeBot = 'ASTA MD') {
  const b = pendente(u); if (!b) return null;
  const c = cfg(), falta = restante(u), at = atraso(u), atrasoTxt = at ? `\n\n🚨 *ATRASADO — ${NIVEIS[Math.min(4, at.nivel)].nome}* (${Math.floor(at.dias * 24)}h)\n🔒 ${NIVEIS[Math.min(4, at.nivel)].faz}\n📈 Multa: ${at.multaPct}% (sobe ${c.multaDiaPct}% por dia)` : '';
  return `╭━━━⊱ 🧾 *IMPOSTO — RECEITA ${String(nomeBot).toUpperCase().slice(0, 24)}* ⊱━━━╮\n\n💰 Base (${c.base.replace('+', ' + ')}): ${fmt(b.base)}\n📊 Alíquota efetiva: ${b.efetiva.toFixed(2).replace('.', ',')}%${b.anterior ? `\n➕ Restante da rodada anterior: ${fmt(b.anterior)}` : ''}\n\n🧾 Valor: *${fmt(b.valor)}*${b.pagoParcial ? `\n✅ Já pagou: ${fmt(b.pagoParcial)}\n⏳ Falta: *${fmt(falta)}*` : ''}${atrasoTxt}\n📅 ${at ? '⚠️ *VENCIDO*' : `Vence: ${new Date(b.vence).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`}\n\n${c.atraso === 'bloqueio' ? `⚠️ Não pagou no prazo: multa de ${c.multaPct}% (+${c.multaDiaPct}% por dia), a economia *trava* (cassino, pix, bolsa… e depois tudo) e com ${c.penhoraDias} dias a Receita *penhora* seus bens.` : `⚠️ Não pagou até o vencimento: vira *dívida* com ${c.multaPct}% de multa e juros (pode negativar).`}\n💡 Paga com o dinheiro da carteira e, se faltar, do banco.\n╰━━━━━━━━━━━━━━━━━━━━╯`;
}

/* ===== anúncios nos grupos ===== */
export async function anunciarGrupos(sock, econ, { prefixo = '.', nomeBot = 'ASTA MD', aoTerminar, soGrupo = null } = {}) {
  const COB = await import('./cobranca.js');
  const BM = await import('./buttonMenu.js');
  const dev = Object.entries(econ.users || {}).filter(([, u]) => pendente(u));
  if (!dev.length) return { grupos: 0, pessoas: 0 };
  const planos = [];
  for (const g of await COB.grupos(sock)) {
    if (soGrupo ? g.id !== soGrupo : !grupoAvisos(g.id)) continue; // automático: só grupos que ligaram os avisos (.avisosmercado on ou .modorpg on)
    const aqui = dev.filter(([id]) => COB.ehMembro(g, id)).sort((a, b) => restante(b[1]) - restante(a[1]));
    if (aqui.length) planos.push([g, aqui]);
  }
  const pessoas = new Set(planos.flatMap(([, l]) => l.map(([id]) => id))).size;
  (async () => {
    let ok = 0;
    for (const [g, aqui] of planos.slice(0, 40)) {
      const vis = aqui.slice(0, 40), venc = Math.min(...vis.map(([, u]) => u.imposto.vence));
      const txt = `🏛️ *IMPOSTO — RECEITA ${String(nomeBot).toUpperCase().slice(0, 24)}*\n\nO bot analisou quanto cada um tem (${cfg().base.replace('+', ' + ')}) e calculou a porcentagem de cada membro. Quem tem pouco dinheiro é isento.\n\n${vis.map(([id, u], i) => `${i + 1}. @${String(id).split('@')[0]} — *${fmt(restante(u))}* (${(u.imposto.efetiva || 0).toFixed(2).replace('.', ',')}% de ${ECO.abrev(u.imposto.base)})${u.imposto.pagoParcial ? ' · parte paga' : ''}`).join('\n')}${aqui.length > vis.length ? `\n… e mais ${aqui.length - vis.length}` : ''}\n\n💰 Total do grupo: ${fmt(aqui.reduce((a, [, u]) => a + restante(u), 0))}\n📅 Vence: ${new Date(venc).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}\n${cfg().atraso === 'bloqueio' ? `⚠️ Quem não pagar no prazo: multa crescente e a economia *trava* (piora a cada dia; com ${cfg().penhoraDias} dias, penhora)` : `⚠️ Quem não pagar: vira dívida com ${cfg().multaPct}% de multa`}\n\n👇 Toque para pagar o seu`;
      try { await BM.sendButtons(sock, g.id, { text: txt, footer: '★彡 ASTA MD 彡★ · imposto', mentions: vis.map(([id]) => id), buttons: [BM.quickReply('🧾 Pagar meu imposto', `${prefixo}pagarimposto tudo`), BM.quickReply('📋 Ver meu boleto', `${prefixo}imposto`)] }); ok++; }
      catch { try { await sock.sendMessage(g.id, { text: `${txt}\n\n💡 ${prefixo}pagarimposto tudo`, mentions: vis.map(([id]) => id) }); ok++; } catch { } }
      await new Promise(r => setTimeout(r, 3000));
    }
    try { await aoTerminar?.({ grupos: planos.length, enviados: ok, pessoas }); } catch { }
  })();
  return { grupos: planos.length, pessoas };
}
export async function avisarPv(sock, econ, { prefixo = '.', nomeBot = 'ASTA MD', ids = null } = {}) {
  const BM = await import('./buttonMenu.js');
  const lista = Object.entries(econ.users || {}).filter(([id, u]) => pendente(u) && (!ids || ids.includes(id))).slice(0, 80);
  (async () => { for (const [id, u] of lista) { const t = textoBoleto(u, nomeBot); try { await BM.sendButtons(sock, id, { text: t, footer: '★彡 ASTA MD 彡★ · imposto', buttons: [BM.quickReply('🧾 Pagar tudo', `${prefixo}pagarimposto tudo`), BM.quickReply('💵 Pagar uma parte', `${prefixo}pagarimposto`)] }); } catch { try { await sock.sendMessage(id, { text: t }); } catch { } } await new Promise(r => setTimeout(r, 2500)); } })();
  return lista.length;
}

/* ===== relógio: vencimentos, cobrança automática, lembrete ===== */
export function iniciar() {
  if (global.__astaImpostoIniciado) return; global.__astaImpostoIniciado = true;
  const tique = async () => {
    try {
      const DB = await import('../../utils/database.js');
      const econ = DB.loadEconomy();
      const nV = ECO.comContexto({ cmd: 'imposto', porNome: 'Receita (vencimento)' }, () => vencer(econ));
      const c = cfg(); let mudou = nV > 0;
      const mes = hojeBR().slice(0, 7);
      const sock = global.__nazunaSock;
      const P = global.__astaPrefixoAtual || '.';
      const nomeBot = (() => { try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } })();
      if (c.ligado && c.automatico && E.ultimaAuto !== mes && diaBR() >= c.diaDoMes && horaBR() >= c.horaCobranca) {
        E.ultimaAuto = mes; salvarEst();
        const cRpg = sock?.user ? await contasNoRpg(sock, econ) : null;
        const r = gerarRodada(econ, { porNome: 'Automático', contas: cRpg?.ids || new Set() }); mudou = true;
        if (sock?.user && r.n) { DB.saveEconomy(econ); mudou = false; if (c.anunciarGrupos) await anunciarGrupos(sock, econ, { prefixo: P, nomeBot }); if (c.avisarPv) await avisarPv(sock, econ, { prefixo: P, nomeBot }); }
      }
      // lembrete: X horas antes de vencer, anuncia de novo nos grupos (uma vez por rodada)
      const r0 = E.rodadas[0];
      if (r0 && c.lembreteHoras > 0 && !r0.lembrado && r0.vence - Date.now() < c.lembreteHoras * 36e5 && r0.vence > Date.now() && sock?.user) {
        r0.lembrado = true; salvarEst();
        if (c.anunciarGrupos) await anunciarGrupos(sock, econ, { prefixo: P, nomeBot });
      }
      if (mudou) ECO.comContexto({ cmd: 'imposto', porNome: 'Receita (vencimento)' }, () => DB.saveEconomy(econ));
    } catch (e) { console.error('[IMPOSTO]', e.message); }
  };
  const t = setInterval(tique, 10 * 60e3); t.unref?.();
  setTimeout(tique, 20000).unref?.();
}
