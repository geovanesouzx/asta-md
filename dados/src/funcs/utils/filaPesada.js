/**
 * ★彡 ASTA MD 彡★ — FILA DOS COMANDOS PESADOS + LIMPEZA DE ARQUIVOS TEMPORÁRIOS
 *
 * Figurinhas, downloads, efeitos e edições usam muito o PC (ffmpeg, sharp...).
 * Se 10 pessoas pedirem ao mesmo tempo, o bot travava. Agora só rodam
 * MAX_JUNTOS por vez; os outros esperam na fila e recebem "⏳ na fila".
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const MAX_JUNTOS = 2;
const TEMPO_MAX_VAGA = 5 * 60_000; // um comando travado libera a vaga sozinho depois de 5 min

const F = global.__astaFila || (global.__astaFila = { rodando: 0, espera: [], feitos: 0, maiorFila: 0, limpos: 0, ultimaLimpeza: 0 });

const maxAgora = () => (global.__astaEconomia ? 1 : MAX_JUNTOS);
function proximo() {
  while (F.rodando < maxAgora() && F.espera.length) { F.rodando++; F.espera.shift()(); }
}

/**
 * Pega uma vaga. Devolve { liberar, esperou, posicao }.
 * aoEntrarNaFila(posicao) é chamado só se precisar esperar (para avisar o usuário).
 */
export async function pegarVaga(aoEntrarNaFila) {
  let posicao = 0;
  if (F.rodando >= maxAgora()) {
    posicao = F.espera.length + 1;
    F.maiorFila = Math.max(F.maiorFila, posicao);
    const vez = new Promise(r => F.espera.push(r));
    try { await aoEntrarNaFila?.(posicao); } catch { }
    await vez;
  } else F.rodando++;
  let solto = false;
  const liberar = () => { if (solto) return; solto = true; clearTimeout(t); F.rodando = Math.max(0, F.rodando - 1); F.feitos++; proximo(); };
  const t = setTimeout(liberar, TEMPO_MAX_VAGA);
  t.unref?.();
  return { liberar, esperou: posicao > 0, posicao };
}

export function estadoFila() {
  return { rodando: F.rodando, esperando: F.espera.length, max: maxAgora(), feitos: F.feitos, maiorFila: F.maiorFila, limpos: F.limpos, ultimaLimpeza: F.ultimaLimpeza };
}

/* ---------------- LIMPEZA DE TEMPORÁRIOS ---------------- */
const PASTAS_TEMP = [
  path.join(AQUI, '..', '..', '..', 'database', 'tmp'), // dados/database/tmp
  path.join(os.tmpdir(), 'asta-fx'),
];
const IDADE_MAX = 60 * 60_000; // apaga o que tem mais de 1 hora

export function limparTemporarios() {
  let apagados = 0, bytes = 0;
  const agora = Date.now();
  const varrer = (dir, nivel = 0) => {
    let itens = [];
    try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const it of itens) {
      const p = path.join(dir, it.name);
      try {
        const st = fs.statSync(p);
        if (it.isDirectory()) {
          if (nivel < 3) varrer(p, nivel + 1);
          if (agora - st.mtimeMs > IDADE_MAX) { try { fs.rmdirSync(p); } catch { } } // só apaga se ficou vazia
        } else if (agora - st.mtimeMs > IDADE_MAX) { fs.unlinkSync(p); apagados++; bytes += st.size; }
      } catch { }
    }
  };
  for (const d of PASTAS_TEMP) varrer(d);
  // sobras de gravação interrompida (arquivo.json.tmp) dentro do banco de dados
  const banco = path.join(AQUI, '..', '..', '..', 'database');
  const sobras = (dir, nivel = 0) => {
    let itens = [];
    try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const it of itens) {
      const p = path.join(dir, it.name);
      if (it.isDirectory()) { if (nivel < 3 && !/^(qr-code|qr-code-backup|tmp)$/.test(it.name)) sobras(p, nivel + 1); continue; }
      if (!/\.json\.tmp$/.test(it.name)) continue;
      try { const st = fs.statSync(p); if (agora - st.mtimeMs > IDADE_MAX) { fs.unlinkSync(p); apagados++; bytes += st.size; } } catch { }
    }
  };
  sobras(banco);
  F.limpos += apagados; F.ultimaLimpeza = agora;
  if (apagados) console.log(`🧹 Limpeza: ${apagados} arquivo(s) temporário(s) apagado(s) (${(bytes / 1048576).toFixed(1)} MB)`);
  return { apagados, bytes };
}

if (!global.__astaLimpezaTimer) {
  global.__astaLimpezaTimer = setInterval(() => { try { limparTemporarios(); } catch { } }, 30 * 60_000);
  global.__astaLimpezaTimer.unref?.();
  setTimeout(() => { try { limparTemporarios(); } catch { } }, 60_000).unref?.();
}
