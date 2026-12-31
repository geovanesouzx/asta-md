/**
 * ★彡 ASTA MD 彡★ — REGISTRO DE GRUPOS
 *   • termos de uso que o adm precisa aceitar
 *   • 10 modelos de imagem do "certificado" do grupo registrado
 */
import sharp from 'sharp';
import { texto as X, medir, registrarNome } from './textoCurvas.js';

export const TERMOS_GRUPO = (nomebot, prefix) => `📜 *TERMOS DE USO — ${nomebot}*

Para usar o bot neste grupo, um administrador precisa aceitar:

*1. Responsabilidade*
Os administradores do grupo são responsáveis pelo uso do bot aqui dentro.

*2. Uso proibido*
É proibido usar o bot para spam, golpes, divulgação de conteúdo ilegal, assédio, ataques a outros grupos ou qualquer coisa que viole os Termos do WhatsApp.

*3. Dados guardados*
O bot guarda apenas o necessário para funcionar: ID e nome do grupo, quem registrou, data do registro e as configurações do grupo. O dono do bot recebe um aviso com essas informações e o link do grupo.

*4. Funcionamento*
O bot é oferecido "como está": pode ficar fora do ar, ser atualizado ou ter funções alteradas sem aviso.

*5. Remoção*
O dono do bot pode cancelar o registro e retirar o bot do grupo a qualquer momento, principalmente se estes termos forem descumpridos.

*6. Cancelamento*
Os administradores podem cancelar o registro quando quiserem com ${prefix}desregistrargp.

Ao tocar em *✅ ACEITO OS TERMOS*, você confirma que é administrador e concorda com tudo acima.`;

const svgDoc = (W, H, corpo, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${corpo}</svg>`;
const limpar = (t, n = 40) => String(t ?? '').replace(/[\u0000-\u001f]/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1D400}-\u{1D7FF}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const estrela = (cx, cy, r1, r2, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = (-90 + i * 180 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const semente = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

async function fotoForma(foto, tam, nome, cor, forma) {
  let base = null;
  if (foto) { try { base = await sharp(foto).resize(tam, tam, { fit: 'cover' }).png().toBuffer(); } catch { } }
  if (!base) {
    const ini = limpar(nome, 30).split(' ').filter(p => /\p{L}/u.test(p)).slice(0, 2).map(p => (p.match(/\p{L}/u)?.[0] || '')).join('').toUpperCase() || 'G';
    base = await sharp(Buffer.from(svgDoc(tam, tam, `<rect width="${tam}" height="${tam}" fill="${cor}"/>${X(ini, tam / 2, tam * 0.65, { fonte: 'montserratBlack', tam: tam * 0.4, cor: '#fff', ancora: 'middle' })}`))).png().toBuffer();
  }
  const mask = forma === 'circulo' ? `<circle cx="${tam / 2}" cy="${tam / 2}" r="${tam / 2}" fill="#fff"/>` : `<rect width="${tam}" height="${tam}" rx="${forma === 'quadrado' ? 8 : tam * 0.16}" fill="#fff"/>`;
  return sharp(base).composite([{ input: Buffer.from(svgDoc(tam, tam, mask)), blend: 'dest-in' }]).png().toBuffer();
}

/* Cada tema: fundo, cores, fontes, forma da foto e enfeites próprios */
const TEMAS = {
  1: { nome: 'Certificado', fundo: '#f5ecd7', fundo2: '#e9dcbc', tit: '#7c2d12', txt: '#3f2a14', rot: '#92400e', destaque: '#b45309', fonteT: 'cinzelBlack', fonteN: 'playfairBlack', forma: 'circulo', titulo: 'CERTIFICADO DE REGISTRO',
    enfeite: (W, H) => `<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="#b45309" stroke-width="4"/><rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="#b45309" stroke-width="1.5"/>
<g transform="translate(${W - 130} ${H - 140})"><polygon points="${estrela(60, 60, 62, 50, 16)}" fill="#b91c1c"/><circle cx="60" cy="60" r="40" fill="#dc2626" stroke="#fde68a" stroke-width="3"/>${X('OK', 60, 72, { fonte: 'cinzelBlack', tam: 30, cor: '#fde68a', ancora: 'middle' })}<path d="M35 108 L25 150 L45 138 L55 156 L60 112Z M85 108 L95 150 L75 138 L65 156 L60 112Z" fill="#b91c1c"/></g>` },
  2: { nome: 'Carteirinha', fundo: '#1e3a8a', fundo2: '#2563eb', tit: '#fff', txt: '#fff', rot: '#bfdbfe', destaque: '#fde047', fonteT: 'montserratBlack', fonteN: 'poppinsBold', forma: 'quadrado', titulo: 'CARTEIRA DE GRUPO OFICIAL',
    enfeite: (W, H) => `<rect x="0" y="0" width="${W}" height="70" fill="#172554"/><rect x="${W - 170}" y="${H - 150}" width="110" height="80" rx="12" fill="#fbbf24"/><path d="M${W - 170} ${H - 110} h110 M${W - 115} ${H - 150} v80 M${W - 150} ${H - 130} h40 v40 h-40z" stroke="#b45309" stroke-width="2" fill="none"/>
${Array.from({ length: 12 }, (_, i) => `<circle cx="${80 + i * 80}" cy="${H - 20}" r="2" fill="#93c5fd"/>`).join('')}` },
  3: { nome: 'Selo Verificado', fundo: '#0f172a', fundo2: '#1e3a8a', tit: '#38bdf8', txt: '#f8fafc', rot: '#94a3b8', destaque: '#38bdf8', fonteT: 'poppinsBold', fonteN: 'poppinsBold', forma: 'circulo', titulo: 'GRUPO VERIFICADO',
    enfeite: (W, H) => `<g transform="translate(${W - 190} 50)"><polygon points="${estrela(70, 70, 70, 58, 12)}" fill="#0ea5e9"/><path d="M40 72 L62 94 L102 50" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<circle cx="${W - 60}" cy="${H - 40}" r="180" fill="#38bdf8" opacity=".06"/>` },
  4: { nome: 'Neon', fundo: '#05010f', fundo2: '#2e1065', tit: '#ff2a6d', txt: '#f7f7f7', rot: '#05d9e8', destaque: '#ff2a6d', fonteT: 'orbitronBlack', fonteN: 'orbitronBlack', forma: 'hex', titulo: 'GRUPO CONECTADO',
    enfeite: (W, H) => `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="6" fill="none" stroke="#05d9e8" stroke-width="2" opacity=".8"/>${Array.from({ length: Math.floor(H / 4) }, (_, i) => `<rect y="${i * 4}" width="${W}" height="1" fill="#05d9e8" opacity=".03"/>`).join('')}
${[[30, 30, 1, 1], [W - 30, 30, -1, 1], [30, H - 30, 1, -1], [W - 30, H - 30, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 40}V${y}H${x + sx * 40}" stroke="#ff2a6d" stroke-width="5" fill="none"/>`).join('')}` },
  5: { nome: 'Guilda RPG', fundo: '#2b1a0e', fundo2: '#5b3a1e', tit: '#fbbf24', txt: '#fef3c7', rot: '#d6a35c', destaque: '#fbbf24', fonteT: 'cinzelBlack', fonteN: 'cinzelBlack', forma: 'escudo', titulo: 'GUILDA REGISTRADA',
    enfeite: (W, H) => `${Array.from({ length: 9 }, (_, i) => `<rect x="0" y="${i * 72}" width="${W}" height="2" fill="#000" opacity=".25"/>`).join('')}<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="#d97706" stroke-width="5"/>
<g transform="translate(${W - 150} ${H - 160})" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"><line x1="10" y1="10" x2="110" y2="110"/><line x1="110" y1="10" x2="10" y2="110"/></g>` },
  6: { nome: 'Black & Gold', fundo: '#0a0a0a', fundo2: '#1c1917', tit: '#d4af37', txt: '#fafaf9', rot: '#a8a29e', destaque: '#d4af37', fonteT: 'playfairBlack', fonteN: 'playfairBlack', forma: 'circulo', titulo: 'MEMBRO PREMIUM',
    enfeite: (W, H) => `<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="#d4af37" stroke-width="2"/><path d="M${W / 2 - 80} 24 L${W / 2} 54 L${W / 2 + 80} 24" fill="none" stroke="#d4af37" stroke-width="2"/>
<path d="M0 ${H} L${W * 0.35} ${H} L${W * 0.25} ${H - 60}Z" fill="#d4af37" opacity=".15"/>` },
  7: { nome: 'Minimalista', fundo: '#ffffff', fundo2: '#f1f5f9', tit: '#0f172a', txt: '#0f172a', rot: '#64748b', destaque: '#6366f1', fonteT: 'montserratBlack', fonteN: 'montserratBlack', forma: 'redondo', titulo: 'GRUPO REGISTRADO',
    enfeite: (W, H) => `<rect x="0" y="0" width="12" height="${H}" fill="#6366f1"/><circle cx="${W - 70}" cy="70" r="26" fill="#6366f1"/><path d="M${W - 82} 70 L${W - 72} 80 L${W - 56} 60" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  8: { nome: 'Passaporte', fundo: '#14532d', fundo2: '#166534', tit: '#fde68a', txt: '#ecfdf5', rot: '#a7f3d0', destaque: '#fde68a', fonteT: 'cinzelBlack', fonteN: 'poppinsBold', forma: 'quadrado', titulo: 'PASSAPORTE DO GRUPO',
    enfeite: (W, H) => `<g transform="translate(${W - 230} ${H - 220}) rotate(-14 100 100)" opacity=".85"><circle cx="100" cy="100" r="88" fill="none" stroke="#f87171" stroke-width="6"/><circle cx="100" cy="100" r="70" fill="none" stroke="#f87171" stroke-width="2"/>${X('APROVADO', 100, 110, { fonte: 'bebas', tam: 38, cor: '#f87171', ancora: 'middle', espaco: 3 })}</g>
${Array.from({ length: 2 }, (_, i) => X('<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<', 40, H - 50 + i * 26, { fonte: 'mono', tam: 18, cor: '#a7f3d0', extra: 'opacity=".5"' })).join('')}` },
  9: { nome: 'Galáxia', fundo: '#020617', fundo2: '#4c1d95', tit: '#c4b5fd', txt: '#f5f3ff', rot: '#a5b4fc', destaque: '#fde68a', fonteT: 'montserratBlack', fonteN: 'montserratBlack', forma: 'circulo', titulo: 'NOVA ESTRELA NO UNIVERSO',
    enfeite: (W, H) => { const r = semente(9); let s = ''; for (let i = 0; i < 140; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(r() * 1.6 + 0.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`; return s + `<g transform="translate(${W - 110} ${H - 110})"><ellipse rx="90" ry="20" fill="none" stroke="#fde68a" stroke-width="4" opacity=".8" transform="rotate(-18)"/><circle r="48" fill="#f472b6"/></g>`; } },
  10: { nome: 'Ingresso', fundo: '#7c2d12', fundo2: '#c2410c', tit: '#fff7ed', txt: '#fff7ed', rot: '#fed7aa', destaque: '#fde047', fonteT: 'bebas', fonteN: 'bebas', forma: 'redondo', titulo: 'ACESSO LIBERADO',
    enfeite: (W, H) => `<line x1="${W - 200}" y1="30" x2="${W - 200}" y2="${H - 30}" stroke="#fed7aa" stroke-width="3" stroke-dasharray="10 8"/><circle cx="${W - 200}" cy="0" r="26" fill="#111"/><circle cx="${W - 200}" cy="${H}" r="26" fill="#111"/>
<g transform="translate(${W - 160} 90)">${Array.from({ length: 30 }, (_, i) => `<rect x="${i % 3 ? 0 : 0}" y="${i * 14}" width="${60 + (i * 7) % 40}" height="${(i * 5) % 3 + 3}" fill="#fff7ed" opacity=".85"/>`).join('')}</g>` }
};
export const MODELOS_REG_GRUPO = Object.fromEntries(Object.entries(TEMAS).map(([n, t]) => [n, { nome: t.nome }]));

// títulos quando a moldura é de uma PESSOA (boas-vindas, saída, registro no privado)
const TIT_PESSOA = {
  bv: ['CERTIFICADO DE BOAS-VINDAS', 'CARTEIRA DE NOVO MEMBRO', 'NOVO MEMBRO VERIFICADO', 'NOVO MEMBRO CONECTADO', 'NOVO AVENTUREIRO NA GUILDA', 'NOVO MEMBRO PREMIUM', 'BEM-VINDO(A)', 'PASSAPORTE DE ENTRADA', 'NOVA ESTRELA NO GRUPO', 'ENTRADA LIBERADA'],
  saida: ['CERTIFICADO DE DESPEDIDA', 'CARTEIRA DE EX-MEMBRO', 'MEMBRO SAIU', 'MEMBRO DESCONECTADO', 'AVENTUREIRO DEIXOU A GUILDA', 'ATÉ LOGO', 'ATÉ LOGO', 'PASSAPORTE DE SAÍDA', 'UMA ESTRELA PARTIU', 'SAÍDA DO GRUPO'],
  registro: ['CERTIFICADO DE REGISTRO', 'CARTEIRA DE MEMBRO OFICIAL', 'MEMBRO VERIFICADO', 'MEMBRO CONECTADO', 'AVENTUREIRO REGISTRADO', 'MEMBRO PREMIUM', 'MEMBRO REGISTRADO', 'PASSAPORTE DO MEMBRO', 'NOVA ESTRELA REGISTRADA', 'ACESSO LIBERADO']
};

/**
 * d = { foto, nome, membros, admins, quem, data, codigo }            → registro de GRUPO (como antes)
 * d = { contexto: 'bv'|'saida'|'registro', foto, nome, grupo, numero } → moldura de uma PESSOA
 */
export async function gerarRegistroGrupo(n, d) {
  const t = TEMAS[n] || TEMAS[1];
  const pessoa = ['bv', 'saida', 'registro'].includes(d.contexto);
  const W = 1000, H = 620, A = 230, fx = 70, fy = 175;
  const forma = t.forma === 'hex' || t.forma === 'escudo' ? 'redondo' : t.forma;
  const nomeG = limpar(d.nome, 40) || (pessoa ? (d.contexto === 'saida' ? 'Ex-membro' : d.contexto === 'bv' ? 'Novo membro' : 'Usuário') : 'Grupo');
  registrarNome(nomeG, nomeG.toUpperCase());
  const titulo = pessoa ? TIT_PESSOA[d.contexto][(Number(n) || 1) - 1] || t.titulo : t.titulo;
  const data = d.data || new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const codigo = d.codigo || String(Math.abs([...`${nomeG}${d.numero || ''}`].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7))).slice(0, 8).padStart(8, '0');
  const grupoL = limpar(d.grupo, 34) || 'o grupo';
  const linhas = !pessoa
    ? [['MEMBROS · ADMS', `${d.membros || 0} membros · ${d.admins || 0} adms`], ['REGISTRADO POR', d.quem], ['DATA DO REGISTRO', d.data], ['CÓDIGO', d.codigo]]
    : d.contexto === 'bv' ? [['GRUPO', grupoL], ['MEMBRO Nº', `#${d.numero || 1}`], ['DATA DE ENTRADA', data], ['CÓDIGO', codigo]]
      : d.contexto === 'saida' ? [['SAIU DE', grupoL], ['AGORA SOMOS', `${d.numero || 0} membros`], ['DATA DA SAÍDA', data], ['CÓDIGO', codigo]]
        : [['REGISTRADO NO', grupoL], ['Nº DE REGISTRO', `#${d.numero || 1}`], ['DATA DO REGISTRO', data], ['CÓDIGO', codigo]];
  const tx = 370, largura = (n === 10 ? W - 220 : W - 60) - tx;
  const linha = (y, rot, val) => `${X(rot, tx, y, { fonte: 'poppinsSemi', tam: 15, cor: t.rot, espaco: 2.5 })}${X(limpar(val, 34) || '-', tx, y + 29, { fonte: 'poppinsBold', tam: 23, cor: t.txt, max: largura })}`;
  const corNome = t.tit === '#fff' || t.tit === '#fff7ed' ? '#fff' : t.destaque;
  const corpo = `<rect width="${W}" height="${H}" fill="url(#bg)"/>${t.enfeite(W, H)}
<rect width="${W}" height="${H}" fill="url(#luz)"/>
${X(titulo, n === 2 ? 40 : W / 2, n === 2 ? 46 : 92, { fonte: t.fonteT, tam: n === 2 ? 26 : 36, cor: t.tit, ancora: n === 2 ? 'start' : 'middle', espaco: 3, max: W - 120 })}
${n === 2 ? '' : `<line x1="${W / 2 - 160}" y1="114" x2="${W / 2 + 160}" y2="114" stroke="${t.destaque}" stroke-width="2"/><circle cx="${W / 2}" cy="114" r="4" fill="${t.destaque}"/>`}
${X(nomeG, tx, 200, { fonte: t.fonteN, tam: 48, cor: corNome, max: largura })}
<rect x="${tx}" y="236" width="56" height="4" rx="2" fill="${t.destaque}" opacity=".9"/>
${linhas.map(([r, v], i) => linha(272 + i * 70, r, v)).join('\n')}
<circle cx="${fx + A / 2}" cy="${fy + A / 2}" r="${A / 2 + 34}" fill="${t.destaque}" opacity=".16" filter="url(#brilho)"/>
<rect x="${fx - 8}" y="${fy - 8}" width="${A + 16}" height="${A + 16}" rx="${t.forma === 'circulo' ? (A + 16) / 2 : t.forma === 'quadrado' ? 14 : 44}" fill="${t.destaque}"/>
${X(limpar(d.bot, 24) || 'ASTA MD', fx + A / 2, fy + A + 60, { fonte: 'poppinsSemi', tam: 18, cor: t.rot, ancora: 'middle', max: A + 40, espaco: 2 })}`;
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.fundo}"/><stop offset="1" stop-color="${t.fundo2}"/></linearGradient>
<radialGradient id="luz" cx=".22" cy=".45" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<filter id="brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>`;
  const av = await fotoForma(d.foto, A, nomeG, t.destaque, forma);
  return sharp(Buffer.from(svgDoc(W, H, corpo, defs))).composite([{ input: av, left: fx, top: fy }]).jpeg({ quality: 90 }).toBuffer();
}

/** Folha com a prévia de vários modelos. */
export async function folhaRegistroGrupo(nums, d, titulo = 'Modelos de registro do grupo') {
  const cw = 480, ch = Math.round(cw * 620 / 1000), gap = 24, cols = 2, rows = Math.ceil(nums.length / cols), topo = 70;
  const W = cols * cw + (cols + 1) * gap, H = topo + rows * (ch + 40 + gap) + gap;
  const comps = [];
  let txt = `<rect width="${W}" height="${H}" fill="#111827"/>${X(titulo, W / 2, 46, { fonte: 'poppinsBold', tam: 28, cor: '#fff', ancora: 'middle', max: W - 40 })}`;
  for (const [i, n] of nums.entries()) {
    const x = gap + (i % cols) * (cw + gap), y = topo + Math.floor(i / cols) * (ch + 40 + gap);
    comps.push({ input: await sharp(await gerarRegistroGrupo(n, d)).resize(cw, ch).toBuffer(), left: x, top: y });
    txt += X(`${n} — ${TEMAS[n].nome}`, x + cw / 2, y + ch + 28, { fonte: 'poppinsSemi', tam: 20, cor: '#e5e7eb', ancora: 'middle' });
  }
  return sharp(Buffer.from(svgDoc(W, H, txt))).composite(comps).jpeg({ quality: 85 }).toBuffer();
}
