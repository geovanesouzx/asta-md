/**
 * ★彡 ASTA MD 彡★ — mais vida para as empresas
 *  • Licitações do governo (o ASTABANK abre contratos; ganha o menor lance)
 *  • Sindicato e greve (equipe sem aumento pode parar; o dono negocia)
 *  • Concorrência (muitas empresas do mesmo ramo dividem os clientes; a líder ganha um bônus)
 *  • Diploma do dono no ramo (+10% de lucro)
 *  • Dividendo extra, pôr e tirar dinheiro do caixa
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as EMP from './empresas.js';
import * as TES from './tesouro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F_LIC = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'licitacoes.json');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
const gravarJ = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2)); };
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const ab = (v) => ECO.abrev(Math.round(v));
const DIA = 864e5;

/* ======================= LICITAÇÕES ======================= */
export const MODELOS_LIC = [
  { titulo: 'Merenda das escolas', ramos: ['lanchonete', 'padaria', 'restaurante', 'mercadinho', 'pizzaria', 'hamburgueria', 'cafeteria', 'sushi', 'acougue', 'sorveteria'], h: 40 },
  { titulo: 'Reforma da praça central', ramos: ['construtora', 'mineradora', 'fabrica'], h: 30 },
  { titulo: 'Transporte escolar', ramos: ['transportadora', 'autoescola', 'aerea'], h: 36 },
  { titulo: 'Campanha da prefeitura na TV', ramos: ['emissora', 'estudio', 'agencia', 'startup'], h: 32 },
  { titulo: 'Mutirão de saúde', ramos: ['hospital', 'clinica', 'farmacia', 'laboratorio'], h: 36 },
  { titulo: 'Internet nas escolas', ramos: ['telefonia', 'startup', 'bigtech', 'lanhouse'], h: 34 },
  { titulo: 'Energia dos prédios públicos', ramos: ['usina', 'petroleira', 'mineradora'], h: 28 },
  { titulo: 'Festa de aniversário da cidade', ramos: ['boate', 'bar', 'estadio', 'parque', 'cinema', 'estudio'], h: 38 },
  { titulo: 'Uniformes dos servidores', ramos: ['loja', 'lavanderia', 'fabrica'], h: 40 },
  { titulo: 'Seguro da frota oficial', ramos: ['seguradora', 'banco', 'cooperativa'], h: 26 },
  { titulo: 'Hospedagem de uma comitiva', ramos: ['hotel', 'agencia', 'aerea'], h: 34 },
  { titulo: 'Aulas de reforço', ramos: ['escola', 'livraria', 'autoescola'], h: 40 },
  { titulo: 'Satélite de monitoramento', ramos: ['espacial', 'bigtech', 'telefonia'], h: 24 },
  { titulo: 'Cuidado dos animais do abrigo', ramos: ['petshop', 'clinica', 'farmacia'], h: 40 },
  { titulo: 'Decoração natalina da cidade', ramos: ['floricultura', 'loja', 'shopping', 'construtora'], h: 36 }
];
export const estadoLic = () => ({ abertas: [], historico: [], ...lerJ(F_LIC, {}) });
const salvarLic = (L) => gravarJ(F_LIC, { ...L, historico: (L.historico || []).slice(-60) });
export function gerarLicitacao(L = estadoLic()) {
  const usados = new Set(L.abertas.map(x => x.titulo)); const opc = MODELOS_LIC.filter(m => !usados.has(m.titulo)); if (!opc.length) return null;
  const m = opc[Math.floor(Math.random() * opc.length)]; const ramos = m.ramos.filter(r => EMP.TIPOS[r]); if (!ramos.length) return null;
  const media = ramos.reduce((a, r) => a + EMP.TIPOS[r].lucroHora, 0) / ramos.length;
  const valor = Math.round(media * inf() * m.h * (0.8 + Math.random() * 0.6) / 1000) * 1000;
  const x = { id: Math.random().toString(36).slice(2, 7).toUpperCase(), titulo: m.titulo, ramos, valor, nivelMin: 1 + Math.floor(Math.random() * 8), abre: Date.now(), fecha: Date.now() + (4 + Math.floor(Math.random() * 5)) * 36e5, lances: {} };
  L.abertas.push(x); return x;
}
export function darLance(econ, id, licId, valor) {
  const u = econ.users[id]; const e = u?.empresa; if (!e) throw new Error('Você precisa ter uma empresa para participar.');
  const L = estadoLic(); const x = L.abertas.find(l => l.id === String(licId).toUpperCase()); if (!x) throw new Error('Licitação não encontrada (ou já fechou).');
  if (!x.ramos.includes(e.tipo)) throw new Error(`Essa licitação é só para: ${x.ramos.map(r => EMP.TIPOS[r]?.nome).filter(Boolean).join(', ')}.`);
  if ((e.nivel || 1) < x.nivelMin) throw new Error(`Precisa de empresa no nível ${x.nivelMin} ou mais (a sua está no ${e.nivel}).`);
  const v = Math.round(valor); if (!(v > 0) || v > x.valor) throw new Error(`O lance tem que ser até ${ECO.fmt(x.valor)} (o teto do contrato).`); if (v < x.valor * 0.4) throw new Error(`Lance baixo demais: o mínimo é ${ECO.fmt(Math.ceil(x.valor * 0.4))}.`);
  x.lances[id] = { v, t: Date.now(), nome: e.nome }; salvarLic(L); return { x, v, posicao: Object.values(x.lances).sort((a, b) => a.v - b.v || a.t - b.t).findIndex(l => l.t === x.lances[id].t && l.v === v) + 1 };
}
/** lance automático do gestor: um pouco abaixo do menor lance (sem passar de 60% do teto) */
export function lanceAuto(econ, id) {
  const e = econ.users[id]?.empresa; if (!e) return null; const L = estadoLic();
  for (const x of L.abertas) {
    if (!x.ramos.includes(e.tipo) || (e.nivel || 1) < x.nivelMin || x.fecha - Date.now() < 10 * 60e3) continue;
    const outros = Object.entries(x.lances).filter(([k]) => k !== id).map(([, l]) => l.v); const meu = x.lances[id]?.v;
    const menor = outros.length ? Math.min(...outros) : x.valor; const alvo = Math.max(Math.ceil(x.valor * 0.6), Math.floor(menor * 0.97));
    if (meu && meu <= alvo) continue; if (alvo > x.valor || (outros.length && alvo >= menor)) continue;
    try { darLance(econ, id, x.id, alvo); return `🏛️ Deu lance de ${ab(alvo)} na licitação "${x.titulo}" (teto ${ab(x.valor)})`; } catch { }
  }
  return null;
}
export function fecharVencidas(econ) {
  const L = estadoLic(); const ag = Date.now(); const avisos = []; let mudou = false;
  for (const x of [...L.abertas]) {
    if (x.fecha > ag) continue; mudou = true; L.abertas = L.abertas.filter(l => l !== x);
    const ord = Object.entries(x.lances).sort((a, b) => a[1].v - b[1].v || a[1].t - b[1].t); const venc = ord.find(([id]) => econ.users[id]?.empresa);
    if (!venc) { L.historico.push({ ...x, vencedor: null }); continue; }
    const [id, l] = venc; const u = econ.users[id]; const pago = Math.min(l.v, Math.max(0, Math.floor(Number(econ.treasury) || 0)));
    econ.treasury = (Number(econ.treasury) || 0) - pago; u.wallet = (Number(u.wallet) || 0) + pago; u.empresa.contratos = (u.empresa.contratos || 0) + 1;
    try { TES.registrar('outro', -pago, `licitação ${x.titulo} → ${u.empresa.nome}`); } catch { }
    L.historico.push({ ...x, vencedor: id, nomeVenc: u.empresa.nome, pago });
    avisos.push([id, `*Você ganhou a licitação!*\n\n${x.titulo}\nSeu lance: ${ECO.fmt(l.v)} (${ord.length} empresa(s) disputaram)\nO ASTABANK pagou ${ECO.fmt(pago)} na sua carteira.`]);
    for (const [oid] of ord) if (oid !== id) avisos.push([oid, `Licitação "${x.titulo}" fechada: a *${u.empresa.nome}* ganhou com ${ECO.fmt(l.v)}.`]);
  }
  while (L.abertas.length < 3 && (L.ultGerada || 0) + 2 * 36e5 < ag) { if (!gerarLicitacao(L)) break; L.ultGerada = ag; mudou = true; }
  if (!L.abertas.length) { gerarLicitacao(L); mudou = true; }
  if (mudou) salvarLic(L); return avisos;
}

/* ======================= SINDICATO E GREVE ======================= */
export function checarGreves(econ) {
  const ag = Date.now(); const avisos = [];
  for (const [id, u] of Object.entries(econ.users || {})) {
    for (const e of EMP.todasDe(u)) { /* greve pode acontecer em qualquer empresa da pessoa */ if (!EMP.TIPOS[e.tipo]) continue; const nF = (e.funcionarios || []).length;
    if (!e.salarioRev) { e.salarioRev = ag; e.lucroRef = EMP.lucroHora(e); continue; }
    if (e.greve || nF < 2) continue;
    const dias = (ag - e.salarioRev) / DIA; const cresceu = EMP.lucroHora(e) / Math.max(1, e.lucroRef || 1);
    if (dias > 7 && cresceu > 1.3 && Math.random() < 0.2 / 24) {
      e.greve = { desde: ag }; e.boosts = { ...(e.boosts || {}), greve: { pct: -0.5, ate: 8.64e15, t: ag } };
      avisos.push([id, `*GREVE NA ${e.nome.toUpperCase()}!*\n\nA equipe parou: o lucro cresceu ${Math.round((cresceu - 1) * 100)}% e o salário não sobe há ${Math.floor(dias)} dias.\nEnquanto durar, o lucro cai pela metade.\n\nNegocie: .empresa negociar`]);
    }
    if (e.greve && ag - e.greve.desde > DIA && Math.random() < 0.3 / 24 && nF) { const saiu = e.funcionarios.pop(); avisos.push([id, `Um funcionário pediu demissão por causa da greve na ${e.nome}.`]); if (saiu) avisos.push([saiu, `Você saiu da ${e.nome} por causa da greve.`]); }
    }
  }
  return avisos;
}
export function negociarGreve(u, opcao) {
  const e = u?.empresa; if (!e?.greve) throw new Error('Sua empresa não está em greve.'); const lh = EMP.lucroHora({ ...e, boosts: {} }); const nF = (e.funcionarios || []).length;
  if (opcao === 'aumento') { const novo = Math.max(Math.round((e.salario || lh * 0.4) * 1.15), Math.round(lh * 0.4)); e.salario = novo; }
  else if (opcao === 'bonus') { const v = Math.round(lh * 4); let pago = Math.min(v, Math.floor(e.caixa || 0)); e.caixa -= pago; const falta = v - pago; if (falta > 0) { if ((u.wallet || 0) < falta) { e.caixa += pago; throw new Error(`O bônus custa ${ECO.fmt(v)} (caixa + carteira).`); } u.wallet -= falta; } e.bonusPago = (e.bonusPago || 0) + v; }
  else throw new Error('Opções: aumento ou bonus.');
  delete e.greve; if (e.boosts) delete e.boosts.greve; e.salarioRev = Date.now(); e.lucroRef = EMP.lucroHora(e);
  return { opcao, salario: e.salario, nF };
}

/* ======================= CONCORRÊNCIA + DIPLOMA ======================= */
const MAPA_DIPLOMA = { lanchonete: 'gastronomia', cafeteria: 'gastronomia', padaria: 'gastronomia', pizzaria: 'gastronomia', restaurante: 'gastronomia', hamburgueria: 'gastronomia', sushi: 'gastronomia', sorveteria: 'gastronomia', acougue: 'gastronomia', oficina: 'mecanica', autoescola: 'mecanica', transportadora: 'mecanica', cinema: 'artes', boate: 'artes', estudio: 'artes', emissora: 'artes', estadio: 'artes', loja: 'design', salao: 'design', barbearia: 'design', tatuagem: 'design', floricultura: 'design', academia: 'edfisica', escola: 'licenciatura', livraria: 'licenciatura', startup: 'programacao', lanhouse: 'programacao', bigtech: 'dados', telefonia: 'seguranca', hospital: 'medicina', laboratorio: 'medicina', farmacia: 'enfermagem', clinica: 'odontologia', petshop: 'veterinaria', banco: 'economia', cooperativa: 'contabilidade', seguradora: 'contabilidade', mercadinho: 'administracao', shopping: 'administracao', hotel: 'administracao', agencia: 'administracao', parque: 'administracao', lavanderia: 'administracao', bar: 'administracao', construtora: 'engenharia', fabrica: 'engenharia', usina: 'engenharia', mineradora: 'engenharia', petroleira: 'engenharia', espacial: 'engenharia', aerea: 'aviacao' };
export const diplomaDoRamo = (tipo) => MAPA_DIPLOMA[tipo] || 'mba';
export function atualizarMercado(econ) {
  const por = {}; for (const u of Object.values(econ.users || {})) { const e = u?.empresa; if (!e || !EMP.TIPOS[e.tipo]) continue; (por[e.tipo] = por[e.tipo] || []).push(e); }
  for (const [id, u] of Object.entries(econ.users || {})) { for (const e of EMP.todasDe(u)) { const c = diplomaDoRamo(e.tipo); const tem = !!(u.diplomas?.[c] || u.diplomas?.mba); if (!!e.formado !== tem) e.formado = tem; } void id; }
  const M = {}; for (const [t, l] of Object.entries(por)) { const lider = l.reduce((a, b) => ((b.nivel || 1) * 10 + (b.notaMedia || 0) > (a.nivel || 1) * 10 + (a.notaMedia || 0) ? b : a)); M[t] = { n: l.length, lider: lider.nome }; }
  global.__astaConcorr = M; return M;
}
export function multConcorrencia(e) {
  const M = global.__astaConcorr?.[e?.tipo]; let m = 1; if (M && M.n > 1) { m = Math.max(0.75, 1 / (1 + 0.04 * (M.n - 1))); if (M.lider === e.nome) m *= 1.08; }
  if (e?.formado) m *= 1.1; return m;
}
global.__astaMultEmp = multConcorrencia;

/* ======================= CAIXA E DIVIDENDO ======================= */
export function porNoCaixa(u, valor) {
  /* v10.99: o que o dono põe no caixa fica guardado como "aporte": não paga imposto na coleta e não trava o lucro */
  const e = EMP.atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  const v = Math.min(Math.floor(valor), Math.floor(Number(u.wallet) || 0)); if (!(v > 0)) throw new Error('Sem saldo na carteira.');
  u.wallet -= v; e.caixa = (Number(e.caixa) || 0) + v; e.aporte = (Number(e.aporte) || 0) + v; return { v, caixa: e.caixa, aporte: e.aporte };
}
export function tirarDoCaixa(u, valor) {
  /* tira primeiro o que o dono pôs (sem taxa). O lucro sai pela coleta normal (.empresa coletar), com imposto */
  const e = EMP.atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  const ap = Math.floor(Math.min(Number(e.aporte) || 0, Number(e.caixa) || 0)); if (!(ap > 0)) throw new Error('Você não pôs dinheiro no caixa. Para pegar o lucro, use coletar.');
  const v = Math.min(Math.floor(valor), ap); if (!(v > 0)) throw new Error('Diga um valor maior que zero.');
  e.caixa -= v; e.aporte = ap - v; u.wallet = (Number(u.wallet) || 0) + v; e.retiradas = (e.retiradas || 0) + v; return { v, taxa: 0, liquido: v, caixa: e.caixa };
}
export function dividendoExtra(econ, u, valor) {
  const e = EMP.atualizar(u.empresa); if (!e?.acoes) throw new Error('Sua empresa não está na bolsa (não tem cotistas).'); if (!Object.values(e.acoes.donos || {}).some(q => q > 0)) throw new Error('Ninguém tem cotas da sua empresa ainda, então não há para quem pagar.'); const v = Math.min(Math.floor(valor), Math.floor(e.caixa || 0) + Math.floor(Number(u.wallet) || 0)); if (!(v > 0)) throw new Error('Sem dinheiro para pagar o dividendo.');
  const doCx = Math.min(v, Math.floor(e.caixa || 0)); e.caixa -= doCx; u.wallet -= v - doCx;
  const r = EMP.pagarDividendos(e, v * 100 / Math.max(1, Object.entries(e.acoes.donos || {}).reduce((a, [, q]) => a + q, 0)), econ); // reparte v inteiro entre os cotistas
  const sobra = v - (r?.total || 0); if (sobra > 0) e.caixa += sobra; e.acoes.preco = EMP.precoCota(e) * 1.03;
  return { pago: r?.total || 0, pessoas: (r?.pagos || []).length };
}

/* ======================= RELÓGIO ======================= */
let INI = false;
export function iniciar() {
  if (INI) return; INI = true;
  const rodar = async () => {
    try {
      const DB = await import('../../utils/database.js'); const econ = DB.loadEconomy();
      atualizarMercado(econ); const av = [...fecharVencidas(econ), ...checarGreves(econ)]; try { const BE = await import('./bolsaEmp.js'); av.push(...BE.tick(econ)); } catch (e) { console.error('[BOLSA EMP]', e.message); }
      DB.saveEconomy(econ);
      const sock = global.__nazunaSock; if (sock?.user && av.length) for (const [id, t] of av.slice(0, 30)) { try { await sock.sendMessage(id, { text: t }); } catch { } await new Promise(r => setTimeout(r, 1500)); }
    } catch (e) { console.error('[EXTRAS EMP]', e.message); }
  };
  setTimeout(rodar, 20e3); setInterval(rodar, 60e3).unref?.();
}
