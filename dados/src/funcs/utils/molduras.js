/**
 * ★彡 ASTA MD 彡★ — CATÁLOGO ÚNICO DE MOLDURAS (as mesmas 60 em todos os sistemas)
 *
 *   1–5   só a foto (com nome e número)          bvModelos.js
 *   6–10  cartões                                  bvModelos.js
 *   11–20 temáticos                                bvModelos.js
 *   21–30 super detalhados                         bvModelos2.js
 *   31–50 profissionais                            registroPro.js
 *   51–60 clássicos de registro                    registroGrupo.js
 *
 * Sistemas: boas-vindas ('bv'), saída ('saida'), registro no privado ('registro') e registro de grupo ('grupo').
 * Em toda moldura de pessoa aparece o NOME e, logo abaixo, o NÚMERO (telefone).
 *
 * gerarMoldura(n, { contexto, foto, nome, telefone, grupo, numero, bot, membros, admins, quem, data, codigo }) -> Buffer JPG
 */
import sharp from 'sharp';
import { comTelefone, formatarTelefone, texto as X } from './textoCurvas.js';

export const TOTAL = 60;
export const SECOES = [
  [1, 5, 'Só a foto'], [6, 10, 'Cartões'], [11, 20, 'Temáticos'], [21, 30, 'Super detalhados'], [31, 50, 'Profissionais'], [51, 60, 'Clássicos de registro']
];
let cache = null;
async function mods() {
  if (cache) return cache;
  const [BV, RP, RG] = await Promise.all([import('./bvModelos.js'), import('./registroPro.js'), import('./registroGrupo.js')]);
  cache = { BV, RP, RG };
  return cache;
}

/** lista: [{ n, nome, desc, secao }] */
export async function lista() {
  const { BV, RP, RG } = await mods();
  const out = [];
  for (let n = 1; n <= TOTAL; n++) {
    const m = n <= 30 ? BV.MODELOS_BV[n] : n <= 50 ? RP.MODELOS_PRO[n - 30] : RG.MODELOS_REG_GRUPO[n - 50];
    const desc = n <= 30 ? m?.desc : n <= 50 ? 'profissional: credencial, documento ou cartão' : 'clássico de registro com foto e ficha';
    out.push({ n, nome: m?.nome || `Modelo ${n}`, desc: desc || '', secao: SECOES.find(([a, b]) => n >= a && n <= b)?.[2] || '' });
  }
  return out;
}
export async function nomeModelo(n) { return (await lista()).find((x) => x.n === Number(n))?.nome || null; }
export const existe = (n) => Number.isInteger(Number(n)) && Number(n) >= 1 && Number(n) <= TOTAL;

/** gera a moldura n para o sistema pedido */
export async function gerarMoldura(n, d = {}) {
  n = Number(n) || 1;
  if (!existe(n)) n = 6;
  const ctx = d.contexto || 'bv';
  if (!d.data) d = { ...d, data: new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) };
  const pessoa = ctx !== 'grupo';
  // embaixo do nome: o telefone da pessoa; no registro de grupo, quantos membros o grupo tem
  const tel = pessoa ? formatarTelefone(d.telefone) : (d.membros ? `${d.membros} membros · ${d.admins || 0} adms` : '');
  const { BV, RP, RG } = await mods();
  return comTelefone(tel, async () => {
    if (n <= 30) {
      // nos modelos 1–30 o "grupo" do registro é o nome do bot; no registro de grupo o nome é o do grupo
      return BV.gerarModeloBV(n, {
        foto: d.foto, nome: d.nome, grupo: ctx === 'registro' || ctx === 'grupo' ? (d.bot || d.grupo) : d.grupo,
        numero: d.numero ?? (ctx === 'grupo' ? d.membros : 1), registro: ctx === 'registro' || ctx === 'grupo', saida: ctx === 'saida', grupoReg: ctx === 'grupo'
      });
    }
    if (n <= 50) {
      return RP.gerarRegistroPro(n - 30, {
        tipo: ctx === 'grupo' ? 'grupo' : 'user', contexto: ctx === 'grupo' ? 'registro' : ctx, foto: d.foto, nome: d.nome,
        numero: String(d.numero ?? '0001'), bot: ctx === 'bv' || ctx === 'saida' ? (d.grupo || d.bot) : (d.bot || 'ASTA MD'),
        membros: d.membros, admins: d.admins, quem: d.quem, data: d.data, codigo: d.codigo
      });
    }
    return RG.gerarRegistroGrupo(n - 50, ctx === 'grupo'
      ? { foto: d.foto, nome: d.nome, membros: d.membros, admins: d.admins, quem: d.quem, data: d.data, codigo: d.codigo, bot: d.bot }
      : { contexto: ctx, foto: d.foto, nome: d.nome, grupo: ctx === 'registro' ? (d.bot || d.grupo) : d.grupo, numero: d.numero, bot: d.bot || 'ASTA MD' });
  });
}

/** folha de prévia com vários modelos */
export async function folha(nums, d, titulo = '') {
  const cw = 360, ch = 240, gap = 18, cols = 3, topo = titulo ? 70 : 20;
  const linhasN = Math.ceil(nums.length / cols);
  const W = cols * cw + (cols + 1) * gap, H = topo + linhasN * (ch + 44) + gap;
  const comps = [];
  let svg = `<rect width="${W}" height="${H}" fill="#0f1115"/>${titulo ? X(titulo, W / 2, 46, { fonte: 'poppinsBold', tam: 28, cor: '#fff', ancora: 'middle', max: W - 40 }) : ''}`;
  const L = await lista();
  for (const [i, n] of nums.entries()) {
    const x = gap + (i % cols) * (cw + gap), y = topo + Math.floor(i / cols) * (ch + 44);
    try {
      const img = await gerarMoldura(n, d);
      comps.push({ input: await sharp(img).resize(cw, ch, { fit: 'contain', background: '#1b1e25' }).toBuffer(), left: x, top: y });
    } catch (e) { console.error('[MOLDURA prévia ' + n + ']', e.message); }
    svg += X(`${n} — ${L[n - 1]?.nome || ''}`, x + cw / 2, y + ch + 30, { fonte: 'poppinsSemi', tam: 18, cor: '#e5e7eb', ancora: 'middle', max: cw - 10 });
  }
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`)).composite(comps).jpeg({ quality: 84 }).toBuffer();
}
