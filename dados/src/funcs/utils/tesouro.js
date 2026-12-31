/**
 * ★彡 ASTA MD  彡★ — LIVRO DO TESOURO
 * Anota cada entrada e saída do tesouro do RPG (impostos, alvarás, taxas, multas, prêmios...) para o painel
 * mostrar de onde vem e para onde vai o dinheiro do bot.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'tesouro.jsonl');
export const TIPOS = {
  imposto: '🏛️ Imposto das pessoas', impostoEmpresa: '🏢 Imposto de empresas e bancos', fgc: '🛡️ Fundo garantidor (FGC)', taxaCotas: '📈 Taxa do mercado de cotas',
  vendaEmpresa: '🤝 Taxa de venda de empresa', doacao: '💝 Doações ao tesouro', temporada: '🏆 Prêmios da temporada', missoes: '🎯 Prêmios das missões',
  cofre: '🏦 Repasse aos cofres dos grupos', painel: '🖥️ Ajuste pelo painel', assinaturaRobo: '🤖 Assinaturas dos robôs', taxaPix: '💸 Taxas do Pix', divulgacaoVagas: '📢 Divulgação de vagas', cartao: '💳 Categorias de cartão', iaBanco: '🤖 IA do ASTABANK (bolsa)', emissao: '🖨️ Emissão de moeda', socorro: '🛟 Socorro a bancos', estimulo: '🎁 Auxílio a jogadores', outro: '• Outros'
};
/** valor > 0 entrou no tesouro; < 0 saiu */
export function registrar(tipo, valor, detalhe = '') {
  if (!valor) return;
  try { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.appendFileSync(F, JSON.stringify({ t: Date.now(), tipo: TIPOS[tipo] ? tipo : 'outro', v: Math.round(valor), d: String(detalhe).slice(0, 80) }) + '\n'); } catch { }
}
export function ler(dias = 30) {
  const desde = Date.now() - dias * 864e5;
  try { return fs.readFileSync(F, 'utf-8').trim().split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(x => x && x.t >= desde); } catch { return []; }
}
export function resumo(dias = 30) {
  const l = ler(dias); const por = {}; let entrou = 0, saiu = 0;
  for (const x of l) { const p = por[x.tipo] || (por[x.tipo] = { tipo: x.tipo, nome: TIPOS[x.tipo], entrou: 0, saiu: 0, n: 0 }); if (x.v > 0) { p.entrou += x.v; entrou += x.v; } else { p.saiu -= x.v; saiu -= x.v; } p.n++; }
  // por dia (para o gráfico)
  const dia = {}; for (const x of l) { const d = new Date(x.t - 3 * 36e5).toISOString().slice(0, 10); const o = dia[d] || (dia[d] = { d, entrou: 0, saiu: 0 }); if (x.v > 0) o.entrou += x.v; else o.saiu -= x.v; }
  return { entrou, saiu, saldo: entrou - saiu, porTipo: Object.values(por).sort((a, b) => (b.entrou + b.saiu) - (a.entrou + a.saiu)), porDia: Object.values(dia).sort((a, b) => a.d < b.d ? -1 : 1), ultimos: l.slice(-80).reverse() };
}
