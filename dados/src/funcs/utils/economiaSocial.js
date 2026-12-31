/**
 * ★彡 ASTA MD 彡★ — ECONOMIA ENTRE JOGADORES
 *  • Cofre do grupo: parte do imposto pago no grupo (e doações) vai para o cofre do grupo; os membros
 *    votam no que fazer com ele (sorteio, prêmio para o mais ativo, dividir entre quem votou, guardar).
 *  • Vaquinha: alguém cria uma meta e todo mundo contribui; bateu a meta, o dinheiro vai para quem criou.
 *    Se vencer o prazo sem bater, cada um recebe o que deu de volta.
 *  • Empréstimo entre jogadores: proposta com juros e prazo; o devedor aceita nos botões; no vencimento,
 *    o bot cobra sozinho (penhora carteira/banco) e o calote derruba o score.
 *  • Leilão judicial: bens penhorados (empresa ou investimentos) vão a leilão com lances por botões.
 *  • Cartão de crédito: limite pelo score; compras no crédito; fatura fecha no fim do mês e vence dia 10.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as CB from './cartoesBanco.js';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F = { cfg: path.join(DIR, 'social-config.json'), cofres: path.join(DIR, 'cofres.json'), vaq: path.join(DIR, 'vaquinhas.json'), contratos: path.join(DIR, 'contratos.json'), leiloes: path.join(DIR, 'leiloes-judiciais.json') };
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const fmt = ECO.fmt, ab = ECO.abrev;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const id6 = () => Math.random().toString(36).slice(2, 7).toUpperCase();

export const PADRAO = {
  cofrePctImposto: 30, votacaoMin: 10, cofreSorteioPct: 50, cofreAtivoPct: 30, cofreDividirPct: 40,
  vaquinhaDias: 7, vaquinhaMax: 1e12,
  p2pJurosMax: 30, p2pDiasMax: 30, p2pMinimo: 100,
  leilaoMin: 10, leilaoIncrementoPct: 5,
  cartaoBase: 2000, cartaoPorScore: 30, cartaoPatrimonioPct: 10, cartaoMax: 1e9, cartaoJurosAtrasoPct: 15, cartaoTaxaSaquePct: 8
};
export const cfg = () => ({ ...PADRAO, ...lerJ(F.cfg, {}) });
export function salvarCfg(p) { const a = lerJ(F.cfg, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravarJ(F.cfg, a); return cfg(); }

/* ======================= COFRE DO GRUPO ======================= */
const COF = global.__astaCofres || (global.__astaCofres = lerJ(F.cofres, {}));
const salvarCof = () => gravarJ(F.cofres, COF);
export const cofre = (gid) => COF[gid] || (COF[gid] = { saldo: 0, entrou: 0, saiu: 0, votacao: null, historico: [] });
export const todosCofres = () => COF;
export function cofreEntrar(gid, v, motivo = 'imposto', quem = null) { if (!gid || !(v > 0)) return 0; const c = cofre(gid); c.saldo += Math.floor(v); c.entrou += Math.floor(v); c.historico = [{ t: Date.now(), v: Math.floor(v), motivo, quem }, ...c.historico].slice(0, 40); salvarCof(); return c.saldo; }
export const OPCOES_COFRE = {
  sorteio: { nome: '🎁 Sorteio', faz: (c) => `1 membro sorteado leva ${cfg().cofreSorteioPct}% do cofre` },
  ativo: { nome: '🏆 Prêmio pro mais ativo', faz: (c) => `quem mais movimentou a economia no grupo (7 dias) leva ${cfg().cofreAtivoPct}%` },
  dividir: { nome: '💸 Dividir', faz: (c) => `${cfg().cofreDividirPct}% dividido igualmente entre quem votou` },
  guardar: { nome: '🔒 Guardar', faz: () => 'não gasta nada agora' }
};
export function abrirVotacao(gid, quem, minutos = cfg().votacaoMin) {
  const c = cofre(gid);
  if (c.votacao && c.votacao.ate > Date.now()) throw new Error('Já tem uma votação aberta neste grupo.');
  if (c.saldo < 100) throw new Error('O cofre está quase vazio. Junte mais antes de votar.');
  c.votacao = { ate: Date.now() + minutos * 60e3, votos: {}, por: quem }; salvarCof(); return c.votacao;
}
export function votar(gid, quem, opcao) {
  const c = cofre(gid); const v = c.votacao;
  if (!v || v.ate < Date.now()) throw new Error('Não tem votação aberta.');
  if (!OPCOES_COFRE[opcao]) throw new Error('Opção inválida.');
  const mudou = !!v.votos[quem]; v.votos[quem] = opcao; salvarCof(); return { mudou, total: Object.keys(v.votos).length };
}
export const contagem = (v) => { const r = {}; for (const k of Object.keys(OPCOES_COFRE)) r[k] = 0; for (const o of Object.values(v?.votos || {})) r[o] = (r[o] || 0) + 1; return r; };
/** encerra a votação e executa a vencedora. membros = ids com conta no grupo; ativos = [{id, n}] */
export function apurar(gid, econ, membros = [], ativos = []) {
  const c = cofre(gid); const v = c.votacao; if (!v) return null;
  c.votacao = null; const cont = contagem(v); const votantes = Object.keys(v.votos);
  let venc = 'guardar', mx = 0; for (const [k, n] of Object.entries(cont)) if (n > mx) { mx = n; venc = k; }
  const res = { vencedora: venc, contagem: cont, votantes: votantes.length, pagos: [] }; const C = cfg();
  const pagar = (id, val) => { const u = econ.users?.[id]; if (!u || !(val > 0)) return; u.wallet = (Number(u.wallet) || 0) + val; c.saldo -= val; c.saiu += val; res.pagos.push([id, val]); };
  if (!mx) res.vencedora = 'guardar';
  else if (venc === 'sorteio') { const l = membros.filter(id => econ.users?.[id]); if (l.length) pagar(l[Math.floor(Math.random() * l.length)], Math.floor(c.saldo * C.cofreSorteioPct / 100)); }
  else if (venc === 'ativo') { const top = ativos.find(a => econ.users?.[a.id]); if (top) pagar(top.id, Math.floor(c.saldo * C.cofreAtivoPct / 100)); }
  else if (venc === 'dividir') { const pote = Math.floor(c.saldo * C.cofreDividirPct / 100); const cada = Math.floor(pote / Math.max(1, votantes.length)); for (const id of votantes) pagar(id, cada); }
  c.historico = [{ t: Date.now(), v: -res.pagos.reduce((a, [, x]) => a + x, 0), motivo: `votação: ${OPCOES_COFRE[res.vencedora].nome}` }, ...c.historico].slice(0, 40);
  salvarCof(); return res;
}

/** apura as votações que já terminaram (precisa do bot conectado para saber quem está no grupo) */
export async function apurarVencidas(econ, sock) {
  const feitos = [];
  for (const [gid, c] of Object.entries(COF)) {
    if (!c.votacao || c.votacao.ate > Date.now()) continue;
    let membros = [];
    try { const COB = await import('./cobranca.js'); const meta = await sock.groupMetadata(gid); membros = Object.keys(econ.users || {}).filter(id => COB.ehMembro(meta, id)); } catch { }
    const cont = {}; try { for (const m of ECO.movimentos({ dias: 7, limite: 20000 })) if (m.grupo === gid) cont[m.id] = (cont[m.id] || 0) + 1; } catch { }
    const ativos = Object.entries(cont).map(([id, n]) => ({ id, n })).filter(a => !membros.length || membros.includes(a.id)).sort((a, b) => b.n - a.n);
    const r = apurar(gid, econ, membros, ativos); if (r) feitos.push([gid, r]);
  }
  return feitos;
}
export function textoApuracao(r, saldo) {
  const C = contagem({ votos: {} }); void C;
  return `🗳️ *RESULTADO DA VOTAÇÃO DO COFRE*\n\n${Object.entries(r.contagem).map(([k, n]) => `${OPCOES_COFRE[k].nome}: ${n} voto(s)`).join('\n')}\n\n🏆 Venceu: *${OPCOES_COFRE[r.vencedora].nome}*${r.pagos.length ? `\n\n${r.pagos.slice(0, 15).map(([id, v]) => `💰 @${id.split('@')[0]} recebeu *${fmt(v)}*`).join('\n')}` : r.vencedora === 'guardar' ? '\n\n🔒 O dinheiro continua guardado.' : '\n\nNinguém para receber.'}\n\n🏦 Ficou no cofre: ${fmt(saldo)}`;
}

/* ======================= VAQUINHA ======================= */
const VAQ = global.__astaVaq || (global.__astaVaq = lerJ(F.vaq, {}));
const salvarVaq = () => gravarJ(F.vaq, VAQ);
export const vaquinhasDe = (gid) => (VAQ[gid] || []).filter(v => v.status === 'aberta');
export const todasVaquinhas = () => VAQ;
export function criarVaquinha(gid, dono, meta, titulo) {
  if (!(meta >= 100)) throw new Error('A meta precisa ser de pelo menos 100.'); if (meta > cfg().vaquinhaMax) throw new Error('Meta alta demais.');
  if (vaquinhasDe(gid).filter(v => v.dono === dono).length >= 2) throw new Error('Você já tem 2 vaquinhas abertas neste grupo.');
  const v = { id: id6(), dono, meta: Math.floor(meta), titulo: String(titulo || 'Vaquinha').slice(0, 60), arrecadado: 0, doadores: {}, criada: Date.now(), ate: Date.now() + cfg().vaquinhaDias * 864e5, status: 'aberta' };
  (VAQ[gid] = VAQ[gid] || []).unshift(v); VAQ[gid] = VAQ[gid].slice(0, 30); salvarVaq(); return v;
}
export const acharVaquinha = (gid, id) => (VAQ[gid] || []).find(v => v.status === 'aberta' && (!id || v.id === String(id).toUpperCase()));
/** contribui; se bater a meta, entrega para o dono. Devolve { v, entregue } */
export function contribuir(gid, id, u, quem, valor, econ) {
  const v = acharVaquinha(gid, id); if (!v) throw new Error('Vaquinha não encontrada.');
  const falta = v.meta - v.arrecadado; const d = Math.min(valor, falta);
  if (!(d > 0)) throw new Error('Valor inválido.'); if ((Number(u.wallet) || 0) < d) throw new Error(`Você tem só ${fmt(u.wallet)} na carteira.`);
  u.wallet -= d; v.arrecadado += d; v.doadores[quem] = (v.doadores[quem] || 0) + d;
  let entregue = false;
  if (v.arrecadado >= v.meta) { const dono = econ.users?.[v.dono]; if (dono) dono.wallet = (Number(dono.wallet) || 0) + v.arrecadado; v.status = 'concluida'; v.fim = Date.now(); entregue = true; }
  salvarVaq(); return { v, doado: d, entregue };
}
/** dono encerra (recebe o que juntou) ou cancela (devolve a cada um) */
export function encerrarVaquinha(gid, id, quem, econ, { devolver = false, forcar = false } = {}) {
  const v = acharVaquinha(gid, id); if (!v) throw new Error('Vaquinha não encontrada.');
  if (v.dono !== quem && !forcar) throw new Error('Só quem criou pode encerrar.');
  if (devolver) { for (const [d, x] of Object.entries(v.doadores)) { const u = econ.users?.[d]; if (u) u.wallet = (Number(u.wallet) || 0) + x; } v.status = 'cancelada'; }
  else { const dono = econ.users?.[v.dono]; if (dono) dono.wallet = (Number(dono.wallet) || 0) + v.arrecadado; v.status = 'encerrada'; }
  v.fim = Date.now(); salvarVaq(); return v;
}
/** vaquinhas vencidas sem bater a meta: devolve o dinheiro a cada um */
export function expirarVaquinhas(econ) { let n = 0; for (const [gid, l] of Object.entries(VAQ)) for (const v of l) if (v.status === 'aberta' && v.ate < Date.now()) { encerrarVaquinha(gid, v.id, v.dono, econ, { devolver: true }); n++; } return n; }

/* ======================= EMPRÉSTIMO ENTRE JOGADORES ======================= */
const CT = global.__astaContratos || (global.__astaContratos = lerJ(F.contratos, []));
const salvarCt = () => gravarJ(F.contratos, CT);
const PROPOSTAS = global.__astaPropostasP2P || (global.__astaPropostasP2P = new Map());
export const contratos = () => CT;
export const contratosDe = (id) => CT.filter(c => (c.credor === id || c.devedor === id) && c.status === 'aberto');
export function propor(credor, devedor, valor, juros, dias, gid) {
  const C = cfg();
  if (!(valor >= C.p2pMinimo)) throw new Error(`O mínimo é ${fmt(C.p2pMinimo)}.`);
  if (!(juros >= 0 && juros <= C.p2pJurosMax)) throw new Error(`Juros de 0 a ${C.p2pJurosMax}% (total no prazo).`);
  if (!(dias >= 1 && dias <= C.p2pDiasMax)) throw new Error(`Prazo de 1 a ${C.p2pDiasMax} dias.`);
  if (contratosDe(devedor).filter(c => c.devedor === devedor).length >= 5) throw new Error('Essa pessoa já tem 5 empréstimos abertos.');
  const p = { id: id6(), credor, devedor, valor: Math.floor(valor), juros, dias, gid, ate: Date.now() + 3 * 60e3 };
  PROPOSTAS.set(`${gid}|${devedor}`, p); return p;
}
export const proposta = (gid, devedor) => { const p = PROPOSTAS.get(`${gid}|${devedor}`); return p && p.ate > Date.now() ? p : null; };
export function aceitar(gid, devedor, econ) {
  const p = proposta(gid, devedor); if (!p) throw new Error('Você não tem proposta de empréstimo (ou ela expirou).');
  PROPOSTAS.delete(`${gid}|${devedor}`);
  const cr = econ.users?.[p.credor], dv = econ.users?.[devedor];
  if (!cr || (Number(cr.wallet) || 0) < p.valor) throw new Error('Quem ia emprestar não tem mais esse dinheiro na carteira.');
  cr.wallet -= p.valor; dv.wallet = (Number(dv.wallet) || 0) + p.valor;
  const c = { id: p.id, credor: p.credor, devedor, valor: p.valor, juros: p.juros, total: Math.ceil(Math.round(p.valor * (1 + p.juros / 100) * 100) / 100), pago: 0, inicio: Date.now(), vence: Date.now() + p.dias * 864e5, status: 'aberto', gid };
  CT.unshift(c); if (CT.length > 2000) CT.length = 2000; salvarCt(); return c;
}
export const recusar = (gid, devedor) => PROPOSTAS.delete(`${gid}|${devedor}`);
export function pagarContrato(id, u, valor, econ) {
  const c = CT.find(x => x.id === String(id).toUpperCase() && x.status === 'aberto'); if (!c) throw new Error('Contrato não encontrado.');
  const falta = c.total - c.pago; const p = Math.min(valor, falta, Math.max(0, Number(u.wallet) || 0));
  if (!(p > 0)) throw new Error('Sem saldo na carteira.');
  u.wallet -= p; const cr = econ.users?.[c.credor]; if (cr) cr.wallet = (Number(cr.wallet) || 0) + p;
  c.pago += p; if (c.pago >= c.total) { c.status = 'quitado'; c.fim = Date.now(); try { ECO.mudarScore(u, 15, 'empréstimo de jogador pago'); } catch { } }
  salvarCt(); return { c, pago: p, falta: c.total - c.pago };
}
/** vencidos: cobra à força (carteira, depois banco). O que não der é calote. Devolve a lista do que aconteceu */
export function cobrarVencidos(econ) {
  const feitos = [];
  for (const c of CT) {
    if (c.status !== 'aberto' || c.vence > Date.now()) continue;
    const dv = econ.users?.[c.devedor], cr = econ.users?.[c.credor]; if (!dv) continue;
    let falta = c.total - c.pago, levou = 0;
    for (const campo of ['wallet', 'bank']) { const t = Math.min(falta, Math.max(0, Number(dv[campo]) || 0)); dv[campo] -= t; falta -= t; levou += t; }
    if (cr) cr.wallet = (Number(cr.wallet) || 0) + levou; c.pago += levou;
    if (falta <= 0) { c.status = 'quitado'; c.cobradoAForca = true; } else { c.status = 'calote'; try { ECO.mudarScore(dv, -60, 'calote em empréstimo de jogador'); } catch { } }
    c.fim = Date.now(); feitos.push({ c, levou, falta: Math.max(0, falta) });
  }
  if (feitos.length) salvarCt();
  return feitos;
}

/* ======================= LEILÃO JUDICIAL (bens penhorados) ======================= */
const LJ = global.__astaLeiloesJ || (global.__astaLeiloesJ = lerJ(F.leiloes, []));
const salvarLJ = () => gravarJ(F.leiloes, LJ);
export const leiloesAbertos = (gid = null) => LJ.filter(l => l.status === 'aberto' && (!gid || l.gid === gid));
export const leiloes = () => LJ;
/** tira o bem do devedor e abre o leilão. bem: 'empresa' | 'investimentos' */
export function abrirLeilao(gid, devedorId, u, bem, minutos = cfg().leilaoMin) {
  if (!(u?.divida?.valor > 0)) throw new Error('Essa pessoa não está devendo.');
  let item, lanceMin;
  if (bem === 'empresa') { if (!u.empresa) throw new Error('Essa pessoa não tem empresa.'); item = { tipo: 'empresa', empresa: u.empresa }; lanceMin = Math.max(100, Math.floor((u.empresa.investido || 0) * 0.3)); delete u.empresa; delete item.empresa.emUso; if (u.empresasExtra?.length) { u.empresa = u.empresasExtra.shift(); delete u.empresa.__extra; delete u.empresa.emUso; } }
  else if (bem === 'investimentos') { const l = ECO.carteiraInvest(u); if (!l.length) throw new Error('Essa pessoa não tem investimentos.'); item = { tipo: 'investimentos', carteira: u.carteiraInvest, valor: Math.floor(l.reduce((a, x) => a + x.atual, 0)) }; lanceMin = Math.max(100, Math.floor(item.valor * 0.5)); u.carteiraInvest = {}; }
  else throw new Error('Bem inválido: empresa ou investimentos.');
  const L = { id: id6(), gid, devedor: devedorId, item, lanceMin, lance: 0, lider: null, lances: [], ate: Date.now() + minutos * 60e3, status: 'aberto', criado: Date.now() };
  LJ.unshift(L); if (LJ.length > 200) LJ.length = 200; salvarLJ(); return L;
}
export const nomeBem = (L) => L.item.tipo === 'empresa' ? `🏢 Empresa "${L.item.empresa.nome}" (nível ${L.item.empresa.nivel})` : `📈 Carteira de investimentos (~${ab(L.item.valor)})`;
export const proximoLance = (L) => L.lance ? Math.ceil(L.lance * (1 + cfg().leilaoIncrementoPct / 100)) : L.lanceMin;
export function darLance(id, quem, u, valor, econ) {
  const L = LJ.find(l => l.id === String(id).toUpperCase() && l.status === 'aberto'); if (!L || L.ate < Date.now()) throw new Error('Leilão não encontrado ou já terminou.');
  if (quem === L.devedor) throw new Error('O dono do bem penhorado não pode dar lance.');
  const min = proximoLance(L); if (!(valor >= min)) throw new Error(`O lance mínimo agora é ${fmt(min)}.`);
  if ((Number(u.wallet) || 0) < valor) throw new Error(`Você tem só ${fmt(u.wallet)} na carteira.`);
  if (L.lider) { const ant = econ.users?.[L.lider]; if (ant) ant.wallet = (Number(ant.wallet) || 0) + L.lance; } // devolve o lance anterior
  u.wallet -= valor; L.lance = valor; L.lider = quem; L.lances.push({ quem, v: valor, t: Date.now() });
  if (L.ate - Date.now() < 60e3) L.ate = Date.now() + 60e3; // lance no último minuto: mais 1 minuto
  salvarLJ(); return L;
}
const guardaEmp = (u, e) => { if (!u.empresa) { delete e.__extra; u.empresa = e; } else { e.__extra = true; u.empresasExtra = [...(u.empresasExtra || []), e]; } };
const qtdEmp = (u) => (u.empresa ? 1 : 0) + (u.empresasExtra || []).length;
/** termina os leilões vencidos: o bem vai para quem deu o maior lance; o dinheiro paga a dívida e o resto vai para o devedor */
export function fecharLeiloes(econ) {
  const feitos = [];
  for (const L of LJ) {
    if (L.status !== 'aberto' || L.ate > Date.now()) continue;
    const dv = econ.users?.[L.devedor];
    if (!L.lider) { // ninguém quis: devolve o bem
      if (dv) { if (L.item.tipo === 'empresa') guardaEmp(dv, L.item.empresa); if (L.item.tipo === 'investimentos') dv.carteiraInvest = L.item.carteira; }
      L.status = 'sem lances'; feitos.push(L); continue;
    }
    const ganh = econ.users?.[L.lider];
    if (ganh) { if (L.item.tipo === 'empresa') { if (qtdEmp(ganh) >= 5) { ganh.wallet = (Number(ganh.wallet) || 0) + L.lance; L.status = 'cancelado (ganhador já tinha 5 empresas)'; if (dv) guardaEmp(dv, L.item.empresa); feitos.push(L); continue; } guardaEmp(ganh, { ...L.item.empresa, funcionarios: [], ultimo: Date.now(), caixa: 0 }); } else { ganh.carteiraInvest = ganh.carteiraInvest || {}; for (const [k, x] of Object.entries(L.item.carteira || {})) { const a = ganh.carteiraInvest[k] || (ganh.carteiraInvest[k] = { qtd: 0, custo: 0 }); a.qtd += x.qtd; a.custo += Math.floor(L.lance * (x.qtd / Object.values(L.item.carteira).reduce((s, y) => s + y.qtd, 0) || 0)); } } }
    let resto = L.lance;
    if (dv?.divida?.valor > 0) { const p = Math.min(resto, dv.divida.valor); dv.divida.valor -= p; resto -= p; L.pagouDivida = p; if (dv.divida.valor <= 0) ECO.limparNome(dv); }
    if (dv && resto > 0) { dv.wallet = (Number(dv.wallet) || 0) + resto; L.devolvido = resto; }
    L.status = 'vendido'; L.fim = Date.now(); feitos.push(L);
  }
  if (feitos.length) salvarLJ();
  return feitos;
}

/* ======================= CARTÃO DE CRÉDITO ======================= */
const mesBR = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
export function limiteCartao(u) {
  const C = cfg(), s = ECO.scoreDe(u);
  const mult = { gold: 1.6, platinum: 2.5, black: 4 }[u?.cartaoCat] || 1; // categoria do cartão (app do banco)
  const ex = 1 + Math.max(0, Math.min(100, Number(u?.limExtra?.cartao) || 0)) / 100; /* v10.98: limite extra pedido pelo site */
  return Math.floor(Math.min(C.cartaoMax * mult * ex, ((C.cartaoBase + Math.max(0, s - 300) * C.cartaoPorScore) * inf() + Math.max(0, ECO.patrimonio(u)) * C.cartaoPatrimonioPct / 100 * (s / 700)) * mult * ex));
}
export function cartao(u) {
  const k = u.cartao = u.cartao || { gasto: 0, mes: mesBR(), faturas: [], compras: [] };
  // virou o mês: a fatura do mês passado fecha e vence dia 10
  if (k.mes !== mesBR() && k.gasto > 0) {
    const [y, m] = mesBR().split('-').map(Number);
    k.faturas.push({ mes: k.mes, valor: k.gasto, pago: 0, vence: Date.UTC(y, m - 1, 10, 26, 59), status: 'aberta' }); k.gasto = 0; k.compras = [];
  }
  k.mes = mesBR();
  return k;
}
export const faturaAberta = (u) => (cartao(u).faturas || []).find(f => f.status === 'aberta');
export const usadoCartao = (u) => { const k = cartao(u); return k.gasto + k.faturas.filter(f => f.status === 'aberta').reduce((a, f) => a + f.valor - f.pago, 0); };
export const disponivelCartao = (u) => Math.max(0, limiteCartao(u) - usadoCartao(u));
/** compra no crédito: não tira da carteira agora, entra na fatura */
export function comprarNoCartao(u, valor, oque = 'compra') {
  const k = cartao(u);
  if (faturaAberta(u)?.atrasada) throw new Error('Sua fatura está atrasada: o cartão está bloqueado até pagar.');
  if ((u.cartoes || []).length && u.cartoes.every(c => c.bloqueado)) throw new Error('Seus cartões estão bloqueados. Desbloqueie no .cartoes');
  if (valor > disponivelCartao(u)) throw new Error(`Limite disponível no cartão: ${fmt(disponivelCartao(u))}.`);
  k.gasto += Math.ceil(valor); k.compras = [{ t: Date.now(), v: Math.ceil(valor), oque }, ...(k.compras || [])].slice(0, 30); return k;
}
/** saque no crédito: o dinheiro vai para a carteira e a fatura leva o valor + taxa */
export function sacarNoCartao(u, valor) { const taxa = Math.ceil(valor * cfg().cartaoTaxaSaquePct / 100); comprarNoCartao(u, valor + taxa, `saque (${fmt(valor)} + taxa ${fmt(taxa)})`); u.wallet = (Number(u.wallet) || 0) + valor; return taxa; }
export function pagarFatura(u, valor) {
  const f = faturaAberta(u), k = cartao(u);
  let falta = f ? f.valor - f.pago : k.gasto; if (!(falta > 0)) throw new Error('Você não tem fatura para pagar. 🎉');
  const p = Math.min(valor, falta, Math.max(0, Number(u.wallet) || 0)); if (!(p > 0)) throw new Error('Sem saldo na carteira.');
  u.wallet -= p;
  if (f) { f.pago += p; if (f.pago >= f.valor) { f.status = 'paga'; f.pagaEm = Date.now(); if (!f.atrasada) try { ECO.mudarScore(u, 10, 'fatura do cartão em dia'); } catch { } } }
  else k.gasto -= p; // adiantou o pagamento do mês
  return { pago: p, falta: f ? f.valor - f.pago : k.gasto };
}
/** faturas vencidas: juros e bloqueio do cartão; com 10 dias, vira dívida */
export function cartaoVencer(u) {
  const k = cartao(u), C = cfg(); let mudou = false;
  for (const f of k.faturas) {
    if (f.status !== 'aberta' || f.vence > Date.now()) continue;
    if (!f.atrasada) { f.atrasada = true; f.valor = Math.ceil(f.valor * (1 + C.cartaoJurosAtrasoPct / 100)); try { ECO.mudarScore(u, -40, 'fatura do cartão atrasada'); } catch { } mudou = true; }
    if (Date.now() - f.vence > 10 * 864e5) { const resto = f.valor - f.pago; const d = u.divida && u.divida.valor > 0 ? u.divida : { valor: 0, tomado: 0, desde: Date.now(), negativado: false }; d.valor += resto; d.ultimaJuros = d.ultimaJuros || Date.now(); d.vence = d.vence || Date.now() + 3 * 864e5; d.jurosDia = d.jurosDia ?? ECO.cfg().jurosDia; u.divida = d; f.status = 'virou dívida'; mudou = true; }
  }
  k.faturas = k.faturas.slice(-12);
  return mudou;
}

/* ======================= relógio ======================= */
export function iniciar() {
  if (global.__astaSocialIniciado) return; global.__astaSocialIniciado = true;
  const tique = async () => {
    try {
      const DB = await import('../../utils/database.js'); const econ = DB.loadEconomy(); const sock = global.__nazunaSock;
      let mudou = false;
      const cob = cobrarVencidos(econ); if (cob.length) mudou = true;
      const fech = fecharLeiloes(econ); if (fech.length) mudou = true;
      if (expirarVaquinhas(econ)) mudou = true;
      for (const u of Object.values(econ.users || {})) if (u.cartao && cartaoVencer(u)) mudou = true;
      try { if (CB.rodada(econ)) mudou = true; } catch (e) { console.error('[CARTÕES BANCOS]', e.message); }
      const apur = sock?.user ? await apurarVencidas(econ, sock) : []; if (apur.length) mudou = true;
      if (mudou) ECO.comContexto({ cmd: 'social', porNome: 'Automático (contratos/leilões/cofre)' }, () => DB.saveEconomy(econ));
      for (const [gid, r] of apur) { try { await sock.sendMessage(gid, { text: textoApuracao(r, cofre(gid).saldo), mentions: r.pagos.map(([id]) => id) }); } catch { } }
      if (sock?.user) {
        for (const { c, levou, falta } of cob) { const t = falta ? `⚠️ *CALOTE* no empréstimo ${c.id}\n@${c.devedor.split('@')[0]} não pagou. O bot recuperou ${fmt(levou)} e faltaram *${fmt(falta)}*. O score do devedor caiu.` : `✅ Empréstimo ${c.id} cobrado no vencimento: ${fmt(levou)} foram para @${c.credor.split('@')[0]}.`; try { await sock.sendMessage(c.gid || c.credor, { text: t, mentions: [c.devedor, c.credor] }); } catch { } }
        for (const L of fech) { const t = L.status === 'vendido' ? `🔨 *LEILÃO ${L.id} ENCERRADO*\n\n${nomeBem(L)}\n🏆 Arrematado por @${L.lider.split('@')[0]} por *${fmt(L.lance)}*${L.pagouDivida ? `\n💳 ${fmt(L.pagouDivida)} pagaram a dívida de @${L.devedor.split('@')[0]}` : ''}${L.devolvido ? `\n💵 ${fmt(L.devolvido)} voltaram para o devedor` : ''}` : `🔨 Leilão ${L.id} terminou ${L.status}: ${nomeBem(L)} voltou para @${L.devedor.split('@')[0]}.`; try { await sock.sendMessage(L.gid, { text: t, mentions: [L.devedor, L.lider].filter(Boolean) }); } catch { } }
      }
    } catch (e) { console.error('[SOCIAL]', e.message); }
  };
  const t = setInterval(tique, 60e3); t.unref?.();
}
/** paga algo com o cartão: põe o valor na carteira (a compra vai para a fatura) e devolve uma função que desfaz, se a compra der errado */
export function viaCartao(u, valor, oque) {
  // cartão escolhido de um banco de jogador
  if (String(u.cartaoPadrao || '').startsWith('b:') && u.cartoesBanco?.[u.cartaoPadrao.slice(2)]) { const d = u.cartaoPadrao.slice(2); CB.comprar(u, d, valor, oque); u.wallet = (Number(u.wallet) || 0) + Math.ceil(valor); return () => { CB.desfazer(u, d, valor); u.wallet -= Math.ceil(valor); }; }
  const k = comprarNoCartao(u, valor, oque); u.wallet = (Number(u.wallet) || 0) + Math.ceil(valor);
  return () => { k.gasto -= Math.ceil(valor); k.compras = (k.compras || []).slice(1); u.wallet -= Math.ceil(valor); };
}
