/**
 * ★彡 ASTA MD 彡★ — MODELOS 21–30 (super detalhados)
 *
 * Inspirados nas tendências de design de 2026 (gradientes elétricos, cartas colecionáveis
 * com foil, vidro fosco, bordado/tátil, colagem estilo zine, cromado...). Todos originais.
 * Os textos usam fontes de verdade (dados/midias/fontes) convertidas em curvas, então ficam
 * iguais em qualquer PC/celular.
 */
import sharp from 'sharp';
import { texto as X, medir, injetouTelefone } from './textoCurvas.js';

const semente = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const estrela = (cx, cy, r1, r2, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (rot + i * 180 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const brilho = (x, y, s, cor = '#fff', op = 1) => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${cor}" opacity="${op}"/>`;
const svgDoc = (W, H, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${corpo}</svg>`;
const camada = (svg) => ({ input: Buffer.from(svg) });

export function textosTema2(registro) {
  return registro ? {
    cyberTopo: 'REGISTRADO(A)', hackTopo: 'REGISTRADO(A),', cyber: 'NOVO USUÁRIO REGISTRADO', cyberSt: 'REGISTRO', carta: 'CARTA DE REGISTRO DESBLOQUEADA', vidro: 'Registro concluído', vidroSub: 'agora faz parte do',
    patch: 'REGISTRADO', zine: ['R', 'E', 'G', 'I', 'S', 'T', 'R', 'O', '!'], zineSub: 'acabou de se registrar no',
    revista: 'EXCLUSIVO', revistaSub: 'se registrou no', deco: 'REGISTRO OFICIAL', decoSub: 'membro registrado do',
    aurora: 'UMA NOVA LUZ FOI REGISTRADA', auroraSub: 'agora ilumina o', hack: 'registrar', hackOk: 'registro concluído', ano: 'REGISTRO DE ANO NOVO', anoSub: 'começou o ano no'
  } : {
    cyberTopo: 'BEM-VINDO(A)', hackTopo: 'BEM-VINDO(A),', cyber: 'NOVO USUÁRIO CONECTADO', cyberSt: 'MEMBRO', carta: 'NOVA CARTA DESBLOQUEADA', vidro: 'Bem-vindo(a)', vidroSub: 'acabou de entrar em',
    patch: 'BEM-VINDO(A)', zine: ['B', 'E', 'M', '-', 'V', 'I', 'N', 'D', 'O', '!'], zineSub: 'chegou chegando em',
    revista: 'EXCLUSIVO', revistaSub: 'é o novo destaque de', deco: 'BEM-VINDO(A)', decoSub: 'agora faz parte de',
    aurora: 'UMA NOVA LUZ NO CÉU', auroraSub: 'agora ilumina', hack: 'adduser', hackOk: 'acesso concedido', ano: 'BEM-VINDO(A) AO NOVO ANO', anoSub: 'começa o ano em'
  };
}

export const MODELOS_BV2 = {
  21: { nome: 'Cidade Neon', tipo: 'tema+', desc: 'cyberpunk: prédios, chuva, letreiros e painel holográfico' },
  22: { nome: 'Carta Holográfica', tipo: 'tema+', desc: 'carta colecionável com borda foil arco-íris e atributos' },
  23: { nome: 'Vidro Fosco', tipo: 'tema+', desc: 'vidro fosco de verdade sobre a foto com cores elétricas' },
  24: { nome: 'Patch Bordado', tipo: 'tema+', desc: 'patches bordados com pontos de costura no jeans' },
  25: { nome: 'Zine Colagem', tipo: 'tema+', desc: 'papel rasgado, fita adesiva, recortes e letras de revista' },
  26: { nome: 'Capa de Revista', tipo: 'tema+', desc: 'a foto vira capa de revista com manchetes' },
  27: { nome: 'Mármore & Ouro', tipo: 'tema+', desc: 'art déco: mármore negro com veios e moldura dourada' },
  28: { nome: 'Aurora Boreal', tipo: 'tema+', desc: 'cortinas de aurora, montanhas nevadas e lago espelhado' },
  29: { nome: 'Terminal Hacker', tipo: 'tema+', desc: 'chuva de código e terminal liberando o acesso' },
  30: { nome: 'Ano Novo', tipo: 'tema+', desc: 'fogos dourados, confete e o ano novo em destaque' }
};

export const TEMAS2 = {
  /* ===================== 21 — CIDADE NEON (cyberpunk) ===================== */
  21: async (c, h) => {
    const W = 1000, H = 540, A = 230, ax = 70, ay = 150, r = semente(21);
    let predios = '';
    const camadaPredios = (base, alt, cor, janelas, larg, sem) => {
      const rr = semente(sem); let x = -20, s = '';
      while (x < W + 20) {
        const w = larg[0] + rr() * larg[1], hh = alt[0] + rr() * alt[1];
        s += `<rect x="${x.toFixed(0)}" y="${(base - hh).toFixed(0)}" width="${w.toFixed(0)}" height="${hh.toFixed(0)}" fill="${cor}"/>`;
        if (rr() > 0.6) s += `<rect x="${(x + w / 2 - 1).toFixed(0)}" y="${(base - hh - 18).toFixed(0)}" width="2" height="18" fill="${cor}"/><circle cx="${(x + w / 2).toFixed(0)}" cy="${(base - hh - 19).toFixed(0)}" r="2.5" fill="#ff2a6d"/>`;
        if (janelas) for (let yy = base - hh + 10; yy < base - 8; yy += 12) for (let xx = x + 6; xx < x + w - 8; xx += 9) if (rr() < janelas) s += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="4" height="6" fill="${['#ffe66d', '#05d9e8', '#ff2a6d', '#f7f7f7'][Math.floor(rr() * 4)]}" opacity="${(0.35 + rr() * 0.6).toFixed(2)}"/>`;
        x += w + 2 + rr() * 6;
      }
      return s;
    };
    predios += camadaPredios(430, [90, 170], '#2a0f4f', 0.12, [40, 50], 1);
    predios += camadaPredios(450, [60, 140], '#1a0833', 0.22, [50, 60], 2);
    predios += camadaPredios(470, [30, 90], '#0b0317', 0.3, [60, 70], 3);
    let chuva = '';
    for (let i = 0; i < 140; i++) { const x = r() * (W + 100) - 50, y = r() * H, l = 14 + r() * 26; chuva += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - l * 0.25).toFixed(0)}" y2="${(y + l).toFixed(0)}" stroke="#a5f3fc" stroke-width="1" opacity="${(0.08 + r() * 0.2).toFixed(2)}"/>`; }
    const letreiro = (x, y, t, cor, vert = false) => vert
      ? `<rect x="${x}" y="${y}" width="34" height="${t.length * 26 + 14}" rx="4" fill="#0b0317" stroke="${cor}" stroke-width="2.5" filter="url(#neon)"/>${[...t].map((ch, i) => X(ch, x + 17, y + 30 + i * 26, { fonte: 'orbitronBlack', tam: 20, cor, ancora: 'middle', extra: 'filter="url(#neon)"' })).join('')}`
      : `<rect x="${x}" y="${y}" width="${medir('orbitronBlack', t, 18, 2) + 22}" height="32" rx="4" fill="#0b0317" stroke="${cor}" stroke-width="2.5" filter="url(#neon)"/>${X(t, x + 11, y + 23, { fonte: 'orbitronBlack', tam: 18, cor, espaco: 2, extra: 'filter="url(#neon)"' })}`;
    const px = 360, py = 70, pw = 600, ph = 370;
    const nomeTam = 54;
    const nomeSvg = (dx, cor, op) => X(c.nomeL.toUpperCase(), px + 34 + dx, py + 170, { fonte: 'orbitronBlack', tam: nomeTam, max: pw - 70, cor, extra: `opacity="${op}"` });
    const corpo = `
<rect width="${W}" height="${H}" fill="url(#ceu)"/>
<circle cx="820" cy="150" r="120" fill="url(#lua)" opacity=".55"/>
${predios}
<rect y="470" width="${W}" height="${H - 470}" fill="url(#chao)"/>
${Array.from({ length: 10 }, (_, i) => `<rect x="${60 + i * 95}" y="${478 + (i % 3) * 14}" width="${30 + (i % 4) * 14}" height="3" fill="${['#ff2a6d', '#05d9e8', '#ffe66d'][i % 3]}" opacity=".35" filter="url(#bl)"/>`).join('')}
${letreiro(4, 215, 'NEON', '#ff2a6d', true)}${letreiro(232, 70, '24H', '#05d9e8')}${letreiro(870, 440, 'HOTEL', '#ffe66d')}
${chuva}
<g>
  <polygon points="${px},${py} ${px + pw - 30},${py} ${px + pw},${py + 30} ${px + pw},${py + ph} ${px + 30},${py + ph} ${px},${py + ph - 30}" fill="#0b0317" opacity=".78"/>
  <polygon points="${px},${py} ${px + pw - 30},${py} ${px + pw},${py + 30} ${px + pw},${py + ph} ${px + 30},${py + ph} ${px},${py + ph - 30}" fill="none" stroke="#05d9e8" stroke-width="2" filter="url(#neon)"/>
  ${Array.from({ length: Math.floor(ph / 4) }, (_, i) => `<rect x="${px}" y="${py + i * 4}" width="${pw}" height="1" fill="#05d9e8" opacity=".04"/>`).join('')}
  <rect x="${px + 24}" y="${py + 26}" width="10" height="10" fill="#ff2a6d"/>
  ${X(c.T2.cyber, px + 44, py + 37, { fonte: 'orbitron', tam: 15, cor: '#ff2a6d', espaco: 3, max: pw - 90, extra: 'filter="url(#neon)"' })}
  ${X(c.T2.cyberTopo || (c.registro ? 'REGISTRADO(A)' : 'BEM-VINDO(A)'), px + 34, py + 92, { fonte: 'orbitronBlack', tam: 40, cor: '#f7f7f7', espaco: 2, max: pw - 70, extra: 'filter="url(#neonRosa)"' })}
  ${nomeSvg(-3, '#ff2a6d', 0.7)}${nomeSvg(3, '#05d9e8', 0.7)}${nomeSvg(0, '#ffffff', 1)}
  <rect x="${px + 34}" y="${py + 192}" width="${pw - 70}" height="2" fill="url(#linha)"/>
  ${X(`${c.T2.cyberSub || (c.registro ? 'conectado ao' : 'entrou em')} ${c.grupoL}`, px + 34, py + 232, { fonte: 'poppinsSemi', tam: 22, cor: '#c4b5fd', max: pw - 70 })}
  <rect x="${px + 34}" y="${py + 262}" width="230" height="50" rx="4" fill="#ff2a6d" opacity=".14" stroke="#ff2a6d" stroke-width="1.5"/>
  ${X(`${c.T2.cyberSt} #${c.num}`, px + 50, py + 296, { fonte: 'orbitron', tam: 19, cor: '#ff9ec2', max: 200 })}
  <rect x="${px + 280}" y="${py + 262}" width="200" height="50" rx="4" fill="#05d9e8" opacity=".12" stroke="#05d9e8" stroke-width="1.5"/>
  <circle cx="${px + 302}" cy="${py + 287}" r="7" fill="#39ff14" filter="url(#neon)"/>
  ${X('ONLINE', px + 318, py + 296, { fonte: 'orbitron', tam: 19, cor: '#a5f3fc' })}
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${px + pw - 130 + i * 4.5}" y="${py + 268}" width="${(i * 7) % 3 + 1}" height="38" fill="#05d9e8" opacity=".75"/>`).join('')}
  ${X(c.hoje, px + pw - 34, py + ph - 22, { fonte: 'orbitron', tam: 14, cor: '#7dd3fc', ancora: 'end', espaco: 2 })}
</g>
<polygon points="${ax + A / 2},${ay - 30} ${ax + A + 26},${ay + A / 2 - 50} ${ax + A + 26},${ay + A / 2 + 50} ${ax + A / 2},${ay + A + 30} ${ax - 26},${ay + A / 2 + 50} ${ax - 26},${ay + A / 2 - 50}" fill="#0b0317" stroke="#05d9e8" stroke-width="3" filter="url(#neon)"/>
${[[ax - 14, ay - 14, 1, 1], [ax + A + 14, ay - 14, -1, 1], [ax - 14, ay + A + 14, 1, -1], [ax + A + 14, ay + A + 14, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 28}V${y}H${x + sx * 28}" stroke="#ff2a6d" stroke-width="4" fill="none" filter="url(#neon)"/>`).join('')}
${X('ID VERIFICADO', ax + A / 2, ay + A + 62, { fonte: 'orbitron', tam: 13, cor: '#39ff14', ancora: 'middle', espaco: 3, extra: 'filter="url(#neon)"' })}`;
    const defs = `
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05010f"/><stop offset=".55" stop-color="#1a0533"/><stop offset=".85" stop-color="#5b0f6b"/><stop offset="1" stop-color="#ff2a6d"/></linearGradient>
<radialGradient id="lua"><stop offset="0" stop-color="#ff9ec2"/><stop offset=".6" stop-color="#ff2a6d" stop-opacity=".5"/><stop offset="1" stop-color="#ff2a6d" stop-opacity="0"/></radialGradient>
<linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14052a"/><stop offset="1" stop-color="#05010f"/></linearGradient>
<linearGradient id="linha" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff2a6d"/><stop offset=".5" stop-color="#05d9e8"/><stop offset="1" stop-color="#05d9e8" stop-opacity="0"/></linearGradient>
<filter id="neon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="neonRosa" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4" result="b"/><feFlood flood-color="#ff2a6d"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bl"><feGaussianBlur stdDeviation="3"/></filter>`;
    let av = await h.recortar(await h.fotoBase(c.foto, A, c.nome, '#5b0f6b'), A);
    const scan = Buffer.from(svgDoc(A, A, Array.from({ length: A / 3 }, (_, i) => `<rect y="${i * 3}" width="${A}" height="1" fill="#000" opacity=".18"/>`).join('') + `<circle cx="${A / 2}" cy="${A / 2}" r="${A / 2}" fill="url(#t)" />`, `<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#05d9e8" stop-opacity=".18"/><stop offset="1" stop-color="#ff2a6d" stop-opacity=".22"/></linearGradient>`));
    av = await sharp(av).composite([{ input: scan, blend: 'atop' }]).png().toBuffer();
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: ax, top: ay }]).png().toBuffer());
  },

  /* ===================== 22 — CARTA HOLOGRÁFICA ===================== */
  22: async (c, h) => {
    const W = 1000, H = 580, CW = 340, CH = 480, cx0 = 60, cy0 = 50, r = semente(22);
    const F = 16; // borda foil
    const art = { x: F + 14, y: 78, w: CW - 2 * F - 28, h: 220 };
    let faiscas = '';
    for (let i = 0; i < 26; i++) faiscas += brilho(F + r() * (CW - 2 * F), F + r() * (CH - 2 * F), 3 + r() * 6, '#fff', 0.5 + r() * 0.5);
    const raro = (x, y, n, tam, cor) => Array.from({ length: n }, (_, i) => `<polygon points="${estrela(x + i * tam * 2.2, y, tam, tam * 0.45)}" fill="${cor}" stroke="#7c2d12" stroke-width="1"/>`).join('');
    const carta = svgDoc(CW, CH, `
<rect width="${CW}" height="${CH}" rx="22" fill="url(#holo)"/>
<rect width="${CW}" height="${CH}" rx="22" fill="url(#brilhoDiag)"/>
<rect width="${CW}" height="${CH}" rx="22" fill="url(#holo2)" opacity=".45"/>
<rect x="${F}" y="${F}" width="${CW - 2 * F}" height="${CH - 2 * F}" rx="12" fill="url(#miolo)"/>
<rect x="${F + 8}" y="${F + 8}" width="${CW - 2 * F - 16}" height="38" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
${X(c.nomeL, F + 18, F + 36, { fonte: 'cinzelBlack', tam: 20, cor: '#1c1003', max: CW - 2 * F - 110 })}
${X('LV 1', CW - F - 18, F + 36, { fonte: 'cinzelBlack', tam: 20, cor: '#b91c1c', ancora: 'end' })}
<rect x="${art.x - 5}" y="${art.y - 5}" width="${art.w + 10}" height="${art.h + 10}" rx="6" fill="url(#ouro)"/>
<rect x="${F + 8}" y="${art.y + art.h + 14}" width="${CW - 2 * F - 16}" height="26" rx="6" fill="#fde68a" opacity=".9"/>
${X(c.registro ? 'Registrado · Tipo: Novato' : 'Membro · Tipo: Novato', CW / 2, art.y + art.h + 33, { fonte: 'poppinsSemi', tam: 13, cor: '#78350f', ancora: 'middle' })}
<rect x="${F + 8}" y="${art.y + art.h + 48}" width="${CW - 2 * F - 16}" height="96" rx="8" fill="#fffbeb" opacity=".95"/>
${X(c.T2.cartaHab?.[0] || 'Habilidade: Chegada Épica', F + 20, art.y + art.h + 74, { fonte: 'poppinsBold', tam: 14, cor: '#7c2d12' })}
${X(`${c.T2.cartaHab?.[1] || 'Ao entrar em'} ${c.grupoL}, ${c.T2.cartaHab ? '' : 'todos'}`.trim(), F + 20, art.y + art.h + 96, { fonte: 'poppins', tam: 12.5, cor: '#44403c', max: CW - 2 * F - 40 })}
${X(c.T2.cartaHab?.[2] || 'ganham +10 de alegria.', F + 20, art.y + art.h + 114, { fonte: 'poppins', tam: 12.5, cor: '#44403c' })}
${X('ATK 99', F + 20, art.y + art.h + 132, { fonte: 'cinzelBlack', tam: 14, cor: '#b91c1c' })}${X('DEF 99', CW - F - 20, art.y + art.h + 134, { fonte: 'cinzelBlack', tam: 14, cor: '#1d4ed8', ancora: 'end' })}
${raro(F + 22, CH - F - 9, 5, 7, '#facc15')}
${X(`#${String(c.num).padStart(3, '0')}`, CW - F - 14, CH - F - 4, { fonte: 'cinzel', tam: 13, cor: '#fff', ancora: 'end', contorno: '#78350f', grossura: 3 })}
${faiscas}`, `
<linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a9e"/><stop offset=".2" stop-color="#fad0c4"/><stop offset=".35" stop-color="#a1ffce"/><stop offset=".5" stop-color="#8fd3f4"/><stop offset=".65" stop-color="#c2a0ff"/><stop offset=".8" stop-color="#ffd1ff"/><stop offset="1" stop-color="#fbc2eb"/></linearGradient>
<linearGradient id="holo2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<pattern id="brilhoDiag" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="9" height="18" fill="#fff" opacity=".18"/></pattern>
<linearGradient id="miolo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset=".5" stop-color="#f59e0b"/><stop offset="1" stop-color="#b45309"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fef3c7"/><stop offset=".5" stop-color="#ca8a04"/><stop offset="1" stop-color="#fde68a"/></linearGradient>`);
    const fotoA = await sharp(await h.fotoBase(c.foto, art.w, c.nome, '#b45309')).resize(art.w, art.h, { fit: 'cover' }).png().toBuffer();
    const brilhoFoto = Buffer.from(svgDoc(art.w, art.h, `<rect width="${art.w}" height="${art.h}" fill="url(#g)"/>`, `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#c2a0ff" stop-opacity=".12"/><stop offset="1" stop-color="#8fd3f4" stop-opacity=".2"/></linearGradient>`));
    let cartaBuf = await sharp(Buffer.from(carta)).composite([{ input: await sharp(fotoA).composite([{ input: brilhoFoto }]).png().toBuffer(), left: art.x, top: art.y }]).png().toBuffer();
    // corta os cantos arredondados e gira um pouco
    cartaBuf = await sharp(cartaBuf).composite([{ input: Buffer.from(svgDoc(CW, CH, `<rect width="${CW}" height="${CH}" rx="22" fill="#fff"/>`)), blend: 'dest-in' }]).png().toBuffer();
    const girada = await sharp(cartaBuf).rotate(-6, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    const mg = await sharp(girada).metadata();
    // cenário
    let raios = '';
    for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; raios += `<polygon points="${cx0 + CW / 2},${cy0 + CH / 2} ${cx0 + CW / 2 + 900 * Math.cos(a)},${cy0 + CH / 2 + 900 * Math.sin(a)} ${cx0 + CW / 2 + 900 * Math.cos(a + 0.12)},${cy0 + CH / 2 + 900 * Math.sin(a + 0.12)}" fill="#c4b5fd" opacity=".05"/>`; }
    let pontos = '';
    for (let i = 0; i < 60; i++) pontos += brilho(r() * W, r() * H, 1.5 + r() * 4, ['#fde68a', '#c4b5fd', '#fff'][i % 3], 0.3 + r() * 0.6);
    const tx = 470;
    const fundo = svgDoc(W, H, `
<rect width="${W}" height="${H}" fill="url(#bg)"/>${raios}${pontos}
<ellipse cx="${cx0 + CW / 2 + 10}" cy="${cy0 + CH + 18}" rx="200" ry="22" fill="#000" opacity=".45" filter="url(#bl)"/>
${X(c.T2.carta, tx, 128, { fonte: 'cinzel', tam: 20, cor: '#c4b5fd', espaco: 4, max: 490 })}
<rect x="${tx}" y="146" width="490" height="2" fill="url(#lin)"/>
${X(c.nomeL, tx, 222, { fonte: 'cinzelBlack', tam: 54, cor: 'url(#ouroT)', max: 490, contorno: '#3b0764', grossura: 2 })}
${X('RARIDADE', tx, 280, { fonte: 'poppinsSemi', tam: 15, cor: '#a78bfa', espaco: 4 })}
${Array.from({ length: 5 }, (_, i) => `<polygon points="${estrela(tx + 14 + i * 34, 306, 14, 6)}" fill="url(#ouroT)" stroke="#78350f" stroke-width="1"/>`).join('')}
${X('LENDÁRIA', tx + 190, 314, { fonte: 'cinzelBlack', tam: 24, cor: '#fde68a' })}
${X(`${c.registro ? 'coleção' : 'coleção do grupo'}`, tx, 368, { fonte: 'poppinsSemi', tam: 15, cor: '#a78bfa', espaco: 2 })}
${X(c.grupoL, tx, 400, { fonte: 'poppinsBold', tam: 26, cor: '#f5f3ff', max: 490 })}
<rect x="${tx}" y="430" width="${medir('cinzelBlack', `CARTA #${c.num}`, 22, 2) + 40}" height="48" rx="24" fill="#4c1d95" stroke="url(#ouroT)" stroke-width="2"/>
${X(`CARTA #${c.num}`, tx + 20, 462, { fonte: 'cinzelBlack', tam: 22, cor: '#fde68a', espaco: 2 })}`, `
<radialGradient id="bg" cx=".25" cy=".5" r=".9"><stop offset="0" stop-color="#4c1d95"/><stop offset=".55" stop-color="#1e1048"/><stop offset="1" stop-color="#0a0618"/></radialGradient>
<linearGradient id="ouroT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".45" stop-color="#fcd34d"/><stop offset=".55" stop-color="#d97706"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<linearGradient id="lin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#fcd34d" stop-opacity="0"/></linearGradient>
<filter id="bl"><feGaussianBlur stdDeviation="10"/></filter>`);
    return h.jpg(await sharp(Buffer.from(fundo)).composite([{ input: girada, left: Math.round(cx0 + CW / 2 - mg.width / 2), top: Math.round(cy0 + CH / 2 - mg.height / 2) }]).png().toBuffer());
  },

  /* ===================== 23 — VIDRO FOSCO ===================== */
  23: async (c, h) => {
    const W = 1000, H = 560, A = 210;
    const base = await h.fotoBase(c.foto, 400, c.nome, '#7c3aed');
    const cores = svgDoc(W, H, `
<rect width="${W}" height="${H}" fill="#0a0a12"/>
<circle cx="180" cy="120" r="260" fill="#ff00aa"/><circle cx="860" cy="120" r="240" fill="#00e5ff"/>
<circle cx="560" cy="520" r="280" fill="#a3ff00"/><circle cx="960" cy="520" r="200" fill="#7c3aed"/><circle cx="60" cy="520" r="200" fill="#ff7a00"/>`);
    const manchas = await sharp(Buffer.from(cores)).blur(90).png().toBuffer();
    const fotoFundo = await sharp(base).resize(W, H, { fit: 'cover' }).blur(30).modulate({ saturation: 1.6 }).png().toBuffer();
    let bg = await sharp(manchas).composite([{ input: await sharp(fotoFundo).ensureAlpha(0.45).png().toBuffer(), blend: 'overlay' }]).png().toBuffer();
    // vidro: recorta o fundo, desfoca MAIS e clareia
    const gx = 60, gy = 60, gw = W - 120, gh = H - 120, R = 36;
    const vidro = await sharp(bg).extract({ left: gx, top: gy, width: gw, height: gh }).blur(45).modulate({ brightness: 1.12 }).png().toBuffer();
    const vidroR = await sharp(vidro).composite([{ input: Buffer.from(svgDoc(gw, gh, `<rect width="${gw}" height="${gh}" rx="${R}" fill="#fff"/>`)), blend: 'dest-in' }]).png().toBuffer();
    const sombra = svgDoc(W, H, `<rect x="${gx}" y="${gy + 16}" width="${gw}" height="${gh}" rx="${R}" fill="#000" opacity=".35" filter="url(#s)"/>`, `<filter id="s" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="22"/></filter>`);
    const tx = gx + 340;
    const chip = (x, y, t, cor) => `<rect x="${x}" y="${y}" width="${medir('poppinsSemi', t, 18) + 36}" height="44" rx="22" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".4"/>${X(t, x + 18, y + 29, { fonte: 'poppinsSemi', tam: 18, cor })}`;
    const chip1 = `${c.registro ? 'Registro' : 'Membro'} #${c.num}`;
    const topo = svgDoc(W, H, `
<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="${R}" fill="url(#luz)"/>
<rect x="${gx + 1}" y="${gy + 1}" width="${gw - 2}" height="${gh - 2}" rx="${R}" fill="none" stroke="url(#borda)" stroke-width="2"/>
<circle cx="${gx + 60 + A / 2}" cy="${H / 2}" r="${A / 2 + 12}" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
${X(c.T2.vidro, tx, 190, { fonte: 'poppinsSemi', tam: 26, cor: '#ffffff', extra: 'opacity=".85"' })}
${X(c.nomeL, tx, 262, { fonte: 'poppinsBold', tam: 60, cor: '#ffffff', max: gw - (tx - gx) - 40, extra: 'filter="url(#ts)"' })}
${X(`${c.T2.vidroSub} ${c.grupoL}`, tx, 306, { fonte: 'poppins', tam: 22, cor: '#ffffff', max: gw - (tx - gx) - 40, extra: 'opacity=".85"' })}
${chip(tx, 340, chip1, '#ffffff')}${chip(tx + medir('poppinsSemi', chip1, 18) + 50, 340, c.hoje, '#ffffff')}
${[[gx + gw - 60, gy + 50, 10], [gx + gw - 95, gy + 80, 5], [gx + 40, gy + gh - 40, 6]].map(([x, y, s]) => brilho(x, y, s, '#fff', 0.9)).join('')}`, `
<linearGradient id="luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>
<linearGradient id="borda" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>
<filter id="ts" x="-5%" y="-30%" width="110%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-opacity=".35"/></filter>`);
    const av = await h.recortar(await h.fotoBase(c.foto, A, c.nome, '#7c3aed'), A);
    return h.jpg(await sharp(bg).composite([camada(sombra), { input: vidroR, left: gx, top: gy }, camada(topo), { input: av, left: gx + 60, top: Math.round(H / 2 - A / 2) }]).png().toBuffer());
  },

  /* ===================== 24 — PATCH BORDADO ===================== */
  24: async (c, h) => {
    const W = 1000, H = 560, A = 230, pcx = 210, pcy = 280, R = A / 2 + 46, r = semente(24);
    // pontos de costura (cetim) em volta de um círculo
    const cetim = (cx, cy, rad, larg, cor, n = 180) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, a2 = a + 0.035; return `<line x1="${(cx + (rad - larg) * Math.cos(a)).toFixed(1)}" y1="${(cy + (rad - larg) * Math.sin(a)).toFixed(1)}" x2="${(cx + rad * Math.cos(a2)).toFixed(1)}" y2="${(cy + rad * Math.sin(a2)).toFixed(1)}" stroke="${cor}" stroke-width="3.2" stroke-linecap="round"/>`; }).join('');
    const tracejado = (d, cor) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="9 6" stroke-linecap="round"/>`;
    const bx = 430, by = 120, bw = 520, bh = 150;
    const faixa = `M${bx} ${by + 20} Q${bx} ${by} ${bx + 20} ${by} H${bx + bw - 20} Q${bx + bw} ${by} ${bx + bw} ${by + 20} V${by + bh - 20} Q${bx + bw} ${by + bh} ${bx + bw - 20} ${by + bh} H${bx + 20} Q${bx} ${by + bh} ${bx} ${by + bh - 20} Z`;
    const raio = (x, y, s) => `M${x} ${y} l${18 * s} ${-44 * s} l${-6 * s} ${26 * s} l${20 * s} ${-2 * s} l${-30 * s} ${56 * s} l${8 * s} ${-30 * s} Z`;
    let costuras = '';
    for (let i = 0; i < 6; i++) costuras += `<path d="M0 ${60 + i * 90} Q${W / 2} ${40 + i * 90 + (r() * 30 - 15)} ${W} ${60 + i * 90}" fill="none" stroke="#d6b36a" stroke-width="2" stroke-dasharray="7 5" opacity=".22"/>`;
    const corpo = `
<rect width="${W}" height="${H}" fill="#1e3a5f"/>
<rect width="${W}" height="${H}" fill="url(#sarja)"/>
<rect width="${W}" height="${H}" filter="url(#tecido)" opacity=".55"/>
${costuras}
<rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="#d6b36a" stroke-width="3" stroke-dasharray="10 7" opacity=".6"/>
<!-- patch redondo com a foto -->
<circle cx="${pcx}" cy="${pcy + 8}" r="${R}" fill="#000" opacity=".35" filter="url(#sb)"/>
<circle cx="${pcx}" cy="${pcy}" r="${R}" fill="#b91c1c"/>
<circle cx="${pcx}" cy="${pcy}" r="${R}" filter="url(#tecido2)" opacity=".5"/>
${cetim(pcx, pcy, R, 16, '#fde68a')}
${tracejado(`M${pcx - R + 26} ${pcy} a${R - 26} ${R - 26} 0 1 0 ${2 * (R - 26)} 0 a${R - 26} ${R - 26} 0 1 0 ${-2 * (R - 26)} 0`, '#fff7ed')}
${cetim(pcx, pcy, A / 2 + 8, 8, '#fff7ed', 140)}
<!-- faixa com o nome -->
<path d="${faixa}" transform="translate(0 8)" fill="#000" opacity=".35" filter="url(#sb)"/>
<path d="${faixa}" fill="#0f766e"/><path d="${faixa}" filter="url(#tecido2)" opacity=".45"/>
<path d="${faixa}" fill="none" stroke="#fde68a" stroke-width="12"/>
<path d="${faixa}" fill="none" stroke="#fff7ed" stroke-width="2.5" stroke-dasharray="9 6" transform="translate(${bx + bw / 2} ${by + bh / 2}) scale(${(bw - 30) / bw} ${(bh - 30) / bh}) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})"/>
${X(c.T2.patch, bx + bw / 2, by + 52, { fonte: 'bebas', tam: 34, cor: '#fde68a', ancora: 'middle', espaco: 6, contorno: '#713f12', grossura: 2 })}
${X(c.nomeL, bx + bw / 2 + 2, by + 122, { fonte: 'pacifico', tam: 50, cor: '#042f2e', ancora: 'middle', max: bw - 60, extra: 'opacity=".55"' })}
${X(c.nomeL, bx + bw / 2, by + 119, { fonte: 'pacifico', tam: 50, cor: '#fff7ed', ancora: 'middle', max: bw - 60, contorno: '#99f6e4', grossura: 1 })}
<!-- patch do grupo -->
<rect x="${bx + 40}" y="300" width="${bw - 80}" height="76" rx="38" fill="#000" opacity=".3" transform="translate(0 6)" filter="url(#sb)"/>
<rect x="${bx + 40}" y="300" width="${bw - 80}" height="76" rx="38" fill="#f8fafc"/>
<rect x="${bx + 40}" y="300" width="${bw - 80}" height="76" rx="38" fill="none" stroke="#1e3a5f" stroke-width="9"/>
<rect x="${bx + 52}" y="312" width="${bw - 104}" height="52" rx="26" fill="none" stroke="#1e3a5f" stroke-width="2" stroke-dasharray="7 5"/>
${X(c.grupoL, bx + bw / 2, 349, { fonte: 'montserratBlack', tam: 24, cor: '#1e3a5f', ancora: 'middle', max: bw - 140 })}
<!-- patches pequenos -->
<g transform="translate(${bx + 60} 400) rotate(-12)"><polygon points="${estrela(40, 40, 42, 18)}" fill="#facc15" stroke="#a16207" stroke-width="7" stroke-linejoin="round"/><polygon points="${estrela(40, 40, 30, 13)}" fill="none" stroke="#fff7ed" stroke-width="2" stroke-dasharray="5 4"/></g>
<g transform="translate(${bx + 170} 410)"><circle cx="45" cy="45" r="46" fill="#7c3aed" stroke="#fde68a" stroke-width="8"/>${X(`#${c.num}`, 45, 56, { fonte: 'bebas', tam: String(c.num).length > 3 ? 26 : 34, cor: '#fff7ed', ancora: 'middle' })}</g>
<g transform="translate(${bx + 300} 395) rotate(10)"><path d="${raio(10, 70, 1.6)}" fill="#f97316" stroke="#7c2d12" stroke-width="6" stroke-linejoin="round"/></g>
<g transform="translate(${bx + 380} 420)"><rect width="120" height="60" rx="10" fill="#be185d" stroke="#fbcfe8" stroke-width="6"/>${X(c.hoje.slice(0, 5), 60, 41, { fonte: 'bebas', tam: 30, cor: '#fff', ancora: 'middle', espaco: 2 })}</g>`;
    const defs = `
<pattern id="sarja" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#1e3a5f"/><rect width="3" height="8" fill="#2b4c75"/></pattern>
<filter id="tecido" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .7  0 0 0 0 .85  0 0 0 .55 0"/></filter>
<filter id="tecido2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4 .25" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="sb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>`;
    const av = await h.recortar(await h.fotoBase(c.foto, A, c.nome, '#b91c1c'), A);
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: pcx - A / 2, top: pcy - A / 2 }]).png().toBuffer());
  },

  /* ===================== 25 — ZINE COLAGEM ===================== */
  25: async (c, h) => {
    const W = 1000, H = 580, r = semente(25), A = 250;
    const rasgado = (x, y, w, hh, cor, sem, rot = 0) => {
      const rr = semente(sem); const p = [];
      for (let i = 0; i <= 20; i++) p.push(`${(x + w * i / 20).toFixed(1)},${(y + rr() * 8 - 4).toFixed(1)}`);
      for (let i = 0; i <= 14; i++) p.push(`${(x + w + rr() * 8 - 4).toFixed(1)},${(y + hh * i / 14).toFixed(1)}`);
      for (let i = 20; i >= 0; i--) p.push(`${(x + w * i / 20).toFixed(1)},${(y + hh + rr() * 8 - 4).toFixed(1)}`);
      for (let i = 14; i >= 0; i--) p.push(`${(x + rr() * 8 - 4).toFixed(1)},${(y + hh * i / 14).toFixed(1)}`);
      return `<polygon points="${p.join(' ')}" fill="${cor}" transform="rotate(${rot} ${x + w / 2} ${y + hh / 2})" filter="url(#sombra)"/>`;
    };
    const fita = (x, y, w, rot) => `<g transform="rotate(${rot} ${x + w / 2} ${y + 14})"><rect x="${x}" y="${y}" width="${w}" height="28" fill="#f5e6b8" opacity=".82"/><path d="M${x} ${y} l4 5 l-4 5 l4 5 l-4 5 l4 5 l-4 3" fill="none" stroke="#e8d5a0" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="28" fill="url(#listra)" opacity=".25"/></g>`;
    // letras recortadas (estilo bilhete de revista)
    const estilos = [['#111', '#fde047', 'bebas'], ['#fff', '#e11d48', 'playfairBlack'], ['#111', '#fff', 'montserratBlack'], ['#fff', '#2563eb', 'bebas'], ['#111', '#a3e635', 'playfairItalic'], ['#fff', '#111', 'montserratBlack'], ['#111', '#f97316', 'cinzelBlack'], ['#fff', '#7c3aed', 'bebas']];
    let lx = 410, letras = '';
    for (let i = 0; i < c.T2.zine.length; i++) {
      const ch = c.T2.zine[i], [cor, fundo, f] = estilos[i % estilos.length], tam = 44 + (i % 3) * 6, w = Math.max(30, medir(f, ch, tam)) + 18, rot = (r() * 14 - 7).toFixed(1), y = 70 + (i % 2) * 10;
      letras += `<g transform="rotate(${rot} ${lx + w / 2} ${y + 40})"><rect x="${lx}" y="${y}" width="${w}" height="${tam + 18}" fill="${fundo}" filter="url(#sombra)"/>${X(ch, lx + w / 2, y + tam + 2, { fonte: f, tam, cor, ancora: 'middle' })}</g>`;
      lx += w + 4;
    }
    let pontos = '';
    for (let yy = 0; yy < 200; yy += 12) for (let xx = 0; xx < 220; xx += 12) { const rad = 4.5 * (1 - (xx + yy) / 420); if (rad > 0.5) pontos += `<circle cx="${W - 20 - xx}" cy="${H - 20 - yy}" r="${rad.toFixed(1)}" fill="#e11d48" opacity=".75"/>`; }
    const corpo = `
<rect width="${W}" height="${H}" fill="#c8a978"/>
<rect width="${W}" height="${H}" filter="url(#papel)"/>
${pontos}
${rasgado(30, 40, 360, 470, '#f8f4ea', 11, -3)}
${rasgado(395, 200, 570, 250, '#111111', 12, 1.5)}
${rasgado(560, 440, 380, 110, '#fde047', 13, -2)}
${rasgado(40, 470, 260, 90, '#e11d48', 14, 3)}
${letras}
${X(c.nomeL, 430, 300, { fonte: 'marker', tam: 56, cor: '#fff', max: 510 })}
<path d="M430 ${322 + (injetouTelefone() ? 30 : 0)} C 560 ${312 + (injetouTelefone() ? 30 : 0)}, 700 ${330 + (injetouTelefone() ? 30 : 0)}, ${430 + Math.min(510, medir('marker', c.nomeL, 56))} ${316 + (injetouTelefone() ? 30 : 0)}" fill="none" stroke="#fde047" stroke-width="6" stroke-linecap="round"/>
${X(c.T2.zineSub, 432, 370, { fonte: 'montserratBold', tam: 20, cor: '#d4d4d4', max: 510 })}
${X(c.grupoL, 432, 410, { fonte: 'playfairItalic', tam: 32, cor: '#fde047', max: 510 })}
${X(`${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, 750, 505, { fonte: 'bebas', tam: 44, cor: '#111', ancora: 'middle', espaco: 3, max: 340 })}
${X(c.hoje, 170, 528, { fonte: 'marker', tam: 28, cor: '#fff', ancora: 'middle' })}
<path d="M318 120 q 40 -40 80 -10" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M392 100 l8 12 l-14 2" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
${X('olha quem chegou!', 560, 182, { fonte: 'marker', tam: 22, cor: '#111', extra: 'transform="rotate(-3 560 182)"' })}
<polygon points="${estrela(950, 60, 30, 12)}" fill="#fde047" stroke="#111" stroke-width="3"/>
<polygon points="${estrela(60, 540, 18, 7)}" fill="#fff" stroke="#111" stroke-width="2"/>
${fita(60, 48, 140, -18)}${fita(240, 48, 130, 14)}${fita(150, 400, 140, 4)}`;
    const defs = `
<filter id="papel" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .2  0 0 0 .35 0"/></filter>
<filter id="sombra" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-opacity=".35"/></filter>
<pattern id="listra" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="10" fill="#fff"/></pattern>`;
    // foto estilo recorte (com bordinha branca e meio-tom)
    const fotoQ = await sharp(await h.fotoBase(c.foto, A, c.nome, '#e11d48')).resize(A, A).modulate({ saturation: 1.15 }).linear(1.1, -8).png().toBuffer();
    const tom = Buffer.from(svgDoc(A, A, `<rect width="${A}" height="${A}" fill="url(#ht)"/>`, `<pattern id="ht" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#000" opacity=".22"/></pattern>`));
    const moldura = await sharp({ create: { width: A + 24, height: A + 24, channels: 4, background: '#ffffff' } }).composite([{ input: await sharp(fotoQ).composite([{ input: tom }]).png().toBuffer(), left: 12, top: 12 }]).png().toBuffer();
    const girada = await sharp(moldura).rotate(-4, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    const fitas = Buffer.from(svgDoc(W, H, `${fita(70, 92, 120, -30)}${fita(250, 96, 110, 25)}`, `<pattern id="listra" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="10" fill="#fff"/></pattern>`));
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: girada, left: 70, top: 105 }, { input: fitas }]).png().toBuffer());
  },

  /* ===================== 26 — CAPA DE REVISTA ===================== */
  26: async (c, h) => {
    const W = 800, H = 1040;
    const base = await h.fotoBase(c.foto, 800, c.nome, '#be123c');
    const capa = await sharp(base).resize(W, H, { fit: 'cover', position: 'attention' }).sharpen().modulate({ saturation: 1.1 }).png().toBuffer();
    const mes = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).toUpperCase();
    let codigo = '';
    for (let i = 0; i < 38; i++) codigo += `<rect x="${i * 3.2}" y="0" width="${(i * 7) % 3 === 0 ? 2.4 : 1.2}" height="56" fill="#111"/>`;
    const corpo = `
<rect width="${W}" height="${H}" fill="url(#topo)"/>
<rect y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="url(#baixo)"/>
${X('ASTA', W / 2, 190, { fonte: 'playfairBlack', tam: 230, cor: '#ffffff', ancora: 'middle', espaco: -4, extra: 'opacity=".95" filter="url(#ts)"' })}
<rect x="40" y="214" width="${W - 80}" height="3" fill="#e11d48"/>
${X(mes, 40, 246, { fonte: 'montserratBold', tam: 18, cor: '#fff', espaco: 3 })}
${X(`EDIÇÃO Nº ${c.num}`, W - 40, 246, { fonte: 'montserratBold', tam: 18, cor: '#fff', ancora: 'end', espaco: 3 })}
<rect x="40" y="300" width="${medir('bebas', c.T2.revista, 34, 4) + 30}" height="48" fill="#e11d48"/>
${X(c.T2.revista, 55, 337, { fonte: 'bebas', tam: 34, cor: '#fff', espaco: 4 })}
${X('Tudo sobre quem', 40, 392, { fonte: 'playfairItalic', tam: 30, cor: '#fff', extra: 'filter="url(#ts)"' })}
${X('acabou de chegar', 40, 428, { fonte: 'playfairItalic', tam: 30, cor: '#fff', extra: 'filter="url(#ts)"' })}
${X('+ AS REGRAS', W - 40, 330, { fonte: 'bebas', tam: 34, cor: '#fde047', ancora: 'end', espaco: 2, extra: 'filter="url(#ts)"' })}
${X('QUE NINGUÉM LÊ', W - 40, 362, { fonte: 'montserratBold', tam: 16, cor: '#fff', ancora: 'end', espaco: 2, extra: 'filter="url(#ts)"' })}
<circle cx="${W - 110}" cy="520" r="72" fill="#fde047"/><circle cx="${W - 110}" cy="520" r="64" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="4 4"/>
${X('NOVO', W - 110, 512, { fonte: 'bebas', tam: 40, cor: '#111', ancora: 'middle' })}${X('MEMBRO', W - 110, 544, { fonte: 'bebas', tam: 28, cor: '#e11d48', ancora: 'middle', espaco: 2 })}
${X(c.nomeL.toUpperCase(), 40, H - 210, { fonte: 'bebas', tam: 120, cor: '#ffffff', max: W - 80, extra: 'filter="url(#ts)"' })}
<rect x="40" y="${H - 186}" width="140" height="6" fill="#e11d48"/>
${X(`${c.T2.revistaSub}`, 40, H - 140, { fonte: 'montserratBold', tam: 22, cor: '#fff', espaco: 1 })}
${X(c.grupoL, 40, H - 100, { fonte: 'playfair', tam: 40, cor: '#fde047', max: W - 260 })}
<rect x="${W - 182}" y="${H - 132}" width="142" height="92" fill="#fff"/>
<g transform="translate(${W - 172} ${H - 124})">${codigo}</g>
${X(`${String(c.num).padStart(6, '0')}`, W - 111, H - 50, { fonte: 'mono', tam: 13, cor: '#111', ancora: 'middle', espaco: 3 })}`;
    const defs = `
<linearGradient id="topo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".35" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="baixo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient>
<filter id="ts" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-opacity=".55"/></filter>`;
    return h.jpg(await sharp(capa).composite([camada(svgDoc(W, H, corpo, defs))]).png().toBuffer());
  },

  /* ===================== 27 — MÁRMORE & OURO (art déco) ===================== */
  27: async (c, h) => {
    const W = 1000, H = 560, A = 220, cx = 230, cy = 280;
    let leque = '';
    for (let i = 0; i <= 12; i++) { const a = (-180 + i * 15) * Math.PI / 180; leque += `<line x1="${cx}" y1="${cy}" x2="${(cx + (A / 2 + 110) * Math.cos(a)).toFixed(1)}" y2="${(cy + (A / 2 + 110) * Math.sin(a)).toFixed(1)}" stroke="url(#ouro)" stroke-width="${i % 2 ? 1.5 : 3}"/>`; }
    for (let i = 0; i <= 12; i++) { const a = (i * 15) * Math.PI / 180; leque += `<line x1="${cx}" y1="${cy}" x2="${(cx + (A / 2 + 70) * Math.cos(a)).toFixed(1)}" y2="${(cy + (A / 2 + 70) * Math.sin(a)).toFixed(1)}" stroke="url(#ouro)" stroke-width="1.2" opacity=".6"/>`; }
    const canto = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="url(#ouro)" stroke-width="2.5"><path d="M0 70 V0 H70"/><path d="M12 70 V12 H70"/><path d="M24 50 V24 H50"/><path d="M0 0 L24 24"/><circle cx="24" cy="24" r="4" fill="#d4af37"/></g>`;
    const tx = 470;
    const corpo = `
<rect width="${W}" height="${H}" fill="#0c0c0e"/>
<rect width="${W}" height="${H}" filter="url(#marmore)"/>
<rect width="${W}" height="${H}" fill="url(#vinheta)"/>
<rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="url(#ouro)" stroke-width="3"/>
<rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="url(#ouro)" stroke-width="1"/>
${canto(48, 48, 1, 1)}${canto(W - 48, 48, -1, 1)}${canto(48, H - 48, 1, -1)}${canto(W - 48, H - 48, -1, -1)}
<path d="M${W / 2 - 70} 38 L${W / 2} 74 L${W / 2 + 70} 38" fill="none" stroke="url(#ouro)" stroke-width="2"/>
<path d="M${W / 2 - 70} ${H - 38} L${W / 2} ${H - 74} L${W / 2 + 70} ${H - 38}" fill="none" stroke="url(#ouro)" stroke-width="2"/>
<rect x="${tx - 10}" y="104" width="480" height="380" fill="#0b0b0d" opacity=".78"/>
<rect x="${tx - 10}" y="104" width="480" height="380" fill="none" stroke="url(#ouro)" stroke-width="1.5"/>
<rect x="${tx - 2}" y="112" width="464" height="364" fill="none" stroke="url(#ouro)" stroke-width=".8" opacity=".7"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 120}" fill="#0b0b0d" opacity=".55"/>
${leque}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 22}" fill="#0c0c0e" stroke="url(#ouro)" stroke-width="5"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 12}" fill="none" stroke="url(#ouro)" stroke-width="1.5"/>
${Array.from({ length: 40 }, (_, i) => { const a = i * 9 * Math.PI / 180; return `<circle cx="${(cx + (A / 2 + 17) * Math.cos(a)).toFixed(1)}" cy="${(cy + (A / 2 + 17) * Math.sin(a)).toFixed(1)}" r="1.6" fill="#f5d77a"/>`; }).join('')}
${X(c.T2.deco, tx + 230, 150, { fonte: 'cinzel', tam: 22, cor: 'url(#ouro)', ancora: 'middle', espaco: 8, max: 440 })}
<path d="M${tx} 172 H${tx + 180} M${tx + 280} 172 H${tx + 460}" stroke="url(#ouro)" stroke-width="1.5"/><polygon points="${tx + 230},162 ${tx + 242},172 ${tx + 230},182 ${tx + 218},172" fill="#d4af37"/>
${X(c.nomeL, tx + 230, 258, { fonte: 'cinzelBlack', tam: 58, cor: 'url(#ouroForte)', ancora: 'middle', max: 450, extra: 'filter="url(#relevo)"' })}
${X(`${c.T2.decoSub}`, tx + 230, 310, { fonte: 'playfairItalic', tam: 24, cor: '#e7e5e4', ancora: 'middle' })}
${X(c.grupoL, tx + 230, 348, { fonte: 'playfair', tam: 28, cor: '#f5d77a', ancora: 'middle', max: 440 })}
<path d="M${tx + 60} 380 H${tx + 400}" stroke="url(#ouro)" stroke-width="1"/>
${X(`${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, tx + 230, 424, { fonte: 'cinzel', tam: 22, cor: '#f5d77a', ancora: 'middle', espaco: 5 })}
${X(c.hoje, tx + 230, 458, { fonte: 'cinzel', tam: 15, cor: '#a8a29e', ancora: 'middle', espaco: 4 })}`;
    const defs = `
<filter id="marmore" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="3" result="n2"/>
  <feColorMatrix in="n2" type="matrix" values="0 0 0 0 .13  0 0 0 0 .13  0 0 0 0 .15  0 0 0 .8 -.1" result="nuvem"/>
  <feTurbulence type="fractalNoise" baseFrequency=".004 .011" numOctaves="4" seed="27" result="n"/>
  <feComponentTransfer in="n" result="fio"><feFuncR type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0 0 0 0 0 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
  <feColorMatrix in="fio" type="matrix" values="0 0 0 0 .83  0 0 0 0 .69  0 0 0 0 .22  1 0 0 0 0" result="veioOuro"/>
  <feGaussianBlur in="veioOuro" stdDeviation=".6" result="veioOuroB"/>
  <feTurbulence type="fractalNoise" baseFrequency=".009 .03" numOctaves="4" seed="11" result="m"/>
  <feComponentTransfer in="m" result="fio2"><feFuncR type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 .45 0 0 0 0 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
  <feColorMatrix in="fio2" type="matrix" values="0 0 0 0 .9  0 0 0 0 .9  0 0 0 0 .92  .5 0 0 0 0" result="veioBranco"/>
  <feMerge><feMergeNode in="nuvem"/><feMergeNode in="veioBranco"/><feMergeNode in="veioOuroB"/></feMerge>
</filter>
<radialGradient id="vinheta" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e29c"/><stop offset=".3" stop-color="#d4af37"/><stop offset=".5" stop-color="#fff3c4"/><stop offset=".7" stop-color="#b8860b"/><stop offset="1" stop-color="#f5d77a"/></linearGradient>
<linearGradient id="ouroForte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset=".45" stop-color="#e6c15a"/><stop offset=".5" stop-color="#a87b12"/><stop offset="1" stop-color="#f5d77a"/></linearGradient>
<filter id="relevo" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#000" flood-opacity=".9"/></filter>`;
    const av = await h.recortar(await sharp(await h.fotoBase(c.foto, A, c.nome, '#3f3f46')).modulate({ saturation: 0.85 }).png().toBuffer(), A);
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: cx - A / 2, top: cy - A / 2 }]).png().toBuffer());
  },

  /* ===================== 28 — AURORA BOREAL ===================== */
  28: async (c, h) => {
    const W = 1000, H = 580, A = 200, cx = 190, cy = 240, r = semente(28);
    let est = '';
    for (let i = 0; i < 180; i++) est += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 330).toFixed(0)}" r="${(r() * 1.6 + 0.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
    // cortina da aurora: muitos raios verticais seguindo uma onda
    const cortina = (y0, amp, freq, fase, cor1, cor2, alt, sem) => {
      const rr = semente(sem); let s = '';
      for (let x = -20; x < W + 20; x += 3) {
        const y = y0 + Math.sin(x * freq + fase) * amp + Math.sin(x * freq * 2.7 + fase) * amp * 0.3;
        const a = alt * (0.6 + rr() * 0.6);
        s += `<rect x="${x}" y="${(y - a).toFixed(1)}" width="3.4" height="${a.toFixed(1)}" fill="url(#${rr() > 0.5 ? cor1 : cor2})" opacity="${(0.3 + rr() * 0.5).toFixed(2)}"/>`;
      }
      return `<g filter="url(#suave)">${s}</g>`;
    };
    const montanha = (pts, cor, comNeve) => {
      const P = pts.split(' ').map(p => p.split(',').map(Number));
      let neve = '';
      if (comNeve) for (let i = 1; i < P.length - 1; i++) {
        const [x, y] = P[i], [xa, ya] = P[i - 1], [xb, yb] = P[i + 1];
        if (!(y < ya && y < yb) || y > 330) continue;
        const t = 0.28, L = [x + (xa - x) * t, y + (ya - y) * t], Rr = [x + (xb - x) * t, y + (yb - y) * t];
        const m1 = [x + (L[0] - x) * 0.5 + 4, L[1] - 4], m2 = [x + (Rr[0] - x) * 0.5 - 2, Rr[1] - 6];
        neve += `<polygon points="${x},${y} ${L[0].toFixed(1)},${L[1].toFixed(1)} ${m1[0].toFixed(1)},${m1[1].toFixed(1)} ${x},${(y + (L[1] - y) * 0.7).toFixed(1)} ${m2[0].toFixed(1)},${m2[1].toFixed(1)} ${Rr[0].toFixed(1)},${Rr[1].toFixed(1)}" fill="#e0f2fe" opacity=".9"/>`;
      }
      return `<polygon points="${pts}" fill="${cor}"/>${neve}`;
    };
    let pinheiros = '';
    for (let x = -10; x < W + 20; x += 22 + r() * 16) { const hh = 50 + r() * 60, b = 520 + r() * 10; pinheiros += `<polygon points="${x},${b} ${x + 12},${b - hh} ${x + 24},${b}" fill="#020b12"/><polygon points="${x + 2},${b - hh * 0.4} ${x + 12},${b - hh * 0.9} ${x + 22},${b - hh * 0.4}" fill="#020b12"/>`; }
    const aurora = cortina(260, 40, 0.008, 0, 'aV', 'aC', 170, 1) + cortina(210, 30, 0.011, 2, 'aR', 'aV', 120, 2);
    const tx = 360;
    const corpo = `
<rect width="${W}" height="${H}" fill="url(#ceu)"/>${est}
${aurora}
${montanha(`0,400 120,300 210,350 330,250 460,380 560,300 700,390 820,280 1000,370 1000,${H} 0,${H}`, 'url(#mont1)', true)}
${montanha(`0,450 160,380 300,440 420,400 560,460 700,410 860,450 1000,420 1000,${H} 0,${H}`, 'url(#mont2)')}
<rect y="500" width="${W}" height="${H - 500}" fill="url(#lago)"/>
<g opacity=".35" transform="translate(0 1010) scale(1 -1)" filter="url(#borra)">${aurora}</g>
${Array.from({ length: 12 }, (_, i) => `<rect x="${60 + i * 80}" y="${520 + (i % 4) * 12}" width="${40 + (i % 3) * 20}" height="2" fill="#a7f3d0" opacity=".25"/>`).join('')}
${pinheiros}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 30}" fill="#34d399" opacity=".25" filter="url(#borra)"/>
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 8}" fill="none" stroke="url(#anel)" stroke-width="5"/>
${X(c.T2.aurora, tx, 150, { fonte: 'montserratBold', tam: 20, cor: '#a7f3d0', espaco: 5, max: 600 })}
${X(c.nomeL, tx, 230, { fonte: 'montserratBlack', tam: 62, cor: 'url(#txt)', max: 600, extra: 'filter="url(#glow)"' })}
${X(`${c.T2.auroraSub} ${c.grupoL}`, tx, 278, { fonte: 'montserrat', tam: 24, cor: '#e0f2fe', max: 600 })}
<rect x="${tx}" y="306" width="${medir('montserratBold', `${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, 18, 3) + 40}" height="46" rx="23" fill="#022c22" fill-opacity=".55" stroke="#6ee7b7" stroke-opacity=".7"/>
${X(`${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, tx + 20, 336, { fonte: 'montserratBold', tam: 18, cor: '#6ee7b7', espaco: 3 })}`;
    const defs = `
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020617"/><stop offset=".5" stop-color="#0b1f3a"/><stop offset="1" stop-color="#0e3a4a"/></linearGradient>
<linearGradient id="aV" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#34d399"/><stop offset=".5" stop-color="#10b981" stop-opacity=".6"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></linearGradient>
<linearGradient id="aC" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#67e8f9"/><stop offset=".6" stop-color="#22d3ee" stop-opacity=".5"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>
<linearGradient id="aR" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a3e635"/><stop offset=".4" stop-color="#c084fc" stop-opacity=".7"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/></linearGradient>
<linearGradient id="mont1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d5372"/><stop offset="1" stop-color="#0b2233"/></linearGradient>
<linearGradient id="mont2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14324a"/><stop offset="1" stop-color="#061520"/></linearGradient>
<linearGradient id="lago" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2a3a"/><stop offset="1" stop-color="#020617"/></linearGradient>
<linearGradient id="anel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ee7b7"/><stop offset=".5" stop-color="#67e8f9"/><stop offset="1" stop-color="#c084fc"/></linearGradient>
<linearGradient id="txt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ecfeff"/><stop offset=".6" stop-color="#a7f3d0"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>
<filter id="suave" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="borra" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feFlood flood-color="#34d399" flood-opacity=".55"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const av = await h.recortar(await h.fotoBase(c.foto, A, c.nome, '#0e7490'), A);
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: cx - A / 2, top: cy - A / 2 }]).png().toBuffer());
  },

  /* ===================== 29 — TERMINAL HACKER ===================== */
  29: async (c, h) => {
    const W = 1000, H = 560, A = 190, r = semente(29);
    const chars = '01アイウエオカキクケコサシスセソ<>/{}[]=+*#$%&ABCDEFX'.replace(/[^\x20-\x7e]/g, '');
    let chuva = '';
    for (let col = 0; col < 50; col++) {
      const x = col * 20 + 6, ini = r() * H, n = 6 + Math.floor(r() * 18);
      for (let i = 0; i < n; i++) {
        const y = (ini + i * 20) % (H + 40), ch = chars[Math.floor(r() * chars.length)];
        chuva += X(ch, x, y, { fonte: 'mono', tam: 16, cor: i === n - 1 ? '#d1fae5' : '#22c55e', extra: `opacity="${(0.12 + (i / n) * 0.55).toFixed(2)}"` });
      }
    }
    const tw = 640, th = 380, tx = 320, ty = 90;
    const user = c.nomeL.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 18) || 'membro';
    const linhas = [
      [`root@asta:~$ sudo ${c.T2.hack} ${user}`, '#e5e7eb'],
      [`[ OK ] verificando identidade........ feito`, '#86efac'],
      [`[ OK ] grupo: ${c.grupoL}`, '#86efac'],
      [`[ OK ] uid=${c.num}  data=${c.hoje}`, '#86efac'],
      [`[ !! ] ${c.T2.hackOk}`, '#fde047']
    ];
    const corpo = `
<rect width="${W}" height="${H}" fill="#020403"/>
${chuva}
<rect width="${W}" height="${H}" fill="url(#vinheta)"/>
<rect x="${tx}" y="${ty + 10}" width="${tw}" height="${th}" rx="14" fill="#000" opacity=".6" filter="url(#bl)"/>
<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="14" fill="#06120b" fill-opacity=".94" stroke="#22c55e" stroke-opacity=".6" stroke-width="1.5"/>
<path d="M${tx} ${ty + 14} Q${tx} ${ty} ${tx + 14} ${ty} H${tx + tw - 14} Q${tx + tw} ${ty} ${tx + tw} ${ty + 14} V${ty + 40} H${tx} Z" fill="#0d2416"/>
<circle cx="${tx + 24}" cy="${ty + 20}" r="7" fill="#ef4444"/><circle cx="${tx + 46}" cy="${ty + 20}" r="7" fill="#eab308"/><circle cx="${tx + 68}" cy="${ty + 20}" r="7" fill="#22c55e"/>
${X('asta@terminal — bash', tx + tw / 2, ty + 26, { fonte: 'mono', tam: 15, cor: '#86efac', ancora: 'middle' })}
${linhas.map(([t, cor], i) => X(t, tx + 22, ty + 78 + i * 30, { fonte: 'mono', tam: 17, cor, max: tw - 44 })).join('')}
${X('[', tx + 22, ty + 238, { fonte: 'mono', tam: 17, cor: '#86efac' })}
${Array.from({ length: 30 }, (_, i) => `<rect x="${tx + 38 + i * 15}" y="${ty + 224}" width="12" height="16" fill="#22c55e" opacity="${(0.55 + (i / 30) * 0.45).toFixed(2)}"/>`).join('')}
${X('] 100%', tx + 38 + 30 * 15 + 4, ty + 238, { fonte: 'mono', tam: 17, cor: '#86efac' })}
<line x1="${tx + 22}" y1="${ty + 262}" x2="${tx + tw - 22}" y2="${ty + 262}" stroke="#22c55e" stroke-opacity=".3" stroke-dasharray="4 4"/>
${X(c.T2.hackTopo || 'BEM-VINDO(A),', tx + 22, ty + 306, { fonte: 'mono', tam: 26, cor: '#bbf7d0', extra: 'filter="url(#glow)"' })}
${X(c.nomeL.toUpperCase(), tx + 22, ty + 346, { fonte: 'mono', tam: 34, cor: '#4ade80', max: tw - 80, extra: 'filter="url(#glow)"' })}
<rect x="${tx + 30 + Math.min(tw - 80, medir('mono', c.nomeL.toUpperCase(), 34))}" y="${ty + 320}" width="16" height="30" fill="#4ade80"/>
${Array.from({ length: Math.floor(H / 3) }, (_, i) => `<rect y="${i * 3}" width="${W}" height="1" fill="#000" opacity=".18"/>`).join('')}
<rect x="44" y="${H / 2 - A / 2 - 14}" width="${A + 28}" height="${A + 28}" fill="none" stroke="#22c55e" stroke-width="2" stroke-dasharray="14 6"/>
${X('ALVO: VERIFICADO', 58 + A / 2, H / 2 + A / 2 + 48, { fonte: 'mono', tam: 15, cor: '#4ade80', ancora: 'middle', espaco: 2 })}`;
    const defs = `
<radialGradient id="vinheta" cx=".5" cy=".5" r=".7"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
<filter id="bl"><feGaussianBlur stdDeviation="12"/></filter>
<filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    // foto verde (duotone) com linhas
    const fotoV = await sharp(await h.fotoBase(c.foto, A, c.nome, '#14532d')).resize(A, A).grayscale().linear(1.3, -20).tint({ r: 34, g: 197, b: 94 }).png().toBuffer();
    const linhasF = Buffer.from(svgDoc(A, A, Array.from({ length: A / 3 }, (_, i) => `<rect y="${i * 3}" width="${A}" height="1" fill="#000" opacity=".3"/>`).join('')));
    const av = await sharp(fotoV).composite([{ input: linhasF }]).png().toBuffer();
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: 58, top: Math.round(H / 2 - A / 2) }]).png().toBuffer());
  },

  /* ===================== 30 — ANO NOVO ===================== */
  30: async (c, h) => {
    const W = 1000, H = 580, A = 210, cx = 200, cy = 300, r = semente(30);
    const agora = new Date(); const ano = agora.getMonth() >= 10 ? agora.getFullYear() + 1 : agora.getFullYear();
    const fogo = (x, y, raio, cor, n = 28, sem = 1) => {
      const rr = semente(sem); let s = '';
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + rr() * 0.1, l = raio * (0.7 + rr() * 0.3);
        const x2 = x + l * Math.cos(a), y2 = y + l * Math.sin(a);
        s += `<line x1="${(x + l * 0.25 * Math.cos(a)).toFixed(1)}" y1="${(y + l * 0.25 * Math.sin(a)).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${cor}" stroke-width="2" stroke-linecap="round" opacity=".85"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.6" fill="#fff"/>`;
        if (i % 2) s += `<circle cx="${(x + l * 1.12 * Math.cos(a)).toFixed(1)}" cy="${(y + l * 1.12 * Math.sin(a) + 6).toFixed(1)}" r="1.6" fill="${cor}" opacity=".7"/>`;
      }
      return `<g filter="url(#glow)">${s}<circle cx="${x}" cy="${y}" r="5" fill="#fff"/></g>`;
    };
    let bokeh = '', confete = '';
    for (let i = 0; i < 26; i++) bokeh += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(8 + r() * 26).toFixed(0)}" fill="${['#fbbf24', '#fde68a', '#f472b6', '#fff'][i % 4]}" opacity="${(0.06 + r() * 0.14).toFixed(2)}"/>`;
    for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, rot = r() * 360; confete += i % 3 ? `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(4 + r() * 6).toFixed(0)}" height="${(10 + r() * 8).toFixed(0)}" fill="${['#fbbf24', '#f472b6', '#60a5fa', '#a3e635', '#fff'][i % 5]}" transform="rotate(${rot.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" opacity=".85"/>` : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3" fill="#fde68a" opacity=".9"/>`; }
    const tx = 400;
    const corpo = `
<rect width="${W}" height="${H}" fill="url(#ceu)"/>
<g filter="url(#borra)">${bokeh}</g>
${fogo(885, 105, 82, '#fbbf24', 32, 1)}${fogo(760, 490, 55, '#f472b6', 24, 2)}${fogo(940, 300, 60, '#60a5fa', 22, 3)}${fogo(90, 90, 55, '#a3e635', 22, 4)}${fogo(480, 470, 45, '#fde68a', 18, 5)}
<path d="M885 560 Q 880 380 885 200" stroke="#fbbf24" stroke-width="2" fill="none" opacity=".35" stroke-dasharray="2 8"/>
${confete}
<circle cx="${cx}" cy="${cy}" r="${A / 2 + 18}" fill="url(#ouro)"/><circle cx="${cx}" cy="${cy}" r="${A / 2 + 8}" fill="#0b1026"/>
${brilho(cx + A / 2 + 6, cy - A / 2 + 10, 16, '#fff')}${brilho(cx - A / 2 - 4, cy + A / 2 - 20, 10, '#fde68a')}
${X('Feliz Ano Novo', tx, 150, { fonte: 'vibes', tam: 64, cor: '#fde68a', max: 560, extra: 'filter="url(#glow)"' })}
${X(String(ano), W - 40, H - 30, { fonte: 'bebas', tam: 150, cor: 'none', ancora: 'end', contorno: 'url(#ouro)', grossura: 3, extra: 'opacity=".3"' })}
${X(c.T2.ano, tx, 200, { fonte: 'montserratBold', tam: 18, cor: '#fbcfe8', espaco: 4, max: 560 })}
${X(c.nomeL, tx, 280, { fonte: 'playfairBlack', tam: 60, cor: 'url(#ouroT)', max: 560, extra: 'filter="url(#sombra)"' })}
${X(`${c.T2.anoSub} ${c.grupoL}`, tx, 326, { fonte: 'montserrat', tam: 23, cor: '#f1f5f9', max: 560 })}
<rect x="${tx}" y="356" width="${medir('montserratBold', `${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, 18, 3) + 40}" height="46" rx="23" fill="url(#ouro)"/>
${X(`${c.registro ? 'REGISTRO' : 'MEMBRO'} Nº ${c.num}`, tx + 20, 386, { fonte: 'montserratBold', tam: 18, cor: '#1c1003', espaco: 3 })}`;
    const defs = `
<linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030712"/><stop offset=".6" stop-color="#111a3a"/><stop offset="1" stop-color="#2e1065"/></linearGradient>
<linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset=".4" stop-color="#fbbf24"/><stop offset=".6" stop-color="#b45309"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<linearGradient id="ouroT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbeb"/><stop offset=".5" stop-color="#fcd34d"/><stop offset=".55" stop-color="#d97706"/><stop offset="1" stop-color="#fde68a"/></linearGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="borra" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="sombra" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".6"/></filter>`;
    const av = await h.recortar(await h.fotoBase(c.foto, A, c.nome, '#b45309'), A);
    return h.jpg(await sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: cx - A / 2, top: cy - A / 2 }]).png().toBuffer());
  }
};
