/**
 * Kwai Download - Implementação direta via scraping
 * Extrai dados do JSON-LD da página
 */

import axios from 'axios';
import * as cheerio from 'cheerio';
import { mediaClient } from '../../utils/httpClient.js';

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36";

// Cache simples
const cache = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hora

function getCached(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.ts > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return item.val;
}

function setCache(key, val) {
  if (cache.size >= 1000) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { val, ts: Date.now() });
}

/**
 * Faz download de vídeo do Kwai
 * @param {string} url - URL do vídeo do Kwai
 * @returns {Promise<Object>} Dados do download
 */
// O Kwai compartilha o link junto com texto ("Assista ao vídeo de … no Kwai! https://k.kwai.com/p/…").
// Aqui pega só o link — antes o texto inteiro ia para o axios e dava "Invalid URL".
function extrairLink(txt) {
  const s = String(txt || '').trim();
  const m = s.match(/https?:\/\/[^\s<>"'`]+/i) || s.match(/\b((?:[a-z0-9-]+\.)*(?:kwai\.com|kwai-video\.com|kwai\.app|kw\.ai|kwa\.am)\/[^\s<>"'`]*)/i);
  if (!m) return null;
  let u = m[0].replace(/[)\].,!?;:]+$/, '');
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { return new URL(u).href; } catch { return null; }
}

// quando a página não traz o vídeo no formato antigo, tenta outros lugares da página e depois o baixador universal
function acharVideoNaPagina(html) {
  const $ = cheerio.load(html);
  for (const el of $('script#VideoObject, script[type="application/ld+json"]').toArray()) {
    try { const j = JSON.parse($(el).html()); const lista = Array.isArray(j) ? j : [j]; const v = lista.find(x => x?.contentUrl); if (v) return v; } catch { }
  }
  const og = $('meta[property="og:video"], meta[property="og:video:url"], meta[property="og:video:secure_url"]').attr('content');
  if (og) return { contentUrl: og, name: $('meta[property="og:title"]').attr('content'), description: $('meta[property="og:description"]').attr('content'), thumbnailUrl: [$('meta[property="og:image"]').attr('content')] };
  const m = String(html).match(/"(?:mainMvUrls|photoUrl|srcNoMark|playUrl|url)"\s*:\s*"(https?:[^"]+?\.mp4[^"]*)"/i);
  if (m) return { contentUrl: m[1].replace(/\\u002F/g, '/').replace(/\\\//g, '/') };
  return null;
}

async function viaUniversal(url) {
  try {
    const U = await import('./universal.js');
    const r = await U.baixar(url);
    if (!r?.ok || !r.itens?.length) return null;
    const v = r.itens.find(i => i.type === 'video') || r.itens[0];
    let buff = v.buff || v.buffer || null;
    if (!buff && v.url) { try { buff = (await mediaClient.get(v.url, { timeout: 120000, headers: { 'User-Agent': USER_AGENT } })).data; } catch { } }
    if (!buff) return null;
    return { criador: 'ASTA', data: [{ type: 'video', buff, url: v.url || url, mime: 'video/mp4', metadata: { titulo: r.titulo || '', descricao: 'Sem descrição' } }], count: 1 };
  } catch { return null; }
}

async function dl(url) {
  try {
    url = extrairLink(url);
    if (!url) {
      return {
        ok: false,
        msg: '❌ Não achei um link do Kwai na mensagem. Mande o link, por exemplo: https://k.kwai.com/p/abc123'
      };
    }

    // Verificar cache
    const cached = getCached(`download:${url}`);
    if (cached) return { ok: true, ...cached, cached: true };

    let videoData = null;
    try {
      const response = await axios.get(url, { headers: { "User-Agent": USER_AGENT, "Accept-Language": "pt-BR,pt;q=0.9" }, timeout: 60000, maxRedirects: 8 });
      videoData = acharVideoNaPagina(response.data);
    } catch (e) { console.error('Kwai: não abriu a página:', e.message); }

    if (!videoData?.contentUrl) {
      const alt = await viaUniversal(url);
      if (alt) { setCache(`download:${url}`, alt); return { ok: true, ...alt }; }
      return { ok: false, msg: '❌ Não consegui baixar esse vídeo do Kwai. Ele pode ser privado ou ter saído do ar.' };
    }

    // Baixar o vídeo
    let videoBuffer = null;
    try {
      const mediaResponse = await mediaClient.get(videoData.contentUrl, { 
        timeout: 120000,
        headers: {
          "User-Agent": USER_AGENT
        }
      });
      videoBuffer = mediaResponse.data;
    } catch (downloadError) {
      console.error('Erro ao baixar vídeo do Kwai:', downloadError.message);
    }
    if (!videoBuffer) {
      const alt = await viaUniversal(url);
      if (alt) { setCache(`download:${url}`, alt); return { ok: true, ...alt }; }
      return { ok: false, msg: '❌ Achei o vídeo do Kwai, mas o download falhou. Tente de novo em instantes.' };
    }

    const result = {
      criador: 'DevCrician',
      data: [{
        type: 'video',
        buff: videoBuffer,
        url: videoData.contentUrl,
        mime: 'video/mp4',
        metadata: {
          titulo: videoData.name,
          descricao: videoData.description || "Sem descrição",
          thumbnail: videoData.thumbnailUrl?.[0],
          publicado: videoData.uploadDate,
          duracao: videoData.duration,
          autor: {
            nome: videoData.creator?.mainEntity?.name,
            usuario: videoData.creator?.mainEntity?.alternateName,
            perfil: videoData.creator?.mainEntity?.url
          }
        }
      }],
      count: 1
    };

    setCache(`download:${url}`, result);

    return {
      ok: true,
      ...result
    };
  } catch (error) {
    console.error('Erro no download Kwai:', error.message);
    return {
      ok: false,
      msg: '❌ Não consegui baixar esse vídeo do Kwai agora. Tente de novo em instantes.'
    };
  }
}

export {
  dl, extrairLink
};
