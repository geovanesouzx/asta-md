/**
 * ★彡 ASTA MD  彡★ — EDITOR DA ECONOMIA (pelo painel)
 * O dono muda salários dos empregos, cursos, preços da loja e prêmios sem mexer no código.
 * Fica tudo em database/economia/editor.json; o que não foi mudado usa o valor original.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as EMPG from './empregos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'editor.json');
const lerJ = () => { try { return JSON.parse(fs.readFileSync(F, 'utf-8')); } catch { return {}; } };
const ORIG = global.__astaEditorOrig || (global.__astaEditorOrig = {
  empregos: Object.fromEntries(Object.entries(EMPG.EMPREGOS).map(([k, j]) => [k, { min: j.min, max: j.max, nivel: j.nivel, cd: j.cd }])),
  cursos: Object.fromEntries(Object.entries(EMPG.CURSOS).map(([k, c]) => [k, { preco: c.preco, aulas: c.aulas, min: c.min ?? 10 }]))
});
export const PREMIOS = { diario: { nome: 'Prêmio diário (.diario)', v: 150 }, diarioStreak: { nome: 'Bônus por dia seguido', v: 10 }, diarioStreakMax: { nome: 'Bônus máximo da sequência', v: 300 } };
export const CAMPOS_EMPREGO = { min: 'Salário mínimo', max: 'Salário máximo', nivel: 'Nível exigido', cd: 'Descanso (min)' };
export function aplicar() {
  const o = lerJ();
  for (const [k, j] of Object.entries(EMPG.EMPREGOS)) { Object.assign(j, ORIG.empregos[k], o.empregos?.[k] || {}); j.oculto = o.empregos?.[k]?.ativo === false; delete j.ativo; }
  for (const [k, c] of Object.entries(EMPG.CURSOS)) Object.assign(c, ORIG.cursos[k], o.cursos?.[k] || {});
  return o;
}
export const premio = (k) => { const v = lerJ().premios?.[k]; return Number.isFinite(v) ? v : PREMIOS[k]?.v; };
function gravar(o) { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F + '.tmp', JSON.stringify(o, null, 2)); fs.renameSync(F + '.tmp', F); aplicar(); }
const num = (v, nome, min = 0, max = 1e15) => { const n = Number(String(v).replace(/\./g, '').replace(',', '.')); if (!Number.isFinite(n) || n < min || n > max) throw new Error(`${nome}: número inválido (de ${min} a ${max}).`); return n; };
/** secao: empregos | cursos | premios ; dados: campos */
export function salvar(secao, chave, dados) {
  const o = lerJ();
  if (secao === 'empregos') {
    if (!EMPG.EMPREGOS[chave]) throw new Error('Emprego não existe.');
    const x = o.empregos?.[chave] || {};
    for (const k of Object.keys(CAMPOS_EMPREGO)) if (k in dados) x[k] = num(dados[k], CAMPOS_EMPREGO[k], 0, k === 'cd' ? 1440 : 1e12);
    if ('ativo' in dados) x.ativo = !!dados.ativo;
    if ((x.min ?? ORIG.empregos[chave].min) > (x.max ?? ORIG.empregos[chave].max)) throw new Error('O mínimo não pode ser maior que o máximo.');
    (o.empregos = o.empregos || {})[chave] = x;
  } else if (secao === 'cursos') {
    if (!EMPG.CURSOS[chave]) throw new Error('Curso não existe.');
    const x = o.cursos?.[chave] || {};
    if ('preco' in dados) x.preco = num(dados.preco, 'Preço', 0, 1e12);
    if ('aulas' in dados) x.aulas = num(dados.aulas, 'Aulas', 1, 50);
    if ('min' in dados) x.min = num(dados.min, 'Minutos entre as aulas', 0, 1440);
    (o.cursos = o.cursos || {})[chave] = x;
  } else if (secao === 'premios') {
    if (!PREMIOS[chave]) throw new Error('Prêmio não existe.');
    (o.premios = o.premios || {})[chave] = num(dados.v, PREMIOS[chave].nome, 0, 1e12);
  } else throw new Error('Seção inválida.');
  gravar(o); return estado();
}
export function restaurar(secao, chave) { const o = lerJ(); if (chave) delete o[secao]?.[chave]; else delete o[secao]; gravar(o); return estado(); }
export function estado() {
  const o = aplicar();
  return {
    empregos: Object.entries(EMPG.EMPREGOS).map(([k, j]) => ({ k, nome: j.nome, emoji: j.emoji, area: EMPG.AREAS[j.area] || j.area, curso: j.curso, min: j.min, max: j.max, nivel: j.nivel, cd: j.cd, ativo: !j.oculto, mudado: !!o.empregos?.[k], orig: ORIG.empregos[k] })),
    cursos: Object.entries(EMPG.CURSOS).map(([k, c]) => ({ k, nome: c.nome, emoji: c.emoji, preco: c.preco, aulas: c.aulas, min: c.min ?? 10, mudado: !!o.cursos?.[k], orig: ORIG.cursos[k] })),
    premios: Object.entries(PREMIOS).map(([k, p]) => ({ k, nome: p.nome, v: premio(k), orig: p.v, mudado: Number.isFinite(o.premios?.[k]) }))
  };
}
aplicar();
