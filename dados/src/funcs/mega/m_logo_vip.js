// Menus LOGOS (logo) e VIP (wallpapers só para premium)
import { CORES, GRADIENTES, sharp, TX, foto, esc } from './base.js';

export const LAYOUTS = {
  neon: 'Neon', gradiente: 'Degradê', contorno: 'Contorno', sombra: 'Sombra longa', tresd: '3D', metal: 'Metálico', vidro: 'Vidro',
  retro: 'Retrô anos 80', glitch: 'Glitch', assinatura: 'Assinatura', caixa: 'Caixa', carimbo: 'Carimbo', placa: 'Placa'
};
const claro = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
const mix = (h, p) => { const n = parseInt(h.slice(1), 16); const f = (c) => Math.round(c + (255 - c) * p).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };
const dark = (h, p) => { const n = parseInt(h.slice(1), 16); const f = (c) => Math.round(c * (1 - p)).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };

export async function logo(texto, layout, cor) {
  const W = 1200, H = 630, t = String(texto).slice(0, 28), cx = W / 2, cy = 360;
  const fonte = { assinatura: 'vibes', retro: 'orbitronBlack', glitch: 'bebas', carimbo: 'bebas', placa: 'montserratBlack', metal: 'cinzelBlack', vidro: 'poppinsBold' }[layout] || 'montserratBlack';
  const tam = 150; const o = { fonte, tam, ancora: 'middle', max: W - 140 };
  let bg = `<rect width="${W}" height="${H}" fill="#0d0d12"/>`, defs = '', corpo = '';
  const c2 = mix(cor, 0.45), c3 = dark(cor, 0.5);
  switch (layout) {
    case 'neon': defs = '<filter id="g"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'; corpo = TX(t, cx, cy, { ...o, cor: '#fff', contorno: cor, grossura: 6, extra: 'filter="url(#g)"' }); break;
    case 'gradiente': defs = `<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>`; bg = `<rect width="${W}" height="${H}" fill="#fff"/>`; corpo = TX(t, cx, cy, { ...o, cor: 'url(#t)' }); break;
    case 'contorno': bg = `<rect width="${W}" height="${H}" fill="${claro(cor) ? '#111' : '#f5f5f5'}"/>`; corpo = TX(t, cx, cy, { ...o, cor: 'none', contorno: cor, grossura: 7 }); break;
    case 'sombra': bg = `<rect width="${W}" height="${H}" fill="${mix(cor, 0.85)}"/>`; for (let i = 18; i > 0; i -= 2) corpo += TX(t, cx + i, cy + i, { ...o, cor: c3 }); corpo += TX(t, cx, cy, { ...o, cor }); break;
    case 'tresd': for (let i = 12; i > 0; i--) corpo += TX(t, cx + i * 1.5, cy + i * 1.5, { ...o, cor: dark(cor, 0.3 + i * 0.03) }); corpo += TX(t, cx, cy, { ...o, cor: mix(cor, 0.2), contorno: '#fff', grossura: 2 }); break;
    case 'metal': defs = `<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${mix(cor, 0.5)}"/><stop offset=".5" stop-color="${c3}"/><stop offset="1" stop-color="${mix(cor, 0.3)}"/></linearGradient>`; bg = `<rect width="${W}" height="${H}" fill="#1b1b1f"/>`; corpo = TX(t, cx, cy, { ...o, cor: 'url(#m)', contorno: '#000', grossura: 3 }); break;
    case 'vidro': bg = `<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cor}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#b)"/><rect x="120" y="170" width="960" height="290" rx="50" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`; corpo = TX(t, cx, cy, { ...o, cor: '#fff', max: 880 }); break;
    case 'retro': bg = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0033"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="600" cy="420" r="180" fill="${cor}" opacity=".8"/>${Array.from({ length: 8 }, (_, i) => `<rect x="0" y="${470 + i * 20}" width="${W}" height="${4 + i}" fill="#1a0033"/>`).join('')}`; corpo = TX(t, cx, 300, { ...o, cor: '#fff', contorno: cor, grossura: 5 }); break;
    case 'glitch': corpo = TX(t, cx - 8, cy, { ...o, cor: '#00e5ff', extra: 'opacity=".85"' }) + TX(t, cx + 8, cy, { ...o, cor: '#ff1744', extra: 'opacity=".85"' }) + TX(t, cx, cy, { ...o, cor }); break;
    case 'assinatura': bg = `<rect width="${W}" height="${H}" fill="#fbf8f1"/>`; corpo = TX(t, cx, cy, { ...o, cor, tam: 180 }) + `<path d="M260 430 Q 600 470 940 410" stroke="${cor}" stroke-width="5" fill="none"/>`; break;
    case 'caixa': bg = `<rect width="${W}" height="${H}" fill="${mix(cor, 0.9)}"/><rect x="110" y="170" width="980" height="290" rx="30" fill="${cor}"/>`; corpo = TX(t, cx, cy, { ...o, cor: claro(cor) ? '#111' : '#fff', max: 900 }); break;
    case 'carimbo': bg = `<rect width="${W}" height="${H}" fill="#f4efe6"/>`; corpo = `<g transform="rotate(-8 600 315)"><rect x="150" y="170" width="900" height="290" rx="18" fill="none" stroke="${cor}" stroke-width="16"/><rect x="175" y="195" width="850" height="240" rx="10" fill="none" stroke="${cor}" stroke-width="5"/>${TX(t.toUpperCase(), cx, cy, { ...o, cor, max: 780 })}</g>`; break;
    case 'placa': bg = `<rect width="${W}" height="${H}" fill="#2e7d32"/>`; corpo = `<rect x="80" y="150" width="1040" height="330" rx="26" fill="${cor}" stroke="#fff" stroke-width="12"/>${TX(t.toUpperCase(), cx, cy, { ...o, cor: claro(cor) ? '#111' : '#fff', max: 960 })}`; break;
  }
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${bg}${corpo}</svg>`)).jpeg({ quality: 92 }).toBuffer();
}

/* ---------------- WALLPAPERS (VIP) ---------------- */
export const PADROES = {
  listras: 'Listras', bolinhas: 'Bolinhas', xadrez: 'Xadrez', ondas: 'Ondas', triangulos: 'Triângulos', hexagonos: 'Hexágonos',
  estrelas: 'Estrelas', confete: 'Confete', radial: 'Brilho radial', diagonal: 'Diagonais', circulos: 'Círculos', grade: 'Grade'
};
export async function wallpaper(padrao, cor, { w = 1080, h = 2340, texto = '' } = {}) {
  const c2 = mix(cor, 0.35), c3 = dark(cor, 0.55); let p = '';
  const R = (n) => Array.from({ length: n });
  switch (padrao) {
    case 'listras': p = R(40).map((_, i) => `<rect x="${i * 60}" y="0" width="30" height="${h}" fill="${c2}" opacity=".35"/>`).join(''); break;
    case 'bolinhas': p = R(30).map((_, i) => R(60).map((__, j) => `<circle cx="${i * 60 + (j % 2) * 30}" cy="${j * 45}" r="9" fill="${c2}" opacity=".5"/>`).join('')).join(''); break;
    case 'xadrez': p = R(20).map((_, i) => R(40).map((__, j) => (i + j) % 2 ? `<rect x="${i * 60}" y="${j * 60}" width="60" height="60" fill="${c3}" opacity=".45"/>` : '').join('')).join(''); break;
    case 'ondas': p = R(30).map((_, i) => `<path d="M0 ${i * 90} Q ${w / 4} ${i * 90 - 50} ${w / 2} ${i * 90} T ${w} ${i * 90}" stroke="${c2}" stroke-width="10" fill="none" opacity=".5"/>`).join(''); break;
    case 'triangulos': p = R(14).map((_, i) => R(30).map((__, j) => `<polygon points="${i * 80},${j * 80 + 80} ${i * 80 + 40},${j * 80} ${i * 80 + 80},${j * 80 + 80}" fill="${(i + j) % 3 ? c2 : c3}" opacity=".35"/>`).join('')).join(''); break;
    case 'hexagonos': p = R(14).map((_, i) => R(30).map((__, j) => { const x = i * 90 + (j % 2) * 45, y = j * 78; return `<polygon points="${x},${y - 45} ${x + 39},${y - 22} ${x + 39},${y + 22} ${x},${y + 45} ${x - 39},${y + 22} ${x - 39},${y - 22}" fill="none" stroke="${c2}" stroke-width="4" opacity=".5"/>`; }).join('')).join(''); break;
    case 'estrelas': p = R(160).map(() => `<circle cx="${Math.random() * w}" cy="${Math.random() * h}" r="${Math.random() * 3 + 1}" fill="#fff" opacity="${Math.random() * 0.8 + 0.2}"/>`).join(''); break;
    case 'confete': p = R(220).map(() => `<rect x="${Math.random() * w}" y="${Math.random() * h}" width="14" height="6" fill="${['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'][Math.floor(Math.random() * 5)]}" transform="rotate(${Math.random() * 180} ${Math.random() * w} ${Math.random() * h})"/>`).join(''); break;
    case 'radial': p = `<defs><radialGradient id="r"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="${w / 2}" cy="${h / 2}" r="${h / 1.6}" fill="url(#r)"/>`; break;
    case 'diagonal': p = R(80).map((_, i) => `<line x1="${i * 50 - h}" y1="0" x2="${i * 50}" y2="${h}" stroke="${c2}" stroke-width="14" opacity=".3"/>`).join(''); break;
    case 'circulos': p = R(14).map((_, i) => `<circle cx="${w / 2}" cy="${h / 2}" r="${(i + 1) * 110}" fill="none" stroke="${c2}" stroke-width="12" opacity="${0.6 - i * 0.035}"/>`).join(''); break;
    case 'grade': p = R(30).map((_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="${h}" stroke="${c2}" stroke-width="2" opacity=".5"/><line x1="0" y1="${i * 80}" x2="${w}" y2="${i * 80}" stroke="${c2}" stroke-width="2" opacity=".5"/>`).join(''); break;
  }
  const tx = texto ? TX(texto.slice(0, 24), w / 2, h / 2, { fonte: 'montserratBlack', tam: 120, cor: '#fff', contorno: c3, grossura: 4, ancora: 'middle', max: w - 120 }) : '';
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cor}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg)"/>${p}${tx}</svg>`)).jpeg({ quality: 90 }).toBuffer();
}

export function gerar() {
  const L = [];
  for (const [lk, ln] of Object.entries(LAYOUTS)) for (const [ck, cn, h] of CORES) L.push({
    n: `${lk}${ck}`, d: `logo ${ln.toLowerCase()} ${cn.toLowerCase()}`, menu: 'logo', grupo: `Logo ${ln}`,
    run: async (ctx) => { if (!ctx.q) return ctx.reply(`Use: ${ctx.prefix}${ctx.command} <texto> (até 28 letras)`); return foto(ctx, await logo(ctx.q, lk, h), `✨ Logo ${ln} ${cn}`); }
  });
  const vip = (ctx) => ctx.isPremium || ctx.isOwnerOrSub;
  for (const [pk, pn] of Object.entries(PADROES)) for (const [ck, cn, h] of CORES) L.push({
    n: `wall${pk}${ck}`, d: `wallpaper ${pn.toLowerCase()} ${cn.toLowerCase()} (celular; "pc" no fim = computador; texto opcional)`, menu: 'vip', grupo: `Wallpaper ${pn}`,
    run: async (ctx) => {
      if (!vip(ctx)) return ctx.reply('💎 Os wallpapers são exclusivos para *usuários VIP/premium*. Fale com o dono para liberar.');
      const pc = /(^|\s)pc$/i.test(ctx.q || ''); const tx = String(ctx.q || '').replace(/(^|\s)pc$/i, '').trim();
      return foto(ctx, await wallpaper(pk, h, { w: pc ? 1920 : 1080, h: pc ? 1080 : 2340, texto: tx }), `💎 Wallpaper ${pn} ${cn}`);
    }
  });
  for (const [nome, k, a, b] of GRADIENTES) L.push({ n: `wallgrad${k.replace(/grad$/, '')}`, d: `wallpaper em degradê ${nome} (VIP)`, menu: 'vip', grupo: 'Wallpaper degradê', run: async (ctx) => { if (!vip(ctx)) return ctx.reply('💎 Exclusivo para usuários VIP/premium.'); const pc = /(^|\s)pc$/i.test(ctx.q || ''); const tx = String(ctx.q || '').replace(/(^|\s)pc$/i, '').trim(); const w = pc ? 1920 : 1080, h = pc ? 1080 : 2340; const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${tx ? TX(tx.slice(0, 24), w / 2, h / 2, { fonte: 'montserratBlack', tam: 120, cor: '#fff', ancora: 'middle', max: w - 120 }) : ''}</svg>`; return foto(ctx, await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer(), `💎 Wallpaper ${nome}`); } });
  return L;
}
export { esc };
