/**
 * ★彡 ASTA MD 彡★ — montador de menus
 * Todos os menus usam o mesmo desenho (bordas e ícones do !designmenu).
 *
 * Seção: { t: 'TÍTULO', i: [itens] }
 * Item:
 *   'cmd args — descrição'      -> uma linha
 *   { sub: 'SUBTÍTULO' }        -> subtítulo dentro da seção
 *   { g: ['a', 'b', 'c'], n: 3 } -> vários comandos curtos por linha (listas grandes)
 *   { nl: true, ... }            -> só aparece fora do modo lite
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { negrito, frase, temaAtivo, sortear } from '../funcs/utils/temaGrimorio.js';

const PKG = (() => { try { return JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'package.json'), 'utf-8')); } catch { return {}; } })();
const SAUDACOES = {
  madrugada: ['🌌 Madrugada mágica, mago!', '🦉 Acordado a essa hora, mago?', '🌙 Os magos da madrugada são os mais fortes!', '✨ Treinando de madrugada, hein?', '🌠 A lua está do seu lado, mago!', '🕯️ Boa madrugada, guardião do grimório!'],
  manha: ['☀️ Bom dia, mago!', '🌅 Bom dia! Hora de treinar!', '🍞 Bom dia! Café e magia?', '🌤️ Bom dia, capitão do seu destino!', '🐓 Bom dia! O reino acordou com você.', '☘️ Bom dia! Que o trevo te guie hoje.'],
  tarde: ['🌤️ Boa tarde, mago!', '⚔️ Boa tarde! Pronto pra missão?', '🌻 Boa tarde! A mana está cheia.', '☕ Boa tarde! Pausa pra um feitiço?', '🏰 Boa tarde, defensor do reino!', '☘️ Boa tarde! Supere seus limites.'],
  noite: ['🌙 Boa noite, mago!', '🌌 Boa noite! As estrelas brilham pra você.', '🔥 Boa noite! A magia não dorme.', '🌠 Boa noite, guardião do grimório!', '🕯️ Boa noite! Hora dos feitiços noturnos.', '☘️ Boa noite! Nunca desista.']
};
function renderGrimorio(prefix, botName, userName, sections, lite, rodape) {
  const agora = new Date();
  const fmt = (o) => agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', ...o });
  const h = Number(fmt({ hour: '2-digit', hour12: false }));
  const per = h < 5 ? 'madrugada' : h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite';
  const nomeBot = String(botName || 'ASTA MD').replace(/[^A-Za-zÀ-ÿ0-9 ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase() || 'ASTA MD';
  const out = [];
  out.push(`⠀⠀⠀☘️ ━━━━━━━━━━━━━━━ ☘️\n   ${negrito('GRIMÓRIO DE ' + nomeBot)}\n⠀⠀⠀⠀⠀☘️ ━━━━━━━━━━━━━━━ ☘️`);
  const info = [`🧙 Nome: ${userName}`, sortear('saud_' + per, SAUDACOES[per]), `📅 ${fmt({ day: '2-digit', month: '2-digit', year: 'numeric' })} · ⏰ ${fmt({ hour: '2-digit', minute: '2-digit' })}`, `🔮 Prefixo: [ ${prefix} ]`];
  if (PKG.astaComandos) info.push(`📜 Feitiços: ${Number(PKG.astaComandos).toLocaleString('pt-BR')}`);
  if (PKG.version) info.push(`⚙️ Versão: v${PKG.version}`);
  out.push(`╔═══════ ◈ ${negrito('MAGO')} ◈ ═══════╗\n${info.map(l => '║ ' + l).join('\n')}\n╚═════════════════════════╝`);
  const vistos = new Set();
  for (const sec of sections) {
    if (!sec || (sec.nl && lite)) continue;
    const linhas = [];
    for (const it of sec.i || []) {
      if (!it) continue;
      if (typeof it === 'object' && it.nl && lite) continue;
      if (typeof it === 'string') {
        for (const c of soComandos(it)) { if (vistos.has(c)) continue; vistos.add(c); linhas.push(`  ╠ ✦ ${prefix}${c}`); }
        continue;
      }
      if (it.sub) { linhas.push('  ║', `  ╠═ ${negrito(it.sub)}`); continue; }
      if (it.c) { linhas.push(`  ╠ ✦ ${prefix}${it.c}`); continue; }
      if (it.txt) { linhas.push(`  ╠ ✦ ${it.txt}`); continue; }
      if (it.g) {
        const lista = it.g.filter((x) => !(lite && typeof x === 'object' && x.nl)).map((x) => (typeof x === 'object' ? x.c : x));
        const n = 1; // um comando por linha em todos os menus
        for (let k = 0; k < lista.length; k += n) linhas.push(`  ╠ ✦ ${lista.slice(k, k + n).map((c) => `${prefix}${c}`).join('  ')}`);
      }
    }
    if (!linhas.length) continue;
    const m = /^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u.exec(sec.t);
    const ic = m ? m[1] : '📖', tit = m ? m[2] : sec.t;
    out.push(`  ${ic} ═══〘 ${negrito(tit)} 〙═══ ${ic}\n  ║\n${linhas.join('\n')}\n  ║\n  ╚══════════ ☘️ ═════════`);
  }
  if (rodape) out.push(rodape);
  out.push(`  ${frase()}`);
  return out.join('\n\n');
}

export function renderMenu(prefix, botName, userName, design = {}, sections = [], { lite = false, rodape = '' } = {}) {
  if (temaAtivo() && !Array.isArray(design?.__colherAjuda)) return renderGrimorio(prefix, botName, userName, sections, lite, rodape);
  const {
    header = `╭┈⊰ 🌸 『 *${botName}* 』\n┊Olá, #user#!\n╰─┈┈┈┈┈◜❁◞┈┈┈┈┈─╯`,
    menuTopBorder = '╭┈',
    bottomBorder = '╰─┈┈┈┈┈◜❁◞┈┈┈┈┈─╯',
    menuTitleIcon = '🍧ฺꕸ▸',
    menuItemIcon = '•.̇𖥨֗💜⭟',
    separatorIcon = '❁',
    middleBorder = '┊'
  } = design || {};
  // modo "colher ajuda": devolve os itens com a explicação (usado pela ajuda automática dos comandos)
  if (Array.isArray(design?.__colherAjuda)) {
    for (const sec of sections) {
      if (!sec) continue;
      for (const it of sec.i || []) if (typeof it === 'string') design.__colherAjuda.push({ cat: sec.t, item: it });
    }
    return '';
  }
  const out = [String(header).replace(/#user#/g, userName)];
  const vistos = new Set();
  for (const sec of sections) {
    if (!sec || (sec.nl && lite)) continue;
    const linhas = [];
    for (const it of sec.i || []) {
      if (!it) continue;
      if (typeof it === 'object' && it.nl && lite) continue;
      if (typeof it === 'string') {
        // no menu aparece só o comando (o "como usar" aparece quando a pessoa manda o comando sem nada)
        for (const c of soComandos(it)) {
          if (vistos.has(c)) continue;
          vistos.add(c);
          linhas.push(`${middleBorder}${menuItemIcon}${prefix}${c}`);
        }
        continue;
      }
      if (it.sub) { if (linhas.length) linhas.push(middleBorder); linhas.push(`${middleBorder}${menuTitleIcon} *${it.sub}*`); continue; }
      if (it.c) { linhas.push(`${middleBorder}${menuItemIcon}${prefix}${it.c}`); continue; }
      if (it.txt) { linhas.push(`${middleBorder}${menuItemIcon}${it.txt}`); continue; }
      if (it.g) {
        const lista = it.g.filter((x) => !(lite && typeof x === 'object' && x.nl)).map((x) => (typeof x === 'object' ? x.c : x));
        const n = 1; // um comando por linha em todos os menus
        for (let k = 0; k < lista.length; k += n) linhas.push(`${middleBorder}${menuItemIcon}${lista.slice(k, k + n).map((c) => `${prefix}${c}`).join('  ')}`);
      }
    }
    if (!linhas.length) continue;
    out.push(`${menuTopBorder}${separatorIcon} *${sec.t}*\n${middleBorder}\n${linhas.join('\n')}\n${bottomBorder}`);
  }
  if (rodape) out.push(rodape);
  return out.join('\n\n');
}

/** opção que não é comando (ex.: "args", "@user", "on/off", "<texto>") */
const ehArgumento = (w) => !w || /^[<\[@(]/.test(w) || /^\d/.test(w) || w.includes('/') || w.includes('|');

/**
 * "mute @user · desmute @user — silencia" -> ['mute', 'desmute']
 * "uno criar · entrar · jogar <nº>"         -> ['uno']  (são opções do mesmo comando)
 */
export function soComandos(item) {
  const parte = String(item).split(' — ')[0];
  const segs = parte.split(' · ');
  const p0 = segs[0].trim().split(/\s+/);
  const out = [p0[0]];
  const opcoesDoMesmo = p0.length > 1 && (!ehArgumento(p0[1]) || p0[1].includes('/')); // "antitoxic on/off · config" = opções
  for (const sg of segs.slice(1)) {
    const w = sg.trim().split(/\s+/)[0];
    if (!w || ehArgumento(w)) continue;
    if (!opcoesDoMesmo || w.startsWith(p0[0])) out.push(w);
  }
  return out.filter(Boolean);
}

/** só fora do modo lite */
export const NL = (c) => ({ c, nl: true });
