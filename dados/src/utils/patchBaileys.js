/**
 * ★彡 ASTA MD 彡★ — CORREÇÃO NO BAILEYS: MENSAGENS ATRASADAS TRAVANDO
 *
 * Quando o bot volta depois de muito tempo desligado, o Baileys processa as mensagens
 * atrasadas UMA POR VEZ. Se uma delas trava (fica esperando uma resposta do WhatsApp que não
 * vem), todas as outras param atrás dela e o WhatsApp não manda mais nada: o bot fica mudo.
 *
 * Esta correção põe um tempo máximo (15 s) em cada mensagem atrasada. Se passar disso, ela é
 * pulada (avisando o WhatsApp) e o resto continua. Roda no start.js ANTES de o bot carregar o
 * Baileys, e é refeita sozinha se o npm install apagar.
 */
import fs from 'fs';
import path from 'path';

const MARCA = '/* ASTA-PATCH-ATRASADAS */';

export function aplicarPatchBaileys(raiz = process.cwd(), log = console.log) {
  const base = path.join(raiz, 'node_modules', 'baileys', 'lib');
  const arqProc = path.join(base, 'Utils', 'offline-node-processor.js');
  const arqRecv = path.join(base, 'Socket', 'messages-recv.js');
  let feito = 0;
  try {
    let s = fs.readFileSync(arqProc, 'utf-8');
    if (!s.includes(MARCA)) {
      const alvo = 'await nodeProcessor(node).catch(err => deps.onUnexpectedError(err, `processing offline ${type}`));';
      if (s.includes(alvo)) {
        s = s.replace(alvo, `${MARCA}
                let __astaTimer;
                const __astaTravou = await Promise.race([
                    nodeProcessor(node).then(() => false, err => { deps.onUnexpectedError(err, \`processing offline \${type}\`); return false; }),
                    new Promise(resolve => { __astaTimer = setTimeout(() => resolve(true), deps.tempoMaximo || 15000); })
                ]);
                clearTimeout(__astaTimer);
                if (__astaTravou) {
                    try { console.log(\`⚠️ [ATRASADAS] uma mensagem antiga (\${type} de \${node?.attrs?.from || '?'}) travou por \${Math.round((deps.tempoMaximo || 15000) / 1000)}s — pulando para não parar as outras\`); } catch { }
                    try { await deps.pularNo?.(type, node); } catch { }
                }`);
        fs.writeFileSync(arqProc, s);
        feito++;
      } else log('⚠️ [patch] não reconheci o offline-node-processor do Baileys (versão diferente) — correção não aplicada');
    }
  } catch (e) { if (e.code !== 'ENOENT') log('⚠️ [patch] offline-node-processor:', e.message); }
  try {
    let s = fs.readFileSync(arqRecv, 'utf-8');
    if (!s.includes(MARCA)) {
      const alvo = 'yieldToEventLoop: () => new Promise(resolve => setImmediate(resolve))';
      if (s.includes(alvo)) {
        s = s.replace(alvo, `${alvo}, ${MARCA}
        tempoMaximo: 15000,
        pularNo: (type, node) => sendMessageAck(node, type === 'message' ? NACK_REASONS.UnhandledError : undefined)`);
        fs.writeFileSync(arqRecv, s);
        feito++;
      } else log('⚠️ [patch] não reconheci o messages-recv do Baileys (versão diferente) — correção não aplicada');
    }
  } catch (e) { if (e.code !== 'ENOENT') log('⚠️ [patch] messages-recv:', e.message); }
  if (feito) log('🩹 Correção das mensagens atrasadas aplicada no Baileys.');
  return feito;
}
