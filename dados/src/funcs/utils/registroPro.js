// ★彡 ASTA MD 彡★ — REGISTROS PROFISSIONAIS (v10.41)
// 20 modelos para o registro de USUÁRIO (privado) e 20 para o registro de GRUPO.
// Estilos: credencial, passaporte, certificado, cartão black, ingresso, crachá, suíço, vidro, dossiê, diploma.
import sharp from 'sharp';
import crypto from 'crypto';
import { texto as X, medir, registrarNome, CTX_MOLDURA } from './textoCurvas.js';

const W = 1200, H = 760;
const limpar = (t, n = 40) => String(t ?? '').replace(/[\u0000-\u001f]/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1D400}-\u{1D7FF}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const semAc = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '');
const svg = (w, h, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs>${corpo}</svg>`;
const rnd = (seed) => { let s = parseInt(crypto.createHash('md5').update(String(seed)).digest('hex').slice(0, 8), 16); return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

/* ---------------- peças ---------------- */
const barras = (x, y, w, h, seed, cor) => { const r = rnd(seed); let o = '', cx = x; while (cx < x + w) { const bw = 1 + Math.floor(r() * 4); if (r() > 0.35) o += `<rect x="${cx.toFixed(1)}" y="${y}" width="${bw}" height="${h}" fill="${cor}"/>`; cx += bw + 1 + Math.floor(r() * 2); } return o; };
const roseta = (cx, cy, R, cor, op = 0.35) => Array.from({ length: 18 }, (_, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.38}" transform="rotate(${i * 10} ${cx} ${cy})" fill="none" stroke="${cor}" stroke-width="1.2" opacity="${op}"/>`).join('');
const guilloche = (w, h, cor, op = 0.12) => Array.from({ length: 14 }, (_, i) => `<path d="M0 ${h * 0.2 + i * 18} ${Array.from({ length: 13 }, (_, k) => `Q ${k * 100 + 50} ${h * 0.2 + i * 18 + (k % 2 ? -28 : 28)} ${(k + 1) * 100} ${h * 0.2 + i * 18}`).join(' ')}" fill="none" stroke="${cor}" stroke-width="1" opacity="${op}"/>`).join('');
const chip = (x, y, c1 = '#e8c76a', c2 = '#b8902f') => `<rect x="${x}" y="${y}" width="86" height="64" rx="12" fill="url(#chip)"/><path d="M${x} ${y + 22} H${x + 30} M${x} ${y + 42} H${x + 30} M${x + 56} ${y + 22} H${x + 86} M${x + 56} ${y + 42} H${x + 86} M${x + 30} ${y} V${y + 64} M${x + 56} ${y} V${y + 64}" stroke="${c2}" stroke-width="2"/>`;
const chipDef = '<linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e27a"/><stop offset=".5" stop-color="#d4a73c"/><stop offset="1" stop-color="#f3d36b"/></linearGradient>';
const selo = (cx, cy, r, cor, txt, fonte = 'montserratBlack') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cor}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r - 10}" fill="none" stroke="${cor}" stroke-width="1.5" stroke-dasharray="4 4"/>${Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<line x1="${cx + (r + 4) * Math.cos(a)}" y1="${cy + (r + 4) * Math.sin(a)}" x2="${cx + (r + 12) * Math.cos(a)}" y2="${cy + (r + 12) * Math.sin(a)}" stroke="${cor}" stroke-width="3"/>`; }).join('')}${X(txt, cx, cy + 8, { fonte, tam: r * 0.32, cor, ancora: 'middle', max: r * 1.5 })}`;
const holo = (cx, cy, r) => `<defs><linearGradient id="ho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".25" stop-color="#9ad7ff"/><stop offset=".5" stop-color="#b7ffa8"/><stop offset=".75" stop-color="#ffe59a"/><stop offset="1" stop-color="#d6a8ff"/></linearGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ho)" opacity=".85"/>${roseta(cx, cy, r * 0.9, '#ffffff', 0.7)}`;

async function fotoRec(foto, w, h, nome, cor, forma = 'ret', raio = 18) {
  let base = null;
  if (foto) { try { base = await sharp(foto).resize(w, h, { fit: 'cover', position: 'attention' }).png().toBuffer(); } catch { } }
  if (!base) {
    const ini = limpar(nome, 30).split(' ').filter(p => /\p{L}/u.test(p)).slice(0, 2).map(p => (p.match(/\p{L}/u)?.[0] || '')).join('').toUpperCase() || '?';
    base = await sharp(Buffer.from(svg(w, h, `<rect width="${w}" height="${h}" fill="${cor}"/>${X(ini, w / 2, h * 0.62, { fonte: 'montserratBlack', tam: Math.min(w, h) * 0.38, cor: '#fff', ancora: 'middle' })}`))).png().toBuffer();
  }
  const m = forma === 'circ' ? `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="#fff"/>` : forma === 'hex' ? `<polygon points="${w / 2},0 ${w},${h * 0.25} ${w},${h * 0.75} ${w / 2},${h} 0,${h * 0.75} 0,${h * 0.25}" fill="#fff"/>` : `<rect width="${w}" height="${h}" rx="${raio}" fill="#fff"/>`;
  return sharp(base).composite([{ input: Buffer.from(svg(w, h, m)), blend: 'dest-in' }]).png().toBuffer();
}

/* ---------------- os 20 estilos ---------------- */
// layout: cred | passa | cert | black | ticket | cracha | suico | vidro | dossie | diploma
export const ESTILOS = [
  { nome: 'Credencial Azul Royal', lay: 'cred', c: ['#0b2a6b', '#1d4ed8', '#e0e7ff', '#93c5fd'], f: 'montserratBlack' },
  { nome: 'Passaporte Esmeralda', lay: 'passa', c: ['#063b2b', '#0f766e', '#ecfdf5', '#d4af37'], f: 'cinzelBlack' },
  { nome: 'Certificado Clássico Ouro', lay: 'cert', c: ['#fbf6ea', '#b8860b', '#3b2a12', '#d4af37'], f: 'playfairBlack' },
  { nome: 'Black Card Platina', lay: 'black', c: ['#0b0b0f', '#2a2a33', '#e5e7eb', '#c0c0c0'], f: 'montserratBlack' },
  { nome: 'Ingresso VIP Neon', lay: 'ticket', c: ['#12002b', '#7c3aed', '#f5f3ff', '#22d3ee'], f: 'bebas' },
  { nome: 'Crachá Corporativo', lay: 'cracha', c: ['#f8fafc', '#0f172a', '#0f172a', '#ef4444'], f: 'poppinsBold' },
  { nome: 'Suíço Minimalista', lay: 'suico', c: ['#f5f5f0', '#111111', '#111111', '#e11d48'], f: 'montserratBlack' },
  { nome: 'Vidro Aurora', lay: 'vidro', c: ['#0f172a', '#6366f1', '#ffffff', '#22d3ee'], f: 'poppinsBold' },
  { nome: 'Dossiê Confidencial', lay: 'dossie', c: ['#e9e2cf', '#7f1d1d', '#1f2937', '#b91c1c'], f: 'mono' },
  { nome: 'Diploma Imperial', lay: 'diploma', c: ['#0d1b2a', '#c9a227', '#f8f1dc', '#c9a227'], f: 'cinzelBlack' },
  { nome: 'Capa de Revista', lay: 'revista', c: ['#ffffff', '#e11d48', '#111111', '#e11d48'], f: 'playfairBlack' },
  { nome: 'Polaroid no Mural', lay: 'polaroid', c: ['#c8a27a', '#fdfdfd', '#2b2b2b', '#e76f51'], f: 'marker' },
  { nome: 'Terminal Hacker', lay: 'terminal', c: ['#05070a', '#22c55e', '#d1fae5', '#16a34a'], f: 'mono' },
  { nome: 'Carta de Jogo Lendária', lay: 'carta', c: ['#1b1035', '#f59e0b', '#fff7ed', '#a855f7'], f: 'cinzelBlack' },
  { nome: 'Mangá em Quadrinhos', lay: 'manga', c: ['#ffffff', '#111111', '#111111', '#ef4444'], f: 'bebas' },
  { nome: 'Mármore & Ouro', lay: 'luxo', c: ['#f4f1ec', '#b08d3c', '#2d2a26', '#c9a24b'], f: 'cinzelBlack' },
  { nome: 'Synthwave Neon', lay: 'synth', c: ['#140026', '#ff2bd6', '#ffffff', '#00e5ff'], f: 'orbitronBlack' },
  { nome: 'Cartão de Embarque', lay: 'embarque', c: ['#ffffff', '#0ea5e9', '#0f172a', '#0369a1'], f: 'montserratBlack' },
  { nome: 'Capa de Jornal', lay: 'jornal', c: ['#f3efe4', '#1f1f1f', '#1f1f1f', '#7c2d12'], f: 'playfairBlack' },
  { nome: 'Medalha de Honra', lay: 'medalha', c: ['#0b1a33', '#d4af37', '#fff8e1', '#b91c1c'], f: 'cinzelBlack' }
];

/* ---------------- montar ---------------- */
// d: { tipo: 'user'|'grupo', foto, nome, numero, data, codigo, bot, membros, admins, quem }
// d.contexto: 'registro' (padrão) | 'bv' (boas-vindas) | 'saida' (despedida) — muda os textos fixos
export async function gerarRegistroPro(n, d) {
  const c = CTX_MOLDURA.getStore();
  if (!c?.tel || d.tipo === 'grupo') return gerarRegistroProInterno(n, d, false);
  const antes = c.injetou;
  const r = await gerarRegistroProInterno(n, d, false);
  if (c.injetou > antes) return r; // o telefone já saiu embaixo do nome grande
  return gerarRegistroProInterno(n, d, true); // layout sem nome grande: o telefone vira o campo NÚMERO
}
async function gerarRegistroProInterno(n, d, campoTel) {
  const e = ESTILOS[(n - 1) % ESTILOS.length]; const [c1, c2, c3, c4] = e.c;
  const grupo = d.tipo === 'grupo';
  const nome = limpar(d.nome, 34) || (grupo ? 'Grupo' : (d.contexto === 'saida' ? 'Ex-membro' : d.contexto === 'bv' ? 'Novo membro' : 'Usuário'));
  registrarNome(nome, nome.toUpperCase());
  const bot = limpar(d.bot, 24) || 'ASTA MD';
  const codigo = String(d.codigo || crypto.createHash('sha1').update(nome + (d.numero || '')).digest('hex').slice(0, 10)).toUpperCase();
  const num = String(d.numero || '0001');
  const data = d.data || new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const ctx = grupo ? 'registro' : (d.contexto || 'registro');
  const TX = {
    registro: { titulo: 'REGISTRO DE MEMBRO', frase: 'Registrado e pronto para usar o bot', feito: `REGISTRADO NO ${bot.toUpperCase()}!`, selo: 'MEMBRO REGISTRADO', jornal: 'Registro confirmado pela redação; o novo membro já pode usar o bot', status: 'REGISTRO CONCLUÍDO ✓', manchete: 'O NOVO MEMBRO', novo: 'NOVO MEMBRO', cmd: '--membro', diploma: 'DIPLOMA DE MEMBRO', regN: `Registro nº ${num}`, passa: 'PASSAPORTE DE MEMBRO', carta: 'CARTA DE MEMBRO', embarque: 'CARTÃO DE EMBARQUE · MEMBRO' },
    bv: { titulo: 'BEM-VINDO(A) AO GRUPO', frase: 'Acabou de chegar. Seja bem-vindo(a)!', feito: `CHEGOU NO ${bot.toUpperCase()}!`, selo: 'BEM-VINDO(A)!', jornal: 'Chegada confirmada pela redação: o grupo tem gente nova', status: 'ENTRADA CONCLUÍDA ✓', manchete: 'CHEGOU GENTE NOVA', novo: 'BEM-VINDO(A)', cmd: '--entrar', diploma: 'DIPLOMA DE BOAS-VINDAS', regN: `Membro nº ${num}`, passa: 'PASSAPORTE DE ENTRADA', carta: 'CARTA DE NOVO MEMBRO', embarque: 'CARTÃO DE EMBARQUE · BEM-VINDO(A)' },
    saida: { titulo: 'ATÉ LOGO', frase: 'Saiu do grupo. Até a próxima!', feito: `SAIU DO ${bot.toUpperCase()}`, selo: 'ATÉ LOGO!', jornal: 'Saída confirmada pela redação: um membro deixou o grupo', status: 'SAÍDA REGISTRADA ✓', manchete: 'DESPEDIDA', novo: 'ATÉ LOGO', cmd: '--sair', diploma: 'DIPLOMA DE EX-MEMBRO', regN: `Agora somos ${num}`, passa: 'PASSAPORTE DE SAÍDA', carta: 'CARTA DE EX-MEMBRO', embarque: 'CARTÃO DE EMBARQUE · ATÉ LOGO' }
  }[ctx] || {};
  const titulo = grupo ? 'REGISTRO DE GRUPO' : TX.titulo;
  const tel = CTX_MOLDURA.getStore()?.tel || '';
  const campos = grupo
    ? [['GRUPO', nome], ['MEMBROS · ADMS', `${d.membros ?? 0} · ${d.admins ?? 0}`], ['REGISTRADO POR', limpar(d.quem, 26) || '—'], ['DATA', data], ['CÓDIGO', codigo]]
    : ctx === 'bv' ? [['NOME', nome], ['GRUPO', bot], ['MEMBRO Nº', `#${num}`], ['DATA', data], ['CÓDIGO', codigo]]
      : ctx === 'saida' ? [['NOME', nome], ['SAIU DE', bot], ['AGORA SOMOS', num], ['DATA', data], ['CÓDIGO', codigo]]
        : [['NOME', nome], ['Nº DE REGISTRO', `#${num}`], ['DATA', data], ['EMITIDO POR', bot], ['CÓDIGO', codigo]];
  if (campoTel && tel) campos.splice(1, 0, ['NÚMERO', tel]);
  const F = (t, x, y, o) => X(t, x, y, { fonte: o.f || 'poppinsBold', tam: o.t || 24, cor: o.c || c3, ancora: o.a || 'start', espaco: o.e || 0, max: o.m, contorno: o.cont, grossura: o.g });
  const campo = (x, y, [r, v], o = {}) => F(r, x, y, { f: 'poppinsSemi', t: o.tr || 16, c: o.cr || c4, e: 2.5 }) + F(v, x, y + (o.dy || 35), { f: o.fv || 'poppinsBold', t: o.tv || 29, c: o.cv || c3, m: o.m || 420 });
  let defs = chipDef, corpo = '', foto = null, sobre = '';

  switch (e.lay) {
    case 'cred': {
      defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
      corpo = `<rect width="${W}" height="${H}" rx="36" fill="url(#bg)"/>${guilloche(W, H, '#ffffff', 0.07)}${roseta(980, 560, 170, '#ffffff', 0.12)}
<rect x="0" y="0" width="${W}" height="120" rx="36" fill="#000" opacity=".22"/><rect x="0" y="84" width="${W}" height="36" fill="#000" opacity=".22"/>
${F(titulo, 60, 78, { f: e.f, t: 40, c: '#fff', e: 4 })}${F(bot.toUpperCase(), W - 60, 76, { f: 'poppinsSemi', t: 20, c: c4, a: 'end', e: 3 })}
<rect x="56" y="170" width="300" height="370" rx="24" fill="#fff" opacity=".12"/>
${campos.map((cp, i) => campo(410, 200 + i * 92, cp, { cv: '#fff', m: 520 })).join('')}
${chip(940, 190)}${holo(1080, 560, 50)}${barras(410, 650, 560, 54, codigo, '#ffffff')}${F(codigo, 1140, 700, { f: 'mono', t: 20, c: c4, a: 'end' })}
<rect x="0" y="${H - 18}" width="${W}" height="18" fill="${c4}" opacity=".8"/>`;
      foto = { x: 72, y: 186, w: 268, h: 338, f: 'ret' };
      break;
    }
    case 'passa': {
      const mrz1 = `P<BRA${semAc(nome).toUpperCase().replace(/[^A-Z]/g, '<').slice(0, 30)}`.padEnd(44, '<');
      const mrz2 = `${num.padStart(9, '0')}<BRA${codigo}${data.replace(/\D/g, '').slice(2)}<<<`.padEnd(44, '<').slice(0, 44);
      defs += `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c3}"/><stop offset="1" stop-color="#ffffff"/></linearGradient>`;
      corpo = `<rect width="${W}" height="${H}" rx="28" fill="url(#bg)"/>${guilloche(W, H, c2, 0.16)}${roseta(820, 330, 230, c2, 0.16)}
<rect x="0" y="0" width="${W}" height="110" rx="28" fill="${c1}"/><rect x="0" y="80" width="${W}" height="30" fill="${c1}"/>
${F(grupo ? 'PASSAPORTE DE GRUPO' : TX.passa, 60, 72, { f: e.f, t: 40, c: c4, e: 4, m: 620 })}${F(`${bot.toUpperCase()} · REPÚBLICA DOS MAGOS`, W - 60, 70, { f: 'poppinsSemi', t: 18, c: '#fff', a: 'end', e: 2, m: 460 })}
${campos.slice(0, 4).map((cp, i) => campo(420, 170 + i * 88, cp, { cv: c1, cr: c2, m: 560 })).join('')}
${selo(1050, 260, 70, c2, 'OFICIAL', e.f)}
<rect x="0" y="${H - 150}" width="${W}" height="150" fill="#ffffff" opacity=".85"/>
${F(mrz1, 60, H - 90, { f: 'mono', t: 30, c: '#111', e: 2, m: W - 120 })}${F(mrz2, 60, H - 40, { f: 'mono', t: 30, c: '#111', e: 2, m: W - 120 })}`;
      foto = { x: 70, y: 150, w: 300, h: 380, f: 'ret', r: 10 };
      break;
    }
    case 'cert': {
      defs += `<radialGradient id="bg"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${c1}"/></radialGradient>`;
      const cant = (x, y, s) => `<path d="M${x} ${y + 60 * s} Q ${x} ${y} ${x + 60 * s} ${y}" fill="none" stroke="${c2}" stroke-width="4"/><circle cx="${x + 12 * s}" cy="${y + 12 * s}" r="6" fill="${c2}"/>`;
      corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${c2}" stroke-width="6"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${c4}" stroke-width="2"/>
${cant(52, 52, 1)}${cant(W - 52, 52, -1).replace(/M(\S+) (\S+) Q/, (m) => m)}${roseta(W / 2, 400, 260, c2, 0.08)}
${F('CERTIFICADO', W / 2, 130, { f: e.f, t: 64, c: c2, a: 'middle', e: 8 })}${F(titulo, W / 2, 176, { f: 'poppinsSemi', t: 22, c: c3, a: 'middle', e: 6 })}
${F(grupo ? 'Certificamos que o grupo' : 'Certificamos que', 640, 250, { f: 'playfairItalic', t: 28, c: c3, a: 'middle' })}
${F(nome, 640, 320, { f: e.f, t: 58, c: c3, a: 'middle', m: 760 })}<line x1="330" y1="345" x2="950" y2="345" stroke="${c2}" stroke-width="2"/>
${F(grupo ? `foi oficialmente registrado no ${bot} com ${d.membros ?? 0} membros.` : (d.contexto === 'saida' ? `deixou o ${bot}. Agora somos ${num}.` : d.contexto === 'bv' ? `é o mais novo membro do ${bot} — nº #${num}.` : `é membro oficial do ${bot} sob o nº #${num}.`), 640, 395, { f: 'playfairItalic', t: 26, c: c3, a: 'middle', m: 760 })}
${F(`Emitido em ${data} · Código ${codigo}`, 640, 440, { f: 'poppinsSemi', t: 18, c: c4, a: 'middle', e: 1 })}
<line x1="300" y1="600" x2="560" y2="600" stroke="${c3}" stroke-width="2"/>${F(bot, 430, 590, { f: 'vibes', t: 40, c: c2, a: 'middle' })}${F('ASSINATURA DO BOT', 430, 628, { f: 'poppinsSemi', t: 14, c: c3, a: 'middle', e: 2 })}
<line x1="720" y1="600" x2="980" y2="600" stroke="${c3}" stroke-width="2"/>${F(grupo ? limpar(d.quem, 22) || 'Administração' : data, 850, 590, { f: grupo ? 'vibes' : 'poppinsBold', t: grupo ? 36 : 26, c: c2, a: 'middle' })}${F(grupo ? 'REGISTRADO POR' : 'DATA', 850, 628, { f: 'poppinsSemi', t: 14, c: c3, a: 'middle', e: 2 })}
${selo(160, 600, 78, c2, 'SELO', e.f)}`;
      foto = { x: 1000, y: 470, w: 150, h: 150, f: 'circ' };
      break;
    }
    case 'black': {
      const blocos = `${num.padStart(4, '0')} ${codigo.slice(0, 4)} ${codigo.slice(4, 8)} ${codigo.slice(-2)}${num.slice(-2)}`;
      defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient><linearGradient id="met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${c4}"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>`;
      corpo = `<rect width="${W}" height="${H}" rx="44" fill="url(#bg)"/>${Array.from({ length: 30 }, (_, i) => `<line x1="${-200 + i * 60}" y1="0" x2="${i * 60 + 300}" y2="${H}" stroke="#fff" stroke-opacity=".025" stroke-width="18"/>`).join('')}
${F(bot.toUpperCase(), 70, 100, { f: e.f, t: 36, c: 'url(#met)', e: 6 })}${F(grupo ? 'GROUP · MEMBERSHIP' : 'BLACK · MEMBERSHIP', 70, 136, { f: 'poppinsSemi', t: 16, c: c4, e: 5 })}
${chip(80, 230)}<g fill="none" stroke="${c4}" stroke-width="4" stroke-linecap="round" opacity=".8">${[0, 1, 2].map(i => `<path d="M${196 + i * 14} ${246 - i * 6} q ${10 + i * 4} ${16 + i * 6} 0 ${32 + i * 12}"/>`).join('')}</g>${holo(1060, 130, 56)}
${F(blocos, 80, 420, { f: 'mono', t: 58, c: 'url(#met)', e: 6, m: 760 })}
${F(grupo ? 'GRUPO' : 'TITULAR', 80, 520, { f: 'poppinsSemi', t: 14, c: c4, e: 3 })}${F(nome.toUpperCase(), 80, 560, { f: 'montserratBold', t: 34, c: c3, m: 640, e: 2 })}
${F('DESDE', 760, 520, { f: 'poppinsSemi', t: 14, c: c4, e: 3 })}${F(data, 760, 560, { f: 'mono', t: 30, c: c3 })}
${F(grupo ? `${d.membros ?? 0} MEMBROS` : `Nº ${num}`, 80, 680, { f: 'poppinsSemi', t: 18, c: c4, e: 4 })}${F('REGISTRO OFICIAL', W - 80, 680, { f: e.f, t: 22, c: 'url(#met)', a: 'end', e: 4 })}`;
      foto = { x: 930, y: 250, w: 200, h: 200, f: 'circ' };
      break;
    }
    case 'ticket': {
      defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
      const fur = Array.from({ length: 19 }, (_, i) => `<circle cx="880" cy="${30 + i * 37}" r="7" fill="#0a0a0a"/>`).join('');
      corpo = `<rect width="${W}" height="${H}" fill="#0a0a0a"/><path d="M30 30 H1170 V300 A 40 40 0 0 0 1170 380 V730 H30 V380 A 40 40 0 0 0 30 300 Z" fill="url(#bg)"/>${fur}
${Array.from({ length: 12 }, (_, i) => `<circle cx="${120 + i * 70}" cy="${120 + (i % 3) * 30}" r="${20 + (i % 4) * 10}" fill="${c4}" opacity=".07"/>`).join('')}
${F(grupo ? 'ACESSO DE GRUPO' : 'ACESSO VIP', 80, 130, { f: e.f, t: 96, c: c3, e: 4 })}${F(`${bot.toUpperCase()} · ${titulo}`, 84, 170, { f: 'poppinsSemi', t: 20, c: c4, e: 3, m: 760 })}
${F(nome.toUpperCase(), 80, 300, { f: e.f, t: 64, c: '#fff', m: 520 })}
${campos.slice(1, 4).map((cp, i) => campo(80 + i * 250, 400, cp, { cv: '#fff', tv: 24, m: 230 })).join('')}
${barras(80, 520, 740, 110, codigo, '#ffffff')}${F(codigo, 80, 670, { f: 'mono', t: 22, c: c4, e: 6 })}
<g transform="rotate(-90 1030 380)">${F('ADMIT ONE', 1030, 395, { f: e.f, t: 56, c: '#fff', a: 'middle', e: 8 })}</g>${F(`#${num}`, 1030, 700, { f: e.f, t: 40, c: c4, a: 'middle' })}`;
      foto = { x: 640, y: 190, w: 180, h: 180, f: 'circ' };
      break;
    }
    case 'cracha': {
      corpo = `<rect width="${W}" height="${H}" rx="30" fill="${c1}"/><rect x="0" y="0" width="420" height="${H}" rx="30" fill="${c2}"/><rect x="390" y="0" width="30" height="${H}" fill="${c2}"/>
<rect x="160" y="40" width="100" height="22" rx="11" fill="${c1}" opacity=".9"/>
${Array.from({ length: 8 }, (_, i) => `<rect x="0" y="${560 + i * 26}" width="420" height="10" fill="${c4}" opacity="${0.15 + i * 0.08}"/>`).join('')}
${F(grupo ? 'GRUPO' : 'MEMBRO', 210, 600, { f: e.f, t: 44, c: c1 === '#f8fafc' ? '#fff' : c1, a: 'middle', e: 8 })}
${F(bot.toUpperCase(), 480, 110, { f: 'poppinsSemi', t: 22, c: c4, e: 6 })}${F(titulo, 480, 150, { f: 'poppinsSemi', t: 16, c: c3, e: 4 })}
${F(nome, 480, 250, { f: e.f, t: 56, c: c3, m: 660 })}<rect x="480" y="275" width="120" height="8" rx="4" fill="${c4}"/>
${campos.slice(1).map((cp, i) => campo(480 + (i % 2) * 330, 350 + Math.floor(i / 2) * 120, cp, { cv: c3, cr: c4, m: 300 })).join('')}
${barras(480, 640, 620, 56, codigo, c3)}`;
      foto = { x: 85, y: 110, w: 250, h: 300, f: 'ret', r: 20 };
      break;
    }
    case 'suico': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/>${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}" stroke="${c3}" stroke-opacity=".05"/>`).join('')}
<rect x="0" y="0" width="${W}" height="14" fill="${c4}"/>
${F(grupo ? 'GRUPO.' : 'MEMBRO.', 60, 230, { f: e.f, t: 190, c: c2, e: -4, m: 700 })}
${F(`Nº ${num}`, W - 60, 110, { f: e.f, t: 72, c: c4, a: 'end' })}
<line x1="60" y1="300" x2="${W - 60}" y2="300" stroke="${c2}" stroke-width="3"/>
${campos.map((cp, i) => campo(60 + (i % 3) * 360, 360 + Math.floor(i / 3) * 140, cp, { cv: c2, cr: c4, tv: 30, m: 330 })).join('')}
${F(`${bot} — ${titulo}`, 60, H - 40, { f: 'poppinsSemi', t: 18, c: c3, e: 3 })}`;
      foto = { x: 860, y: 470, w: 280, h: 240, f: 'ret', r: 0 };
      break;
    }
    case 'vidro': {
      defs += `<filter id="bl"><feGaussianBlur stdDeviation="60"/></filter>`;
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/><g filter="url(#bl)"><circle cx="220" cy="180" r="240" fill="${c2}"/><circle cx="1150" cy="760" r="240" fill="${c4}"/><circle cx="700" cy="120" r="160" fill="#ffffff" opacity=".35"/></g>
<rect x="70" y="70" width="${W - 140}" height="${H - 140}" rx="46" fill="#ffffff" fill-opacity=".14" stroke="#ffffff" stroke-opacity=".45" stroke-width="2"/>
${F(titulo, 130, 150, { f: e.f, t: 34, c: '#fff', e: 5 })}${F(bot, W - 130, 150, { f: 'poppinsSemi', t: 22, c: c4, a: 'end' })}
${F(nome, 470, 290, { f: e.f, t: 56, c: '#fff', m: 600 })}
${campos.slice(1).map((cp, i) => campo(470 + (i % 2) * 300, 370 + Math.floor(i / 2) * 110, cp, { cv: '#fff', cr: c4, m: 280 })).join('')}`;
      foto = { x: 130, y: 210, w: 290, h: 290, f: 'circ' };
      break;
    }
    case 'dossie': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/><rect x="0" y="0" width="${W}" height="${H}" fill="url(#pp)" opacity=".0"/>
${Array.from({ length: 40 }, (_, i) => `<line x1="0" y1="${i * 19}" x2="${W}" y2="${i * 19}" stroke="#000" stroke-opacity=".04"/>`).join('')}
<rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${c3}" stroke-width="2" stroke-dasharray="10 6"/>
${F(`ARQUIVO ${bot.toUpperCase()}`, 80, 110, { f: e.f, t: 34, c: c3, e: 4 })}${F(`PROCESSO Nº ${num}-${codigo.slice(0, 4)}`, W - 80, 110, { f: e.f, t: 22, c: c3, a: 'end' })}
<line x1="80" y1="130" x2="${W - 80}" y2="130" stroke="${c3}" stroke-width="2"/>
${campos.map((cp, i) => `${F(`${cp[0]}:`, 420, 200 + i * 70, { f: e.f, t: 20, c: c3 })}${F(cp[1], 640, 200 + i * 70, { f: e.f, t: 26, c: c3, m: 480 })}<line x1="640" y1="${210 + i * 70}" x2="${W - 90}" y2="${210 + i * 70}" stroke="${c3}" stroke-opacity=".3"/>`).join('')}
<g transform="rotate(-14 900 620)"><rect x="700" y="570" width="420" height="110" rx="10" fill="none" stroke="${c4}" stroke-width="8"/>${F(grupo ? 'GRUPO APROVADO' : 'CONFIDENCIAL', 910, 645, { f: 'bebas', t: 64, c: c4, a: 'middle', e: 4 })}</g>
<rect x="88" y="160" width="290" height="360" fill="#fff"/><rect x="200" y="148" width="70" height="26" fill="#d4c28a" opacity=".85" transform="rotate(-6 235 160)"/>
${F('ANEXO A — FOTO', 233, 560, { f: e.f, t: 18, c: c3, a: 'middle' })}`;
      foto = { x: 103, y: 175, w: 260, h: 300, f: 'ret', r: 0 };
      break;
    }
    case 'diploma': {
      defs += `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="#000000"/></linearGradient>`;
      const orn = Array.from({ length: 30 }, (_, i) => `<path d="M${60 + i * 37} 60 l18 -14 l18 14 l-18 14 z" fill="none" stroke="${c2}" stroke-width="1.5"/><path d="M${60 + i * 37} ${H - 60} l18 -14 l18 14 l-18 14 z" fill="none" stroke="${c2}" stroke-width="1.5"/>`).join('');
      corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>${orn}<rect x="40" y="90" width="${W - 80}" height="${H - 180}" fill="none" stroke="${c2}" stroke-width="3"/>${roseta(W / 2, 380, 300, c2, 0.06)}
${F(bot.toUpperCase(), W / 2, 160, { f: 'poppinsSemi', t: 22, c: c2, a: 'middle', e: 10 })}${F(grupo ? 'DIPLOMA DE GRUPO' : TX.diploma, W / 2, 230, { f: e.f, t: 60, c: c3, a: 'middle', e: 4, m: 900 })}
${F('conferido a', W / 2, 290, { f: 'playfairItalic', t: 28, c: c2, a: 'middle' })}${F(nome, W / 2, 370, { f: 'vibes', t: 92, c: c3, a: 'middle', m: 820 })}
${F(grupo ? `${d.membros ?? 0} membros · registrado por ${limpar(d.quem, 20) || '—'}` : TX.regN, W / 2, 440, { f: 'playfairItalic', t: 26, c: c3, a: 'middle', m: 820 })}
${F(`${data} · ${codigo}`, W / 2, 490, { f: 'poppinsSemi', t: 18, c: c2, a: 'middle', e: 3 })}${selo(W / 2, 590, 66, c2, 'HONRA', e.f)}`;
      foto = { x: 110, y: 470, w: 150, h: 150, f: 'circ' };
      break;
    }
    case 'revista': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/><rect x="560" y="0" width="${W - 560}" height="${H}" fill="#ddd"/>
${F(bot.toUpperCase(), 40, 120, { f: e.f, t: 110, c: c2, m: 500, e: -2 })}${F(`EDIÇÃO Nº ${num} · ${data}`, 44, 160, { f: 'poppinsSemi', t: 16, c: c3, e: 3, m: 500 })}
<rect x="40" y="190" width="480" height="6" fill="${c3}"/>
${F(grupo ? 'O GRUPO DO MOMENTO' : TX.manchete, 40, 260, { f: 'bebas', t: 54, c: c2, m: 500 })}${F(nome, 40, 330, { f: e.f, t: 52, c: c3, m: 500 })}
${F(grupo ? `${d.membros ?? 0} membros e ${d.admins ?? 0} admins na capa` : TX.frase, 40, 380, { f: 'playfairItalic', t: 26, c: c3, m: 500 })}
${campos.slice(-3).map((cp, i) => campo(40, 450 + i * 80, cp, { cv: c3, cr: c2, m: 480, tv: 22 })).join('')}
`;
      sobre = `<rect x="980" y="620" width="180" height="104" fill="#fff"/>${barras(992, 630, 156, 62, codigo, '#111')}${F(codigo, 1070, 714, { f: 'mono', t: 14, c: '#111', a: 'middle' })}
<circle cx="1080" cy="120" r="78" fill="${c2}"/><circle cx="1080" cy="120" r="68" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>${F('EXCLUSIVO', 1080, 112, { f: 'bebas', t: 32, c: '#fff', a: 'middle' })}${F('#' + num, 1080, 148, { f: 'bebas', t: 32, c: '#fff', a: 'middle' })}
<rect x="560" y="0" width="${W - 560}" height="${H}" fill="url(#rv)"/>${F(grupo ? 'CAPA DA SEMANA' : 'PERFIL DA SEMANA', 600, H - 40, { f: 'bebas', t: 40, c: '#fff' })}`;
      defs += '<linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>';
      foto = { x: 560, y: 0, w: W - 560, h: H, f: 'ret', r: 0 };
      break;
    }
    case 'polaroid': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/>${Array.from({ length: 300 }, (_, i) => { const r = rnd('c' + i); return `<circle cx="${r() * W}" cy="${r() * H}" r="${1 + r() * 2}" fill="#7a5a3a" opacity=".35"/>`; }).join('')}
<g transform="rotate(-5 300 380)"><rect x="90" y="90" width="420" height="520" fill="${c2}"/><rect x="88" y="88" width="424" height="524" fill="none" stroke="#000" stroke-opacity=".15"/>${F(nome, 300, 580, { f: e.f, t: 34, c: c3, a: 'middle', m: 380 })}</g>
<circle cx="300" cy="95" r="14" fill="${c4}"/><circle cx="300" cy="95" r="6" fill="#fff" opacity=".6"/>
<g transform="rotate(3 850 380)"><rect x="600" y="120" width="500" height="520" fill="#fffbe6"/>${Array.from({ length: 12 }, (_, i) => `<line x1="600" y1="${200 + i * 36}" x2="1100" y2="${200 + i * 36}" stroke="#9cc3e6" stroke-width="1.5"/>`).join('')}<line x1="650" y1="120" x2="650" y2="640" stroke="#f28b82" stroke-width="2"/>
${F(titulo, 670, 180, { f: e.f, t: 30, c: c4, m: 410 })}${campos.map((cp, i) => F(`${cp[0].toLowerCase()}: ${cp[1]}`, 670, 234 + i * 72, { f: e.f, t: 26, c: c3, m: 410 })).join('')}</g>
<rect x="780" y="100" width="130" height="34" fill="#f5e6a8" opacity=".9" transform="rotate(8 845 117)"/>`;
      foto = { x: 112, y: 120, w: 376, h: 400, f: 'ret', r: 0 };
      break;
    }
    case 'terminal': {
      const linhas = [`$ ${bot.toLowerCase().replace(/\s+/g, '-')} --registrar ${grupo ? '--grupo' : TX.cmd}`, '> verificando dados...  [OK]', '> criptografando registro...  [OK]', ...campos.map(([r, v]) => `  ${r.toLowerCase().padEnd(16, '.')} ${v}`), `> status: ${TX.status || 'REGISTRO CONCLUÍDO ✓'}`, '$ _'];
      corpo = `<rect width="${W}" height="${H}" fill="#111827"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="18" fill="${c1}" stroke="#1f2937" stroke-width="2"/>
<rect x="40" y="40" width="${W - 80}" height="50" rx="18" fill="#1f2937"/><rect x="40" y="70" width="${W - 80}" height="20" fill="#1f2937"/>
<circle cx="80" cy="65" r="9" fill="#ef4444"/><circle cx="110" cy="65" r="9" fill="#f59e0b"/><circle cx="140" cy="65" r="9" fill="#22c55e"/>${F(`${bot.toLowerCase()}@registro:~`, W / 2, 73, { f: 'mono', t: 20, c: '#9ca3af', a: 'middle' })}
${Array.from({ length: 30 }, (_, i) => `<line x1="40" y1="${100 + i * 21}" x2="${W - 40}" y2="${100 + i * 21}" stroke="${c2}" stroke-opacity=".04"/>`).join('')}
${linhas.map((l, i) => F(l, 80, 140 + i * 50, { f: e.f, t: 26, c: i === 0 || i === linhas.length - 1 ? c2 : i >= 3 && i < 3 + campos.length ? c3 : c4, m: 760 })).join('')}`;
      foto = { x: 880, y: 150, w: 250, h: 250, f: 'ret', r: 6 };
      break;
    }
    case 'carta': {
      defs += `<linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="#92400e"/></linearGradient><radialGradient id="cf"><stop offset="0" stop-color="${c4}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`;
      const est = (x) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 9 : 22, a = (-90 + i * 36) * Math.PI / 180; return `${x + r * Math.cos(a)},${70 + r * Math.sin(a)}`; }).join(' ')}" fill="${c2}"/>`;
      const barra = (y, rot, v) => `${F(rot, 470, y, { f: 'poppinsSemi', t: 16, c: c2, e: 2 })}<rect x="640" y="${y - 16}" width="420" height="18" rx="9" fill="#ffffff" opacity=".12"/><rect x="640" y="${y - 16}" width="${42 * v}" height="18" rx="9" fill="url(#bd)"/>${F(String(v * 10), 1080, y, { f: 'montserratBlack', t: 18, c: c3 })}`;
      const r = rnd(codigo);
      corpo = `<rect width="${W}" height="${H}" rx="40" fill="url(#bd)"/><rect x="22" y="22" width="${W - 44}" height="${H - 44}" rx="28" fill="url(#cf)"/>
${[0, 1, 2, 3, 4].map(i => est(470 + i * 54)).join('')}${F('LENDÁRIO', 1130, 80, { f: e.f, t: 28, c: c2, a: 'end', e: 4 })}
${F(nome, 470, 170, { f: e.f, t: 50, c: c3, m: 660 })}${F(grupo ? 'CARTA DE GRUPO' : TX.carta, 470, 210, { f: 'poppinsSemi', t: 18, c: c2, e: 4 })}
${barra(300, grupo ? 'MEMBROS' : 'PODER', grupo ? Math.min(10, Math.max(1, Math.round((d.membros || 1) / 25))) : 6 + Math.floor(r() * 5))}${barra(360, grupo ? 'ATIVIDADE' : 'MAGIA', 5 + Math.floor(r() * 6))}${barra(420, 'SORTE', 4 + Math.floor(r() * 7))}${barra(480, grupo ? 'UNIÃO' : 'CARISMA', 5 + Math.floor(r() * 6))}
<rect x="470" y="540" width="660" height="140" rx="16" fill="#000" opacity=".25"/>${F(`Nº ${num} · ${data}`, 500, 590, { f: 'poppinsBold', t: 24, c: c3 })}${F(`Emitida por ${bot} · ${codigo}`, 500, 640, { f: 'poppinsSemi', t: 18, c: c2, m: 600 })}
<rect x="60" y="60" width="370" height="640" rx="26" fill="url(#bd)"/>`;
      foto = { x: 72, y: 72, w: 346, h: 616, f: 'ret', r: 20 };
      break;
    }
    case 'manga': {
      const raios = Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180; return `<line x1="${300 + 140 * Math.cos(a)}" y1="${380 + 140 * Math.sin(a)}" x2="${300 + 520 * Math.cos(a)}" y2="${380 + 520 * Math.sin(a)}" stroke="#000" stroke-width="${1 + (i % 3)}" opacity=".5"/>`; }).join('');
      corpo = `<rect width="${W}" height="${H}" fill="#111"/><rect x="20" y="20" width="560" height="${H - 40}" fill="#fff"/>${raios}<rect x="20" y="20" width="560" height="${H - 40}" fill="none" stroke="#000" stroke-width="8"/>
<rect x="600" y="20" width="580" height="330" fill="#fff" stroke="#000" stroke-width="8"/><rect x="600" y="370" width="580" height="370" fill="#fff" stroke="#000" stroke-width="8"/>
${Array.from({ length: 200 }, (_, i) => `<circle cx="${610 + (i % 20) * 29}" cy="${380 + Math.floor(i / 20) * 36}" r="3" fill="#000" opacity=".12"/>`).join('')}
<path d="M640 60 H1140 A 20 20 0 0 1 1160 80 V230 A 20 20 0 0 1 1140 250 H760 L700 320 L715 250 H640 A 20 20 0 0 1 620 230 V80 A 20 20 0 0 1 640 60 Z" fill="#fff" stroke="#000" stroke-width="5"/>
${F(grupo ? 'NOVO GRUPO' : TX.novo, 890, 140, { f: e.f, t: 66, c: c4, a: 'middle' })}${F(TX.feito, 890, 200, { f: e.f, t: 34, c: '#000', a: 'middle', m: 480 })}
${F(nome.toUpperCase(), 890, 450, { f: e.f, t: 60, c: '#000', a: 'middle', m: 540 })}
${campos.slice(1, 4).map((cp, i) => F(`${cp[0]}: ${cp[1]}`, 640, 530 + i * 56, { f: e.f, t: 32, c: '#000', m: 520 })).join('')}
${F('CAP. ' + num, 1150, 715, { f: e.f, t: 26, c: c4, a: 'end' })}`;
      foto = { x: 170, y: 230, w: 260, h: 300, f: 'ret', r: 0 };
      break;
    }
    case 'luxo': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/>${Array.from({ length: 16 }, (_, i) => { const r = rnd('m' + i); return `<path d="M${r() * W} 0 C ${r() * W} ${H / 3}, ${r() * W} ${H / 2}, ${r() * W} ${H}" stroke="#9e9488" stroke-width="${0.6 + r() * 1.6}" fill="none" opacity=".25"/>`; }).join('')}
<rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="${c4}" stroke-width="3"/><rect x="50" y="50" width="${W - 100}" height="${H - 100}" fill="none" stroke="${c4}" stroke-width="1"/>
<circle cx="${W / 2}" cy="230" r="128" fill="none" stroke="${c4}" stroke-width="4"/>
${F(bot.toUpperCase(), W / 2, 420, { f: 'poppinsSemi', t: 20, c: c4, a: 'middle', e: 12 })}${F(nome, W / 2, 490, { f: e.f, t: 54, c: c3, a: 'middle', m: 900 })}
<line x1="${W / 2 - 200}" y1="515" x2="${W / 2 + 200}" y2="515" stroke="${c4}" stroke-width="2"/>
${F(grupo ? `${d.membros ?? 0} MEMBROS · ${d.admins ?? 0} ADMINISTRADORES` : (d.contexto === 'saida' ? `AGORA SOMOS ${num}` : `MEMBRO Nº ${num}`), W / 2, 570, { f: 'poppinsSemi', t: 20, c: c3, a: 'middle', e: 5 })}
${F(`${data} · ${codigo}`, W / 2, 640, { f: 'poppinsSemi', t: 16, c: c4, a: 'middle', e: 4 })}`;
      foto = { x: W / 2 - 118, y: 112, w: 236, h: 236, f: 'circ' };
      break;
    }
    case 'synth': {
      defs += `<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="#4c0057"/></linearGradient><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd319"/><stop offset="1" stop-color="${c2}"/></linearGradient><filter id="gl"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
      const grade = Array.from({ length: 14 }, (_, i) => `<line x1="${W / 2}" y1="470" x2="${-600 + i * 185}" y2="${H}" stroke="${c4}" stroke-width="2" opacity=".6"/>`).join('') + Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${480 + i * i * 7}" x2="${W}" y2="${480 + i * i * 7}" stroke="${c4}" stroke-width="2" opacity=".6"/>`).join('');
      corpo = `<rect width="${W}" height="${H}" fill="url(#sk)"/><circle cx="${W / 2}" cy="420" r="230" fill="url(#sun)"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${W / 2 - 240}" y="${360 + i * 22}" width="480" height="${4 + i * 2}" fill="#4c0057"/>`).join('')}<rect x="0" y="470" width="${W}" height="${H - 470}" fill="#0d0019"/>${grade}
${F(grupo ? 'GRUPO REGISTRADO' : TX.selo, W / 2, 110, { f: e.f, t: 56, c: '#fff', a: 'middle', cont: c2, g: 3, m: 1000 })}
${F(nome, W / 2, 560, { f: e.f, t: 50, c: c4, a: 'middle', m: 900 })}${F(campos.slice(1, 4).map(c => c[1]).join('  ·  '), W / 2, 630, { f: 'poppinsBold', t: 24, c: '#fff', a: 'middle', m: 1000 })}${F(`${bot} · ${codigo}`, W / 2, 690, { f: 'mono', t: 20, c: c2, a: 'middle' })}`;
      foto = { x: W / 2 - 110, y: 160, w: 220, h: 220, f: 'circ' };
      break;
    }
    case 'embarque': {
      corpo = `<rect width="${W}" height="${H}" fill="#e2e8f0"/><rect x="30" y="60" width="${W - 60}" height="${H - 120}" rx="30" fill="${c1}"/><rect x="30" y="60" width="${W - 60}" height="110" rx="30" fill="${c2}"/><rect x="30" y="130" width="${W - 60}" height="40" fill="${c2}"/>
${F(`${bot.toUpperCase()} AIR`, 70, 132, { f: e.f, t: 40, c: '#fff', e: 2, m: 400 })}${F(grupo ? 'CARTÃO DE EMBARQUE · GRUPO' : TX.embarque, 860, 128, { f: 'poppinsSemi', t: 18, c: '#fff', a: 'end', e: 2, m: 360 })}
<line x1="880" y1="60" x2="880" y2="${H - 60}" stroke="#cbd5e1" stroke-width="3" stroke-dasharray="12 10"/>
${F('PASSAGEIRO', 330, 230, { f: 'poppinsSemi', t: 15, c: c4, e: 2 })}${F(nome.toUpperCase(), 330, 272, { f: 'montserratBold', t: 34, c: c3, m: 520 })}
${F('DE', 330, 340, { f: 'poppinsSemi', t: 15, c: c4, e: 2 })}${F('NOVATOS', 330, 392, { f: e.f, t: 40, c: c3 })}${F('→', 548, 388, { f: 'poppinsBold', t: 36, c: c2 })}${F('PARA', 610, 340, { f: 'poppinsSemi', t: 15, c: c4, e: 2 })}${F(grupo ? 'GRUPOS' : 'MEMBROS', 610, 392, { f: e.f, t: 40, c: c3, m: 250 })}
${campos.slice(1, 4).map((cp, i) => campo(330 + i * 180, 460, [cp[0].split(' ')[0], cp[1]], { cv: c3, tv: 22, m: 170 })).join('')}
${F('ASSENTO', 920, 230, { f: 'poppinsSemi', t: 15, c: c4, e: 2 })}${F(num.slice(-2) + 'A', 920, 290, { f: e.f, t: 60, c: c2 })}${F('PORTÃO', 920, 360, { f: 'poppinsSemi', t: 15, c: c4, e: 2 })}${F('VIP', 920, 410, { f: e.f, t: 48, c: c3 })}
<g transform="rotate(90 1040 560)">${barras(940, 520, 200, 70, codigo, '#0f172a')}</g>${F(codigo, 330, 640, { f: 'mono', t: 22, c: c4, e: 4 })}`;
      foto = { x: 70, y: 210, w: 220, h: 260, f: 'ret', r: 16 };
      break;
    }
    case 'jornal': {
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/>${F(`O DIÁRIO DO ${bot.toUpperCase()}`, W / 2, 90, { f: e.f, t: 64, c: c2, a: 'middle', m: 1100 })}
<line x1="40" y1="110" x2="${W - 40}" y2="110" stroke="${c2}" stroke-width="3"/><line x1="40" y1="148" x2="${W - 40}" y2="148" stroke="${c2}" stroke-width="1"/>${F(`EDIÇÃO Nº ${num}  ·  ${data}  ·  PREÇO: GRÁTIS`, W / 2, 138, { f: 'poppinsSemi', t: 16, c: c2, a: 'middle', e: 3 })}
${F(grupo ? `${nome.toUpperCase()} É REGISTRADO!` : `${nome.toUpperCase()} ENTRA PARA O CLUBE!`, W / 2, 222, { f: e.f, t: 56, c: c4, a: 'middle', m: 1100 })}
${F(grupo ? `Com ${d.membros ?? 0} membros, o grupo agora usa o bot oficialmente` : TX.jornal, W / 2, 268, { f: 'playfairItalic', t: 26, c: c3, a: 'middle', m: 1100 })}
${Array.from({ length: 9 }, (_, i) => `<rect x="520" y="${316 + i * 34}" width="${i % 3 === 2 ? 420 : 620}" height="10" fill="${c3}" opacity=".18"/>`).join('')}
${campos.slice(1).map((cp, i) => F(`${cp[0]}: ${cp[1]}`, 520, 650 + (i % 2) * 34 + (i > 1 ? 0 : 0), { f: 'poppinsBold', t: 20, c: c3, m: 640 })).slice(0, 2).join('')}
${F(`Código ${codigo}`, W - 40, 720, { f: 'mono', t: 18, c: c3, a: 'end' })}`;
      foto = { x: 40, y: 300, w: 440, h: 400, f: 'ret', r: 0 };
      break;
    }
    case 'medalha': {
      defs += `<radialGradient id="md"><stop offset="0" stop-color="#fff3b0"/><stop offset=".7" stop-color="${c2}"/><stop offset="1" stop-color="#7c5a10"/></radialGradient>`;
      corpo = `<rect width="${W}" height="${H}" fill="${c1}"/>${roseta(300, 380, 330, c2, 0.08)}
<polygon points="210,40 300,240 390,40" fill="${c4}"/><polygon points="250,40 300,150 350,40" fill="#fff" opacity=".25"/>
<circle cx="300" cy="420" r="215" fill="url(#md)"/><circle cx="300" cy="420" r="180" fill="none" stroke="#7c5a10" stroke-width="4"/>
${Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180; return `<circle cx="${300 + 198 * Math.cos(a)}" cy="${420 + 198 * Math.sin(a)}" r="4" fill="#7c5a10"/>`; }).join('')}
${F('MEDALHA DE HONRA', 620, 150, { f: e.f, t: 50, c: c2, m: 540 })}${F(titulo, 622, 190, { f: 'poppinsSemi', t: 18, c: c3, e: 4 })}
${F(nome, 620, 280, { f: e.f, t: 48, c: c3, m: 540 })}<rect x="620" y="300" width="160" height="6" fill="${c4}"/>
${campos.slice(1).map((cp, i) => campo(620 + (i % 2) * 280, 370 + Math.floor(i / 2) * 110, cp, { cv: c3, cr: c2, m: 260 })).join('')}`;
      foto = { x: 160, y: 280, w: 280, h: 280, f: 'circ' };
      break;
    }
  }
  // 1) cartão: fundo + foto + camada por cima
  const camadas = [];
  if (foto) camadas.push({ input: await fotoRec(d.foto, foto.w, foto.h, nome, c2, foto.f, foto.r ?? 18), left: foto.x, top: foto.y });
  // brilho e textura (granulado fino) para parecer impresso
  if (foto) sobre = (foto.f === 'circ' ? `<ellipse cx="${foto.x + foto.w / 2}" cy="${foto.y + foto.h / 2}" rx="${foto.w / 2 + 3}" ry="${foto.h / 2 + 3}" fill="none" stroke="${c4}" stroke-width="6"/><ellipse cx="${foto.x + foto.w / 2}" cy="${foto.y + foto.h / 2}" rx="${foto.w / 2 + 12}" ry="${foto.h / 2 + 12}" fill="none" stroke="${c4}" stroke-width="1.5" opacity=".6"/>` : (foto.r ?? 18) > 0 && !['revista'].includes(e.lay) ? `<rect x="${foto.x - 2}" y="${foto.y - 2}" width="${foto.w + 4}" height="${foto.h + 4}" rx="${(foto.r ?? 18) + 2}" fill="none" stroke="${c4}" stroke-width="3" opacity=".85"/>` : '') + sobre;
  const papel = ['cert', 'diploma', 'jornal', 'dossie', 'polaroid', 'manga'].includes(e.lay);
  const acab = `<defs><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 0"/></filter><linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity="${papel ? 0.05 : 0.13}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${sobre}<rect width="${W}" height="${H}" filter="url(#gr)" opacity="${papel ? 0.22 : 0.12}"/><rect width="${W}" height="${H}" fill="url(#sh)"/>`;
  camadas.push({ input: Buffer.from(svg(W, H, acab.replace(/^<defs>/, '').replace(/<\/defs>/, ''), (acab.match(/<defs>([\s\S]*?)<\/defs>/) || [])[1] + defs)) });
  const raio = papel ? 8 : 36;
  let cartao = await sharp(await sharp(Buffer.from(svg(W, H, corpo, defs))).png().toBuffer()).composite(camadas).png().toBuffer();
  cartao = await sharp(cartao).composite([{ input: Buffer.from(svg(W, H, `<rect width="${W}" height="${H}" rx="${raio}" fill="#fff"/>`)), blend: 'dest-in' }]).png().toBuffer();
  if (d.cru) return sharp(cartao).jpeg({ quality: 92 }).toBuffer();
  // 2) apresentação: o cartão "em cima" da própria foto desfocada, com sombra
  const FW = 1400, FH = 960, cx = (FW - W) / 2, cy = (FH - H) / 2 - 10;
  let fundo;
  try { if (!d.foto) throw 0; fundo = await sharp(d.foto).resize(FW, FH, { fit: 'cover' }).blur(38).modulate({ brightness: 0.55, saturation: 1.25 }).png().toBuffer(); }
  catch { fundo = await sharp(Buffer.from(svg(FW, FH, `<rect width="${FW}" height="${FH}" fill="url(#f)"/>`, `<linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="#05060a"/></linearGradient>`))).png().toBuffer(); }
  const vinheta = Buffer.from(svg(FW, FH, `<rect width="${FW}" height="${FH}" fill="url(#v)"/>`, '<radialGradient id="v"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>'));
  const sombra = await sharp(Buffer.from(svg(FW, FH, `<rect x="${cx + 10}" y="${cy + 28}" width="${W - 20}" height="${H}" rx="${raio}" fill="#000" opacity=".65"/>`))).blur(26).png().toBuffer();
  const rodape = Buffer.from(svg(FW, FH, X(`${bot.toUpperCase()}  ·  ${titulo}  ·  ${codigo}`, FW / 2, FH - 28, { fonte: 'poppinsSemi', tam: 18, cor: '#ffffff', ancora: 'middle', espaco: 4 }).replace('<path', '<path opacity=".75"')));
  return sharp(fundo).composite([{ input: vinheta }, { input: sombra }, { input: cartao, left: cx, top: cy }, { input: rodape }]).jpeg({ quality: 92 }).toBuffer();
}

/** Folha de prévia com vários modelos */
export async function folhaRegistroPro(nums, d, titulo, desloc = 0) {
  const cw = 560, ch = Math.round(cw * 960 / 1400), gap = 26, cols = 2, rows = Math.ceil(nums.length / cols), topo = 80;
  const FW = cols * cw + (cols + 1) * gap, FH = topo + rows * (ch + 44 + gap) + gap;
  const comps = []; let t = `<rect width="${FW}" height="${FH}" fill="#0f1115"/>${X(titulo, FW / 2, 52, { fonte: 'poppinsBold', tam: 30, cor: '#fff', ancora: 'middle', max: FW - 40 })}`;
  for (const [i, n] of nums.entries()) {
    const x = gap + (i % cols) * (cw + gap), y = topo + Math.floor(i / cols) * (ch + 44 + gap);
    comps.push({ input: await sharp(await gerarRegistroPro(n, d)).resize(cw, ch).toBuffer(), left: x, top: y });
    t += X(`${n + desloc} — ${ESTILOS[n - 1].nome}`, x + cw / 2, y + ch + 30, { fonte: 'poppinsSemi', tam: 20, cor: '#e5e7eb', ancora: 'middle', max: cw });
  }
  return sharp(Buffer.from(svg(FW, FH, t))).composite(comps).jpeg({ quality: 86 }).toBuffer();
}
export const MODELOS_PRO = Object.fromEntries(ESTILOS.map((e, i) => [i + 1, { nome: e.nome }]));
export { medir };
