/**
 * ★彡 ASTA MD 彡★ — LIVE PHOTO (foto com movimento) nos comandos de figurinha
 *
 * No WhatsApp uma Live Photo chega em DUAS mensagens:
 *   1) a foto (imageMessage) com contextInfo.pairedMediaType = MOTION_PHOTO_PARENT (5)
 *   2) o vídeo do movimento, numa mensagem "filha" (associatedChildMessage, associationType = MOTION_PHOTO)
 *      que aponta para a foto pelo ID (messageAssociation.parentMessageKey)
 *
 * O bot guarda o vídeo de cada Live Photo que passar por ele (memória + arquivo, 3 dias).
 * Quando alguém usa um comando de figurinha numa Live Photo, a foto é trocada pelo vídeo antes do comando
 * rodar: assim !s, !s2, !sc, !low… fazem figurinha ANIMADA (com som, igual vídeo; !soff / "mudo" = sem som).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARQ = path.resolve(__dirname, '..', '..', '..', 'database', 'livePhotos.json');
const MOTION_PHOTO = 12, PAR_PAI = 5, PAR_FILHO = 6;
const VALIDADE = 3 * 24 * 3600_000;

const MAPA = global.__astaLive || (global.__astaLive = new Map()); // id da foto -> { v: videoMessage, em }
let proto = null, carregado = false, timer = null;

async function P() { if (!proto) proto = (await import('baileys')).proto; return proto; }

async function carregar() {
  if (carregado) return; carregado = true;
  try {
    const pr = await P();
    const d = JSON.parse(fs.readFileSync(ARQ, 'utf-8'));
    for (const [id, x] of Object.entries(d)) {
      if (Date.now() - x.em > VALIDADE || MAPA.has(id)) continue;
      try { MAPA.set(id, { em: x.em, v: pr.Message.VideoMessage.toObject(pr.Message.VideoMessage.decode(Buffer.from(x.b, 'base64')), { longs: Number, bytes: Buffer }) }); } catch { }
    }
  } catch { }
}
function salvar() {
  if (timer) return;
  timer = setTimeout(async () => {
    timer = null;
    try {
      const pr = await P(); const out = {};
      for (const [id, x] of MAPA) { if (Date.now() - x.em > VALIDADE) { MAPA.delete(id); continue; } try { out[id] = { em: x.em, b: Buffer.from(pr.Message.VideoMessage.encode(x.v).finish()).toString('base64') }; } catch { } }
      fs.mkdirSync(path.dirname(ARQ), { recursive: true });
      fs.writeFileSync(ARQ + '.tmp', JSON.stringify(out)); fs.renameSync(ARQ + '.tmp', ARQ);
    } catch { }
  }, 5000);
  timer.unref?.();
}

/** chamado para TODA mensagem que chega: se for o vídeo de uma Live Photo, guarda */
export function aprender(info) {
  try {
    const m = info?.message; if (!m) return;
    const filho = m.associatedChildMessage?.message;
    const assoc = m.messageContextInfo?.messageAssociation || filho?.messageContextInfo?.messageAssociation;
    const video = filho?.videoMessage || (assoc ? m.videoMessage : null);
    if (!video) return;
    const ehMovimento = assoc?.associationType === MOTION_PHOTO || assoc?.associationType === 'MOTION_PHOTO' || video.contextInfo?.pairedMediaType === PAR_FILHO;
    const pai = assoc?.parentMessageKey?.id;
    if (!ehMovimento || !pai) return;
    MAPA.set(pai, { v: video, em: Date.now() });
    if (MAPA.size > 3000) { const velho = [...MAPA.entries()].sort((a, b) => a[1].em - b[1].em).slice(0, 500); for (const [k] of velho) MAPA.delete(k); }
    salvar();
  } catch { }
}

export const ehLivePhoto = (img) => img?.contextInfo?.pairedMediaType === PAR_PAI;

async function esperarVideo(id, ms) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) { const x = MAPA.get(id); if (x) return x.v; await new Promise(r => setTimeout(r, 250)); }
  return MAPA.get(id)?.v || null;
}

/**
 * Troca a foto pelo vídeo da Live Photo (na mensagem marcada ou na própria mensagem com o comando na legenda).
 * Devolve 'marcada' | 'legenda' | null.
 */
export async function trocarPorVideo(info) {
  await carregar();
  const m = info?.message; if (!m) return null;
  // 1) Live Photo MARCADA
  for (const tipo of Object.keys(m)) {
    const ctx = m[tipo]?.contextInfo;
    const q = ctx?.quotedMessage;
    if (!q?.imageMessage || !ctx.stanzaId) continue;
    const v = MAPA.get(ctx.stanzaId)?.v || (ehLivePhoto(q.imageMessage) ? await esperarVideo(ctx.stanzaId, 1500) : null);
    if (!v) return null;
    q.videoMessage = { ...v, contextInfo: undefined };
    delete q.imageMessage;
    return 'marcada';
  }
  // 2) comando na LEGENDA da própria Live Photo (o vídeo chega logo depois da foto)
  const img = m.imageMessage;
  if (img && (ehLivePhoto(img) || MAPA.has(info.key?.id))) {
    const v = await esperarVideo(info.key?.id, 5000);
    if (!v) return null;
    m.videoMessage = { ...v, caption: img.caption, contextInfo: img.contextInfo };
    delete m.imageMessage;
    return 'legenda';
  }
  return null;
}

/** comandos de figurinha que passam a aceitar Live Photo como vídeo */
export const COMANDOS_FIGURINHA = new Set(['st', 'stk', 'sticker', 's', 'sc', 'scirculo', 'scircle', 'st2', 'stk2', 'sticker2', 's2', 'sl', 'slegenda', 'figlegenda', 'stickerlegenda', 'scorte', 'scortar', 'scrop', 'semtarja', 'squadrado', 'sq', 'quadrado', 'squad', 's1x1', 'slote', 'stickerlote', 'figlote', 'low', 'slow', 'figlow', 'baixaqualidade']);
