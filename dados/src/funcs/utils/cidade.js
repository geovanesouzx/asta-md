/**
 * ★彡 ASTA MD 彡★ — A CIDADE: estoque e fornecedores, franquias, avaliações, falência e leilão de empresas,
 * seguro empresarial e imprevistos, prefeito do grupo, imóveis, conta conjunta, roubo e polícia,
 * troféus, cartão de perfil, campeonato entre grupos e alertas para o dono.
 * Tudo com dinheiro de verdade do bot: o que sai de alguém entra em outro lugar (caixa, tesouro ou some do jogo).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F = path.join(DIR, 'cidade.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
let ST = null;
const st = () => { if (!ST) { ST = lerJ(F, {}); ST.pref = ST.pref || {}; ST.camp = ST.camp || { mes: mesSP(), g: {} }; ST.conj = ST.conj || {}; ST.alertas = ST.alertas || []; ST.cfg = ST.cfg || {}; } return ST; };
const gravar = () => { try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F + '.tmp', JSON.stringify(st())); fs.renameSync(F + '.tmp', F); } catch { } };
const mesSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const inf = () => ECO.indice();
const fmt = (v) => ECO.fmt(Math.round(v));
const dig = (id) => String(id || '').split('@')[0];
export const PADRAO = { alertas: true, alertaGanho: 50e6, alertaTesouroMin: 1e6, premioCampeonato: 500000, premioTrofeu: 1, sinistros: true, chanceSinistroHora: 0.4, chanceRoubo: 35 };
export const cfg = () => ({ ...PADRAO, ...(st().cfg || {}) });
export function salvarCfg(p) { for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) st().cfg[k] = typeof PADRAO[k] === 'boolean' ? !!v : Number(v); gravar(); return cfg(); }

/* =============== 1. ESTOQUE E FORNECEDORES =============== */
export const FORNECE = ['fabrica', 'mercadinho', 'transportadora', 'padaria'];
export const capEstoque = (e) => 200 + 100 * (e.nivel || 1) + 250 * EMP.apr(e, 'armazem');
export function custoUnit(e) { const ps = EMP.TIPOS[e?.tipo]?.produtos || []; if (!ps.length) return 0; return Math.max(1, Math.round(ps.reduce((a, p) => a + p.preco, 0) / ps.length * 0.35 * inf())); }
export function fornecedores(econ) { const l = []; for (const [id, u] of Object.entries(econ.users || {})) if (FORNECE.includes(u?.empresa?.tipo)) l.push({ id, e: u.empresa }); return l; }
export function repor(econ, dono, qtd) {
  const e = dono.empresa; if (!EMP.temProdutos(e)) throw new Error('Só estabelecimentos (cafeteria, bar, hotel...) têm estoque.');
  if (e.estoque === undefined) e.estoque = 50;
  const livre = capEstoque(e) - e.estoque; if (livre <= 0) throw new Error(`O estoque está cheio (${e.estoque}/${capEstoque(e)}).`);
  qtd = Math.min(livre, Math.max(1, Math.floor(qtd) || livre)); const total = custoUnit(e) * qtd;
  EMP.atualizar(e); const doCaixa = Math.min(total, Math.max(0, Math.floor(e.caixa || 0))); const daCarteira = total - doCaixa;
  if ((Number(dono.wallet) || 0) < daCarteira) throw new Error(`${qtd} unidades custam ${fmt(total)}. Caixa ${fmt(e.caixa || 0)} + carteira ${fmt(dono.wallet)} não dão.`);
  e.caixa -= doCaixa; dono.wallet -= daCarteira; e.estoque += qtd;
  let fornec = null; const f = e.fornecedor && econ.users?.[e.fornecedor]?.empresa;
  if (f && FORNECE.includes(f.tipo)) { const parte = Math.floor(total * 0.8); EMP.atualizar(f); f.caixa = (f.caixa || 0) + parte; f.faturado = (f.faturado || 0) + parte; f.fornecido = (f.fornecido || 0) + qtd; fornec = { nome: f.nome, parte }; }
  return { qtd, total, fornec, e };
}

/* =============== 2. FRANQUIAS (cada grupo é uma cidade) =============== */
export const maxFranquias = (e) => Math.min(10, 5 + Math.floor((e?.nivel || 1) / 10)); // nível 10 → 6, 20 → 7 … até 10
export const custoFranquia = (e) => Math.round((EMP.TIPOS[e.tipo]?.custo || 0) * 0.4 * inf() * (1 + 0.5 * (e.franquias || []).length));
/** bônus de cada franquia: 10% + até 10% pelo tamanho da cidade (membros do grupo) */
export const bonusFranquia = (f) => 0.10 + Math.min(0.10, (Number(f?.membros) || 50) / 1000);
/** abre a franquia em qualquer grupo (cidade) — pode ser de dentro do grupo ou escolhendo a cidade na lista */
export function abrirFranquia(dono, gid, nomeGrupo, membros = 0) {
  const e = dono.empresa; if (!e) throw new Error('Você não tem empresa.'); if (!gid) throw new Error('Escolha a cidade (grupo) da franquia: .franquia');
  if (!e.sede) throw new Error('Sua empresa ainda não tem sede. Use a empresa uma vez dentro de um grupo para ela ganhar uma sede.');
  if (e.sede === gid || (e.franquias || []).some(f => f.gid === gid)) throw new Error('Sua empresa já está nesta cidade.');
  if ((e.franquias || []).length >= maxFranquias(e)) throw new Error(`Máximo de ${maxFranquias(e)} franquias no nível ${e.nivel} (sobe 1 a cada 10 níveis, até 10).`);
  const c = custoFranquia(e); if ((Number(dono.wallet) || 0) < c) throw new Error(`Uma franquia custa ${fmt(c)}. Você tem ${fmt(dono.wallet)} na carteira.`);
  dono.wallet -= c; e.investido = (e.investido || 0) + c; const f = { gid, nome: String(nomeGrupo || '').slice(0, 40), t: Date.now(), membros: Number(membros) || 0 };
  e.franquias = [...(e.franquias || []), f];
  return { custo: c, n: e.franquias.length, bonus: bonusFranquia(f), f };
}
export function fecharFranquia(dono, idx) {
  const e = dono.empresa; const l = e?.franquias || []; const i = Number(idx) - 1; if (!(i >= 0 && i < l.length)) throw new Error('Franquia não encontrada.');
  const [f] = l.splice(i, 1); e.franquias = l; const volta = Math.round(custoFranquiaN(e, i) * 0.3); dono.wallet = (Number(dono.wallet) || 0) + volta; e.investido = Math.max(0, (e.investido || 0) - volta);
  return { f, volta };
}
const custoFranquiaN = (e, n) => Math.round((EMP.TIPOS[e.tipo]?.custo || 0) * 0.4 * inf() * (1 + 0.5 * n));
export const naCidade = (e, gid) => !!gid && (e?.sede === gid || (e?.franquias || []).some(f => f.gid === gid));

/* =============== 3. AVALIAÇÕES =============== */
export const nota = (e) => e?.aval?.n ? e.aval.soma / e.aval.n : 0;
export const estrelas = (e) => e?.aval?.n ? `${'★'.repeat(Math.round(nota(e)))}${'☆'.repeat(5 - Math.round(nota(e)))} ${nota(e).toFixed(1).replace('.', ',')} (${e.aval.n})` : 'sem avaliações';
export function avaliar(e, cliente, n) {
  n = Math.round(Number(n)); if (!(n >= 1 && n <= 5)) throw new Error('Dê uma nota de 1 a 5.');
  if (!(e?.clientes?.[cliente] > 0)) throw new Error('Só quem já comprou lá pode avaliar.');
  e.aval = e.aval || { soma: 0, n: 0, por: {} }; if (e.aval.por[cliente] === hojeSP()) throw new Error('Você já avaliou esse lugar hoje.');
  e.aval.soma += n; e.aval.n++; e.aval.por[cliente] = hojeSP();
  if (e.acoes) { e.acoes.preco = Math.max(1, (e.acoes.preco || EMP.precoCota(e)) * (1 + (n - 3) * 0.01)); EMP.ponto(e, e.acoes.preco, true); }
  return nota(e);
}

/* =============== multiplicador de lucro das empresas (franquias, nota, imóvel alugado, imprevistos) =============== */
global.__astaCidLucro = (e) => {
  const agora = Date.now(); if (e?.paradoAte > agora) return 0;
  let m = 1 + (e?.franquias || []).reduce((a, f) => a + bonusFranquia(f), 0);
  if (e?.aval?.n >= 3) m *= 0.9 + 0.05 * (nota(e) - 1);
  for (const a of e?.alugueis || []) m *= 1 + (a.bonus || 0);
  if (e?.criseAte > agora) m *= 0.5;
  return m;
};

/* =============== 4. FALÊNCIA E LEILÃO =============== */
export function leiloar(econ, donoId, { minimo = null, horas = 24, motivo = 'Leilão pedido pelo dono' } = {}) {
  const e = econ.users?.[donoId]?.empresa; if (!e) throw new Error('Empresa não encontrada.'); if (e.leilao) throw new Error('Essa empresa já está em leilão.');
  const min = Math.max(1, Math.round(minimo ?? (e.investido || EMP.TIPOS[e.tipo].custo) * 0.3));
  e.leilao = { fim: Date.now() + horas * 36e5, minimo: min, lances: [], motivo }; return e.leilao;
}
export function leiloes(econ) { const l = []; for (const [id, u] of Object.entries(econ.users || {})) if (u?.empresa?.leilao) l.push({ donoId: id, e: u.empresa, l: u.empresa.leilao, maior: u.empresa.leilao.lances.at(-1) || null }); return l.sort((a, b) => a.l.fim - b.l.fim); }
export function darLance(econ, donoId, quemId, valor) {
  const e = econ.users?.[donoId]?.empresa; const L = e?.leilao; if (!L) throw new Error('Essa empresa não está em leilão.');
  if (quemId === donoId) throw new Error('O dono não pode dar lance na própria empresa.');
  const q = econ.users?.[quemId]; if (!q) throw new Error('Jogador não encontrado.'); if (EMP.todasDe(q).length >= EMP.MAX_EMPRESAS) throw new Error(`Você já tem ${EMP.MAX_EMPRESAS} empresas (o máximo).`); if (q.empresa && EMP.motivoNaoTrocar({ ...e, leilao: null }) && EMP.motivoNaoTrocar(q.empresa)) throw new Error(`Essa empresa tem cotistas/clientes e a sua também: feche o capital ou tire os clientes da sua antes de arrematar.`);
  const maior = L.lances.at(-1); const min = maior ? Math.ceil(maior.v * 1.05) : L.minimo; valor = Math.round(valor);
  if (!(valor >= min)) throw new Error(`O lance mínimo agora é ${fmt(min)}.`);
  if ((Number(q.wallet) || 0) < valor) throw new Error(`Você tem ${fmt(q.wallet)} na carteira.`);
  q.wallet -= valor; if (maior) { const ant = econ.users?.[maior.id]; if (ant) ant.wallet = (Number(ant.wallet) || 0) + maior.v; } // devolve o lance anterior
  L.lances.push({ id: quemId, v: valor, t: Date.now() }); if (L.fim - Date.now() < 10 * 60e3) L.fim = Date.now() + 10 * 60e3; // lance no fim estende 10 min
  return { min, valor, L };
}
function fecharLeilao(econ, donoId) {
  const dono = econ.users[donoId]; const e = dono.empresa; const L = e.leilao; const maior = L.lances.at(-1); delete e.leilao;
  if (!maior) return { vendeu: false, e };
  let resto = maior.v; const d = Number(dono.divida?.valor) || 0; const paraDivida = Math.min(d, resto);
  if (paraDivida > 0) { dono.divida.valor -= paraDivida; resto -= paraDivida; if (dono.divida.valor <= 0) try { ECO.limparNome(dono); } catch { dono.divida = null; } }
  EMP.atualizar(e); dono.wallet = (Number(dono.wallet) || 0) + resto + Math.floor(e.caixa || 0); e.caixa = 0;
  const comprador = econ.users[maior.id]; try { EMP.transferirEmpresa(econ, donoId, maior.id); } catch { if (comprador) comprador.wallet = (Number(comprador.wallet) || 0) + maior.v; dono.wallet -= resto; return { vendeu: false, e }; } // não pode receber: devolve
  return { vendeu: true, e, para: maior.id, valor: maior.v, paraDivida };
}

/* =============== 5. SEGURO EMPRESARIAL E IMPREVISTOS =============== */
export const precoSeguroEmp = (e) => Math.max(1000, Math.round(EMP.lucroHora({ ...e, paradoAte: 0, criseAte: 0 }) * 24 * 7 * 0.03));
export const temSeguroEmp = (e) => e?.seguroEmp?.ate > Date.now();
export function contratarSeguroEmp(dono) {
  const e = dono.empresa; if (!e) throw new Error('Você não tem empresa.'); const p = precoSeguroEmp(e);
  EMP.atualizar(e); const doCaixa = Math.min(p, Math.max(0, Math.floor(e.caixa || 0))); if ((Number(dono.wallet) || 0) < p - doCaixa) throw new Error(`O seguro de 7 dias custa ${fmt(p)}.`);
  e.caixa -= doCaixa; dono.wallet -= p - doCaixa; e.seguroEmp = { ate: Math.max(Date.now(), e.seguroEmp?.ate || 0) + 7 * 864e5, pago: p }; return { preco: p, ate: e.seguroEmp.ate };
}
const SINISTROS = [
  { k: 'assalto', nome: '🦹 Assalto', txt: 'Assaltaram o caixa', perde: [0.3, 0.6] },
  { k: 'incendio', nome: '🔥 Incêndio', txt: 'Um incêndio parou a empresa', perde: [0.2, 0.4], paraH: 6 },
  { k: 'crise', nome: '📉 Crise no setor', txt: 'Os clientes sumiram: lucro pela metade', criseH: 8 },
  { k: 'fiscal', nome: '🧾 Fiscalização', txt: 'A fiscalização aplicou uma multa', multa: 0.15 }
];
function sinistro(econ, donoId) {
  const e = econ.users[donoId].empresa; EMP.atualizar(e); const s = SINISTROS[Math.floor(Math.random() * SINISTROS.length)]; const seg = temSeguroEmp(e); let perdeu = 0; e.sinistroEm = Date.now();
  const redSeg = 1 - 0.15 * EMP.apr(e, 'seguranca');
  if (s.perde) { perdeu = Math.floor((e.caixa || 0) * (s.perde[0] + Math.random() * (s.perde[1] - s.perde[0])) * redSeg); if (seg) perdeu = Math.floor(perdeu * 0.1); e.caixa -= perdeu; }
  if (s.multa) { perdeu = Math.floor((e.caixa || 0) * s.multa); if (seg) perdeu = Math.floor(perdeu * 0.5); e.caixa -= perdeu; econ.treasury = (econ.treasury || 0) + perdeu; try { TES.registrar('multaFiscal', perdeu, e.nome); } catch { } }
  if (s.paraH) e.paradoAte = Date.now() + (seg ? 1 : s.paraH) * 36e5;
  if (s.criseH) e.criseAte = Date.now() + (seg ? 2 : s.criseH) * 36e5;
  return { s, perdeu, seg, e };
}

/* =============== 6. PREFEITO DO GRUPO =============== */
const P = (gid) => { const p = st().pref[gid] || (st().pref[gid] = { mes: mesSP(), votos: {}, prefeito: null, imposto: 0, arrecadado: 0 }); return p; };
export const prefeitura = (gid) => P(gid);
export function votar(gid, eleitor, candidato) { const p = P(gid); p.votos[eleitor] = candidato; gravar(); return apuracao(gid); }
export function apuracao(gid) { const c = {}; for (const v of Object.values(P(gid).votos)) c[v] = (c[v] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); }
export function apurar(gid) { const p = P(gid); const r = apuracao(gid); const venc = r[0] && r[0][1] >= 1 ? r[0][0] : null; p.anterior = p.prefeito; p.prefeito = venc; p.votosVenc = r[0]?.[1] || 0; p.votos = {}; p.mes = mesSP(); p.imposto = 0; p.arrecadado = 0; p.desde = Date.now(); gravar(); return { prefeito: venc, r }; }
export function mudarImposto(gid, quem, pct) { const p = P(gid); if (p.prefeito !== quem) throw new Error('Só o prefeito pode mudar o imposto da cidade.'); pct = Number(String(pct).replace(',', '.')); if (!(pct >= 0 && pct <= 5)) throw new Error('O imposto da cidade vai de 0 a 5%.'); p.imposto = pct; gravar(); return pct; }
global.__astaCidImposto = (gid) => { const p = gid && st().pref[gid]; return p?.prefeito ? p.imposto || 0 : 0; };
global.__astaCidPagarImposto = (econ, gid, taxa) => { const p = st().pref[gid]; if (!p?.prefeito) return; const metade = Math.floor(taxa / 2); const pu = econ.users?.[p.prefeito]; if (pu) pu.wallet = (Number(pu.wallet) || 0) + metade; econ.treasury = (econ.treasury || 0) + taxa - metade; p.arrecadado = (p.arrecadado || 0) + taxa; try { TES.registrar('impostoCidade', taxa - metade, gid); } catch { } gravar(); };

/* =============== 7. IMÓVEIS =============== */
export const CONSTRUCOES = {
  casa: { nome: 'Casa', emoji: '🏠', custo: 300000, rendaDia: 12000 },
  loja: { nome: 'Ponto comercial', emoji: '🏪', custo: 800000, rendaDia: 32000, bonus: 0.08 },
  galpao: { nome: 'Galpão', emoji: '🏭', custo: 1500000, rendaDia: 60000, bonus: 0.12 },
  predio: { nome: 'Prédio', emoji: '🏢', custo: 5000000, rendaDia: 220000 }
};
export const precoTerreno = () => Math.round(150000 * inf());
const novoId = (u) => (u.imoveis || []).reduce((m, i) => Math.max(m, i.id), 0) + 1;
export function comprarTerreno(u) { if ((u.imoveis || []).length >= 6) throw new Error('Máximo de 6 imóveis.'); const p = precoTerreno(); if ((Number(u.wallet) || 0) < p) throw new Error(`Um terreno custa ${fmt(p)}.`); u.wallet -= p; const im = { id: novoId(u), tipo: 'terreno', investido: p, desde: Date.now(), ultimo: Date.now(), acum: 0 }; u.imoveis = [...(u.imoveis || []), im]; return im; }
const achar = (u, n) => { const im = (u.imoveis || []).find(i => i.id === Number(n)); if (!im) throw new Error(`Imóvel nº ${n} não existe. Veja seus imóveis: .imoveis`); return im; };
export function construir(econ, u, n, tipo, construtoraId = null) {
  const im = achar(u, n); if (im.tipo !== 'terreno') throw new Error('Só dá para construir em terreno vazio.'); const c = CONSTRUCOES[tipo]; if (!c) throw new Error(`Construções: ${Object.keys(CONSTRUCOES).join(', ')}.`);
  const custo = Math.round(c.custo * inf()); if ((Number(u.wallet) || 0) < custo) throw new Error(`Construir ${c.nome} custa ${fmt(custo)}.`);
  u.wallet -= custo; let quem = null; const ct = construtoraId && econ.users?.[construtoraId]?.empresa;
  if (ct?.tipo === 'construtora') { const parte = Math.floor(custo * 0.7); EMP.atualizar(ct); ct.caixa = (ct.caixa || 0) + parte; ct.faturado = (ct.faturado || 0) + parte; ct.obras = (ct.obras || 0) + 1; quem = { nome: ct.nome, parte }; }
  coletarUm(im); Object.assign(im, { tipo, investido: im.investido + custo, prontoEm: Date.now() + 36e5, ultimo: Date.now() + 36e5 }); return { im, custo, quem, c };
}
function coletarUm(im) { const c = CONSTRUCOES[im.tipo]; const agora = Date.now(); if (!c || im.inquilino) { im.ultimo = Math.max(im.ultimo || agora, Math.min(agora, im.ultimo || agora)); return 0; } if (im.prontoEm > agora) return 0; const dt = Math.min(7 * 864e5, Math.max(0, agora - (im.ultimo || agora))); const v = Math.floor(c.rendaDia * inf() * dt / 864e5); im.ultimo = agora; im.acum = (im.acum || 0) + v; return v; }
export function coletarAlugueis(u) { let t = 0; for (const im of u.imoveis || []) { coletarUm(im); t += Math.floor(im.acum || 0); im.acum = 0; } u.wallet = (Number(u.wallet) || 0) + t; return t; }
export function proporAluguel(u, n, inquilinoId, valorDia) { const im = achar(u, n); const c = CONSTRUCOES[im.tipo]; if (!c?.bonus) throw new Error('Só ponto comercial e galpão podem ser alugados para empresas.'); if (im.inquilino) throw new Error('Esse imóvel já está alugado.'); im.proposta = { para: inquilinoId, valor: Math.round(valorDia), t: Date.now() }; return im; }
export function aceitarAluguel(econ, inquilinoId, donoImId) {
  const du = econ.users?.[donoImId]; const im = (du?.imoveis || []).find(i => i.proposta?.para === inquilinoId); if (!im) throw new Error('Nenhuma proposta de aluguel dessa pessoa para você.');
  const e = econ.users[inquilinoId]?.empresa; if (!e) throw new Error('Você precisa ter uma empresa para alugar.');
  coletarUm(im); im.inquilino = inquilinoId; im.aluguelDia = im.proposta.valor; im.ultimoAluguel = Date.now(); delete im.proposta;
  e.alugueis = [...(e.alugueis || []).filter(a => !(a.dono === donoImId && a.id === im.id)), { dono: donoImId, id: im.id, bonus: CONSTRUCOES[im.tipo].bonus }]; return { im, e };
}
export function despejar(econ, donoImId, im) { const e = econ.users?.[im.inquilino]?.empresa; if (e) e.alugueis = (e.alugueis || []).filter(a => !(a.dono === donoImId && a.id === im.id)); im.inquilino = null; im.aluguelDia = 0; im.ultimo = Date.now(); }
export function venderImovel(econ, u, uid, n) { const im = achar(u, n); if (im.inquilino) despejar(econ, uid, im); coletarUm(im); const v = Math.floor(im.investido * 0.6) + Math.floor(im.acum || 0); u.wallet = (Number(u.wallet) || 0) + v; u.imoveis = u.imoveis.filter(i => i !== im); return v; }
export const valorImoveis = (u) => (u?.imoveis || []).reduce((a, i) => a + (i.investido || 0) * 0.6, 0);

/* =============== 8. CONTA CONJUNTA =============== */
const PROP_CONJ = new Map();
export const conjuntaDe = (id) => { const c = Object.entries(st().conj).find(([, x]) => x.a === id || x.b === id); return c ? { cid: c[0], ...c[1] } : null; };
export function proporConjunta(de, para) { if (de === para) throw new Error('Escolha outra pessoa.'); if (conjuntaDe(de) || conjuntaDe(para)) throw new Error('Um dos dois já tem conta conjunta.'); PROP_CONJ.set(para, { de, t: Date.now() }); }
export function aceitarConjunta(para) { const p = PROP_CONJ.get(para); if (!p || Date.now() - p.t > 30 * 60e3) throw new Error('Nenhum pedido de conta conjunta para você (ou passou de 30 min).'); PROP_CONJ.delete(para); const cid = 'c' + Date.now().toString(36); st().conj[cid] = { a: p.de, b: para, saldo: 0, desde: Date.now(), ultimoRend: Date.now(), rendeu: 0 }; gravar(); return conjuntaDe(para); }
export function moverConjunta(u, id, v, depositar) { const c = conjuntaDe(id); if (!c) throw new Error('Você não tem conta conjunta.'); const x = st().conj[c.cid]; v = Math.floor(v); if (!(v > 0)) throw new Error('Valor inválido.'); if (depositar) { if ((Number(u.wallet) || 0) < v) throw new Error(`Você tem ${fmt(u.wallet)}.`); u.wallet -= v; x.saldo += v; } else { if (x.saldo < v) throw new Error(`A conta tem ${fmt(x.saldo)}.`); x.saldo -= v; u.wallet = (Number(u.wallet) || 0) + v; } gravar(); return x; }
export function encerrarConjunta(econ, id) { const c = conjuntaDe(id); if (!c) throw new Error('Você não tem conta conjunta.'); const x = st().conj[c.cid]; const metade = Math.floor(x.saldo / 2); for (const [k, v] of [[x.a, metade], [x.b, x.saldo - metade]]) { const u = econ.users?.[k]; if (u) u.wallet = (Number(u.wallet) || 0) + v; } delete st().conj[c.cid]; gravar(); return { metade, total: x.saldo, a: x.a, b: x.b }; }
const RENDE_CONJ = 0.8; // % ao dia: o "bônus do casal"

/* =============== 9. ROUBO E POLÍCIA =============== */
export function roubar(econ, ladrao, ladraoId, vitima, vitimaId, { escudo = false } = {}) {
  const agora = Date.now();
  if (ladrao.presoAte > agora) throw new Error(`🚔 Você está preso por mais ${Math.ceil((ladrao.presoAte - agora) / 60e3)} min.`);
  if (ladrao.cooldowns?.rob > agora) throw new Error(`⏳ Espere ${Math.ceil((ladrao.cooldowns.rob - agora) / 60e3)} min para tentar de novo.`);
  if (escudo) throw new Error('🛡️ Essa pessoa está com escudo contra roubo.');
  if (vitima.roubadoAte > agora) throw new Error('Essa pessoa foi roubada há pouco. A polícia está de olho nela, tente outra.');
  if (!((Number(vitima.wallet) || 0) > 100)) throw new Error('A vítima está sem dinheiro na carteira.');
  ladrao.cooldowns = ladrao.cooldowns || {}; ladrao.cooldowns.rob = agora + 60 * 60e3;
  const academia = vitima.buffs?.descanso?.ate > agora ? 10 : 0; const chance = Math.max(10, cfg().chanceRoubo - academia);
  ladrao.crimes = ladrao.crimes || { ok: 0, falhou: 0, hist: [] };
  if (Math.random() * 100 < chance) {
    const v = Math.min(Math.floor(vitima.wallet * (0.05 + Math.random() * 0.1)), Math.round(2e6 * inf()));
    vitima.wallet -= v; ladrao.wallet = (Number(ladrao.wallet) || 0) + v; vitima.roubadoAte = agora + 2 * 36e5; ladrao.crimes.ok++; ladrao.crimes.hist = [...ladrao.crimes.hist, [agora, vitimaId, v]].slice(-20);
    vitima.ultimoRoubo = { por: ladraoId, v, t: agora };
    let reembolso = 0; if (vitima.seguro?.ate > agora && ['patrimonio', 'completo'].includes(vitima.seguro.plano)) { reembolso = Math.floor(v * 0.5); vitima.wallet += reembolso; }
    return { ok: true, v, reembolso, chance };
  }
  const multa = Math.max(Math.round(500 * inf()), Math.floor((Number(ladrao.wallet) || 0) * 0.1)); const pago = Math.min(multa, Math.max(0, Math.floor(ladrao.wallet || 0)));
  ladrao.wallet -= pago; econ.treasury = (econ.treasury || 0) + pago; try { TES.registrar('multaRoubo', pago, dig(ladraoId)); } catch { }
  ladrao.presoAte = agora + 30 * 60e3; ladrao.crimes.falhou++; return { ok: false, multa: pago, chance };
}
export function denunciar(econ, quemId, vitima, alvoId) {
  const agora = Date.now(); const r = vitima.ultimoRoubo; if (!r || r.por !== alvoId || agora - r.t > 60 * 60e3) throw new Error('Só dá para denunciar quem te roubou na última hora.');
  const ladrao = econ.users?.[alvoId]; if (!ladrao) throw new Error('Pessoa não encontrada.'); delete vitima.ultimoRoubo;
  const devolve = Math.min(r.v, Math.max(0, Math.floor(ladrao.wallet || 0))); ladrao.wallet -= devolve; vitima.wallet = (Number(vitima.wallet) || 0) + devolve;
  ladrao.presoAte = agora + 60 * 60e3; vitima.denuncias = (vitima.denuncias || 0) + 1; return { devolve };
}
export function procurados(econ) { const ag = Date.now(); return Object.entries(econ.users || {}).map(([id, u]) => ({ id, n: (u.crimes?.hist || []).filter(h => ag - h[0] < 864e5).length, total: u.crimes?.ok || 0, preso: u.presoAte > ag })).filter(x => x.n || x.preso).sort((a, b) => b.n - a.n).slice(0, 10); }

/* =============== 10. TROFÉUS =============== */
export const TROFEUS = [
  ['dezmil', '💵', 'Primeiros 10 mil', 'Ter 10 mil de patrimônio', 5000, (u) => ECO.patrimonio(u) >= 1e4],
  ['milhao', '💰', 'Milionário', 'Ter 1 milhão de patrimônio', 50000, (u) => ECO.patrimonio(u) >= 1e6],
  ['bilhao', '🤑', 'Bilionário', 'Ter 1 bilhão de patrimônio', 1e6, (u) => ECO.patrimonio(u) >= 1e9],
  ['empresario', '🏢', 'Empresário', 'Abrir uma empresa', 20000, (u) => !!u.empresa],
  ['banqueiro', '🏦', 'Banqueiro', 'Ter um banco ou cooperativa', 100000, (u) => EMP.ehBanco(u.empresa)],
  ['imperio', '👑', 'Império', 'Empresa no nível 10', 500000, (u) => (u.empresa?.nivel || 0) >= 10],
  ['cemvendas', '🛒', 'Cem vendas', 'Vender 100 vezes no seu estabelecimento', 50000, (u) => (u.empresa?.vendas || 0) >= 100],
  ['patrao', '👔', 'Patrão', 'Ter 3 funcionários', 30000, (u) => (u.empresa?.funcionarios || []).length >= 3],
  ['bolsa', '📈', 'Na bolsa', 'Abrir o capital da empresa', 100000, (u) => !!u.empresa?.acoes],
  ['franqueado', '🗺️', 'Franqueado', 'Ter 3 franquias', 200000, (u) => (u.empresa?.franquias || []).length >= 3],
  ['estrela', '⭐', 'Cinco estrelas', 'Nota 4,5 ou mais com 10 avaliações', 100000, (u) => u.empresa?.aval?.n >= 10 && nota(u.empresa) >= 4.5],
  ['investidor', '💹', 'Investidor', 'Ter 100 mil investidos', 20000, (u) => ECO.valorInvestido(u) >= 1e5],
  ['proprietario', '🏠', 'Proprietário', 'Comprar um imóvel', 20000, (u) => (u.imoveis || []).length >= 1],
  ['magnata', '🏙️', 'Magnata dos imóveis', 'Ter 5 imóveis construídos', 300000, (u) => (u.imoveis || []).filter(i => i.tipo !== 'terreno').length >= 5],
  ['casal', '💞', 'Casal', 'Abrir uma conta conjunta', 10000, (u, id) => !!conjuntaDe(id)],
  ['ladrao', '🦹', 'Ladrão de galinha', 'Roubar 10 vezes com sucesso', 20000, (u) => (u.crimes?.ok || 0) >= 10],
  ['xerife', '🚓', 'Xerife', 'Denunciar 5 ladrões', 30000, (u) => (u.denuncias || 0) >= 5],
  ['prefeito', '🏛️', 'Prefeito', 'Ser eleito prefeito de uma cidade', 100000, (u, id) => Object.values(st().pref).some(p => p.prefeito === id || p.anterior === id)],
  ['bompagador', '🤝', 'Bom pagador', 'Quitar um empréstimo', 10000, (u) => (u.historicoEmp || []).some(h => h.quitado || h.pago)],
  ['patraobom', '💵', 'Patrão pontual', 'Pagar salário a funcionários', 20000, (u) => (u.empresa?.folhaPaga || 0) > 0]
];
export function conferirTrofeus(econ, id, u, { silencioso = false } = {}) {
  const novos = [];
  // primeira vez: marca em silêncio o que a pessoa já tinha conquistado (sem prêmio e sem mensagem)
  if (!u.trofeus) { u.trofeus = {}; for (const [k, , , , , teste] of TROFEUS) { try { if (teste(u, id)) u.trofeus[k] = -1; } catch { } } return novos; }
  for (const [k, em, nome, , premio, teste] of TROFEUS) { if (u.trofeus[k]) continue; let ok = false; try { ok = teste(u, id); } catch { } if (!ok) continue; const v = Math.min(Math.round(premio * inf() * cfg().premioTrofeu), Math.max(0, Math.floor(econ.treasury || 0))); econ.treasury = (econ.treasury || 0) - v; u.wallet = (Number(u.wallet) || 0) + v; u.trofeus[k] = Date.now(); novos.push({ k, em, nome, v }); if (v) try { TES.registrar('trofeu', -v, nome); } catch { } }
  return novos;
}

/* =============== 11. CARTÃO DE PERFIL (imagem) =============== */
export async function perfilPng(econ, id, u, nome) {
  const { T, FT, fundo, cabecalho, rodape, png, escX, agoraBR } = ECO.VIS; const W = 1080, H = 1180;
  const pat = ECO.patrimonio(u), inv = ECO.valorInvestido(u), e = u.empresa;
  const pos = Object.entries(econ.users || {}).map(([k, x]) => [k, ECO.patrimonio(x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === id) + 1;
  const tro = TROFEUS.filter(t => u.trofeus?.[t[0]]);
  const card = (x, y, w, h, rot, val, cor = T.tx, sub = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${T.pn}" stroke="${T.ln}"/><text x="${x + 26}" y="${y + 42}" fill="${T.tx3}" font-size="22" ${FT}>${escX(rot)}</text><text x="${x + 26}" y="${y + 92}" fill="${cor}" font-size="40" font-weight="700" ${FT}>${escX(val)}</text>${sub ? `<text x="${x + 26}" y="${y + 126}" fill="${T.tx3}" font-size="20" ${FT}>${escX(sub)}</text>` : ''}`;
  let s = fundo(W, H) + cabecalho(W, String(nome || 'Jogador').slice(0, 22), `#${pos} no ranking  ·  ${agoraBR()}`);
  s += `<rect x="44" y="170" width="${W - 88}" height="180" rx="26" fill="${T.pn}" stroke="${T.ln}"/><text x="76" y="222" fill="${T.tx3}" font-size="24" ${FT}>Patrimônio</text><text x="76" y="300" fill="${T.tx}" font-size="72" font-weight="700" letter-spacing="-2" ${FT}>${escX(ECO.abrev(pat))}</text>`;
  const cw = (W - 88 - 24) / 3;
  s += card(44, 374, cw, 150, 'Carteira', ECO.abrev(u.wallet || 0)) + card(44 + cw + 12, 374, cw, 150, 'Banco', ECO.abrev(u.bank || 0)) + card(44 + 2 * (cw + 12), 374, cw, 150, 'Bolsa', ECO.abrev(inv));
  const emp = e ? `${EMP.TIPOS[e.tipo]?.emoji || ''} ${e.nome}`.slice(0, 26) : 'sem empresa';
  s += card(44, 540, (W - 100) / 2, 150, 'Empresa', emp, T.tx, e ? `nível ${e.nivel} · ${estrelas(e)}` : '') + card(56 + (W - 100) / 2, 540, (W - 100) / 2, 150, 'Emprego', String(u.job || 'desempregado'), T.tx, `score ${ECO.scoreDe ? ECO.scoreDe(u) : ''}`);
  s += card(44, 706, (W - 100) / 2, 150, 'Imóveis', String((u.imoveis || []).length), T.tx, `valem ${ECO.abrev(valorImoveis(u))}`) + card(56 + (W - 100) / 2, 706, (W - 100) / 2, 150, 'Dívida', u.divida?.valor > 0 ? ECO.abrev(u.divida.valor) : 'nenhuma', u.divida?.valor > 0 ? T.dn : T.up);
  s += `<rect x="44" y="872" width="${W - 88}" height="230" rx="22" fill="${T.pn}" stroke="${T.ln}"/><text x="70" y="914" fill="${T.tx3}" font-size="22" ${FT}>Troféus (${tro.length}/${TROFEUS.length})</text>`;
  tro.slice(0, 9).forEach((t, i) => { const x = 70 + (i % 3) * 320, y = 962 + Math.floor(i / 3) * 50; s += `<text x="${x}" y="${y}" fill="${T.tx}" font-size="23" ${FT}>✓ ${escX(t[2].slice(0, 22))}</text>`; }); if (tro.length > 9) s += `<text x="${W - 70}" y="914" fill="${T.tx3}" font-size="22" text-anchor="end" ${FT}>+${tro.length - 9}</text>`;
  if (!tro.length) s += `<text x="70" y="970" fill="${T.tx3}" font-size="22" ${FT}>Nenhum ainda — veja .trofeus</text>`;
  s += rodape(W, H);
  return png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`);
}

/* =============== 13. CAMPEONATO ENTRE GRUPOS =============== */
export function registrarPib(gid, nome, id, v) { if (!gid || !(v > 0)) return; const c = st().camp; if (c.mes !== mesSP()) return; const g = c.g[gid] || (c.g[gid] = { nome: '', pib: 0, ativos: {} }); if (nome) g.nome = String(nome).slice(0, 50); g.pib += v; g.ativos[id] = 1; DIRTY = true; }
export const rankingCamp = () => Object.entries(st().camp.g).map(([gid, g]) => ({ gid, nome: g.nome || gid.split('@')[0], pib: g.pib, ativos: Object.keys(g.ativos).length })).sort((a, b) => b.pib - a.pib);
let DIRTY = false;
function fecharCampeonato(econ) {
  const r = rankingCamp().filter(x => x.ativos >= 3); const c = st().camp; let res = null;
  if (r[0]) { const g = c.g[r[0].gid]; const pr = Math.round(cfg().premioCampeonato * inf()); let pago = 0; for (const id of Object.keys(g.ativos)) { const u = econ.users?.[id]; if (!u) continue; const v = Math.min(pr, Math.max(0, Math.floor(econ.treasury || 0))); econ.treasury -= v; u.wallet = (Number(u.wallet) || 0) + v; pago += v; } try { TES.registrar('campeonato', -pago, r[0].nome); } catch { } res = { ...r[0], premio: pr, pago, mes: c.mes }; }
  st().campHist = [...(st().campHist || []), res && { mes: res.mes, nome: res.nome, pib: res.pib }].filter(Boolean).slice(-12);
  st().camp = { mes: mesSP(), g: {} }; gravar(); return res;
}

/* =============== 15. ALERTAS PARA O DONO =============== */
const FOTOS = []; // fotos do patrimônio de cada um (a cada 10 min, guarda 1h)
export const alertas = () => st().alertas.slice(-50).reverse();
function alertar(chave, txt) { const ag = Date.now(); const a = st().alertas; if (a.some(x => x.k === chave && ag - x.t < 6 * 36e5)) return null; a.push({ k: chave, t: ag, txt }); st().alertas = a.slice(-100); gravar(); return txt; }
function conferirAlertas(econ) {
  const c = cfg(); if (!c.alertas) return [];
  const agora = Date.now(); const foto = {}; let total = 0; for (const [id, u] of Object.entries(econ.users || {})) { const p = ECO.patrimonio(u); foto[id] = p; total += Math.max(0, p); }
  FOTOS.push({ t: agora, foto }); while (FOTOS.length && agora - FOTOS[0].t > 65 * 60e3) FOTOS.shift();
  const out = []; const velha = FOTOS[0];
  if (velha && agora - velha.t > 50 * 60e3) for (const [id, p] of Object.entries(foto)) { const g = p - (velha.foto[id] || 0); if (g > Math.max(c.alertaGanho * inf(), total * 0.1)) { const t = alertar('ganho:' + id, `💸 Ganho muito rápido: +${ECO.abrev(g)} em 1 hora (conta ${dig(id)}). Pode ser bug ou abuso — confira no painel.`); if (t) out.push(t); } }
  for (const [id, u] of Object.entries(econ.users || {})) if (u?.empresa?.banco?.semLiquidez) { const t = alertar('banco:' + id, `🏦 O banco "${u.empresa.nome}" está sem dinheiro para pagar os juros dos clientes.`); if (t) out.push(t); }
  if ((econ.treasury || 0) < c.alertaTesouroMin * inf()) { const t = alertar('tesouro', `🏛️ O tesouro está baixo: ${ECO.abrev(econ.treasury || 0)}. Prêmios e fundo garantidor podem parar.`); if (t) out.push(t); }
  return out;
}

/* =============== TICK: imprevistos, leilões, falência, aluguéis, conta conjunta, troféus, campeonato, alertas =============== */
async function avisarPv(sock, id, txt) { try { if (sock?.user) await sock.sendMessage(id, { text: txt }); } catch { } }
async function tick() {
  const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy(); const sock = global.__nazunaSock; const agora = Date.now(); const c = cfg(); let mudou = false; const msgs = [];
  for (const [id, u] of Object.entries(econ.users || {})) {
    const e = u?.empresa;
    // leilão terminou
    if (e?.leilao && e.leilao.fim <= agora) { const r = fecharLeilao(econ, id); mudou = true; if (r.vendeu) { msgs.push([id, `🔨 Sua empresa *${r.e.nome}* foi arrematada por ${fmt(r.valor)}${r.paraDivida ? ` (${fmt(r.paraDivida)} foram para a sua dívida)` : ''}.`]); msgs.push([r.para, `🔨 Você arrematou a empresa *${r.e.nome}* por ${fmt(r.valor)}! Veja com .empresa`]); } else msgs.push([id, `🔨 O leilão da *${e.nome}* acabou sem lances. A empresa continua sua.`]); continue; }
    // falência: negativado há 3 dias com empresa → vai a leilão
    if (e && !e.leilao && u.divida?.negativado && agora - (u.divida.negativadoEm || agora) > 3 * 864e5) { leiloar(econ, id, { motivo: 'Falência: o dono está negativado há mais de 3 dias' }); mudou = true; msgs.push([id, `⚖️ *FALÊNCIA*: sua empresa *${e.nome}* foi a leilão por causa da dívida. O dinheiro do leilão paga a dívida primeiro. Pague antes com .pagardivida`]); }
    // imprevistos (1x por hora, ~0,4% de chance)
    if (e && c.sinistros && !e.leilao && Math.random() * 100 < c.chanceSinistroHora / 6 * (1 - 0.15 * EMP.apr(e, 'seguranca'))) { const r = sinistro(econ, id); mudou = true; msgs.push([id, `${r.s.nome} na *${r.e.nome}*!\n${r.s.txt}${r.perdeu ? `: −${fmt(r.perdeu)}` : ''}.${r.seg ? '\n🛡️ O seguro empresarial cobriu quase tudo.' : '\n💡 Contrate o seguro: .seguroempresa'}`]); }
    // aluguel pago pela empresa inquilina
    for (const im of u?.imoveis || []) if (im.inquilino && im.aluguelDia) { const dt = agora - (im.ultimoAluguel || agora); if (dt < 36e5) continue; const inq = econ.users?.[im.inquilino]?.empresa; const v = Math.floor(im.aluguelDia * dt / 864e5); if (!inq) { despejar(econ, id, im); mudou = true; continue; } EMP.atualizar(inq); if ((inq.caixa || 0) >= v) { inq.caixa -= v; im.acum = (im.acum || 0) + v; im.ultimoAluguel = agora; im.atraso = 0; } else { im.atraso = (im.atraso || 0) + dt; im.ultimoAluguel = agora; if (im.atraso > 2 * 864e5) { msgs.push([im.inquilino, `🏚️ A *${inq.nome}* foi despejada do imóvel por falta de pagamento.`]); despejar(econ, id, im); } } mudou = true; }
    // troféus
    const antes = !!u.trofeus; const novos = conferirTrofeus(econ, id, u); if (!antes) mudou = true; if (novos.length) { mudou = true; if (u.ultimoUso > agora - 864e5 && !(u.avisoTrofeu > agora - 864e5)) { u.avisoTrofeu = agora; msgs.push([id, `🏆 *TROFÉU!*\n${novos.map(n => `${n.em} ${n.nome}${n.v ? ` · +${fmt(n.v)}` : ''}`).join('\n')}\n\nVeja todos: .trofeus`]); } }
  }
  // conta conjunta rende (1x por hora, proporcional)
  for (const x of Object.values(st().conj)) { const dt = agora - (x.ultimoRend || agora); if (dt < 36e5) continue; const r = Math.floor(x.saldo * RENDE_CONJ / 100 * dt / 864e5); x.saldo += r; x.rendeu = (x.rendeu || 0) + r; x.ultimoRend = agora; DIRTY = true; }
  // campeonato: virou o mês
  if (st().camp.mes !== mesSP()) { const r = fecharCampeonato(econ); mudou = true; global.__astaCampeao = r; }
  // prefeitos: virou o mês → apura todos
  for (const [gid, p] of Object.entries(st().pref)) if (p.mes !== mesSP()) { const r = apurar(gid); if (sock?.user && r.prefeito) try { await sock.sendMessage(gid, { text: `🏛️ *NOVO PREFEITO!*\n\n@${dig(r.prefeito)} foi eleito com ${st().pref[gid].votosVenc} voto(s).\nEle pode cobrar até 5% de imposto nas compras da cidade: .prefeito imposto <0 a 5>`, mentions: [r.prefeito] }); } catch { } }
  const al = conferirAlertas(econ);
  if (mudou) DBm.saveEconomy(econ); if (DIRTY) { DIRTY = false; gravar(); }
  for (const [id, t] of msgs.slice(0, 15)) { await avisarPv(sock, id, t); await new Promise(r => setTimeout(r, 2500)); }
  if (al.length) { try { const cfgB = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8')); const dono = String(cfgB.numerodono || '').replace(/\D/g, ''); if (dono) await avisarPv(sock, dono + '@s.whatsapp.net', `🔔 *ALERTA DA ECONOMIA*\n\n${al.join('\n\n')}`); } catch { } }
}
let INI = false;
export function iniciar() {
  if (INI) return; INI = true;
  // PIB dos grupos: tudo o que alguém ganha enquanto usa o bot num grupo conta para o grupo
  try { ECO.EV.on('mov', (m) => { const g = global.__astaGrupoAtual; if (g?.id && m.delta > 0 && m.campo !== 'divida' && !m.proprio) registrarPib(g.id, g.nome, m.id, m.delta); }); } catch { }
  setInterval(() => { tick().catch(e => console.error('[CIDADE]', e.message)); }, 10 * 60e3);
  setTimeout(() => { tick().catch(() => { }); }, 90e3);
}
