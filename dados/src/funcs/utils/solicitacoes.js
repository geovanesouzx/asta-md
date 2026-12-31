/**
 * ★彡 ASTA MD 彡★ — PEDIDOS DE EMPRESA GRÁTIS (v10.84)
 * O jogador pede uma empresa (tipo + nome) com .solicitarempresa; o pedido aparece no painel
 * (e para o dono no WhatsApp). O dono pode editar tudo (tipo, nome, nível, caixa) e aprovar ou recusar.
 * Aprovada, a empresa é criada de graça para a pessoa (vira a principal ou uma extra, até 5).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as EMP from './empresas.js';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'solicitacoes-empresa.json');
const ler = () => { try { return JSON.parse(fs.readFileSync(F, 'utf-8')); } catch { return { lista: [], cfg: {} } } };
const gravar = (d) => { try { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify(d, null, 1)); } catch { } };
const novoId = () => Math.random().toString(36).slice(2, 7).toUpperCase();
export const PADRAO = { ligado: true, nivelPadrao: 1, caixaPadrao: 0, esperaDias: 0 };
export const cfg = () => ({ ...PADRAO, ...(ler().cfg || {}) });
export function salvarCfg(p) { const d = ler(); d.cfg = { ...(d.cfg || {}), ...p }; gravar(d); return cfg(); }

/** acha o tipo pela chave ou pelo começo do nome ("padaria", "pada", "loja de roupas") */
export function acharTipo(txt) {
  const n = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); const t = n(txt); if (!t) return null;
  const l = Object.entries(EMP.TIPOS); return (l.find(([k]) => k === t) || l.find(([, x]) => n(x.nome) === t) || l.find(([k, x]) => k.startsWith(t) || n(x.nome).startsWith(t)) || [])[0] || null;
}
export const lista = (status = null) => (ler().lista || []).filter(s => !status || s.status === status).sort((a, b) => b.t - a.t);
export const pendentes = () => lista('pendente');
export const doUsuario = (id) => (ler().lista || []).filter(s => s.id === id).sort((a, b) => b.t - a.t);

export function solicitar(econ, id, tipo, nome, { grupo = null, motivo = '' } = {}) {
  const c = cfg(); if (!c.ligado) throw new Error('Os pedidos de empresa estão fechados pelo dono do bot.');
  const k = acharTipo(tipo); if (!k) throw new Error('Tipo de empresa não encontrado. Veja a lista com .solicitarempresa');
  nome = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (nome.length < 3) throw new Error('Diga o nome da empresa (pelo menos 3 letras).');
  const u = econ.users?.[id]; if (u && EMP.todasDe(u).length >= EMP.MAX_EMPRESAS) throw new Error(`Você já tem ${EMP.MAX_EMPRESAS} empresas (o máximo).`);
  const d = ler(); d.lista = d.lista || [];
  if (d.lista.some(s => s.id === id && s.status === 'pendente')) throw new Error('Você já tem um pedido esperando o dono do bot. Veja com .solicitarempresa status');
  const ult = d.lista.filter(s => s.id === id && s.status === 'aprovada').sort((a, b) => b.t - a.t)[0];
  if (ult && Date.now() - (ult.decididoEm || ult.t) < (Number(c.esperaDias) || 0) * 864e5) throw new Error(`Você ganhou uma empresa há pouco. Pode pedir outra em ${Math.ceil(((ult.decididoEm || ult.t) + c.esperaDias * 864e5 - Date.now()) / 864e5)} dia(s).`);
  const s = { cod: novoId(), id, tipo: k, nome, motivo: String(motivo || '').slice(0, 200), grupo, t: Date.now(), status: 'pendente' };
  d.lista.push(s); d.lista = d.lista.slice(-500); gravar(d); return s;
}
export function cancelar(id) { const d = ler(); const s = (d.lista || []).find(x => x.id === id && x.status === 'pendente'); if (!s) throw new Error('Você não tem pedido esperando.'); s.status = 'cancelada'; s.decididoEm = Date.now(); gravar(d); return s; }
/** o dono muda o pedido antes de aprovar */
export function editar(cod, campos = {}) {
  const d = ler(); const s = (d.lista || []).find(x => x.cod === cod); if (!s) throw new Error('Pedido não encontrado.'); if (s.status !== 'pendente') throw new Error('Esse pedido já foi decidido.');
  if (campos.tipo != null) { const k = acharTipo(campos.tipo); if (!k) throw new Error('Tipo inválido.'); s.tipo = k; }
  if (campos.nome != null) { const n = String(campos.nome).trim().slice(0, 40); if (n.length < 3) throw new Error('Nome muito curto.'); s.nome = n; }
  if (campos.nivel != null && campos.nivel !== '') s.nivel = Math.min(EMP.NIVEL_MAX, Math.max(1, Math.floor(Number(campos.nivel) || 1)));
  if (campos.caixa != null && campos.caixa !== '') s.caixa = Math.max(0, Math.floor(ECO.lerValor(String(campos.caixa), 0) || 0));
  if (campos.vagas != null && campos.vagas !== '') s.vagas = Math.min(200, Math.max(0, Math.floor(Number(campos.vagas) || 0)));
  if (campos.nota != null) s.nota = String(campos.nota).slice(0, 200);
  gravar(d); return s;
}
/** cria a empresa de graça (principal se não tiver, senão extra) */
export function criarGratis(econ, id, { tipo, nome, nivel = 1, caixa = 0, vagas = 0 }) {
  econ.users = econ.users || {}; const u = econ.users[id] || (econ.users[id] = { wallet: 0, bank: 0 }); if (EMP.todasDe(u).length >= EMP.MAX_EMPRESAS) throw new Error(`Essa pessoa já tem ${EMP.MAX_EMPRESAS} empresas.`);
  if (!EMP.TIPOS[tipo]) throw new Error('Tipo inválido.');
  const e = { tipo, nome: String(nome).slice(0, 40), nivel: Math.min(EMP.NIVEL_MAX, Math.max(1, Math.floor(nivel) || 1)), desde: Date.now(), ultimo: Date.now(), caixa: Math.max(0, Math.floor(caixa) || 0), funcionarios: [], investido: EMP.custo(tipo), coletado: 0, vagas: Math.max(0, Math.floor(vagas) || 0), criadaPeloDono: true, presente: true };
  if (EMP.ehBanco(e)) EMP.atualizarBanco(e);
  if (!u.empresa) u.empresa = e; else { e.__extra = true; u.empresasExtra = [...(u.empresasExtra || []), e]; }
  return { e, extra: !!e.__extra };
}
export function aprovar(econ, cod, campos = {}) {
  if (Object.keys(campos).length) editar(cod, campos);
  const d = ler(); const s = (d.lista || []).find(x => x.cod === cod); if (!s) throw new Error('Pedido não encontrado.'); if (s.status !== 'pendente') throw new Error('Esse pedido já foi decidido.');
  const c = cfg(); const r = criarGratis(econ, s.id, { tipo: s.tipo, nome: s.nome, nivel: s.nivel ?? c.nivelPadrao, caixa: s.caixa ?? Math.round((Number(c.caixaPadrao) || 0)), vagas: s.vagas ?? 0 });
  s.status = 'aprovada'; s.decididoEm = Date.now(); gravar(d); return { s, ...r };
}
export function recusar(cod, motivo = '') {
  const d = ler(); const s = (d.lista || []).find(x => x.cod === cod); if (!s) throw new Error('Pedido não encontrado.'); if (s.status !== 'pendente') throw new Error('Esse pedido já foi decidido.');
  s.status = 'recusada'; s.motivoRecusa = String(motivo || '').slice(0, 200); s.decididoEm = Date.now(); gravar(d); return s;
}
export const nomeTipo = (k) => `${EMP.TIPOS[k]?.emoji || '🏢'} ${EMP.TIPOS[k]?.nome || k}`;
