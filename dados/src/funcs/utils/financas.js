/**
 * ★彡 ASTA MD 彡★ — FINANÇAS: poupança, CDB, seguro, eventos econômicos e autoexclusão do cassino
 *
 * Poupança: rende todo dia (juros compostos), saca quando quiser.
 * CDB: dinheiro travado por 7/15/30 dias com rendimento maior; sacar antes perde o rendimento + multa.
 * Seguro: semanal. "cassino" devolve 10% do que perder apostando; "patrimonio" protege metade dos bens
 * numa penhora; "completo" faz os dois.
 * Eventos: de vez em quando a economia passa por uma crise, um boom, um feirão de juros ou um happy hour
 * no cassino (avisado nos grupos RPG). Mudam salários, juros, preços e a vantagem da casa por algumas horas.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(__dirname, '..', '..', '..', 'database', 'economia');
const F_CFG = path.join(DIR, 'financas-config.json'), F_EV = path.join(DIR, 'eventos.json');
try { fs.mkdirSync(DIR, { recursive: true }); } catch { }
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, o) => { try { fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); } catch { try { fs.writeFileSync(f, JSON.stringify(o)); } catch { } } };
const fmt = ECO.fmt;
const inf = () => { try { return ECO.indice(); } catch { return 1; } };

export const PADRAO = {
  poupancaDia: 0.3, poupancaTetoRende: 1e9,         // % ao dia; acima do teto não rende
  cdb: { 7: 3, 15: 8, 30: 20 }, cdbMinimo: 1000, cdbMultaPct: 5,
  seguroPct: { cassino: 1, patrimonio: 2, completo: 2.5 }, seguroMinimo: 500, seguroCashbackPct: 10, seguroProtecaoPct: 50,
  eventos: true, eventoChanceHora: 8, eventoAvisar: true
};
export const cfg = () => { const c = { ...PADRAO, ...lerJ(F_CFG, {}) }; c.cdb = { ...PADRAO.cdb, ...(c.cdb || {}) }; c.seguroPct = { ...PADRAO.seguroPct, ...(c.seguroPct || {}) }; return c; };
export function salvarCfg(p) { const a = lerJ(F_CFG, {}); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO) a[k] = v; gravarJ(F_CFG, a); return cfg(); }

/* ======================= EVENTOS ECONÔMICOS ======================= */
export const EVENTOS = {
  crise: { nome: 'Crise econômica', emoji: '📉', horas: 3, salario: 0.7, juros: 1.5, texto: 'Os salários caíram 30%, a bolsa despencou e os juros dos empréstimos subiram!', choque: { ASTA: -15, MEME: -30, OURO: 6, PRATA: -6, PETRO: -8 } },
  boom: { nome: 'Boom econômico', emoji: '🚀', horas: 3, salario: 1.4, texto: 'A economia está bombando: salários 40% maiores e a bolsa subindo!', choque: { ASTA: 15, MEME: 35, PETRO: 8, PRATA: 6 } },
  feirao: { nome: 'Feirão de juros', emoji: '🏦', horas: 4, rendimento: 2, texto: 'Poupança e CDB rendendo o DOBRO! Aproveite para guardar dinheiro.' },
  happyhour: { nome: 'Happy hour no cassino', emoji: '🎰', horas: 2, vantagemCasa: 1, jackpotBonus: 0.5, texto: 'A casa fica só com 1% e o jackpot do tigrinho ganhou +50%!' },
  feriado: { nome: 'Feriado na cidade', emoji: '🎉', horas: 4, vendas: 2, texto: 'Todo mundo na rua: bares, cafeterias, cinemas e outros estabelecimentos vendem em DOBRO (o dono recebe 2x)!' },
  blackfriday: { nome: 'Black Friday', emoji: '🛍️', horas: 3, loja: 0.7, texto: 'A loja do RPG está com 30% de desconto em tudo!' },
  apagao: { nome: 'Apagão na cidade', emoji: '🕯️', horas: 2, salario: 0.8, lucro: 0.6, texto: 'Faltou luz: as empresas lucram 40% menos e os salários caíram 20%.' },
  bolha: { nome: 'Bolha do AstaCoin', emoji: '🫧', horas: 2, texto: 'Todo mundo quer AstaCoin: o preço disparou… mas bolha uma hora estoura!', choque: { ASTA: 45 }, depois: { ASTA: -45 } },
  petroleo: { nome: 'Crise do petróleo', emoji: '🛢️', horas: 3, texto: 'O petróleo disparou e as commodities estão em alta!', choque: { PETRO: 35, OURO: 8, PRATA: 10 } },
  bonus: { nome: 'Dia do trabalhador', emoji: '👷', horas: 4, salario: 2, texto: 'Salário em DOBRO em todos os empregos!' }
};
const EV = global.__astaEventoEco || (global.__astaEventoEco = lerJ(F_EV, null) || { atual: null, historico: [] });
const salvarEv = () => gravarJ(F_EV, EV);
export function eventoAtual() { const a = EV.atual; if (a && a.ate > Date.now()) return { ...EVENTOS[a.tipo], ...a }; return null; }
export const multSalario = () => eventoAtual()?.salario || 1;
export const multRendimento = () => eventoAtual()?.rendimento || 1;
export const multJuros = () => eventoAtual()?.juros || 1;
export function iniciarEvento(tipo, porNome = 'Sorteio') {
  const e = EVENTOS[tipo]; if (!e) throw new Error('Evento não existe: ' + Object.keys(EVENTOS).join(', '));
  if (EV.atual?.depois && EV.atual.ate > Date.now()) for (const [k, p] of Object.entries(EV.atual.depois)) ECO.choque(k, p);
  for (const [k, p] of Object.entries(e.choque || {})) ECO.choque(k, p);
  EV.atual = { tipo, inicio: Date.now(), ate: Date.now() + e.horas * 36e5, por: porNome, depois: e.depois || null };
  EV.historico = [{ tipo, inicio: EV.atual.inicio, por: porNome }, ...EV.historico].slice(0, 30); salvarEv();
  global.__astaEventoMult = { salario: e.salario || 1, juros: e.juros || 1, vantagemCasa: e.vantagemCasa ?? null, jackpotBonus: e.jackpotBonus || 0, vendas: e.vendas || 1, loja: e.loja || 1, lucro: e.lucro || 1 };
  return eventoAtual();
}
export function encerrarEvento() { const a = EV.atual; if (!a) return false; if (a.depois) for (const [k, p] of Object.entries(a.depois)) ECO.choque(k, p); EV.atual = null; salvarEv(); global.__astaEventoMult = null; return true; }
export const historicoEventos = () => EV.historico;
export function textoEvento(e) { return `${e.emoji} *${e.nome.toUpperCase()}!*\n\n${e.texto}\n⏳ Dura até ${new Date(e.ate).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' })}`; }

/* ======================= POUPANÇA ======================= */
export function poupanca(u) {
  const p = u.poupanca = u.poupanca || { valor: 0, ultimo: Date.now(), rendeu: 0 };
  const c = cfg(), dias = (Date.now() - (p.ultimo || Date.now())) / 864e5;
  if (dias > 0.001 && p.valor > 0) {
    const base = Math.min(p.valor, c.poupancaTetoRende * inf());
    const r = Math.floor(base * (Math.pow(1 + c.poupancaDia * multRendimento() / 100, dias) - 1));
    if (r > 0) { p.valor += r; p.rendeu = (p.rendeu || 0) + r; }
  }
  p.ultimo = Date.now();
  return p;
}
export function poupancaDepositar(u, v) {
  if (!(v > 0)) throw new Error('Valor inválido.'); if ((Number(u.wallet) || 0) < v) throw new Error(`Você tem só ${fmt(u.wallet)} na carteira.`);
  const p = poupanca(u); u.wallet -= v; p.valor += v; return p;
}
export function poupancaSacar(u, v) {
  const p = poupanca(u); if (!(p.valor > 0)) throw new Error('Sua poupança está vazia.');
  const s = Math.min(v, p.valor); if (!(s > 0)) throw new Error('Valor inválido.');
  p.valor -= s; u.wallet = (Number(u.wallet) || 0) + s; return { sacado: s, p };
}

/* ======================= CDB ======================= */
export function cdbAplicar(u, dias, v) {
  const c = cfg(), taxa = c.cdb[dias]; if (!taxa) throw new Error(`Prazos: ${Object.keys(c.cdb).join(', ')} dias.`);
  const min = Math.round(c.cdbMinimo * inf());
  if (!(v >= min)) throw new Error(`O mínimo do CDB é ${fmt(min)}.`);
  if ((Number(u.wallet) || 0) < v) throw new Error(`Você tem só ${fmt(u.wallet)} na carteira.`);
  u.wallet -= v; u.cdbs = u.cdbs || [];
  const t = taxa * multRendimento();
  const cdb = { id: Date.now().toString(36), valor: v, taxa: t, dias, inicio: Date.now(), fim: Date.now() + dias * 864e5 };
  u.cdbs.push(cdb); return cdb;
}
/** resgata os que venceram (com rendimento) e, se pedido, um específico antes da hora (sem rendimento e com multa) */
export function cdbResgatar(u, { id = null, antes = false } = {}) {
  const c = cfg(); let total = 0, rendeu = 0, multa = 0; const feitos = [];
  u.cdbs = (u.cdbs || []).filter(x => {
    if (x.fim <= Date.now()) { const r = Math.floor(x.valor * x.taxa / 100); total += x.valor + r; rendeu += r; feitos.push(x); return false; }
    if (antes && (id ? x.id === id : true)) { const m = Math.floor(x.valor * c.cdbMultaPct / 100); total += x.valor - m; multa += m; feitos.push(x); return false; }
    return true;
  });
  u.wallet = (Number(u.wallet) || 0) + total;
  return { total, rendeu, multa, feitos };
}
export const cdbValor = (u) => (u.cdbs || []).reduce((a, x) => a + x.valor, 0);

/* ======================= SEGURO ======================= */
export const PLANOS = { cassino: { nome: 'Seguro Cassino', emoji: '🎰', faz: 'devolve 10% de tudo que perder apostando' }, patrimonio: { nome: 'Seguro Patrimônio', emoji: '🏠', faz: 'numa penhora, protege metade dos seus bens' }, completo: { nome: 'Seguro Completo', emoji: '🛡️', faz: 'cassino + patrimônio juntos' } };
export function precoSeguro(u, plano) { const c = cfg(); const pat = Math.max(0, ECO.patrimonio(u)); return Math.max(Math.round(c.seguroMinimo * inf()), Math.round(pat * c.seguroPct[plano] / 100)); }
export function seguroAtivo(u, tipo = null) { const s = u?.seguro; if (!s || !(s.ate > Date.now())) return null; if (!tipo || s.plano === tipo || s.plano === 'completo') return s; return null; }
export function contratarSeguro(u, plano) {
  if (!PLANOS[plano]) throw new Error('Planos: cassino, patrimonio, completo.');
  const p = precoSeguro(u, plano); if ((Number(u.wallet) || 0) < p) throw new Error(`O ${PLANOS[plano].nome} custa ${fmt(p)} por semana — você tem ${fmt(u.wallet)}.`);
  u.wallet -= p; const atual = seguroAtivo(u);
  u.seguro = { plano, desde: Date.now(), ate: (atual && atual.plano === plano ? atual.ate : Date.now()) + 7 * 864e5, pago: p, usado: atual?.plano === plano ? (atual.usado || 0) : 0 };
  return { preco: p, s: u.seguro };
}
/** chamado pelo cassino quando a pessoa perde: devolve parte (seguro cassino) */
export function cashbackCassino(u, perda) { if (!(perda > 0)) return 0; const seg = seguroAtivo(u, 'cassino') ? cfg().seguroCashbackPct ?? 10 : 0; const b = u?.buffs?.sorte; const sorte = b && b.ate > Date.now() ? b.v : 0; const pct = seg + sorte; if (!pct) return 0; const v = Math.floor(perda * pct / 100); u.wallet = (Number(u.wallet) || 0) + v; if (seg && u.seguro) u.seguro.usado = (u.seguro.usado || 0) + Math.floor(perda * seg / 100); return v; }
export const protecaoPenhora = (u) => seguroAtivo(u, 'patrimonio') ? cfg().seguroProtecaoPct / 100 : 0;

/* ======================= AUTOEXCLUSÃO DO CASSINO ======================= */
export function autoexcluir(u, dias) { u.cassino = u.cassino || {}; u.cassino.autoexclusao = Math.max(u.cassino.autoexclusao || 0, Date.now() + dias * 864e5); return u.cassino.autoexclusao; }
export const excluidoAte = (u) => (u?.cassino?.autoexclusao || 0) > Date.now() ? u.cassino.autoexclusao : 0;

/* ======================= relógio dos eventos ======================= */
export function iniciar() {
  if (global.__astaFinancasIniciado) return; global.__astaFinancasIniciado = true;
  const a = eventoAtual(); if (a) { const e = EVENTOS[a.tipo]; global.__astaEventoMult = { salario: e.salario || 1, juros: e.juros || 1, vantagemCasa: e.vantagemCasa ?? null, jackpotBonus: e.jackpotBonus || 0, vendas: e.vendas || 1, loja: e.loja || 1, lucro: e.lucro || 1 }; }
  const tique = async () => {
    try {
      if (EV.atual && EV.atual.ate <= Date.now()) {
        const tipo = EV.atual.tipo; encerrarEvento();
        if (EVENTOS[tipo]?.depois) await anunciar(`💥 *A BOLHA ESTOUROU!*\n\nO AstaCoin despencou. Quem vendeu no alto, lucrou! 📉`, 'eventos');
      }
      const c = cfg();
      if (c.eventos && !eventoAtual() && Math.random() * 100 < c.eventoChanceHora) {
        const h = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
        if (h >= 9 && h < 22) { const tipos = Object.keys(EVENTOS); const e = iniciarEvento(tipos[Math.floor(Math.random() * tipos.length)]); if (c.eventoAvisar) await anunciar(textoEvento(e), 'eventos'); }
      }
    } catch (e) { console.error('[EVENTOS]', e.message); }
  };
  const t = setInterval(tique, 60 * 60e3); t.unref?.();
  const t2 = setInterval(() => { if (EV.atual && EV.atual.ate <= Date.now()) tique(); }, 5 * 60e3); t2.unref?.();
}
export async function anunciar(txt, tipo = null) {
  const sock = global.__nazunaSock; if (!sock?.user) return 0;
  // tipo: 'noticias' | 'eventos' | 'temporada' — cada um só sai se estiver ligado no painel (Banco central › Avisos)
  const CHAVE = { noticias: 'avisoNoticias', eventos: 'avisoEventos', temporada: 'avisoTemporada' }[tipo];
  if (CHAVE) { try { const ECO = await import('./economiaPro.js'); if (!ECO.cfg()[CHAVE]) return 0; } catch { return 0; } }
  const { grupoRecebeAvisos } = await import('./economiaPro.js');
  const dir = path.resolve(DIR, '..', 'grupos'); let n = 0;
  try {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('@g.us.json') || n >= 25) continue;
      const g = lerJ(path.join(dir, f), {}); if (!grupoRecebeAvisos(g)) continue;
      try { await sock.sendMessage(f.replace(/\.json$/, ''), { text: txt }); n++; } catch { }
      await new Promise(r => setTimeout(r, 3000));
    }
  } catch { }
  return n;
}
