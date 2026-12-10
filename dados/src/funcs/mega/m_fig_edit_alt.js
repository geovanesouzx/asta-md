// Menus FIGURINHAS (fig), EDIÇÕES (edits) e ALTERADORES (alt)
import { CORES, COR, CORES12, GRADIENTES, pegarImagem, pegarVideo, pegarAudio, fig, foto, video, audio, sharp } from './base.js';
import { FORMAS, FILTROS, MOLDURAS, TAMANHOS, recortarForma, tingir, borda, fundo, gradiente, filtro, moldura, textoSobre, redimensionar } from './imgops.js';
import { ttp, ESTILOS_TTP, FONTES_TTP } from './texto.js';
import { VFX, videoFx, AFX, audioFx, FORMATOS_AUDIO, converterAudio } from './midia.js';
import { ff, comTmp } from './base.js';
import fs from 'fs';
import path from 'path';

const semImg = (ctx, oque = 'uma foto ou figurinha') => ctx.reply(`📸 Mande ou responda ${oque} com *${ctx.prefix}${ctx.command}*`);

export function gerar() {
  const L = [];
  const F = (n, d, run, menu, grupo) => L.push({ n, d, run, menu, grupo });

  /* ======================= FIGURINHAS ======================= */
  const imgFig = (op) => async (ctx) => { const b = await pegarImagem(ctx); if (!b) return semImg(ctx); return fig(ctx, await op(b, ctx)); };
  for (const [k, n, h] of CORES) F(`s${k}`, `figurinha tingida de ${n.toLowerCase()}`, imgFig((b) => tingir(b, h)), 'fig', 'Figurinha colorida');
  for (const [k, n, h] of CORES) F(`sborda${k}`, `figurinha com borda ${n.toLowerCase()}`, imgFig((b) => borda(b, h)), 'fig', 'Borda colorida');
  for (const [k, n, h] of CORES) F(`sfundo${k}`, `figurinha com fundo ${n.toLowerCase()}`, imgFig((b) => fundo(b, h)), 'fig', 'Fundo colorido');
  for (const [k, [n]] of Object.entries(FORMAS)) F(`s${k}`, `figurinha em formato de ${n.toLowerCase()}`, imgFig((b) => recortarForma(b, k)), 'fig', 'Formatos');
  for (const [k, [n]] of Object.entries(FORMAS)) for (const c of CORES12) F(`s${k}${c}`, `${n.toLowerCase()} com borda ${COR[c].n.toLowerCase()}`, imgFig((b) => recortarForma(b, k, COR[c].h)), 'fig', 'Formato + borda');
  for (const [k, [n]] of Object.entries(FILTROS)) F(`s${k}`, `figurinha: ${n.toLowerCase()}`, imgFig((b) => filtro(b, k)), 'fig', 'Filtros');
  for (const [nome, k, a, b2] of GRADIENTES) F(`sgrad${k.replace(/grad$/, '')}`, `figurinha com degradê ${nome}`, imgFig((b) => gradiente(b, a, b2)), 'fig', 'Degradê');
  for (const [nome, k, a, b2] of GRADIENTES) F(`sduo${k.replace(/grad$/, '')}`, `figurinha em duas cores (${nome})`, imgFig((b) => gradiente(b, a, b2, 'duo')), 'fig', 'Duas cores');
  for (const [k, n] of Object.entries(MOLDURAS)) F(`smoldura${k}`, `figurinha com moldura ${n.toLowerCase()}`, imgFig((b) => moldura(b, k)), 'fig', 'Molduras');
  for (const pos of ['cima', 'meio', 'baixo']) F(`sleg${pos}`, `figurinha com legenda ${pos === 'meio' ? 'no meio' : 'em ' + pos} (texto depois do comando)`, async (ctx) => { const b = await pegarImagem(ctx); if (!b || !ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto> respondendo uma foto`); return fig(ctx, await textoSobre(b, ctx.q, pos)); }, 'fig', 'Legenda');
  for (const [k, [n]] of Object.entries(VFX)) F(`sv${k}`, `figurinha animada: ${n.toLowerCase()} (vídeo/GIF)`, async (ctx) => { const v = await pegarVideo(ctx); if (!v) return semImg(ctx, 'um vídeo, GIF ou figurinha animada'); return fig(ctx, await videoFx(v, k, { max: 8, semAudio: true }), 'video'); }, 'fig', 'Animadas');
  const ttpRun = (o) => async (ctx) => { if (!ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto>`); return fig(ctx, await ttp(ctx.q, o)); };
  for (const [k, n, h] of CORES) F(`ttp${k}`, `figurinha de texto ${n.toLowerCase()}`, ttpRun({ cor: h }), 'fig', 'Texto colorido');
  for (const [k, n] of Object.entries(ESTILOS_TTP)) F(`ttp${k}`, `figurinha de texto: ${n.toLowerCase()}`, ttpRun({ estilo: k }), 'fig', 'Texto com estilo');
  for (const [k, f] of Object.entries(FONTES_TTP)) F(`ttpf${k}`, `figurinha de texto com a fonte ${k}`, ttpRun({ fonte: f }), 'fig', 'Texto com fonte');

  for (const [nome, k, a, b2] of GRADIENTES) F(`ttpgrad${k.replace(/grad$/, '')}`, `figurinha de texto em degradê ${nome}`, async (ctx) => { if (!ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto>`); const { cartao } = await import('./texto.js'); const img = await cartao(ctx.q, { a, b: b2, w: 512, h: 512 }); return fig(ctx, await sharp(img).composite([{ input: Buffer.from('<svg width="512" height="512"><rect width="512" height="512" rx="80" fill="#fff"/></svg>'), blend: 'dest-in' }]).png().toBuffer()); }, 'fig', 'Texto em degradê');
  /* ======================= EDIÇÕES DE FOTO ======================= */
  const imgFoto = (op, leg) => async (ctx) => { const b = await pegarImagem(ctx); if (!b) return semImg(ctx, 'uma foto'); return foto(ctx, await op(b, ctx), leg); };
  const grande = (b) => sharp(b, { failOn: 'none' }).rotate().resize(1280, 1280, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
  for (const [k, n, h] of CORES) F(`foto${k}`, `foto tingida de ${n.toLowerCase()}`, imgFoto(async (b) => sharp(await grande(b)).tint(h).jpeg().toBuffer(), `🎨 ${n}`), 'edits', 'Foto colorida');
  for (const [k, n, h] of CORES) F(`fotoborda${k}`, `foto com borda ${n.toLowerCase()}`, imgFoto(async (b) => sharp(await grande(b)).extend({ top: 40, bottom: 40, left: 40, right: 40, background: h }).jpeg().toBuffer()), 'edits', 'Borda');
  for (const [k, [n]] of Object.entries(FILTROS)) F(`foto${k}`, `foto: ${n.toLowerCase()}`, imgFoto((b) => filtro(b, k, 1280), `✨ ${n}`), 'edits', 'Filtros');
  for (const [k, [n]] of Object.entries(FORMAS)) F(`fotoforma${k}`, `foto recortada em ${n.toLowerCase()}`, imgFoto((b) => recortarForma(b, k)), 'edits', 'Formatos');
  for (const [k, [n]] of Object.entries(FORMAS)) for (const c of CORES12) F(`foto${k}${c}`, `foto em ${n.toLowerCase()} com borda ${COR[c].n.toLowerCase()}`, imgFoto((b) => recortarForma(b, k, COR[c].h)), 'edits', 'Formato + borda');
  for (const [nome, k, a, b2] of GRADIENTES) F(`fotograd${k.replace(/grad$/, '')}`, `foto com degradê ${nome}`, imgFoto((b) => gradiente(b, a, b2)), 'edits', 'Degradê');
  for (const [nome, k, a, b2] of GRADIENTES) F(`fotoduo${k.replace(/grad$/, '')}`, `foto em duas cores (${nome})`, imgFoto((b) => gradiente(b, a, b2, 'duo')), 'edits', 'Duas cores');
  for (const [k, n] of Object.entries(MOLDURAS)) F(`fotomoldura${k}`, `foto com moldura ${n.toLowerCase()}`, imgFoto((b) => moldura(b, k), `🖼️ ${n}`), 'edits', 'Molduras');
  for (const [k, [n, w, h]] of Object.entries(TAMANHOS)) { F(`foto${k}`, `recorta no tamanho ${n}`, imgFoto((b) => redimensionar(b, w, h, 'cover'), `📐 ${n}`), 'edits', 'Tamanhos'); F(`fotoencaixe${k}`, `encaixa sem cortar em ${n}`, imgFoto((b) => redimensionar(b, w, h, 'contain'), `📐 ${n} (sem cortar)`), 'edits', 'Tamanhos'); }
  for (const pos of ['cima', 'meio', 'baixo']) F(`fotoleg${pos}`, `foto com texto ${pos === 'meio' ? 'no meio' : 'em ' + pos}`, async (ctx) => { const b = await pegarImagem(ctx); if (!b || !ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto> respondendo uma foto`); return foto(ctx, await textoSobre(b, ctx.q, pos)); }, 'edits', 'Texto');
  for (const [k, , h] of CORES) F(`fototexto${k}`, `card de texto com fundo ${COR[k].n.toLowerCase()} (sem foto)`, async (ctx) => { if (!ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto>`); const { cartao } = await import('./texto.js'); return foto(ctx, await cartao(ctx.q, { a: h, cor: ['branco', 'creme', 'amarelo', 'bege', 'menta', 'lima', 'prata', 'pessego', 'neon', 'celeste'].includes(k) ? '#111' : '#fff' })); }, 'edits', 'Card de texto');

  for (const z of [1.2, 1.4, 1.6, 1.8, 2, 2.5, 3, 4, 5]) F(`fotozoom${String(z).replace('.', '')}`, `zoom de ${z}x no centro da foto`, imgFoto(async (b) => { const im = sharp(await grande(b)); const m = await im.metadata(); const w = Math.round(m.width / z), h = Math.round(m.height / z); return sharp(await grande(b)).extract({ left: Math.round((m.width - w) / 2), top: Math.round((m.height - h) / 2), width: w, height: h }).resize(m.width, m.height).jpeg().toBuffer(); }, `🔍 Zoom ${z}x`), 'edits', 'Zoom e giro');
  for (const g of [15, 30, 45, 60, 120, 135, 150]) F(`fotogirar${g}`, `gira a foto ${g}°`, imgFoto(async (b) => sharp(await grande(b)).rotate(g, { background: '#ffffff' }).jpeg().toBuffer()), 'edits', 'Zoom e giro');
  for (const r of [20, 40, 60, 80, 100, 140, 200, 300]) F(`fotocantos${r}`, `cantos arredondados (${r}px)`, imgFoto(async (b) => { const im = await grande(b); const m = await sharp(im).metadata(); return sharp(im).composite([{ input: Buffer.from(`<svg width="${m.width}" height="${m.height}"><rect width="${m.width}" height="${m.height}" rx="${r}" fill="#fff"/></svg>`), blend: 'dest-in' }]).png().toBuffer(); }), 'edits', 'Zoom e giro');
  for (const [nome, k, a, b2] of GRADIENTES) F(`fototextograd${k.replace(/grad$/, '')}`, `card de texto em degradê ${nome} (sem foto)`, async (ctx) => { if (!ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto>`); const { cartao } = await import('./texto.js'); return foto(ctx, await cartao(ctx.q, { a, b: b2 })); }, 'edits', 'Card de texto');
  /* ======================= ALTERADORES (áudio e vídeo) ======================= */
  const semAud = (ctx) => ctx.reply(`🎧 Mande ou responda um *áudio* ou *vídeo* com *${ctx.prefix}${ctx.command}*`);
  for (const [k, [n]] of Object.entries(AFX)) F(k, `áudio: ${n.toLowerCase()}`, async (ctx) => { const a = await pegarAudio(ctx); if (!a) return semAud(ctx); return audio(ctx, await audioFx(a, k)); }, 'alt', 'Efeitos de áudio');
  for (const [k, [n]] of Object.entries(AFX)) F(`va${k}`, `efeito no som do vídeo: ${n.toLowerCase()}`, async (ctx) => {
    const v = await pegarVideo(ctx); if (!v) return ctx.reply(`🎬 Responda um *vídeo* com *${ctx.prefix}${ctx.command}*`);
    const out = await comTmp(async (d) => { const e = path.join(d, 'i.mp4'), s = path.join(d, 'o.mp4'); fs.writeFileSync(e, v); await ff(['-i', e, '-t', '300', '-c:v', 'copy', '-af', AFX[k][1], '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', s]); return fs.readFileSync(s); });
    return video(ctx, out, `🎚️ ${n}`);
  }, 'alt', 'Efeito no som do vídeo');
  for (const [k, [n]] of Object.entries(VFX)) F(`v${k}`, `vídeo: ${n.toLowerCase()}`, async (ctx) => { const v = await pegarVideo(ctx); if (!v) return ctx.reply(`🎬 Responda um *vídeo* com *${ctx.prefix}${ctx.command}*`); return video(ctx, await videoFx(v, k, { max: 60 }), `🎬 ${n}`); }, 'alt', 'Efeitos de vídeo');
  for (const fmt of Object.keys(FORMATOS_AUDIO)) F(`para${fmt}`, `converte o áudio/vídeo para ${fmt.toUpperCase()}`, async (ctx) => { const a = await pegarAudio(ctx); if (!a) return semAud(ctx); const out = await converterAudio(a, fmt); return ctx.nazu.sendMessage(ctx.from, { document: out, mimetype: FORMATOS_AUDIO[fmt][1], fileName: `audio.${fmt}` }, { quoted: ctx.info }); }, 'alt', 'Converter');
  const vproc = (vf, extra = [], leg = '', pre = []) => async (ctx) => { const v = await pegarVideo(ctx); if (!v) return ctx.reply(`🎬 Responda um *vídeo* com *${ctx.prefix}${ctx.command}*`); const out = await comTmp(async (d) => { const e = path.join(d, 'i.mp4'), s = path.join(d, 'o.mp4'); fs.writeFileSync(e, v); await ff([...pre, '-i', e, ...(vf ? ['-vf', `${vf},scale=trunc(iw/2)*2:trunc(ih/2)*2`] : []), ...extra, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', s]); return fs.readFileSync(s); }); return video(ctx, out, leg); };
  for (const [k, [n, w, h]] of Object.entries(TAMANHOS)) F(`vid${k}`, `vídeo no tamanho ${n}`, vproc(`scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2`, ['-c:a', 'aac'], `📐 ${n}`), 'alt', 'Tamanho do vídeo');
  for (const s of [5, 10, 15, 20, 30, 45, 60]) F(`vprimeiros${s}`, `só os primeiros ${s} segundos do vídeo`, vproc(null, ['-t', String(s), '-c:a', 'aac']), 'alt', 'Cortes rápidos');
  for (const s of [5, 10, 15, 20, 30, 45, 60]) F(`vultimos${s}`, `só os últimos ${s} segundos do vídeo`, vproc(null, ['-c:a', 'aac'], '', ['-sseof', `-${s}`]), 'alt', 'Cortes rápidos');
  for (const fps of [5, 10, 15, 24, 30, 60]) F(`vfps${fps}`, `vídeo com ${fps} quadros por segundo`, vproc(`fps=${fps}`, ['-c:a', 'aac']), 'alt', 'Quadros e qualidade');
  for (const q of [144, 240, 360, 480, 720, 1080]) F(`vqualidade${q}`, `vídeo em ${q}p`, vproc(`scale=-2:${q}`, ['-c:a', 'aac']), 'alt', 'Quadros e qualidade');
  F('vmudo', 'tira o som do vídeo', vproc(null, ['-an']), 'alt', 'Quadros e qualidade');
  for (const [k, n, h] of CORES.slice(0, 20)) F(`vcor${k}`, `vídeo com tom ${n.toLowerCase()}`, vproc(`colorbalance=${(() => { const r = parseInt(h.slice(1, 3), 16) / 255 - 0.5, g = parseInt(h.slice(3, 5), 16) / 255 - 0.5, b = parseInt(h.slice(5, 7), 16) / 255 - 0.5; return `rm=${(r * 0.6).toFixed(2)}:gm=${(g * 0.6).toFixed(2)}:bm=${(b * 0.6).toFixed(2)}`; })()}`, ['-c:a', 'aac'], `🎨 ${n}`), 'alt', 'Vídeo colorido');
  return L;
}
