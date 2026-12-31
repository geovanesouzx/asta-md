/**
 * ★彡 ASTA MD 彡★ — ASTA NO SITE DO JOGADOR
 * "Pergunte à Asta": responde perguntas sobre o próprio dinheiro com os dados da conta
 * (quanto tem, quanto gastou e ganhou, dívidas, fatura, empresas, investimentos, dicas).
 * Só lê. Não mexe em nada e não manda a pergunta para fora do bot.
 */
import * as ECO from './economiaPro.js';
import * as PORT from './portfolio.js';
import * as EMP from './empresas.js';

const fm = (n) => ECO.fmt(Math.round(Number(n) || 0));
const N = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const NOME = { investir: 'compras na bolsa', comprar: 'compras', resgatar: 'vendas na bolsa', vender: 'vendas', poupanca: 'poupança e caixinhas', cdb: 'CDB', comprarcota: 'cotas', vendercota: 'venda de cotas', pix: 'Pix', trabalhar: 'trabalho', bico: 'bicos', empresa: 'empresa', coletar: 'coletas da empresa', dividendos: 'dividendos', apostar: 'apostas', cassino: 'cassino', roleta: 'roleta', slot: 'caça-níquel', imposto: 'impostos', cartaocredito: 'cartão', emprestimo: 'empréstimo', parcela: 'parcelas', loja: 'loja', comprarvip: 'VIP', roubar: 'roubos', assalto: 'assaltos', diario: 'prêmio diário', depositarbanco: 'depósitos em banco', sacarbanco: 'saques de banco' };
const nomeCmd = (c) => NOME[c] || (c ? '.' + c : 'outros');
const SUG = ['Quanto eu tenho?', 'Quanto gastei essa semana?', 'Quanto ganhei hoje?', 'Quanto eu devo?', 'Como estão minhas empresas?', 'Me dá uma dica'];
function periodo(q) { if (/hoje|dia\b/.test(q)) return [1, 'hoje']; if (/mes|30/.test(q)) return [30, 'nos últimos 30 dias']; if (/ontem/.test(q)) return [2, 'desde ontem']; return [7, 'nos últimos 7 dias']; }
/* mexer o próprio dinheiro de um lugar para outro não é gasto nem ganho */
const TRANSF = new Set(['poupanca', 'cdb', 'depositar', 'dep', 'sacar', 'retirar', 'depositarbanco', 'sacarbanco', 'mover', 'caixinha', 'investir', 'resgatar', 'comprarcota', 'vendercota']);
function somaMov(id, dias, sinal) {
  let tot = 0; const por = {};
  for (const m of ECO.movimentos({ id, dias, limite: 5000 })) { const d = Number(m.delta) || 0; if (m.campo === 'divida' || !d || Math.sign(d) !== sinal) continue; if (TRANSF.has(m.cmd)) continue;
    tot += Math.abs(d); por[m.cmd || ''] = (por[m.cmd || ''] || 0) + Math.abs(d); }
  return { tot, top: Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 3) };
}
export async function responder(id, pergunta) {
  const DBm = await import('../../utils/database.js'); const econ = DBm.loadEconomy(), u = econ.users?.[id]; if (!u) return { resposta: 'Não achei a sua conta. Peça um link novo no grupo.', sugestoes: [] };
  const p = PORT.portfolio(econ, id) || {}; const q = N(pergunta).slice(0, 300); const linhas = [];
  const saldo = () => [`Você tem ${fm(p.patrimonio)} no total.`, `Na carteira: ${fm(p.carteira)}`, `No banco: ${fm(p.banco)}`, p.poupanca?.valor ? `Na poupança e caixinhas: ${fm(p.poupanca.valor)}` : '', p.total ? `Investido: ${fm(p.total)}` : ''].filter(Boolean);
  if (!q.trim()) linhas.push(...saldo());
  else if (/gast|gaste|sai[ru]|paguei|despes|perdi/.test(q)) { const [d, txt] = periodo(q), r = somaMov(id, d, -1); linhas.push(r.tot ? `Você gastou ${fm(r.tot)} ${txt}.` : `Você não gastou nada ${txt}.`); if (r.top.length) linhas.push('Onde mais saiu:', ...r.top.map(([c, v]) => `• ${nomeCmd(c)}: ${fm(v)}`)); }
  else if (/ganh|receb|entr|lucr|caiu na conta/.test(q)) { const [d, txt] = periodo(q), r = somaMov(id, d, 1); linhas.push(r.tot ? `Entraram ${fm(r.tot)} ${txt}.` : `Não entrou dinheiro ${txt}.`); if (r.top.length) linhas.push('De onde mais veio:', ...r.top.map(([c, v]) => `• ${nomeCmd(c)}: ${fm(v)}`)); }
  else if (/dev|divid|fatura|cartao|emprest|parcela|nome sujo|imposto/.test(q)) {
    const dv = Number(u.divida?.valor) || 0, imp = u.imposto && !u.imposto.pago ? Number(u.imposto.valor) || 0 : 0; let fat = 0; try { const SOC = await import('./economiaSocial.js'); const f = SOC.faturaAberta(u); fat = f ? Math.max(0, f.valor - (f.pago || 0)) : 0; } catch { }
    if (!dv && !fat && !imp) linhas.push('Você não deve nada agora. Continue assim!');
    else { linhas.push('O que você tem para pagar:'); if (dv) linhas.push(`• Dívida: ${fm(dv)}${u.divida?.negativado ? ' (nome sujo)' : ''}`); if (fat) linhas.push(`• Fatura do cartão: ${fm(fat)}`); if (imp) linhas.push(`• Imposto: ${fm(imp)}`); linhas.push('Dá para pagar tudo em Banco, na parte de contas a pagar.'); }
  }
  else if (/empres|negocio|caixa|loja/.test(q)) {
    const l = EMP.todasDe(u); if (!l.length) linhas.push('Você ainda não tem empresa. Em Empresas dá para abrir uma ou pedir uma de graça ao dono do bot.');
    else { const cx = l.reduce((a, e) => a + (Number(e.caixa) || 0), 0), lh = l.reduce((a, e) => { try { return a + EMP.lucroHora(e); } catch { return a; } }, 0); linhas.push(`Você tem ${l.length} ${l.length === 1 ? 'empresa' : 'empresas'}.`, l.length === 1 ? `Ela rende ${fm(lh)} por hora.` : `Juntas rendem ${fm(lh)} por hora.`, `No caixa agora: ${fm(cx)}${cx > 0 ? '. Toque em Coletar para trazer para a carteira.' : '.'}`); for (const e of l.slice(0, 5)) linhas.push(`• ${e.nome}: nível ${e.nivel}, caixa ${fm(e.caixa)}`); }
  }
  else if (/invest|rend|bolsa|acao|acoes|cripto|bitcoin|cota/.test(q)) { const lu = (p.lucroBolsa || 0) + (p.lucroCotas || 0); linhas.push(p.total ? `Você tem ${fm(p.total)} investidos.` : 'Você ainda não investiu nada.'); if (p.total) linhas.push(lu >= 0 ? `Desde que comprou, ganhou ${fm(lu)}.` : `Desde que comprou, perdeu ${fm(-lu)}.`); if (p.poupanca?.rendeu) linhas.push(`A poupança já rendeu ${fm(p.poupanca.rendeu)}.`); }
  else if (/dica|conselho|ajuda|fazer|economiz|melhor|devo fazer/.test(q)) {
    const dv = Number(u.divida?.valor) || 0, w = Number(u.wallet) || 0, cx = EMP.todasDe(u).reduce((a, e) => a + (Number(e.caixa) || 0), 0);
    if (dv) linhas.push(`• Pague a dívida de ${fm(dv)} primeiro: os juros crescem todo dia.`);
    if (cx > 0) linhas.push(`• Colete o caixa das empresas (${fm(cx)}). Caixa cheio para de render.`);
    if (w > 5000) linhas.push(`• Você tem ${fm(w)} parados na carteira. Na carteira pode ser roubado: guarde no banco ou numa caixinha, que rende.`);
    if (!p.total && w > 1000) linhas.push('• Experimente investir um pouco na bolsa, aos poucos.');
    if (!linhas.length) linhas.push('Suas contas estão em ordem. Que tal criar uma caixinha com uma meta?');
  }
  else if (/quanto|saldo|tenho|dinheiro|patrim|carteira|banco|conta/.test(q)) linhas.push(...saldo());
  else linhas.push('Ainda não sei responder isso. Eu entendo perguntas sobre: quanto você tem, quanto gastou ou ganhou, dívidas e fatura, empresas, investimentos e dicas.');
  return { resposta: linhas.join('\n'), sugestoes: SUG };
}
