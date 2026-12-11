/**
 * ★彡 ASTA MD 彡★ — NOVIDADES (v10.45)
 * • Cartas colecionáveis: aparecem no grupo, !capturar, !album, !cartadiaria, !vercarta, !darcarta, !trocarcarta, !rankcartas
 * • !protecao <off|leve|media|rigida>: liga várias proteções de uma vez
 * • !rankmensal: pódio dos mais ativos postado sozinho todo dia 1
 * • !relatoriodiario: resumo do bot no privado do dono todo dia
 * • !bvvideo: boas-vindas em vídeo (a imagem do modelo vira um vídeo curto)
 * • !figaudio: figurinha com o texto falado num áudio
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import sharp from 'sharp';
import { TX } from '../mega/base.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.resolve(__dirname, '..', '..', '..', 'database');
const ARQ = path.join(DB, 'extras', 'novos.json');
const lerDb = () => { try { const d = JSON.parse(fs.readFileSync(ARQ, 'utf-8')); d.cartas = d.cartas || {}; d.trocas = d.trocas || {}; d.grupos = d.grupos || {}; return d; } catch { return { cartas: {}, trocas: {}, grupos: {} }; } };
let _db = null; const db = () => (_db = _db || lerDb());
let _t = null; const salvar = () => { if (_t) return; _t = setTimeout(() => { _t = null; try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ + '.tmp', JSON.stringify(_db)); fs.renameSync(ARQ + '.tmp', ARQ); } catch (e) { console.error('[NOVOS salvar]', e.message); } }, 1500); };
const num = (j) => String(j || '').split('@')[0].split(':')[0];
const hojeSP = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const agoraSP = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const sorte = (a) => a[Math.floor(Math.random() * a.length)];

/* =====================================================================
 *  CARTAS COLECIONÁVEIS
 * ===================================================================== */
export const RARIDADES = {
  comum: { nome: 'Comum', peso: 58, cor: ['#475569', '#1e293b'], borda: '#94a3b8', pts: 1 },
  rara: { nome: 'Rara', peso: 27, cor: ['#1d4ed8', '#0b1b4a'], borda: '#60a5fa', pts: 3 },
  epica: { nome: 'Épica', peso: 11, cor: ['#7e22ce', '#2a0a46'], borda: '#c084fc', pts: 8 },
  lendaria: { nome: 'Lendária', peso: 4, cor: ['#b45309', '#3b1d02'], borda: '#fcd34d', pts: 25 }
};
// [nome, raridade, símbolo, elemento, poder]
const BASE = [
  ['Raposa Lunar', 'comum', 'lua', 'Noite', 32], ['Coruja Sábia', 'comum', 'olho', 'Vento', 28], ['Lobo da Neve', 'comum', 'gelo', 'Gelo', 35], ['Sapo Trovão', 'comum', 'raio', 'Raio', 30],
  ['Gato de Rua', 'comum', 'pata', 'Terra', 24], ['Peixe Dourado', 'comum', 'onda', 'Água', 22], ['Cogumelo Saltitante', 'comum', 'folha', 'Natureza', 20], ['Golem de Pedra', 'comum', 'escudo', 'Terra', 40],
  ['Abelha Operária', 'comum', 'favo', 'Natureza', 18], ['Morcego Noturno', 'comum', 'lua', 'Noite', 26], ['Tartaruga Ancestral', 'comum', 'escudo', 'Água', 38], ['Pássaro Fogo-Fátuo', 'comum', 'chama', 'Fogo', 29],
  ['Escudeiro Novato', 'comum', 'espada', 'Luz', 27], ['Aprendiz de Mago', 'comum', 'estrela', 'Arcano', 31], ['Mercador Errante', 'comum', 'moeda', 'Terra', 15], ['Bardo do Vilarejo', 'comum', 'nota', 'Vento', 21],
  ['Slime Azul', 'comum', 'gota', 'Água', 12], ['Esqueleto Dançarino', 'comum', 'caveira', 'Sombra', 25], ['Fada da Lanterna', 'comum', 'estrela', 'Luz', 23], ['Robô Faxineiro', 'comum', 'engrenagem', 'Metal', 19],
  ['Guardião do Trevo', 'rara', 'trevo', 'Natureza', 55], ['Samurai Errante', 'rara', 'espada', 'Metal', 60], ['Sereia das Marés', 'rara', 'onda', 'Água', 52], ['Cavaleiro Rubro', 'rara', 'escudo', 'Fogo', 58],
  ['Bruxa do Pântano', 'rara', 'caldeirao', 'Sombra', 54], ['Ninja da Névoa', 'rara', 'shuriken', 'Vento', 57], ['Grifo Real', 'rara', 'asa', 'Vento', 61], ['Alquimista Louco', 'rara', 'frasco', 'Arcano', 50],
  ['Pirata Fantasma', 'rara', 'caveira', 'Água', 56], ['Arqueira Élfica', 'rara', 'flecha', 'Natureza', 59], ['Dríade Ancestral', 'rara', 'folha', 'Natureza', 53], ['Lince de Cristal', 'rara', 'cristal', 'Gelo', 55],
  ['Mago das Tempestades', 'rara', 'raio', 'Raio', 62], ['Ferreiro Anão', 'rara', 'martelo', 'Metal', 51], ['Monge do Vento', 'rara', 'espiral', 'Vento', 58],
  ['Fênix Renascida', 'epica', 'chama', 'Fogo', 78], ['Dragão de Jade', 'epica', 'dragao', 'Natureza', 82], ['Rainha Gélida', 'epica', 'coroa', 'Gelo', 80], ['Ceifador Sombrio', 'epica', 'foice', 'Sombra', 84],
  ['Titã de Ferro', 'epica', 'engrenagem', 'Metal', 79], ['Oráculo Estelar', 'epica', 'olho', 'Arcano', 77], ['Leviatã Abissal', 'epica', 'onda', 'Água', 83], ['Paladino Solar', 'epica', 'sol', 'Luz', 81],
  ['Kitsune de Nove Caudas', 'epica', 'lua', 'Arcano', 85], ['Valquíria Celeste', 'epica', 'asa', 'Luz', 80],
  ['Imperador do Trevo', 'lendaria', 'trevo', 'Arcano', 98], ['Dragão do Eclipse', 'lendaria', 'dragao', 'Sombra', 99], ['Deusa da Aurora', 'lendaria', 'sol', 'Luz', 97], ['Senhor do Tempo', 'lendaria', 'relogio', 'Arcano', 96],
  ['Fera do Caos', 'lendaria', 'raio', 'Raio', 95], ['Coroa Perdida', 'lendaria', 'coroa', 'Metal', 94]
];
export const CARTAS = BASE.map(([nome, rar, simb, el, poder], i) => ({ id: i + 1, nome, rar, simb, el, poder }));
export function sortearCarta(sorteBonus = 0) {
  const tot = Object.values(RARIDADES).reduce((a, r) => a + r.peso, 0);
  let x = Math.random() * tot - sorteBonus;
  let rar = 'comum';
  for (const [k, r] of Object.entries(RARIDADES).reverse()) { if (x < r.peso) { rar = k; break; } x -= r.peso; }
  if (sorteBonus && Math.random() < 0.15) rar = rar === 'comum' ? 'rara' : rar;
  return sorte(CARTAS.filter(c => c.rar === rar));
}

// símbolos desenhados (SVG, sem emoji)
const SIMB = {
  lua: (c) => `<path d="M300 158 A125 125 0 1 0 300 402 A100 100 0 1 1 300 158Z" fill="${c}"/><circle cx="330" cy="210" r="8" fill="${c}"/><circle cx="360" cy="270" r="5" fill="${c}"/>`,
  sol: (c) => `<circle cx="256" cy="280" r="70" fill="${c}"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${256 + Math.cos(a) * 95}" y1="${280 + Math.sin(a) * 95}" x2="${256 + Math.cos(a) * 135}" y2="${280 + Math.sin(a) * 135}" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`; }).join('')}`,
  estrela: (c) => `<path d="M256 150l36 82 89 9-67 60 19 88-77-45-77 45 19-88-67-60 89-9z" fill="${c}"/>`,
  raio: (c) => `<path d="M280 140 180 300h70l-30 130 110-170h-72z" fill="${c}"/>`,
  chama: (c) => `<path d="M256 140c40 60 100 90 100 170a100 100 0 0 1-200 0c0-50 30-70 40-110 20 30 20 50 40 60 10-50-10-80 20-120z" fill="${c}"/>`,
  gelo: (c) => `${[0, 60, 120].map(r => `<g transform="rotate(${r} 256 280)"><line x1="256" y1="150" x2="256" y2="410" stroke="${c}" stroke-width="16" stroke-linecap="round"/><path d="M226 180l30 25 30-25M226 380l30-25 30 25" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/></g>`).join('')}`,
  onda: (c) => `<path d="M140 300c40-50 80-50 120 0s80 50 120 0" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M140 360c40-50 80-50 120 0s80 50 120 0" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".7"/><path d="M140 240c40-50 80-50 120 0s80 50 120 0" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".5"/>`,
  folha: (c) => `<path d="M170 400c0-160 100-240 200-250-10 110-80 230-200 250z" fill="${c}"/><path d="M180 390c60-60 110-130 170-220" stroke="#000" stroke-opacity=".3" stroke-width="8" fill="none"/>`,
  trevo: (c) => `${[[0, -55], [55, 0], [0, 55], [-55, 0]].map(([x, y]) => `<circle cx="${256 + x}" cy="${275 + y}" r="52" fill="${c}"/>`).join('')}<path d="M256 280q10 90 50 140" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
  escudo: (c) => `<path d="M256 150l110 40v80c0 80-50 130-110 155-60-25-110-75-110-155v-80z" fill="${c}"/><path d="M256 190v190" stroke="#000" stroke-opacity=".25" stroke-width="10"/>`,
  espada: (c) => `<path d="M256 140l22 40v170h-44V180z" fill="${c}"/><rect x="196" y="345" width="120" height="20" rx="10" fill="${c}"/><rect x="246" y="365" width="20" height="50" rx="6" fill="${c}"/>`,
  coroa: (c) => `<path d="M150 380l-10-170 70 60 46-100 46 100 70-60-10 170z" fill="${c}"/><rect x="150" y="385" width="212" height="26" rx="8" fill="${c}"/>`,
  olho: (c) => `<path d="M130 280q126-130 252 0-126 130-252 0z" fill="none" stroke="${c}" stroke-width="16"/><circle cx="256" cy="280" r="45" fill="${c}"/>`,
  caveira: (c) => `<path d="M256 160c70 0 110 45 110 105 0 35-15 55-35 70v40h-150v-40c-20-15-35-35-35-70 0-60 40-105 110-105z" fill="${c}"/><circle cx="215" cy="270" r="24" fill="#000" fill-opacity=".55"/><circle cx="297" cy="270" r="24" fill="#000" fill-opacity=".55"/>`,
  pata: (c) => `<ellipse cx="256" cy="320" rx="60" ry="50" fill="${c}"/>${[[-70, -40], [-25, -85], [25, -85], [70, -40]].map(([x, y]) => `<ellipse cx="${256 + x}" cy="${300 + y}" rx="24" ry="30" fill="${c}"/>`).join('')}`,
  favo: (c) => [[0, 0], [-60, -35], [60, -35], [-60, 35], [60, 35], [0, -70], [0, 70]].map(([x, y]) => `<path transform="translate(${256 + x} ${280 + y})" d="M0-36 31-18 31 18 0 36-31 18-31-18z" fill="${c}" opacity="${x || y ? .75 : 1}"/>`).join(''),
  moeda: (c) => `<circle cx="256" cy="280" r="110" fill="${c}"/><circle cx="256" cy="280" r="80" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="10"/>`,
  nota: (c) => `<path d="M220 360V190l120-30v170" stroke="${c}" stroke-width="16" fill="none"/><circle cx="195" cy="365" r="32" fill="${c}"/><circle cx="315" cy="335" r="32" fill="${c}"/>`,
  gota: (c) => `<path d="M256 150c50 80 100 130 100 190a100 100 0 0 1-200 0c0-60 50-110 100-190z" fill="${c}"/>`,
  engrenagem: (c) => `<g transform="translate(256 280)">${Array.from({ length: 8 }, (_, i) => `<rect x="-18" y="-125" width="36" height="50" rx="6" fill="${c}" transform="rotate(${i * 45})"/>`).join('')}<circle r="90" fill="${c}"/><circle r="35" fill="#000" fill-opacity=".45"/></g>`,
  caldeirao: (c) => `<path d="M150 260h212c0 90-40 140-106 140s-106-50-106-140z" fill="${c}"/><rect x="140" y="240" width="232" height="28" rx="12" fill="${c}"/><circle cx="230" cy="205" r="18" fill="${c}" opacity=".6"/><circle cx="280" cy="180" r="12" fill="${c}" opacity=".5"/>`,
  shuriken: (c) => `<g transform="translate(256 280)">${[0, 90, 180, 270].map(r => `<path d="M0 0L25-25 0-130-25-25z" fill="${c}" transform="rotate(${r + 45})"/>`).join('')}<circle r="18" fill="#000" fill-opacity=".5"/></g>`,
  asa: (c) => `<path d="M256 380c-40-120-80-190-140-220 10 60 30 110 60 140-30-5-50-15-70-30 20 60 70 100 150 110z" fill="${c}"/><path d="M256 380c40-120 80-190 140-220-10 60-30 110-60 140 30-5 50-15 70-30-20 60-70 100-150 110z" fill="${c}" opacity=".85"/>`,
  frasco: (c) => `<path d="M230 160h52v60l70 140c10 25-5 45-30 45H190c-25 0-40-20-30-45l70-140z" fill="${c}"/><rect x="220" y="150" width="72" height="18" rx="6" fill="${c}"/>`,
  flecha: (c) => `<line x1="160" y1="390" x2="340" y2="190" stroke="${c}" stroke-width="14" stroke-linecap="round"/><path d="M360 165l-15 70-55-50z" fill="${c}"/><path d="M175 375l-35-5 15 35M195 355l-35-5 15 35" stroke="${c}" stroke-width="10" fill="none"/>`,
  cristal: (c) => `<path d="M256 140l80 90-80 190-80-190z" fill="${c}"/><path d="M176 230h160M256 140v280" stroke="#fff" stroke-opacity=".35" stroke-width="6"/>`,
  martelo: (c) => `<rect x="170" y="170" width="172" height="80" rx="12" fill="${c}"/><rect x="242" y="245" width="28" height="170" rx="10" fill="${c}"/>`,
  espiral: (c) => `<path d="M256 280m0-10a10 10 0 1 1-10 10a30 30 0 1 1 30 30a50 50 0 1 1-50-50a70 70 0 1 1 70 70a90 90 0 1 1-90-90" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`,
  dragao: (c) => `<path d="M256 150c-20 30-20 60 0 80l-60-20c10 50 40 80 60 90l-80 10c30 40 70 60 110 55 70-10 110-70 100-140-5-35-30-60-60-70 20 30 15 55-5 70-10-30-35-50-65-75z" fill="${c}"/><circle cx="292" cy="250" r="9" fill="#000" fill-opacity=".55"/><path d="M180 400c30 10 60 10 90 0" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  foice: (c) => `<path d="M330 150c-100 0-170 60-180 130 40-50 100-70 170-60z" fill="${c}"/><line x1="320" y1="160" x2="200" y2="420" stroke="${c}" stroke-width="16" stroke-linecap="round"/>`,
  relogio: (c) => `<circle cx="256" cy="280" r="115" fill="none" stroke="${c}" stroke-width="16"/><path d="M256 280V200M256 280l55 35" stroke="${c}" stroke-width="16" stroke-linecap="round"/><circle cx="256" cy="280" r="12" fill="${c}"/>`
};
const PALETA_EL = { Noite: '#a5b4fc', Vento: '#a7f3d0', Gelo: '#bae6fd', Raio: '#fde047', Terra: '#d6b88a', 'Água': '#7dd3fc', Natureza: '#86efac', Fogo: '#fb923c', Luz: '#fef08a', Arcano: '#f0abfc', Sombra: '#c4b5fd', Metal: '#e2e8f0' };

export async function cartaImagem(c, { dono = '', qtd = 0 } = {}) {
  const R = RARIDADES[c.rar], W = 512, H = 720, cor = PALETA_EL[c.el] || '#fff';
  const brilho = c.rar === 'lendaria' ? `<rect x="22" y="22" width="${W - 44}" height="${H - 44}" rx="26" fill="url(#hol)" opacity=".35"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${R.cor[0]}"/><stop offset="1" stop-color="${R.cor[1]}"/></linearGradient>
    <radialGradient id="luz" cx=".5" cy=".38" r=".55"><stop offset="0" stop-color="${cor}" stop-opacity=".45"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>
    <linearGradient id="hol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6ec7"/><stop offset=".33" stop-color="#ffe66e"/><stop offset=".66" stop-color="#6effc0"/><stop offset="1" stop-color="#6ec5ff"/></linearGradient>
    <filter id="sb"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity=".5"/></filter></defs>
  <rect width="${W}" height="${H}" rx="34" fill="${R.borda}"/>
  <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="28" fill="url(#bg)"/>${brilho}
  <rect x="38" y="92" width="${W - 76}" height="380" rx="20" fill="#000" fill-opacity=".28" stroke="${R.borda}" stroke-opacity=".6" stroke-width="3"/>
  <rect x="38" y="92" width="${W - 76}" height="380" rx="20" fill="url(#luz)"/>
  <g filter="url(#sb)">${(SIMB[c.simb] || SIMB.estrela)(cor)}</g>
  ${TX(`#${String(c.id).padStart(2, '0')}`, 46, 66, { fonte: 'orbitronBlack', tam: 24, cor: R.borda })}
  ${TX(R.nome.toUpperCase(), W - 46, 66, { fonte: 'poppinsBold', tam: 20, cor: R.borda, ancora: 'end', espaco: 3 })}
  ${TX(c.nome, W / 2, 530, { fonte: 'poppinsBold', tam: 34, cor: '#fff', ancora: 'middle', max: W - 70 })}
  ${TX(`${c.el.toUpperCase()}`, W / 2, 566, { fonte: 'poppinsSemi', tam: 18, cor, ancora: 'middle', espaco: 4 })}
  <rect x="60" y="596" width="${W - 120}" height="12" rx="6" fill="#000" fill-opacity=".35"/><rect x="60" y="596" width="${(W - 120) * c.poder / 100}" height="12" rx="6" fill="${R.borda}"/>
  ${TX(`PODER ${c.poder}`, 60, 640, { fonte: 'poppinsBold', tam: 18, cor: '#fff' })}
  ${TX(qtd > 1 ? `x${qtd}` : (dono ? dono.slice(0, 18) : 'ASTA MD'), W - 60, 640, { fonte: 'poppinsSemi', tam: 18, cor: '#ffffffb0', ancora: 'end' })}
  ${(() => { const n = { comum: 1, rara: 2, epica: 3, lendaria: 4 }[c.rar], x0 = W / 2 - (n - 1) * 15; return Array.from({ length: n }, (_, i) => `<path transform="translate(${x0 + i * 30} 672) scale(.12) translate(-256 -280)" d="M256 150l36 82 89 9-67 60 19 88-77-45-77 45 19-88-67-60 89-9z" fill="${R.borda}"/>`).join(''); })()}
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function albumImagem(posse, titulo) {
  const cols = 10, tam = 92, gap = 10, topo = 90, linhas = Math.ceil(CARTAS.length / cols);
  const W = cols * (tam + gap) + gap, H = topo + linhas * (tam * 1.4 + gap) + gap + 40;
  let g = `<rect width="${W}" height="${H}" fill="#0f1115"/>${TX(titulo, W / 2, 50, { fonte: 'poppinsBold', tam: 30, cor: '#fff', ancora: 'middle', max: W - 40 })}`;
  CARTAS.forEach((c, i) => {
    const x = gap + (i % cols) * (tam + gap), y = topo + Math.floor(i / cols) * (tam * 1.4 + gap), R = RARIDADES[c.rar], q = posse[c.id] || 0;
    g += q ? `<rect x="${x}" y="${y}" width="${tam}" height="${tam * 1.4}" rx="10" fill="${R.cor[0]}" stroke="${R.borda}" stroke-width="3"/><g transform="translate(${x} ${y + 10}) scale(${tam / 512})">${(SIMB[c.simb] || SIMB.estrela)(PALETA_EL[c.el] || '#fff')}</g>${TX(String(c.id), x + 8, y + 20, { fonte: 'poppinsBold', tam: 14, cor: '#fff' })}${q > 1 ? TX('x' + q, x + tam - 8, y + tam * 1.4 - 10, { fonte: 'poppinsBold', tam: 14, cor: R.borda, ancora: 'end' }) : ''}`
      : `<rect x="${x}" y="${y}" width="${tam}" height="${tam * 1.4}" rx="10" fill="#1b1e25" stroke="#2c313b" stroke-width="2" stroke-dasharray="6 5"/>${TX(String(c.id), x + tam / 2, y + tam * 0.8, { fonte: 'poppinsBold', tam: 22, cor: '#3a404c', ancora: 'middle' })}`;
  });
  const n = Object.keys(posse).filter(k => posse[k] > 0).length;
  g += TX(`${n} de ${CARTAS.length} cartas`, W / 2, H - 18, { fonte: 'poppinsSemi', tam: 18, cor: '#9ca3af', ancora: 'middle' });
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${g}</svg>`)).jpeg({ quality: 88 }).toBuffer();
}

const usuario = (j) => { const d = db(); const u = d.cartas[num(j)] || (d.cartas[num(j)] = { c: {}, diaria: null, total: 0 }); return u; };
const pontos = (u) => Object.entries(u.c).reduce((a, [id, q]) => a + (q > 0 ? RARIDADES[CARTAS[id - 1]?.rar]?.pts || 0 : 0), 0);
const dar = (j, carta, n = 1) => { const u = usuario(j); u.c[carta.id] = (u.c[carta.id] || 0) + n; u.total = (u.total || 0) + n; salvar(); return u.c[carta.id]; };
const acharCarta = (t) => { const s = String(t || '').trim().replace(/^#/, ''); if (/^\d+$/.test(s)) return CARTAS[Number(s) - 1]; const n = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return CARTAS.find(c => c.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(n)); };

// carta aparece no grupo de vez em quando (grupos com !colecao on)
const DROP = new Map(); // gid -> { carta, ate, msgId }
const CONT = new Map();
export async function aoMensagem(ctx) {
  const { isGroup, groupData, from, isCmd } = ctx;
  if (!isGroup || !groupData?.colecao || isCmd) return;
  const atual = DROP.get(from); if (atual && atual.ate > Date.now()) return;
  const c = (CONT.get(from) || 0) + 1; CONT.set(from, c);
  const alvo = groupData.colecaoFreq || 45;
  if (c < alvo * (0.7 + Math.random() * 0.6)) return;
  CONT.set(from, 0);
  const carta = sortearCarta();
  DROP.set(from, { carta, ate: Date.now() + 120_000 });
  try {
    const img = await cartaImagem(carta);
    await ctx.nazu.sendMessage(from, { image: img, caption: `🃏 *Uma carta ${RARIDADES[carta.rar].nome.toLowerCase()} apareceu!*\n*${carta.nome}* · ${carta.el} · poder ${carta.poder}\n\nO primeiro a mandar *${ctx.prefix}capturar* leva! (2 minutos)` });
  } catch (e) { console.error('[CARTAS drop]', e.message); DROP.delete(from); }
}

/* =====================================================================
 *  PROTEÇÃO POR NÍVEL
 * ===================================================================== */
export const NIVEIS = {
  off: { nome: 'Desligada', liga: [] },
  leve: { nome: 'Leve', liga: ['antilinkgp', 'antistatus'] },
  media: { nome: 'Média', liga: ['antilinkgp', 'antilinkcanal', 'antistatus', 'antiporn', 'antidel'] },
  rigida: { nome: 'Rígida', liga: ['antilinkgp', 'antilinkcanal', 'antilinkhard', 'antistatus', 'antiporn', 'antidel', 'antidoc', 'antiloc'] }
};
const TODAS_PROT = [...new Set(Object.values(NIVEIS).flatMap(n => n.liga))];
const NOME_PROT = { antilinkgp: 'Anti link de grupo', antilinkcanal: 'Anti link de canal', antilinkhard: 'Anti qualquer link', antistatus: 'Anti menção de status', antiporn: 'Anti pornografia', antidel: 'Anti apagar', antidoc: 'Anti documento', antiloc: 'Anti localização' };

/* =====================================================================
 *  RANKING MENSAL, RELATÓRIO DIÁRIO (agendador)
 * ===================================================================== */
const CONFIG = path.resolve(__dirname, '..', '..', 'config.json');
const lerCfg = () => { try { return JSON.parse(fs.readFileSync(CONFIG, 'utf-8')); } catch { return {}; } };
function lerLog(dia) {
  let t = ''; try { t = fs.readFileSync(path.join(DB, 'logs-comandos', `${dia}.log`), 'utf-8'); } catch { return []; }
  const pf = lerCfg().prefixo || '!';
  return t.split('\n').map(l => l.match(/^\[(\d{1,2}):\d{2}:\d{2}\] (GRUPO (\S+)|PV) \| ([^|]*) \| ([^|]*) \| (.*)$/)).filter(Boolean).map(m => ({ grupo: m[3] || null, quem: m[4].trim(), nome: m[5].trim(), cmd: (m[6].trim().startsWith(pf) ? m[6].trim().slice(pf.length) : m[6].trim()).split(/\s+/)[0].toLowerCase() }));
}
export function textoRelatorioDiario(nomesGrupos = {}) {
  const ontem = hojeSP(new Date(Date.now() - 864e5));
  const l = lerLog(ontem);
  const cmds = {}, gr = {}, pes = new Set();
  for (const c of l) { cmds[c.cmd] = (cmds[c.cmd] || 0) + 1; if (c.grupo) gr[c.grupo] = (gr[c.grupo] || 0) + 1; pes.add(c.quem); }
  const top = Object.entries(cmds).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topG = Object.entries(gr).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const erros = (global.__astaErrors || []).filter(e => Date.now() - e.at < 864e5).length;
  const st = global.__astaStats || {};
  const pf = lerCfg().prefixo || '!';
  const [a, m, d] = ontem.split('-');
  return `📊 *Resumo de ontem (${d}/${m}/${a})*\n\n⚡ Comandos: *${l.length}*\n👤 Pessoas que usaram: *${pes.size}*\n👥 Grupos com uso: *${Object.keys(gr).length}*\n🐞 Erros nas últimas 24h: *${erros}*\n🔌 Reconexões desde que ligou: *${st.reconnects || 0}*\n\n🔥 *Mais usados*\n${top.map(([c, n], i) => `${i + 1}. ${pf}${c} — ${n}`).join('\n') || 'nenhum'}\n\n🏆 *Grupos mais ativos*\n${topG.map(([g, n], i) => `${i + 1}. ${nomesGrupos[g] || 'grupo'} — ${n}`).join('\n') || 'nenhum'}\n\n💡 ${pf}relatoriodiario off para parar`;
}
async function rankMensalTexto(gid, nomeGrupo) {
  const { getStats } = await import('../utils/extras.js');
  const s = getStats(gid, 30);
  const top = Object.entries(s.users || {}).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (!top.length) return null;
  const med = ['🥇', '🥈', '🥉'];
  return { texto: `🏆 *RANKING DO MÊS — ${nomeGrupo || 'grupo'}*\n_quem mais conversou nos últimos 30 dias_\n\n${top.map(([u, n], i) => `${med[i] || `${i + 1}.`} @${num(u)} — ${n} mensagens`).join('\n')}\n\n💬 Total: ${s.total} mensagens · ➕ ${s.joins} entraram · ➖ ${s.leaves} saíram`, mentions: top.map(([u]) => u) };
}
export function iniciar(getSock) {
  if (global.__astaNovosTimer) return;
  global.__astaNovosTimer = setInterval(async () => {
    try {
      const sock = getSock(); if (!sock) return;
      const agora = agoraSP(), cfg = lerCfg(), d = db(), hoje = hojeSP();
      // relatório diário no privado do dono
      if (cfg.relatorioDiario && agora.getHours() === (Number(cfg.relatorioDiarioHora) || 8) && d.ultRelatorio !== hoje) {
        d.ultRelatorio = hoje; salvar();
        let nomes = {}; try { const g = await sock.groupFetchAllParticipating(); nomes = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.subject])); } catch { }
        await sock.sendMessage(`${String(cfg.numerodono).replace(/\D/g, '')}@s.whatsapp.net`, { text: textoRelatorioDiario(nomes) }).catch(() => { });
      }
      // ranking mensal: dia 1 às 12h nos grupos com !rankmensal on
      const mes = hoje.slice(0, 7);
      if (agora.getDate() === 1 && agora.getHours() === 12 && d.ultRank !== mes) {
        d.ultRank = mes; salvar();
        const dir = path.join(DB, 'grupos'); let arqs = []; try { arqs = fs.readdirSync(dir).filter(f => f.endsWith('.json')); } catch { }
        for (const f of arqs) {
          let gd = {}; try { gd = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')); } catch { continue; }
          if (!gd.rankMensal) continue;
          const gid = f.replace(/\.json$/, '');
          let nome = ''; try { nome = (await sock.groupMetadata(gid)).subject; } catch { }
          const r = await rankMensalTexto(gid, nome); if (r) await sock.sendMessage(gid, { text: r.texto, mentions: r.mentions }).catch(() => { });
          await new Promise(res => setTimeout(res, 3000));
        }
      }
    } catch (e) { console.error('[NOVOS agendador]', e?.message); }
  }, 60_000);
  global.__astaNovosTimer.unref?.();
}

/* =====================================================================
 *  BOAS-VINDAS EM VÍDEO (imagem do modelo → vídeo curto com zoom)
 * ===================================================================== */
export function imagemParaVideo(img, seg = 5) {
  return new Promise((resolve, reject) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asta-bvv-'));
    const ent = path.join(dir, 'e.jpg'), sai = path.join(dir, 's.mp4');
    const fim = (e, b) => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } e ? reject(e) : resolve(b); };
    sharp(img).metadata().then(async (m) => {
      const W = 720, H = Math.max(2, Math.round((W * (m.height || 720) / (m.width || 720)) / 2) * 2);
      await sharp(img).resize(W * 2, H * 2, { fit: 'fill' }).jpeg({ quality: 92 }).toFile(ent);
      const fr = 25, n = seg * fr;
      const p = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-loop', '1', '-i', ent, '-vf', `zoompan=z='min(zoom+0.0008,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${W}x${H}:fps=${fr},fade=t=in:st=0:d=0.4,format=yuv420p`, '-t', String(seg), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-movflags', '+faststart', '-an', sai]);
      let err = ''; p.stderr.on('data', (x) => { err += x; });
      const t = setTimeout(() => p.kill('SIGKILL'), 60_000);
      p.on('error', (e) => { clearTimeout(t); fim(e); });
      p.on('close', (c) => { clearTimeout(t); if (c !== 0) return fim(new Error('ffmpeg: ' + err.trim().split('\n').pop())); try { fim(null, fs.readFileSync(sai)); } catch (e) { fim(e); } });
    }).catch(fim);
  });
}

/* =====================================================================
 *  COMANDOS
 * ===================================================================== */
export const COMANDOS = new Set(['colecao', 'capturar', 'album', 'minhascartas', 'cartadiaria', 'vercarta', 'darcarta', 'trocarcarta', 'aceitartroca', 'recusartroca', 'rankcartas', 'protecao', 'rankmensal', 'relatoriodiario', 'bvvideo', 'figaudio']);

export async function executar(ctx) {
  const { nazu, from, info, reply, command, args, q, prefix, sender, pushname, isGroup, isGroupAdmin, isOwner, isOwnerOrSub, groupData, salvarGp, menc_os2, groupName } = ctx;
  const adm = isGroupAdmin || isOwnerOrSub;
  const lig = (v) => ['on', 'ligar', 'ativar', '1', 'sim'].includes(String(v || '').toLowerCase());
  const des = (v) => ['off', 'desligar', 'desativar', '0', 'nao', 'não'].includes(String(v || '').toLowerCase());

  switch (command) {
    /* ---------------- cartas ---------------- */
    case 'colecao': {
      if (!isGroup) return reply('Use num grupo.');
      const v = args[0];
      if ((lig(v) || des(v) || /^\d+$/.test(v || '')) && !adm) return reply('Só admins ligam ou desligam as cartas.');
      if (lig(v)) { groupData.colecao = true; salvarGp(); return reply(`🃏 Cartas colecionáveis *ligadas*! De vez em quando uma carta aparece no grupo e o primeiro a mandar ${prefix}capturar leva.`); }
      if (des(v)) { groupData.colecao = false; salvarGp(); return reply('🃏 Cartas colecionáveis desligadas.'); }
      if (/^\d+$/.test(v || '')) { groupData.colecaoFreq = Math.max(15, Math.min(300, Number(v))); salvarGp(); return reply(`🃏 Uma carta vai aparecer mais ou menos a cada *${groupData.colecaoFreq} mensagens*.`); }
      return reply(`🃏 *CARTAS COLECIONÁVEIS* — ${groupData.colecao ? 'ligadas ✅' : 'desligadas'}\n\n${CARTAS.length} cartas em 4 raridades: comum, rara, épica e lendária.\n\n• ${prefix}colecao on/off — liga no grupo (adm)\n• ${prefix}colecao 45 — a cada quantas mensagens aparece (adm)\n• ${prefix}capturar — pega a carta que apareceu\n• ${prefix}cartadiaria — uma carta grátis por dia\n• ${prefix}album — seu álbum\n• ${prefix}minhascartas — sua lista\n• ${prefix}vercarta <nº ou nome>\n• ${prefix}darcarta @pessoa <nº>\n• ${prefix}trocarcarta @pessoa <sua nº> <dela nº>\n• ${prefix}rankcartas — maiores colecionadores`);
    }
    case 'capturar': {
      if (!isGroup) return reply('Use num grupo.');
      const dr = DROP.get(from);
      if (!dr || dr.ate < Date.now()) return reply('Não tem nenhuma carta para capturar agora. Fique de olho no grupo! 👀');
      DROP.delete(from);
      const q2 = dar(sender, dr.carta);
      return nazu.sendMessage(from, { text: `🎉 @${num(sender)} capturou *${dr.carta.nome}* (${RARIDADES[dr.carta.rar].nome})!${q2 > 1 ? ` Agora tem ${q2}.` : ' Carta nova no álbum!'}`, mentions: [sender] }, { quoted: info });
    }
    case 'cartadiaria': {
      const u = usuario(sender), hoje = hojeSP();
      if (u.diaria === hoje) return reply('Você já pegou sua carta de hoje. Volte amanhã! 🃏');
      u.diaria = hoje; const c = sortearCarta(4); const q2 = dar(sender, c);
      return nazu.sendMessage(from, { image: await cartaImagem(c, { dono: pushname, qtd: q2 }), caption: `🎁 *Carta do dia de ${pushname || 'você'}*\n*${c.nome}* · ${RARIDADES[c.rar].nome} · poder ${c.poder}${q2 > 1 ? `\nVocê já tinha, agora são ${q2}.` : '\n✨ Carta nova no álbum!'}` }, { quoted: info });
    }
    case 'album': {
      const alvo = menc_os2 || sender, u = usuario(alvo);
      const nomeA = alvo === sender ? (pushname || 'Você') : '+' + num(alvo);
      return nazu.sendMessage(from, { image: await albumImagem(u.c, `Álbum de ${nomeA}`), caption: `🃏 *${Object.values(u.c).filter(x => x > 0).length}/${CARTAS.length}* cartas · ⭐ ${pontos(u)} pontos\n💡 ${prefix}vercarta <nº> para ver uma`, mentions: [alvo] }, { quoted: info });
    }
    case 'minhascartas': {
      const u = usuario(menc_os2 || sender);
      const lista = Object.entries(u.c).filter(([, x]) => x > 0).map(([id, x]) => ({ c: CARTAS[id - 1], x })).filter(o => o.c).sort((a, b) => b.c.poder - a.c.poder);
      if (!lista.length) return reply(`Nenhuma carta ainda. Pegue a de hoje: ${prefix}cartadiaria`);
      const ic = { comum: '⚪', rara: '🔵', epica: '🟣', lendaria: '🟡' };
      return reply(`🃏 *Cartas* (${lista.length}/${CARTAS.length}) · ⭐ ${pontos(u)} pontos\n\n${lista.map(o => `${ic[o.c.rar]} #${o.c.id} ${o.c.nome}${o.x > 1 ? ` x${o.x}` : ''}`).join('\n')}`);
    }
    case 'vercarta': {
      const c = acharCarta(q); if (!c) return reply(`Diga o número (1 a ${CARTAS.length}) ou o nome. Ex.: ${prefix}vercarta 47`);
      const x = usuario(sender).c[c.id] || 0;
      return nazu.sendMessage(from, { image: await cartaImagem(c, { qtd: x }), caption: `*#${c.id} ${c.nome}*\n${RARIDADES[c.rar].nome} · ${c.el} · poder ${c.poder}\n${x ? `Você tem ${x}.` : 'Você ainda não tem essa.'}` }, { quoted: info });
    }
    case 'darcarta': {
      if (!menc_os2) return reply(`Marque a pessoa. Ex.: ${prefix}darcarta @fulano 12`);
      const c = acharCarta(args.filter(a => !a.startsWith('@')).join(' ')); if (!c) return reply('Qual carta? Diga o número.');
      const u = usuario(sender); if (!(u.c[c.id] > 0)) return reply('Você não tem essa carta.');
      if (num(menc_os2) === num(sender)) return reply('Não dá para dar para você mesmo.');
      u.c[c.id]--; dar(menc_os2, c);
      return nazu.sendMessage(from, { text: `🎁 @${num(sender)} deu *${c.nome}* para @${num(menc_os2)}!`, mentions: [sender, menc_os2] }, { quoted: info });
    }
    case 'trocarcarta': {
      if (!menc_os2) return reply(`Marque a pessoa. Ex.: ${prefix}trocarcarta @fulano 12 30 (sua 12 pela 30 dela)`);
      const ns = args.filter(a => /^#?\d+$/.test(a)).map(a => CARTAS[Number(a.replace('#', '')) - 1]);
      if (ns.length < 2 || !ns[0] || !ns[1]) return reply(`Diga as duas cartas. Ex.: ${prefix}trocarcarta @fulano 12 30`);
      if (!(usuario(sender).c[ns[0].id] > 0)) return reply(`Você não tem a #${ns[0].id}.`);
      if (!(usuario(menc_os2).c[ns[1].id] > 0)) return reply(`@${num(menc_os2)} não tem a #${ns[1].id}.`, { mentions: [menc_os2] });
      db().trocas[num(menc_os2)] = { de: sender, minha: ns[0].id, dela: ns[1].id, ate: Date.now() + 5 * 60_000, gid: from }; salvar();
      return nazu.sendMessage(from, { text: `🔁 @${num(sender)} quer trocar *${ns[0].nome}* pela sua *${ns[1].nome}*, @${num(menc_os2)}.\n\n✅ ${prefix}aceitartroca · ❌ ${prefix}recusartroca (5 minutos)`, mentions: [sender, menc_os2] }, { quoted: info });
    }
    case 'aceitartroca': case 'recusartroca': {
      const t = db().trocas[num(sender)];
      if (!t || t.ate < Date.now()) return reply('Você não tem nenhuma troca esperando.');
      delete db().trocas[num(sender)]; salvar();
      if (command === 'recusartroca') return nazu.sendMessage(from, { text: `❌ @${num(sender)} recusou a troca.`, mentions: [sender, t.de] });
      const a = usuario(t.de), b = usuario(sender);
      if (!(a.c[t.minha] > 0) || !(b.c[t.dela] > 0)) return reply('Alguém não tem mais a carta. Troca cancelada.');
      a.c[t.minha]--; b.c[t.dela]--; dar(sender, CARTAS[t.minha - 1]); dar(t.de, CARTAS[t.dela - 1]);
      return nazu.sendMessage(from, { text: `🤝 Troca feita! @${num(t.de)} ficou com *${CARTAS[t.dela - 1].nome}* e @${num(sender)} com *${CARTAS[t.minha - 1].nome}*.`, mentions: [sender, t.de] }, { quoted: info });
    }
    case 'rankcartas': {
      const lista = Object.entries(db().cartas).map(([n, u]) => ({ n, p: pontos(u), q: Object.values(u.c).filter(x => x > 0).length })).filter(x => x.q).sort((a, b) => b.p - a.p).slice(0, 10);
      if (!lista.length) return reply('Ninguém tem cartas ainda.');
      const med = ['🥇', '🥈', '🥉'];
      return nazu.sendMessage(from, { text: `🏆 *MAIORES COLECIONADORES*\n\n${lista.map((x, i) => `${med[i] || `${i + 1}.`} @${x.n} — ⭐ ${x.p} pts · ${x.q}/${CARTAS.length} cartas`).join('\n')}`, mentions: lista.map(x => `${x.n}@s.whatsapp.net`) }, { quoted: info });
    }

    /* ---------------- proteção por nível ---------------- */
    case 'protecao': {
      if (!isGroup) return reply('Use num grupo.');
      const v = String(args[0] || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace('desligar', 'off').replace('desligada', 'off');
      const atual = Object.entries(NIVEIS).reverse().find(([, n]) => n.liga.length && n.liga.every(k => groupData[k]))?.[0] || (TODAS_PROT.some(k => groupData[k]) ? 'personalizada' : 'off');
      if (!NIVEIS[v]) {
        const txt = `🛡️ *PROTEÇÃO DO GRUPO* — agora: *${NIVEIS[atual]?.nome || 'Personalizada'}*\n\n• *Leve:* anti link de grupo e anti menção de status\n• *Média:* leve + anti link de canal, anti pornografia e anti apagar\n• *Rígida:* média + anti qualquer link, anti documento e anti localização\n\n${prefix}protecao leve | media | rigida | off`;
        try { return await ctx.sendButtons(nazu, from, { text: txt, footer: ctx.nomebot, buttons: [ctx.quickReply('🟢 LEVE', `${prefix}protecao leve`), ctx.quickReply('🟡 MÉDIA', `${prefix}protecao media`), ctx.quickReply('🔴 RÍGIDA', `${prefix}protecao rigida`)] }); } catch { return reply(txt); }
      }
      if (!adm) return reply('Só admins mudam a proteção.');
      for (const k of TODAS_PROT) groupData[k] = NIVEIS[v].liga.includes(k);
      salvarGp();
      return reply(v === 'off' ? '🛡️ Proteções desligadas.' : `🛡️ Proteção *${NIVEIS[v].nome}* ligada:\n${NIVEIS[v].liga.map(k => `✅ ${NOME_PROT[k]}`).join('\n')}${ctx.isBotAdmin ? '' : '\n\n⚠️ Eu preciso ser admin para apagar mensagens e remover.'}`);
    }

    /* ---------------- ranking mensal ---------------- */
    case 'rankmensal': {
      if (!isGroup) return reply('Use num grupo.');
      const v = args[0];
      if (lig(v) || des(v)) { if (!adm) return reply('Só admins.'); groupData.rankMensal = lig(v); salvarGp(); return reply(groupData.rankMensal ? '🏆 Ranking mensal *ligado*! Todo dia 1 ao meio-dia eu posto o pódio de quem mais conversou.' : '🏆 Ranking mensal desligado.'); }
      const r = await rankMensalTexto(from, groupName);
      if (!r) return reply('Ainda não tenho mensagens contadas neste grupo.');
      return nazu.sendMessage(from, { text: `${r.texto}\n\n${groupData.rankMensal ? '✅ Posto sozinho todo dia 1.' : `💡 ${prefix}rankmensal on para postar sozinho todo dia 1`}`, mentions: r.mentions }, { quoted: info });
    }

    /* ---------------- relatório diário ---------------- */
    case 'relatoriodiario': {
      if (!isOwner) return reply('Só o dono.');
      const cfg = lerCfg(); const v = args[0];
      if (lig(v)) { cfg.relatorioDiario = true; if (/^\d{1,2}$/.test(args[1] || '')) cfg.relatorioDiarioHora = Math.min(23, Number(args[1])); }
      else if (des(v)) cfg.relatorioDiario = false;
      else if (/^\d{1,2}$/.test(v || '')) { cfg.relatorioDiario = true; cfg.relatorioDiarioHora = Math.min(23, Number(v)); }
      if (lig(v) || des(v) || /^\d{1,2}$/.test(v || '')) ctx.salvarConfig(cfg);
      if (/^(agora|ver)$/i.test(v || '')) { let nomes = {}; try { const g = await nazu.groupFetchAllParticipating(); nomes = Object.fromEntries(Object.entries(g).map(([k, x]) => [k, x.subject])); } catch { } return reply(textoRelatorioDiario(nomes)); }
      return reply(`📊 *Relatório diário no privado:* ${cfg.relatorioDiario ? `ligado ✅ (todo dia às ${Number(cfg.relatorioDiarioHora) || 8}h)` : 'desligado'}\n\nResumo de ontem: comandos, pessoas, grupos mais ativos, erros e quedas.\n\n• ${prefix}relatoriodiario on [hora] — ex.: ${prefix}relatoriodiario on 9\n• ${prefix}relatoriodiario off\n• ${prefix}relatoriodiario agora — ver já`);
    }

    /* ---------------- boas-vindas em vídeo ---------------- */
    case 'bvvideo': {
      if (!isGroup) return reply('Use num grupo.');
      if (!adm) return reply('Só admins.');
      const v = args[0];
      if (lig(v) || des(v)) { groupData.bvVideo = lig(v); salvarGp(); }
      return reply(`🎬 *Boas-vindas em vídeo:* ${groupData.bvVideo ? 'ligadas ✅' : 'desligadas'}\nA imagem do modelo de boas-vindas vira um vídeo curto com movimento.${groupData.bemvindo ? '' : `\n⚠️ Ligue as boas-vindas: ${prefix}bemvindo on`}${groupData.bvModelo ? '' : `\n💡 Precisa de um modelo de imagem: ${prefix}bemvindo modelo`}\n\n${prefix}bvvideo on/off`);
    }

    /* ---------------- figurinha de áudio ---------------- */
    case 'figaudio': {
      const qm = info.message?.extendedTextMessage?.contextInfo?.quotedMessage || {};
      const au = qm.audioMessage || qm.pttMessage || (qm.documentMessage?.mimetype?.startsWith('audio/') ? qm.documentMessage : null);
      if (!au) return reply(`Marque um áudio e mande ${prefix}figaudio. Eu escrevo o que foi falado numa figurinha. (Estilos: ${prefix}figaudio fogo | neon | balao | caixa)`);
      await reply('🎙️ Ouvindo o áudio...');
      const buf = await ctx.getFileBuffer(au, 'audio');
      const link = await ctx.upload(buf);
      const r = await ctx.totext.totext(link);
      if (!r?.ok || !String(r.texto || '').trim()) return reply(`Não consegui entender o áudio. ${r?.msg || ''}`.trim());
      const { ttp, ESTILOS_TTP } = await import('../mega/texto.js');
      const est = String(args[0] || '').toLowerCase();
      const png = await ttp(String(r.texto).trim().slice(0, 120), { estilo: ESTILOS_TTP?.[est] ? est : (['fogo', 'neon', 'balao', 'caixa', 'sombra', 'dourado', 'gelo', 'arcoiris'].includes(est) ? est : 'balao') });
      return ctx.sendSticker(nazu, from, { sticker: png, author: pushname || '', packname: ctx.nomebot || 'ASTA MD', type: 'image' }, { quoted: info });
    }
  }
}
