// Menu RPG E ECONOMIA (rpg): profissões, caçar, minerar, pescar, plantar, cozinhar, forjar, explorar,
// masmorras, arena e venda dos itens coletados (usa as moedas da economia do bot).
import { rnd, sorte, moedas, espera, fmtSeg, dbLer, dbSalvar } from './base.js';

export const JOBS = 'padeiro|pedreiro|medico|professor|programador|motorista|cozinheiro|bombeiro|policial|enfermeiro|advogado|engenheiro|arquiteto|designer|youtuber|streamer|cantor|dancarino|ator|pintor|fotografo|jornalista|carteiro|entregador|garcom|barbeiro|cabeleireiro|manicure|eletricista|encanador|mecanico|jardineiro|faxineiro|vendedor|caixa|gerente|piloto|marinheiro|astronauta|cientista|veterinario|dentista|psicologo|nutricionista|personal|atleta|jogadorfutebol|tatuador|confeiteiro|chef|pescador|fazendeiro|minerador|lenhador|ferreiro|alfaiate|costureiro|sapateiro|seguranca|detetive'.split('|');
export const ITENS = {
  cacar: ['coelho:15', 'pato:18', 'veado:45', 'javali:60', 'urso:120', 'lobo:80', 'raposa:55', 'faisao:30', 'peru:35', 'capivara:40', 'tatu:28', 'paca:50', 'cutia:32', 'jacare:110', 'onca:200', 'cobra:38', 'lagarto:22', 'esquilo:12', 'codorna:16', 'perdiz:20'],
  minerar: ['pedra:3', 'carvao:8', 'cobre:14', 'ferro:22', 'prata:45', 'ouro:90', 'diamante:300', 'esmeralda:220', 'rubi:200', 'safira:210', 'ametista:120', 'quartzo:35', 'obsidiana:150', 'cristal:80', 'platina:260'],
  pescar: ['sardinha:6', 'tilapia:14', 'tucunare:40', 'pirarucu:150', 'dourado:70', 'salmao:60', 'atum:85', 'bagre:18', 'pacu:25', 'robalo:55', 'lambari:5', 'traira:22', 'piranha:30', 'carpa:20', 'tubarao:400'],
  plantar: ['alface:4', 'tomate:6', 'cenoura:5', 'batata:5', 'milho:7', 'feijao:6', 'arroz:6', 'morango:15', 'melancia:20', 'abobora:18', 'uva:16', 'cafe:25', 'cacau:30', 'mandioca:8', 'girassol:12'],
  cozinhar: ['pao:10', 'bolo:30', 'pizza:45', 'lasanha:55', 'feijoada:60', 'brigadeiro:20', 'coxinha:15', 'pastel:14', 'acaraje:35', 'moqueca:70', 'churrasco:80', 'tapioca:12', 'cuscuz:10', 'pudim:28', 'sushi:65'],
  forjar: ['adaga:40', 'espada:90', 'machado:75', 'lanca:70', 'arco:60', 'escudo:85', 'elmo:65', 'armadura:180', 'botas:45', 'luvas:35', 'martelo:80', 'katana:160', 'cajado:120', 'besta:110', 'tridente:140']
};
export const VERBO = { cacar: ['🏹', 'caçou', 'caçar'], minerar: ['⛏️', 'minerou', 'minerar'], pescar: ['🎣', 'pescou', 'pescar'], plantar: ['🌱', 'colheu', 'plantar'], cozinhar: ['🍳', 'cozinhou', 'cozinhar'], forjar: ['⚒️', 'forjou', 'forjar'] };
export const LUGARES = 'floresta|deserto|caverna|vulcao|pantano|montanha|praia|ilha|castelo|ruinas|cemiterio|templo|mina|geleira|selva|cidadeperdida|fundodomar|ceu|abismo|labirinto|torre|masmorra|biblioteca|esgoto|fazenda|vila|porto|mercado|arena|coliseu|oasis|cachoeira|bosque|cratera|navio|trem|metro|shopping|escola|hospital'.split('|');
export const TREINOS = { forca: 'força', defesa: 'defesa', agilidade: 'agilidade', magia: 'magia', vida: 'vida', sorte: 'sorte', mira: 'mira', furtividade: 'furtividade', resistencia: 'resistência', inteligencia: 'inteligência' };

const inv = () => dbLer('rpgextra', {});
const salva = (d) => dbSalvar('rpgextra', d);
const eu = (d, j) => (d[j] = d[j] || { itens: {}, attr: {}, andar: 0, arena: 0 });

export function gerar() {
  const L = [];
  const R = (n, d, run, grupo) => L.push({ n, d, run, menu: 'rpg', grupo });
  const cd = (ctx, k, ms) => { const s = espera(`${ctx.sender}|${k}`, ms); if (s) { ctx.reply(`⏳ Descanse um pouco: volte em *${fmtSeg(s)}*.`); return true; } return false; };
  for (const j of JOBS) R(`job${j}`, `trabalha de ${j} e ganha moedas (a cada 30 min)`, async (ctx) => { if (cd(ctx, `job${j}`, 30 * 60_000)) return; const g = rnd(40, 220); const tot = moedas(ctx, ctx.sender, g); return ctx.reply(`💼 Você trabalhou de *${j}* e ganhou *${g}* moedas!\n💰 Carteira: ${tot}`); }, 'Profissões');
  for (const [acao, lista] of Object.entries(ITENS)) {
    const [em, fez, verbo] = VERBO[acao];
    for (const it of lista) {
      const [nome, valor] = it.split(':');
      R(`${acao}${nome}`, `tenta ${verbo} ${nome} (vale ${valor} moedas)`, async (ctx) => {
        if (cd(ctx, `${acao}`, 2 * 60_000)) return;
        const d = inv(); const u = eu(d, ctx.sender); const bonus = (u.attr.sorte || 0) * 2;
        if (rnd(1, 100) > 65 + bonus) { salva(d); return ctx.reply(`${em} Não foi dessa vez... você não conseguiu ${verbo} ${nome}. Tente de novo em 2 min.`); }
        const q = rnd(1, 3); u.itens[nome] = (u.itens[nome] || 0) + q; salva(d);
        return ctx.reply(`${em} Você ${fez} *${q}x ${nome}*!\n🎒 Agora tem ${u.itens[nome]}.\n💰 Venda com ${ctx.prefix}vender${nome}`);
      }, `${verbo[0].toUpperCase() + verbo.slice(1)}`);
      R(`vender${nome}`, `vende todos os seus ${nome} (${valor} moedas cada)`, async (ctx) => {
        const d = inv(); const u = eu(d, ctx.sender); const q = u.itens[nome] || 0;
        if (!q) return ctx.reply(`🎒 Você não tem ${nome}. Consiga com ${ctx.prefix}${acao}${nome}`);
        delete u.itens[nome]; salva(d); const g = q * Number(valor); const tot = moedas(ctx, ctx.sender, g);
        return ctx.reply(`💰 Vendeu *${q}x ${nome}* por *${g}* moedas!\n💳 Carteira: ${tot}`);
      }, 'Vender itens');
    }
  }
  R('mochila', 'mostra os itens coletados no RPG extra', async (ctx) => { const u = eu(inv(), ctx.sender); const it = Object.entries(u.itens); return ctx.reply(`🎒 *MOCHILA*\n\n${it.length ? it.map(([k, v]) => `• ${k}: ${v}`).join('\n') : 'Vazia. Use os comandos de caçar, minerar, pescar...'}\n\n💪 Atributos: ${Object.entries(u.attr).map(([k, v]) => `${k} ${v}`).join(', ') || 'nenhum'}\n🏰 Masmorra: andar ${u.andar} · 🏟️ Arena: nível ${u.arena}`); }, 'Vender itens');
  R('vendertudo', 'vende todos os itens da mochila', async (ctx) => { const d = inv(); const u = eu(d, ctx.sender); let g = 0; for (const [k, q] of Object.entries(u.itens)) { const v = Object.values(ITENS).flat().find(x => x.startsWith(k + ':')); g += q * Number(v?.split(':')[1] || 1); } u.itens = {}; salva(d); const tot = moedas(ctx, ctx.sender, g); return ctx.reply(`💰 Vendeu tudo por *${g}* moedas!\n💳 Carteira: ${tot}`); }, 'Vender itens');
  for (const l of LUGARES) R(`explorar${l}`, `explora ${l} em busca de tesouro (risco!)`, async (ctx) => { if (cd(ctx, 'explorar', 5 * 60_000)) return; const r = rnd(1, 100); if (r <= 15) { const p = rnd(20, 120); moedas(ctx, ctx.sender, -p); return ctx.reply(`💀 Você se perdeu em *${l}* e perdeu *${p}* moedas.`); } const g = r > 95 ? rnd(500, 1500) : rnd(30, 250); const tot = moedas(ctx, ctx.sender, g); return ctx.reply(`🗺️ Explorando *${l}* você achou ${r > 95 ? 'um *TESOURO LENDÁRIO*' : 'um baú'} com *${g}* moedas!\n💰 ${tot}`); }, 'Explorar');
  for (const [k, n] of Object.entries(TREINOS)) R(`treinar${k}`, `treina ${n} (custa 50 moedas, a cada 10 min)`, async (ctx) => { if (moedas(ctx, ctx.sender) < 50) return ctx.reply('💸 Precisa de 50 moedas.'); if (cd(ctx, 'treinar', 10 * 60_000)) return; moedas(ctx, ctx.sender, -50); const d = inv(); const u = eu(d, ctx.sender); u.attr[k] = (u.attr[k] || 0) + 1; salva(d); return ctx.reply(`💪 ${n[0].toUpperCase() + n.slice(1)} agora no nível *${u.attr[k]}*!`); }, 'Treinar');
  for (let a = 1; a <= 50; a++) R(`masmorra${a}`, `enfrenta o andar ${a} da masmorra (precisa ter passado o ${a - 1})`, async (ctx) => {
    const d = inv(); const u = eu(d, ctx.sender); if (u.andar < a - 1) return ctx.reply(`🔒 Primeiro passe o andar ${u.andar + 1} (${ctx.prefix}masmorra${u.andar + 1}).`);
    if (cd(ctx, 'masmorra', 3 * 60_000)) return;
    const poder = Object.values(u.attr).reduce((x, y) => x + y, 0) * 3 + rnd(1, 100); const dif = a * 4 + 30;
    if (poder >= dif) { const g = a * rnd(15, 30); if (a > u.andar) u.andar = a; salva(d); const tot = moedas(ctx, ctx.sender, g); return ctx.reply(`🏰 Andar *${a}* vencido! +${g} moedas\n💰 ${tot}`); }
    salva(d); return ctx.reply(`☠️ Você caiu no andar ${a} (força ${poder} × dificuldade ${dif}). Treine atributos e tente de novo!`);
  }, 'Masmorra');
  for (let n = 1; n <= 20; n++) R(`arena${n}`, `luta na arena nível ${n} (aposta ${n * 25} moedas)`, async (ctx) => {
    const ap = n * 25; if (moedas(ctx, ctx.sender) < ap) return ctx.reply(`💸 Precisa de ${ap} moedas.`); if (cd(ctx, 'arena', 2 * 60_000)) return;
    const d = inv(); const u = eu(d, ctx.sender); const chance = Math.min(85, 55 - n * 2 + (u.attr.forca || 0) * 2 + (u.attr.agilidade || 0));
    if (rnd(1, 100) <= chance) { moedas(ctx, ctx.sender, ap); if (n > u.arena) u.arena = n; salva(d); return ctx.reply(`🏟️ VITÓRIA no nível ${n}! +${ap} moedas`); }
    moedas(ctx, ctx.sender, -ap); return ctx.reply(`🏟️ Derrota no nível ${n}... -${ap} moedas`);
  }, 'Arena');
  for (const lista of Object.values(ITENS)) for (const it of lista) { const nome = it.split(':')[0]; R(`dar${nome}`, `dá todos os seus ${nome} para a pessoa marcada`, async (ctx) => { const alvo = ctx.menc_os2; if (!alvo || alvo === ctx.sender) return ctx.reply(`Marque quem vai receber: ${ctx.prefix}${ctx.command} @pessoa`); const d = inv(); const u = eu(d, ctx.sender); const q = u.itens[nome] || 0; if (!q) return ctx.reply(`🎒 Você não tem ${nome}.`); delete u.itens[nome]; const o = eu(d, alvo); o.itens[nome] = (o.itens[nome] || 0) + q; salva(d); return ctx.nazu.sendMessage(ctx.from, { text: `🎁 @${ctx.sender.split('@')[0]} deu *${q}x ${nome}* para @${alvo.split('@')[0]}!`, mentions: [ctx.sender, alvo] }); }, 'Dar itens'); }
  const CHEFES = 'Golem de Pedra|Dragão Vermelho|Rei Esqueleto|Hidra|Kraken|Minotauro|Lich|Fênix Sombria|Ciclope|Basilisco|Quimera|Grifo|Leviatã|Behemoth|Cérbero|Medusa|Titã de Gelo|Senhor dos Lobos|Rainha Aranha|Mago Negro|Vampiro Ancião|Lobisomem Alfa|Gárgula|Djinn|Serpente Marinha|Colosso de Ferro|Demônio do Fogo|Ent Ancião|Wyvern|Dragão Dourado'.split('|');
  CHEFES.forEach((nome, i) => { const k = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''); R(`chefe${k}`, `enfrenta ${nome} sozinho (nível ${i + 1})`, async (ctx) => { if (cd(ctx, 'chefe', 10 * 60_000)) return; const u = eu(inv(), ctx.sender); const poder = Object.values(u.attr).reduce((x, y) => x + y, 0) * 4 + u.andar + rnd(1, 120); const dif = 40 + i * 12; if (poder >= dif) { const g = 150 + i * 60; const tot = moedas(ctx, ctx.sender, g); return ctx.reply(`⚔️ Você derrotou *${nome}*! +${g} moedas\n💰 ${tot}`); } return ctx.reply(`💥 *${nome}* venceu (seu poder ${poder} × ${dif}). Treine e volte em 10 min!`); }, 'Chefões'); });
  for (const v of [10, 50, 100, 500, 1000, 5000]) R(`apostar${v}`, `aposta ${v} moedas (50% de dobrar)`, async (ctx) => { if (moedas(ctx, ctx.sender) < v) return ctx.reply(`💸 Precisa de ${v} moedas.`); const w = Math.random() < 0.48; const tot = moedas(ctx, ctx.sender, w ? v : -v); return ctx.reply(`${w ? '🎉 Ganhou' : '😢 Perdeu'} *${v}* moedas!\n💰 ${tot}`); }, 'Apostas');
  return L;
}
export { sorte };
