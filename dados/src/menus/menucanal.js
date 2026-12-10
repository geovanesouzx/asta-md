import { renderMenu } from './_render.js';
import { COMANDOS, ler } from '../funcs/canal/canal.js';
import { secoes as secoesExtras } from '../funcs/mega/index.js';

// Menu de CANAIS no mesmo visual dos outros menus (Grimório)
export default async function menuCanal(prefix, botName = 'MeuBot', userName = 'Usuário', design = {}) {
  const porCat = new Map();
  for (const c of COMANDOS.values()) {
    if (c.n === 'menucanal') continue;
    if (!porCat.has(c.cat)) porCat.set(c.cat, []);
    porCat.get(c.cat).push(c);
  }
  const secoes = [];
  const db = (() => { try { return ler(); } catch { return {}; } })();
  const ativo = db.ativo ? (db.canais?.[db.ativo]?.nome || 'definido') : 'nenhum';
  secoes.push({ t: '📡 COMO COMEÇAR', i: [`addcanal <link> — salva o canal (o bot precisa ser ADMIN dele)`, `canais — escolhe o canal ativo (atual: ${ativo})`, 'menucanal — este menu'] });
  for (const [cat, cmds] of porCat) {
    // 3 comandos por linha, igual aos outros menus (as explicações ficam no .comousarcanal)
    secoes.push({ t: cat, i: [{ g: cmds.map(c => c.n), n: 3 }] });
  }
  return renderMenu(prefix, botName, userName, design, [
    ...secoes,
    ...secoesExtras('canal', prefix)
  ], { rodape: `💡 Use no privado do bot. Posts com IA mostram a prévia com botão POSTAR (ou escreva "agora" no fim).\n📖 ${prefix}comousarcanal <comando> explica cada um.` });
}
