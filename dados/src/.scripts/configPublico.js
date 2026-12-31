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
c.apikey_nvidia = ''; // chave da IA (NVIDIA) também não vai para o GitHub
c.botoesBotNode = false;
c.registroGrupo = true; // registro de grupo e de PV ligados por padrão
c.registroPv = true;
c.registroGrupoAnalise = false;
for (const k of ['painelToken', 'painelPorta', 'botoesFormato']) delete c[k];
const pub = { _configModelo: true, ...c };
fs.writeFileSync(saida, JSON.stringify(pub, null, 2));
{ const o = JSON.parse(fs.readFileSync(saida, 'utf-8')); if (o.apikey_vex !== '' || o.apikey_nvidia !== '') { console.error('apikey ainda preenchida'); process.exit(1); } }
console.log('Config publico pronto (apikey removida).');
