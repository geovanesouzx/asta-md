/**
 * ★彡 ASTA MD 彡★ — VOLTAR UMA CÓPIA DA SESSÃO DO WHATSAPP
 *
 *   npm run restaurar-sessao        → mostra as cópias e volta a mais nova
 *   npm run restaurar-sessao -- 2   → volta a cópia número 2 da lista
 *
 * Use com o bot DESLIGADO, quando a sessão der erro e o bot pedir QR Code do nada.
 * (Se o aparelho foi desconectado pelo próprio WhatsApp, nenhuma cópia resolve: aí precisa escanear de novo.)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const DB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'database');
const SESSAO = path.join(DB, 'qr-code');
const cands = [];
for (const pasta of ['backups-sessao', 'qr-code-backup']) {
  const raiz = path.join(DB, pasta);
  let nomes = []; try { nomes = fs.readdirSync(raiz); } catch { }
  for (const n of nomes) {
    try { const st = fs.statSync(path.join(raiz, n, 'creds.json')); if (st.size > 0) cands.push({ p: path.join(raiz, n), nome: `${pasta}/${n}`, t: st.mtimeMs }); } catch { }
  }
}
cands.sort((a, b) => b.t - a.t);
if (!cands.length) { console.log('❌ Não achei nenhuma cópia da sessão em dados/database/backups-sessao nem qr-code-backup.'); process.exit(1); }

console.log('\n💾 Cópias da sessão encontradas (mais nova primeiro):');
cands.forEach((c, i) => console.log(`   ${i + 1}. ${c.nome}  —  ${new Date(c.t).toLocaleString('pt-BR')}`));
const n = Math.max(1, Math.min(cands.length, parseInt(process.argv[2]) || 1));
const esc = cands[n - 1];

if (fs.existsSync(SESSAO)) {
  const guarda = path.join(DB, `qr-code-antes-de-restaurar-${Date.now()}`);
  fs.renameSync(SESSAO, guarda);
  console.log(`\n📦 A sessão atual foi guardada em: database/${path.basename(guarda)}`);
}
fs.cpSync(esc.p, SESSAO, { recursive: true });
console.log(`✅ Voltei a cópia ${n} (${esc.nome}). Agora ligue o bot normalmente (npm start).\n`);
