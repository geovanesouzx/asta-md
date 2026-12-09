/**
 * Gera a versão PÚBLICA do config.json (para o GitHub), sem mexer no seu config.json.
 * Uso: node dados/src/.scripts/configPublico.js <arquivo de saída>
 * Tira a apikey e o token do painel e desliga opções pessoais.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const saida = process.argv[2];
if (!saida) { console.error('Informe o arquivo de saída.'); process.exit(2); }
const c = JSON.parse(fs.readFileSync(path.join(AQUI, '..', 'config.json'), 'utf-8'));
c.apikey_vex = '';
c.registroPv = false;
c.botoesBotNode = false;
c.registroGrupo = false;
c.registroGrupoAnalise = false;
for (const k of ['painelToken', 'painelPorta', 'botoesFormato']) delete c[k];
const pub = { _configModelo: true, ...c };
fs.writeFileSync(saida, JSON.stringify(pub, null, 2));
if (JSON.parse(fs.readFileSync(saida, 'utf-8')).apikey_vex !== '') { console.error('apikey ainda preenchida'); process.exit(1); }
console.log('Config publico pronto (apikey removida).');
