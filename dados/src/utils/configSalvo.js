/**
 * ★彡 ASTA MD 彡★ — CONFIGURAÇÕES QUE NÃO SOMEM AO INSTALAR O ZIP POR CIMA
 *
 * Problema: o config.json fica dentro de dados/src, então ao extrair um zip novo por cima ele
 * volta para o que veio no zip (ex.: a barra de progresso desligada liga de novo).
 *
 * Solução: toda vez que um comando muda o config.json, o bot guarda uma cópia em
 *   dados/database/config-salvo.json   (a pasta database nunca vem nos zips)
 * Ao ligar, ele compara:
 *   - "ultimo"    = como o bot estava usando o config.json
 *   - "instalado" = como o config.json veio na última instalação
 *   - agora       = o config.json que está no disco
 * Se uma opção voltou para o valor que veio no zip (ou ficou vazia), ele devolve o valor
 * que você tinha configurado. Se você mudou uma opção na mão (num valor novo), ela é respeitada.
 * Opções novas que vierem no zip entram normalmente.
 *
 * O mesmo vale para o banner do menu (dados/midias/menu.jpg/mp4) trocado por comando.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(AQUI, '..');
const CONFIG = process.env.CONFIG_PATH || path.join(SRC, 'config.json');
const DB = path.resolve(SRC, '..', 'database');
const ESTADO = path.join(DB, 'config-salvo.json');
const MIDIAS = path.resolve(SRC, '..', 'midias');
const MIDIAS_SALVAS = path.join(DB, 'midias-salvas');

const lerJson = (f, pad = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return pad; } };
const gravarJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2)); };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const vazio = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
const hash = (f) => { try { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); } catch { return null; } };

function lerEstado() { return lerJson(ESTADO, {}) || {}; }
function gravarEstado(e) { try { gravarJson(ESTADO, e); } catch (err) { console.error('[CONFIG SALVO]', err.message); } }

/** Use no lugar de fs.writeFileSync(CONFIG_FILE, ...): grava e lembra da mudança. */
export function salvarConfig(obj) {
  fs.writeFileSync(CONFIG, JSON.stringify(obj, null, 2));
  const e = lerEstado();
  e.ultimo = obj;
  if (!e.instalado) e.instalado = obj;
  gravarEstado(e);
}

/** Use quando um comando trocar um arquivo de dados/midias (ex.: banner do menu). */
export function salvarMidia(nome, buffer) {
  fs.mkdirSync(MIDIAS, { recursive: true });
  fs.writeFileSync(path.join(MIDIAS, nome), buffer);
  try {
    fs.mkdirSync(MIDIAS_SALVAS, { recursive: true });
    fs.writeFileSync(path.join(MIDIAS_SALVAS, nome), buffer);
    const e = lerEstado();
    e.midias = e.midias || {};
    // trocou menu.jpg por menu.mp4 (ou o contrário): esquece a versão antiga
    const semExt = nome.replace(/\.[^.]+$/, '');
    for (const outro of Object.keys(e.midias)) {
      if (outro !== nome && outro.replace(/\.[^.]+$/, '') === semExt) {
        delete e.midias[outro];
        try { fs.unlinkSync(path.join(MIDIAS_SALVAS, outro)); } catch { }
      }
    }
    e.midias[nome] = { ...(e.midias[nome] || {}), salvo: hash(path.join(MIDIAS_SALVAS, nome)) };
    gravarEstado(e);
  } catch (err) { console.error('[CONFIG SALVO] mídia:', err.message); }
}

/** Ao ligar o bot: devolve as configurações que o zip apagou. Retorna a lista do que foi restaurado. */
export function restaurarConfiguracoes() {
  const restaurado = [];
  try {
    const agora = lerJson(CONFIG, null);
    if (agora && typeof agora === 'object') {
      const e = lerEstado();
      const modelo = agora._configModelo === true; // config "modelo" do pacote do GitHub
      const base = { ...agora }; delete base._configModelo;
      if (!e.ultimo) {
        // primeira vez: só começa a acompanhar
        e.ultimo = base; e.instalado = base;
        if (modelo) fs.writeFileSync(CONFIG, JSON.stringify(base, null, 2));
      } else if (!igual(agora, e.ultimo)) {
        const novo = { ...base };
        const chaves = new Set([...Object.keys(base), ...Object.keys(e.ultimo)]);
        for (const k of chaves) {
          const vAgora = base[k], vUlt = e.ultimo[k], vInst = e.instalado?.[k];
          if (igual(vAgora, vUlt)) continue;
          const voltouProZip = igual(vAgora, vInst) && !igual(vUlt, vInst); // o zip trouxe o valor antigo de volta
          const ficouVazio = vazio(vAgora) && !vazio(vUlt);                  // o zip veio sem a opção / em branco
          const doModelo = modelo && vUlt !== undefined; // pacote do GitHub: vale o que você tinha (opção nova do pacote entra)
          if (doModelo || voltouProZip || ficouVazio) {
            if (vUlt === undefined) delete novo[k]; else novo[k] = vUlt;
            restaurado.push(k);
          }
        }
        if (restaurado.length || modelo) fs.writeFileSync(CONFIG, JSON.stringify(novo, null, 2));
        e.instalado = base;
        e.ultimo = novo;
      }
      // ---- mídias (banner do menu) ----
      e.midias = e.midias || {};
      for (const [nome, info] of Object.entries(e.midias)) {
        const salvo = path.join(MIDIAS_SALVAS, nome), atual = path.join(MIDIAS, nome);
        if (!fs.existsSync(salvo)) continue;
        const hAtual = hash(atual), hSalvo = info.salvo || hash(salvo);
        if (hAtual === hSalvo) continue;
        // voltou para o arquivo que veio no zip (ou sumiu) → põe o seu de volta
        if (!hAtual || !info.instalado || hAtual === info.instalado) {
          if (hAtual) info.instalado = hAtual;
          fs.copyFileSync(salvo, atual);
          restaurado.push(`midias/${nome}`);
        } else {
          // você trocou o arquivo na mão: esse passa a ser o "seu"
          fs.copyFileSync(atual, salvo);
          info.salvo = hAtual;
        }
      }
      gravarEstado(e);
    }
  } catch (err) { console.error('[CONFIG SALVO] restaurar:', err.message); }
  if (restaurado.length) console.log(`♻️  Configurações mantidas depois da atualização: ${restaurado.join(', ')}`);
  return restaurado;
}
