/**
 * ★彡 ASTA MD 彡★ — CARTÕES DE CRÉDITO DOS BANCOS DOS JOGADORES
 * O dono do banco liga os cartões, escolhe o limite máximo, os juros do atraso e a anuidade.
 * O cliente pede o cartão; o limite sai pelo score. O que ele gasta sai do caixa do banco (liquidado a cada minuto)
 * e a fatura (que fecha todo mês e vence dia 10) volta para o caixa do banco. Calote é prejuízo do banco.
 */
import crypto from 'crypto';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';

const fmt = (v) => ECO.fmt(Math.round(v));
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const mesBR = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
export const PADRAO = { ativo: false, limiteMax: 50000, jurosAtrasoPct: 5, anuidade: 0 };
export const cfgBanco = (e) => { const c = { ...PADRAO, ...(e?.banco?.cartaoCfg || {}) }; if (!e?.banco?.cartaoCfg?.limiteMax) c.limiteMax = Math.round(PADRAO.limiteMax * inf()); return c; };
export function salvarCfgBanco(e, p) {
  if (!EMP.ehBanco(e)) throw new Error('Essa empresa não é um banco.');
  const c = { ...(e.banco.cartaoCfg || {}) };
  if ('ativo' in p) c.ativo = !!p.ativo;
  if ('limiteMax' in p) { const v = Math.floor(Number(p.limiteMax)); if (!(v >= 1000)) throw new Error('Limite máximo inválido (mínimo 1 mil).'); c.limiteMax = v; }
  if ('jurosAtrasoPct' in p) { const v = Number(p.jurosAtrasoPct); if (!(v >= 0 && v <= 20)) throw new Error('Juros do atraso: de 0 a 20% ao dia.'); c.jurosAtrasoPct = v; }
  if ('anuidade' in p) { const v = Math.floor(Number(p.anuidade)); if (!(v >= 0)) throw new Error('Anuidade inválida.'); c.anuidade = v; }
  e.banco.cartaoCfg = c; return cfgBanco(e);
}
const nomeBanco = (econ, donoId) => econ.users?.[donoId]?.empresa?.nome || 'banco';
/** cartões que esse banco emitiu: [[clienteId, cartão]] */
export function emitidos(econ, donoId) { const l = []; for (const [id, u] of Object.entries(econ.users || {})) { const k = u?.cartoesBanco?.[donoId]; if (k) l.push([id, k]); } return l; }
export const exposicao = (econ, donoId) => emitidos(econ, donoId).reduce((a, [, k]) => a + (k.limite || 0), 0);
/** quanto o banco aguenta de limite somado: o caixa + 30% dos depósitos + 2 dias de lucro */
export function capacidade(e) { return Math.max(0, Math.floor(Math.max(0, Number(e.caixa) || 0) + 48 * EMP.lucroHora(e))); } /* v10.99: sem usar os depósitos dos clientes */
export function limitePara(u, c) { const s = ECO.scoreDe(u); return Math.max(1000, Math.round(c.limiteMax * Math.min(1, Math.max(0.15, (s - 300) / 600)))); }
/** cartão do cliente nesse banco (vira o mês: fecha a fatura) */
export function cartao(u, donoId) {
  const k = u?.cartoesBanco?.[donoId]; if (!k) return null;
  if (k.mes !== mesBR() && k.gasto > 0) { const [y, m] = mesBR().split('-').map(Number); k.faturas = [...(k.faturas || []), { mes: k.mes, valor: k.gasto, pago: 0, vence: Date.UTC(y, m - 1, 10, 26, 59), status: 'aberta' }].slice(-12); k.gasto = 0; k.compras = []; }
  k.mes = mesBR(); return k;
}
export const faturaAberta = (k) => (k?.faturas || []).find(f => f.status === 'aberta');
export const usado = (k) => (k?.gasto || 0) + (k?.faturas || []).filter(f => f.status === 'aberta').reduce((a, f) => a + f.valor - f.pago, 0);
export const disponivel = (k) => Math.max(0, (k?.limite || 0) - usado(k));
export function bancosComCartao(econ) { const l = []; for (const [id, u] of Object.entries(econ.users || {})) { const e = u?.empresa; if (EMP.ehBanco(e) && cfgBanco(e).ativo) l.push({ donoId: id, e, c: cfgBanco(e) }); } return l; }
export function cartoesDe(econ, u) { return Object.keys(u?.cartoesBanco || {}).map(donoId => ({ donoId, banco: nomeBanco(econ, donoId), k: cartao(u, donoId) })).filter(x => x.k); }

export function pedir(econ, u, id, donoId) {
  const du = econ.users?.[donoId]; const e = du?.empresa; if (!EMP.ehBanco(e)) throw new Error('Esse banco não existe.');
  if (donoId === id) throw new Error('Você não pode pedir cartão no seu próprio banco.');
  const c = cfgBanco(e); if (!c.ativo) throw new Error(`O ${e.nome} não está dando cartões agora.`);
  u.cartoesBanco = u.cartoesBanco || {}; if (u.cartoesBanco[donoId]) throw new Error(`Você já tem o cartão do ${e.nome}.`);
  if (u.divida?.negativado) throw new Error('Com o nome sujo nenhum banco te dá cartão.');
  const lim = limitePara(u, c); EMP.atualizarBanco(e);
  if (exposicao(econ, donoId) + lim > capacidade(e)) throw new Error(`O ${e.nome} não tem caixa para mais cartões agora.`);
  if (c.anuidade > 0) { if ((Number(u.wallet) || 0) < c.anuidade) throw new Error(`A anuidade do cartão do ${e.nome} é ${fmt(c.anuidade)} — você tem ${fmt(u.wallet)}.`); u.wallet -= c.anuidade; e.caixa = (Number(e.caixa) || 0) + c.anuidade; }
  const num = '6' + Array.from({ length: 15 }, () => crypto.randomInt(10)).join('');
  u.cartoesBanco[donoId] = { limite: lim, gasto: 0, mes: mesBR(), faturas: [], compras: [], aLiquidar: 0, num, desde: Date.now(), bloqueado: false };
  return { e, limite: lim, anuidade: c.anuidade, num };
}
export function comprar(u, donoId, valor, oque = 'compra') {
  const k = cartao(u, donoId); if (!k) throw new Error('Você não tem esse cartão.');
  if (k.bloqueado) throw new Error('Esse cartão está bloqueado.');
  if (faturaAberta(k)?.atrasada) throw new Error('A fatura desse cartão está atrasada: pague para desbloquear.');
  valor = Math.ceil(valor); if (valor > disponivel(k)) throw new Error(`Limite disponível nesse cartão: ${fmt(disponivel(k))}.`);
  k.gasto += valor; k.aLiquidar = (k.aLiquidar || 0) + valor; k.compras = [{ t: Date.now(), v: valor, oque }, ...(k.compras || [])].slice(0, 30); return k;
}
export function desfazer(u, donoId, valor) { const k = u?.cartoesBanco?.[donoId]; if (!k) return; valor = Math.ceil(valor); k.gasto -= valor; k.aLiquidar = Math.max(0, (k.aLiquidar || 0) - valor); k.compras = (k.compras || []).slice(1); }
export function pagarFatura(econ, u, donoId, valor) {
  const k = cartao(u, donoId); if (!k) throw new Error('Você não tem esse cartão.'); const e = econ.users?.[donoId]?.empresa;
  const f = faturaAberta(k); const falta = f ? f.valor - f.pago : k.gasto; if (!(falta > 0)) throw new Error('Nada para pagar nesse cartão. 🎉');
  const p = Math.min(Math.floor(valor), falta, Math.max(0, Math.floor(u.wallet || 0))); if (!(p > 0)) throw new Error('Sem saldo na carteira.');
  u.wallet -= p;
  if (f) { if (e) e.caixa = (Number(e.caixa) || 0) + p; f.pago += p; if (f.pago >= f.valor) { f.status = 'paga'; f.pagaEm = Date.now(); if (!f.atrasada) try { ECO.mudarScore(u, 8, 'fatura de cartão em dia'); } catch { } } }
  else { const nl = Math.min(p, k.aLiquidar || 0); k.aLiquidar = (k.aLiquidar || 0) - nl; k.gasto -= p; if (e) e.caixa = (Number(e.caixa) || 0) + (p - nl); } // o que ainda não saiu do caixa do banco não volta duas vezes
  return { pago: p, falta: f ? f.valor - f.pago : k.gasto, banco: e?.nome };
}
export function cancelar(u, donoId) { const k = cartao(u, donoId); if (!k) throw new Error('Você não tem esse cartão.'); if (usado(k) > 0) throw new Error(`Pague o que deve (${fmt(usado(k))}) antes de cancelar.`); delete u.cartoesBanco[donoId]; if (u.cartaoPadrao === 'b:' + donoId) delete u.cartaoPadrao; }
/** o dono do banco bloqueia/desbloqueia ou muda o limite do cartão de um cliente */
export function donoMexer(econ, donoId, clienteId, { bloquear, limite } = {}) {
  const u = econ.users?.[clienteId]; const k = u?.cartoesBanco?.[donoId]; if (!k) throw new Error('Essa pessoa não tem cartão do seu banco.');
  if (bloquear !== undefined) k.bloqueado = !!bloquear; if (limite !== undefined) { const v = Math.floor(Number(limite)); if (!(v >= 0)) throw new Error('Limite inválido.'); k.limite = v; } return k;
}

/* ---------- relógio: liquida as compras no caixa dos bancos e cobra atrasos ---------- */
export function rodada(econ) {
  let mudou = false; const agora = Date.now();
  for (const u of Object.values(econ.users || {})) {
    for (const donoId of Object.keys(u?.cartoesBanco || {})) {
      const k = cartao(u, donoId); const du = econ.users?.[donoId]; const e = du?.empresa;
      if (!EMP.ehBanco(e)) { if (usado(k) <= 0) { delete u.cartoesBanco[donoId]; mudou = true; } continue; }
      if (k.aLiquidar > 0) { e.caixa = (Number(e.caixa) || 0) - k.aLiquidar; e.banco.cartoesGasto = (e.banco.cartoesGasto || 0) + k.aLiquidar; k.aLiquidar = 0; mudou = true; }
      const c = cfgBanco(e);
      for (const f of k.faturas || []) {
        if (f.status !== 'aberta' || f.vence > agora) continue;
        if (!f.atrasada) { f.atrasada = true; f.jurosDia = agora; try { ECO.mudarScore(u, -30, `fatura atrasada no ${e.nome}`); } catch { } mudou = true; }
        const dias = Math.floor((agora - (f.jurosDia || agora)) / 864e5); if (dias >= 1 && c.jurosAtrasoPct > 0) { const j = Math.ceil((f.valor - f.pago) * (Math.pow(1 + c.jurosAtrasoPct / 100, dias) - 1)); f.valor += j; f.jurosDia += dias * 864e5; e.banco.cartoesJuros = (e.banco.cartoesJuros || 0) + j; mudou = true; }
      }
    }
  }
  return mudou;
}
export function resumoBanco(econ, donoId) {
  const l = emitidos(econ, donoId); const atras = l.filter(([, k]) => faturaAberta(k)?.atrasada);
  return { n: l.length, limites: l.reduce((a, [, k]) => a + (k.limite || 0), 0), usado: l.reduce((a, [, k]) => a + usado(k), 0), atrasados: atras.length, valorAtrasado: atras.reduce((a, [, k]) => a + (faturaAberta(k).valor - faturaAberta(k).pago), 0) };
}
