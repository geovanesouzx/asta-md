/**
 * ★彡 ASTA MD 彡★ — EMPRESAS PARA DOAÇÃO (v10.86)
 * O dono cria empresas prontas (tipo, nome, nível, caixa, quantas unidades) no painel e divulga nos grupos
 * que escolher. A mensagem tem o botão "🎁 Obter empresa": quem toca leva na hora (até 5 empresas por pessoa).
 * Cada unidade vai para uma pessoa só; acabou, a doação fecha sozinha.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as EMP from './empresas.js';
import * as ECO from './economiaPro.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const F = path.resolve(__dirname, '..', '..', '..', 'database', 'economia', 'doacoes-empresa.json');
const ler = () => { try { return JSON.parse(fs.readFileSync(F, 'utf-8')); } catch { return { lista: [] }; } };
const gravar = (d) => { try { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify(d, null, 1)); } catch { } };
const novoCod = () => Math.random().toString(36).slice(2, 6).toUpperCase();

export const lista = () => (ler().lista || []).sort((a, b) => b.t - a.t);
export const abertas = () => lista().filter(d => d.status === 'aberta' && d.restam > 0);
export const achar = (cod) => (ler().lista || []).find(d => d.cod === String(cod || '').toUpperCase());

export function criar({ tipo, nome, nivel = 1, caixa = 0, quantidade = 1, soSemEmpresa = false, mensagem = '' }) {
  if (!EMP.TIPOS[tipo]) throw new Error('Escolha o tipo da empresa.');
  nome = String(nome || '').trim().slice(0, 40) || EMP.TIPOS[tipo].nome;
  const q = Math.min(500, Math.max(1, Math.floor(Number(quantidade) || 1)));
  const d = ler(); d.lista = d.lista || [];
  const x = { cod: novoCod(), tipo, nome, nivel: Math.min(EMP.NIVEL_MAX, Math.max(1, Math.floor(Number(nivel) || 1))), caixa: Math.max(0, Math.floor(ECO.lerValor(String(caixa || 0), 0) || 0)), quantidade: q, restam: q, soSemEmpresa: soSemEmpresa === true, mensagem: String(mensagem || '').slice(0, 300), t: Date.now(), status: 'aberta', ganhadores: [], divulgadoEm: [] };
  d.lista.push(x); d.lista = d.lista.slice(-300); gravar(d); return x;
}
export function editar(cod, campos = {}) {
  const d = ler(); const x = (d.lista || []).find(z => z.cod === cod); if (!x) throw new Error('Doação não encontrada.');
  if (campos.nome != null) x.nome = String(campos.nome).trim().slice(0, 40) || x.nome;
  if (campos.tipo != null && EMP.TIPOS[campos.tipo]) x.tipo = campos.tipo;
  if (campos.nivel != null) x.nivel = Math.min(EMP.NIVEL_MAX, Math.max(1, Math.floor(Number(campos.nivel) || 1)));
  if (campos.caixa != null) x.caixa = Math.max(0, Math.floor(ECO.lerValor(String(campos.caixa), 0) || 0));
  if (campos.quantidade != null) { const q = Math.max(x.quantidade - x.restam, Math.min(500, Math.floor(Number(campos.quantidade) || 1))); x.restam = q - (x.quantidade - x.restam); x.quantidade = q; if (x.restam > 0 && x.status === 'esgotada') x.status = 'aberta'; }
  if (campos.mensagem != null) x.mensagem = String(campos.mensagem).slice(0, 300);
  if (campos.soSemEmpresa != null) x.soSemEmpresa = !!campos.soSemEmpresa;
  gravar(d); return x;
}
export function cancelar(cod) { const d = ler(); const x = (d.lista || []).find(z => z.cod === cod); if (!x) throw new Error('Doação não encontrada.'); x.status = 'cancelada'; gravar(d); return x; }
export function marcarDivulgada(cod, gids) { const d = ler(); const x = (d.lista || []).find(z => z.cod === cod); if (!x) return; x.divulgadoEm = [...new Set([...(x.divulgadoEm || []), ...gids])].slice(-200); x.ultimaDivulgacao = Date.now(); gravar(d); }

/** a pessoa toca em "Obter empresa" */
export function obter(econ, cod, id) {
  const d = ler(); const x = (d.lista || []).find(z => z.cod === String(cod || '').toUpperCase());
  if (!x) throw new Error('Essa doação não existe mais.');
  if (x.status === 'cancelada') throw new Error('Essa doação foi cancelada pelo dono do bot.');
  if (!(x.restam > 0) || x.status !== 'aberta') throw new Error('Acabou! Alguém já pegou todas as empresas dessa doação.');
  if ((x.ganhadores || []).some(g => g.id === id)) throw new Error('Você já pegou uma empresa dessa doação.');
  econ.users = econ.users || {}; const u = econ.users[id] || (econ.users[id] = { wallet: 0, bank: 0 });
  const tem = EMP.todasDe(u).length;
  if (x.soSemEmpresa && tem > 0) throw new Error('Essa doação é só para quem ainda não tem empresa.');
  if (tem >= EMP.MAX_EMPRESAS) throw new Error(`Você já tem ${EMP.MAX_EMPRESAS} empresas (o máximo).`);
  const e = { tipo: x.tipo, nome: x.nome, nivel: x.nivel, desde: Date.now(), ultimo: Date.now(), caixa: x.caixa || 0, funcionarios: [], investido: EMP.custo(x.tipo), coletado: 0, criadaPeloDono: true, doacao: x.cod };
  if (EMP.ehBanco(e)) EMP.atualizarBanco(e);
  if (!u.empresa) u.empresa = e; else { e.__extra = true; u.empresasExtra = [...(u.empresasExtra || []), e]; }
  x.restam -= 1; x.ganhadores = [...(x.ganhadores || []), { id, t: Date.now() }]; if (x.restam <= 0) x.status = 'esgotada';
  gravar(d); return { x, e, extra: !!e.__extra };
}
export const nomeTipo = (k) => `${EMP.TIPOS[k]?.emoji || '🏢'} ${EMP.TIPOS[k]?.nome || k}`;
export function textoDivulgacao(x, nomeBot = 'ASTA MD') {
  const lh = (() => { try { return EMP.lucroHora({ tipo: x.tipo, nivel: x.nivel }); } catch { return 0; } })();
  return `🎁 *EMPRESA DE GRAÇA!*\n\nO dono do ${nomeBot} está doando:\n\n${nomeTipo(x.tipo)} *${x.nome}*\n⭐ Nível ${x.nivel}${lh ? ` · lucra ~${ECO.abrev(lh)}/h` : ''}${x.caixa ? `\n💰 Já vem com ${ECO.fmt(x.caixa)} no caixa` : ''}\n📦 ${x.restam} de ${x.quantidade} disponível(is)${x.soSemEmpresa ? '\n👤 Só para quem ainda *não tem empresa*' : ''}${x.mensagem ? `\n\n💬 ${x.mensagem}` : ''}\n\n👇 *Toque em "Obter empresa"* — quem chegar primeiro leva!`;
}
