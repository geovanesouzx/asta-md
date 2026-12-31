/**
 * ★彡 ASTA MD 彡★ — COR DO BOT (painel, site dos jogadores e imagens da bolsa)
 * Uma escolha só: o dono troca no painel (Bot → Aparência) e tudo muda junto.
 * [nome, barra do topo, destaque no fundo claro, destaque no fundo escuro]
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'database', 'link-publico.json');
export const CORES = {
  garrafa: ['Garrafa', '#0f3d32', '#0b5d48', '#5fc0a0'],
  petroleo: ['Petróleo', '#0e4155', '#0e5a78', '#6bb8d6'],
  cobalto: ['Cobalto', '#152f6b', '#2449b8', '#8aa6f5'],
  violeta: ['Violeta', '#32215f', '#5b3bb0', '#b09af0'],
  ciano: ['Ciano', '#0b4248', '#0b6a75', '#5cc3cf'],
  oliva: ['Oliva', '#2c3f14', '#4a6a1c', '#a4c765'],
  ambar: ['Âmbar', '#4d3407', '#85590a', '#e3b455'],
  laranja: ['Laranja', '#5a260e', '#a8440f', '#ef9a6b'],
  vermelho: ['Vermelho', '#5a1717', '#a82424', '#f08d86'],
  rosa: ['Rosa', '#591a3e', '#a52a6c', '#ec92bf'],
  vinho: ['Vinho', '#571b31', '#7d2546', '#e08fa6'],
  grafite: ['Grafite', '#1d2421', '#26302c', '#d5dcd8']
};
export function corNome() { try { const c = JSON.parse(fs.readFileSync(F, 'utf-8')).cor; return CORES[c] ? c : 'garrafa'; } catch { return 'garrafa'; } }
export function cor() { const [nome, barra, claro, escuro] = CORES[corNome()]; return { nome, barra, claro, escuro }; }
const rgb = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** variáveis de cor do site dos jogadores */
export function cssSite() {
  const c = cor(), nb = '#' + rgb(c.barra).map(x => Math.round(x * .66).toString(16).padStart(2, '0')).join('');
  return `:root{--barra:${c.barra};--ac:${c.claro};--acF:rgba(${rgb(c.claro)},.09)}html[data-t=esc]{--barra:${nb};--ac:${c.escuro};--acF:rgba(${rgb(c.escuro)},.13)}`;
}
