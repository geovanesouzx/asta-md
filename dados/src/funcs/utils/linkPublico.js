/**
 * ★彡 ASTA MD  彡★ — LINK PÚBLICO (página da bolsa e carteira pessoal de cada jogador)
 *
 * Segurança: é um servidor SEPARADO do painel do dono, ouvindo só em 127.0.0.1. O link pessoal só deixa VER
 * (bolsa e a própria carteira). Para MEXER (empresa, banco, investimentos) o aparelho precisa do código que o
 * bot manda no privado da pessoa (siteAcoes.js). O painel de administração nunca vai para a internet.
 * Para chegar de fora, usa um túnel do Cloudflare (cloudflared, grátis, sem conta): o bot baixa o
 * programa na primeira vez (pasta dados/bin) e recebe um endereço https://xxxx.trycloudflare.com.
 * O túnel só liga quando alguém pede o link (ou quando o dono liga com .linkpublico on).
 * Quem tiver domínio próprio pode pôr um endereço fixo: .linkpublico url https://meusite.com
 */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import * as ECO from './economiaPro.js';
import * as PORT from './portfolio.js';
import * as EMP from './empresas.js';
import * as SITE from './siteAcoes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '..', '..', '..', 'bin');
const F_CFG = path.resolve(__dirname, '..', '..', '..', 'database', 'link-publico.json');
const HTML_BANCO = path.resolve(__dirname, '..', 'painel', 'banco.html');
const lerJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf-8')); } catch { return d; } };
export const PADRAO = { ligado: true, acoes: true, urlFixa: '', porta: 3131, modo: 'auto', portaPublica: 0, ipPublico: '' };
/* v10.99.4 — hospedagem (BoxMine, Pterodactyl e parecidos): o painel da hospedagem dá uma porta pública (SERVER_PORT).
 * Nesse caso o site escuta em 0.0.0.0 nessa porta e o link é http://IP:PORTA (ou o domínio do "Domínios e proxy" em urlFixa).
 * modo: 'auto' = hospedagem usa a porta pública, PC usa o túnel do Cloudflare · 'tunel' = sempre o túnel · 'direto' = sempre a porta pública */
const portaHosp = () => { const c = cfg(); const n = Number(c.portaPublica) || Number(process.env.SERVER_PORT) || 0; return n > 0 && n < 65536 ? n : 0; };
export const direto = () => { const c = cfg(); if (c.modo === 'tunel') return false; return !!portaHosp() && (c.modo === 'direto' || c.modo === 'auto' || !c.modo); };
const ipPrivado = (ip) => !ip || ip === '0.0.0.0' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd)/i.test(ip);
async function ipPublico() {
  const c = cfg(); if (c.ipPublico) return c.ipPublico; if (process.env.SERVER_IP && !ipPrivado(process.env.SERVER_IP)) return process.env.SERVER_IP;
  if (S.ip && Date.now() - S.ipEm < 6 * 36e5) return S.ip;
  for (const u of ['https://api.ipify.org', 'https://ifconfig.me/ip', 'https://icanhazip.com']) { try { const t = (await (await fetch(u, { signal: AbortSignal.timeout(6000) })).text()).trim(); if (/^[\d.]{7,15}$/.test(t)) { S.ip = t; S.ipEm = Date.now(); return t; } } catch { } }
  return null;
}
export const cfg = () => ({ ...PADRAO, ...lerJ(F_CFG, {}) });
export function salvarCfg(p) { const a = { ...lerJ(F_CFG, {}), ...p }; try { fs.mkdirSync(path.dirname(F_CFG), { recursive: true }); fs.writeFileSync(F_CFG, JSON.stringify(a, null, 2)); } catch { } return cfg(); }

const S = global.__astaLinkPub || (global.__astaLinkPub = { srv: null, porta: null, proc: null, url: null, esperando: null, erro: null, baixando: false, tentativas: 0 });
export const estado = () => ({ url: link(), tunel: !!S.proc, servidor: !!S.srv, porta: S.porta, erro: S.erro, baixando: S.baixando, cfg: cfg(), direto: direto(), portaPublica: portaHosp(), ip: S.ip || cfg().ipPublico || null });
export function link() { const c = cfg(); if (c.urlFixa) return c.urlFixa.replace(/\/+$/, ''); if (direto()) { const ip = c.ipPublico || S.ip; return ip && S.srv ? `http://${ip}:${S.porta}` : null; } return S.url; }

/* ======================= DADOS PÚBLICOS ======================= */
async function econ() { const DBm = await import('../../utils/database.js'); return DBm.loadEconomy(); }
async function dadosBolsa() {
  const e = await econ(); const inf = ECO.inflacaoInfo();
  const ativos = ECO.cotacoes().map(q => ({ k: q.k, nome: q.nome, emoji: q.emoji, cat: q.cat, cor: q.cor, sim: q.sim, preco: q.preco, var1h: q.var1h, var24h: q.var24h, var7d: q.var7d, fonte: q.fonte, fixo: !!q.fixo, oficialTxt: q.oficial && q.oficial.cod !== 'BOT' && !q.fixo ? ECO.fmtOficial(q.oficial) : '', h24: ECO.historico(q.k, '24h').filter((_, i, l) => i % Math.max(1, Math.ceil(l.length / 48)) === 0 || i === l.length - 1) }));
  let IA = null; try { IA = await import('./iaBolsa.js'); } catch { }
  let empresas = [], noticiasEmp = [], indiceEmp = 0; try { const BE = await import('./bolsaEmp.js'); const l = BE.lista(e); indiceEmp = BE.indiceEmp(l); noticiasEmp = BE.noticias(e, 6).map(n => ({ t: n.t, txt: n.txt })); empresas = l.map(x => ({ ticker: x.ticker, nome: x.nome, tipo: x.tipo, emoji: x.emoji, tipoNome: x.tipoNome, nivel: x.nivel, preco: x.preco, justo: x.justo, var24h: x.var24h, var7d: x.var7d, valorMercado: x.valorMercado, pagaEmDias: x.pagaEmDias, yield7d: x.yield7d, volume24h: x.volume24h, aVenda: x.aVenda, socios: x.socios, nOfertas: x.nOfertas, humor: x.humor, humorTxt: x.humorTxt, motivos: x.motivos.map(m => m[0]), lucroHora: x.lucroHora, hist: BE.afinar(x.hist, 72), ia: IA?.analisar(x.hist) || null })); } catch (er) { console.error('[LINK] bolsa empresas:', er.message); }
  const bancos = EMP.bancos(e).map(b => ({ nome: b.e.nome, juros: b.juros, depositos: b.depositos, capacidade: b.capacidade, clientes: b.clientes, semLiquidez: b.semLiquidez }));
  let evento = null; try { const FIN = await import('./financas.js'); const ev = FIN.eventoAtual(); if (ev) evento = { nome: ev.nome, emoji: ev.emoji, texto: ev.texto, ate: ev.ate }; } catch { }
  const serie = ECO.serie().slice(-96).map(p => [p.t, p.total, p.investido]);
  return { t: Date.now(), nomeBot: nomeBot(), ativos, categorias: ECO.CATEGORIAS, inflacao: inf, empresas, indiceEmp, noticiasEmp, bancos, evento, serie, ia: IA?.ativa() ? IA.leitura() : null };
}
export async function dadosCarteira(tok, periodo) {
  const id = PORT.idDoToken(tok); if (!id) return null;
  const e = await econ(); const p = PORT.portfolio(e, id); if (!p) return null;
  delete p.id; delete p.lid; // não expõe o identificador interno
  const u = e.users[id]; let robo = null, gestor = null;
  try {
    const ROB = await import('./robos.js');
    robo = ROB.infoRobo(u); gestor = ROB.infoGestor(u);
  } catch { }
  if (p.empresa && u?.empresa) { const x = u.empresa; try { p.empresa = { ...p.empresa, emoji: EMP.TIPOS[x.tipo]?.emoji || '🏢', tipoNome: EMP.TIPOS[x.tipo]?.nome || x.tipo, porte: EMP.porte(x.nivel), nivelMax: EMP.NIVEL_MAX, funcionarios: (x.funcionarios || []).length, maxFunc: EMP.maxFuncionarios(x), vagas: x.vagas || 0, estoque: EMP.temProdutos(x) ? (x.estoque ?? 50) : null, aprimoramentos: EMP.aprimoramentosDe(x).map(([k, a]) => ({ nome: a.nome, emoji: a.emoji, n: EMP.apr(x, k), max: a.max })) }; } catch { } }
  return { t: Date.now(), nomeBot: nomeBot(), acoes: !!cfg().acoes, ...p, cotas: p.cotas.map(({ donoId, ...c }) => c), depositos: p.depositos.map(({ donoId, ...c }) => c), num: p.num ? p.num.slice(0, 4) + '•••' + p.num.slice(-2) : null, serie: PORT.serieDe(id, periodo), operacoes: PORT.operacoes(id), robo, gestor };
}
function nomeBot() { try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'config.json'), 'utf-8')).nomebot || 'ASTA MD'; } catch { return 'ASTA MD'; } }

/* ======================= SERVIDOR (só localhost) ======================= */
const VISITAS = new Map();
function limitar(req) { const ip = req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '?'; const agora = Date.now(); const l = (VISITAS.get(ip) || []).filter(t => agora - t < 60e3); l.push(agora); VISITAS.set(ip, l); if (VISITAS.size > 5000) VISITAS.clear(); return l.length > 300; }
const corpo = (req) => new Promise((ok, no) => { let t = ''; req.on('data', d => { t += d; if (t.length > 8000) { no(Object.assign(new Error('Pedido grande demais.'), { code: 413 })); req.destroy(); } }); req.on('end', () => { try { const j = JSON.parse(t || '{}'); ok(j && typeof j === 'object' && !Array.isArray(j) ? j : {}); } catch { no(Object.assign(new Error('Pedido inválido.'), { code: 400 })); } }); req.on('error', no); });
/** rotas que mexem ou mostram dados de quem liberou o aparelho */
async function rotaConta(req, u, json) {
  if (!cfg().acoes) return json(403, { erro: 'O dono do bot deixou o site só para ver.', desligado: true });
  if (req.method === 'POST' && (!/^application\/json/i.test(req.headers['content-type'] || '') || req.headers['x-asta'] !== '1')) return json(400, { erro: 'Pedido inválido.' });
  const b = req.method === 'POST' ? await corpo(req) : {}; const id = PORT.idDoToken(b.t || req.headers['x-link']); if (!id || !(await econ()).users?.[id]) return json(404, { erro: 'Link inválido ou expirado. Peça um novo no grupo com .investimentos' });
  const chave = req.headers['x-chave'], rota = u.pathname.slice('/api/conta/'.length);
  try {
    if (req.method === 'POST' && rota === 'codigo') return json(200, await SITE.enviarCodigo(id, b.aparelho));
    if (req.method === 'POST' && rota === 'entrar') return json(200, SITE.conferirCodigo(id, b.codigo, b.aparelho));
    if (req.method === 'GET' && rota === 'robos') { const ROB = await import('./robos.js'); const x = (await econ()).users[id]; return json(200, { robo: ROB.infoRobo(x), gestor: ROB.infoGestor(x), agora: Date.now() }); }
    if (!SITE.idDaSessao(chave, id)) return json(401, { erro: 'Libere este aparelho com o código do WhatsApp.', entrar: true });
    if (req.method === 'GET' && rota === 'gerir') return json(200, await SITE.gerir(id));
    if (req.method === 'POST' && rota === 'acao') return json(200, await SITE.agir(id, b));
    if (req.method === 'POST' && rota === 'pix') return json(200, await SITE.buscarPix(id, b));
    if (req.method === 'POST' && rota === 'sair') { SITE.sair(id, b.todos ? null : chave); return json(200, { ok: true }); }
    return json(404, { erro: 'Não encontrado.' });
  } catch (e) { if (!e.code) console.error('[SITE]', rota, b.acao || '', e.message); return json(Number.isInteger(e.code) ? e.code : 500, { erro: Number.isInteger(e.code) ? e.message : 'Algo deu errado no bot. Tente de novo.' }); }
}
export async function servidor() {
  if (S.srv) return S.porta;
  const srv = http.createServer(async (req, res) => {
    const cab = { 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' };
    const json = (code, o) => { res.writeHead(code, { ...cab, 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); };
    try {
      if (limitar(req)) return json(429, { erro: 'Muitas visitas, espere um pouco.' });
      const u = new URL(req.url, 'http://x');
      if (u.pathname.startsWith('/api/conta/') && (req.method === 'GET' || req.method === 'POST')) return await rotaConta(req, u, json);
      if (req.method !== 'GET') return json(405, { erro: 'Só leitura.' });
      if (u.pathname === '/') { res.writeHead(302, { Location: '/bolsa' }); return res.end(); }
      /* v10.99: o app do banco é o único site: /i/<token> abre a conta e /bolsa abre a bolsa pública */
      if (u.pathname === '/bolsa' || /^\/i\/[\w.-]{10,200}$/.test(u.pathname)) { res.writeHead(200, { ...cab, 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(HTML_BANCO, 'utf-8')); }
      if (u.pathname === '/api/pub/bolsa') return json(200, await dadosBolsa());
      if (u.pathname === '/api/pub/ativo') { const k = u.searchParams.get('k'); if (!ECO.ATIVOS[k]) return json(404, { erro: 'Ativo não existe.' }); const p = ['24h', '7d', '30d'].includes(u.searchParams.get('p')) ? u.searchParams.get('p') : '24h'; const h = ECO.historico(k, p); const passo = Math.max(1, Math.ceil(h.length / 200)); let ia = null; try { ia = (await import('./iaBolsa.js')).lerAtivo(k); } catch { } return json(200, { k, p, ia, pts: h.filter((_, i) => i % passo === 0 || i === h.length - 1) }); }
      if (u.pathname === '/api/pub/carteira') { const p = ['24h', '7d', '30d'].includes(u.searchParams.get('p')) ? u.searchParams.get('p') : '7d'; const d = await dadosCarteira(u.searchParams.get('t'), p); return d ? json(200, d) : json(404, { erro: 'Link inválido ou expirado. Peça um novo no grupo com .investimentos' }); }
      if (u.pathname === '/api/pub/asta') { const id = PORT.idDoToken(u.searchParams.get('t')); if (!id) return json(404, { erro: 'Link inválido ou expirado.' }); const A = await import('./astaSite.js'); return json(200, await A.responder(id, String(u.searchParams.get('q') || '').slice(0, 300))); }
      if (u.pathname === '/favicon.ico') { res.writeHead(204); return res.end(); }
      if (/^\/f\/[\w-]+\.woff2$/.test(u.pathname)) { const f = path.resolve(__dirname, '..', 'painel', 'assets', path.basename(u.pathname)); if (!fs.existsSync(f)) return json(404, { erro: 'Fonte não existe.' }); res.writeHead(200, { 'Content-Type': 'font/woff2', 'Cache-Control': 'public, max-age=2592000' }); return res.end(fs.readFileSync(f)); }
      return json(404, { erro: 'Não encontrado.' });
    } catch (e) { try { json(500, { erro: 'Erro: ' + e.message }); } catch { } }
  });
  /* na hospedagem escuta em todas as interfaces na porta pública (o túnel também funciona por 127.0.0.1); no PC, só em 127.0.0.1 */
  const ph = portaHosp(); let porta = ph || cfg().porta; const host = ph ? '0.0.0.0' : '127.0.0.1';
  for (let i = 0; i < 10; i++) {
    try { await new Promise((ok, no) => { srv.once('error', no); srv.listen(porta, host, ok); }); break; }
    catch (e) { if (ph) { lg('LINK', `porta pública ${ph} ocupada: ${e.message}`); throw new Error(`A porta ${ph} da hospedagem está ocupada (${e.code}).`); } if (e.code !== 'EADDRINUSE' || i === 9) throw e; porta++; }
  }
  if (ph) { console.log(`🌐 Site dos jogadores ouvindo na porta pública ${porta}`); lg('LINK', `ouvindo em 0.0.0.0:${porta} (hospedagem)`); }
  S.srv = srv; S.porta = porta; srv.unref?.();
  return porta;
}

/* ======================= TÚNEL CLOUDFLARE ======================= */
function nomeBin() { return process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared'; }
function urlDownload() {
  const arq = process.arch === 'arm64' ? 'arm64' : process.arch === 'ia32' ? '386' : 'amd64';
  if (process.platform === 'win32') return `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-${arq}.exe`;
  if (process.platform === 'linux') return `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${arq === '386' ? '386' : arq}`;
  return null;
}
async function garantirBinario() {
  const f = path.join(BIN, nomeBin());
  if (fs.existsSync(f) && fs.statSync(f).size > 1e6) return f;
  const url = urlDownload(); if (!url) throw new Error('No Mac, instale o cloudflared (brew install cloudflared) ou use .linkpublico url <seu endereço>.');
  S.baixando = true;
  try {
    fs.mkdirSync(BIN, { recursive: true });
    const r = await fetch(url, { redirect: 'follow' }); if (!r.ok) throw new Error(`download falhou (HTTP ${r.status})`);
    const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 1e6) throw new Error('download incompleto');
    fs.writeFileSync(f + '.part', buf); fs.renameSync(f + '.part', f);
    if (process.platform !== 'win32') fs.chmodSync(f, 0o755);
    return f;
  } finally { S.baixando = false; }
}
const lg = (t, x) => { import('../../utils/diagLog.js').then(m => m.diag(t, x)).catch(() => { }); };
export async function ligarTunel() {
  if (cfg().urlFixa) return link();
  if (S.url && S.proc) return S.url;
  if (S.esperando) return S.esperando;
  S.esperando = (async () => {
    const porta = await servidor();
    const bin = await garantirBinario();
    return await new Promise((ok, no) => {
      const p = spawn(bin, ['tunnel', '--no-autoupdate', '--protocol', 'http2', '--url', `http://127.0.0.1:${porta}`], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
      S.proc = p; S.erro = null;
      const t = setTimeout(() => no(new Error('o Cloudflare demorou para responder')), 60e3);
      let achou = null;
      // o endereço novo do Cloudflare leva alguns segundos (às vezes 1 min) para funcionar: só entrega quando ele responder
      const conferir = async (u) => {
        for (let i = 0; i < 30; i++) {
          try { const r = await fetch(`${u}/api/pub/bolsa`, { signal: AbortSignal.timeout(8000) }); if (r.ok) return true; } catch { }
          await new Promise(r => setTimeout(r, 3000));
        }
        return false;
      };
      const ler = (b) => { if (/\bERR\b/.test(String(b)) && (S.nErr = (S.nErr || 0) + 1) <= 6) lg('LINK', String(b).trim().slice(0, 220)); const m = String(b).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i); if (m && !achou) { achou = m[0]; clearTimeout(t); conferir(achou).then((pronto) => { if (S.proc !== p) return; S.url = achou; S.tentativas = 0; if (!pronto) console.log('⚠️ Link público ainda não respondeu, mas vou usar mesmo assim'); console.log(`🌐 Link público: ${S.url}`); lg('LINK', `${pronto ? 'no ar' : 'NÃO respondeu pelo PC'}: ${S.url}`); ok(S.url); }); } };
      p.stdout.on('data', ler); p.stderr.on('data', ler);
      p.on('error', (e) => { clearTimeout(t); S.proc = null; S.erro = e.message; lg('LINK', 'erro ao abrir o Cloudflare: ' + e.message); no(e); });
      p.on('exit', (code) => {
        clearTimeout(t); const tinha = S.url; S.proc = null; S.url = null;
        if (global.__astaLinkDesligando) return;
        S.erro = `túnel caiu (código ${code})`; lg('LINK', S.erro);
        if (tinha && cfg().ligado && S.tentativas++ < 5) setTimeout(() => ligarTunel().catch(() => { }), 15e3 * S.tentativas).unref?.();
        no(new Error(S.erro));
      });
    });
  })().finally(() => { S.esperando = null; });
  return S.esperando;
}
export function desligarTunel() { global.__astaLinkDesligando = true; try { S.proc?.kill(); } catch { } S.proc = null; S.url = null; setTimeout(() => { global.__astaLinkDesligando = false; }, 2000); }
/** devolve o link (liga o túnel se preciso). null se estiver desligado ou não deu. */
export async function garantirLink(espera = 120e3) {
  if (process.env.ASTA_SEM_TUNEL) return null; // testes
  const c = cfg(); if (c.urlFixa) { await servidor().catch(() => { }); return link(); }
  if (!c.ligado) return null;
  if (direto()) { try { await servidor(); const ip = await ipPublico(); if (!ip) { S.erro = 'não consegui descobrir o IP público: use .linkpublico ip <IP do servidor>'; return null; } S.erro = null; return link(); } catch (e) { S.erro = e.message; return null; } }
  try { return await Promise.race([ligarTunel(), new Promise(r => setTimeout(() => r(null), espera))]); } catch (e) { S.erro = e.message; return null; }
}
export const linkCarteira = (base, id) => `${base}/i/${PORT.tokenDe(id)}`;
process.once?.('exit', () => { try { S.proc?.kill(); } catch { } });
