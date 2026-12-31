/**
 * ★彡 ASTA MD 彡★ — REGISTRO DE DIAGNÓSTICO
 * Guarda em arquivo (um por dia, apaga os com mais de 7 dias):
 *   dados/database/diagnostico/AAAA-MM-DD.log
 *   - erros do bot (tudo que vai para console.error)
 *   - respostas que FALHARAM ou DEMORARAM para sair (sendMessage)
 *   - quedas e reconexões
 * Serve para descobrir por que o bot "recebe mas não responde" sem precisar ficar olhando o terminal.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PASTA = path.resolve(__dirname, '..', '..', 'database', 'diagnostico');
let limpou = false;

const dia = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const hora = () => new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false });

export function diag(tipo, texto) {
  try {
    fs.mkdirSync(PASTA, { recursive: true });
    fs.appendFileSync(path.join(PASTA, `${dia()}.log`), `[${hora()}] ${tipo} | ${String(texto).replace(/\s+/g, ' ').slice(0, 900)}\n`);
    if (!limpou) {
      limpou = true;
      const limite = Date.now() - 7 * 864e5;
      for (const f of fs.readdirSync(PASTA)) { try { const p = path.join(PASTA, f); if (fs.statSync(p).mtimeMs < limite) fs.unlinkSync(p); } catch { } }
    }
  } catch { }
}

/** envolve o sendMessage: registra falhas e envios lentos (o envio continua igual) */
export function vigiarEnvio(sock) {
  if (!sock || sock.__astaDiagEnvio || typeof sock.sendMessage !== 'function') return sock;
  const original = sock.sendMessage.bind(sock);
  sock.__astaDiagEnvio = true;
  global.__astaEnvio = global.__astaEnvio || { ok: 0, falhou: 0, lento: 0, ultimoOk: 0, ultimaFalha: null };
  sock.sendMessage = async (jid, content, opts) => {
    // conta RESTRITA pelo WhatsApp: não tenta enviar (cada tentativa recusada pode aumentar a restrição)
    const rz = global.__astaRestricao;
    if (rz?.isActive && global.__astaPausarNaRestricao !== false) {
      const fim = rz.timeEnforcementEnds ? new Date(rz.timeEnforcementEnds).getTime() : 0;
      if (!fim || Date.now() < fim) {
        global.__astaEnvio.pausados = (global.__astaEnvio.pausados || 0) + 1;
        if (global.__astaEnvio.pausados === 1 || global.__astaEnvio.pausados % 50 === 0) diag('PAUSADO', `${global.__astaEnvio.pausados} resposta(s) não enviadas porque a conta está restrita`);
        return { key: { remoteJid: jid, fromMe: true, id: 'PAUSADO-RESTRICAO' }, status: 0 };
      }
      rz.isActive = false; // passou do fim: volta a enviar
      diag('RESTRIÇÃO', 'terminou — voltando a responder');
      console.log('\x1b[32m✅ A restrição do WhatsApp terminou. O bot voltou a responder.\x1b[0m');
    }
    const t0 = Date.now();
    const tipo = content && typeof content === 'object' ? (Object.keys(content).find(k => !['mentions', 'contextInfo', 'quoted'].includes(k)) || '?') : '?';
    const aviso = setTimeout(() => { global.__astaEnvio.lento++; diag('ENVIO LENTO', `${tipo} para ${jid} ainda não saiu depois de 20s`); }, 20_000);
    aviso.unref?.();
    try {
      const r = await original(jid, content, opts);
      global.__astaEnvio.ok++; global.__astaEnvio.ultimoOk = Date.now();
      const ms = Date.now() - t0;
      if (ms > 8000) diag('ENVIO DEMORADO', `${tipo} para ${jid} levou ${Math.round(ms / 1000)}s`);
      return r;
    } catch (e) {
      global.__astaEnvio.falhou++; global.__astaEnvio.ultimaFalha = { em: Date.now(), msg: String(e?.message || e) };
      diag('ENVIO FALHOU', `${tipo} para ${jid}: ${e?.message || e}${e?.output?.statusCode ? ` (código ${e.output.statusCode})` : ''}${e?.data ? ` ${JSON.stringify(e.data).slice(0, 200)}` : ''}`);
      throw e;
    } finally { clearTimeout(aviso); }
  };
  return sock;
}

/* ---------- recusas de entrega e restrição da conta ---------- */
const CODIGOS = {
  '463': 'conta do bot RESTRITA pelo WhatsApp (não pode iniciar conversas) ou falta o token de privacidade do contato',
  '479': 'o servidor recusou a mensagem (sessão do aparelho velha ou endereço errado)',
  '421': 'o servidor recusou (limite de envio / spam)',
  '403': 'proibido (o bot saiu ou foi removido do grupo / bloqueado)',
  '404': 'destino não existe',
  '406': 'mensagem inválida',
  '500': 'erro interno do WhatsApp'
};
export const significadoCodigo = (c) => CODIGOS[String(c)] || 'recusada pelo WhatsApp';
const avisados = new Map();

/** escuta as recusas (o envio "dá certo" mas o WhatsApp devolve um erro depois) e a restrição da conta */
export function vigiarEntrega(sock) {
  if (!sock?.ev || sock.__astaDiagEntrega) return;
  sock.__astaDiagEntrega = true;
  global.__astaEnvio = global.__astaEnvio || { ok: 0, falhou: 0, lento: 0, ultimoOk: 0, ultimaFalha: null };
  sock.ev.on('messages.update', (ups) => {
    for (const u of ups || []) {
      if (u?.update?.status !== 0 || !u.key?.fromMe) continue; // 0 = ERROR
      const cod = String(u.update.messageStubParameters?.[0] ?? '?');
      global.__astaEnvio.recusadas = (global.__astaEnvio.recusadas || 0) + 1;
      global.__astaEnvio.ultimaRecusa = { em: Date.now(), cod, jid: u.key.remoteJid };
      diag('RECUSADA', `código ${cod} (${significadoCodigo(cod)}) — para ${u.key.remoteJid}`);
      if (cod === '463' && !global.__astaRestricao?.isActive && Date.now() - (global.__astaConsultou463 || 0) > 120_000) { global.__astaConsultou463 = Date.now(); consultarConta(sock).catch(() => { }); }
      if (Date.now() - (avisados.get(cod) || 0) > 60_000) {
        avisados.set(cod, Date.now());
        console.log(`\x1b[31m⛔ O WhatsApp RECUSOU uma resposta do bot — código ${cod}: ${significadoCodigo(cod)}\x1b[0m`);
      }
    }
  });
  sock.ev.on('connection.update', (up) => {
    if (up?.reachoutTimeLock) mostrarRestricao(up.reachoutTimeLock);
  });
}
export function mostrarRestricao(r) {
  global.__astaRestricao = { ...r, consultado: Date.now() };
  if (r?.isActive) {
    // quando a restrição acabar, confere de novo com o WhatsApp
    try {
      const fimMs = r.timeEnforcementEnds ? new Date(r.timeEnforcementEnds).getTime() : Date.now() + 3600_000;
      clearTimeout(global.__astaRestricaoTimer);
      global.__astaRestricaoTimer = setTimeout(() => { const sk = global.__astaSockDiag; if (sk) consultarConta(sk).catch(() => { }); }, Math.min(Math.max(60_000, fimMs - Date.now() + 30_000), 2 ** 31 - 1));
      global.__astaRestricaoTimer.unref?.();
    } catch { }
    const ate = r.timeEnforcementEnds ? new Date(r.timeEnforcementEnds).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : 'sem data';
    console.log(`\x1b[41m\x1b[37m ⛔ A CONTA DO BOT ESTÁ RESTRITA PELO WHATSAPP até ${ate} (${r.enforcementType || 'padrão'}). \x1b[0m`);
    console.log(`\x1b[33m⏸️  Até lá o bot NÃO tenta responder (cada tentativa recusada pode aumentar a restrição). Ele volta sozinho quando acabar. Evite transmissões e divulgações nesse período.\x1b[0m`);
    diag('RESTRIÇÃO', `conta restrita até ${ate} — tipo ${r.enforcementType}`);
  } else diag('RESTRIÇÃO', 'conta sem restrição de envio (consulta ao WhatsApp)');
}
/** pergunta ao WhatsApp se a conta está restrita e o limite de conversas novas */
export async function consultarConta(sock) {
  global.__astaSockDiag = sock;
  const out = {};
  try { if (typeof sock?.fetchAccountReachoutTimelock === 'function') { out.restricao = await sock.fetchAccountReachoutTimelock(); if (!sock.__astaDiagEntrega) mostrarRestricao(out.restricao); } /* com vigiarEntrega, o próprio evento já mostra */ } catch (e) { out.erroRestricao = e?.message; diag('RESTRIÇÃO', `não consegui consultar: ${e?.message}`); }
  try { if (typeof sock?.fetchNewChatMessageCap === 'function') { out.limite = await sock.fetchNewChatMessageCap(); diag('LIMITE CONVERSAS NOVAS', JSON.stringify(out.limite).slice(0, 300)); } } catch (e) { out.erroLimite = e?.message; }
  global.__astaConta = { ...out, em: Date.now() };
  return out;
}
