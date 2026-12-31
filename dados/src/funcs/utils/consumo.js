/**
 * ★彡 ASTA MD  彡★ — BÔNUS (BUFFS) + LOJA DO RPG
 *  Bônus que vêm dos itens da loja e dos produtos dos estabelecimentos dos jogadores:
 *    salario  → +% no que ganha no .trabalhar (por X minutos)
 *    descanso → −% no tempo de descanso do trabalho (por X minutos)
 *    energia  → zera o descanso agora (pode trabalhar de novo)
 *    sorte    → +% de volta do que perder no cassino (por X minutos)
 *    xp       → XP de trabalho na hora (sobe o nível profissional)
 *    score    → pontos de score (1 vez por dia por tipo de item)
 *    dinheiro → um valor aleatório (baús)
 */
import * as ECO from './economiaPro.js';

export const BUFFS = { salario: '💼 Trabalho rende mais', descanso: '⚡ Descansa menos', sorte: '🍀 Sorte no cassino', energia: '🔋 Energia', xp: '📚 Experiência', score: '📊 Score', dinheiro: '💰 Dinheiro' };
const inf = () => { try { return ECO.indice(); } catch { return 1; } };
const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

export function buffV(u, tipo) { const b = u?.buffs?.[tipo]; return b && b.ate > Date.now() ? b.v : 0; }
export function ativos(u) { return Object.entries(u?.buffs || {}).filter(([, b]) => b.ate > Date.now()).map(([t, b]) => ({ tipo: t, ...b, minRest: Math.ceil((b.ate - Date.now()) / 60e3) })); }
export const descricao = (ef) => ef.tipo === 'salario' ? `+${ef.v}% no trabalho por ${ef.min} min` : ef.tipo === 'descanso' ? `−${ef.v}% de descanso por ${ef.min} min` : ef.tipo === 'sorte' ? `+${ef.v}% de volta no cassino por ${ef.min} min` : ef.tipo === 'energia' ? 'zera o descanso do trabalho' : ef.tipo === 'xp' ? `+${ef.v} de XP de trabalho` : ef.tipo === 'score' ? `+${ef.v} de score (1x por dia)` : ef.tipo === 'dinheiro' ? `${ECO.abrev(ef.min * inf())} a ${ECO.abrev(ef.max * inf())} em moedas` : '';
/** aplica o efeito na pessoa; devolve o texto do que aconteceu */
export function aplicar(u, ef, nome = 'Item') {
  const agora = Date.now(); u.buffs = u.buffs || {};
  for (const [k, b] of Object.entries(u.buffs)) if (!(b.ate > agora)) delete u.buffs[k];
  if (['salario', 'descanso', 'sorte'].includes(ef.tipo)) {
    const at = u.buffs[ef.tipo]; // o maior bônus vale; se for igual, soma o tempo
    if (at && at.v > ef.v) throw new Error(`Você já tem um bônus maior ativo (${BUFFS[ef.tipo]} +${at.v}%, faltam ${Math.ceil((at.ate - agora) / 60e3)} min). Guarde para depois.`);
    const base = at && at.v === ef.v ? at.ate : agora; u.buffs[ef.tipo] = { v: ef.v, ate: base + ef.min * 60e3, nome };
    return `${BUFFS[ef.tipo]}: ${descricao(ef)}`;
  }
  if (ef.tipo === 'energia') { u.cooldowns = u.cooldowns || {}; u.cooldowns.work = 0; return '🔋 Energia renovada: pode trabalhar de novo agora!'; }
  if (ef.tipo === 'xp') { u.xpTrabalho = (Number(u.xpTrabalho) || 0) + ef.v; return `📚 +${ef.v} de XP de trabalho`; }
  if (ef.tipo === 'score') { u.scoreItens = u.scoreItens || {}; if (u.scoreItens[nome] === hoje()) throw new Error('Você já ganhou score com isso hoje. Volte amanhã.'); u.scoreItens[nome] = hoje(); try { ECO.mudarScore(u, ef.v, nome); } catch { } return `📊 +${ef.v} de score`; }
  if (ef.tipo === 'dinheiro') { const v = Math.round((ef.min + Math.random() * (ef.max - ef.min)) * inf()); u.wallet = (Number(u.wallet) || 0) + v; return `💰 Saiu *${ECO.fmt(v)}*!`; }
  return '';
}

/* ======================= LOJA DO RPG ======================= */
export const CATEGORIAS = { comida: '🍔 Comidas e bebidas', energia: '⚡ Energia e descanso', estudo: '📚 Estudo', sorte: '🍀 Sorte', especial: '💎 Especiais' };
export const CATALOGO = {
  cafe: { nome: 'Café expresso', emoji: '☕', cat: 'comida', preco: 300, ef: { tipo: 'salario', v: 10, min: 30 } },
  marmita: { nome: 'Marmita caseira', emoji: '🍱', cat: 'comida', preco: 900, ef: { tipo: 'salario', v: 15, min: 60 } },
  pizza: { nome: 'Pizza grande', emoji: '🍕', cat: 'comida', preco: 1800, ef: { tipo: 'salario', v: 20, min: 60 } },
  banquete: { nome: 'Banquete real', emoji: '🍗', cat: 'comida', preco: 9000, ef: { tipo: 'salario', v: 30, min: 120 } },
  energetico: { nome: 'Energético', emoji: '🥤', cat: 'energia', preco: 1500, ef: { tipo: 'energia' } },
  vitamina: { nome: 'Vitamina', emoji: '💊', cat: 'energia', preco: 800, ef: { tipo: 'descanso', v: 20, min: 120 } },
  pocao: { nome: 'Poção de vigor', emoji: '🧪', cat: 'energia', preco: 5000, ef: { tipo: 'descanso', v: 40, min: 180 } },
  livro: { nome: 'Livro técnico', emoji: '📘', cat: 'estudo', preco: 1500, ef: { tipo: 'xp', v: 5 } },
  apostila: { nome: 'Apostila completa', emoji: '📗', cat: 'estudo', preco: 4000, ef: { tipo: 'xp', v: 12 } },
  enciclopedia: { nome: 'Enciclopédia', emoji: '📚', cat: 'estudo', preco: 15000, ef: { tipo: 'xp', v: 40 } },
  trevo: { nome: 'Trevo de 4 folhas', emoji: '🍀', cat: 'sorte', preco: 2500, ef: { tipo: 'sorte', v: 5, min: 60 } },
  amuleto: { nome: 'Amuleto da sorte', emoji: '🧿', cat: 'sorte', preco: 8000, ef: { tipo: 'sorte', v: 10, min: 120 } },
  ferradura: { nome: 'Ferradura de ouro', emoji: '🐴', cat: 'sorte', preco: 25000, ef: { tipo: 'sorte', v: 15, min: 240 } },
  certificado: { nome: 'Certificado de bom pagador', emoji: '📜', cat: 'especial', preco: 20000, ef: { tipo: 'score', v: 10 } },
  bau: { nome: 'Baú do tesouro', emoji: '🧰', cat: 'especial', preco: 3000, ef: { tipo: 'dinheiro', min: 500, max: 7000 } },
  bauouro: { nome: 'Baú de ouro', emoji: '👑', cat: 'especial', preco: 30000, ef: { tipo: 'dinheiro', min: 8000, max: 70000 } }
};
export const precoLoja = (k) => Math.round((CATALOGO[k]?.preco || 0) * inf() * (global.__astaEventoMult?.loja || 1)); // Black Friday dá desconto
export function acharItem(t) { const x = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!x) return null; if (CATALOGO[x]) return x; return Object.keys(CATALOGO).find(k => CATALOGO[k].nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(x)) || null; }
export function comprar(u, k, qtd = 1) {
  const it = CATALOGO[k]; if (!it) throw new Error('Item não encontrado.'); qtd = Math.max(1, Math.min(50, Math.floor(qtd) || 1));
  const t = precoLoja(k) * qtd; if ((Number(u.wallet) || 0) < t) throw new Error(`${qtd}x ${it.nome} custa ${ECO.fmt(t)} — você tem ${ECO.fmt(u.wallet)}.`);
  u.wallet -= t; u.mochila = u.mochila || {}; u.mochila[k] = (u.mochila[k] || 0) + qtd; return { it, qtd, total: t };
}
export function usar(u, k) {
  const it = CATALOGO[k]; if (!it) throw new Error('Item não encontrado.');
  if (!(u.mochila?.[k] > 0)) throw new Error(`Você não tem ${it.nome}. Compre na .loja`);
  const txt = aplicar(u, it.ef, it.nome); u.mochila[k]--; if (!u.mochila[k]) delete u.mochila[k];
  return { it, txt };
}
