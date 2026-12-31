/**
 * ★彡 ASTA MD 彡★ — PAINEL WEB LIGADO POR PADRÃO
 * Liga o painel junto com o bot (não espera a 1ª mensagem) e mostra o link no terminal.
 * Porta e senha ficam em dados/database/painel.json (não some ao extrair um zip novo).
 * Só fica desligado se o dono mandar .painelweb off.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(AQUI, '..', '..');
const ARQ = path.resolve(SRC, '..', 'database', 'painel.json');
const CFG = process.env.CONFIG_PATH || path.join(SRC, 'config.json');
const ler = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return null; } };

export function lerPainel() {
  const p = ler(ARQ) || {};
  const c = ler(CFG) || {};
  // quem ligou pelo comando antigo: aproveita a porta/senha do config.json
  if (!p.token && c.painelToken) { p.token = c.painelToken; p.porta = Number(c.painelPorta) || p.porta; }
  if (!p.porta) p.porta = 3000;
  if (!p.token) p.token = crypto.randomBytes(12).toString('hex');
  return p;
}
export function gravarPainel(p) {
  try { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ, JSON.stringify(p, null, 2)); } catch (e) { console.error('[PAINEL]', e.message); }
}

/** liga o painel (uma vez). Se a porta estiver ocupada, tenta as próximas. */
export async function ligarPainelPadrao({ forcar = false } = {}) {
  if (global.__astaPainel && !forcar) return global.__astaPainel;
  if (global.__astaPainelLigando) return global.__astaPainelLigando;
  const p = lerPainel();
  if (p.desligado && !forcar) return null;
  global.__astaPainelLigando = (async () => {
    const { iniciarPainel } = await import('./servidor.js');
    let ultimoErro;
    for (let porta = p.porta; porta < p.porta + 6; porta++) {
      try {
        const srv = await iniciarPainel(porta, p.token);
        if (porta !== p.porta) console.log(`ℹ️ A porta ${p.porta} estava ocupada, o painel abriu na ${porta}.`);
        gravarPainel({ ...p, porta, desligado: false });
        global.__astaPainelLink = `http://localhost:${porta}/?t=${p.token}`;
        return srv;
      } catch (e) { ultimoErro = e; if (e?.code !== 'EADDRINUSE') break; }
    }
    console.error('[PAINEL] Não consegui abrir o painel web:', ultimoErro?.message || ultimoErro);
    return null;
  })().finally(() => { global.__astaPainelLigando = null; });
  return global.__astaPainelLigando;
}

export async function desligarPainel() {
  const p = lerPainel();
  gravarPainel({ ...p, desligado: true });
  const { iniciarPainel } = await import('./servidor.js');
  await iniciarPainel(0, null);
  global.__astaPainelLink = null;
}
