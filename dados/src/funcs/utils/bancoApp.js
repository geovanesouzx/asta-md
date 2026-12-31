/**
 * ★彡 ASTA MD 彡★ — APP DO BANCO
 * Saldo de tudo num lugar, extrato, chaves Pix (celular, apelido, e-mail, aleatória), Pix por chave,
 * cobranças com botão de pagar, mover dinheiro entre carteira / ASTABANK / bancos de jogadores,
 * e cartões (categorias Clássico → Black e cartões virtuais que dividem o mesmo limite).
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as SOC from './economiaSocial.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CH = path.join(DIR, 'pix-chaves.json'), F_COB = path.join(DIR, 'cobrancas.json'), F_CFG = path.join(DIR, 'bancoapp-config.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravar = (f, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1)); };
const fmt = (v) => ECO.fmt(Math.round(v));
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
export const PADRAO = { taxaPixPct: 15, taxaPixBancoPct: 15, maxChaves: 5, cobrancaHoras: 24, taxaMoverPct: 0 };
export const cfg = () => ({ ...PADRAO, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = Number(v); gravar(F_CFG, a); return cfg(); }
const dig = (id) => String(id || '').split('@')[0].split(':')[0];

/* ======================= CHAVES PIX ======================= */
export const TIPOS_CHAVE = {
  celular: { nome: 'Celular', emoji: '📱', ex: 'o seu número' },
  apelido: { nome: 'Apelido', emoji: '🏷️', ex: '@seunome' },
  email: { nome: 'E-mail', emoji: '📧', ex: 'voce@asta.com' },
  aleatoria: { nome: 'Aleatória', emoji: '🎲', ex: 'gerada pelo bot' }
};
const chaves = () => lerJ(F_CH, {});
/** deixa a chave num formato único (sem maiúsculas, sem espaços, celular só com números) */
export function normalizar(txt) {
  let t = String(txt || '').trim().toLowerCase().replace(/\s+/g, '');
  if (/^\+?[\d()\-.]{8,20}$/.test(t)) return t.replace(/\D/g, '');
  return t.replace(/^@/, '');
}
export const chavesDe = (id) => Object.entries(chaves()).filter(([, c]) => c.id === id).map(([chave, c]) => ({ chave, ...c }));
export function registrarChave(id, tipo, valor, numero) {
  const T = TIPOS_CHAVE[tipo]; if (!T) throw new Error(`Tipos de chave: ${Object.keys(TIPOS_CHAVE).join(', ')}.`);
  const todas = chaves(); const minhas = Object.values(todas).filter(c => c.id === id);
  if (minhas.length >= cfg().maxChaves) throw new Error(`Você já tem ${minhas.length} chaves (máximo ${cfg().maxChaves}). Apague uma antes.`);
  let ch;
  if (tipo === 'celular') { ch = String(numero || '').replace(/\D/g, ''); if (ch.length < 10) throw new Error('Não achei o seu número. Use outra chave (apelido, e-mail ou aleatória).'); }
  else if (tipo === 'apelido') { ch = normalizar(valor); if (!/^[a-z0-9_.]{3,20}$/.test(ch)) throw new Error('O apelido precisa ter de 3 a 20 letras, números, _ ou ponto. Ex.: .chavepix apelido geovane'); }
  else if (tipo === 'email') { ch = normalizar(valor); if (!/^[a-z0-9_.+-]{1,40}@[a-z0-9-]{2,30}(\.[a-z]{2,10}){1,2}$/.test(ch)) throw new Error('E-mail inválido. Ex.: .chavepix email voce@asta.com'); }
  else { do { ch = crypto.randomUUID(); } while (todas[ch]); }
  if (todas[ch]) throw new Error(todas[ch].id === id ? 'Essa chave já é sua.' : 'Essa chave já está cadastrada por outra pessoa.');
  if (minhas.some(c => c.tipo === tipo) && tipo !== 'aleatoria') throw new Error(`Você já tem uma chave do tipo ${T.nome}. Apague a antiga primeiro.`);
  todas[ch] = { id, tipo, t: Date.now() }; gravar(F_CH, todas); return { chave: ch, tipo };
}
export function apagarChave(id, chave) {
  const todas = chaves(); const ch = normalizar(chave);
  const k = todas[ch] ? ch : Object.keys(todas).find(x => x.startsWith(ch) && todas[x].id === id);
  if (!k || todas[k].id !== id) throw new Error('Essa chave não é sua.');
  delete todas[k]; gravar(F_CH, todas); return k;
}
/** de uma chave (ou número) para a pessoa */
export function resolver(txt) {
  const ch = normalizar(txt); const c = chaves()[ch]; if (c) return { id: c.id, chave: ch, tipo: c.tipo };
  return null;
}
export const mostrarChave = (c) => c.tipo === 'celular' ? `+${c.chave}` : c.tipo === 'apelido' ? `@${c.chave}` : c.chave;

/* ======================= PIX ======================= */
const codigo = () => 'E' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(3).toString('hex').toUpperCase();
/** manda dinheiro: sai da carteira ou do ASTABANK (valor + taxa) e cai na carteira de quem recebe */
export async function enviarPix(econ, deId, paraId, valor, { origem = 'carteira', dono = false, motivo = '' } = {}) {
  const de = econ.users[deId], para = econ.users[paraId]; if (!de || !para) throw new Error('Conta não encontrada.');
  if (deId === paraId) throw new Error('Você não pode mandar Pix para você mesmo.');
  valor = Math.floor(Number(valor)); if (!(valor > 0)) throw new Error('Valor inválido.');
  if (ECO.estaBloqueado(de, 'pix')) throw new Error('Seu nome está sujo: o Pix fica bloqueado até pagar a dívida (.divida).');
  const taxa = Math.floor(valor * (origem === 'banco' ? cfg().taxaPixBancoPct : cfg().taxaPixPct) / 100), total = valor + taxa;
  const tem = origem === 'banco' ? Number(de.bank) || 0 : Number(de.wallet) || 0;
  if (tem < total) throw new Error(`Saldo insuficiente ${origem === 'banco' ? 'no banco' : 'na carteira'}: precisa de ${fmt(total)} (${fmt(valor)} + taxa ${fmt(taxa)}) e tem ${fmt(tem)}.`);
  if (!dono) (await import('./protecao.js')).checarLimite(de, 'pix', valor);
  if (origem === 'banco') de.bank -= total; else de.wallet -= total;
  para.wallet = (Number(para.wallet) || 0) + valor;
  econ.treasury = (Number(econ.treasury) || 0) + taxa; if (taxa > 0) try { TES.registrar('taxaPix', taxa); } catch { }
  const r = { codigo: codigo(), t: Date.now(), de: deId, para: paraId, valor, taxa, origem, motivo: String(motivo || '').slice(0, 60) };
  de.pixEnviados = [r, ...(de.pixEnviados || [])].slice(0, 30); para.pixRecebidos = [r, ...(para.pixRecebidos || [])].slice(0, 30);
  return r;
}
export function comprovante(r, nomeDe, nomePara) {
  const d = new Date(r.t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `🧾 *COMPROVANTE PIX*\n\n💸 Valor: *${fmt(r.valor)}*\n💰 Taxa: ${fmt(r.taxa)} (${r.origem === 'banco' ? 'do banco' : 'da carteira'})\n👤 De: ${nomeDe}\n👤 Para: ${nomePara}${r.motivo ? `\n📝 ${r.motivo}` : ''}\n🕒 ${d}\n🔖 ${r.codigo}`;
}

/* ======================= COBRANÇAS ======================= */
const cobs = () => lerJ(F_COB, []).filter(c => c.status !== 'aberta' || c.ate > Date.now() - 7 * 864e5);
export function criarCobranca(deId, paraId, valor, motivo = '', chat = null) {
  if (deId === paraId) throw new Error('Você não pode cobrar você mesmo.');
  valor = Math.floor(Number(valor)); if (!(valor > 0)) throw new Error('Valor inválido.');
  const l = cobs(); if (l.filter(c => c.de === deId && c.status === 'aberta').length >= 10) throw new Error('Você já tem 10 cobranças abertas. Espere pagarem ou cancele alguma (.cobrancas).');
  const c = { id: crypto.randomBytes(3).toString('hex').toUpperCase(), de: deId, para: paraId, valor, motivo: String(motivo || '').slice(0, 60), chat, t: Date.now(), ate: Date.now() + cfg().cobrancaHoras * 36e5, status: 'aberta' };
  l.push(c); gravar(F_COB, l); return c;
}
export const cobranca = (id) => cobs().find(c => c.id === String(id || '').toUpperCase());
function mudarCob(id, f) { const l = cobs(); const c = l.find(x => x.id === String(id).toUpperCase()); if (!c) throw new Error('Cobrança não encontrada.'); f(c); gravar(F_COB, l); return c; }
export async function pagarCobranca(econ, id, pagadorId, { origem = 'carteira', dono = false } = {}) {
  const c = cobranca(id); if (!c) throw new Error('Cobrança não encontrada.');
  if (c.para !== pagadorId) throw new Error('Essa cobrança não é para você.');
  if (c.status !== 'aberta') throw new Error(`Essa cobrança já foi ${c.status}.`);
  if (c.ate < Date.now()) { mudarCob(id, x => { x.status = 'vencida'; }); throw new Error('Essa cobrança venceu.'); }
  const r = await enviarPix(econ, pagadorId, c.de, c.valor, { origem, dono, motivo: c.motivo || `cobrança ${c.id}` });
  mudarCob(id, x => { x.status = 'paga'; x.pagaEm = Date.now(); x.codigo = r.codigo; });
  return { c, r };
}
export function recusarCobranca(id, quem) { return mudarCob(id, c => { if (c.para !== quem && c.de !== quem) throw new Error('Essa cobrança não é sua.'); if (c.status !== 'aberta') throw new Error(`Ela já foi ${c.status}.`); c.status = c.de === quem ? 'cancelada' : 'recusada'; }); }
export const cobrancasPara = (id) => cobs().filter(c => c.para === id && c.status === 'aberta' && c.ate > Date.now());
export const cobrancasDe = (id) => cobs().filter(c => c.de === id).slice(-15).reverse();

/* ======================= CONTAS E SALDO ======================= */
export function contas(econ, id) {
  const u = econ.users[id] || {}; const l = [{ k: 'carteira', nome: 'Carteira', emoji: '👛', valor: Number(u.wallet) || 0 }, { k: 'banco', nome: 'ASTABANK', emoji: '🏦', valor: Number(u.bank) || 0 }];
  for (const [donoId, du] of Object.entries(econ.users || {})) { const e = du?.empresa; const v = e?.banco?.depositos?.[id]; if (EMP.ehBanco(e) && (v > 0 || (u.contasBanco || []).includes(donoId))) l.push({ k: 'b:' + donoId, nome: e.nome, emoji: '🏛️', valor: Math.floor(v || 0), juros: e.banco.juros, semLiquidez: !!e.banco.semLiquidez }); }
  return l;
}
export function resumo(econ, id) {
  const u = econ.users[id] || {}; const cs = contas(econ, id);
  const poup = Number(u.poupanca?.valor) || 0, cdb = (u.cdbs || []).reduce((a, c) => a + (c.valor || 0), 0), inv = ECO.valorInvestido(u);
  let fatura = 0, limite = 0, disp = 0; try { fatura = SOC.usadoCartao(u); limite = SOC.limiteCartao(u); disp = SOC.disponivelCartao(u); } catch { }
  const dv = Number(u.divida?.valor) || 0; const emContas = cs.reduce((a, c) => a + c.valor, 0);
  return { contas: cs, emContas, poupanca: poup, cdb, investido: inv, fatura, limite, disponivel: disp, divida: dv, total: emContas + poup + cdb + inv - dv - fatura, score: ECO.scoreDe(u) };
}
/** mover entre carteira, ASTABANK e bancos de jogadores ("b:<donoId>") */
export function mover(econ, id, de, para, valor) {
  const u = econ.users[id]; valor = Math.floor(Number(valor)); if (!(valor > 0)) throw new Error('Valor inválido.'); if (de === para) throw new Error('Escolha contas diferentes.');
  const dono = (k) => { const du = econ.users[k.slice(2)]; if (!EMP.ehBanco(du?.empresa)) throw new Error('Esse banco não existe mais.'); return du; };
  // 1) tira da origem e põe na carteira
  if (de === 'banco') { if ((Number(u.bank) || 0) < valor) throw new Error(`Você tem ${fmt(u.bank)} no ASTABANK.`); u.bank -= valor; u.wallet = (Number(u.wallet) || 0) + valor; }
  else if (de.startsWith('b:')) { const antes = Number(u.wallet) || 0; EMP.sacarDoBanco(u, id, dono(de), valor); const veio = (Number(u.wallet) || 0) - antes; if (!(veio > 0)) throw new Error('Esse banco está sem dinheiro em caixa agora. Tente mais tarde.'); valor = veio; }
  else if (de === 'carteira') { if ((Number(u.wallet) || 0) < valor) throw new Error(`Você tem ${fmt(u.wallet)} na carteira.`); }
  // 2) da carteira para o destino
  if (para === 'banco') { u.wallet -= valor; u.bank = (Number(u.bank) || 0) + valor; }
  else if (para.startsWith('b:')) { EMP.depositarNoBanco(u, id, dono(para), valor); u.contasBanco = [...new Set([...(u.contasBanco || []), para.slice(2)])]; }
  return { movido: valor };
}

/* ======================= CARTÕES ======================= */
export const CATEGORIAS_CARTAO = {
  classico: { nome: 'Clássico', cor: '#3c4a63', mult: 1, score: 0, anuidade: 0 },
  gold: { nome: 'Gold', cor: '#a8801f', mult: 1.6, score: 600, anuidade: 50e3 },
  platinum: { nome: 'Platinum', cor: '#6d7a8e', mult: 2.5, score: 700, anuidade: 400e3 },
  black: { nome: 'Black', cor: '#111418', mult: 4, score: 800, anuidade: 3e6 }
};
export const ORDEM_CARTAO = Object.keys(CATEGORIAS_CARTAO);
export const categoriaDe = (u) => CATEGORIAS_CARTAO[u?.cartaoCat] ? u.cartaoCat : 'classico';
export const anuidade = (k) => Math.round(CATEGORIAS_CARTAO[k].anuidade * inf());
export function subirCategoria(econ, u, k) {
  const C = CATEGORIAS_CARTAO[k]; if (!C) throw new Error(`Categorias: ${ORDEM_CARTAO.join(', ')}.`);
  if (ORDEM_CARTAO.indexOf(k) <= ORDEM_CARTAO.indexOf(categoriaDe(u))) throw new Error('Você já tem essa categoria ou uma maior.');
  if (ECO.scoreDe(u) < C.score) throw new Error(`O ${C.nome} pede score ${C.score}. O seu é ${ECO.scoreDe(u)}.`);
  const a = anuidade(k); if ((Number(u.wallet) || 0) < a) throw new Error(`A anuidade do ${C.nome} é ${fmt(a)} — você tem ${fmt(u.wallet)} na carteira.`);
  u.wallet -= a; econ.treasury = (Number(econ.treasury) || 0) + a; try { TES.registrar('cartao', a, C.nome); } catch { } u.cartaoCat = k; u.cartaoCatDesde = Date.now(); garantirFisico(u); return { C, anuidade: a };
}
function numCartao() { const d = Array.from({ length: 12 }, () => crypto.randomInt(10)).join(''); return '5502' + d; }
function garantirFisico(u) { u.cartoes = u.cartoes || []; if (!u.cartoes.some(c => c.tipo === 'fisico')) u.cartoes.unshift({ id: crypto.randomBytes(2).toString('hex'), tipo: 'fisico', apelido: 'Cartão principal', num: numCartao(), val: validade(), bloqueado: false, t: Date.now() }); return u.cartoes; }
const validade = () => { const d = new Date(); return `${String(d.getMonth() + 1).padStart(2, '0')}/${String((d.getFullYear() + 5) % 100).padStart(2, '0')}`; };
export const cartoesDe = (u) => garantirFisico(u);
export function criarVirtual(u, apelido) {
  const l = garantirFisico(u); if (l.filter(c => c.tipo === 'virtual').length >= 3) throw new Error('Máximo de 3 cartões virtuais. Apague um antes.');
  const c = { id: crypto.randomBytes(2).toString('hex'), tipo: 'virtual', apelido: String(apelido || `Virtual ${l.length}`).slice(0, 20), num: numCartao(), val: validade(), bloqueado: false, t: Date.now() };
  l.push(c); return c;
}
const acharCartao = (u, x) => { const l = garantirFisico(u); const s = String(x || '').toLowerCase(); return l.find(c => c.id === s || c.num.endsWith(s) || c.apelido.toLowerCase() === s) || (s ? null : l[0]); };
export function bloquear(u, x, sim = true) { const c = acharCartao(u, x); if (!c) throw new Error('Cartão não encontrado.'); c.bloqueado = !!sim; return c; }
export function apagarVirtual(u, x) { const c = acharCartao(u, x); if (!c) throw new Error('Cartão não encontrado.'); if (c.tipo !== 'virtual') throw new Error('O cartão principal não pode ser apagado (só bloqueado).'); u.cartoes = u.cartoes.filter(y => y !== c); return c; }
/** todos os cartões bloqueados = crédito travado */
export const creditoTravado = (u) => { const l = u?.cartoes || []; return l.length > 0 && l.every(c => c.bloqueado); };
export const mascarar = (n) => `•••• •••• •••• ${String(n).slice(-4)}`;

/* ---------- imagem do cartão ---------- */
export async function cartaoPng(u, nome, c) {
  const cat = CATEGORIAS_CARTAO[categoriaDe(u)]; const W = 1012, H = 638; const esc = (s) => String(s ?? '').replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const FD = `font-family="Bahnschrift, 'Segoe UI', 'DM Sans', 'DejaVu Sans', sans-serif"`;
  let gui = ''; const P = 600; for (let j = 0; j < 5; j++) { const g = j * Math.PI * 2 / 30; let s = ''; for (let i = 0; i <= P; i++) { const t = i / P * Math.PI * 2 * 5; const x = 125 * Math.cos(t) + 50 * Math.cos(5 * t), y = 125 * Math.sin(t) - 50 * Math.sin(5 * t); s += `${i ? 'L' : 'M'}${(800 + x * Math.cos(g) - y * Math.sin(g)).toFixed(1)},${(170 + x * Math.sin(g) + y * Math.cos(g)).toFixed(1)}`; } gui += `<path d="${s}"/>`; }
  const num = c.bloqueado ? mascarar(c.num) : `${c.num.slice(0, 4)} •••• •••• ${c.num.slice(-4)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cat.cor}"/><stop offset="1" stop-color="#0b1a33"/></linearGradient><clipPath id="r"><rect width="${W}" height="${H}" rx="44"/></clipPath></defs>
  <g clip-path="url(#r)"><rect width="${W}" height="${H}" fill="url(#f)"/><g fill="none" stroke="#d7b465" stroke-opacity=".45" stroke-width="1.2">${gui}</g></g>
  <text x="64" y="104" fill="#fff" font-size="40" font-weight="700" ${FD}>ASTABANK</text>
  <text x="${W - 64}" y="104" fill="#d7b465" font-size="30" font-weight="700" letter-spacing="5" text-anchor="end" ${FD}>${esc(cat.nome.toUpperCase())}</text>
  <rect x="64" y="200" width="118" height="88" rx="14" fill="#d7b465" fill-opacity=".85"/><path d="M64 244h118M123 200v88M94 200v88M152 200v88" stroke="#7a5d18" stroke-width="2" opacity=".5"/>
  <text x="64" y="410" fill="#fff" font-size="54" font-weight="700" letter-spacing="4" ${FD}>${esc(num)}</text>
  <text x="64" y="500" fill="#fff" fill-opacity=".62" font-size="22" ${FD}>NOME</text><text x="64" y="540" fill="#fff" font-size="32" font-weight="700" ${FD}>${esc(String(nome || 'CLIENTE').toUpperCase().slice(0, 22))}</text>
  <text x="560" y="500" fill="#fff" fill-opacity=".62" font-size="22" ${FD}>VALIDADE</text><text x="560" y="540" fill="#fff" font-size="32" font-weight="700" ${FD}>${esc(c.val)}</text>
  <text x="${W - 64}" y="540" fill="#fff" fill-opacity=".85" font-size="26" font-weight="700" text-anchor="end" ${FD}>${esc(c.tipo === 'virtual' ? 'VIRTUAL' : 'CRÉDITO')}</text>
  ${c.bloqueado ? `<rect width="${W}" height="${H}" rx="44" fill="#000" fill-opacity=".45"/><text x="${W / 2}" y="${H / 2 + 22}" fill="#fff" font-size="64" font-weight="700" letter-spacing="6" text-anchor="middle" ${FD}>BLOQUEADO</text>` : ''}</svg>`;
  return (await import('sharp')).default(Buffer.from(svg)).png().toBuffer();
}
export { dig };
