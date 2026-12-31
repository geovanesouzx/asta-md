/**
 * ★彡 ASTA MD 彡★ — EMPRESAS DOS JOGADORES
 * Abra uma empresa, ela gera lucro por hora (fica no caixa até você coletar — até 24h acumuladas).
 * Melhore de nível para lucrar mais. Contrate outros jogadores: cada funcionário aumenta o lucro em 12%
 * e recebe 6% do que for coletado. Pode vender a empresa (volta metade do que investiu).
 */
import * as ECO from './economiaPro.js';
import * as TES from './tesouro.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/* ===== regras da bolsa (o dono muda no painel › Empresas e bancos) ===== */
const F_CFG_EMP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'database', 'economia', 'empresas-config.json');
export const PADRAO_EMP = { ipoBancoMin: 100000000, ipoBancoInflacao: false, ipoOutrasLiberado: true,
  impostoLigado: true, impostoEmpresaPct: 10, impostoBancoPct: 15, alvaraDiaPct: 0.2,
  creditoBancos: true, reservaPct: 50, multJurosMin: 0.5, multJurosMax: 2,   // bancos de jogador emprestam (até 50% dos depósitos + o caixa)
  capDepositosMult: 1, // multiplica o limite de depósitos de todos os bancos
  fgcLigado: true, fgcTaxaDiaPct: 0.02, fgcLimite: 100000000,                  // fundo garantidor: os bancos pagam, e se quebrarem cada cliente recebe até o limite
  taxaMercadoCotasPct: 2, taxaVendaEmpresaPct: 5,
  taxaDivulgarBase: 50000, taxaDivulgarGrupo: 5000, divulgarHoras: 6, divulgarMaxGrupos: 40 }; // divulgar vagas em todos os grupos: paga ao ASTABANK // imposto sobre o lucro (retido na coleta) + alvará diário sobre o valor da empresa
const F_IMP_EMP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'database', 'economia', 'imposto-empresas.json');
export const estadoImpostoEmp = () => { try { return { arrecadado: 0, empresas: 0, bancos: 0, ultimos: [], ...JSON.parse(fs.readFileSync(F_IMP_EMP, 'utf-8')) }; } catch { return { arrecadado: 0, empresas: 0, bancos: 0, ultimos: [] }; } };
/* v10.99.2: o gestor coleta a cada segundo. Para não gravar arquivo a cada coleta, os registros do tesouro e do
   imposto ficam num lote e são gravados juntos (somados por empresa) uma vez por minuto. */
let LOTE = null;
export function abrirLote() { if (!LOTE) LOTE = { imp: new Map(), tes: new Map() }; }
export function gravarLote() {
  const L = LOTE; LOTE = null; if (!L) return;
  for (const [, [e, v]] of L.imp) registrarImpostoEmp(e, v);
  for (const [k, v] of L.tes) { const [tipo, d] = JSON.parse(k); try { TES.registrar(tipo, v, d); } catch { } }
}
const regTes = (tipo, v, d) => { if (!LOTE) { try { TES.registrar(tipo, v, d); } catch { } return; } const k = JSON.stringify([tipo, d]); LOTE.tes.set(k, (LOTE.tes.get(k) || 0) + v); };
const regImp = (e, v) => { if (!LOTE) return registrarImpostoEmp(e, v); const k = e.nome + '|' + e.tipo, x = LOTE.imp.get(k); if (x) x[1] += v; else LOTE.imp.set(k, [e, v]); };
function registrarImpostoEmp(e, valor) { if (!(valor > 0)) return; const st = estadoImpostoEmp(); st.arrecadado += valor; if (ehBanco(e)) st.bancos += valor; else st.empresas += valor; st.ultimos = [{ t: Date.now(), nome: e.nome, tipo: e.tipo, valor }, ...st.ultimos].slice(0, 60); try { fs.writeFileSync(F_IMP_EMP, JSON.stringify(st)); } catch { } }
/** imposto que a empresa deve agora (alvará acumulado + o que ficou para trás). O imposto sobre o lucro é cobrado na coleta. */
export function alvaraDevido(e, agora = Date.now()) {
  const c = cfgEmp(); if (!c.impostoLigado || !e) return Math.floor(e?.impostoDevido || 0);
  const desde = e.ultimoAlvara || e.desde || agora; const dias = Math.max(0, (agora - desde) / 864e5);
  return Math.floor((e.impostoDevido || 0) + valorEmpresa(e) * c.alvaraDiaPct / 100 * dias);
}
/** paga na hora o imposto/alvará que a empresa deve (da carteira do dono) */
export function pagarImpostoEmp(u, econ) {
  const e = u.empresa; if (!e) throw new Error('Você não tem empresa.'); const v = alvaraDevido(e); if (!(v > 0)) return 0;
  if ((Number(u.wallet) || 0) < v) throw new Error(`O imposto da empresa está em ${ECO.fmt(v)} — você tem ${ECO.fmt(u.wallet)}.`);
  u.wallet -= v; e.impostoDevido = 0; e.ultimoAlvara = Date.now(); e.impostoPago = (e.impostoPago || 0) + v; registrarImpostoEmp(e, v); if (econ) econ.treasury = (Number(econ.treasury) || 0) + v; return v;
}
export const aliquota = (e) => { const c = cfgEmp(); const desc = (e?.descGestor > 0 && e.bonusGestorAte > Date.now()) ? Math.min(0.9, e.descGestor) : 0; return c.impostoLigado ? (ehBanco(e) ? c.impostoBancoPct : c.impostoEmpresaPct) * (1 - desc) : 0; };
export const cfgEmp = () => { try { const j = JSON.parse(fs.readFileSync(F_CFG_EMP, 'utf-8')); if (j.fgcLimite === 1000000) j.fgcLimite = PADRAO_EMP.fgcLimite; /* limite antigo era baixo demais */ return { ...PADRAO_EMP, ...j }; } catch { return { ...PADRAO_EMP }; } };
export function salvarCfgEmp(p) { const a = cfgEmp(); for (const [k, v] of Object.entries(p || {})) if (k in PADRAO_EMP) a[k] = v; try { fs.mkdirSync(path.dirname(F_CFG_EMP), { recursive: true }); fs.writeFileSync(F_CFG_EMP, JSON.stringify(a, null, 2)); } catch { } return a; }
/** quanto o dono do banco precisa ter para colocar o banco na bolsa */
export const minimoIpoBanco = () => { const c = cfgEmp(); return Math.round(c.ipoBancoMin * (c.ipoBancoInflacao ? ECO.indice() : 1)); };
/** pode abrir capital? devolve null ou o motivo */
export function podeAbrirCapital(u) {
  const e = u?.empresa; if (!e) return 'Você não tem empresa.';
  if (e.foraDaBolsa) return `A ${e.nome} foi tirada da bolsa pelo dono do bot e não pode voltar por enquanto.`;
  if (ehBanco(e)) { const min = minimoIpoBanco(), tem = ECO.patrimonio(u); if (tem < min) return `Para colocar o banco na bolsa você precisa ter mais de *${ECO.fmt(min)}* de patrimônio (carteira, banco, investimentos e caixa). Você tem ${ECO.fmt(tem)}.`; return null; }
  if (!cfgEmp().ipoOutrasLiberado) return 'Por enquanto só *bancos* podem entrar na bolsa (regra do dono).';
  return null;
}

// P = produto que os outros compram no estabelecimento: [chave, nome, emoji, preço base, efeito] (efeitos em consumo.js)
const P = (k, nome, emoji, preco, ef) => ({ k, nome, emoji, preco, ef });
export const TIPOS = {
  lanchonete: { nome: 'Lanchonete', emoji: '🍔', custo: 50000, lucroHora: 1200, produtos: [P('xburguer', 'X-burguer', '🍔', 700, { tipo: 'salario', v: 12, min: 45 }), P('batata', 'Batata frita', '🍟', 400, { tipo: 'salario', v: 8, min: 30 })] },
  cafeteria: { nome: 'Cafeteria', emoji: '☕', custo: 80000, lucroHora: 1600, produtos: [P('cafe', 'Café', '☕', 300, { tipo: 'salario', v: 10, min: 30 }), P('cappuccino', 'Cappuccino', '🥛', 600, { tipo: 'salario', v: 15, min: 45 }), P('bolo', 'Fatia de bolo', '🍰', 450, { tipo: 'xp', v: 2 })] },
  padaria: { nome: 'Padaria', emoji: '🥖', custo: 100000, lucroHora: 2000, produtos: [P('pao', 'Pão na chapa', '🥖', 200, { tipo: 'salario', v: 8, min: 30 }), P('sonho', 'Sonho', '🥯', 250, { tipo: 'xp', v: 1 })] },
  loja: { nome: 'Loja de roupas', emoji: '👕', custo: 200000, lucroHora: 4000, produtos: [P('roupa', 'Roupa nova', '👔', 2000, { tipo: 'score', v: 2 })] },
  salao: { nome: 'Salão de beleza', emoji: '💇', custo: 250000, lucroHora: 4600, produtos: [P('corte', 'Corte de cabelo', '✂️', 1200, { tipo: 'score', v: 3 }), P('spa', 'Dia de spa', '🧖', 4000, { tipo: 'descanso', v: 25, min: 120 })] },
  bar: { nome: 'Bar', emoji: '🍺', custo: 300000, lucroHora: 5500, produtos: [P('cerveja', 'Cerveja', '🍺', 500, { tipo: 'sorte', v: 5, min: 60 }), P('drink', 'Drink da casa', '🍹', 1000, { tipo: 'sorte', v: 8, min: 60 })] },
  academia: { nome: 'Academia', emoji: '🏋️', custo: 400000, lucroHora: 7000, produtos: [P('treino', 'Treino', '🏋️', 800, { tipo: 'descanso', v: 20, min: 120 }), P('personal', 'Aula com personal', '💪', 2500, { tipo: 'descanso', v: 35, min: 180 })] },
  oficina: { nome: 'Oficina mecânica', emoji: '🔧', custo: 500000, lucroHora: 9000 },
  farmacia: { nome: 'Farmácia', emoji: '💊', custo: 600000, lucroHora: 10000, produtos: [P('energetico', 'Energético', '🥤', 1200, { tipo: 'energia' }), P('vitamina', 'Vitamina', '💊', 700, { tipo: 'descanso', v: 15, min: 120 })] },
  pizzaria: { nome: 'Pizzaria', emoji: '🍕', custo: 700000, lucroHora: 11500, produtos: [P('pizza', 'Pizza', '🍕', 1500, { tipo: 'salario', v: 20, min: 60 }), P('rodizio', 'Rodízio', '🍕', 4000, { tipo: 'salario', v: 25, min: 120 })] },
  cinema: { nome: 'Cinema', emoji: '🎬', custo: 800000, lucroHora: 12500, produtos: [P('ingresso', 'Ingresso', '🎟️', 600, { tipo: 'xp', v: 3 }), P('combo', 'Combo pipoca', '🍿', 900, { tipo: 'salario', v: 5, min: 60 })] },
  livraria: { nome: 'Livraria', emoji: '📚', custo: 900000, lucroHora: 13500, produtos: [P('livro', 'Livro', '📘', 1500, { tipo: 'xp', v: 5 }), P('apostila', 'Apostila', '📗', 4000, { tipo: 'xp', v: 12 })] },
  restaurante: { nome: 'Restaurante', emoji: '🍝', custo: 1200000, lucroHora: 19000, produtos: [P('executivo', 'Prato executivo', '🍝', 3000, { tipo: 'salario', v: 25, min: 90 })] },
  boate: { nome: 'Boate (casa noturna)', emoji: '🪩', custo: 1500000, lucroHora: 23000, produtos: [P('entrada', 'Entrada VIP', '🎫', 2500, { tipo: 'sorte', v: 10, min: 90 }), P('camarote', 'Camarote', '🍾', 8000, { tipo: 'sorte', v: 15, min: 120 })] },
  escola: { nome: 'Escola', emoji: '🏫', custo: 1800000, lucroHora: 26000, produtos: [P('aula', 'Aula particular', '🧑‍🏫', 1500, { tipo: 'xp', v: 8 }), P('curso', 'Curso intensivo', '🎓', 6000, { tipo: 'xp', v: 25 })] },
  transportadora: { nome: 'Transportadora', emoji: '🚚', custo: 2000000, lucroHora: 30000 },
  hotel: { nome: 'Hotel', emoji: '🏨', custo: 2500000, lucroHora: 35000, produtos: [P('diaria', 'Diária', '🛏️', 3000, { tipo: 'energia' }), P('suite', 'Suíte presidencial', '🏰', 12000, { tipo: 'descanso', v: 40, min: 180 })] },
  mercadinho: { nome: 'Supermercado', emoji: '🛒', custo: 2800000, lucroHora: 38000, produtos: [P('cesta', 'Cesta básica', '🧺', 1200, { tipo: 'salario', v: 10, min: 120 })] },
  startup: { nome: 'Startup de tecnologia', emoji: '💻', custo: 3000000, lucroHora: 42000 },
  cooperativa: { nome: 'Cooperativa de crédito', emoji: '🤝', custo: 5000000, lucroHora: 60000, banco: true },
  hospital: { nome: 'Hospital', emoji: '🏥', custo: 8000000, lucroHora: 100000, produtos: [P('consulta', 'Consulta', '🩺', 2000, { tipo: 'energia' }), P('checkup', 'Check-up completo', '🧬', 7000, { tipo: 'descanso', v: 30, min: 240 })] },
  fabrica: { nome: 'Fábrica', emoji: '🏭', custo: 10000000, lucroHora: 125000 },
  construtora: { nome: 'Construtora', emoji: '🏗️', custo: 25000000, lucroHora: 290000 },
  banco: { nome: 'Banco', emoji: '🏦', custo: 50000000, lucroHora: 520000, banco: true },
  mineradora: { nome: 'Mineradora', emoji: '⛏️', custo: 60000000, lucroHora: 640000 },
  petroleira: { nome: 'Petroleira', emoji: '🛢️', custo: 250000000, lucroHora: 2300000 },
  // ---- novos tipos (v10.78) ----
  sorveteria: { nome: 'Sorveteria', emoji: '🍦', custo: 40000, lucroHora: 1000, esp: 'dia', produtos: [P('sorvete', 'Sorvete', '🍦', 300, { tipo: 'descanso', v: 8, min: 45 }), P('acai', 'Açaí', '🍇', 600, { tipo: 'salario', v: 8, min: 45 })] },
  acougue: { nome: 'Açougue', emoji: '🥩', custo: 90000, lucroHora: 1800, esp: 'fds', produtos: [P('churrasco', 'Kit churrasco', '🍖', 2000, { tipo: 'sorte', v: 6, min: 90 })] },
  petshop: { nome: 'Pet shop', emoji: '🐾', custo: 120000, lucroHora: 2300, esp: 'fiel', produtos: [P('banho', 'Banho e tosa', '🛁', 800, { tipo: 'score', v: 2 }), P('racao', 'Ração premium', '🦴', 1500, { tipo: 'xp', v: 3 })] },
  floricultura: { nome: 'Floricultura', emoji: '💐', custo: 150000, lucroHora: 2800, esp: 'fds', produtos: [P('buque', 'Buquê', '💐', 1000, { tipo: 'score', v: 3 })] },
  lavanderia: { nome: 'Lavanderia', emoji: '🧺', custo: 180000, lucroHora: 3300, esp: 'estavel' },
  hamburgueria: { nome: 'Hamburgueria artesanal', emoji: '🍔', custo: 220000, lucroHora: 4200, esp: 'noite', produtos: [P('smash', 'Smash burger', '🍔', 1100, { tipo: 'salario', v: 14, min: 60 }), P('milkshake', 'Milkshake', '🥤', 700, { tipo: 'descanso', v: 10, min: 60 })] },
  sushi: { nome: 'Restaurante japonês', emoji: '🍣', custo: 350000, lucroHora: 6200, esp: 'noite', produtos: [P('combinado', 'Combinado', '🍣', 2200, { tipo: 'salario', v: 18, min: 90 }), P('temaki', 'Temaki', '🍙', 900, { tipo: 'xp', v: 3 })] },
  barbearia: { nome: 'Barbearia', emoji: '💈', custo: 160000, lucroHora: 3000, esp: 'fiel', produtos: [P('barba', 'Corte + barba', '💈', 900, { tipo: 'score', v: 3 })] },
  tatuagem: { nome: 'Estúdio de tatuagem', emoji: '🖋️', custo: 450000, lucroHora: 7600, esp: 'fiel', produtos: [P('tattoo', 'Tatuagem', '🖋️', 5000, { tipo: 'score', v: 6 })] },
  lanhouse: { nome: 'Lan house gamer', emoji: '🎮', custo: 300000, lucroHora: 5400, esp: 'noite', produtos: [P('hora', '1 hora de jogo', '🎮', 400, { tipo: 'sorte', v: 4, min: 60 }), P('torneio', 'Torneio', '🏆', 2500, { tipo: 'xp', v: 8 })] },
  estudio: { nome: 'Estúdio de música', emoji: '🎙️', custo: 650000, lucroHora: 10800, esp: 'noite', produtos: [P('gravacao', 'Gravação', '🎙️', 3500, { tipo: 'xp', v: 10 })] },
  autoescola: { nome: 'Autoescola', emoji: '🚗', custo: 750000, lucroHora: 12000, esp: 'dia', produtos: [P('aulacarro', 'Aula de direção', '🚗', 2000, { tipo: 'xp', v: 6 })] },
  clinica: { nome: 'Clínica odontológica', emoji: '🦷', custo: 1000000, lucroHora: 16000, esp: 'estavel', produtos: [P('limpeza', 'Limpeza', '🦷', 1800, { tipo: 'score', v: 4 }), P('clareamento', 'Clareamento', '✨', 6000, { tipo: 'score', v: 8 })] },
  agencia: { nome: 'Agência de viagens', emoji: '✈️', custo: 1300000, lucroHora: 20000, esp: 'fds', produtos: [P('pacote', 'Pacote de viagem', '🏝️', 9000, { tipo: 'descanso', v: 45, min: 240 })] },
  parque: { nome: 'Parque de diversões', emoji: '🎡', custo: 2200000, lucroHora: 32000, esp: 'fds', produtos: [P('passaporte', 'Passaporte', '🎢', 2500, { tipo: 'sorte', v: 12, min: 120 })] },
  estadio: { nome: 'Arena de eventos', emoji: '🏟️', custo: 4000000, lucroHora: 52000, esp: 'eventos', produtos: [P('show', 'Ingresso de show', '🎤', 4000, { tipo: 'sorte', v: 14, min: 120 })] },
  emissora: { nome: 'Emissora de TV', emoji: '📺', custo: 6000000, lucroHora: 76000, esp: 'eventos' },
  telefonia: { nome: 'Operadora de telefonia', emoji: '📶', custo: 9000000, lucroHora: 112000, esp: 'estavel', produtos: [P('plano', 'Plano de celular', '📱', 3000, { tipo: 'energia' })] },
  laboratorio: { nome: 'Laboratório farmacêutico', emoji: '🧪', custo: 14000000, lucroHora: 170000, esp: 'tech' },
  shopping: { nome: 'Shopping center', emoji: '🏬', custo: 18000000, lucroHora: 215000, esp: 'fds' },
  usina: { nome: 'Usina de energia solar', emoji: '☀️', custo: 30000000, lucroHora: 340000, esp: 'dia' },
  aerea: { nome: 'Companhia aérea', emoji: '✈️', custo: 80000000, lucroHora: 820000, esp: 'fds' },
  seguradora: { nome: 'Seguradora', emoji: '🛡️', custo: 100000000, lucroHora: 1000000, esp: 'estavel' },
  bigtech: { nome: 'Big tech', emoji: '🤖', custo: 150000000, lucroHora: 1450000, esp: 'tech' },
  espacial: { nome: 'Empresa espacial', emoji: '🚀', custo: 400000000, lucroHora: 3500000, esp: 'tech' }
};
/* especialidade de cada ramo: um bônus que muda com a hora, o dia ou o tamanho */
export const ESPECIALIDADES = {
  noite: { nome: 'Movimento à noite', desc: '+20% de lucro das 18h às 2h' },
  dia: { nome: 'Movimento de dia', desc: '+15% de lucro das 9h às 17h' },
  fds: { nome: 'Fim de semana cheio', desc: '+25% de lucro no sábado e no domingo' },
  fiel: { nome: 'Clientela fiel', desc: '+1% de lucro por dia aberta (até +20%)' },
  estavel: { nome: 'Receita estável', desc: '+8% de lucro sempre e não sofre com crise' },
  eventos: { nome: 'Eventos lotados', desc: 'eventos rendem o dobro' },
  tech: { nome: 'Escala tecnológica', desc: '+1% de lucro por nível acima do 10' }
};
const ESP_PADRAO = { lanchonete: 'noite', pizzaria: 'noite', bar: 'noite', boate: 'noite', cafeteria: 'dia', padaria: 'dia', escola: 'dia', loja: 'fds', cinema: 'fds', restaurante: 'fds', hotel: 'fds', salao: 'fiel', academia: 'fiel', livraria: 'fiel', farmacia: 'estavel', mercadinho: 'estavel', hospital: 'estavel', oficina: 'estavel', transportadora: 'estavel', startup: 'tech', fabrica: 'tech', construtora: 'estavel', mineradora: 'estavel', petroleira: 'estavel' };
for (const [k, v] of Object.entries(ESP_PADRAO)) if (TIPOS[k] && !TIPOS[k].esp) TIPOS[k].esp = v;
export function multEspecial(e, agora = new Date()) {
  const esp = TIPOS[e?.tipo]?.esp; if (!esp) return 1;
  const h = Number(agora.toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' })) % 24; const dS = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })).getDay();
  if (esp === 'noite') return (h >= 18 || h < 2) ? 1.2 : 1;
  if (esp === 'dia') return (h >= 9 && h < 17) ? 1.15 : 1;
  if (esp === 'fds') return (dS === 0 || dS === 6) ? 1.25 : 1;
  if (esp === 'fiel') return 1 + Math.min(0.2, Math.floor((Date.now() - (e.desde || Date.now())) / 864e5) * 0.01);
  if (esp === 'estavel') return 1.08;
  if (esp === 'tech') return 1 + Math.max(0, (e.nivel || 1) - 10) * 0.01;
  return 1;
}
/* bônus temporários (promoção, campanha, parceria) */
export function multBoost(e) { const ag = Date.now(); let m = 1; for (const b of Object.values(e?.boosts || {})) if (b.ate > ag) m *= 1 + b.pct; return m; }
export const NIVEL_MAX = 50, ACUMULA_HORAS = 24, BONUS_FUNC = 0.12, SALARIO_FUNC = 0.06;
/* ===== porte da empresa (sobe com o nível) ===== */
export const PORTES = [[1, 'Pequena', '🌱'], [11, 'Média', '🏬'], [21, 'Grande', '🏙️'], [31, 'Corporação', '🌐'], [41, 'Império', '👑']];
export const porte = (n) => { let p = PORTES[0]; for (const x of PORTES) if ((n || 1) >= x[0]) p = x; return { nome: p[1], emoji: p[2] }; };
/* ===== aprimoramentos: melhorias compradas à parte, cada uma com vários níveis ===== */
export const APRIMORAMENTOS = {
  marketing: { nome: 'Marketing', emoji: '📣', desc: '+6% de lucro por nível', max: 10, base: 0.3 },
  automacao: { nome: 'Automação', emoji: '🤖', desc: '+8% de lucro por nível (precisa nível 5)', max: 10, base: 0.5, nivelMin: 5 },
  cofre: { nome: 'Cofre', emoji: '🗄️', desc: '+12 h de lucro guardado antes de coletar, por nível', max: 10, base: 0.25 },
  seguranca: { nome: 'Segurança', emoji: '🛡️', desc: '−15% de chance e de prejuízo nos imprevistos, por nível', max: 5, base: 0.2 },
  armazem: { nome: 'Armazém', emoji: '📦', desc: '+250 de estoque por nível', max: 10, base: 0.15, so: 'estab' },
  cofreForte: { nome: 'Cofre-forte', emoji: '🏦', desc: '+60% no limite de depósitos, por nível', max: 15, base: 0.4, so: 'banco' },
  agencias: { nome: 'Agências', emoji: '🏢', desc: '+10% de lucro e +2 vagas de funcionário, por nível', max: 10, base: 0.35, so: 'banco' },
  mesaCredito: { nome: 'Mesa de crédito', emoji: '💳', desc: '+8 pontos no quanto dos depósitos o banco pode emprestar, por nível', max: 5, base: 0.3, so: 'banco' }
};
export const apr = (e, k) => Math.max(0, Number(e?.aprimoramentos?.[k]) || 0);
export const aprimoramentosDe = (e) => Object.entries(APRIMORAMENTOS).filter(([, a]) => !a.so || (a.so === 'banco' ? !!TIPOS[e?.tipo]?.banco : !!TIPOS[e?.tipo]?.produtos?.length));
export const custoAprimorar = (e, k) => { const a = APRIMORAMENTOS[k]; const n = apr(e, k); return Math.round(TIPOS[e.tipo].custo * (() => { try { return ECO.indice(); } catch { return 1; } })() * a.base * Math.pow(n + 1, 1.6) * (1 + (e.nivel || 1) * 0.08)); };
/** subir vários níveis de uma vez: soma o preço de cada nível e cobra uma taxa de urgência (+15% por nível extra, até +150%) */
export const taxaUrgencia = (n) => Math.min(1.5, 0.15 * Math.max(0, n - 1));
export function orcarNiveis(e, n) {
  const x = { ...e }; let base = 0, q = 0; const quer = Math.max(1, Math.floor(n) || 1);
  while (q < quer && (x.nivel || 1) < NIVEL_MAX) { base += custoMelhoria(x); x.nivel = (x.nivel || 1) + 1; q++; }
  return { qtd: q, base, taxa: Math.round(base * taxaUrgencia(q)), total: Math.round(base * (1 + taxaUrgencia(q))), ate: x.nivel };
}
export function melhorarVarios(u, n) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  if (e.nivel >= NIVEL_MAX) throw new Error('Sua empresa já está no nível máximo.');
  const o = orcarNiveis(e, n); if ((Number(u.wallet) || 0) < o.total) throw new Error(`Subir ${o.qtd} nível(is) (até o ${o.ate}) custa ${ECO.fmt(o.total)} (${ECO.fmt(o.base)} + taxa de urgência ${ECO.fmt(o.taxa)}) — você tem ${ECO.fmt(u.wallet)}.`);
  u.wallet -= o.total; const de = e.nivel; e.nivel = o.ate; e.investido = (e.investido || 0) + o.total; return { e, de, ...o };
}
export function orcarAprimorar(e, k, n) {
  const a = APRIMORAMENTOS[k]; const x = { ...e, aprimoramentos: { ...(e.aprimoramentos || {}) } }; let base = 0, q = 0; const quer = Math.max(1, Math.floor(n) || 1);
  while (q < quer && apr(x, k) < a.max) { base += custoAprimorar(x, k); x.aprimoramentos[k] = apr(x, k) + 1; q++; }
  return { qtd: q, base, taxa: Math.round(base * taxaUrgencia(q)), total: Math.round(base * (1 + taxaUrgencia(q))), ate: apr(x, k) };
}
export function aprimorarVarios(u, k, n) {
  const e = u.empresa; if (!e) throw new Error('Você não tem empresa.'); const a = APRIMORAMENTOS[k];
  if (!a || !aprimoramentosDe(e).some(([x]) => x === k)) throw new Error(`Aprimoramentos da sua empresa: ${aprimoramentosDe(e).map(([x]) => x).join(', ')}.`);
  if (a.nivelMin && (e.nivel || 1) < a.nivelMin) throw new Error(`${a.nome} precisa da empresa no nível ${a.nivelMin}.`);
  if (apr(e, k) >= a.max) throw new Error(`${a.nome} já está no máximo (${a.max}).`);
  const o = orcarAprimorar(e, k, n); if ((Number(u.wallet) || 0) < o.total) throw new Error(`${a.nome} +${o.qtd} (até o nível ${o.ate}) custa ${ECO.fmt(o.total)} (${ECO.fmt(o.base)} + taxa de urgência ${ECO.fmt(o.taxa)}) — você tem ${ECO.fmt(u.wallet)}.`);
  atualizar(e); u.wallet -= o.total; e.investido = (e.investido || 0) + o.total; e.aprimoramentos = { ...(e.aprimoramentos || {}), [k]: o.ate }; return { a, nivel: o.ate, preco: o.total, e, ...o };
}
export function aprimorar(u, k) {
  const e = u.empresa; if (!e) throw new Error('Você não tem empresa.'); const a = APRIMORAMENTOS[k];
  if (!a || !aprimoramentosDe(e).some(([x]) => x === k)) throw new Error(`Aprimoramentos da sua empresa: ${aprimoramentosDe(e).map(([x]) => x).join(', ')}.`);
  if (a.nivelMin && (e.nivel || 1) < a.nivelMin) throw new Error(`${a.nome} precisa da empresa no nível ${a.nivelMin}.`);
  const n = apr(e, k); if (n >= a.max) throw new Error(`${a.nome} já está no máximo (${a.max}).`);
  const p = custoAprimorar(e, k); if ((Number(u.wallet) || 0) < p) throw new Error(`${a.nome} nível ${n + 1} custa ${ECO.fmt(p)} — você tem ${ECO.fmt(u.wallet)}.`);
  atualizar(e); u.wallet -= p; e.investido = (e.investido || 0) + p; e.aprimoramentos = { ...(e.aprimoramentos || {}), [k]: n + 1 }; return { a, nivel: n + 1, preco: p, e };
}
export const horasAcumula = (e) => ACUMULA_HORAS + 12 * apr(e, 'cofre') + ((e?.horasGestor > 0 && e.bonusGestorAte > Date.now()) ? e.horasGestor : 0);
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
export const custo = (t) => Math.round(TIPOS[t].custo * inf());
export const maxFuncionarios = (e) => TIPOS[e?.tipo]?.banco ? 4 + (e?.nivel || 1) * 2 + 2 * apr(e, 'agencias') : 2 + (e?.nivel || 1); // bancos podem ter mais gente
export const custoMelhoria = (e) => Math.round(TIPOS[e.tipo].custo * inf() * e.nivel * 0.8 * (e.nivel >= 10 ? Math.pow(1.12, e.nivel - 9) : 1)); // depois do nível 10 fica bem mais caro
export const lucroHora = (e) => Math.round(TIPOS[e.tipo].lucroHora * inf() * (1 + 0.35 * (e.nivel - 1) + 0.15 * Math.max(0, e.nivel - 10)) * (1 + 0.06 * apr(e, 'marketing') + 0.08 * apr(e, 'automacao') + 0.1 * apr(e, 'agencias')) * (1 + bonusEquipe(e)) * (global.__astaEventoMult?.salario || 1) * (global.__astaEventoMult?.lucro || 1) * (global.__astaCidLucro?.(e) || 1) * multEspecial(e) * multBoost(e) * (global.__astaMultEmp?.(e) || 1) * (1 + (e.bonusGestor > 0 && e.bonusGestorAte > Date.now() ? e.bonusGestor : 0))); // cidade: franquias, avaliações, imóvel alugado
/** atualiza o caixa com o lucro desde a última vez (até 24 h acumuladas) */
export function atualizar(e) {
  if (!e) return e; const agora = Date.now(); if (TIPOS[e.tipo]?.banco && !e.banco) e.banco = { depositos: {}, juros: 0.2, pagoJuros: 0, ultimo: agora };
  const horas = Math.max(0, (agora - (e.ultimo || agora)) / 36e5);
  /* v10.99: o lucro para de entrar quando o lucro guardado chega no teto, mas nada que já está no caixa é apagado.
     e.aporte = dinheiro que o dono pôs no caixa (não é lucro: não paga imposto e não ocupa o teto) */
  const teto = lucroHora(e) * horasAcumula(e), cx = Number(e.caixa) || 0;
  e.aporte = Math.max(0, Math.min(Number(e.aporte) || 0, Math.max(0, cx)));
  const lucroGuardado = cx - e.aporte; if (lucroGuardado < teto) e.caixa = cx + Math.min(teto - lucroGuardado, lucroHora(e) * horas);
  e.ultimo = agora; return e;
}
export function abrir(u, tipo, nome) {
  if (!TIPOS[tipo]) throw new Error('Tipo de empresa não existe.');
  if (todasDe(u).length >= MAX_EMPRESAS) throw new Error(`Você já tem ${MAX_EMPRESAS} empresas (o máximo). Venda uma para abrir outra.`);
  const p = custo(tipo); if ((Number(u.wallet) || 0) < p) throw new Error(`Abrir ${TIPOS[tipo].nome} custa ${ECO.fmt(p)} — você tem ${ECO.fmt(u.wallet)} na carteira.`);
  u.wallet -= p;
  const nova = { tipo, nome: (nome || `${TIPOS[tipo].nome} de ${u.nomeEmpresaDono || 'você'}`).slice(0, 40), nivel: 1, desde: Date.now(), ultimo: Date.now(), caixa: 0, funcionarios: [], investido: p, coletado: 0 };
  if (TIPOS[tipo].banco) nova.banco = { depositos: {}, juros: 0.2, pagoJuros: 0, ultimo: Date.now() }; // banco já nasce pronto para receber clientes
  if (u.empresa) { nova.sede = u.empresa.sede; u.empresasExtra = [...(u.empresasExtra || []), nova]; nova.__extra = true; return nova; } // 2ª empresa em diante: fica na lista, troque com .empresa trocar
  u.empresa = nova; return u.empresa;
}
/** coleta o caixa: paga os funcionários (6% cada) e o resto vai para o dono */
export function coletar(u, econ) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  const bruto = Math.floor((Number(e.caixa) || 0) - (Number(e.aporte) || 0)); if (bruto <= 0) throw new Error('Não tem lucro para coletar agora. Espere a empresa lucrar.');
  let folha = 0; const pagos = [];
  if (!(e.salario > 0)) for (const fid of e.funcionarios || []) { const fu = econ?.users?.[fid]; if (!fu) continue; const s = Math.floor(bruto * SALARIO_FUNC); fu.wallet = (Number(fu.wallet) || 0) + s; folha += s; pagos.push([fid, s]); } // com salário fixo, paga no .pagarfuncionarios
  if (ehBanco(e)) atualizarBanco(e); // juros dos depositantes saem antes
  let liquido = bruto - folha;
  // imposto: % do lucro (salários descontam) + alvará diário sobre o valor da empresa; o que não couber fica para a próxima coleta
  const pct = aliquota(e), impLucro = Math.floor(liquido * pct / 100), alvara = alvaraDevido(e);
  const devidoTotal = impLucro + alvara, imposto = Math.min(devidoTotal, Math.max(0, liquido));
  e.impostoDevido = devidoTotal - imposto; e.ultimoAlvara = Date.now(); e.impostoPago = (e.impostoPago || 0) + imposto;
  liquido -= imposto; if (econ && imposto > 0) { econ.treasury = (Number(econ.treasury) || 0) + imposto; regImp(e, imposto); regTes('impostoEmpresa', imposto, e.nome); }
  const div = pagarDividendos(e, liquido, econ); liquido -= div.total;
  u.wallet = (Number(u.wallet) || 0) + liquido; e.caixa = Math.max(0, (Number(e.caixa) || 0) - bruto); e.aporte = Math.min(Number(e.aporte) || 0, e.caixa); e.coletado = (e.coletado || 0) + liquido;
  return { bruto, folha, liquido, pagos, dividendos: div, imposto, impLucro, alvara, pct, ficouDevendo: e.impostoDevido };
}
export function melhorar(u) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  if (e.nivel >= NIVEL_MAX) throw new Error('Sua empresa já está no nível máximo.');
  const p = custoMelhoria(e); if ((Number(u.wallet) || 0) < p) throw new Error(`A melhoria para o nível ${e.nivel + 1} custa ${ECO.fmt(p)} — você tem ${ECO.fmt(u.wallet)}.`);
  u.wallet -= p; e.nivel++; e.investido += p; return { e, preco: p };
}
/* ===== EMPREGO: onde a pessoa trabalha, multa de saída, cargos ===== */
export const MAX_EMPRESAS = 5;
export const todasDe = (u) => [u?.empresa, ...(u?.empresasExtra || [])].filter(Boolean);
/* v10.88.4: empresas extras também podem estar na bolsa. Chave de cada empresa na bolsa:
   a principal = id do dono (como sempre); as extras = "id do dono#TICKER". */
export const chaveEmp = (donoId, u, e) => (!e || u?.empresa === e) ? donoId : `${donoId}#${e.acoes?.ticker || e.nome}`;
export const donoIdDe = (k) => String(k || '').split('#')[0];
export function empDaChave(u, k) { const s0 = String(k || ''); const i = s0.indexOf('#'); if (i < 0) return u?.empresa || null; const t = s0.slice(i + 1); return todasDe(u).find(e => (e.acoes?.ticker || e.nome) === t) || null; }
/** depois de mudar empresas de lugar: as chaves do custo das cotas (cotasCusto) acompanham */
export function remapChaves(econ, pares) {
  const ps = pares.filter(([a, b]) => a && b && a !== b); if (!ps.length) return; const tmp = ps.map((_, i) => `__tmp${i}_${Date.now()}`);
  for (const u of Object.values(econ?.users || {})) { const c = u?.cotasCusto; if (!c) continue; ps.forEach(([a], i) => { if (c[a] != null) { c[tmp[i]] = c[a]; delete c[a]; } }); ps.forEach(([, b], i) => { if (c[tmp[i]] != null) { c[b] = (c[b] || 0) + c[tmp[i]]; delete c[tmp[i]]; } }); }
}
const chavesDe = (id, u) => todasDe(u).filter(e => e.acoes).map(e => [e, chaveEmp(id, u, e)]);
/** procura a empresa (de qualquer dono, inclusive as extras) onde fid trabalha */
export function empregoDe(econ, fid) { for (const [did, du] of Object.entries(econ?.users || {})) for (const e of todasDe(du)) if ((e.funcionarios || []).includes(fid)) return { donoId: did, dono: du, e }; return null; }
export const multaSaida = (e) => Math.round(Number(e?.multa) > 0 ? e.multa : Math.max(1000 * inf(), (Number(e?.salario) || 0) * 3, lucroHora(e) * 2));
export const CARGOS_EMP = [
  { k: 'estagiario', nome: 'Estagiário', sal: 0.7, bonus: 0.6 }, { k: 'atendente', nome: 'Atendente', sal: 1, bonus: 1 }, { k: 'supervisor', nome: 'Supervisor', sal: 1.4, bonus: 1.35 },
  { k: 'gerente', nome: 'Gerente', sal: 2, bonus: 1.8 }, { k: 'diretor', nome: 'Diretor', sal: 3, bonus: 2.5 }
];
export const cargoDe = (e, fid) => CARGOS_EMP.find(c => c.k === e?.cargos?.[fid]) || CARGOS_EMP[1];
export function mudarCargo(e, fid, alvo) {
  if (!(e.funcionarios || []).includes(fid)) throw new Error('Essa pessoa não trabalha na sua empresa.');
  const i = CARGOS_EMP.findIndex(c => c.k === cargoDe(e, fid).k); let j;
  if (alvo === '+') j = i + 1; else if (alvo === '-') j = i - 1; else j = CARGOS_EMP.findIndex(c => c.k === alvo || c.nome.toLowerCase() === String(alvo).toLowerCase());
  if (j < 0 || j >= CARGOS_EMP.length) throw new Error(alvo === '+' ? 'Já está no cargo mais alto (Diretor).' : alvo === '-' ? 'Já está no cargo mais baixo (Estagiário).' : `Cargos: ${CARGOS_EMP.map(c => c.nome).join(', ')}.`);
  const de = CARGOS_EMP[i], para = CARGOS_EMP[j]; if (para.k === 'diretor' && (e.funcionarios || []).filter(x => cargoDe(e, x).k === 'diretor' && x !== fid).length >= 1) throw new Error('A empresa já tem um Diretor (só cabe 1).');
  e.cargos = { ...(e.cargos || {}), [fid]: para.k };
  const base = Number(e.salarios?.[fid] ?? e.salario) || 0; if (base > 0) e.salarios = { ...(e.salarios || {}), [fid]: Math.round(base / de.sal * para.sal) };
  return { de, para, salario: e.salarios?.[fid] ?? e.salario };
}
/** bônus de lucro da equipe levando em conta o cargo de cada um */
export const bonusEquipe = (e) => (e?.funcionarios || []).reduce((a, f) => a + BONUS_FUNC * cargoDe(e, f).bonus, 0);
export function contratar(u, fid, fu, econ = null) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  if ((e.funcionarios || []).includes(fid)) throw new Error('Essa pessoa já trabalha na sua empresa.');
  if ((e.funcionarios || []).length >= maxFuncionarios(e)) throw new Error(`Limite de ${maxFuncionarios(e)} funcionário(s) no nível ${e.nivel}. Melhore a empresa para contratar mais.`);
  const atual = econ ? empregoDe(econ, fid) : null;
  if (atual || fu?.empregadoEm) {
    // transferência: a pessoa pediu para mudar (aceitou pagar a multa da empresa antiga)
    if (!atual || !(e.transferencias || []).includes(fid)) throw new Error(`Essa pessoa já trabalha${atual ? ` na ${atual.e.nome}` : ' em outra empresa'}. Ela precisa pedir transferência (botão Me candidatar → Mudar de emprego).`);
    const multa = multaSaida(atual.e); if ((Number(fu?.wallet) || 0) < multa) throw new Error(`A pessoa não tem os ${ECO.fmt(multa)} da multa da ${atual.e.nome}.`);
    fu.wallet -= multa; atual.e.caixa = (atual.e.caixa || 0) + multa; atual.e.funcionarios = atual.e.funcionarios.filter(x => x !== fid); if (atual.e.cargos) delete atual.e.cargos[fid]; if (atual.e.salarios) delete atual.e.salarios[fid];
    e.transferencias = (e.transferencias || []).filter(x => x !== fid); e.__transf = { de: atual.e.nome, donoId: atual.donoId, multa };
  }
  e.funcionarios = [...(e.funcionarios || []), fid]; e.cargos = { ...(e.cargos || {}), [fid]: 'estagiario' }; if (fu) fu.empregadoEm = u.__id || true; return e;
}
export function demitir(u, fid, fu) { const e = u.empresa; if (!e) throw new Error('Você não tem empresa.'); if (!(e.funcionarios || []).includes(fid)) throw new Error('Essa pessoa não trabalha com você.'); e.funcionarios = e.funcionarios.filter(x => x !== fid); if (e.cargos) delete e.cargos[fid]; if (e.salarios) delete e.salarios[fid]; if (fu) delete fu.empregadoEm; return e; }
export function vender(u, econ) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  const devolvido = devolverDepositos(e, econ);
  let recompra = 0; for (const [id, q] of Object.entries(e.acoes?.donos || {})) { const h = econ?.users?.[id]; const v = q * precoCota(e); if (h) { h.wallet = (Number(h.wallet) || 0) + v; recompra += v; } }
  const caixa = Math.floor(e.caixa || 0), valor = Math.floor(e.investido * 0.5) - recompra;
  if (valor + caixa < 0) throw new Error('A empresa não vale o suficiente para recomprar as cotas dos investidores.');
  for (const fid of e.funcionarios || []) { const fu = econ?.users?.[fid]; if (fu) delete fu.empregadoEm; }
  u.wallet = (Number(u.wallet) || 0) + valor + caixa; delete u.empresa; if ((u.empresasExtra || []).length) { u.empresa = u.empresasExtra.shift(); atualizar(u.empresa); } return { valor, caixa, recompra, devolvido, proxima: u.empresa?.nome };
}
export const valorEmpresa = (e) => e ? Math.floor(e.investido * 0.5 + lucroHora(e) * 24 * 10) : 0;

/* ======================= AÇÕES (COTAS) DAS EMPRESAS — bolsa dos jogadores ======================= */
// Cada empresa tem 100 cotas. O dono pode vender até 49 (continua mandando).
// Quem tem cota recebe dividendos a cada coleta, na proporção das cotas.
// Preço de mercado anda no máximo 20% por dia em direção ao valor justo (não despenca nem dispara do nada).
// Vender a cota de volta é para a própria empresa, com o dinheiro do caixa dela (se o caixa não tiver, espera).
export const MAX_PUBLICO = 49, VARIACAO_DIA = 0.2, QUEDA_DIA = 0.1, TAXA_RECOMPRA = 0.05;
export const valorJustoCota = (e) => Math.max(1, Math.floor(valorEmpresa(e) / 100));
/** guarda um ponto no gráfico da empresa: de 20 em 20 min no último dia e de hora em hora até 7 dias (antes só cabia 1 dia e pouco) */
export function ponto(e, preco, forcar = false) {
  const a = e?.acoes; if (!a || !(preco > 0)) return; const t = Date.now(), h = a.hist || (a.hist = []), p = +Number(preco).toFixed(2), u = h.at(-1);
  if (u && !forcar && t - u[0] < 20 * 6e4) return; h.push([t, p]);
  if (h.length > 260 || t - (a.limpoEm || 0) > 6 * 36e5) { a.limpoEm = t; let ult = 0; a.hist = h.filter((x, i) => { if (x[0] < t - 7.2 * 864e5) return false; if (x[0] > t - 864e5 || i === h.length - 1) return true; if (x[0] - ult < 55 * 6e4) return false; ult = x[0]; return true; }).slice(-420); }
}
export function precoCota(e) {
  const a = e?.acoes; if (!a) return valorJustoCota(e);
  const justo = Math.max(1, valorJustoCota(e) * Math.min(1.5, Math.max(0.6, Number(a.sent) || 1)) * (1 + Math.min(0.08, Math.max(-0.08, Number(a.ruido) || 0))) * (1 + (Number(a.ia) || 0))), agora = Date.now();
  if (!a.preco) a.preco = justo;
  const dias = Math.min(5, (agora - (a.atualizado || agora)) / 864e5);
  if (dias > 0.003) { // anda em direção ao valor justo: sobe até 20% e cai até 10% por dia
    const lim = Math.pow(1 + VARIACAO_DIA, dias);
    a.preco = Math.max(a.preco / Math.pow(1 + QUEDA_DIA, dias), Math.min(a.preco * lim, justo));
    a.atualizado = agora;
    ponto(e, a.preco);
  }
  return Math.max(1, Math.round(a.preco));
}
/* histórico de negócios e dividendos (para a bolsa das empresas: volume, dividend yield, últimos negócios) */
export function regNeg(e, tipo, qtd, preco, quem = null) { const a = e?.acoes; if (!a || !(qtd > 0)) return; a.neg = [...(a.neg || []), [Date.now(), tipo, Math.floor(qtd), Math.round(preco), quem]].slice(-60); ponto(e, a.preco || preco); }
export function regDiv(e, porCota) { const a = e?.acoes; if (!a || !(porCota > 0)) return; a.divs = [...(a.divs || []), [Date.now(), Math.round(porCota * 100) / 100]].slice(-80); a.divTotal = (a.divTotal || 0) + porCota; }
export const tickerDe = (e) => e?.acoes?.ticker || null;
export const cotasNoMercado = (e) => Object.values(e?.acoes?.donos || {}).reduce((s, q) => s + q, 0);
export function abrirCapital(u, pct, preco) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.');
  const motivo = podeAbrirCapital(u); if (motivo) throw new Error(motivo);
  pct = Math.floor(pct); if (!(pct >= 1 && pct <= MAX_PUBLICO)) throw new Error(`Você pode vender de 1 a ${MAX_PUBLICO} cotas (de 100). Acima disso perderia o controle da empresa.`);
  const justo = valorJustoCota(e);
  if (!(preco >= justo * 0.5 && preco <= justo * 1.5)) throw new Error(`Preço por cota entre ${ECO.fmt(Math.ceil(justo * 0.5))} e ${ECO.fmt(Math.floor(justo * 1.5))} (valor justo: ${ECO.fmt(justo)}). Isso evita golpe com preço inflado.`);
  const a = e.acoes = e.acoes || { donos: {}, aVenda: 0, preco: 0, hist: [] };
  const jaFora = cotasNoMercado(e) + (a.aVenda || 0);
  if (jaFora + pct > MAX_PUBLICO) throw new Error(`Já tem ${jaFora} cota(s) fora da sua mão. Máximo ${MAX_PUBLICO}.`);
  a.aVenda = (a.aVenda || 0) + pct; a.preco = preco; a.atualizado = Date.now(); a.ipo = a.ipo || Date.now(); ponto(e, preco, true);
  return a;
}
/** compra cotas à venda. Primeira venda (IPO): o dinheiro vai para o dono. Recompradas: vai para o caixa da empresa */
export function comprarCota(comprador, idComprador, donoU, qtd, donoId = null) {
  const e = atualizar(donoId ? empDaChave(donoU, donoId) : donoU.empresa); if (!e?.acoes) throw new Error('Essa empresa não está na bolsa.');
  qtd = Math.floor(qtd); if (!(qtd >= 1)) throw new Error('Quantidade inválida.');
  if (qtd > (e.acoes.aVenda || 0)) throw new Error(`Só tem ${e.acoes.aVenda || 0} cota(s) à venda.`);
  const preco = precoCota(e), total = preco * qtd;
  if ((Number(comprador.wallet) || 0) < total) throw new Error(`${qtd} cota(s) custam ${ECO.fmt(total)} — você tem ${ECO.fmt(comprador.wallet)}.`);
  comprador.wallet -= total;
  const daRecompra = Math.min(qtd, e.acoes.recompradas || 0), doIpo = qtd - daRecompra;
  if (doIpo) donoU.wallet = (Number(donoU.wallet) || 0) + doIpo * preco;
  if (daRecompra) { e.caixa = (e.caixa || 0) + daRecompra * preco; e.acoes.recompradas -= daRecompra; }
  e.acoes.aVenda -= qtd; e.acoes.donos[idComprador] = (e.acoes.donos[idComprador] || 0) + qtd;
  e.acoes.preco = preco * (1 + 0.004 * qtd); // procura sobe o preço um pouquinho
  regNeg(e, 'compra', qtd, preco, idComprador);
  const did = donoId || e.nome;
  comprador.cotasCusto = comprador.cotasCusto || {}; comprador.cotasCusto[did] = (comprador.cotasCusto[did] || 0) + total;
  return { preco, total, e };
}
/** vende de volta para a empresa (caixa dela), com 5% de taxa */
export function venderCota(vendedor, idVendedor, donoU, qtd, donoId = null) {
  const e = atualizar(donoId ? empDaChave(donoU, donoId) : donoU.empresa); const tem = e?.acoes?.donos?.[idVendedor] || 0;
  qtd = Math.floor(qtd); if (!(qtd >= 1) || qtd > tem) throw new Error(`Você tem ${tem} cota(s) dessa empresa.`);
  const preco = precoCota(e), bruto = preco * qtd, liquido = Math.floor(bruto * (1 - TAXA_RECOMPRA));
  if ((e.caixa || 0) < liquido) throw new Error(`A empresa está sem dinheiro em caixa para recomprar agora (caixa ${ECO.fmt(e.caixa)}, precisa ${ECO.fmt(liquido)}). Tente mais tarde, venda menos ou anuncie para outros jogadores: .anunciarcota.`);
  e.caixa -= liquido; vendedor.wallet = (Number(vendedor.wallet) || 0) + liquido;
  const did = donoId || e.nome;
  if (vendedor.cotasCusto?.[did]) { vendedor.cotasCusto[did] *= (tem - qtd) / tem; if (!(vendedor.cotasCusto[did] > 0)) delete vendedor.cotasCusto[did]; }
  e.acoes.donos[idVendedor] = tem - qtd; if (!e.acoes.donos[idVendedor]) delete e.acoes.donos[idVendedor];
  e.acoes.aVenda += qtd; e.acoes.recompradas = (e.acoes.recompradas || 0) + qtd;
  e.acoes.preco = preco * (1 - 0.004 * qtd); regNeg(e, 'venda', qtd, preco, idVendedor);
  return { preco, liquido, e };
}
/** dividendos: parte da coleta vai para quem tem cota (chamado dentro de coletar) */
export function pagarDividendos(e, liquido, econ) {
  const donos = Object.entries(e?.acoes?.donos || {}); if (!donos.length || !(liquido > 0)) return { total: 0, pagos: [] };
  let total = 0; const pagos = []; regDiv(e, liquido / 100); const chDiv = e.acoes.ticker || e.nome;
  for (const [id, q] of donos) { if (id === 'ASTABANK') { const v = Math.floor(liquido * q / 100); if (v > 0 && econ) { econ.treasury = (Number(econ.treasury) || 0) + v; total += v; pagos.push([id, v]); regTes('iaBanco', v, `dividendos da ${e.nome}`); } continue; } const u = econ?.users?.[id]; if (!u) continue; const v = Math.floor(liquido * q / 100); if (v > 0) { u.wallet = (Number(u.wallet) || 0) + v; total += v; pagos.push([id, v]); u.divRecebidos = u.divRecebidos || {}; u.divRecebidos[chDiv] = (u.divRecebidos[chDiv] || 0) + v; } }
  return { total, pagos };
}
/* v10.97: lista das empresas que estão na bolsa, guardada por 2 s (antes cada robô varria todos os jogadores a cada segundo) */
let LISTADAS = { econ: null, t: 0, l: [] };
function listadas(econ) {
  const ag = Date.now(); if (LISTADAS.econ === econ && ag - LISTADAS.t < 2000) return LISTADAS.l;
  const l = []; for (const [did, u] of Object.entries(econ.users || {})) for (const e0 of todasDe(u)) if (e0?.acoes) l.push([did, u, e0]);
  LISTADAS = { econ, t: ag, l }; return l;
}
export function cotasDe(econ, id) {
  const l = [];
  for (const [did, u, e0] of listadas(econ)) { if (!todasDe(u).includes(e0)) continue; const q = e0?.acoes?.donos?.[id]; if (q) { const e = atualizar(e0); l.push({ donoId: chaveEmp(did, u, e0), e, qtd: q, preco: precoCota(e), valor: q * precoCota(e) }); } }
  return l;
}

/* ======================= BANCOS DOS JOGADORES (refeitos na v10.99) =======================
 * Empresas do tipo banco aceitam depósitos de outros jogadores e pagam juros escolhidos pelo dono.
 * Regras para ninguém sair perdendo:
 *  • O dinheiro depositado fica guardado inteiro: o banco nunca empresta nem gasta o dinheiro dos clientes,
 *    então qualquer saque funciona na hora e, se o banco fechar, cada cliente recebe tudo de volta.
 *  • Os depósitos dão ao banco um rendimento de SPREAD_BANCO% ao dia (entra no caixa como lucro).
 *  • Os juros dos clientes saem desse rendimento e têm teto JUROS_MAX (menor que o rendimento), então o banco sempre lucra.
 *  • O crédito do banco sai só do caixa do banco (lucro e o que o dono pôs), nunca dos depósitos. */
export const SPREAD_BANCO = 0.4, JUROS_MAX = 0.3;
export const ehBanco = (e) => !!(e && TIPOS[e.tipo]?.banco);
/** limite de depósitos: cresce com o nível (60 + 30 dias de lucro por nível) e com o cofre-forte (+60% cada) */
export const capacidadeBanco = (e) => Math.floor(lucroHora(e) * 24 * (60 + 30 * (e.nivel || 1)) * (1 + 0.6 * apr(e, 'cofreForte')) * (Number(cfgEmp().capDepositosMult) || 1));
export function atualizarBanco(e) {
  if (!ehBanco(e)) return e; const b = e.banco = e.banco || { depositos: {}, juros: 0.2, pagoJuros: 0, ultimo: Date.now() };
  if (b.juros > JUROS_MAX) b.juros = JUROS_MAX; b.semLiquidez = false; b.emprestado = 0; b.perdas = 0;
  const dias = (Date.now() - (b.ultimo || Date.now())) / 864e5; b.ultimo = Date.now();
  if (dias <= 0.0005) return e;
  atualizar(e); const tot = totalDepositos(e); if (!(tot > 0)) return e;
  const receita = tot * SPREAD_BANCO / 100 * dias; e.caixa = (Number(e.caixa) || 0) + receita; b.receita = (b.receita || 0) + receita;
  const devido = tot * (b.juros || 0) / 100 * dias; if (!(devido > 0)) return e;
  const pago = Math.min(devido, Math.max(0, e.caixa)); const f = pago / devido;
  for (const id of Object.keys(b.depositos)) b.depositos[id] += b.depositos[id] * b.juros / 100 * dias * f;
  e.caixa -= pago; b.pagoJuros = (b.pagoJuros || 0) + pago; return e;
}
export const totalDepositos = (e) => Object.values(e?.banco?.depositos || {}).reduce((s, v) => s + (Number(v) || 0), 0);
export function depositarNoBanco(cliente, idCliente, donoU, v) {
  const e = atualizarBanco(donoU.empresa); if (!ehBanco(e)) throw new Error('Essa empresa não é um banco.');
  if (!(v > 0) || (Number(cliente.wallet) || 0) < v) throw new Error(`Você tem só ${ECO.fmt(cliente.wallet)} na carteira.`);
  if (totalDepositos(e) + v > capacidadeBanco(e)) throw new Error(`O banco chegou no limite de depósitos (${ECO.fmt(capacidadeBanco(e))}). O dono precisa melhorar o banco.`);
  cliente.wallet -= v; e.banco.depositos[idCliente] = (e.banco.depositos[idCliente] || 0) + v; return e;
}
export function sacarDoBanco(cliente, idCliente, donoU, v) {
  const e = atualizarBanco(donoU.empresa); const tem = Math.floor(e?.banco?.depositos?.[idCliente] || 0);
  if (!tem) throw new Error('Você não tem dinheiro nesse banco.');
  const s = Math.min(Math.floor(v), tem); if (!(s > 0)) throw new Error('Diga um valor maior que zero.');
  cliente.wallet = (Number(cliente.wallet) || 0) + s;
  e.banco.depositos[idCliente] -= s; if (e.banco.depositos[idCliente] < 1) delete e.banco.depositos[idCliente];
  return { sacado: s, e };
}
/** fecha o banco devolvendo tudo (usado ao vender a empresa). Os depósitos estão inteiros, então todos recebem 100% */
export function devolverDepositos(e, econ) {
  let t = 0; for (const [id, v] of Object.entries(e?.banco?.depositos || {})) { const u = econ?.users?.[id]; if (!u) continue; const x = Math.floor(v); u.wallet = (Number(u.wallet) || 0) + x; t += x; }
  if (e?.banco) e.banco.depositos = {}; return t;
}
/* ===== crédito dos bancos de jogador ===== */
/** quanto o banco pode emprestar: só o caixa do banco (os depósitos não são tocados) */
export function podeEmprestar(e) { if (!ehBanco(e)) return 0; return Math.max(0, Math.floor(Number(e.caixa) || 0)); }
export const creditoBanco = (e) => ({ ativo: false, mult: 1, autoScore: 0, max: 0, ...(e?.banco?.credito || {}) });
/** fundo garantidor: não é mais preciso (os depósitos ficam inteiros) */
export function cobrarFgc() { return 0; }
export function bancos(econ) { const l = []; for (const [id, u] of Object.entries(econ.users || {})) if (ehBanco(u?.empresa)) { const e = atualizarBanco(u.empresa); l.push({ donoId: id, e, juros: e.banco.juros, depositos: totalDepositos(e), capacidade: capacidadeBanco(e), clientes: Object.keys(e.banco.depositos).length, semLiquidez: !!e.banco.semLiquidez }); } return l.sort((a, b) => b.juros - a.juros); }

/** bancos que estão na bolsa (para .bolsa, página do link e .investirbanco) */
export const bancosNaBolsa = (econ) => empresasNaBolsa(econ, true);
/** todas as empresas dos jogadores que abriram capital (bancos inclusos) — para a bolsa e o painel */
export function empresasNaBolsa(econ, soBancos = false) {
  const l = [];
  for (const [id0, u] of Object.entries(econ?.users || {})) for (const e of todasDe(u)) {
    const id = chaveEmp(id0, u, e); if (!e?.acoes || (soBancos && !ehBanco(e))) continue; atualizar(e); if (ehBanco(e)) atualizarBanco(e);
    const preco = precoCota(e), h = (e.acoes.hist || []), ant = [...h].reverse().find(p => p[0] <= Date.now() - 864e5) || h[0];
    l.push({ donoId: id, nome: e.nome, tipo: e.tipo, preco, var24h: ant && ant[1] ? (preco / ant[1] - 1) * 100 : 0, aVenda: e.acoes.aVenda || 0, socios: Object.keys(e.acoes.donos || {}).length, juros: e.banco?.juros || 0, depositos: ehBanco(e) ? totalDepositos(e) : 0, hist: h.slice(-60), lucroHora: lucroHora(e), banco: ehBanco(e), emoji: TIPOS[e.tipo]?.emoji || '🏢', tipoNome: TIPOS[e.tipo]?.nome || e.tipo, nivel: e.nivel || 1, noMercado: cotasNoMercado(e), funcionarios: (e.funcionarios || []).length });
  }
  return l.sort((a, b) => b.preco - a.preco);
}

/* ===== contas nos bancos dos jogadores (para o .depositar/.sacar perguntarem em qual banco) ===== */
/** bancos onde a pessoa tem conta: os que ela abriu (.abrirconta) + os que já têm dinheiro dela */
export function contasDe(econ, id) {
  const u = econ?.users?.[id]; const set = new Set(u?.contasBanco || []); const l = [];
  for (const [donoId, d] of Object.entries(econ?.users || {})) {
    if (donoId === id || !ehBanco(d?.empresa)) continue;
    const saldo = Math.floor(d.empresa.banco?.depositos?.[id] || 0);
    if (!set.has(donoId) && !(saldo > 0)) continue;
    l.push({ donoId, e: d.empresa, saldo, juros: d.empresa.banco?.juros || 0 });
  }
  return l;
}
export function abrirConta(u, donoId, donoU) {
  if (!ehBanco(donoU?.empresa)) throw new Error('Essa pessoa não tem banco.');
  u.contasBanco = [...new Set([...(u.contasBanco || []), donoId])].slice(0, 10); return donoU.empresa;
}
export function fecharConta(u, id, donoId, donoU) {
  const saldo = Math.floor(donoU?.empresa?.banco?.depositos?.[id] || 0);
  if (saldo > 0) throw new Error(`Você ainda tem ${ECO.fmt(saldo)} nesse banco. Saque antes de fechar a conta.`);
  u.contasBanco = (u.contasBanco || []).filter(x => x !== donoId);
}

/* ===== mercado de cotas entre jogadores (livro de ofertas) ===== */
// O vendedor anuncia cotas pelo preço que quiser; as cotas ficam "reservadas" na oferta até alguém comprar ou ele cancelar.
const idOf = () => Math.random().toString(36).slice(2, 6).toUpperCase();
export function anunciarCotas(e, idVendedor, qtd, preco) {
  if (!e?.acoes) throw new Error('Essa empresa não está na bolsa.');
  qtd = Math.floor(qtd); const tem = e.acoes.donos?.[idVendedor] || 0;
  if (!(qtd >= 1) || qtd > tem) throw new Error(`Você tem ${tem} cota(s) dessa empresa.`);
  preco = Math.floor(preco); if (!(preco >= 1)) throw new Error('Preço inválido.');
  const justo = valorJustoCota(e); if (preco > justo * 3) throw new Error(`Preço alto demais (máximo 3× o valor justo: ${ECO.fmt(justo * 3)}).`);
  e.acoes.donos[idVendedor] = tem - qtd; if (!e.acoes.donos[idVendedor]) delete e.acoes.donos[idVendedor];
  const o = { id: idOf(), vendedor: idVendedor, qtd, preco, t: Date.now() };
  e.acoes.ofertas = [...(e.acoes.ofertas || []), o]; return o;
}
/** acha a oferta em qualquer empresa */
export function acharOferta(econ, id) {
  for (const [did, u] of Object.entries(econ?.users || {})) for (const e of todasDe(u)) { const o = (e?.acoes?.ofertas || []).find(x => x.id === String(id || '').toUpperCase()); if (o) return { donoId: chaveEmp(did, u, e), u, e, o }; }
  return null;
}
export function todasOfertas(econ) { const l = []; for (const [did, u] of Object.entries(econ?.users || {})) for (const e of todasDe(u)) for (const o of e?.acoes?.ofertas || []) l.push({ donoId: chaveEmp(did, u, e), e, o, justo: valorJustoCota(e), mercado: precoCota(u.empresa) }); return l.sort((a, b) => a.o.preco / a.mercado - b.o.preco / b.mercado); }
export function comprarOferta(econ, id, comprador, idComprador, qtd) {
  const f = acharOferta(econ, id); if (!f) throw new Error('Oferta não encontrada (já foi vendida ou cancelada).');
  if (f.o.vendedor === idComprador) throw new Error('Essa oferta é sua. Para tirar: .cancelaroferta ' + f.o.id);
  qtd = Math.min(f.o.qtd, Math.max(1, Math.floor(qtd || f.o.qtd)));
  const total = f.o.preco * qtd, taxa = Math.ceil(total * cfgEmp().taxaMercadoCotasPct / 100);
  if ((Number(comprador.wallet) || 0) < total) throw new Error(`${qtd} cota(s) custam ${ECO.fmt(total)} — você tem ${ECO.fmt(comprador.wallet)}.`);
  const vend = econ.users?.[f.o.vendedor];
  comprador.wallet -= total; if (vend) vend.wallet = (Number(vend.wallet) || 0) + total - taxa;
  econ.treasury = (Number(econ.treasury) || 0) + taxa; TES.registrar('taxaCotas', taxa, f.e.nome);
  f.e.acoes.donos[idComprador] = (f.e.acoes.donos[idComprador] || 0) + qtd;
  comprador.cotasCusto = comprador.cotasCusto || {}; comprador.cotasCusto[f.donoId] = (comprador.cotasCusto[f.donoId] || 0) + total;
  f.o.qtd -= qtd; if (f.o.qtd <= 0) f.e.acoes.ofertas = f.e.acoes.ofertas.filter(x => x.id !== f.o.id);
  // o último negócio também mexe no preço de mercado (metade do caminho)
  f.e.acoes.preco = Math.max(1, (precoCota(f.e) + f.o.preco) / 2); regNeg(f.e, 'oferta', qtd, f.o.preco, idComprador);
  return { ...f, qtd, total, taxa };
}
export function cancelarOferta(econ, id, idVendedor) {
  const f = acharOferta(econ, id); if (!f) throw new Error('Oferta não encontrada.');
  if (f.o.vendedor !== idVendedor) throw new Error('Essa oferta não é sua.');
  f.e.acoes.donos[idVendedor] = (f.e.acoes.donos[idVendedor] || 0) + f.o.qtd; f.e.acoes.ofertas = f.e.acoes.ofertas.filter(x => x.id !== f.o.id); return f;
}

/* ===== comprar a empresa de outro jogador ===== */
const PROP_EMP = global.__astaPropEmp || (global.__astaPropEmp = new Map());
export function proporCompra(gid, compradorId, comprador, donoId, donoU, valor) {
  if (!donoU?.empresa) throw new Error('Essa pessoa não tem empresa.');
  if (todasDe(comprador).length >= MAX_EMPRESAS) throw new Error(`Você já tem ${MAX_EMPRESAS} empresas (o máximo).`);
  if (compradorId === donoId) throw new Error('A empresa já é sua.');
  valor = Math.floor(valor); if (!(valor > 0)) throw new Error('Diga quanto você oferece.');
  if ((Number(comprador.wallet) || 0) < valor) throw new Error(`Você tem só ${ECO.fmt(comprador.wallet)} na carteira.`);
  const p = { gid, compradorId, donoId, valor, ate: Date.now() + 5 * 60e3, nome: donoU.empresa.nome, justo: valorEmpresa(atualizar(donoU.empresa)) };
  PROP_EMP.set(`${gid}|${donoId}`, p); return p;
}
export const propostaCompra = (gid, donoId) => { const p = PROP_EMP.get(`${gid}|${donoId}`); return p && p.ate > Date.now() ? p : null; };
export const recusarCompra = (gid, donoId) => PROP_EMP.delete(`${gid}|${donoId}`);
export function aceitarCompra(gid, donoId, econ) {
  const p = propostaCompra(gid, donoId); if (!p) throw new Error('Nenhuma proposta para a sua empresa agora.');
  const dono = econ.users?.[donoId], comp = econ.users?.[p.compradorId];
  if (!dono?.empresa || !comp) throw new Error('A empresa ou o comprador não existe mais.');
  if ((Number(comp.wallet) || 0) < p.valor) throw new Error('O comprador não tem mais o dinheiro.');
  const e = dono.empresa; atualizar(e); const caixa = Math.floor(e.caixa || 0); e.caixa = 0; // o lucro acumulado até agora fica com quem vendeu
  try { moverEmpresa(econ, donoId, e, p.compradorId); } catch (err) { e.caixa = caixa; throw err; }
  const taxa = Math.ceil(p.valor * cfgEmp().taxaVendaEmpresaPct / 100);
  comp.wallet -= p.valor; dono.wallet = (Number(dono.wallet) || 0) + p.valor - taxa + caixa;
  econ.treasury = (Number(econ.treasury) || 0) + taxa; TES.registrar('vendaEmpresa', taxa, e.nome);
  PROP_EMP.delete(`${gid}|${donoId}`);
  return { p, taxa, e };
}


/* ===== estabelecimentos: os outros jogadores compram produtos (o dinheiro vai para o caixa) ===== */
export const temProdutos = (e) => !!TIPOS[e?.tipo]?.produtos?.length;
export const produtos = (e) => (TIPOS[e?.tipo]?.produtos || []).map(p => ({ ...p, preco: precoProduto(e, p.k) }));
export function precoProduto(e, k) { const p = (TIPOS[e?.tipo]?.produtos || []).find(x => x.k === k); if (!p) return 0; const base = Math.round(p.preco * ECO.indice()); return Math.round(e.precos?.[k] || base); }
export function mudarPreco(e, k, v) {
  const p = (TIPOS[e?.tipo]?.produtos || []).find(x => x.k === k); if (!p) throw new Error(`Produtos: ${(TIPOS[e?.tipo]?.produtos || []).map(x => x.k).join(', ') || 'essa empresa não vende nada'}.`);
  const base = Math.round(p.preco * ECO.indice()); v = Math.round(v); if (!(v >= base * 0.5 && v <= base * 3)) throw new Error(`Preço do ${p.nome}: de ${ECO.fmt(Math.ceil(base * 0.5))} a ${ECO.fmt(base * 3)}.`);
  e.precos = { ...(e.precos || {}), [k]: v }; return p;
}
export function estabelecimentos(econ, tipo = null) {
  const l = []; for (const [donoId, u] of Object.entries(econ?.users || {})) { const e = u?.empresa; if (!temProdutos(e) || (tipo && e.tipo !== tipo)) continue; l.push({ donoId, e, vendas: e.vendas || 0 }); }
  return l.sort((a, b) => b.vendas - a.vendas);
}
/** cliente compra no estabelecimento: paga, o dinheiro vai para o caixa, e ganha o efeito */
export function consumir(econ, cliente, idCliente, donoU, k, aplicarEf, { gid = null } = {}) {
  const e = donoU?.empresa; if (!temProdutos(e)) throw new Error('Esse lugar não vende nada.');
  const p = (TIPOS[e.tipo].produtos || []).find(x => x.k === k); if (!p) throw new Error(`No ${e.nome} tem: ${TIPOS[e.tipo].produtos.map(x => x.k).join(', ')}.`);
  if (e.estoque === undefined) e.estoque = 50; // estoque inicial
  if (e.estoque <= 0) throw new Error(`O ${e.nome} está sem estoque. O dono precisa repor com .repor`);
  const preco = precoProduto(e, k);
  const impPct = Number(global.__astaCidImposto?.(gid)) || 0; const taxa = Math.round(preco * impPct / 100);
  const desc = Number(global.__astaCidFidelidade?.(e, idCliente)) || 0; const pagar = Math.max(0, preco - Math.round(preco * desc / 100)) + taxa;
  if ((Number(cliente.wallet) || 0) < pagar) throw new Error(`${p.nome} custa ${ECO.fmt(pagar)}${taxa ? ` (com ${ECO.fmt(taxa)} de imposto da cidade)` : ''} — você tem ${ECO.fmt(cliente.wallet)}.`);
  const txt = aplicarEf(cliente, p.ef, `${p.nome} (${e.nome})`); // se não puder usar agora, dá erro antes de cobrar
  atualizar(e); cliente.wallet -= pagar; const recebe = pagar - taxa; e.caixa = (e.caixa || 0) + recebe; e.vendas = (e.vendas || 0) + 1; e.faturado = (e.faturado || 0) + recebe; e.estoque--;
  let extra = 0; const mv = global.__astaEventoMult?.vendas || 1; if (mv > 1) { extra = Math.min(Math.round(recebe * (mv - 1)), Math.max(0, Math.floor(econ.treasury || 0))); econ.treasury = (econ.treasury || 0) - extra; e.caixa += extra; e.faturado += extra; }
  if (taxa) try { global.__astaCidPagarImposto?.(econ, gid, taxa); } catch { }
  try { global.__astaCidVenda?.(econ, e, idCliente, recebe); } catch { }
  e.clientes = { ...(e.clientes || {}), [idCliente]: ((e.clientes || {})[idCliente] || 0) + 1 };
  return { p, preco: pagar, e, txt, taxa, extra, desc };
}

/* ===== vagas, salário e folha de pagamento (vale para toda empresa, bancos também) ===== */
export function abrirVagas(e, n, salario) {
  const livres = maxFuncionarios(e) - (e.funcionarios || []).length; n = Math.floor(n);
  if (!(n >= 0) || n > livres) throw new Error(`Você pode ter ${maxFuncionarios(e)} funcionário(s) (tem ${(e.funcionarios || []).length}). Vagas livres: ${livres}. Melhore a empresa para contratar mais.`);
  e.vagas = n; if (salario != null) { salario = Math.round(salario); if (!(salario >= 0)) throw new Error('Salário inválido.'); e.salario = salario; }
  return e;
}
export function vagasAbertas(econ) { const l = []; for (const [donoId, u] of Object.entries(econ?.users || {})) { const e = u?.empresa; if (e && e.vagas > 0) l.push({ donoId, e, salario: e.salario || 0, livres: Math.min(e.vagas, maxFuncionarios(e) - (e.funcionarios || []).length) }); } return l.filter(x => x.livres > 0).sort((a, b) => b.salario - a.salario); }
export function candidatar(e, id, transf = false) { if (!(e?.vagas > 0)) throw new Error('Essa empresa não está contratando.'); if ((e.funcionarios || []).includes(id)) throw new Error('Você já trabalha aqui.'); e.candidatos = [...new Set([...(e.candidatos || []), id])].slice(-30); if (transf) e.transferencias = [...new Set([...(e.transferencias || []), id])].slice(-30); return e; }
/** paga o salário de todos os funcionários: sai do caixa da empresa e, se faltar, da carteira do dono */
export function pagarFuncionarios(dono, econ) {
  const e = dono.empresa; if (!e) throw new Error('Você não tem empresa.');
  const fs_ = e.funcionarios || []; if (!fs_.length) throw new Error('Você não tem funcionários.');
  const salDe = (fid) => Math.round(Number(e.salarios?.[fid] ?? e.salario) || 0); // salário de cada um (ajustável com .ajustarsalario)
  if (!fs_.some(fid => salDe(fid) > 0)) throw new Error('Defina o salário primeiro: .ajustarsalario <valor> (todos) ou .ajustarsalario @pessoa <valor>');
  atualizar(e); const pagos = []; let total = 0, faltou = 0;
  for (const fid of fs_) {
    const fu = econ.users?.[fid]; if (!fu) continue; const sal = salDe(fid); if (!(sal > 0)) continue; let v = sal;
    const doCaixa = Math.min(v, Math.max(0, Math.floor(e.caixa || 0))); e.caixa -= doCaixa; v -= doCaixa;
    const daCarteira = Math.min(v, Math.max(0, Math.floor(dono.wallet || 0))); dono.wallet -= daCarteira; v -= daCarteira;
    const pago = sal - v; fu.wallet = (Number(fu.wallet) || 0) + pago; total += pago; faltou += v; pagos.push([fid, pago]);
    fu.salarios = { de: e.nome, ultimo: Date.now(), total: (fu.salarios?.total || 0) + pago };
  }
  e.folhaPaga = (e.folhaPaga || 0) + total; e.ultimaFolha = Date.now();
  return { pagos, total, faltou, e };
}

/** passa a empresa de uma pessoa para outra (leilão, falência): leva funcionários, clientes do banco e cotistas */
export function transferirEmpresa(econ, deId, paraId) {
  const e = econ.users?.[deId]?.empresa; if (!e || !econ.users?.[paraId]) throw new Error('Empresa ou pessoa não existe mais.');
  return moverEmpresa(econ, deId, e, paraId).e;
}
/**
 * Passa UMA empresa (a ativa ou uma das extras) de uma pessoa para outra.
 * - quem recebe pode ter até MAX_EMPRESAS; se já tem empresa, ela entra como extra;
 * - banco com clientes / empresa com cotistas precisam ir para a frente (só vão para quem ainda não tem empresa);
 * - funcionários, clientes do banco, cotistas e inquilinos passam junto.
 */
export function moverEmpresa(econ, deId, e, paraId) {
  const de = econ.users?.[deId], para = econ.users?.[paraId]; if (!de || !para || !e) throw new Error('Empresa ou pessoa não existe mais.');
  if (deId === paraId) throw new Error('A empresa já é dessa pessoa.');
  if (todasDe(para).length >= MAX_EMPRESAS) throw new Error(`Quem vai receber já tem ${MAX_EMPRESAS} empresas (o máximo).`);
  const ativa = de.empresa === e; const idx = (de.empresasExtra || []).indexOf(e); if (!ativa && idx < 0) throw new Error('Essa empresa não é mais dessa pessoa.');
  const antesK = [...chavesDe(deId, de), ...chavesDe(paraId, para)];
  const preso = motivoNaoTrocar(e); let vira = para.empresa ? 'extra' : 'ativa';
  // empresa com cotistas/clientes precisa ficar na frente: a de quem recebe vai para as extras (se puder sair da frente)
  if (vira === 'extra' && preso) { const presoPara = motivoNaoTrocar(para.empresa); if (presoPara) throw new Error(`As duas empresas estão presas na frente (${preso} e ${presoPara}). Quem recebe precisa fechar o capital ou tirar os clientes da dele antes.`); vira = 'troca'; }
  if (ativa) {
    // as ligações do banco, das cotas e dos imóveis usam o número do dono da empresa ativa
    if (ehBanco(e)) for (const u of Object.values(econ.users || {})) { if (u?.divida?.plano?.credor === deId) u.divida.plano.credor = paraId; if (u?.contasBanco?.includes(deId)) u.contasBanco = u.contasBanco.map(x => x === deId ? paraId : x); }
    for (const u of Object.values(econ.users || {})) for (const im of u?.imoveis || []) if (im.inquilino === deId) im.inquilino = paraId;
    delete de.empresa; if ((de.empresasExtra || []).length) { const nx = de.empresasExtra.shift(); delete nx.__extra; de.empresa = atualizar(nx); }
  } else de.empresasExtra.splice(idx, 1);
  if (vira === 'troca') { const velha = atualizar(para.empresa); velha.__extra = true; para.empresasExtra = [...(para.empresasExtra || []), velha]; delete e.__extra; para.empresa = e; }
  else if (vira === 'ativa') { delete e.__extra; para.empresa = e; } else { e.__extra = true; para.empresasExtra = [...(para.empresasExtra || []), e]; }
  delete e.emUso; e.donoAnterior = deId; e.compradaEm = Date.now(); delete e.venda;
  { const depois = new Map([...chavesDe(deId, de), ...chavesDe(paraId, para)]); remapChaves(econ, antesK.map(([x, k]) => [k, depois.get(x)])); }
  for (const fid of e.funcionarios || []) { const fu = econ.users?.[fid]; if (fu && fu.empregadoEm === deId) fu.empregadoEm = paraId; }
  return { e, vira };
}

/* ======================= EMPRESA À VENDA (preço fixo) ======================= */
const codVenda = () => Math.random().toString(36).slice(2, 6).toUpperCase();
/** anuncia a empresa por um preço fixo: o primeiro que pagar leva */
export function porAVenda(e, preco, por = 'dono') {
  if (!e) throw new Error('Empresa não encontrada.'); if (e.leilao) throw new Error('Essa empresa está em leilão.');
  preco = Math.floor(Number(preco) || 0); if (!(preco > 0)) throw new Error('Diga o preço (ex.: 5 milhões).');
  e.venda = { preco, cod: e.venda?.cod || codVenda(), desde: Date.now(), por }; return e.venda;
}
export const tirarDaVenda = (e) => { const v = e?.venda || null; if (e) delete e.venda; return v; };
/** todas as empresas anunciadas (ativas e extras) */
export function aVenda(econ) {
  const l = []; for (const [id, u] of Object.entries(econ?.users || {})) for (const e of todasDe(u)) if (e?.venda && TIPOS[e.tipo]) l.push({ donoId: id, e: atualizar(e), preco: e.venda.preco, cod: e.venda.cod, valor: valorEmpresa(e), lh: lucroHora(e) });
  return l.sort((a, b) => a.preco - b.preco);
}
/** compra direta de uma empresa anunciada: paga o preço, o vendedor recebe (menos a taxa) + o caixa */
export function comprarAVenda(econ, cod, compId) {
  const x = aVenda(econ).find(v => String(v.cod).toUpperCase() === String(cod || '').toUpperCase()); if (!x) throw new Error('Não achei essa empresa à venda (veja .empresasavenda).');
  const dono = econ.users[x.donoId], comp = econ.users[compId]; if (!comp) throw new Error('Comprador não encontrado.');
  if (x.donoId === compId) throw new Error('Essa empresa já é sua. Para tirar da venda: .anunciarempresa cancelar');
  if ((Number(comp.wallet) || 0) < x.preco) throw new Error(`Custa ${ECO.fmt(x.preco)} e você tem ${ECO.fmt(comp.wallet)} na carteira.`);
  const e = x.e; const caixa = Math.floor(e.caixa || 0); e.caixa = 0; // o lucro acumulado fica com quem vendeu
  let r; try { r = moverEmpresa(econ, x.donoId, e, compId); } catch (err) { e.caixa = caixa; throw err; }
  const taxa = Math.ceil(x.preco * cfgEmp().taxaVendaEmpresaPct / 100);
  comp.wallet -= x.preco; dono.wallet = (Number(dono.wallet) || 0) + x.preco - taxa + caixa;
  econ.treasury = (Number(econ.treasury) || 0) + taxa; try { TES.registrar('vendaEmpresa', taxa, e.nome); } catch { }
  return { e, preco: x.preco, taxa, caixa, donoId: x.donoId, vira: r.vira };
}

/* ======================= AÇÕES DO DONO (v10.78) ======================= */
/** promoção relâmpago: 2 h com +30% de lucro (custa metade do lucro dessas 2 h) */
export const ACOES_DONO = {
  promocao: { nome: 'Promoção relâmpago', desc: '+30% de lucro por 2 h', pct: 0.30, horas: 2, custoH: 1, esperaH: 12 },
  campanha: { nome: 'Campanha de marketing', desc: '+15% de lucro por 24 h', pct: 0.15, horas: 24, custoH: 6, esperaH: 24 },
  fidelidade: { nome: 'Programa de fidelidade', desc: '+8% de lucro por 7 dias', pct: 0.08, horas: 168, custoH: 18, esperaH: 168 }
};
export function custoAcaoDono(e, k) { const A = ACOES_DONO[k]; return Math.round(lucroHora(e) / multBoost(e) * A.custoH); }
export function usarAcaoDono(u, k) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.'); const A = ACOES_DONO[k]; if (!A) throw new Error('Ação não existe.');
  const ag = Date.now(); const b = e.boosts?.[k]; const espera = (b?.t || 0) + A.esperaH * 36e5 - ag;
  if (espera > 0) throw new Error(`${A.nome} já foi usada. Pode usar de novo em ${espera > 36e5 ? `${Math.ceil(espera / 36e5)} h` : `${Math.ceil(espera / 6e4)} min`}.`);
  const c = custoAcaoDono(e, k); let pago = Math.min(c, Math.floor(e.caixa || 0)); e.caixa -= pago; const falta = c - pago;
  if (falta > 0) { if ((Number(u.wallet) || 0) < falta) { e.caixa += pago; throw new Error(`${A.nome} custa ${ECO.fmt(c)} (caixa + carteira). Falta ${ECO.fmt(falta - (Number(u.wallet) || 0))}.`); } u.wallet -= falta; pago += falta; }
  e.boosts = { ...(e.boosts || {}), [k]: { pct: A.pct, ate: ag + A.horas * 36e5, t: ag } };
  try { TES.registrar('outro', 0, `${A.nome} da ${e.nome}`); } catch { }
  return { custo: pago, ate: e.boosts[k].ate, A };
}
/** evento especial: aposta do dono — em geral dá muito lucro, às vezes flopa */
export const EVENTOS = {
  lanchonete: 'Festival do lanche', cafeteria: 'Noite de café e jazz', padaria: 'Café da manhã comunitário', loja: 'Liquidação', salao: 'Dia da noiva', bar: 'Noite do karaokê', academia: 'Maratona fitness',
  pizzaria: 'Rodízio em dobro', cinema: 'Pré-estreia', livraria: 'Noite de autógrafos', restaurante: 'Jantar do chef', boate: 'Festa temática', escola: 'Feira de ciências', hotel: 'Congresso',
  mercadinho: 'Semana do desconto', hospital: 'Mutirão de saúde', sorveteria: 'Festival do sorvete', hamburgueria: 'Desafio do burger gigante', sushi: 'Festival japonês', lanhouse: 'Campeonato de games',
  estudio: 'Show acústico', parque: 'Noite de terror', estadio: 'Show internacional', emissora: 'Reality show', shopping: 'Black Friday', aerea: 'Promoção de passagens', bigtech: 'Lançamento do produto', espacial: 'Lançamento do foguete'
};
export function fazerEvento(u) {
  const e = atualizar(u.empresa); if (!e) throw new Error('Você não tem empresa.'); const ag = Date.now();
  const espera = (e.ultEvento || 0) + 24 * 36e5 - ag; if (espera > 0) throw new Error(`Você já fez um evento hoje. Próximo em ${Math.ceil(espera / 36e5)} h.`);
  const lh = lucroHora(e); const custo = Math.round(lh * 3);
  if ((Number(u.wallet) || 0) < custo) throw new Error(`O evento custa ${ECO.fmt(custo)} (3 h de lucro) — você tem ${ECO.fmt(u.wallet)} na carteira.`);
  u.wallet -= custo; e.ultEvento = ag;
  const nome = EVENTOS[e.tipo] || 'Evento especial'; const dobro = TIPOS[e.tipo]?.esp === 'eventos';
  const sorte = Math.random(); let horas, res;
  if (sorte < 0.15) { horas = 0; res = 'flop'; } else if (sorte < 0.75) { horas = 4 + Math.random() * 4; res = 'bom'; } else if (sorte < 0.95) { horas = 8 + Math.random() * 6; res = 'otimo'; } else { horas = 20 + Math.random() * 10; res = 'lotado'; }
  if (dobro) horas *= 2;
  const ganho = Math.round(lh * horas); e.caixa = (e.caixa || 0) + ganho; e.eventos = (e.eventos || 0) + 1;
  return { nome, custo, ganho, res, dobro };
}
/** parcerias entre duas empresas: as duas ganham +6% enquanto durar */
export function proporParceria(econ, idA, idB) {
  const a = econ.users[idA]?.empresa, b = econ.users[idB]?.empresa; if (!a) throw new Error('Você não tem empresa.'); if (!b) throw new Error('Essa pessoa não tem empresa.'); if (idA === idB) throw new Error('Não dá para fazer parceria consigo mesmo.');
  if (a.parceria?.com) throw new Error('Sua empresa já tem uma parceria. Desfaça antes.'); if (b.parceria?.com) throw new Error(`A ${b.nome} já tem uma parceria.`);
  b.pedidoParceria = { de: idA, nome: a.nome, t: Date.now() }; return { a, b };
}
export function aceitarParceria(econ, idB) {
  const b = econ.users[idB]?.empresa; const p = b?.pedidoParceria; if (!p || Date.now() - p.t > 864e5) throw new Error('Nenhum pedido de parceria (ou já venceu).');
  const a = econ.users[p.de]?.empresa; if (!a || a.parceria?.com) throw new Error('A outra empresa não pode mais fazer parceria.');
  a.parceria = { com: idB, nome: b.nome, desde: Date.now() }; b.parceria = { com: p.de, nome: a.nome, desde: Date.now() }; delete b.pedidoParceria;
  a.boosts = { ...(a.boosts || {}), parceria: { pct: 0.06, ate: 8.64e15, t: Date.now() } }; b.boosts = { ...(b.boosts || {}), parceria: { pct: 0.06, ate: 8.64e15, t: Date.now() } };
  return { a, b, idA: p.de };
}
export function desfazerParceria(econ, id) {
  const a = econ.users[id]?.empresa; if (!a?.parceria?.com) throw new Error('Sua empresa não tem parceria.');
  const outro = a.parceria.com; const b = econ.users[outro]?.empresa; delete a.parceria; if (a.boosts) delete a.boosts.parceria;
  if (b?.parceria?.com === id) { delete b.parceria; if (b.boosts) delete b.boosts.parceria; } return { outro, nome: b?.nome };
}
/** ranking das empresas por valor */
export function ranking(econ, n = 10) { return Object.entries(econ.users || {}).flatMap(([id, u]) => todasDe(u).filter(e => TIPOS[e.tipo]).map(e => ({ id, e: atualizar(e), valor: valorEmpresa(e), lh: lucroHora(e) }))).sort((x, y) => y.valor - x.valor).slice(0, n); }

/* ======================= VÁRIAS EMPRESAS (até 5) ======================= */
/** o que impede de tirar a empresa ativa da frente (ela tem coisas ligadas ao dono) */
export function motivoNaoTrocar(e) {
  if (!e) return null;
  /* v10.88.4: empresa na bolsa com cotistas pode ficar nas extras (a bolsa acha pela chave dono#TICKER) */
  if (ehBanco(e) && (totalDepositos(e) > 0 || Object.keys(e.banco?.emprestimos || {}).length)) return `o ${e.nome} tem clientes com dinheiro depositado`;
  if (e.leilao) return `a ${e.nome} está em leilão`;
  return null;
}
export function trocarAtiva(u, n, econ = null, id = null) {
  const l = u.empresasExtra || []; const i = Number(n) - 2; if (!(i >= 0 && i < l.length)) throw new Error(`Escolha de 2 a ${l.length + 1} (a 1 é a ativa).`);
  const m = motivoNaoTrocar(u.empresa); if (m) return { nova: usarEmpresa(u, n), velha: u.empresa, uso: true, motivo: m };
  usarEmpresa(u, 1);
  const antesK = id ? chavesDe(id, u) : []; const nova = atualizar(l[i]); const velha = atualizar(u.empresa); delete nova.__extra; velha.__extra = true; l[i] = velha; u.empresa = nova; u.empresasExtra = l;
  if (econ && id) { const depois = new Map(chavesDe(id, u)); remapChaves(econ, antesK.map(([x, k]) => [k, depois.get(x)])); } return { nova, velha };
}
/* ===== v10.91: usar qualquer uma das empresas nos comandos =====
   A da frente (u.empresa) é a que os outros veem. Se ela não puder sair da frente (banco com clientes, leilão),
   a pessoa escolhe outra para os próprios comandos: a marca `emUso` fica na empresa extra. */
export function usarEmpresa(u, n) { const l = u?.empresasExtra || []; for (const x of [u?.empresa, ...l]) if (x) delete x.emUso; n = Number(n) || 1; if (n < 2) return u?.empresa; const e = l[n - 2]; if (!e) throw new Error(`Você tem ${todasDe(u).length} empresa(s). Escolha de 1 a ${todasDe(u).length}.`); e.emUso = true; return e; }
/** posição da empresa em uso (1 = a da frente) */
export const posEmUso = (u) => (u?.empresasExtra || []).findIndex(x => x?.emUso) + 2 || 1;
/** a pessoa vista com a empresa em uso no lugar de `u.empresa` (o resto é a conta de verdade) */
export function comoUso(u) {
  const i = (u?.empresasExtra || []).findIndex(x => x?.emUso); if (i < 0) return u; let e = u.empresasExtra[i], saiu = false;
  return new Proxy(u, {
    get: (t, k) => k === 'empresa' ? (saiu ? undefined : e) : k === 'empresasExtra' && saiu ? [] : t[k],
    set: (t, k, v) => { if (k === 'empresa' && !saiu) { const j = t.empresasExtra.indexOf(e); if (j >= 0) t.empresasExtra[j] = v; e = v; } else if (k === 'empresa') t.empresa = v; else t[k] = v; return true; },
    deleteProperty: (t, k) => { if (k === 'empresa') { t.empresasExtra = t.empresasExtra.filter(x => x !== e); saiu = true; } else delete t[k]; return true; }
  });
}
/** põe uma empresa nova na conta: principal se não tiver nenhuma, senão extra (até MAX_EMPRESAS) */
export function darEmpresa(u, e, { limite = true } = {}) {
  if (limite && todasDe(u).length >= MAX_EMPRESAS) throw new Error(`Essa pessoa já tem ${MAX_EMPRESAS} empresas (o máximo).`);
  delete e.emUso; if (!u.empresa) { delete e.__extra; u.empresa = e; return 0; } e.__extra = true; u.empresasExtra = [...(u.empresasExtra || []), e]; return u.empresasExtra.length;
}
/**
 * Tira UMA empresa da bolsa. Cada sócio recebe as cotas dele (inclusive as anunciadas) pelo preço de agora.
 * Quem paga: a carteira do dono, depois o caixa da empresa e, se `cofre`, o ASTABANK completa. Sem `cofre` e sem dinheiro: não sai.
 */
export function tirarDaBolsa(econ, donoId, e, { cofre = false, bloquear = false } = {}) {
  const u = econ?.users?.[donoId]; if (!u || !todasDe(u).includes(e)) throw new Error('Essa empresa não existe mais.'); atualizar(e);
  const a = e.acoes; if (!a) { if (bloquear) { e.foraDaBolsa = true; return { e, total: 0, doCofre: 0, socios: [], ticker: null }; } throw new Error(`A ${e.nome} não está na bolsa.`); }
  const p = precoCota(e), ch = chaveEmp(donoId, u, e), tk = a.ticker || null, qts = {};
  for (const [id, q] of Object.entries(a.donos || {})) if (q > 0) qts[id] = (qts[id] || 0) + q;
  for (const o of a.ofertas || []) if (o?.qtd > 0) qts[o.vendedor] = (qts[o.vendedor] || 0) + o.qtd;
  const socios = Object.entries(qts).filter(([id]) => id === 'ASTABANK' || econ.users[id]).map(([id, q]) => ({ id, q, v: Math.floor(p * q) })), total = socios.reduce((s, x) => s + x.v, 0);
  const cart = Math.max(0, Math.floor(Number(u.wallet) || 0)), cx = Math.max(0, Math.floor(e.caixa || 0));
  if (!cofre && cart + cx < total) throw new Error(`Para sair da bolsa você precisa recomprar as cotas dos sócios: ${ECO.fmt(total)} (carteira + caixa: ${ECO.fmt(cart + cx)}).`);
  let falta = total; const c1 = Math.min(cart, falta); u.wallet = (Number(u.wallet) || 0) - c1; falta -= c1; const c2 = Math.min(cx, falta); e.caixa = (e.caixa || 0) - c2; falta -= c2;
  if (falta > 0) { econ.treasury = (Number(econ.treasury) || 0) - falta; try { TES.registrar('painel', -falta, `recompra das cotas da ${e.nome}`); } catch { } }
  for (const s of socios) { if (s.id === 'ASTABANK') { econ.treasury = (Number(econ.treasury) || 0) + s.v; try { TES.registrar('iaBanco', s.v, `cotas da ${e.nome} devolvidas`); } catch { } continue; } const su = econ.users[s.id]; su.wallet = (Number(su.wallet) || 0) + s.v; if (su.cotasCusto) { delete su.cotasCusto[ch]; delete su.cotasCusto[e.nome]; } }
  if (tk) { if (econ.ordensCota) econ.ordensCota = econ.ordensCota.filter(o => o.tk !== tk); if (econ.alertasCota) econ.alertasCota = econ.alertasCota.filter(o => o.tk !== tk); }
  econ.noticiasEmp = [...(econ.noticiasEmp || []), { t: Date.now(), txt: `${e.nome}${tk ? ` (${tk})` : ''} saiu da bolsa. Os sócios receberam ${ECO.abrev(total)}`, tk }].slice(-40);
  delete e.acoes; if (bloquear) e.foraDaBolsa = true; return { e, total, doCofre: Math.max(0, falta), socios, ticker: tk, preco: p };
}
/** coleta o caixa de todas as empresas (usa a coleta normal de cada uma) */
export function coletarTodas(u, econ) {
  const out = []; const ativa = u.empresa; const l = u.empresasExtra || [];
  const temLucro = (e) => (atualizar(e).caixa || 0) - (Number(e.aporte) || 0) >= 1;
  try { if (ativa && temLucro(ativa)) out.push({ nome: ativa.nome, ...coletar(u, econ) }); } catch { }
  for (let i = 0; i < l.length; i++) { u.empresa = l[i]; try { if (temLucro(l[i])) out.push({ nome: l[i].nome, ...coletar(u, econ) }); } catch { } l[i] = u.empresa; }
  u.empresa = ativa; return out;
}
/** roda uma função com outra empresa na frente (e volta) — usado pelo gestor para cuidar de todas */
export function comEmpresa(u, e, fn) { const ativa = u.empresa; const l = u.empresasExtra || []; const i = l.indexOf(e); if (i < 0) return fn(); u.empresa = e; try { return fn(); } finally { l[i] = u.empresa; u.empresa = ativa; } }
