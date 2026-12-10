// ★彡 ASTA MD 彡★ — REGISTRO DOS COMANDOS EXTRAS (v10.39)
// Junta todos os módulos, tira nomes que já existem no bot (o comando antigo sempre ganha)
// e entrega: tem(), executar(), secoes(menu) para os menus e as contagens.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as FEA from './m_fig_edit_alt.js';
import * as LV from './m_logo_vip.js';
import * as ADM from './m_adm.js';
import * as BN from './m_bn.js';
import * as RPG from './m_rpg.js';
import * as MEMB from './m_memb.js';
import * as FERR from './m_ferr.js';
import * as DDC from './m_down_dono_canal.js';
import { COMANDOS as CANAL_CMDS } from '../canal/canal.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const NOMES_MENU = { fig: '🎨 FIGURINHAS', edits: '🖼️ EDIÇÕES DE FOTO', alt: '🎚️ ÁUDIO E VÍDEO', logo: '🖌️ LOGOS', adm: '🛡️ ADMINISTRAÇÃO', dono: '👑 DONO', bn: '🎮 BRINCADEIRAS', rpg: '🗡️ RPG', memb: '👥 MEMBROS', ferr: '🧰 FERRAMENTAS', vip: '💎 VIP', down: '📥 DOWNLOADS', canal: '📡 CANAIS' };

function existentes() {
  const s = new Set(CANAL_CMDS.keys());
  try { const src = fs.readFileSync(path.join(AQUI, '..', '..', 'index.js'), 'utf-8'); for (const m of src.matchAll(/case\s+'([^']+)'\s*:/g)) s.add(m[1].toLowerCase()); } catch { }
  return s;
}
const REG = new Map();
const POR_MENU = {};
(function montar() {
  const ja = existentes();
  const todos = [...FEA.gerar(), ...LV.gerar(), ...ADM.gerar(), ...BN.gerar(), ...RPG.gerar(), ...MEMB.gerar(), ...FERR.gerar(), ...DDC.gerar()];
  for (const c of todos) {
    const n = String(c.n).toLowerCase();
    if (!/^[a-z0-9]+$/.test(n) || ja.has(n) || REG.has(n)) continue;
    REG.set(n, c);
    (POR_MENU[c.menu] = POR_MENU[c.menu] || []).push(n);
  }
})();

export const tem = (cmd) => REG.has(String(cmd || '').toLowerCase());
export const info = (cmd) => REG.get(String(cmd || '').toLowerCase());
export const contagem = () => Object.fromEntries(Object.entries(POR_MENU).map(([k, v]) => [k, v.length]));
export const total = () => REG.size;
export const lista = (menu) => POR_MENU[menu] || [];

// seções para o _render.js dos menus (grupos com 3 comandos por linha)
export function secoes(menu) {
  const nomes = POR_MENU[menu] || []; if (!nomes.length) return [];
  const grupos = new Map();
  for (const n of nomes) { const g = REG.get(n).grupo || 'Outros'; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(n); }
  return [{ t: `➕ ${NOMES_MENU[menu]?.replace(/^\S+\s/, '') || ''} — EXTRAS (${nomes.length})`, i: [...grupos].flatMap(([g, ns]) => [{ sub: `${g} (${ns.length})` }, { g: ns, n: 3 }]) }];
}
// texto simples (menu do canal e .menuextras)
export function textoMenu(menu, prefix) {
  const nomes = POR_MENU[menu] || []; const grupos = new Map();
  for (const n of nomes) { const g = REG.get(n).grupo || 'Outros'; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(n); }
  return [...grupos].map(([g, ns]) => `*${g}* (${ns.length})\n${ns.map(n => `${prefix}${n}`).join('  ')}`).join('\n\n');
}

export async function executar(ctx) {
  const c = REG.get(String(ctx.command).toLowerCase()); if (!c) return false;
  if (c.dono && !ctx.isOwnerOrSub) { await ctx.reply('👑 Esse comando é só para o dono do bot.'); return true; }
  if (c.adm) {
    if (!ctx.isGroup) { await ctx.reply('👥 Esse comando é só para grupos.'); return true; }
    if (!ctx.isGroupAdmin && !ctx.isOwnerOrSub) { await ctx.reply('🛡️ Só administradores podem usar.'); return true; }
  }
  if (ctx.isGroup && c.menu === 'bn' && !ctx.groupData?.modobrincadeira && !ctx.isOwnerOrSub) { await ctx.reply(`🎮 As brincadeiras estão desligadas neste grupo. Um admin liga com ${ctx.prefix}modobn`); return true; }
  if (ctx.isGroup && c.menu === 'rpg' && !ctx.groupData?.modorpg && !ctx.isOwnerOrSub) { await ctx.reply(`⚔️ O RPG está desligado neste grupo. Um admin liga com ${ctx.prefix}modorpg`); return true; }
  try { await c.run(ctx); }
  catch (e) { console.error(`[EXTRA ${c.n}]`, e?.message || e); await ctx.reply(`❌ Não consegui fazer isso agora: ${String(e?.message || e).slice(0, 120)}`); }
  return true;
}
export const vigiar = ADM.vigiar;
export const iniciarHorarios = ADM.iniciarHorarios;

global.__astaMegaCanal = (prefix) => textoMenu('canal', prefix);
