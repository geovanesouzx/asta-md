/**
 * ★彡 ASTA MD 彡★ — AÇÕES DO SITE DOS JOGADORES
 * O link pessoal só deixa VER. Para MEXER (empresa, banco, bolsa...) o aparelho precisa ser liberado com um
 * código de 6 números que o bot manda no privado da pessoa. Vale 30 dias naquele aparelho.
 * Cada ação chama a mesma função do comando do WhatsApp: mesmos preços, limites, taxas e bloqueios.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as CID from './cidade.js';
import * as EXT from './extrasEmp.js';
import * as BE from './bolsaEmp.js';
import * as FIN from './financas.js';
import * as SOL from './solicitacoes.js';
import * as DOA from './doacoesEmp.js';
import * as BAPP from './bancoApp.js';
import * as PARC from './parcelado.js';
import * as IMP from './impostos.js';
import * as TRAB from './empregos.js';
import * as ORD from './ordens.js';
import * as SOC from './economiaSocial.js';
import * as NOM from './nomesMemoria.js';
import * as ROB from './robos.js';
import * as CX from './caixinhas.js';
import * as LIM from './limites.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F_SES = path.resolve(__dirname, '..', '..', '..', 'database', 'sessoes-site.json');
const F_CONF = path.resolve(__dirname, '..', '..', 'config.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const DB = () => import('../../utils/database.js');
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const fmt = (n) => ECO.fmt(n);
const erro = (m, code = 400) => Object.assign(new Error(m), { code });
const limpa = (t) => String(t || '').replace(/[*_~`]/g, '').replace(/ ?\(?\.(?:[a-z]{3,})[^).\n]*\)?/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/[ \t]{2,}/g, ' ').trim();

/* ======================= LIBERAR O APARELHO ======================= */
const COD = global.__astaSiteCod || (global.__astaSiteCod = new Map()); // id → { h, ate, tent, envios: [] }
let SES = null; const sessoes = () => SES || (SES = lerJ(F_SES, {}));
const DIAS = 30;
function gravaSes() { const s = sessoes(), ag = Date.now(); for (const [k, v] of Object.entries(s)) if (!(v.ate > ag)) delete s[k]; try { fs.mkdirSync(path.dirname(F_SES), { recursive: true }); fs.writeFileSync(F_SES, JSON.stringify(s)); } catch { } }
export function idDaSessao(chave, id) { if (!/^[\w-]{30,80}$/.test(String(chave || ''))) return false; const s = sessoes()[hash(chave)]; return !!(s && s.id === id && s.ate > Date.now()); }
export async function enviarCodigo(id, aparelho = '') {
  const ag = Date.now(), a = COD.get(id) || { envios: [] }; a.envios = a.envios.filter(t => ag - t < 36e5);
  if (a.envios.length && ag - a.envios.at(-1) < 45e3) throw erro(`Espere ${Math.ceil((45e3 - (ag - a.envios.at(-1))) / 1e3)} segundos para pedir outro código.`, 429);
  if (a.envios.length >= 6) throw erro('Você pediu códigos demais. Tente de novo em 1 hora.', 429);
  const so = global.__nazunaSock; if (!so?.user) throw erro('O bot está sem conexão com o WhatsApp agora. Tente em um minuto.', 503);
  const c = String(crypto.randomInt(100000, 1000000)); a.envios.push(ag); Object.assign(a, { h: hash(id + c), ate: ag + 10 * 6e4, tent: 0 }); COD.set(id, a);
  const ap = String(aparelho).replace(/[^\p{L}\p{N} .,/()-]/gu, '').slice(0, 40);
  const txtC = `🔐 *Código para mexer na sua conta pelo site*\n\n*${c}*\n\nToque em *Copiar código* e cole no site.\nVale por 10 minutos${ap ? `\nAparelho: ${ap}` : ''}\n\n⚠️ Não passe este código para ninguém. Quem tiver ele consegue usar o seu dinheiro.\nSe não foi você que pediu, ignore esta mensagem.`;
  /* v10.95.1: botão que copia o código; se o botão não for, manda só o texto */
  try { let foi = false; try { const BM = await import('./buttonMenu.js'); await BM.sendButtons(so, id, { text: txtC, buttons: [BM.copyButton('Copiar código', c)], forcarBotoes: true, __claro: true }); foi = true; } catch { }
    if (!foi) await so.sendMessage(id, { text: txtC.replace('\nToque em *Copiar código* e cole no site.', '') }); }
  catch { a.h = null; throw erro('Não consegui mandar o código no seu privado. Mande qualquer mensagem para o bot no WhatsApp e tente de novo.', 503); }
  return { ok: true };
}
export function conferirCodigo(id, codigo, aparelho = '') {
  const a = COD.get(id); if (!a?.h || a.ate < Date.now()) throw erro('Esse código venceu. Peça outro.');
  if (a.tent >= 5) { a.h = null; throw erro('Muitas tentativas erradas. Peça outro código.', 429); } a.tent++;
  const h = Buffer.from(hash(id + String(codigo || '').replace(/\D/g, ''))); if (!crypto.timingSafeEqual(h, Buffer.from(a.h))) throw erro(`Código errado. Você ainda pode tentar ${5 - a.tent} ${5 - a.tent === 1 ? 'vez' : 'vezes'}.`);
  a.h = null; const chave = crypto.randomBytes(32).toString('base64url'), s = sessoes(); const minhas = Object.entries(s).filter(([, v]) => v.id === id).sort((x, y) => x[1].t - y[1].t); while (minhas.length >= 5) delete s[minhas.shift()[0]];
  s[hash(chave)] = { id, t: Date.now(), ate: Date.now() + DIAS * 864e5, ap: String(aparelho).slice(0, 40) }; gravaSes(); return { chave };
}
export function sair(id, chave = null) { const s = sessoes(); let n = 0; for (const [k, v] of Object.entries(s)) if (v.id === id && (!chave || k === hash(chave))) { delete s[k]; n++; } gravaSes(); return n; }

/* ======================= AJUDAS ======================= */
const SEG = crypto.randomBytes(16); // o site nunca vê o número das pessoas: só uma referência que vale até o bot reiniciar
const ref = (id) => crypto.createHmac('sha256', SEG).update(String(id)).digest('base64url').slice(0, 14);
const acha = (l, r, m = 'Essa pessoa não está mais na lista. Atualize a página.') => { const x = l.find(z => ref(z) === String(r || '')); if (!x) throw erro(m); return x; };
const nomeP = (econ, id) => { try { return NOM.nomeDe(id) || econ.users?.[id]?.nome || 'Jogador'; } catch { return 'Jogador'; } };
const tem = (o, k, m) => { if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(o, k)) throw erro(m); return k; };
const val = (v, saldo = 0) => { const n = ECO.lerValor(String(v ?? '').slice(0, 40), saldo); if (!Number.isFinite(n) || !(n > 0)) throw erro('Digite um valor maior que zero.'); return Math.floor(n); };
const int = (v, a, b, m) => { const n = Number(v); if (!Number.isInteger(n) || n < a || n > b) throw erro(m || `Escolha um número de ${a} a ${b}.`); return n; };
const num = (v, a, b, m) => { const n = Number(String(v ?? '').replace(',', '.')); if (!Number.isFinite(n) || n < a || n > b || String(v ?? '').trim() === '') throw erro(m || `Use um número de ${a} a ${b}.`); return n; };
const nomeEmp = (t) => { const n = String(t || '').replace(/[\p{C}*_~`<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (n.length < 3) throw erro('O nome precisa de pelo menos 3 letras.'); return n; };
const pv = (id, text) => { try { const so = global.__nazunaSock; if (so?.user && id && id !== 'ASTABANK') Promise.resolve(so.sendMessage(id, { text })).catch(() => { }); } catch { } };
/** usa a empresa nº n (a mesma escolha do ".empresa 2 ...") e depois volta para a que a pessoa estava usando */
function naEmpresa(u, n, fn) {
  const l = EMP.todasDe(u); n = Number(n) || 1; const e = l[n - 1]; if (!Number.isInteger(n) || !e) throw erro('Essa empresa não é mais sua. Atualize a página.');
  const antes = (u.empresasExtra || []).find(x => x.emUso); for (const x of l) delete x.emUso; if (n > 1) e.emUso = true;
  try { return fn(EMP.comoUso(u), e); } finally { for (const x of EMP.todasDe(u)) delete x.emUso; if (antes && (u.empresasExtra || []).includes(antes)) antes.emUso = true; }
}
const semRebaixar = (x, p, ordem) => { if (x?.plano && x.ate > Date.now() && ordem.indexOf(p) < ordem.indexOf(x.plano)) throw erro('Você já tem um plano melhor ativo. Espere ele acabar para trocar por um menor.'); };
const fx = (k, c) => { const [min, max] = TRAB.faixa(k, c); return { min, max }; };
const soFrente = (n, oque) => { if ((Number(n) || 1) !== 1) throw erro(`${oque} só funciona com a empresa principal. Deixe esta como principal primeiro.`); };
let GRP = { t: 0, l: [] };
async function cidades() { if (Date.now() - GRP.t < 10 * 6e4) return GRP.l; try { const g = Object.values(await global.__nazunaSock.groupFetchAllParticipating()).filter(x => { try { return IMP.grupoTemRpg(x.id); } catch { return false; } }); GRP = { t: Date.now(), l: g.map(x => ({ id: x.id, nome: x.subject || 'grupo', m: (x.participants || []).length || x.size || 0 })).sort((a, b) => b.m - a.m) }; } catch { } return GRP.l; }

/* ======================= O QUE A PESSOA PODE ADMINISTRAR ======================= */
function fichaEmp(econ, id, u, e, n, cid) {
  const ag = Date.now(), T = EMP.TIPOS[e.tipo], banco = EMP.ehBanco(e); banco ? EMP.atualizarBanco(e) : EMP.atualizar(e);
  const lh = EMP.lucroHora(e), teto = Math.floor(lh * EMP.horasAcumula(e)), justo = Math.round(EMP.valorJustoCota(e)), custoEv = Math.round(lh * 3), max = e.nivel >= EMP.NIVEL_MAX;
  return naEmpresa(u, n, (me) => ({
    n, nome: e.nome, tipo: e.tipo, tipoNome: T.nome, nivel: e.nivel, nivelMax: EMP.NIVEL_MAX, porte: EMP.porte(e.nivel)?.nome, valor: EMP.valorEmpresa(e), venderPor: Math.floor((e.investido || 0) * .5), lucroHora: lh, caixa: Math.floor(e.caixa || 0), aporte: Math.floor(Math.min(Number(e.aporte) || 0, Number(e.caixa) || 0)), lucro: Math.max(0, Math.floor((e.caixa || 0) - Math.min(Number(e.aporte) || 0, Number(e.caixa) || 0))), teto, horas: EMP.horasAcumula(e), coletado: Math.floor(e.coletado || 0), investido: Math.floor(e.investido || 0), aliquota: EMP.aliquota(e), devido: Math.floor(e.impostoDevido || 0),
    parado: e.paradoAte > ag ? e.paradoAte : 0, crise: e.criseAte > ag ? e.criseAte : 0, greve: e.greve ? { desde: e.greve.desde, bonus: Math.round(EMP.lucroHora({ ...e, boosts: {} }) * 4) } : null, venda: e.venda ? { preco: e.venda.preco, cod: e.venda.cod } : null, leilao: e.leilao ? { fim: e.leilao.fim, maior: e.leilao.lances?.at(-1)?.v || 0, minimo: e.leilao.minimo } : null,
    melhorar: max ? null : [1, 5, 10].map(q => { const o = EMP.orcarNiveis(e, q); return { q: o.qtd, total: q === 1 ? EMP.custoMelhoria(e) : o.total, ate: o.ate, lucro: EMP.lucroHora({ ...e, nivel: o.ate }) }; }).filter((x, i, l) => !i || x.q > l[i - 1].q),
    aprimorar: EMP.aprimoramentosDe(e).map(([k, a]) => ({ k, nome: a.nome, desc: a.desc.replace(/ \(precisa.*\)/, ''), n: EMP.apr(e, k), max: a.max, custo: EMP.apr(e, k) >= a.max ? 0 : EMP.custoAprimorar(e, k), trava: a.nivelMin && e.nivel < a.nivelMin ? a.nivelMin : 0 })),
    impulsos: Object.entries(EMP.ACOES_DONO).map(([k, a]) => { const b = e.boosts?.[k]; return { k, nome: a.nome, desc: a.desc, custo: EMP.custoAcaoDono(e, k), ate: b?.ate > ag ? b.ate : 0, volta: Math.max(0, (b?.t || 0) + a.esperaH * 36e5 > ag ? (b?.t || 0) + a.esperaH * 36e5 : 0) }; }),
    evento: { nome: EMP.EVENTOS[e.tipo] || 'Evento especial', custo: custoEv },
    equipe: (e.funcionarios || []).map(f => ({ r: ref(f), nome: nomeP(econ, f), cargo: EMP.cargoDe(e, f).nome, k: EMP.cargoDe(e, f).k, salario: Number(e.salarios?.[f] ?? e.salario) || 0 })), maxFunc: EMP.maxFuncionarios(e), vagas: e.vagas || 0, salario: e.salario || 0, multa: EMP.multaSaida(e), bonusEquipe: EMP.bonusEquipe(e),
    candidatos: (e.candidatos || []).filter(c => econ.users[c]).map(c => ({ r: ref(c), nome: nomeP(econ, c), score: ECO.scoreDe(econ.users[c]), nivel: TRAB.nivelProf(econ.users[c]), outra: !!econ.users[c].empregadoEm })),
    loja: EMP.temProdutos(e) ? { estoque: e.estoque ?? 50, cap: CID.capEstoque(e), unit: CID.custoUnit(e), vendas: e.vendas || 0, faturou: Math.floor(e.faturado || 0), nota: limpa(CID.estrelas(e)), produtos: EMP.produtos(e).map(p => { const b = Math.round((T.produtos.find(x => x.k === p.k)?.preco || 0) * ECO.indice()); return { k: p.k, nome: p.nome, preco: p.preco, min: Math.ceil(b * .5), max: b * 3 }; }) } : null,
    seguro: { ate: CID.temSeguroEmp(e) ? e.seguroEmp.ate : 0, preco: CID.precoSeguroEmp(e) },
    bolsa: e.acoes ? { ticker: e.acoes.ticker || '', preco: EMP.precoCota(e), justo, aVenda: e.acoes.aVenda || 0, fora: EMP.cotasNoMercado(e), max: EMP.MAX_PUBLICO, socios: Object.entries(e.acoes.donos || {}).map(([s, q]) => ({ nome: s === 'ASTABANK' ? 'ASTABANK' : nomeP(econ, s), q })).sort((a, b) => b.q - a.q).slice(0, 12), hist: BE.afinar(e.acoes.hist || [], 80) } : null,
    ipo: { motivo: limpa(EMP.podeAbrirCapital(me) || ''), justo, min: Math.ceil(justo * .5), max: Math.floor(justo * 1.5) },
    banco: banco ? { juros: e.banco.juros, jurosMax: EMP.JUROS_MAX, depositos: Math.floor(EMP.totalDepositos(e)), cap: EMP.capacidadeBanco(e), clientes: Object.keys(e.banco.depositos || {}).length, semCaixa: !!e.banco.semLiquidez, empresta: EMP.podeEmprestar(e), credito: EMP.creditoBanco(e) } : null,
    franquias: { sede: e.sede ? cid.find(c => c.id === e.sede)?.nome || 'outro grupo' : null, l: (e.franquias || []).map((f, i) => ({ i: i + 1, nome: f.nome || 'grupo', bonus: CID.bonusFranquia(f) })), max: CID.maxFranquias(e), custo: CID.custoFranquia(e), livres: cid.filter(c => !CID.naCidade(e, c.id)).slice(0, 40).map(c => ({ r: ref(c.id), nome: c.nome, bonus: CID.bonusFranquia({ membros: c.m }) })) },
    parceria: n === 1 ? { com: e.parceria?.nome || null, pedido: e.pedidoParceria?.nome || null } : null
  }));
}
export async function gerir(id) {
  const D = await DB(), econ = D.loadEconomy(), u = D.getEcoUser(econ, id), ag = Date.now(), cid = await cidades(); await ROB.carregarModulos?.();
  const l = EMP.todasDe(u).map((e, i) => fichaEmp(econ, id, u, e, i + 1, cid)); const cs = BAPP.contas(econ, id), B = IMP.pendente(u), est = PARC.estado(u);
  const cd = u.cooldowns || {}, job = TRAB.EMPREGOS[u.job] ? u.job : null; const car = job ? TRAB.carreira(u) : null;
  const contaR = (k) => k.startsWith('b:') ? 'b:' + ref(k.slice(2)) : k, fat = (() => { try { return { usado: SOC.usadoCartao(u), limite: SOC.limiteCartao(u), livre: SOC.disponivelCartao(u), aberta: SOC.faturaAberta(u) }; } catch { return null; } })();
  return {
    t: ag, max: EMP.MAX_EMPRESAS, carteira: Math.floor(u.wallet || 0), banco: Math.floor(u.bank || 0), score: ECO.scoreDe(u), empresas: l,
    tipos: Object.entries(EMP.TIPOS).map(([k, t]) => ({ k, nome: t.nome, custo: EMP.custo(k), lucro: Math.round(t.lucroHora * ECO.indice()), banco: !!t.banco, loja: !!t.produtos?.length })).sort((a, b) => a.custo - b.custo),
    pedido: { ligado: SOL.cfg().ligado, l: SOL.doUsuario(id).slice(0, 5).map(s => ({ cod: s.cod, nome: s.nome, tipo: EMP.TIPOS[s.tipo]?.nome || s.tipo, status: s.status, t: s.t, motivo: s.motivoRecusa || '' })) },
    doacoes: DOA.abertas().map(x => ({ cod: x.cod, nome: x.nome, tipo: EMP.TIPOS[x.tipo]?.nome || x.tipo, nivel: x.nivel, caixa: x.caixa || 0, restam: x.restam, ja: (x.ganhadores || []).some(g => g.id === id), so: !!x.soSemEmpresa })),
    aVenda: EMP.aVenda(econ).slice(0, 40).map(x => ({ cod: x.cod, nome: x.e.nome, tipo: EMP.TIPOS[x.e.tipo]?.nome, nivel: x.e.nivel, preco: x.preco, vale: EMP.valorEmpresa(x.e), lucro: EMP.lucroHora(x.e), minha: x.donoId === id, dono: nomeP(econ, x.donoId) })),
    leiloes: CID.leiloes(econ).map(x => ({ r: ref(x.donoId), nome: x.e.nome, tipo: EMP.TIPOS[x.e.tipo]?.nome, nivel: x.e.nivel, lucro: EMP.lucroHora(x.e), fim: x.l.fim, minimo: x.maior ? Math.ceil(x.maior.v * 1.05) : x.l.minimo, maior: x.maior?.v || 0, meu: x.donoId === id })),
    vagas: EMP.vagasAbertas(econ).filter(x => x.donoId !== id).slice(0, 40).map(x => ({ r: ref(x.donoId), nome: x.e.nome, tipo: EMP.TIPOS[x.e.tipo]?.nome, livres: x.livres, salario: x.salario, ja: (x.e.candidatos || []).includes(id) })),
    contas: cs.map(c => ({ k: contaR(c.k), nome: c.nome, valor: Math.floor(c.valor), juros: c.juros ?? null, sem: !!c.semLiquidez })), bancos: EMP.bancos(econ).filter(b => b.donoId !== id && !cs.some(c => c.k === 'b:' + b.donoId)).map(b => ({ k: 'b:' + ref(b.donoId), nome: b.e.nome, juros: b.juros })),
    pix: { taxa: BAPP.cfg().taxaPixPct, taxaBanco: BAPP.cfg().taxaPixBancoPct, chaves: BAPP.chavesDe(id).map(c => ({ v: BAPP.mostrarChave(c), chave: c.chave, tipo: c.tipo })), max: BAPP.cfg().maxChaves, cobrancas: BAPP.cobrancasPara(id).map(c => ({ id: c.id, valor: c.valor, de: nomeP(econ, c.de), motivo: c.motivo || '' })), ultimos: (u.pixEnviados || []).slice(0, 6).map(p => ({ r: ref(p.para), nome: nomeP(econ, p.para) })).filter((x, i, a) => a.findIndex(y => y.r === x.r) === i) },
    emprestimo: { ligado: !!PARC.cfg().ligado, limite: ECO.limiteEmprestimo(u), juros: PARC.opcoes(u, 1e4).map(o => ({ n: o.n, pct: o.pct })), intervaloH: PARC.cfg().intervaloH, plano: est ? { parcelas: est.parcelas.map((p, i) => ({ i: i + 1, valor: p.valor + (p.extra || 0), falta: p.falta, vence: p.vence, st: p.st || p.status || (p.falta <= 0 ? 'paga' : p.vence < ag ? 'atrasada' : 'aberta') })), quitar: (() => { try { const q = PARC.valorQuitacao(u); return typeof q === 'number' ? { pagar: q, desconto: 0 } : { pagar: q.pagar ?? q.total, desconto: q.desconto || 0 }; } catch { return null; } })() } : null, divida: Math.floor(u.divida?.valor || 0), negativado: !!u.divida?.negativado },
    caixinhas: (() => { try { return CX.lista(u); } catch { return []; } })(),
    contatos: contatos(econ).l.filter(c => contatos(econ).m.get(c.r) !== id),
    cartoes: (() => { try { const cat = BAPP.categoriaDe(u); return { cat, nomeCat: BAPP.CATEGORIAS_CARTAO[cat].nome, l: BAPP.cartoesDe(u).map(c => ({ id: c.id, tipo: c.tipo, apelido: c.apelido, fim: String(c.num).slice(-4), val: c.val, bloq: !!c.bloqueado })), cats: BAPP.ORDEM_CARTAO.map(k => ({ k, nome: BAPP.CATEGORIAS_CARTAO[k].nome, score: BAPP.CATEGORIAS_CARTAO[k].score, anuidade: BAPP.anuidade(k), mult: BAPP.CATEGORIAS_CARTAO[k].mult, cor: BAPP.CATEGORIAS_CARTAO[k].cor })) }; } catch { return null; } })(),
    limites: { cartao: { extra: LIM.extra(u, 'cartao'), prox: LIM.proximo(u, 'cartao') }, emprestimo: { extra: LIM.extra(u, 'emprestimo'), prox: LIM.proximo(u, 'emprestimo') } },
    cobrancasFeitas: (() => { try { return BAPP.cobrancasDe(id).slice(0, 10).map(c => ({ id: c.id, valor: c.valor, para: nomeP(econ, c.para), motivo: c.motivo || '', status: c.status, t: c.t })); } catch { return []; } })(),
    imposto: B ? { valor: IMP.restante(u), vence: B.vence } : null, cartao: fat && { usado: fat.usado, limite: fat.limite, livre: fat.livre, fatura: fat.aberta ? { mes: fat.aberta.mes, valor: fat.aberta.valor - fat.aberta.pago, vence: fat.aberta.vence } : null },
    investir: { taxa: ECO.cfg().taxaInvestPct, cdb: Object.entries(FIN.cfg().cdb).map(([d, t]) => ({ d: Number(d), t })), cdbMin: Math.round(FIN.cfg().cdbMinimo * ECO.indice()), cdbMulta: FIN.cfg().cdbMultaPct, ordens: ORD.abertas(u).map(o => ({ id: o.id, tipo: o.tipo, k: o.k, nome: ECO.ATIVOS[o.k]?.nome || o.k, gatilho: o.gatilho ?? o.preco, valor: o.valor || 0 })), ordensCota: BE.ordensDe(econ, id).map((o, i) => ({ i: i + 1, tipo: o.tipo, tk: o.tk, qtd: o.qtd, limite: o.limite })) },
    imoveis: { l: (u.imoveis || []).map(i => ({ id: i.id, tipo: i.tipo, nome: i.tipo === 'terreno' ? 'Terreno vazio' : CID.CONSTRUCOES[i.tipo]?.nome || i.tipo, obra: i.prontoEm > ag ? i.prontoEm : 0, rende: i.tipo === 'terreno' ? 0 : i.inquilino ? i.aluguelDia : Math.round((CID.CONSTRUCOES[i.tipo]?.rendaDia || 0) * ECO.indice()), alugado: i.inquilino ? econ.users[i.inquilino]?.empresa?.nome || 'uma empresa' : null, vende: Math.floor((i.investido || 0) * .6) })), max: 6, terreno: CID.precoTerreno(), obras: Object.entries(CID.CONSTRUCOES).map(([k, c]) => ({ k, nome: c.nome, custo: Math.round(c.custo * ECO.indice()), rende: Math.round(c.rendaDia * ECO.indice()) })) },
    robo: { ligado: ROB.cfg().ligado, planos: ROB.planosLista('robo').map(p => ({ ...p, desc: limpa(p.desc), dias: 7 })), meu: ROB.infoRobo(u), tem: Math.max(0, Math.floor(Number(u.wallet) || 0)) + Math.max(0, Math.floor(Number(u.bank) || 0)) },
    gestor: { planos: ROB.planosLista('gestor').map(p => ({ ...p, desc: limpa(p.desc), dias: 7 })), meu: ROB.infoGestor(u) },
    trabalho: { job, nome: job ? TRAB.EMPREGOS[job].nome : null, cargo: car ? TRAB.CARGOS[car.cargo]?.[0] : null, faixa: job && TRAB.EMPREGOS[job].esp !== 'trader' ? fx(job, car.cargo) : null, vezes: car?.vezes || 0, nivel: TRAB.nivelProf(u), pronto: cd.work > ag ? cd.work : 0, bico: cd.bico > ag ? cd.bico : 0, empregos: Object.entries(TRAB.EMPREGOS).filter(([, j]) => !j.oculto).map(([k, j]) => ({ k, nome: j.nome, faixa: j.esp === 'trader' ? null : fx(k), falta: limpa((TRAB.podeTrabalhar(u, k) || '').replace(/ \(.*/, '')) })), cursos: Object.entries(TRAB.CURSOS).map(([k, c]) => ({ k, nome: c.nome, preco: TRAB.precoCurso(k), aulas: c.aulas, tem: !!u.diplomas?.[k] })), estudando: u.estudando ? { k: u.estudando.curso, nome: TRAB.CURSOS[u.estudando.curso]?.nome, feitas: u.estudando.feitas, total: u.estudando.total, prox: u.estudando.prox > ag ? u.estudando.prox : 0 } : null }
  };
}

/* ======================= AÇÕES ======================= */
// cada uma: [comando do WhatsApp (para os bloqueios e o extrato), função]. c = { econ, u, id, b (o que veio do site), P (proxy da empresa), e }
const E = (cmd, fn) => [cmd, (c) => naEmpresa(c.u, c.b.n, (me, e) => { me.__id = c.id; try { return fn({ ...c, me, e }); } finally { delete me.__id; } })];
const bancoDe = (econ, k) => { if (!String(k).startsWith('b:')) return tem({ carteira: 1, banco: 1 }, k, 'Conta inválida.'); return 'b:' + acha(Object.keys(econ.users).filter(x => EMP.ehBanco(econ.users[x]?.empresa)), String(k).slice(2), 'Esse banco não existe mais.'); };
const cotaDe = (econ, tk) => { const x = BE.lista(econ).find(z => z.ticker === String(tk || '')); const y = x && BE.naBolsa(econ).find(z => z.e.acoes?.ticker === x.ticker); if (!y) throw erro('Essa empresa saiu da bolsa.'); return y; };
const ACOES = {
  /* ---- ter empresa ---- */
  abrir: ['empresa', ({ u, b }) => { const t = tem(EMP.TIPOS, b.tipo, 'Escolha o tipo da empresa.'); const e = EMP.abrir(u, t, nomeEmp(b.nome)); return `${e.nome} aberta! Já está lucrando ${fmt(EMP.lucroHora(e))} por hora.`; }],
  pedir: ['solicitarempresa', ({ econ, u, id, b }) => { const t = tem(EMP.TIPOS, b.tipo, 'Escolha o tipo da empresa.'); const s = SOL.solicitar(econ, id, t, nomeEmp(b.nome), { grupo: 'site', motivo: String(b.motivo || '').replace(/[\p{C}*_~`]/gu, ' ').slice(0, 200) }); avisarDono(econ, s); return 'Pedido enviado! O dono do bot vai responder no seu privado.'; }],
  cancelarPedido: ['solicitarempresa', ({ id }) => { const s = SOL.cancelar(id); return `Pedido da ${s.nome} cancelado.`; }],
  pegarDoacao: ['obterempresa', ({ econ, id, b }) => { const r = DOA.obter(econ, b.cod, id); return `Parabéns! A ${r.e.nome} agora é sua.`; }],
  comprarEmpresa: ['comprarempresa', ({ econ, id, b }) => { const x = EMP.aVenda(econ).find(v => v.cod === b.cod); if (x && Number(b.preco) !== x.preco) throw erro(`O preço mudou para ${fmt(x.preco)}. Confira e compre de novo.`); EMP.comprarAVenda(econ, b.cod, id); pv(x?.donoId, `🏷️ Sua *${x.e.nome}* foi vendida por *${fmt(x.preco)}*.`); return `A ${x.e.nome} agora é sua!`; }],
  lance: ['lanceempresa', ({ econ, u, id, b }) => { const d = acha(Object.keys(econ.users).filter(k => econ.users[k]?.empresa?.leilao), b.r, 'Esse leilão já acabou.'); const r = CID.darLance(econ, d, id, val(b.valor, u.wallet)); return `Lance de ${fmt(r.valor)} registrado. Se alguém cobrir, o dinheiro volta.`; }],
  candidatar: ['candidatar', ({ econ, id, b }) => { const d = acha(Object.keys(econ.users).filter(k => k !== id && econ.users[k]?.empresa?.vagas > 0), b.r, 'Essa vaga já fechou.'); const e = econ.users[d].empresa; if (econ.users[id].empregadoEm) throw erro('Você já trabalha em outra empresa. Para mudar, use o WhatsApp.'); EMP.candidatar(e, id); pv(d, `📝 *${nomeP(econ, id)}* quer trabalhar na sua *${e.nome}*.\n\nVeja no site ou mande .empresa candidatos`); return `Candidatura enviada para a ${e.nome}.`; }],
  /* ---- dinheiro da empresa ---- */
  coletar: E('empresa', ({ econ, me, e }) => { const r = EMP.coletar(me, econ); return `Você recebeu ${fmt(r.liquido)} da ${e.nome}${r.imposto ? `, já com ${fmt(r.imposto)} de imposto pago` : ''}.`; }),
  coletarTodas: ['empresa', ({ econ, u }) => { const r = EMP.coletarTodas(u, econ); if (!r.length) throw erro('Os caixas estão vazios.'); return `Você recebeu ${fmt(r.reduce((a, x) => a + (x.liquido || 0), 0))} de ${r.length} ${r.length === 1 ? 'empresa' : 'empresas'}.`; }],
  caixaPor: E('empresa', ({ me, u, b }) => { const r = EXT.porNoCaixa(me, val(b.valor, u.wallet)); return `${fmt(r.v)} colocados no caixa.`; }),
  caixaTirar: E('empresa', ({ me, e, b }) => { const r = EXT.tirarDoCaixa(me, val(b.valor, Math.floor(Math.min(Number(e.aporte) || 0, Number(e.caixa) || 0)))); return `Você recebeu ${fmt(r.liquido)} do dinheiro que tinha posto no caixa.`; }),
  /* ---- crescer ---- */
  melhorar: E('empresa', ({ me, b }) => { const q = int(b.q, 1, 10); const r = q === 1 ? EMP.melhorar(me) : EMP.melhorarVarios(me, q); return `${r.e.nome} subiu para o nível ${r.e.nivel}.`; }),
  aprimorar: E('aprimorar', ({ me, b }) => { const r = EMP.aprimorar(me, tem(EMP.APRIMORAMENTOS, b.k, 'Melhoria inválida.')); return `${r.a.nome} agora é nível ${r.nivel}.`; }),
  impulsionar: E('empresa', ({ me, b }) => { const r = EMP.usarAcaoDono(me, tem(EMP.ACOES_DONO, b.k, 'Ação inválida.')); return `${r.A.nome} ativada.`; }),
  evento: E('empresa', ({ me }) => { const r = EMP.fazerEvento(me), s = r.ganho - r.custo; return `${{ flop: 'Quase ninguém apareceu.', bom: 'Foi bom!', otimo: 'Foi ótimo!', lotado: 'Lotou!' }[r.res] || 'Evento feito.'} Entraram ${fmt(r.ganho)} no caixa (${s >= 0 ? 'lucro' : 'prejuízo'} de ${fmt(Math.abs(s))}).`; }),
  greve: E('empresa', ({ me, b }) => { EXT.negociarGreve(me, tem({ aumento: 1, bonus: 1 }, b.op, 'Escolha aumento ou bônus.')); return 'A equipe voltou a trabalhar.'; }),
  seguro: E('seguroempresa', ({ me }) => { const r = CID.contratarSeguroEmp(me); return `Seguro contratado por ${fmt(r.preco)}.`; }),
  /* ---- equipe ---- */
  vagas: E('empresa', ({ e, b }) => { const n = int(b.q, 0, 200, 'Quantidade de vagas inválida.'); EMP.abrirVagas(e, n, String(b.salario ?? '').trim() === '' ? null : Number(b.salario) === 0 ? 0 : val(b.salario)); return n ? `${n} ${n === 1 ? 'vaga aberta' : 'vagas abertas'}. Quem se candidatar aparece aqui.` : 'Vagas fechadas.'; }),
  salario: E('ajustarsalario', ({ e, b }) => { const v = Number(b.valor) === 0 ? 0 : val(b.valor); e.salario = v; if (e.salarios) delete e.salarios; return v ? `Salário de todos: ${fmt(v)} por pagamento.` : 'Sem salário fixo: a equipe recebe uma parte de cada coleta.'; }),
  pagarEquipe: E('pagarfuncionarios', ({ econ, me, e }) => { const r = EMP.pagarFuncionarios(me, econ); for (const p of r?.pagos || []) pv(Array.isArray(p) ? p[0] : p.id, `💵 A *${e.nome}* pagou o seu salário.`); return 'Salários pagos.'; }),
  contratar: E('empresa', ({ econ, me, e, b, id }) => { const f = acha(e.candidatos || [], b.r); if (f === id) throw erro('Você é o dono.'); EMP.contratar(me, f, econ.users[f], econ); delete e.__transf; e.candidatos = (e.candidatos || []).filter(x => x !== f); if (e.vagas > 0) e.vagas--; pv(f, `🎉 Você foi *contratado(a)* pela *${e.nome}*!${e.salario > 0 ? `\n💵 Salário: ${fmt(e.salario)}` : ''}`); return `${nomeP(econ, f)} agora trabalha na ${e.nome}.`; }),
  recusar: E('empresa', ({ econ, e, b }) => { const f = acha(e.candidatos || [], b.r); e.candidatos = e.candidatos.filter(x => x !== f); pv(f, `📝 A *${e.nome}* não seguiu com a sua candidatura desta vez. Veja outras vagas: .vagasempresas`); return `Candidatura de ${nomeP(econ, f)} recusada.`; }),
  demitir: E('empresa', ({ econ, me, e, b }) => { const f = acha(e.funcionarios || [], b.r); EMP.demitir(me, f, econ.users[f]); pv(f, `👋 Você não trabalha mais na *${e.nome}*.`); return `${nomeP(econ, f)} saiu da empresa.`; }),
  cargo: E('empresa', ({ econ, e, b }) => { const f = acha(e.funcionarios || [], b.r); const r = EMP.mudarCargo(e, f, tem({ '+': 1, '-': 1 }, b.op, 'Escolha promover ou rebaixar.')); pv(f, `${b.op === '+' ? '🎉 Você foi *promovido(a)*' : '📉 Seu cargo mudou'} na *${e.nome}*: agora é *${r.para.nome}*.`); return `${nomeP(econ, f)} agora é ${r.para.nome}.`; }),
  multa: E('empresa', ({ e, b }) => { e.multa = val(b.valor); return `Multa de saída: ${fmt(e.multa)}.`; }),
  /* ---- loja ---- */
  repor: E('repor', ({ econ, me, b }) => { const r = CID.repor(econ, me, b.q ? int(b.q, 1, 1e6) : 0); return `${r.qtd} unidades repostas por ${fmt(r.total)}.`; }),
  preco: E('empresa', ({ e, b }) => { const p = EMP.mudarPreco(e, tem(Object.fromEntries(EMP.produtos(e).map(x => [x.k, 1])), b.k, 'Produto inválido.'), val(b.valor)); return `${p.nome} agora custa ${fmt(EMP.precoProduto(e, b.k))}.`; }),
  /* ---- bolsa ---- */
  ipo: E('empresa', ({ econ, me, e, b }) => { const q = int(b.q, 1, EMP.MAX_PUBLICO), p = val(b.preco); const a = EMP.abrirCapital(me, q, p); BE.garantirTickers(econ); BE.noticia(econ, `${e.nome} (${a.ticker || ''}) abre capital: ${q} cota(s) a ${ECO.abrev(p)}`, a.ticker); return `${e.nome} está na bolsa com o código ${a.ticker || ''}.`; }),
  sairBolsa: E('empresa', ({ econ, e, id }) => { const r = EMP.tirarDaBolsa(econ, id, e); for (const s of r.socios) pv(s.id, `📉 A *${e.nome}* saiu da bolsa.\nVocê recebeu *${fmt(s.v)}* pelas suas cotas.`); return `${e.nome} saiu da bolsa. Os sócios receberam ${fmt(r.total)}.`; }),
  dividendo: E('empresa', ({ econ, me, e, b }) => { const r = EXT.dividendoExtra(econ, me, val(b.valor, e.caixa)); if (e.acoes?.ticker) BE.noticia(econ, `${e.nome} (${e.acoes.ticker}) paga dividendo extra de ${ECO.abrev(r.pago)}`, e.acoes.ticker); return `${fmt(r.pago)} divididos entre ${r.pessoas} ${r.pessoas === 1 ? 'sócio' : 'sócios'}.`; }),
  /* ---- banco do jogador ---- */
  jurosBanco: E('empresa', ({ e, b }) => { if (!EMP.ehBanco(e)) throw erro('Só bancos pagam juros.'); e.banco.juros = num(b.pct, 0, EMP.JUROS_MAX); return `O banco agora paga ${String(e.banco.juros).replace('.', ',')}% ao dia.`; }),
  creditoBanco: E('empresa', ({ e, b }) => { if (!EMP.ehBanco(e)) throw erro('Só bancos emprestam.'); const C = EMP.cfgEmp(), cr = { ...EMP.creditoBanco(e) }; cr.ativo = b.ativo === true; cr.mult = num(b.mult, C.multJurosMin, C.multJurosMax); const s = num(b.score, 0, 1000); if (s && s < 300) throw erro('Score de 300 a 1000, ou 0 para aprovar na mão.'); cr.autoScore = s; e.banco.credito = cr; return cr.ativo ? 'O banco está emprestando.' : 'Empréstimos do banco desligados.'; }),
  /* ---- franquias e parceria ---- */
  franquiaAbrir: E('franquia', ({ me, b, cid }) => { const c = cid.find(x => ref(x.id) === b.r); if (!c) throw erro('Essa cidade não está mais disponível.'); CID.abrirFranquia(me, c.id, c.nome, c.m); return `Franquia aberta em ${c.nome}.`; }),
  franquiaFechar: E('franquia', ({ me, b }) => { const r = CID.fecharFranquia(me, int(b.i, 1, 20)); return `Franquia fechada. Voltaram ${fmt(r.volta)}.`; }),
  parceria: E('empresa', ({ econ, id, e, b }) => { soFrente(b.n, 'Parceria'); if (b.op === 'aceitar') { const r = EMP.aceitarParceria(econ, id); return `Parceria fechada com a ${r.a.nome === e.nome ? r.b.nome : r.a.nome}.`; } if (b.op === 'recusar') { delete e.pedidoParceria; return 'Pedido recusado.'; } if (b.op === 'desfazer') { EMP.desfazerParceria(econ, id); return 'Parceria desfeita.'; } throw erro('Ação inválida.'); }),
  /* ---- ajustes e venda ---- */
  nome: E('empresa', ({ e, b }) => { e.nome = nomeEmp(b.nome); return `Agora ela se chama ${e.nome}.`; }),
  principal: ['empresa', ({ econ, u, id, b }) => { const n = int(b.n, 2, EMP.MAX_EMPRESAS); if (!EMP.todasDe(u)[n - 1]) throw erro('Essa empresa não é mais sua.'); const r = EMP.trocarAtiva(u, n, econ, id); if (r.uso) { EMP.usarEmpresa(u, 1); throw erro(`A ${r.velha.nome} precisa continuar como principal porque ${limpa(r.motivo)}.`); } return `${r.nova.nome} agora é a principal.`; }],
  anunciar: E('anunciarempresa', ({ e, b }) => { const v = EMP.porAVenda(e, val(b.valor), 'dono'); return `${e.nome} à venda por ${fmt(v.preco)}.`; }),
  tirarVenda: E('anunciarempresa', ({ e }) => { EMP.tirarDaVenda(e); return `${e.nome} saiu da venda.`; }),
  leiloar: E('leiloarempresa', ({ econ, id, e, b }) => { soFrente(b.n, 'Leilão'); CID.leiloar(econ, id); return `Leilão da ${e.nome} começou e dura 24 horas.`; }),
  vender: E('empresa', ({ econ, me, e, b }) => { if (String(b.confirma || '').trim().toLowerCase() !== e.nome.trim().toLowerCase()) throw erro('Digite o nome da empresa igualzinho para confirmar.'); if (e.leilao) throw erro('Ela está em leilão. Espere acabar.'); const nome = e.nome, r = EMP.vender(me, econ); return `${nome} vendida. Você recebeu ${fmt(r.valor + r.caixa)}.`; }),
  /* ---- investir ---- */
  investir: ['investir', ({ u, b }) => { const k = tem(ECO.ATIVOS, b.k, 'Ativo inválido.'), v = val(b.valor, u.wallet); ECO.investir(u, k, v); return `Você investiu ${fmt(v)} em ${ECO.ATIVOS[k].nome}.`; }],
  resgatar: ['resgatar', ({ u, b }) => { const k = tem(ECO.ATIVOS, b.k, 'Ativo inválido.'), q = u.carteiraInvest?.[k]?.qtd || 0, vale = q * ECO.preco(k); if (!q) throw erro(`Você não tem ${ECO.ATIVOS[k].nome}.`); const v = b.valor === 'tudo' ? Infinity : val(b.valor); if (v !== Infinity && v > vale * 1.02) throw erro(`Você tem ${fmt(vale)} em ${ECO.ATIVOS[k].nome}.`); const r = ECO.resgatar(u, k, v >= vale * .999 ? 'tudo' : v / ECO.preco(k)); return `Você recebeu ${fmt(r.liquido)}: ${r.lucro >= 0 ? 'lucro' : 'perda'} de ${fmt(Math.abs(r.lucro))}.`; }],
  ordem: ['stoploss', ({ u, b }) => { const t = tem({ stop: 1, alvo: 1, compra: 1 }, b.tipo, 'Tipo de ordem inválido.'), k = tem(ECO.ATIVOS, b.k, 'Ativo inválido.'); num(b.pct, .1, t === 'alvo' ? 1000 : 95, 'Use uma porcentagem entre 0,1 e 95.'); ORD.criar(u, t, k, `${String(b.pct).replace(',', '.')}%`, t === 'compra' ? String(val(b.valor, u.wallet)) : undefined); return 'Ordem criada. O bot avisa no privado quando ela acontecer.'; }],
  ordemCancelar: ['ordens', ({ u, b }) => { ORD.cancelar(u, b.id); return 'Ordem cancelada.'; }],
  comprarCota: ['comprarcota', ({ econ, u, id, b }) => { const x = cotaDe(econ, b.tk), d = EMP.donoIdDe(x.donoId); if (d === id) throw erro('Você já é o dono dessa empresa.'); const q = int(b.q, 1, 100), r = EMP.comprarCota(u, id, econ.users[d], q, x.donoId); return `Você comprou ${q} ${q === 1 ? 'cota' : 'cotas'} da ${r.e.nome} por ${fmt(r.total)}.`; }],
  venderCota: ['vendercota', ({ econ, u, id, b }) => { const x = cotaDe(econ, b.tk), r = EMP.venderCota(u, id, econ.users[EMP.donoIdDe(x.donoId)], int(b.q, 1, 100), x.donoId); return `Você recebeu ${fmt(r.liquido)} pelas cotas da ${r.e.nome}.`; }],
  cartaoCategoria: ['cartaocredito', ({ econ, u, b }) => { const r = BAPP.subirCategoria(econ, u, String(b.k || '')); return `Cartão ${r.C.nome} aprovado!${r.anuidade ? ` Anuidade de ${fmt(r.anuidade)} paga.` : ''}`; }],
  cartaoVirtual: ['cartaocredito', ({ u, b }) => { if (b.op === 'apagar') { const c = BAPP.apagarVirtual(u, b.id); return `${/^cart[aã]o/i.test(c.apelido) ? c.apelido : `Cartão ${c.apelido}`} apagado.`; } const c = BAPP.criarVirtual(u, String(b.apelido || '').replace(/[\p{C}*_~`<>]/gu, ' ').trim().slice(0, 20)); return `Cartão virtual ${c.apelido} criado. Final ${String(c.num).slice(-4)}.`; }],
  cartaoBloquear: ['cartaocredito', ({ u, b }) => { const c = BAPP.bloquear(u, b.id, b.on !== false && b.on !== 'false'); const nm = /^cart[aã]o/i.test(c.apelido) ? c.apelido : `Cartão ${c.apelido}`; return `${nm} ${c.bloqueado ? 'bloqueado' : 'desbloqueado'}.`; }],
  limite: ['emprestimo', ({ u, b }) => { const t = b.tipo === 'emprestimo' ? 'emprestimo' : 'cartao'; const r = LIM.pedir(u, t, ECO.scoreDe(u)); if (!r.ok) throw erro(r.motivo); const novo = t === 'cartao' ? SOC.limiteCartao(u) : ECO.limiteEmprestimo(u); return `Aprovado! Seu limite de ${r.nome} subiu e agora é ${fmt(novo)}.`; }],
  cobrar: ['cobrar', ({ econ, id, b }) => { const p = destinoPix(econ, id, b); const c = BAPP.criarCobranca(id, p, val(b.valor), String(b.motivo || '').replace(/[\p{C}*_~`]/gu, ' ').slice(0, 80)); pv(p, `🧾 *${nomeP(econ, id)} te mandou uma cobrança*\n\n*${fmt(c.valor)}*${c.motivo ? `\n📝 ${c.motivo}` : ''}\n\nPague pelo seu link do banco ou com .pagarcobranca ${c.id}`); return `Cobrança de ${fmt(c.valor)} enviada para ${nomeP(econ, p)}.`; }],
  caixinha: ['poupanca', ({ u, b }) => {
    const op = String(b.op || '');
    if (op === 'criar') { const meta = b.meta ? val(b.meta) : 0; const c = CX.criar(u, b.nome, meta); if (b.valor) { const v = val(b.valor, u.wallet); CX.guardar(u, c.id, v); return `Caixinha ${c.nome} criada com ${fmt(v)}.`; } return `Caixinha ${c.nome} criada.`; }
    if (op === 'guardar') { const r = CX.guardar(u, b.id, val(b.valor, u.wallet)); return `${fmt(r.valor)} guardados em ${r.c.nome}.`; }
    if (op === 'tirar') { const tem = CX.lista(u).find(c => c.id === b.id)?.valor || 0; const r = CX.tirar(u, b.id, val(b.valor, tem)); return `${fmt(r.valor)} voltaram para a carteira.`; }
    if (op === 'editar') { const c = CX.editar(u, b.id, { nome: b.nome, meta: b.meta ? val(b.meta) : b.meta === '0' ? 0 : null }); return `Caixinha ${c.nome} atualizada.`; }
    if (op === 'apagar') { const r = CX.apagar(u, b.id); return r.volta ? `Caixinha apagada. ${fmt(r.volta)} voltaram para a carteira.` : 'Caixinha apagada.'; }
    throw erro('Ação desconhecida.');
  }],
  poupanca: ['poupanca', ({ u, b }) => { if (b.op === 'sacar') { const v = val(b.valor, u.poupanca?.valor); FIN.poupancaSacar(u, v); return `${fmt(v)} voltaram para a carteira.`; } const v = val(b.valor, u.wallet); FIN.poupancaDepositar(u, v); return `${fmt(v)} guardados na poupança.`; }],
  cdb: ['cdb', ({ u, b }) => { if (b.op === 'resgatar') { const r = FIN.cdbResgatar(u, { id: b.id || null, antes: b.antes === true }); return `Você recebeu ${fmt(r.total ?? 0)} do CDB.`; } const d = int(b.dias, 1, 3650, 'Escolha o prazo.'), v = val(b.valor, u.wallet); FIN.cdbAplicar(u, d, v); return `${fmt(v)} aplicados por ${d} dias.`; }],
  /* ---- banco ---- */
  mover: ['mover', ({ econ, id, b }) => { const de = bancoDe(econ, b.de), para = bancoDe(econ, b.para); const r = BAPP.mover(econ, id, de, para, val(b.valor, BAPP.contas(econ, id).find(c => c.k === de)?.valor)); return `${fmt(r.movido)} movidos.`; }],
  pix: ['pix', async ({ econ, id, b }) => { const p = destinoPix(econ, id, b); const o = b.origem === 'banco' ? 'banco' : 'carteira', r = await BAPP.enviarPix(econ, id, p, val(b.valor), { origem: o, motivo: String(b.motivo || '').replace(/[\p{C}*_~`]/gu, ' ') }); pv(p, `💸 *Você recebeu um Pix!*\n\n*${fmt(r.valor)}* de ${nomeP(econ, id)}${r.motivo ? `\n📝 ${r.motivo}` : ''}`); return `Pix de ${fmt(r.valor)} enviado para ${nomeP(econ, p)}.`; }],
  chavePix: ['chavepix', ({ id, b }) => { if (b.op === 'apagar') { BAPP.apagarChave(id, b.chave); return 'Chave apagada.'; } const t = tem({ apelido: 1, aleatoria: 1 }, b.tipo, 'Tipo de chave inválido.'); const c = BAPP.registrarChave(id, t, String(b.valor || '').slice(0, 40)); void c; return 'Chave criada.'; }],
  cobranca: ['pagarcobranca', async ({ econ, id, b }) => { if (b.op === 'recusar') { BAPP.recusarCobranca(b.id, id); return 'Cobrança recusada.'; } await BAPP.pagarCobranca(econ, b.id, id, { origem: b.origem === 'banco' ? 'banco' : 'carteira' }); return 'Cobrança paga.'; }],
  emprestimo: ['emprestimo', ({ u, b }) => { if (!PARC.cfg().ligado) throw erro('O empréstimo parcelado está desligado.'); const r = PARC.tomar(u, val(b.valor, ECO.limiteEmprestimo(u)), int(b.x, 1, 120, 'Escolha as parcelas.')); return `Empréstimo aprovado: ${r.n} parcelas de ${fmt(r.parcela)}.`; }],
  parcela: ['pagarparcela', ({ u }) => { const r = PARC.pagarParcelas(u, 1); return `Você pagou ${fmt(r.pago)}${r.quitou ? ' e quitou o empréstimo' : ''}.`; }],
  quitar: ['quitaremprestimo', ({ u }) => { const r = PARC.quitar(u); return `Empréstimo quitado por ${fmt(r.pagar)}.`; }],
  divida: ['pagardivida', ({ u, b }) => { const antes = u.divida?.valor || 0; ECO.pagarDivida(u, val(b.valor, u.wallet)); return `Você pagou ${fmt(antes - (u.divida?.valor || 0))} da dívida.`; }],
  imposto: ['pagarimposto', ({ econ, u }) => { const r = IMP.pagar(u, Infinity, econ); return `Imposto pago: ${fmt(r.pago)}.`; }],
  fatura: ['cartaocredito', ({ u, b }) => { const r = SOC.pagarFatura(u, b.valor === 'tudo' ? Infinity : val(b.valor, u.wallet)); return `Você pagou ${fmt(r.pago)} da fatura.`; }],
  /* ---- imóveis ---- */
  terreno: ['comprarterreno', ({ u }) => { const i = CID.comprarTerreno(u); return `Terreno nº ${i.id} comprado.`; }],
  construir: ['construir', ({ econ, u, b }) => { const r = CID.construir(econ, u, int(b.id, 1, 1e6), tem(CID.CONSTRUCOES, b.tipo, 'Construção inválida.')); return `${r.c.nome} em obra. Fica pronta em 1 hora.`; }],
  aluguel: ['coletaraluguel', ({ u }) => { const v = CID.coletarAlugueis(u); if (!v) throw erro('Nada para receber agora.'); return `Você recebeu ${fmt(v)} dos imóveis.`; }],
  venderImovel: ['venderimovel', ({ econ, u, id, b }) => `Imóvel vendido por ${fmt(CID.venderImovel(econ, u, id, int(b.id, 1, 1e6)))}.`],
  /* ---- robôs ---- */
  roboAssinar: ['robo', ({ econ, u, b }) => { const p = tem(ROB.PLANOS_ROBO, b.k, 'Plano inválido.'); semRebaixar(u.robo, p, ROB.ORDEM_ROBO); ROB.assinar(econ, u, 'robo', p); return `${ROB.PLANOS_ROBO[p].nome} contratado. Agora aplique um valor para render.`; }],
  gestorAssinar: ['gestor', ({ econ, u, b }) => { const p = tem(ROB.PLANOS_GESTOR, b.k, 'Plano inválido.'); semRebaixar(u.gestor, p, ROB.ORDEM_GESTOR); ROB.assinar(econ, u, 'gestor', p); return `Gestor ${ROB.PLANOS_GESTOR[p].nome} contratado.`; }],
  roboLigar: ['robo', ({ u, b }) => { const g = b.quem === 'gestor', r = g ? u.gestor : u.robo; if (!r?.plano) throw erro('Você não tem um contratado.'); r.ligado = b.on === true; if (!g && r.ligado) r.ultimo = Date.now(); if (g) for (const e of EMP.todasDe(u)) ROB.aplicarBonus(e, r); return r.ligado ? 'Trabalhando de novo.' : 'Pausado. O plano continua contando.'; }],
  roboAplicar: ['robo', ({ u, b }) => { const tot = Math.max(0, Math.floor(Number(u.wallet) || 0)) + Math.max(0, Math.floor(Number(u.bank) || 0)); const r = ROB.aplicar(u, val(b.valor, tot)); return `${fmt(r.v)} aplicados no robô.${r.limitado ? ' Foi o máximo que cabia ou o que você tinha.' : ''}`; }],
  roboResgatar: ['robo', ({ u, b }) => { const r = ROB.resgatar(u, val(b.valor, Math.floor(Number(u.robo?.aplicado) || 0))); return `${fmt(r.v)} voltaram para o seu banco.`; }],
  roboCancelar: ['robo', ({ u, b }) => { const t = ROB.cancelar(u, b.quem === 'gestor' ? 'gestor' : 'robo'); return t; }],
  roboTarefa: ['robo', ({ u, b }) => { const g = b.quem === 'gestor', x = g ? u.gestor : u.robo, P = x && ROB.planoDe(g ? 'gestor' : 'robo', x.plano); if (!P?.tarefas.includes(b.k)) throw erro('Essa tarefa não está no seu plano.'); const d = new Set(x.desligadas || []); b.on === true ? d.delete(b.k) : d.add(b.k); x.desligadas = [...d]; return b.on === true ? 'Tarefa ligada.' : 'Tarefa desligada.'; }],
  gestorAjustar: ['gestor', ({ u, b }) => { const G = u.gestor, P = G && ROB.PLANOS_GESTOR[G.plano]; if (!P) throw erro('Você não tem gestor.'); const h = int(b.hora, 0, 23, 'Hora de 0 a 23.'), v = P.tarefas.includes('crescer') ? num(b.verba ?? 0, 0, 90) : 0; Object.assign(G, { horaSalario: h, verbaPct: v, destino: b.destino === 'carteira' ? 'carteira' : 'banco' }); return 'Ajustes do gestor salvos.'; }],
  gestorAgora: ['gestor', async ({ econ, u, id }) => { await ROB.carregarModulos(); const G = u.gestor; if (!ROB.gestorAtivo(u)) throw erro('Seu gestor não está ativo.'); if (G.agoraEm && Date.now() - G.agoraEm < 60e3) throw erro('Espere um minuto para pedir de novo.'); G.agoraEm = Date.now(); const f = ROB.rodarGestor(econ, id, u, { forcar: true }); return f.length ? f.slice(0, 3).join(' · ') : 'Tudo em dia, nada para fazer agora.'; }],
  /* ---- trabalho ---- */
  emprego: ['emprego', ({ u, b }) => { const k = tem(TRAB.EMPREGOS, b.k, 'Emprego inválido.'), f = TRAB.podeTrabalhar(u, k); if (f) throw erro(`Você ${limpa(f)}.`); u.job = k; TRAB.carreira(u); return `Contratado como ${TRAB.EMPREGOS[k].nome}.`; }],
  trabalhar: ['trabalhar', async ({ econ, u }) => { if (!TRAB.EMPREGOS[u.job]) throw erro('Escolha um emprego primeiro.'); const f = TRAB.podeTrabalhar(u, u.job); if (f) throw erro(`Você ${limpa(f)}.`); const cd = u.cooldowns = u.cooldowns || {}, ag = Date.now(); if (cd.work > ag) throw erro(`Você está descansando. Próximo turno em ${Math.ceil((cd.work - ag) / 6e4)} min.`); const D = await DB(), bo = (D.applyShopBonuses?.(u, econ) || {}).workBonus || 0; const antes = u.wallet || 0, r = TRAB.trabalhar(u, bo); cd.work = ag + Math.round(TRAB.descanso(u.job) * (1 - (u.buffs?.descanso?.ate > ag ? u.buffs.descanso.v : 0) / 100)) + (u.__descansoExtra || 0) * 6e4; delete u.__descansoExtra; const g = Math.round((u.wallet || 0) - antes); void r; return g >= 0 ? `Turno feito! Você ganhou ${fmt(g)}.` : `O turno deu errado: você perdeu ${fmt(-g)}.`; }],
  bico: ['bico', ({ u }) => { const cd = u.cooldowns = u.cooldowns || {}; if (cd.bico > Date.now()) throw erro(`Outro bico em ${Math.ceil((cd.bico - Date.now()) / 6e4)} min.`); const r = TRAB.bico(u); cd.bico = Date.now() + 10 * 6e4; return `Bico feito! Você ganhou ${fmt(r.ganho)}.`; }],
  estudar: ['estudar', ({ u, b }) => { const k = tem(TRAB.CURSOS, b.k, 'Curso inválido.'); TRAB.estudar(u, k); return u.diplomas?.[k] ? `Você se formou em ${TRAB.CURSOS[k].nome}!` : `Aula de ${TRAB.CURSOS[k].nome} feita: ${u.estudando?.feitas || 0} de ${u.estudando?.total || TRAB.CURSOS[k].aulas}.`; }]
};
/** quem recebe o Pix: chave Pix, código/nome da lista de últimos, ou o número do WhatsApp */
/* v10.98: todos os jogadores aparecem como contatos do Pix (nome e final do número) */
let CONT = { t: 0, l: [], m: new Map() };
function contatos(econ) {
  if (Date.now() - CONT.t < 60e3) return CONT;
  const l = [], m = new Map();
  for (const k of Object.keys(econ.users || {})) { if (!/@(s\.whatsapp\.net|lid)$/.test(k)) continue; let n = nomeP(econ, k); if (!n || n === 'Jogador') { try { n = NOM.rotulo?.(k); } catch { } } if (!n || n === 'Jogador') continue; const r = ref(k); m.set(r, k); const d = k.split('@')[0]; l.push({ r, nome: String(n).slice(0, 40), fim: k.endsWith('@s.whatsapp.net') ? d.slice(-4) : '' }); }
  const chave = (n) => { const t = String(n).normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, '').trim().toLowerCase(); return /^[a-z]/.test(t) ? t : 'zz' + t; }; l.sort((a, b) => chave(a.nome).localeCompare(chave(b.nome), 'pt-BR')); CONT = { t: Date.now(), l: l.slice(0, 1500), m }; return CONT;
}
function destinoPix(econ, id, b) {
  let p = null; if (b.r) p = (econ.users[id].pixEnviados || []).map(x => x.para).find(x => ref(x) === b.r) || contatos(econ).m.get(String(b.r)) || null;
  else { const t = String(b.chave || '').trim().slice(0, 60); if (!t) throw erro('Digite a chave Pix ou o número da pessoa.'); p = BAPP.resolver(t)?.id || null; const d = t.replace(/\D/g, ''); if (!p && d.length >= 10 && d.length <= 13) { const c = d.length <= 11 ? '55' + d : d, l = [c, c.replace(/^(55\d\d)9(\d{8})$/, '$1$2')]; p = Object.keys(econ.users).find(k => l.includes(k.split('@')[0]) || l.includes(String(NOM.numeroDe(k) || '').replace(/\D/g, ''))) || null; } }
  if (!p || !econ.users[p]) throw erro('Não achei essa pessoa. Confira a chave Pix ou o número com DDD.'); if (p === id) throw erro('Essa chave é sua.'); return p;
}
async function avisarDono(econ, s) {
  try { const so = global.__nazunaSock, c = lerJ(F_CONF, {}), P = c.prefixo || '.', d = String(c.numerodono || '').replace(/\D/g, ''); if (!so?.user || !d) return; const M = await import('./buttonMenu.js');
    await M.sendButtons(so, `${d}@s.whatsapp.net`, { text: `📥 *NOVO PEDIDO DE EMPRESA* (pelo site)\n\n👤 ${nomeP(econ, s.id)}\n🏢 ${s.nome}\n🏷️ ${EMP.TIPOS[s.tipo].nome}${s.motivo ? `\n💬 ${s.motivo}` : ''}\n🔖 Código: ${s.cod}\n\nAprove aqui ou no painel (Empresas e bancos).`, footer: '★彡 ASTA MD 彡★', buttons: [M.quickReply('✅ Aprovar', `${P}aprovarempresa ${s.cod}`), M.quickReply('❌ Recusar', `${P}recusarempresa ${s.cod}`)] }); } catch (e) { console.error('[SITE] aviso do pedido:', e.message); }
}

let FILA = Promise.resolve(); const USO = new Map(), FEITAS = new Map();
/** faz uma ação de cada vez (nunca duas mexendo no mesmo dinheiro). pedido = código único do toque: o mesmo toque nunca vale duas vezes */
export function agir(id, b) {
  const nome = String(b?.acao || ''); if (!Object.prototype.hasOwnProperty.call(ACOES, nome)) return Promise.reject(erro('Ação desconhecida.', 404));
  const ag = Date.now(), l = (USO.get(id) || []).filter(t => ag - t < 6e4); if (l.length >= (Number(process.env.ASTA_SITE_MAX) || 40)) return Promise.reject(erro('Muitas ações seguidas. Espere um minuto.', 429)); l.push(ag); USO.set(id, l); if (USO.size > 3000) USO.clear();
  const ped = `${id}|${String(b.pedido || '').slice(0, 40)}`; if (!b.pedido) return Promise.reject(erro('Atualize a página e tente de novo.')); if (FEITAS.has(ped)) return FEITAS.get(ped);
  const r = FILA.then(() => executar(id, nome, b)); FILA = r.catch(() => { }); FEITAS.set(ped, r); setTimeout(() => FEITAS.delete(ped), 10 * 6e4).unref?.(); return r;
}
async function executar(id, nome, b) {
  const D = await DB(), econ = D.loadEconomy(), u = D.getEcoUser(econ, id), [cmd, fn] = ACOES[nome];
  try { const bl = D.loadGlobalBlacklist?.(); if (bl?.users && (bl.users[id] || bl.users[id.split('@')[0]])) throw erro('Você está bloqueado de usar o bot.', 403); } catch (e) { if (e.code === 403) throw e; }
  if (ECO.estaBloqueado(u, cmd)) throw erro('Seu nome está sujo por causa de uma dívida vencida. Pague em Banco, na parte de contas a pagar, para liberar.');
  try { if (u.imposto && !u.imposto.pago && IMP.vencer(econ)) D.saveEconomy(econ); } catch { }
  if (IMP.bloqueio(u, cmd)) throw erro('Seu imposto está atrasado. Pague em Banco, na parte de contas a pagar, para liberar.');
  const cid = /^franquia/.test(nome) ? await cidades() : [];
  return ECO.comContexto({ cmd, por: id, porNome: `${nomeP(econ, id)} (site)` }, async () => { let msg; try { msg = await fn({ econ, u, id, b, cid }); } catch (e) { throw e.code ? e : erro(limpa(e.message) || 'Não deu certo. Tente de novo.'); } D.saveEconomy(econ); return { ok: true, msg }; });
}
export async function buscarPix(id, b) { const D = await DB(), econ = D.loadEconomy(); D.getEcoUser(econ, id); const p = destinoPix(econ, id, b); return { nome: nomeP(econ, p) }; }
