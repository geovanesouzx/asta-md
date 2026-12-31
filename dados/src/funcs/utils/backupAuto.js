/**
 * ★彡 ASTA MD 彡★ — BACKUP AUTOMÁTICO DOS DADOS
 * Todo dia (e na primeira vez que o bot liga sem backup recente) copia os dados do bot
 * (economia, grupos, usuários, configurações dos sistemas…) para dados/backups-auto/<data>.
 * Fica fora da pasta database, então se ela for apagada os backups continuam lá.
 * Guarda os últimos N (padrão 7). Pelo painel dá para fazer um agora, ver e restaurar.
 * A sessão do WhatsApp (qr-code) NÃO entra: ela tem o backup próprio.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.resolve(__dirname, '..', '..', '..', 'database');
const DEST = path.resolve(__dirname, '..', '..', '..', 'backups-auto');
const F_CFG = path.join(DB, 'backup-auto.json');
const PULAR = new Set(['qr-code', 'qr-code-backup', 'backups-sessao', 'backups', 'logs', 'tmp', 'bin', 'cache-figurinhas', 'midias', 'media', 'downloads']);
const EXT = /\.(json|jsonl|txt)$/i, MAX_ARQ = 25 * 1024 * 1024;
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
export const cfg = () => ({ ligado: true, guardar: 7, hora: 4, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const c = { ...cfg(), ...p }; try { fs.writeFileSync(F_CFG, JSON.stringify(c)); } catch { } return c; }

function copiar(origem, destino, rel = '') {
  let n = 0, bytes = 0;
  let itens = []; try { itens = fs.readdirSync(path.join(origem, rel), { withFileTypes: true }); } catch { return { n, bytes }; }
  for (const it of itens) {
    const r = path.join(rel, it.name);
    if (it.isDirectory()) { if (!rel && PULAR.has(it.name)) continue; const s = copiar(origem, destino, r); n += s.n; bytes += s.bytes; continue; }
    if (!it.isFile() || !EXT.test(it.name) || /\.tmp$/.test(it.name)) continue;
    const src = path.join(origem, r); let st; try { st = fs.statSync(src); } catch { continue; }
    if (st.size > MAX_ARQ) continue;
    try { fs.mkdirSync(path.join(destino, rel), { recursive: true }); fs.copyFileSync(src, path.join(destino, r)); n++; bytes += st.size; } catch { }
  }
  return { n, bytes };
}
const nomeAgora = (motivo = '') => new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).replace(' ', '_').replace(/:/g, '').slice(0, 15) + (motivo ? '_' + motivo : '');

export function listar() {
  let l = []; try { l = fs.readdirSync(DEST, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name); } catch { }
  return l.sort().reverse().map(nome => { const info = lerJ(path.join(DEST, nome, '_backup.json'), {}); return { nome, t: info.t || 0, arquivos: info.arquivos || 0, bytes: info.bytes || 0, motivo: info.motivo || '' }; });
}
function limpar() {
  const c = cfg(); const l = listar().filter(b => !b.motivo || b.motivo === 'auto');
  for (const b of l.slice(Math.max(1, c.guardar))) { try { fs.rmSync(path.join(DEST, b.nome), { recursive: true, force: true }); } catch { } }
}
export function fazer(motivo = 'auto') {
  const nome = nomeAgora(motivo === 'auto' ? '' : motivo), dir = path.join(DEST, nome);
  fs.mkdirSync(dir, { recursive: true });
  const r = copiar(DB, dir);
  fs.writeFileSync(path.join(dir, '_backup.json'), JSON.stringify({ t: Date.now(), arquivos: r.n, bytes: r.bytes, motivo }));
  if (motivo === 'auto') { const c = cfg(); c.ultimo = Date.now(); salvarCfg(c); }
  limpar();
  return { nome, ...r };
}
/** restaura: antes guarda uma cópia do estado atual ("antes-de-restaurar"); só sobrescreve os arquivos que estão no backup */
export function restaurar(nome) {
  const dir = path.join(DEST, path.basename(String(nome || '')));
  if (!nome || !fs.existsSync(path.join(dir, '_backup.json'))) throw new Error('Backup não encontrado.');
  const seg = fazer('antes-de-restaurar');
  const r = copiar(dir, DB);
  try { fs.rmSync(path.join(DB, '_backup.json'), { force: true }); } catch { }
  return { restaurados: r.n - 1, copiaSeguranca: seg.nome };
}
export function apagar(nome) { const dir = path.join(DEST, path.basename(String(nome || ''))); if (!fs.existsSync(path.join(dir, '_backup.json'))) throw new Error('Backup não encontrado.'); fs.rmSync(dir, { recursive: true, force: true }); return true; }

export function iniciar() {
  if (global.__astaBackupAutoIniciado) return; global.__astaBackupAutoIniciado = true;
  const tique = () => {
    try {
      const c = cfg(); if (!c.ligado) return;
      const h = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
      const velho = !c.ultimo || Date.now() - c.ultimo > 26 * 36e5; // nunca fez ou passou mais de um dia
      const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
      const fezHoje = c.ultimo && new Date(c.ultimo).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) === hoje;
      if (velho || (!fezHoje && h >= c.hora)) { const r = fazer('auto'); console.log(`💾 Backup automático dos dados: ${r.n} arquivos (backups-auto/${r.nome})`); }
    } catch (e) { console.error('[BACKUP AUTO]', e.message); }
  };
  setTimeout(tique, 60e3).unref?.();
  const t = setInterval(tique, 30 * 60e3); t.unref?.();
}
