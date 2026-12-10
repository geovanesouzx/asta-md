/**
 * ★彡 ASTA MD 彡★ — CARTÕES EM IMAGEM
 *   pódio (!podio), resumo do grupo (!resumo), resultado da votação, aniversário,
 *   figurinha de texto estilizada (!stexto).
 * Usa as mesmas fontes de verdade dos modelos 21–30 (texto em curvas).
 */
import sharp from 'sharp';
import { texto as X, medir } from './textoCurvas.js';

const svgDoc = (W, H, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${corpo}</svg>`;
const jpg = (img) => sharp(img).jpeg({ quality: 90 }).toBuffer();
const limpar = (t, n = 40) => String(t ?? '').replace(/[\u0000-\u001f]/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1D400}-\u{1D7FF}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const semente = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const estrela = (cx, cy, r1, r2, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (-90 + i * 180 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');

async function avatar(foto, tam, nome = '', cor = '#7c3aed') {
  let base = null;
  if (foto) { try { base = await sharp(foto).resize(tam, tam, { fit: 'cover' }).png().toBuffer(); } catch { } }
  if (!base) {
    const ini = limpar(nome, 30).split(' ').filter(p => /\p{L}/u.test(p)).slice(0, 2).map(p => (p.match(/\p{L}/u)?.[0] || '')).join('').toUpperCase() || '?';
    base = await sharp(Buffer.from(svgDoc(tam, tam, `<rect width="${tam}" height="${tam}" fill="${cor}"/>${X(ini, tam / 2, tam * 0.66, { fonte: 'poppinsBold', tam: tam * 0.42, cor: '#fff', ancora: 'middle' })}`))).png().toBuffer();
  }
  return sharp(base).composite([{ input: Buffer.from(svgDoc(tam, tam, `<circle cx="${tam / 2}" cy="${tam / 2}" r="${tam / 2}" fill="#fff"/>`)), blend: 'dest-in' }]).png().toBuffer();
}

/* ------------------------------ PÓDIO ------------------------------ */
/** top: [{ nome, n, foto }] (até 10). rotulo: 'mensagens' etc. */
export async function cartaoPodio({ grupo = '', titulo = 'RANKING DO GRUPO', rotulo = 'msgs', top = [] }) {
  const W = 1000, H = 1100, r = semente(7);
  const cores = ['#fbbf24', '#cbd5e1', '#d97706'];
  const pos = [{ x: 500, base: 590, alt: 190, A: 170 }, { x: 230, base: 590, alt: 140, A: 150 }, { x: 770, base: 590, alt: 100, A: 140 }];
  let conf = '';
  for (let i = 0; i < 60; i++) conf += `<rect x="${(r() * W).toFixed(0)}" y="${(r() * 420).toFixed(0)}" width="6" height="12" fill="${['#fbbf24', '#f472b6', '#60a5fa', '#a3e635', '#fff'][i % 5]}" opacity=".7" transform="rotate(${(r() * 360).toFixed(0)} ${(r() * W).toFixed(0)} ${(r() * 420).toFixed(0)})"/>`;
  let corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>${conf}
${X(titulo, W / 2, 66, { fonte: 'montserratBlack', tam: 44, cor: 'url(#ouro)', ancora: 'middle', max: W - 80 })}
${X(limpar(grupo, 40), W / 2, 104, { fonte: 'poppinsSemi', tam: 24, cor: '#c4b5fd', ancora: 'middle', max: W - 120 })}`;
  const camadas = [];
  for (let i = 0; i < 3; i++) {
    const p = pos[i], u = top[i]; const topo = p.base + 30 - p.alt;
    corpo += `<rect x="${p.x - 120}" y="${p.base + 30 - p.alt + 0}" width="240" height="${p.alt}" rx="10" fill="url(#deg${i})"/>
<rect x="${p.x - 120}" y="${topo}" width="240" height="18" rx="9" fill="#fff" opacity=".25"/>
${X(String(i + 1), p.x, topo + p.alt / 2 + 40, { fonte: 'montserratBlack', tam: 90, cor: '#fff', ancora: 'middle', extra: 'opacity=".85"' })}`;
    if (!u) continue;
    const cy = topo - p.A / 2 - 100;
    corpo += `<circle cx="${p.x}" cy="${cy}" r="${p.A / 2 + 8}" fill="${cores[i]}"/>
${i === 0 ? `<polygon points="${p.x - 46},${cy - p.A / 2 - 10} ${p.x - 30},${cy - p.A / 2 - 52} ${p.x - 12},${cy - p.A / 2 - 22} ${p.x},${cy - p.A / 2 - 62} ${p.x + 12},${cy - p.A / 2 - 22} ${p.x + 30},${cy - p.A / 2 - 52} ${p.x + 46},${cy - p.A / 2 - 10}" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>` : ''}
${X(limpar(u.nome, 18) || 'Membro', p.x, cy + p.A / 2 + 42, { fonte: 'poppinsBold', tam: 26, cor: '#fff', ancora: 'middle', max: 250 })}
${X(`${u.n} ${rotulo}`, p.x, cy + p.A / 2 + 72, { fonte: 'poppinsSemi', tam: 20, cor: cores[i], ancora: 'middle' })}`;
    camadas.push({ input: await avatar(u.foto, p.A, u.nome, ['#b45309', '#475569', '#9a3412'][i]), left: Math.round(p.x - p.A / 2), top: Math.round(cy - p.A / 2) });
  }
  // 4º ao 10º
  let y = 720;
  for (let i = 3; i < Math.min(10, top.length); i++) {
    const u = top[i];
    corpo += `<rect x="80" y="${y}" width="${W - 160}" height="56" rx="14" fill="#fff" fill-opacity=".07"/>
${X(`${i + 1}º`, 112, y + 37, { fonte: 'montserratBlack', tam: 24, cor: '#a78bfa' })}
${X(limpar(u.nome, 26) || 'Membro', 230, y + 37, { fonte: 'poppinsSemi', tam: 23, cor: '#f5f3ff', max: 480 })}
${X(`${u.n} ${rotulo}`, W - 110, y + 37, { fonte: 'poppinsBold', tam: 22, cor: '#c4b5fd', ancora: 'end' })}`;
    camadas.push({ input: await avatar(u.foto, 44, u.nome), left: 166, top: y + 6 });
    y += 64;
  }
  const Hf = Math.max(700, y + 30);
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#0b0a1f"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#fcd34d"/><stop offset=".55" stop-color="#d97706"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<linearGradient id="deg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#92400e"/></linearGradient>
<linearGradient id="deg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbd5e1"/><stop offset="1" stop-color="#475569"/></linearGradient>
<linearGradient id="deg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>`;
  return jpg(await sharp(Buffer.from(svgDoc(W, Hf, corpo.replace(`height="${H}" fill="url(#bg)"`, `height="${Hf}" fill="url(#bg)"`), defs))).composite(camadas).png().toBuffer());
}

/* ------------------------------ RESUMO ------------------------------ */
export async function cartaoResumo({ grupo = '', periodo = 'HOJE', total = 0, pessoas = 0, pico = null, joins = 0, leaves = 0, horas = {}, top = [] }) {
  const W = 1000, H = 760;
  const bloco = (x, y, w, valor, rot, cor) => `<rect x="${x}" y="${y}" width="${w}" height="130" rx="22" fill="#fff" fill-opacity=".06" stroke="${cor}" stroke-opacity=".5"/>
${X(String(valor), x + w / 2, y + 70, { fonte: 'montserratBlack', tam: 48, cor, ancora: 'middle', max: w - 30 })}
${X(rot, x + w / 2, y + 106, { fonte: 'poppinsSemi', tam: 18, cor: '#cbd5e1', ancora: 'middle', max: w - 20 })}`;
  const maxH = Math.max(1, ...Object.values(horas));
  let barras = '';
  for (let h = 0; h < 24; h++) {
    const v = horas[h] || 0, bh = Math.round(v / maxH * 150);
    barras += `<rect x="${70 + h * 36}" y="${560 - bh}" width="26" height="${Math.max(2, bh)}" rx="5" fill="${pico && Number(pico[0]) === h ? '#f472b6' : '#7c3aed'}" opacity="${v ? 1 : 0.35}"/>`;
    if (h % 3 === 0) barras += X(`${String(h).padStart(2, '0')}h`, 83 + h * 36, 590, { fonte: 'poppins', tam: 14, cor: '#94a3b8', ancora: 'middle' });
  }
  let corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>
${X(`RESUMO DE ${periodo}`, 60, 80, { fonte: 'montserratBlack', tam: 40, cor: '#fff' })}
${X(limpar(grupo, 44), 60, 118, { fonte: 'poppinsSemi', tam: 22, cor: '#c4b5fd', max: 620 })}
${bloco(60, 150, 200, total, 'mensagens', '#a78bfa')}${bloco(280, 150, 200, pessoas, 'falaram', '#22d3ee')}
${bloco(500, 150, 200, `+${joins}`, 'entraram', '#4ade80')}${bloco(720, 150, 220, `-${leaves}`, 'saíram', '#fb7185')}
${X('MENSAGENS POR HORA', 60, 340, { fonte: 'montserratBold', tam: 18, cor: '#94a3b8', espaco: 3 })}
${pico ? X(`pico às ${String(pico[0]).padStart(2, '0')}h (${pico[1]} msgs)`, W - 60, 340, { fonte: 'poppinsSemi', tam: 18, cor: '#f472b6', ancora: 'end' }) : ''}
<line x1="60" y1="560" x2="${W - 60}" y2="560" stroke="#334155"/>${barras}
${X('QUEM MAIS FALOU', 60, 650, { fonte: 'montserratBold', tam: 18, cor: '#94a3b8', espaco: 3 })}`;
  const camadas = [];
  top.slice(0, 3).forEach((u, i) => {
    const x = 60 + i * 300;
    corpo += `<rect x="${x}" y="668" width="280" height="70" rx="35" fill="#fff" fill-opacity=".07"/>
${X(limpar(u.nome, 14) || 'Membro', x + 80, 700, { fonte: 'poppinsBold', tam: 20, cor: '#fff', max: 180 })}
${X(`${['🥇', '🥈', '🥉'][i] ? ['1º', '2º', '3º'][i] : ''} · ${u.n} msgs`, x + 80, 726, { fonte: 'poppinsSemi', tam: 16, cor: ['#fbbf24', '#cbd5e1', '#f59e0b'][i] })}`;
  });
  for (let i = 0; i < Math.min(3, top.length); i++) camadas.push({ input: await avatar(top[i].foto, 56, top[i].nome), left: 60 + i * 300 + 8, top: 675 });
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#2e1065"/></linearGradient>`;
  return jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite(camadas).png().toBuffer());
}

/* ------------------------------ VOTAÇÃO ------------------------------ */
export async function cartaoVotacao({ pergunta = '', opcoes = [], votos = [], total = 0 }) {
  const W = 1000, linhaH = 92, H = 230 + opcoes.length * linhaH + 70;
  const max = Math.max(0, ...votos);
  let corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>
${X('RESULTADO DA VOTAÇÃO', 60, 74, { fonte: 'montserratBold', tam: 20, cor: '#a78bfa', espaco: 4 })}
${X(limpar(pergunta, 70), 60, 130, { fonte: 'poppinsBold', tam: 38, cor: '#fff', max: W - 120 })}`;
  opcoes.forEach((o, i) => {
    const y = 180 + i * linhaH, pct = total ? votos[i] / total : 0, venc = total && votos[i] === max;
    corpo += `<rect x="60" y="${y}" width="${W - 120}" height="70" rx="16" fill="#fff" fill-opacity=".06"/>
<rect x="60" y="${y}" width="${Math.max(16, (W - 120) * pct).toFixed(0)}" height="70" rx="16" fill="${venc ? 'url(#venc)' : 'url(#barra)'}" opacity="${venc ? 1 : 0.75}"/>
${venc ? `<polygon points="${estrela(92, y + 35, 14, 6)}" fill="#fff"/>` : ''}
${X(limpar(o, 40), venc ? 118 : 86, y + 44, { fonte: 'poppinsSemi', tam: 24, cor: '#fff', max: W - 360 })}
${X(`${Math.round(pct * 100)}%  ·  ${votos[i]}`, W - 84, y + 44, { fonte: 'montserratBlack', tam: 22, cor: '#fff', ancora: 'end' })}`;
  });
  corpo += X(`${total} voto(s) no total`, 60, H - 34, { fonte: 'poppins', tam: 18, cor: '#94a3b8' });
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#111827"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
<linearGradient id="barra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#a855f7"/></linearGradient>
<linearGradient id="venc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#ec4899"/></linearGradient>`;
  return jpg(Buffer.from(svgDoc(W, H, corpo, defs)));
}

/* ------------------------------ ANIVERSÁRIO ------------------------------ */
export async function cartaoAniversario({ foto, nome = '', grupo = '' }) {
  const W = 1000, H = 600, A = 250, cx = 230, cy = 300, r = semente(12);
  let conf = '', baloes = '';
  for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H; conf += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="7" height="14" fill="${['#f472b6', '#fbbf24', '#60a5fa', '#a3e635', '#c084fc'][i % 5]}" opacity=".8" transform="rotate(${(r() * 360).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`; }
  [[945, 105, '#f472b6'], [955, 330, '#60a5fa'], [880, 505, '#fbbf24'], [60, 90, '#a3e635']].forEach(([x, y, c]) => { baloes += `<path d="M${x} ${y + 62} q -8 40 6 80" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="44" ry="54" fill="${c}"/><ellipse cx="${x - 14}" cy="${y - 20}" rx="10" ry="16" fill="#fff" opacity=".45"/><polygon points="${x - 7},${y + 54} ${x + 7},${y + 54} ${x},${y + 64}" fill="${c}"/>`; });
  const tx = 420, nomeL = limpar(nome, 22) || 'Aniversariante';
  const corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>${conf}${baloes}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 18}" fill="url(#anel)"/><circle cx="${cx}" cy="${cy}" r="${A / 2 + 7}" fill="#fff"/>
<g transform="translate(${cx - 70} ${cy - A / 2 - 72}) rotate(-18 70 40)"><polygon points="70,0 115,80 25,80" fill="#f472b6"/><polygon points="70,0 85,27 55,27" fill="#fde68a"/><circle cx="70" cy="-6" r="10" fill="#fde68a"/><path d="M40 60 L100 60" stroke="#fff" stroke-width="5" stroke-dasharray="6 6"/></g>
${X('Feliz Aniversário', tx, 180, { fonte: 'vibes', tam: 80, cor: 'url(#ouro)', max: 470 })}
${X(nomeL, tx, 272, { fonte: 'poppinsBold', tam: 60, cor: '#fff', max: 470 })}
${X('Muita saúde, paz e vitórias!', tx, 326, { fonte: 'poppins', tam: 26, cor: '#fce7f3', max: 470 })}
${X(`— com carinho, ${limpar(grupo, 30) || 'o grupo'}`, tx, 372, { fonte: 'poppinsSemi', tam: 22, cor: '#f9a8d4', max: 470 })}
<rect x="${tx}" y="410" width="250" height="54" rx="27" fill="#fff" fill-opacity=".15" stroke="#fff" stroke-opacity=".5"/>
${X(new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', timeZone: 'America/Sao_Paulo' }).toUpperCase(), tx + 125, 445, { fonte: 'montserratBold', tam: 18, cor: '#fff', ancora: 'middle', espaco: 2, max: 220 })}`;
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#831843"/><stop offset=".55" stop-color="#6d28d9"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient>
<linearGradient id="anel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset=".5" stop-color="#f472b6"/><stop offset="1" stop-color="#60a5fa"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#fcd34d"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>`;
  return jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: await avatar(foto, A, nome, '#be185d'), left: cx - A / 2, top: cy - A / 2 }]).png().toBuffer());
}

/* ------------------------------ FIGURINHA DE TEXTO ------------------------------ */
export const ESTILOS_TEXTO = [
  { nome: 'Neon', fonte: 'orbitronBlack', cor: '#f0abfc', contorno: '#7e22ce', brilho: '#e879f9' },
  { nome: 'Ouro', fonte: 'cinzelBlack', cor: 'url(#ouro)', contorno: '#78350f' },
  { nome: 'Quadrinho', fonte: 'bebas', cor: '#fde047', contorno: '#111', sombra: '#ef4444' },
  { nome: 'Fofo', fonte: 'pacifico', cor: '#fbcfe8', contorno: '#be185d', g: 0.07 },
  { nome: 'Marcador', fonte: 'marker', cor: '#fff', contorno: '#111' },
  { nome: 'Arco-íris', fonte: 'montserratBlack', cor: 'url(#arco)', contorno: '#fff' },
  { nome: 'Hacker', fonte: 'mono', cor: '#4ade80', contorno: '#022c22', brilho: '#22c55e' },
  { nome: 'Elegante', fonte: 'vibes', cor: '#fff', contorno: '#4c1d95', g: 0.045 }
];
/** Texto em 512x512 (PNG transparente), quebrado em linhas e centralizado. */
export async function figTexto(texto, estiloN = 1) {
  const est = ESTILOS_TEXTO[(Math.max(1, Number(estiloN) || 1) - 1) % ESTILOS_TEXTO.length];
  const S = 512, M = 30;
  const t = limpar(texto, 80) || 'ASTA';
  const palavras = t.split(' ');
  // quebra em até 4 linhas, escolhendo o maior tamanho que cabe
  let melhor = null;
  for (let tam = 150; tam >= 40; tam -= 6) {
    const linhas = []; let atual = '';
    for (const p of palavras) { const tent = atual ? `${atual} ${p}` : p; if (medir(est.fonte, tent, tam) <= S - 2 * M) atual = tent; else { if (atual) linhas.push(atual); atual = p; } }
    if (atual) linhas.push(atual);
    if (linhas.length * tam * 1.05 <= S - 2 * M && linhas.every(l => medir(est.fonte, l, tam) <= S - 2 * M)) { melhor = { tam, linhas }; break; }
  }
  if (!melhor) melhor = { tam: 40, linhas: [t.slice(0, 20), t.slice(20, 40), t.slice(40, 60)].filter(Boolean) };
  const { tam, linhas } = melhor;
  const alt = linhas.length * tam * 1.05;
  let corpo = '';
  linhas.forEach((l, i) => {
    const y = S / 2 - alt / 2 + tam * 0.82 + i * tam * 1.05;
    if (est.sombra) corpo += X(l, S / 2 + 8, y + 8, { fonte: est.fonte, tam, cor: est.sombra, ancora: 'middle', contorno: '#111', grossura: tam * 0.12 });
    corpo += X(l, S / 2, y, { fonte: est.fonte, tam, cor: est.cor, ancora: 'middle', contorno: est.contorno, grossura: tam * (est.g || 0.1), extra: est.brilho ? 'filter="url(#brilho)"' : '' });
  });
  const defs = `<linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#fcd34d"/><stop offset=".55" stop-color="#d97706"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<linearGradient id="arco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ef4444"/><stop offset=".2" stop-color="#f97316"/><stop offset=".4" stop-color="#eab308"/><stop offset=".6" stop-color="#22c55e"/><stop offset=".8" stop-color="#3b82f6"/><stop offset="1" stop-color="#a855f7"/></linearGradient>
<filter id="brilho" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feFlood flood-color="${est.brilho || '#fff'}"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return sharp(Buffer.from(svgDoc(S, S, corpo, defs))).png().toBuffer();
}
