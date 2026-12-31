/**
 * ★彡 ASTA MD 彡★ — MÍDIA SEGURA
 * Muitos comandos (brincadeiras, interações, rankings...) mandam fotos/vídeos de links da internet.
 * Quando um link sai do ar (ex.: o telegra.ph parou de hospedar arquivos), o envio dava erro e o
 * comando inteiro falhava. Aqui o bot baixa o arquivo antes (com tempo limite) e, se o link estiver
 * fora do ar, manda só o texto/legenda — o comando continua funcionando.
 */
import axios from 'axios';
import { temaCompleto } from '../funcs/utils/temaGrimorio.js';
import { corrigirMencoes } from './mencoes.js';
import { clarear } from '../funcs/utils/clareza.js';

const TIPOS = ['image', 'video', 'sticker', 'audio', 'document'];
const MORTAS = new Map();   // url -> { t, dur } (link quebrado: 6 h sem tentar; erro de rede: 10 min)
const CACHE = new Map();    // url -> Buffer (links que funcionam, até 40 arquivos pequenos)
const AVISADAS = new Set();
const SEIS_H = 6 * 3600_000;

async function baixar(url) {
  const morta = MORTAS.get(url);
  if (morta && Date.now() - morta.t < morta.dur) throw new Error('link fora do ar (já testado)');
  const c = CACHE.get(url);
  if (c) { CACHE.delete(url); CACHE.set(url, c); return c; }
  const r = await axios.get(url, {
    responseType: 'arraybuffer', timeout: 15_000, maxContentLength: 64 * 1024 * 1024, maxRedirects: 5,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', Accept: '*/*' },
    validateStatus: (s) => s >= 200 && s < 300
  });
  const buf = Buffer.from(r.data);
  const tipo = String(r.headers?.['content-type'] || '');
  if (buf.length < 200 || /text\/html/i.test(tipo)) throw new Error('o link não devolveu um arquivo');
  if (buf.length <= 8 * 1024 * 1024) {
    CACHE.set(url, buf);
    if (CACHE.size > 40) CACHE.delete(CACHE.keys().next().value);
  }
  return buf;
}

export function envolverEnvio(sock) {
  if (!sock || sock.__astaMidiaSegura || typeof sock.sendMessage !== 'function') return sock;
  const original = sock.sendMessage.bind(sock);
  sock.sendMessage = async (jid, content, opts) => {
    // tema das respostas (Grimório): troca as mensagens padrão por versões sorteadas
    if (content && typeof content === 'object') {
      if (content.__semTema) { content = { ...content }; delete content.__semTema; }
      else if (content.edit && typeof content.text === 'string') { try { content = { ...content, text: clarear(content.text) }; } catch { } }
      else if (!content.edit && !content.delete && !content.react) {
        // respostas claras: plural certo, uma informação por linha, sem molduras
        try { for (const k of ['text', 'caption']) if (typeof content[k] === 'string' && !content.sticker) { const n0 = clarear(content[k]); if (n0 !== content[k]) content = { ...content, [k]: n0 }; } } catch { }
        try {
          if (typeof content.text === 'string') { const nt = temaCompleto(content.text); if (nt !== content.text) content = { ...content, text: nt }; }
          else if (typeof content.caption === 'string' && !content.sticker && (content.image || content.video || content.document)) { const nc = temaCompleto(content.caption); if (nc !== content.caption) content = { ...content, caption: nc }; }
        } catch { }
      }
      // menções: mesmo número no texto e na lista de marcados (LID -> telefone)
      if (!content.edit && !content.delete && !content.react) { try { content = await corrigirMencoes(sock, jid, content); } catch { } }
    }
    const tipo = content && typeof content === 'object' && TIPOS.find(t => {
      const v = content[t];
      return v && typeof v === 'object' && !Buffer.isBuffer(v) && typeof v.url === 'string' && /^https?:\/\//i.test(v.url);
    });
    if (!tipo) return original(jid, content, opts);
    const url = content[tipo].url;
    let buf;
    try { buf = await baixar(url); }
    catch (e) {
      const st = e?.response?.status;
      MORTAS.set(url, { t: Date.now(), dur: [403, 404, 410, 451].includes(st) || /fora do ar|arquivo/.test(e?.message || '') ? SEIS_H : 10 * 60_000 });
      if (!AVISADAS.has(url)) { AVISADAS.add(url); console.log(`[MÍDIA] link fora do ar (${e?.message || e}) — mandando só o texto: ${url}`); }
      const texto = content.caption || content.text;
      if (!texto) throw e;
      const soTexto = { text: texto };
      for (const k of ['mentions', 'contextInfo', 'edit']) if (content[k]) soTexto[k] = content[k];
      return original(jid, soTexto, opts);
    }
    return original(jid, { ...content, [tipo]: buf }, opts);
  };
  sock.__astaMidiaSegura = true;
  return sock;
}
