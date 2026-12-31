/* ★彡 ASTA MD 彡★ — painel do dono (interface). Estilo em painel.css; a página é app.html *//* =============== util =============== */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = (n) => Number(n || 0).toLocaleString('pt-BR');
const dur = (ms) => { if (!ms || ms < 0) return '—'; const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return d ? `${d}d ${h}h ${m}min` : h ? `${h}h ${m}min` : m ? `${m}min ${ss}s` : `${ss}s`; };
const quando = (t) => { if (!t) return '—'; const s = (Date.now() - t) / 1000; return s < 45 ? 'agora' : s < 3600 ? `há ${Math.round(s / 60)} min` : s < 86400 ? `há ${Math.round(s / 3600)} h` : `há ${Math.round(s / 86400)} d`; };
const dataBR = (t) => t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const ini = (n) => (String(n || '').match(/[A-Za-zÀ-ÿ0-9]/) || ['#'])[0].toUpperCase();
const corDe = (t) => { let h = 0; for (const c of String(t || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 55% 45% / .22);color:hsl(${h} 70% 70%)`; };
const avatar = (nome, jid, tam = 36) => `<div class="av" style="width:${tam}px;height:${tam}px;background:${corDe(nome)}"><span>${ini(nome)}</span>${jid ? `<img loading="lazy" src="${img('/img/foto?jid=' + encodeURIComponent(jid))}" onerror="this.remove()">` : ''}</div>`;
const hojeISO = () => new Date().toLocaleDateString('sv-SE');
const tel = (n) => { const d = String(n || '').replace(/\D/g, ''); const m = d.match(/^55(\d{2})(\d{4,5})(\d{4})$/); return m ? `+55 ${m[1]} ${m[2]}-${m[3]}` : d ? '+' + d : '—'; };
const I = {"inicio": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />", "estat": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M18 17V9\" /><path d=\"M13 17V5\" /><path d=\"M8 17v-3\" />", "hist": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" /><path d=\"M12 7v5l4 2\" />", "grupos": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />", "users": "<circle cx=\"12\" cy=\"8\" r=\"5\" /><path d=\"M20 21a8 8 0 0 0-16 0\" />", "modelos": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /><circle cx=\"9\" cy=\"9\" r=\"2\" /><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />", "tm": "<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\" /><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\" /><path d=\"M8 6v8\" />", "enviar": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />", "cmds": "<path d=\"M12 19h8\" /><path d=\"m4 17 6-6-6-6\" />", "console": "<path d=\"m7 11 2-2-2-2\" /><path d=\"M11 13h4\" /><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" />", "config": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />", "update": "<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />", "mais": "<circle cx=\"12\" cy=\"12\" r=\"1\" /><circle cx=\"19\" cy=\"12\" r=\"1\" /><circle cx=\"5\" cy=\"12\" r=\"1\" />", "msg": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />", "raio": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />", "chip": "<path d=\"M12 20v2\" /><path d=\"M12 2v2\" /><path d=\"M17 20v2\" /><path d=\"M17 2v2\" /><path d=\"M2 12h2\" /><path d=\"M2 17h2\" /><path d=\"M2 7h2\" /><path d=\"M20 12h2\" /><path d=\"M20 17h2\" /><path d=\"M20 7h2\" /><path d=\"M7 20v2\" /><path d=\"M7 2v2\" /><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\" /><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\" />", "relogio": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />", "chev": "<path d=\"m9 18 6-6-6-6\" />", "x": "<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />", "pessoa": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /><circle cx=\"12\" cy=\"7\" r=\"4\" />", "agenda": "<path d=\"M16 2v3\" /><path d=\"M17 15.5v1.7l1 .625\" /><path d=\"M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935\" /><path d=\"M3 9h9.873\" /><path d=\"M8 2v3\" /><circle cx=\"17\" cy=\"17\" r=\"5\" />", "entrou": "<path d=\"m10 17 5-5-5-5\" /><path d=\"M15 12H3\" /><path d=\"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4\" />", "saiu": "<path d=\"m16 17 5-5-5-5\" /><path d=\"M21 12H9\" /><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />", "alerta": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />", "wifi": "<path d=\"M12 20h.01\" /><path d=\"M2 8.82a15 15 0 0 1 20 0\" /><path d=\"M5 12.859a10 10 0 0 1 14 0\" /><path d=\"M8.5 16.429a5 5 0 0 1 7 0\" />", "baixar": "<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />", "coroa": "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /><path d=\"M5 21h14\" />", "plus": "<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />", "lixo": "<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />", "editar": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /><path d=\"m15 5 4 4\" />", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />", "copiar": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />", "busca": "<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />", "sino": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />", "reiniciar": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />", "paleta": "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" /><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "disco": "<path d=\"M10 16h.01\" /><path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" /><path d=\"M21.946 12.013H2.054\" /><path d=\"M6 16h.01\" />", "escudo": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "link": "<path d=\"m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13\" /><path d=\"m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11\" /><path d=\"m9 15 6-6\" />", "tranca": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 10 0v4\" />", "destranca": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /><path d=\"M7 11V7a5 5 0 0 1 9.9-1\" />", "clipe": "<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />", "arroba": "<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8\" />", "linha": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"m19 9-5 5-4-4-3 3\" />", "filtro": "<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\" />", "sol": "<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M12 2v2\" /><path d=\"M12 20v2\" /><path d=\"m4.93 4.93 1.41 1.41\" /><path d=\"m17.66 17.66 1.41 1.41\" /><path d=\"M2 12h2\" /><path d=\"M20 12h2\" /><path d=\"m6.34 17.66-1.41 1.41\" /><path d=\"m19.07 4.93-1.41 1.41\" />", "lua": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "painel": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M9 3v18\" />", "borracha": "<path d=\"M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21\" /><path d=\"m5.082 11.09 8.828 8.828\" />", "ok": "<path d=\"M20 6 9 17l-5-5\" />", "mic": "<path d=\"M12 19v3\" /><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /><rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\" />", "camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /><circle cx=\"12\" cy=\"13\" r=\"3\" />", "subir": "<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />", "atualizar": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" /><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /><path d=\"M8 16H3v5\" />", "addpessoa": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><circle cx=\"9\" cy=\"7\" r=\"4\" /><line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\" /><line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\" />", "promover": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"M9 12h6\" /><path d=\"M12 9v6\" />", "rebaixar": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"M9 12h6\" />", "remover": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><circle cx=\"9\" cy=\"7\" r=\"4\" /><line x1=\"17\" x2=\"22\" y1=\"8\" y2=\"13\" /><line x1=\"22\" x2=\"17\" y1=\"8\" y2=\"13\" />", "info": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />", "certo": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />", "erro": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />", "bot": "<path d=\"M12 8V4H8\" /><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\" /><path d=\"M2 14h2\" /><path d=\"M20 14h2\" /><path d=\"M15 13v2\" /><path d=\"M9 13v2\" />", "atividade": "<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" />", "banco": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\" /><path d=\"M3 5v14a9 3 0 0 0 18 0V5\" /><path d=\"M3 12a9 3 0 0 0 18 0\" />", "limpar": "<path d=\"m16 22-1-4\" /><path d=\"M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1\" /><path d=\"M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z\" /><path d=\"m8 22 1-4\" />"};
Object.assign(I, {"moedas": "<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\" /><path d=\"M15 6h1v4\" /><path d=\"m6.134 14.768.866-.5 2 3.464\" /><circle cx=\"16\" cy=\"8\" r=\"6\" />", "chave": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "resposta": "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.7.7 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" /><path d=\"M16 14v-1a2 2 0 0 0-2-2H8\" /><path d=\"m11 8-3 3 3 3\" />", "carteira": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />", "banco2": "<path d=\"M10 18v-7\" /><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /><path d=\"M14 18v-7\" /><path d=\"M18 18v-7\" /><path d=\"M3 22h18\" /><path d=\"M6 18v-7\" />"});
// ícones: Lucide (lucide.dev, licença ISC)
const ic = (n, st = '') => `<svg class="i" viewBox="0 0 24 24" ${st}>${I[n] || ''}</svg>`;

let TOKEN = new URLSearchParams(location.search).get('t') || localStorage.getItem('astaToken') || '';
if (new URLSearchParams(location.search).get('t')) { localStorage.setItem('astaToken', TOKEN); history.replaceState(history.state, '', location.pathname + location.hash); }
const img = (p) => `${p}${p.includes('?') ? '&' : '?'}t=${encodeURIComponent(TOKEN)}`;
async function api(rota, corpo) {
  const r = await fetch(rota, { method: corpo ? 'POST' : 'GET', headers: { 'x-token': TOKEN, 'Content-Type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });
  let j = {}; try { j = await r.json(); } catch { }
  if (r.status === 401) { login(j.erro); throw new Error(j.erro || 'Sem acesso'); }
  if (!j.ok) throw new Error(j.erro || `Erro ${r.status}`);
  return j;
}
function toast(msg, tipo = 'ok') {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span class="dot ${tipo === 'erro' ? 'bad' : tipo === 'info' ? '' : 'ok'}" style="animation:none"></span><span>${msg}</span>`;
  $('#toasts').appendChild(t); setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 3200);
}
async function faz(fn, ok) { try { const r = await fn(); if (ok) toast(typeof ok === 'function' ? ok(r) : ok); return r; } catch (e) { toast(esc(e.message), 'erro'); throw e; } }
function dlg(titulo, corpo, { pes = '', tam = '', np = false } = {}) {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<div class="dlg ${tam}"><div class="dh"><h3>${titulo}</h3><button class="btn ic ghost sm" data-x>${ic('x')}</button></div><div class="db ${np ? 'np' : ''}">${corpo}</div>${pes ? `<div class="df">${pes}</div>` : ''}</div>`;
  o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-x]')) o.fechar(); });
  document.body.appendChild(o); o.fechar = VOLTA.abrir(() => { o.remove(); o.onfechar?.(); }); return o;
}
const confirma = (t, x, { ok = 'Confirmar', perigo = false } = {}) => new Promise(res => { const o = dlg(t, `<div style="color:var(--tx2);line-height:1.6">${x}</div>`, { tam: 'sm', pes: `<button class="btn" data-x>Cancelar</button><button class="btn ${perigo ? 'bad' : 'pri'}" id="cOk">${ok}</button>` }); o.onfechar = () => res(false); $('#cOk', o).onclick = () => { o.onfechar = null; o.fechar(); res(true); }; });
const lerArq = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
const zoom = (src) => { const o = document.createElement('div'); o.className = 'ov'; o.style.alignItems = 'center'; o.innerHTML = `<img class="zoom" src="${src}">`; document.body.appendChild(o); const f = VOLTA.abrir(() => o.remove()); o.onclick = f; };
const wa = (t) => esc(t).replace(/```([\s\S]+?)```/g, '<code>$1</code>').replace(/(^|[\s>])\*([^*\n]+)\*(?=[\s<.,!?]|$)/g, '$1<b>$2</b>').replace(/(^|[\s>])_([^_\n]+)_(?=[\s<.,!?]|$)/g, '$1<i>$2</i>').replace(/(^|[\s>])~([^~\n]+)~(?=[\s<.,!?]|$)/g, '$1<s>$2</s>');
const sw = (attrs, on) => `<span class="sw"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><i></i></span>`;
function anima(el, para, fmt = N) { if (!el) return; const t = fmt(para); if (el.textContent !== t) el.textContent = t;
}

/* =============== VOLTAR: o botão do celular e do navegador fecha o pop-up de cima; sem pop-up, volta de tela =============== */
// cada pop-up ocupa um degrau no histórico. n = quantos degraus de pop-up existem na entrada atual.
const VOLTA = (() => {
  const pilha = []; let n = 0, pulando = false, voltando = false;
  history.scrollRestoration = 'manual';
  if (!history.state?.asta) history.replaceState({ asta: 1, n: 0 }, ''); else n = history.state.n || 0;
  /** registra um pop-up aberto; devolve a função que fecha ele pela tela (X, fundo, Esc) */
  function abrir(fechar) {
    const c = { fechar }; pilha.push(c);
    if (n < pilha.length) { n = pilha.length; history.pushState({ asta: 1, n }, ''); } // se sobrou degrau de um pop-up já fechado, usa ele
    return () => { const i = pilha.indexOf(c); if (i < 0) return; pilha.splice(i, 1); fechar(); };
  }
  const limpar = () => { while (pilha.length) pilha.pop().fechar(); };
  addEventListener('popstate', (e) => {
    if (!e.state?.asta) { history.replaceState({ asta: 1, n: 0 }, ''); n = 0; voltando = false; return; } // tela nova
    const antes = n; n = e.state.n || 0; voltando = true;
    if (pulando) { if (n > pilha.length) history.back(); else pulando = false; return; }
    let fechou = false; while (pilha.length > n) { pilha.pop().fechar(); fechou = true; }
    if (fechou) return;
    if (n > pilha.length) { pulando = true; history.back(); return; }        // degrau vazio: passa direto
    if (antes > n) history.back();                                            // saiu de um degrau vazio: a volta de verdade é a próxima
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && pilha.length) { e.preventDefault(); const c = pilha.pop(); c.fechar(); } });
  return { abrir, limpar, get voltando() { const v = voltando; voltando = false; return v; } };
})();

/* ---------- desenha por cima sem recriar a tela: só troca o que mudou ---------- */
function remendar(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b.cloneNode(true)); return; }
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeType !== 1) return;
  if (a.dataset.fica !== undefined && b.dataset.fica !== undefined) return; // quem fica: gráficos e fichas cuidam de si
  for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  if (a.nodeName === 'INPUT') return; // campos guardam o que foi digitado
  if (a.nodeName === 'svg') { if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; return; }
  const x = [...a.childNodes], y = [...b.childNodes]; for (let i = 0; i < y.length; i++) x[i] ? remendar(x[i], y[i]) : a.appendChild(y[i].cloneNode(true));
  for (let i = y.length; i < x.length; i++) x[i].remove();
}
const T_ = document.createElement('template');
function por(el, html) { if (el.__h === html) return; el.__h = html; T_.innerHTML = html; const y = [...T_.content.childNodes], x = [...el.childNodes]; for (let i = 0; i < y.length; i++) x[i] ? remendar(x[i], y[i]) : el.appendChild(y[i].cloneNode(true)); for (let i = y.length; i < x.length; i++) x[i].remove(); }

/* =============== MENUS PRÓPRIOS: listas de escolha, sugestões, calendário e dicas com a cara do site =============== */
// O campo original continua na página (quem lê .value e onchange não muda nada); só a janelinha do navegador é trocada.
const CEL = () => innerWidth <= 640;
let MENU = null;
const semAc = (t) => String(t ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const OKI = '<svg class="mok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>';
const tituloDe = (c) => { const l = c.labels?.[0] || c.parentElement?.querySelector('.lb') || c.closest('.op,.campo')?.querySelector('b,span'); return (c.getAttribute('aria-label') || l?.textContent || '').trim(); };
/** janelinha presa no campo; no celular, listas de escolha sobem como folha do pé da tela */
function menuCampo(campo, { classe = '', folha = CEL(), titulo = '', minW = 0, tecla } = {}) {
  MENU?.fechar();
  const cx = document.createElement('div'); cx.className = 'mcx ' + classe + (folha ? ' folhaM' : '');
  if (folha) cx.innerHTML = `<div class="mfd"></div><div class="mjan"><div class="mtt"><b>${esc(titulo || 'Escolha')}</b><button type="button" class="mx" aria-label="Fechar">✕</button></div><div class="mcorpo"></div></div>`;
  else cx.innerHTML = '<div class="mcorpo"></div>';
  document.body.appendChild(cx); const corpo = cx.querySelector('.mcorpo'), topoM = document.documentElement.style.overflow; if (folha) document.documentElement.style.overflow = 'hidden';
  const m = { campo, cx, corpo, tecla };
  m.por = () => {
    if (folha) return; if (!campo.isConnected || !campo.offsetWidth) return m.fechar(); const r = campo.getBoundingClientRect(), vv = window.visualViewport, H = vv ? vv.height + vv.offsetTop : innerHeight;
    if (r.bottom < 0 || r.top > innerHeight) return m.fechar();
    const w = Math.min(Math.max(r.width, minW), document.documentElement.clientWidth - 16); cx.style.width = w + 'px'; cx.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - w - 8)) + 'px';
    const emb = H - r.bottom - 12, cima = r.top - 12, h = Math.min(corpo.scrollHeight + 2, 340), sobe = emb < Math.min(h, 220) && cima > emb; cx.style.maxHeight = Math.min(340, Math.max(120, sobe ? cima : emb)) + 'px';
    if (classe.includes('cal')) cx.style.maxHeight = 'none'; const hh = classe.includes('cal') ? cx.offsetHeight : 0;
    if (sobe) { cx.style.top = ''; cx.style.bottom = innerHeight - r.top + 5 + 'px'; } else { cx.style.bottom = ''; cx.style.top = Math.max(8, hh && emb < hh ? Math.min(r.bottom + 5, H - hh - 8) : r.bottom + 5) + 'px'; }
  };
  const fora = (e) => { if (!cx.contains(e.target) && !campo.contains(e.target)) m.fechar(); }, rola = (e) => { if (!cx.contains(e.target)) m.por(); };
  const vig = setInterval(() => { if (!campo.isConnected) m.fechar(); }, 400);
  m.fechar = VOLTA.abrir(() => { cx.remove(); clearInterval(vig); if (folha) document.documentElement.style.overflow = topoM; document.removeEventListener('pointerdown', fora, true); removeEventListener('scroll', rola, true); removeEventListener('resize', m.por); campo.setAttribute('aria-expanded', 'false'); if (MENU === m) MENU = null; });
  if (folha) { cx.querySelector('.mfd').onclick = cx.querySelector('.mx').onclick = m.fechar; } else { document.addEventListener('pointerdown', fora, true); addEventListener('scroll', rola, true); addEventListener('resize', m.por); }
  campo.setAttribute('aria-expanded', 'true'); MENU = m; return m;
}
const avisaCampo = (c) => { c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); };
/** teclado nas listas */
function setas(m, e, escolher) {
  const l = [...m.corpo.querySelectorAll('.mop:not([disabled])')]; if (!l.length) return false; let i = l.findIndex(x => x.classList.contains('foco'));
  const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 6, PageUp: -6 }[e.key]; if (d) i = i < 0 ? (d > 0 ? 0 : l.length - 1) : Math.max(0, Math.min(l.length - 1, i + d)); else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = l.length - 1; else if (e.key === 'Enter' && i >= 0) { e.preventDefault(); e.stopPropagation(); escolher(l[i]); return true; } else return false;
  e.preventDefault(); l.forEach((x, j) => x.classList.toggle('foco', j === i)); l[i].scrollIntoView({ block: 'nearest' }); return true;
}
/* ---------- lista de escolha (select) ---------- */
function abrirSelect(s) {
  if (s.disabled) return; if (MENU?.campo === s) return MENU.fechar();
  const ops = [...s.options].filter(o => !o.hidden), busca = ops.length > 9, m = menuCampo(s, { titulo: tituloDe(s), minW: busca ? 240 : 190 });
  const vai = (b) => { const o = s.options[+b.dataset.i]; m.fechar(); if (!o) return; if (s.selectedIndex !== o.index) { s.selectedIndex = o.index; avisaCampo(s); } if (s.isConnected) s.focus({ preventScroll: true }); };
  let busTxt = '', busT = 0;
  const lista = (q = '') => { let g = null, h = ''; for (const o of ops) { if (q && !semAc(o.textContent).includes(q)) continue; const gp = o.parentElement.nodeName === 'OPTGROUP' ? o.parentElement.label : null; if (gp !== g) { g = gp; if (g) h += `<div class="mgr">${esc(g)}</div>`; } const on = o.index === s.selectedIndex; h += `<button type="button" class="mop${on ? ' on foco' : ''}" role="option" aria-selected="${on}" data-i="${o.index}"${o.disabled ? ' disabled' : ''}><span>${esc(o.textContent)}</span>${on ? OKI : ''}</button>`; } m.lis.innerHTML = h || '<div class="mvz">Nada com esse nome.</div>'; };
  m.corpo.innerHTML = `${busca ? '<div class="mbus"><input class="inp" type="search" placeholder="Procurar" autocomplete="off" aria-label="Procurar"></div>' : ''}<div class="mlis" role="listbox"></div>`; m.lis = m.corpo.querySelector('.mlis'); lista(); m.por();
  m.lis.onclick = (e) => { const b = e.target.closest('.mop'); if (b) vai(b); };
  m.lis.onpointermove = (e) => { const b = e.target.closest('.mop'); if (b && e.pointerType === 'mouse' && !b.classList.contains('foco')) { m.lis.querySelectorAll('.foco').forEach(x => x.classList.remove('foco')); b.classList.add('foco'); } };
  const inp = m.corpo.querySelector('input'); if (inp) { inp.oninput = () => { lista(semAc(inp.value)); m.lis.querySelector('.mop')?.classList.add('foco'); }; if (!CEL()) inp.focus({ preventScroll: true }); }
  const at = m.lis.querySelector('.on'); if (at) m.lis.scrollTop = at.offsetTop - m.lis.offsetTop - 90;
  m.tecla = (e) => { if (setas(m, e, vai)) return; if (e.key === 'Tab') return m.fechar(); if (!inp && e.key.length === 1) { e.preventDefault(); const t = Date.now(); busTxt = (t - busT < 700 ? busTxt : '') + semAc(e.key); busT = t; const b = [...m.lis.querySelectorAll('.mop')].find(x => semAc(x.textContent).startsWith(busTxt)); if (b) { m.lis.querySelectorAll('.foco').forEach(x => x.classList.remove('foco')); b.classList.add('foco'); b.scrollIntoView({ block: 'nearest' }); } } };
}
/* ---------- data e hora ---------- */
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], dd = (n) => String(n).padStart(2, '0'), diaIso = (d) => `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
function abrirData(c) {
  if (c.disabled) return; if (MENU?.campo === c) return MENU.fechar();
  const comHora = c.type === 'datetime-local', hj = diaIso(new Date()), min = (c.min || '').slice(0, 10), max = (c.max || '').slice(0, 10), m = menuCampo(c, { classe: 'cal', titulo: tituloDe(c) || 'Data', minW: 300 });
  let dia = (c.value || hj).slice(0, 10), [h, mi] = (c.value.slice(11, 16) || `${dd(new Date().getHours())}:00`).split(':').map(Number), [ano, mes] = dia.split('-').map(Number); mes--;
  const grava = () => { const v = comHora ? `${dia}T${dd(h)}:${dd(mi)}` : dia; if (c.value !== v) { c.value = v; avisaCampo(c); } };
  const pinta = () => {
    const ini = new Date(ano, mes, 1), d0 = new Date(ano, mes, 1 - ini.getDay()); let g = '';
    for (let i = 0; i < 42; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), k = diaIso(d); g += `<button type="button" class="mdi${d.getMonth() !== mes ? ' ot' : ''}${k === hj ? ' hj' : ''}${k === dia ? ' on' : ''}" data-d="${k}"${min && k < min || max && k > max ? ' disabled' : ''}>${d.getDate()}</button>`; }
    m.corpo.innerHTML = `<div class="mca"><button type="button" data-m="-1" aria-label="Mês anterior">‹</button><b>${MESES[mes]} de ${ano}</b><button type="button" data-m="1" aria-label="Próximo mês">›</button></div><div class="mse">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}</div><div class="mgd">${g}</div>${comHora ? `<div class="mho"><span>Horário</span>${[['h', h], ['mi', mi]].map(([k, v]) => `<div class="mpa"><button type="button" data-p="${k}" data-q="-1" aria-label="Menos">−</button><input class="inp" inputmode="numeric" maxlength="2" data-t="${k}" value="${dd(v)}" aria-label="${k === 'h' ? 'Hora' : 'Minuto'}"><button type="button" data-p="${k}" data-q="1" aria-label="Mais">+</button></div>`).join('<b>:</b>')}</div>` : ''}<div class="mpe"><button type="button" class="btn sm ghost" data-hj>Hoje</button><button type="button" class="btn sm pri" data-ok>Pronto</button></div>`; m.por();
  };
  m.corpo.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { mes += +b.dataset.m; if (mes < 0) { mes = 11; ano--; } if (mes > 11) { mes = 0; ano++; } pinta(); } else if (b.dataset.d) { dia = b.dataset.d; [ano, mes] = dia.split('-').map(Number); mes--; if (comHora) { grava(); pinta(); } else { m.fechar(); grava(); } } else if (b.dataset.p) { const q = +b.dataset.q; if (b.dataset.p === 'h') h = (h + q + 24) % 24; else mi = (mi + q * 5 + 60) % 60; grava(); pinta(); } else if ('hj' in b.dataset) { dia = hj; [ano, mes] = hj.split('-').map(Number); mes--; if (comHora) { grava(); pinta(); } else { m.fechar(); grava(); } } else if ('ok' in b.dataset) { m.fechar(); grava(); } };
  m.corpo.onchange = (e) => { const t = e.target.dataset.t; if (!t) return; const v = parseInt(e.target.value) || 0; if (t === 'h') h = Math.min(23, v); else mi = Math.min(59, v); grava(); e.target.value = dd(t === 'h' ? h : mi); };
  pinta();
}
/* ---------- sugestões enquanto digita ---------- */
/** buscar(texto) → [{ nome, sub, dir, ico, v }]; escolher(item) */
function sugerir(inp, { buscar, escolher, vazio = 'Ninguém com esse nome.' }) {
  if (inp.dataset.sug) return; inp.dataset.sug = 1; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('role', 'combobox'); let vez = 0, tm, its = [];
  const marca = (t, q) => { t = String(t ?? ''); const i = q ? semAc(t).length === t.length ? semAc(t).indexOf(q) : -1 : -1; return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
  const vai = (b) => { const x = its[+b.dataset.i]; if (MENU?.campo === inp) MENU.fechar(); vez++; clearTimeout(tm); if (x) escolher(x); };
  const mostra = async (texto) => {
    const n = ++vez, q = semAc(texto); let r; try { r = await buscar(q, texto); } catch { return; } if (n !== vez || !inp.isConnected || document.activeElement !== inp) return; its = r;
    let m = MENU?.campo === inp ? MENU : null; if (!its.length && !vazio) return m?.fechar();
    if (!m) { m = menuCampo(inp, { folha: false, classe: 'sug', minW: Math.min(300, innerWidth - 16) }); m.corpo.innerHTML = '<div class="mlis" role="listbox"></div>'; m.lis = m.corpo.firstChild; m.lis.onpointerdown = (e) => { if (e.pointerType === 'mouse') e.preventDefault(); }; m.lis.onclick = (e) => { const b = e.target.closest('.mop'); if (b) vai(b); }; m.tecla = (e) => { if (e.key === 'Tab') return m.fechar(); if (e.key !== 'Home' && e.key !== 'End') setas(m, e, vai); }; }
    m.lis.innerHTML = its.map((x, i) => `<button type="button" tabindex="-1" class="mop${x.ico ? ' comIco' : ''}" role="option" data-i="${i}">${x.ico || ''}<span><b>${marca(x.nome, q)}</b>${x.sub ? `<small>${marca(x.sub, q)}</small>` : ''}</span>${x.dir ? `<em>${esc(x.dir)}</em>` : ''}</button>`).join('') || `<div class="mvz">${vazio}</div>`; m.lis.scrollTop = 0; m.por();
  };
  const pede = (ms) => { clearTimeout(tm); tm = setTimeout(() => mostra(inp.value), ms); };
  inp.addEventListener('input', (e) => { if (e.isTrusted) pede(160); }); inp.addEventListener('click', () => { if (MENU?.campo !== inp) pede(0); });
  inp.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && MENU?.campo !== inp) { e.preventDefault(); pede(0); } });
  inp.addEventListener('blur', () => setTimeout(() => { vez++; if (MENU?.campo === inp && document.activeElement !== inp && !MENU.cx.matches(':active')) MENU.fechar(); }, 180));
}
/* ---------- ligar em todos os campos ---------- */
{
  const alvo = (e) => { const c = e.target.closest?.('select,input[type=date],input[type=datetime-local]'); return c && !c.multiple && !c.closest('.foto') ? c : null; }, abre = (c) => { c.focus({ preventScroll: true }); c.nodeName === 'SELECT' ? abrirSelect(c) : abrirData(c); };
  document.addEventListener('mousedown', (e) => { const c = alvo(e); if (!c || e.button) return; e.preventDefault(); abre(c); }, true);
  document.addEventListener('click', (e) => { if (alvo(e)) e.preventDefault(); }, true);
  let tq = null; document.addEventListener('touchstart', (e) => { const c = alvo(e); tq = c && { c, x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true, capture: true });
  document.addEventListener('touchend', (e) => { if (!tq) return; const t = e.changedTouches[0], { c, x, y } = tq; tq = null; if (Math.hypot(t.clientX - x, t.clientY - y) > 10) return; e.preventDefault(); abre(c); }, { passive: false, capture: true });
  document.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey && e.key !== 'ArrowDown') return; if (MENU) { MENU.tecla?.(e); return; } const c = alvo(e); if (c && ['Enter', ' ', 'ArrowDown', 'ArrowUp', 'F4'].includes(e.key) && (c.nodeName === 'SELECT' || e.key === 'F4' || e.key === 'Enter')) { e.preventDefault(); c.nodeName === 'SELECT' ? abrirSelect(c) : abrirData(c); } }, true);
  // o navegador não abre mais a lista dele de coisas digitadas antes
  const prep = (raiz) => { for (const i of raiz.querySelectorAll?.('input:not([autocomplete]),input[list]') || []) { if (!i.hasAttribute('autocomplete')) i.setAttribute('autocomplete', 'off'); const l = i.getAttribute('list'); if (l) { i.removeAttribute('list'); sugerir(i, { vazio: '', buscar: (q) => { const o = [...(document.getElementById(l)?.options || [])], cheio = o.some(x => semAc(x.value) === q); return o.filter(x => cheio || !q || semAc(x.value + ' ' + x.textContent).includes(q)).slice(0, 80).map(x => ({ nome: x.textContent || x.value, sub: x.textContent && x.textContent !== x.value ? x.value : '', v: x.value })); }, escolher: (x) => { i.value = x.v; avisaCampo(i); } }); } } };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) prep(n.parentElement || n); }).observe(document.documentElement, { childList: true, subtree: true }); prep(document);
  // dica própria no lugar da amarela do navegador
  if (matchMedia('(hover:hover)').matches) { let d = null, dono = null, tm; const some = () => { clearTimeout(tm); d?.remove(); d = null; if (dono) { dono.setAttribute('title', dono.__t); dono = null; } };
    document.addEventListener('mouseover', (e) => { const x = e.target.closest?.('[title]'); if (!x || x === dono) return; if (dono && dono.contains(e.target)) return; some(); const t = x.getAttribute('title'); if (!t) return; dono = x; x.__t = t; x.removeAttribute('title'); if (!x.textContent.trim() && !x.hasAttribute('aria-label')) x.setAttribute('aria-label', t); tm = setTimeout(() => { if (!x.isConnected) return some(); d = document.createElement('div'); d.className = 'dicaT'; d.textContent = t; document.body.appendChild(d); const r = x.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight; d.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px'; d.style.top = (r.top - h - 8 < 4 ? r.bottom + 8 : r.top - h - 8) + 'px'; }, 350); });
    document.addEventListener('mouseout', (e) => { if (dono && !dono.contains(e.relatedTarget)) some(); }); addEventListener('scroll', some, true); document.addEventListener('pointerdown', some, true); }
}
/* ---------- barra de rolagem do site (a do navegador fica escondida e a tela usa a largura toda) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('div'); b.className = 'rolB'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; document.body.appendChild(b); const i = b.firstChild, D = document.documentElement; let q = 0, tm, h = 0;
  const topo = () => document.querySelector('header')?.offsetHeight || 0;
  const por_ = () => { q = 0; const t = topo(), H = innerHeight - t, T = D.scrollHeight, tem = T > innerHeight + 4 && D.style.overflow !== 'hidden'; b.style.display = tem ? '' : 'none'; if (!tem) return; h = Math.max(44, (H - 8) * innerHeight / T); b.style.top = t + 'px'; i.style.height = h + 'px'; i.style.transform = `translateY(${4 + (H - 8 - h) * Math.min(1, scrollY / (T - innerHeight))}px)`; };
  const pede = () => { if (!q) q = requestAnimationFrame(por_); };
  addEventListener('scroll', () => { pede(); b.classList.add('vis'); clearTimeout(tm); tm = setTimeout(() => b.classList.remove('vis'), 900); }, { passive: true }); addEventListener('resize', pede); new ResizeObserver(pede).observe(document.body); new MutationObserver(pede).observe(D, { attributes: true, attributeFilter: ['style', 'class'] });
  b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); const f = () => (D.scrollHeight - innerHeight) / (innerHeight - topo() - 8 - h); if (e.target !== i) scrollTo(0, (e.clientY - topo() - 4 - h / 2) * f()); const y0 = e.clientY, s0 = scrollY; b.setPointerCapture(e.pointerId); b.classList.add('pega'); b.onpointermove = (m) => scrollTo(0, s0 + (m.clientY - y0) * f()); b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; b.classList.remove('pega'); }; });
  por_();
});
/** campo que procura jogador por nome ou número. inp.dataset.id guarda quem foi escolhido */
function buscaPessoa(inp, { fora = null, escolher, numero = false } = {}) {
  if (!inp) return; inp.addEventListener('input', () => { inp.dataset.id = ''; });
  sugerir(inp, { vazio: 'Ninguém com esse nome. Você também pode digitar o número com DDD.', buscar: async (q, bruto) => { const n = bruto.replace(/\D/g, ''), so = n.length > 2 && !/[a-z]/i.test(bruto), r = await api('/api/eco/pessoas?q=' + encodeURIComponent(so ? n : bruto.trim())); return r.itens.filter(x => x.id !== fora && (!numero || x.num)).slice(0, 30).map(x => ({ nome: pesNome(x), sub: nomeOk(x.nome) && x.num ? tel(x.num) : '', dir: abv(x.total), ico: avatar(pesNome(x), null, 32), id: x.id, num: x.num })); },
    escolher: (x) => { if (escolher && escolher(x) === true) return; inp.value = numero ? x.num : x.nome; inp.dataset.id = x.id; inp.dispatchEvent(new Event('change', { bubbles: true })); } });
}
/* =============== SEM PULOS: a tela nova é montada escondida e só aparece pronta =============== */
const ROLAVEIS = '.list,.rol,.rolar,.scroll,.term,.rbvLista,.seg';
const espera = (ms) => new Promise(r => setTimeout(r, ms));
/** espera a parte escondida parar de mudar (dados que chegam depois, gráficos, ícones) */
function assentar(el, max) {
  return new Promise(ok => {
    const t0 = performance.now(); let ult = t0; const mo = new MutationObserver(() => { ult = performance.now(); }); mo.observe(el, { childList: true, subtree: true });
    const ver = () => { const t = performance.now(); if (t - t0 > max || (t - ult > 70 && !el.querySelector('.spin'))) { mo.disconnect(); ok(); } else setTimeout(ver, 30); }; setTimeout(ver, 40);
  });
}
const semId = (el) => { for (const x of [el, ...el.querySelectorAll('[id]')]) if (x.id) { x.classList.add('id-' + x.id); x.removeAttribute('id'); } el.querySelectorAll('[data-upid]').forEach(x => x.removeAttribute('data-upid')); el.setAttribute('aria-hidden', 'true'); el.classList.add('foto'); return el; };
const TROCAS = new WeakMap();
/** redesenha `el` sem piscar: uma foto da versão atual fica no lugar até a nova estar pronta */
async function semPulo(el, desenhar, depois) {
  if (!el || !el.isConnected || el.closest('.oculta') && !TROCAS.has(el) || !el.childNodes.length) { const r = await desenhar(); depois?.(); return r; }
  let t = TROCAS.get(el);
  if (!t) {
    const foto = el.cloneNode(true), a = el.querySelectorAll('canvas'), b = foto.querySelectorAll('canvas'); a.forEach((c, i) => { try { b[i].getContext('2d').drawImage(c, 0, 0); } catch { } });
    const rol = [...el.querySelectorAll(ROLAVEIS)].map(x => [x.scrollTop, x.scrollLeft]); semId(foto); const w = el.offsetWidth; el.before(foto);
    [...foto.querySelectorAll(ROLAVEIS)].forEach((x, i) => { if (rol[i]) [x.scrollTop, x.scrollLeft] = rol[i]; });
    t = { foto, rol, vez: 0, w: el.style.width }; TROCAS.set(el, t); el.style.width = w + 'px'; el.classList.add('oculta');
  }
  const vez = ++t.vez; let r, erro;
  try { r = await desenhar(); await assentar(el, 1500); } catch (e) { erro = e; }
  if (t.vez === vez) { const y = scrollY; TROCAS.delete(el); el.classList.remove('oculta'); el.style.width = t.w; t.foto.remove(); [...el.querySelectorAll(ROLAVEIS)].forEach((x, i) => { if (t.rol[i]?.[0]) x.scrollTop = t.rol[i][0]; }); if (depois) depois(); else if (scrollY !== y) window.scrollTo(0, y); }
  if (erro) throw erro; return r;
}
/** escreve só se mudou */
const poe = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };

/* =============== tabelas no celular: linhas com muitas colunas viram blocos com o nome de cada valor =============== */
function rotularTabelas() {
  for (const t of document.querySelectorAll('table.tbl:not([data-rot]), table.tb:not(.tbMk):not([data-rot])')) {
    const th = [...t.querySelectorAll('thead th')]; if (!th.length) continue; t.dataset.rot = 1;
    if (th.filter(x => !x.classList.contains('hide-m')).length > 3) t.classList.add('emp');
    for (const tr of t.querySelectorAll('tbody tr')) { let c = 0; for (const td of tr.children) { const n = th[c]?.textContent.trim() || ''; if (c && n && td.colSpan === 1) td.dataset.l = n; c += td.colSpan || 1; } if (th[0].textContent.trim() === '#' && tr.children.length > 1) { tr.children[0].classList.add('so-n'); delete tr.children[1].dataset.l; } }
    // coluna de número vai toda para a direita (título junto); coluna só de botões também
    const lin = [...t.querySelectorAll('tbody tr')].filter(r => r.children.length === th.length);
    if (lin.length) th.forEach((h, k) => { const cs = lin.map(r => r.children[k]); if (h.textContent.trim() !== '#' && k && cs.every(c => c.classList.contains('num') || /^[\s—–]*$/.test(c.textContent) && !c.querySelector('button,input')) && cs.some(c => c.classList.contains('num'))) [h, ...cs].forEach(c => c.classList.add('r')); else if (k === th.length - 1 && !h.textContent.trim() && cs.some(c => c.querySelector('button'))) [h, ...cs].forEach(c => c.classList.add('acoes')); });
    if (innerWidth <= 860 && t.scrollWidth > (t.parentElement?.clientWidth || 1e4) + 2) t.classList.add('emp');
  }
}
new MutationObserver(rotularTabelas).observe(document.documentElement, { childList: true, subtree: true });

/** valores do eixo: se a faixa é estreita e o texto repete, mostra mais casas até cada linha ter o seu */
const eixoTxt = (vs, fmt) => { const l = vs.map(v => fmt(v)); if (vs.length < 2 || new Set(l).size === l.length) return l; const mx = Math.max(...vs.map(Math.abs)), u = [[1e15, ' quatri'], [1e12, ' tri'], [1e9, ' bi'], [1e6, ' mi'], [1e4, ' mil', 1e3]].find(x => mx >= x[0]), d = u ? u[2] || u[0] : 1; if (/%/.test(l[0])) return l; for (let c = 2; c <= 6; c++) { const r = vs.map(v => (v / d).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + (u ? u[1] : '')); if (new Set(r).size === r.length) return r; } return l; };
/* =============== gráficos =============== */
function linhaSvg(series, { h = 220, rot = [], cores = ['var(--ac)'], area = true, eixo = true, W } = {}) {
  W = W || 800; const pl = eixo ? 30 : 0, pb = eixo ? 20 : 0, pt = 6;
  const fl = series.flat(); const min = eixo ? 0 : Math.min(...fl); const max = eixo ? Math.max(4, ...fl) : Math.max(min + 1, ...fl); const n = Math.max(2, series[0]?.length || 2);
  const x = (i) => pl + (W - pl) * i / (n - 1), y = (v) => pt + (h - pt - pb) * (1 - (v - min) / (max - min || 1)) * (eixo ? 1 : .8) + (eixo ? 0 : (h - pt - pb) * .1);
  let g = '';
  if (eixo) for (let i = 0; i <= 3; i++) { const yy = pt + (h - pt - pb) * i / 3; g += `<line x1="${pl}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--bd)"/><text x="${pl - 7}" y="${yy + 3.5}" text-anchor="end">${Math.round(max * (1 - i / 3))}</text>`; }
  rot.forEach((r, i) => { if (r) g += `<text x="${Math.min(W - 18, Math.max(pl + 14, x(i)))}" y="${h - 4}" text-anchor="middle">${r}</text>`; });
  series.forEach((s, k) => {
    if (!s.length) return; const p = s.map((v, i) => [x(i), y(v)]);
    let d = `M${p[0][0]},${p[0][1]}`; for (let i = 1; i < p.length; i++) { const cx = (p[i - 1][0] + p[i][0]) / 2; d += ` C${cx},${p[i - 1][1]} ${cx},${p[i][1]} ${p[i][0]},${p[i][1]}`; }
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    if (area && k === 0) g += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${cores[k]}" stop-opacity=".28"/><stop offset="1" stop-color="${cores[k]}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${p.at(-1)[0]},${h - pb} L${p[0][0]},${h - pb}Z" fill="url(#${id})"/>`;
    g += `<path d="${d}" fill="none" stroke="${cores[k]}" stroke-width="${eixo ? 2 : 1.6}" vector-effect="non-scaling-stroke"/>`;
  });
  return `<svg class="ch" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px">${g}</svg>`;
}
function barras(vals, rot, { h = 200, marca = -1, W = 800 } = {}) {
  const pl = 30, pb = 20, pt = 6, max = Math.max(4, ...vals), n = vals.length, bw = (W - pl) / n;
  let g = '';
  for (let i = 0; i <= 3; i++) { const yy = pt + (h - pt - pb) * i / 3; g += `<line x1="${pl}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--bd)"/><text x="${pl - 7}" y="${yy + 3.5}" text-anchor="end">${Math.round(max * (1 - i / 3))}</text>`; }
  const passo = Math.ceil(n / (W < 500 ? 6 : 12));
  vals.forEach((v, i) => { const bh = (h - pt - pb) * v / max, xx = pl + i * bw + bw * .2, ww = bw * .6; g += `<rect x="${xx}" y="${h - pb - bh}" width="${ww}" height="${v ? Math.max(bh, 2) : 0}" rx="${Math.min(3, ww / 2)}" fill="var(--ac)" opacity="${marca < 0 || i === marca ? 1 : .45}"><title>${rot[i]}: ${v}</title></rect>`; if (i % passo === 0) g += `<text x="${xx + ww / 2}" y="${h - 4}" text-anchor="middle">${rot[i]}</text>`; });
  return `<svg class="ch" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px">${g}</svg>`;
}
const largura = (el) => Math.max(280, Math.round((el?.clientWidth || 800)));
const rk = (it, nome, q) => { const m = Math.max(1, ...it.map(q)); return `<div class="rk">${it.map(x => `<div class="r"><span class="n">${nome(x)}</span><span class="q num">${N(q(x))}</span><div class="b"><i style="width:${q(x) / m * 100}%"></i></div></div>`).join('') || '<div class="empty">Nada ainda</div>'}</div>`; };

/* =============== GRÁFICOS DE LINHA (uPlot): rápidos, com régua, dica, legenda com o valor e zoom arrastando (2 cliques volta) =============== */
const UP = (() => {
  const REG = new Map(); let seq = 0;
  const raiz = () => getComputedStyle(document.documentElement);
  const cssv = (c) => { const m = String(c || '').match(/var\((--[\w-]+)\)/); return m ? (raiz().getPropertyValue(m[1]).trim() || '#888') : (c || '#888'); };
  const rgba = (c, a) => { c = cssv(c); if (c.startsWith('#')) { let h = c.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; } return c.replace(/rgba?\(([^)]+)\)/, (_, x) => `rgba(${x.split(',').slice(0, 3).join(',')},${a})`); };
  const fData = (t, faixa) => { const d = new Date(t); return faixa < 2 * 864e5 ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const fDataL = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  function criar(el, c) {
    if (!window.uPlot) { el.innerHTML = '<div class="grVazio">Não consegui carregar os gráficos.</div>'; return; }
    const ys = c.ys.map(s => s.map(v => Number.isFinite(v) ? v : null)); const temDados = ys.some(s => s.filter(v => v !== null).length >= 2);
    if (!temDados) { el.innerHTML = `<div class="grVazio" style="min-height:${c.h}px">Ainda sem dados. O gráfico vai enchendo com o tempo.</div>`; return; }
    el.innerHTML = ''; el.classList.add('gr'); const cores = ys.map((_, i) => cssv(c.cores?.[i] || `var(--g${(i % 8) + 1})`));
    const T3 = cssv('var(--tx3)'), BD = cssv('var(--bd)'), fmt = c.fmt || abv; const eixo = c.eixo !== false;
    let leg = null; if (eixo && ys.length > 1 && c.legenda !== false) { leg = document.createElement('div'); leg.className = 'uleg'; leg.innerHTML = ys.map((_, i) => `<span><i style="background:${cores[i]}"></i>${esc(c.nomes?.[i] || 'Série ' + (i + 1))}<b data-i="${i}"></b></span>`).join(''); el.appendChild(leg); }
    const caixa = document.createElement('div'); caixa.style.position = 'relative'; el.appendChild(caixa);
    const tip = document.createElement('div'); tip.className = 'grTip'; el.appendChild(tip);
    const vals = ys.flat().filter(v => v !== null); let mn = Math.min(...vals), mx = Math.max(...vals); if (c.min0 && mn > 0) mn = 0; if (mx === mn) { mx += 1; mn -= c.min0 ? 0 : 1; }
    const pad = (mx - mn) * 0.08; const yMin = c.min0 && mn >= 0 ? 0 : mn - pad, yMax = mx + pad;
    const larg = (u, v) => v ? Math.max(...v.map(x => String(x).length)) * 6.6 + 14 : 40;
    const opts = {
      width: Math.max(120, el.clientWidth || 600), height: c.h, ms: 1, padding: [10, 10, 0, 2],
      legend: { show: false }, select: { show: eixo },
      cursor: eixo ? { drag: { x: true, y: false, setScale: true }, points: { size: 8, width: 2, fill: cssv('var(--s1)') }, y: false } : { show: false },
      scales: { x: { time: !!c.tempo }, y: { range: () => [yMin, yMax] } },
      axes: [
        { show: eixo, stroke: T3, font: '12px Archivo, sans-serif', grid: { show: false }, ticks: { show: true, stroke: BD, size: 4, width: 1 }, space: 72, gap: 4,
          values: (u, sp) => c.tempo ? sp.map(t => fData(t, (u.scales.x.max - u.scales.x.min) || 1)) : sp.map(i => Number.isInteger(i) ? (c.rotulos?.[i] ?? '') : '') },
        { show: eixo, stroke: T3, font: '12px Archivo, sans-serif', grid: { stroke: BD, width: 1 }, ticks: { show: false }, size: larg, gap: 6, values: (u, sp) => eixoTxt(sp, fmt) }
      ],
      series: [{}, ...ys.map((_, i) => ({ label: c.nomes?.[i] || '', stroke: cores[i], width: eixo ? 2 : 1.6, spanGaps: true, points: { show: false },
        fill: (c.area ?? ys.length === 1) && i === 0 ? (u) => { const g = u.ctx.createLinearGradient(0, u.bbox.top, 0, u.bbox.top + u.bbox.height); g.addColorStop(0, rgba(cores[0], 0.2)); g.addColorStop(1, rgba(cores[0], 0)); return g; } : undefined }))],
      hooks: { setCursor: [(u) => {
        const i = u.cursor.idx; if (i == null || u.cursor.left < 0) { tip.style.display = 'none'; if (leg) $$('b', leg).forEach(b => b.textContent = ''); return; }
        const tit = c.titulos?.[i] ?? (c.tempo ? fDataL(c.xs[i]) : (c.rotulos?.[i] ?? ''));
        const linhas = c.textos?.[i] ? c.textos[i].map(v => [v[0], v[1], v[2] ? cssv(v[2]) : cores[0]]) : ys.map((s, k) => s[i] === null ? null : [c.nomes?.[k] || '', fmt(s[i]), cores[k]]).filter(Boolean);
        tip.innerHTML = `<div class="tt">${esc(String(tit))}</div>${linhas.map(([n, v, cr]) => `<div class="rw"><i style="background:${cr}"></i>${esc(n)}<b>${esc(String(v))}</b></div>`).join('')}`;
        if (leg) $$('b', leg).forEach(b => { const v = ys[+b.dataset.i][i]; b.textContent = v === null ? '' : fmt(v); });
        tip.style.display = 'block'; const ox = u.over.offsetLeft + caixa.offsetLeft, oy = caixa.offsetTop + u.over.offsetTop; const x = ox + u.cursor.left, W = el.clientWidth;
        let l = x + 14; if (l + tip.offsetWidth > W) l = x - tip.offsetWidth - 14; tip.style.left = Math.max(0, l) + 'px'; tip.style.top = (oy + Math.max(0, u.cursor.top - tip.offsetHeight / 2)) + 'px';
      }] }
    };
    const u = new uPlot(opts, [c.xs, ...ys], caixa); el.__uplot = u;
    caixa.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
    if (window.ResizeObserver) { let w0 = el.clientWidth, tm; new ResizeObserver(() => { if (!el.isConnected || Math.abs(el.clientWidth - w0) < 6) return; w0 = el.clientWidth; clearTimeout(tm); tm = setTimeout(() => u.setSize({ width: Math.max(120, el.clientWidth), height: c.h }), 80); }).observe(el); }
  }
  // gráficos que viram texto (linha(), grafM()) entram como marcador e são montados quando aparecem na tela
  const marcador = (c) => { const id = ++seq; REG.set(id, c); return `<div class="uwrap" data-upid="${id}" style="min-height:${c.h}px"></div>`; };
  const montarTodos = (raizEl) => { $$('[data-upid]', raizEl).forEach(el => { if (el.__up) return; const c = REG.get(+el.dataset.upid); if (!c) return; el.__up = true; REG.delete(+el.dataset.upid); try { criar(el, c); } catch (e) { el.innerHTML = `<div class="grVazio">${esc(e.message)}</div>`; } }); };
  new MutationObserver((ms) => { for (const m of ms) if (m.addedNodes.length) { montarTodos(document.body); break; } }).observe(document.documentElement, { childList: true, subtree: true });
  /** séries no tempo: [{ nome, pts: [[ms, v]], cor }] */
  function noTempo(el, { series = [], fmt = abv, h = 260, area = null, min0 = false } = {}) {
    series = series.filter(s => (s.pts || []).length); const set = new Set(); series.forEach(s => s.pts.forEach(p => set.add(p[0]))); const xs = [...set].sort((a, b) => a - b);
    const ys = series.map(s => { const m = new Map(s.pts.map(p => [p[0], p[1]])); return xs.map(x => m.has(x) ? m.get(x) : null); });
    el.innerHTML = ''; criar(el, { xs, ys, nomes: series.map(s => s.nome), cores: series.map(s => s.cor), fmt, h, area, min0, tempo: true });
  }
  return { criar, marcador, montarTodos, noTempo, REG, cssv };
})();
// compatibilidade: os gráficos antigos agora são uPlot
function linha(series, { h = 220, rot = [], cores = ['var(--ac)'], area = true, eixo = true } = {}) {
  const n = Math.max(...series.map(s => s.length), 0); return UP.marcador({ xs: Array.from({ length: n }, (_, i) => i), ys: series, cores, area, eixo, h, rotulos: rot, fmt: N, min0: eixo, legenda: false });
}
function grafM(series, { h = 240, cores = ['var(--ac)'], fmt = abv, min0 = true, area = true } = {}) {
  const n = Math.max(...series.map(s => s.length), 0); if (series.flat().filter(Number.isFinite).length < 2) return '<div class="empty">Sem dados ainda. O gráfico vai enchendo com o tempo.</div>';
  return UP.marcador({ xs: Array.from({ length: n }, (_, i) => i), ys: series, cores, area, h, fmt, min0, rotulos: [], legenda: false });
}
function dica(box, pontos) {
  const m = box.querySelector('[data-upid]'); if (m) { const c = UP.REG.get(+m.dataset.upid); if (c) { c.titulos = pontos.map(p => p.rotulo); c.textos = pontos.map(p => p.valores); const ps = pontos.map(p => String(p.rotulo || '').split(/,\s*/)); const ate2dias = new Set(ps.map(x => x[0])).size <= 2, mesmoDia = ate2dias && ps.every(x => x[1]), poucos = !ate2dias && new Set(ps.map(x => x[0])).size <= 5 && ps.every(x => x[1]); c.rotulos = ps.map(x => mesmoDia ? x[1] : poucos ? `${x[0]} ${x[1].slice(0, 2)}h` : x[0]); } return; }
  dicaSvg(box, pontos);
}

/* =============== VELAS (candles): abertura, máxima, mínima e fechamento de cada intervalo =============== */
function velas(el, { pts = [], fmt = abv, h = 300, periodo = '24h' } = {}) {
  pts = (pts || []).filter(p => Number.isFinite(p[1])).sort((a, b) => a[0] - b[0]);
  if (pts.length < 3) { el.innerHTML = '<div class="grVazio">Poucos pontos para montar as velas.</div>'; return; }
  const B = { '1h': 3 * 60e3, '24h': 30 * 60e3, '7d': 4 * 36e5, '30d': 864e5 }[periodo] || Math.max(60e3, (pts.at(-1)[0] - pts[0][0]) / 40);
  const vs = []; for (const [t, v] of pts) { const k = Math.floor(t / B) * B; let c = vs.at(-1); if (!c || c.t !== k) { c = { t: k, o: vs.at(-1)?.c ?? v, h: v, l: v, c: v }; vs.push(c); } c.h = Math.max(c.h, v); c.l = Math.min(c.l, v); c.c = v; }
  for (const c of vs) { c.h = Math.max(c.h, c.o); c.l = Math.min(c.l, c.o); }
  const desenhar = () => {
    const W = Math.max(200, el.clientWidth || 600); const tk = GF.ticks(Math.min(...vs.map(c => c.l)), Math.max(...vs.map(c => c.h))); const mn = tk[0], mx = tk.at(-1);
    const lab = eixoTxt(tk, fmt); const pl = Math.min(110, 14 + Math.max(...lab.map(x => x.length)) * 6.6), pr = 8, pt = 8, pb = 24;
    const y = (v) => pt + (h - pt - pb) * (1 - (v - mn) / ((mx - mn) || 1)); const bw = (W - pl - pr) / vs.length; const cw = Math.max(1.5, Math.min(14, bw * 0.62));
    const UPc = UP.cssv('var(--ok)'), DN = UP.cssv('var(--bad)');
    let g = tk.map((v, i) => `<line class="grade" x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${pl - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(lab[i])}</text>`).join('');
    const passo = Math.ceil(vs.length / Math.max(2, Math.floor((W - pl) / 80))); const fx = (t) => new Date(t).toLocaleString('pt-BR', periodo === '30d' || periodo === '7d' ? { day: '2-digit', month: '2-digit', ...(periodo === '7d' ? { hour: '2-digit' } : {}) } : { hour: '2-digit', minute: '2-digit' });
    vs.forEach((c, i) => { const x = pl + bw * i + bw / 2; const cor = c.c >= c.o ? UPc : DN; g += `<line x1="${x}" x2="${x}" y1="${y(c.h)}" y2="${y(c.l)}" stroke="${cor}" stroke-width="1"/><rect x="${x - cw / 2}" y="${Math.min(y(c.o), y(c.c))}" width="${cw}" height="${Math.max(1, Math.abs(y(c.o) - y(c.c)))}" rx="1.5" fill="${cor}"/>`; if (i % passo === 0) g += `<text x="${x}" y="${h - 6}" text-anchor="middle">${esc(fx(c.t))}</text>`; });
    g += `<rect class="realce" x="0" y="${pt}" width="${bw}" height="${h - pt - pb}" fill="var(--tx)" opacity="0" style="pointer-events:none"/><rect class="alvo" x="${pl}" y="0" width="${W - pl - pr}" height="${h}" fill="transparent"/>`;
    el.classList.add('gr'); el.innerHTML = `<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${g}</svg><div class="grTip"></div>`;
    const svg = el.querySelector('svg'), tip = el.querySelector('.grTip'), re = svg.querySelector('.realce');
    svg.querySelector('.alvo').addEventListener('pointermove', (ev) => { const r = svg.getBoundingClientRect(); const i = Math.floor((ev.clientX - r.left - pl) / bw); const c = vs[i]; if (!c) return; re.setAttribute('x', pl + bw * i); re.setAttribute('opacity', '.06'); const var_ = (c.c / c.o - 1) * 100;
      tip.innerHTML = `<div class="tt">${esc(new Date(c.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}</div>${[['Abriu', fmt(c.o)], ['Máxima', fmt(c.h)], ['Mínima', fmt(c.l)], ['Fechou', fmt(c.c)]].map(([n, v]) => `<div class="rw">${n}<b>${esc(v)}</b></div>`).join('')}<div class="rw">Variação<b style="color:${var_ >= 0 ? UPc : DN}">${(var_ >= 0 ? '+' : '') + var_.toFixed(2).replace('.', ',')}%</b></div>`;
      tip.style.display = 'block'; const x = pl + bw * i + bw / 2; let l = x + 14; if (l + tip.offsetWidth > W) l = x - tip.offsetWidth - 14; tip.style.left = l + 'px'; tip.style.top = '10px'; });
    svg.querySelector('.alvo').addEventListener('pointerleave', () => { tip.style.display = 'none'; re.setAttribute('opacity', '0'); });
  };
  desenhar(); if (window.ResizeObserver && !el.__velasRO) { let w0 = el.clientWidth; el.__velasRO = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w0) < 8 || !el.isConnected) return; w0 = el.clientWidth; desenhar(); }); el.__velasRO.observe(el); }
}

/* =============== GRÁFICOS (GR): linhas, barras, ranking, calor e composição — com dica ao passar o dedo/mouse =============== */
const GF = (() => {
  const COR = (i) => `var(--g${(i % 8) + 1})`;
  const ticks = (mn, mx, n = 4) => { if (mx === mn) { mx = mn + 1; } const bruto = (mx - mn) / n, p = Math.pow(10, Math.floor(Math.log10(bruto))), f = bruto / p, passo = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; const a = Math.floor(mn / passo) * passo, b = Math.ceil(mx / passo) * passo; const t = []; for (let v = a; v <= b + passo / 2; v += passo) t.push(+v.toPrecision(12)); return t; };
  const fdata = (t, faixa) => { const d = new Date(t); return faixa < 2 * 864e5 ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const fdataL = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const vivos = new WeakMap();
  // redesenha quando o tamanho da caixa muda (celular girando, menu abrindo)
  const montar = (el, desenhar) => { if (!el) return; el.classList.add('gr'); const fazer = () => { if (!el.isConnected) return; desenhar(el.clientWidth || 600); }; fazer(); if (!vivos.has(el) && window.ResizeObserver) { let w0 = el.clientWidth, tm; const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w0) < 8) return; w0 = el.clientWidth; clearTimeout(tm); tm = setTimeout(fazer, 120); }); ro.observe(el); vivos.set(el, ro); } };
  const tipDe = (el) => { let t = el.querySelector(':scope > .grTip'); if (!t) { t = document.createElement('div'); t.className = 'grTip'; el.appendChild(t); } return t; };
  const posTip = (el, tip, x, y) => { tip.style.display = 'block'; const w = tip.offsetWidth, W = el.clientWidth; let l = x + 14; if (l + w > W) l = x - w - 14; tip.style.left = Math.max(0, l) + 'px'; tip.style.top = Math.max(0, y - tip.offsetHeight / 2) + 'px'; };
  const legenda = (series) => series.length > 1 ? `<div class="leg">${series.map((s, i) => `<span><i style="background:${s.cor || COR(i)}"></i>${esc(s.nome)}</span>`).join('')}</div>` : '';
  const vazio = (el, txt) => { el.innerHTML = `<div class="grVazio">${txt || 'Ainda sem dados. O gráfico vai enchendo com o tempo.'}</div>`; };
  const perto = (pts, t) => { let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m][0] < t) lo = m; else hi = m; } return Math.abs(pts[lo][0] - t) <= Math.abs(pts[hi][0] - t) ? pts[lo] : pts[hi]; };

  /** Linhas no tempo. series: [{ nome, pts: [[t, v], ...], cor }] */
  function linha(el, o = {}) { if (window.uPlot) return UP.noTempo(el, o); return linhaGF(el, o); }
  function linhaGF(el, { series = [], fmt = abv, h = 260, area = null, min0 = false, sufixo = '' } = {}) {
    series = series.map((s, i) => ({ ...s, cor: s.cor || COR(i), pts: (s.pts || []).filter(p => Number.isFinite(p[1])).sort((a, b) => a[0] - b[0]) })).filter(s => s.pts.length);
    if (!series.length || series.every(s => s.pts.length < 2)) return vazio(el);
    const area1 = area ?? series.length === 1;
    montar(el, (W) => {
      const todos = series.flatMap(s => s.pts); const t0 = Math.min(...todos.map(p => p[0])), t1 = Math.max(...todos.map(p => p[0])) || t0 + 1;
      let mn = Math.min(...todos.map(p => p[1])), mx = Math.max(...todos.map(p => p[1])); if (min0) mn = Math.min(0, mn);
      const tk = ticks(mn, mx); mn = tk[0]; mx = tk.at(-1);
      const lab = tk.map(v => fmt(v) + sufixo); const pl = Math.min(110, 12 + Math.max(...lab.map(x => x.length)) * 6.6), pr = 12, pt = 10, pb = 26;
      const x = (t) => pl + (W - pl - pr) * (t - t0) / ((t1 - t0) || 1), y = (v) => pt + (h - pt - pb) * (1 - (v - mn) / ((mx - mn) || 1));
      let g = tk.map((v, i) => `<line class="grade" x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${pl - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(lab[i])}</text>`).join('');
      const nX = Math.max(2, Math.min(6, Math.floor((W - pl) / 110))); for (let i = 0; i < nX; i++) { const t = t0 + (t1 - t0) * i / (nX - 1); g += `<text x="${x(t).toFixed(1)}" y="${h - 6}" text-anchor="${i === 0 ? 'start' : i === nX - 1 ? 'end' : 'middle'}">${fdata(t, t1 - t0)}</text>`; }
      series.forEach((s, k) => {
        const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
        if (area1 && k === 0) { const id = 'ga' + Math.random().toString(36).slice(2, 8); g += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.cor}" stop-opacity=".25"/><stop offset="1" stop-color="${s.cor}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(s.pts.at(-1)[0]).toFixed(1)},${y(mn)}L${x(s.pts[0][0]).toFixed(1)},${y(mn)}Z" fill="url(#${id})"/>`; }
        g += `<path d="${d}" fill="none" stroke="${s.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
        const u = s.pts.at(-1); g += `<circle cx="${x(u[0]).toFixed(1)}" cy="${y(u[1]).toFixed(1)}" r="4" fill="${s.cor}" stroke="var(--s1)" stroke-width="2"/>`;
      });
      g += `<line class="cruz" x1="0" x2="0" y1="${pt}" y2="${h - pb}" stroke="var(--tx3)" stroke-dasharray="3 3" style="display:none"/><g class="pts"></g><rect x="${pl}" y="0" width="${W - pl - pr}" height="${h}" fill="transparent" class="alvo"/>`;
      el.innerHTML = `${legenda(series)}<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(series.map(s => s.nome).join(', '))}">${g}</svg>`;
      const svg = el.querySelector('svg'), cruz = svg.querySelector('.cruz'), gp = svg.querySelector('.pts'), tip = tipDe(el);
      const mover = (ev) => { const r = svg.getBoundingClientRect(); const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left; const t = t0 + (t1 - t0) * (cx - pl) / ((W - pl - pr) || 1); const ref = perto(series.reduce((a, s) => s.pts.length > a.pts.length ? s : a).pts, t); const X = x(ref[0]); cruz.setAttribute('x1', X); cruz.setAttribute('x2', X); cruz.style.display = '';
        const vals = series.map(s => [s, perto(s.pts, ref[0])]); gp.innerHTML = vals.map(([s, p]) => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5" fill="${s.cor}" stroke="var(--s1)" stroke-width="2"/>`).join('');
        tip.innerHTML = `<div class="tt">${fdataL(ref[0])}</div>${vals.map(([s, p]) => `<div class="rw"><i style="background:${s.cor}"></i>${esc(s.nome)}<b>${esc(fmt(p[1]) + sufixo)}</b></div>`).join('')}`; posTip(el, tip, X + (el.querySelector('.leg')?.offsetLeft || 0), (el.querySelector('.leg')?.offsetHeight || 0) + y(vals[0][1][1])); };
      const sair = () => { cruz.style.display = 'none'; gp.innerHTML = ''; tip.style.display = 'none'; };
      const alvo = svg.querySelector('.alvo'); alvo.addEventListener('pointermove', mover); alvo.addEventListener('pointerdown', mover); alvo.addEventListener('pointerleave', sair);
    });
  }

  /** Barras verticais. cats: rótulos; series: [{ nome, vals, cor }]; empilhar: soma em pé */
  function barras(el, { cats = [], series = [], fmt = abv, h = 240, empilhar = false, rotDica = null } = {}) {
    series = series.map((s, i) => ({ ...s, cor: s.cor || COR(i) }));
    if (!cats.length || !series.length || series.every(s => s.vals.every(v => !v))) return vazio(el);
    montar(el, (W) => {
      const tot = cats.map((_, i) => series.reduce((a, s) => a + Math.max(0, s.vals[i] || 0), 0));
      const vs = empilhar ? tot.concat(cats.map((_, i) => series.reduce((a, s) => a + Math.min(0, s.vals[i] || 0), 0))) : series.flatMap(s => s.vals);
      const tk = ticks(Math.min(0, ...vs), Math.max(0, ...vs)); const mn = tk[0], mx = tk.at(-1);
      const lab = eixoTxt(tk, fmt); const pl = Math.min(110, 12 + Math.max(...lab.map(x => x.length)) * 6.6), pr = 6, pt = 10, pb = 26;
      const y = (v) => pt + (h - pt - pb) * (1 - (v - mn) / ((mx - mn) || 1)); const bw = (W - pl - pr) / cats.length;
      let g = tk.map((v, i) => `<line class="grade" x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"${v === 0 ? ' style="stroke:var(--bd2)"' : ''}/><text x="${pl - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${esc(lab[i])}</text>`).join('');
      const passo = Math.ceil(cats.length / Math.max(2, Math.floor((W - pl) / 64)));
      cats.forEach((c, i) => { if (i % passo === 0) g += `<text x="${(pl + bw * i + bw / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle">${esc(c)}</text>`; });
      const ret = (x0, w, v0, v1, cor) => { const ya = y(Math.max(v0, v1)), yb = y(Math.min(v0, v1)), hh = Math.max(0, yb - ya); if (hh < 0.5) return ''; const r = Math.min(4, w / 2, hh); const cima = v1 >= 0; return cima ? `<path d="M${x0},${yb}V${ya + r}Q${x0},${ya} ${x0 + r},${ya}H${x0 + w - r}Q${x0 + w},${ya} ${x0 + w},${ya + r}V${yb}Z" fill="${cor}"/>` : `<path d="M${x0},${ya}V${yb - r}Q${x0},${yb} ${x0 + r},${yb}H${x0 + w - r}Q${x0 + w},${yb} ${x0 + w},${yb - r}V${ya}Z" fill="${cor}"/>`; };
      cats.forEach((_, i) => {
        const x0 = pl + bw * i, larg = Math.max(2, bw * (empilhar || series.length === 1 ? 0.62 : 0.78));
        if (empilhar) { let pos = 0, neg = 0; series.forEach((s, k) => { const v = s.vals[i] || 0; if (!v) return; const a = v > 0 ? pos : neg, b = a + v; const ultimo = !series.slice(k + 1).some(z => Math.sign(z.vals[i] || 0) === Math.sign(v)); g += ultimo ? ret(x0 + (bw - larg) / 2, larg, a, b, s.cor) : `<rect x="${x0 + (bw - larg) / 2}" y="${y(Math.max(a, b))}" width="${larg}" height="${Math.max(0, Math.abs(y(a) - y(b)) - 2)}" fill="${s.cor}"/>`; if (v > 0) pos = b; else neg = b; }); }
        else { const w1 = (larg - 2 * (series.length - 1)) / series.length; series.forEach((s, k) => { g += ret(x0 + (bw - larg) / 2 + k * (w1 + 2), Math.max(1.5, w1), 0, s.vals[i] || 0, s.cor); }); }
      });
      g += `<rect class="real" x="0" y="${pt}" width="${bw}" height="${h - pt - pb}" fill="var(--tx)" opacity="0" style="pointer-events:none"/><rect class="alvo" x="${pl}" y="0" width="${W - pl - pr}" height="${h}" fill="transparent"/>`;
      el.innerHTML = `${legenda(series)}<svg width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(series.map(s => s.nome).join(', '))}">${g}</svg>`;
      const svg = el.querySelector('svg'), real = svg.querySelector('.real'), tip = tipDe(el), alvo = svg.querySelector('.alvo');
      const mover = (ev) => { const r = svg.getBoundingClientRect(); const i = Math.floor(((ev.clientX - r.left) - pl) / bw); if (i < 0 || i >= cats.length) return; real.setAttribute('x', pl + bw * i); real.setAttribute('opacity', '.06');
        tip.innerHTML = `<div class="tt">${esc(rotDica ? rotDica(i) : cats[i])}</div>${series.map(s => `<div class="rw"><i style="background:${s.cor}"></i>${esc(s.nome)}<b>${esc(fmt(s.vals[i] || 0))}</b></div>`).join('')}${empilhar && series.length > 1 ? `<div class="rw" style="border-top:1px solid var(--bd2);margin-top:4px;padding-top:2px">Total<b>${esc(fmt(tot[i]))}</b></div>` : ''}`;
        posTip(el, tip, pl + bw * i + bw / 2, (el.querySelector('.leg')?.offsetHeight || 0) + h / 2 - 20); };
      alvo.addEventListener('pointermove', mover); alvo.addEventListener('pointerdown', mover); alvo.addEventListener('pointerleave', () => { real.setAttribute('opacity', '0'); tip.style.display = 'none'; });
    });
  }

  /** Ranking em barras deitadas. itens: [{ nome, v, sub, cor, partes: [[v, cor, nome]] }] */
  function barrasH(el, { itens = [], fmt = abv, max = null, vazioTxt } = {}) {
    if (!itens.length) return vazio(el, vazioTxt || 'Nada ainda.');
    const m = max || Math.max(1, ...itens.map(x => x.v)); el.classList.add('gr');
    el.innerHTML = `<div class="grH">${itens.map((x, i) => `<div class="r"${x.click ? ` data-grk="${i}" style="cursor:pointer"` : ''}><span class="n">${esc(x.nome)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><span class="v">${esc(fmt(x.v))}</span><div class="b">${x.partes ? x.partes.filter(p => p[0] > 0).map(p => `<i title="${esc(p[2] + ': ' + fmt(p[0]))}" style="width:${p[0] / m * 100}%;background:${p[1]}"></i>`).join('') : `<i style="width:${Math.max(0.5, x.v / m * 100)}%;background:${x.cor || COR(0)}"></i>`}</div></div>`).join('')}</div>`;
    $$('[data-grk]', el).forEach(r => r.onclick = () => itens[r.dataset.grk].click());
  }

  /** Mapa de calor (linhas × colunas), uma cor só: mais escuro = mais */
  function calor(el, { linhas = [], cols = [], vals = [], fmt = N, unidade = '' } = {}) {
    const mx = Math.max(0, ...vals.flat()); if (!mx) return vazio(el);
    el.classList.add('gr');
    el.innerHTML = `<div class="grHeat" style="grid-template-columns:auto repeat(${cols.length},minmax(0,1fr))"><span></span>${cols.map((c, j) => `<span style="text-align:center">${j % 3 === 0 ? esc(c) : ''}</span>`).join('')}${linhas.map((l, i) => `<span class="l">${esc(l)}</span>${cols.map((c, j) => { const v = vals[i]?.[j] || 0; return `<span class="c" data-i="${i}" data-j="${j}" style="background:${v ? `color-mix(in srgb, var(--g1) ${Math.round(12 + 88 * v / mx)}%, var(--s2))` : 'var(--s2)'}"></span>`; }).join('')}`).join('')}</div>`;
    const tip = tipDe(el);
    $$('.c', el).forEach(c => { c.onpointerenter = () => { const i = +c.dataset.i, j = +c.dataset.j; tip.innerHTML = `<div class="tt">${esc(linhas[i])} · ${esc(cols[j])}</div><div class="rw">${esc(unidade || 'Total')}<b>${esc(fmt(vals[i][j] || 0))}</b></div>`; const r = el.getBoundingClientRect(), b = c.getBoundingClientRect(); posTip(el, tip, b.left - r.left + b.width / 2, b.top - r.top); }; });
    el.onpointerleave = () => { tip.style.display = 'none'; };
  }

  /** Composição: uma barra 100% + lista com valor e % */
  function compo(el, { partes = [], fmt = abv, semPct = false } = {}) {
    partes = partes.map((p, i) => ({ ...p, cor: p.cor || COR(i) })); const t = partes.reduce((a, p) => a + Math.max(0, p.v), 0);
    if (!t) return vazio(el); el.classList.add('gr', 'grCompo');
    el.innerHTML = `<div class="bar">${partes.filter(p => p.v > 0).map(p => `<i style="width:${p.v / t * 100}%;background:${p.cor}" title="${esc(p.nome)}"></i>`).join('')}</div>${partes.map(p => `<div class="it"><i style="background:${p.cor}"></i>${esc(p.nome)}<b>${esc(fmt(p.v))}</b>${semPct ? '' : `<span class="p">${(p.v / t * 100).toFixed(1).replace('.', ',')}%</span>`}</div>`).join('')}`;
  }
  return { linha, barras, barrasH, calor, compo, COR, ticks };
})();

/* =============== navegação: áreas na barra de cima, páginas da área na lateral =============== */
// [chave, nome, ícone, [[título do bloco, [[rota, nome, descrição], ...]], ...]]
const AREAS = [
  ['inicio', 'Início', 'home', [['', [
    ['inicio', 'Agora', ''],
    ['graficos/uso', 'Uso do bot', 'Comandos, pessoas e horários ao longo dos dias'],
    ['estatisticas', 'Estatísticas', 'Quem usa, o que usa e quando'],
    ['historico', 'Histórico', 'Todos os comandos que o bot recebeu']]]]],
  ['economia', 'Economia', 'coins', [
    ['Dinheiro', [['economia/geral', 'Visão geral', 'Quanto dinheiro existe no bot e para onde ele vai'], ['economia/movs', 'Movimentações', 'Cada entrada e saída, com quem fez e em qual grupo'], ['economia/pessoas', 'Pessoas', 'Saldo, investimento e dívida de cada jogador'], ['economia/mapa', 'Mapa da economia', 'Como o dinheiro circula entre as partes do bot']]],
    ['Gráficos', [['graficos/eco', 'Evolução', 'Dinheiro em circulação, entradas e saídas por dia'], ['graficos/pessoa', 'Por pessoa', 'Escolha um jogador e veja tudo dele']]],
    ['Jogos e grupos', [['economia/cassino', 'Cassino', 'Apostas, lucro da casa e jackpot'], ['economia/social', 'Cofres e leilões', 'Cofres de grupo, leilões e presentes'], ['economia/cidade', 'Cidade', 'Obras e serviços da cidade dos jogadores']]],
    ['Controle', [['economia/central', 'Regras', 'Valores, limites e taxas da economia'], ['economia/protecao', 'Proteção', 'Ganhos suspeitos e contas combinadas'], ['economia/editor', 'Editor', 'Preços e ganhos de cada item']]]]],
  ['bolsa', 'Bolsa', 'chart-line-up', [['', [
    ['economia/mercado', 'Cotações', 'Preço de cada ativo, com gráfico e histórico'],
    ['economia/invest', 'Investidores', 'Quanto cada pessoa tem investido e quanto ganhou'],
    ['economia/empresas', 'Empresas e bancos', 'Empresas dos jogadores, pedidos e doações'],
    ['economia/robos', 'Robôs e gestores', 'Quem assinou, o que eles estão fazendo e os preços'],
    ['economia/link', 'Link dos jogadores', 'A página que cada um abre para ver os investimentos']]]]],
  ['banco', 'Banco', 'bank', [
    ['ASTABANK', [['economia/astabank', 'Banco central', 'Cofre, inflação, taxas e juros'], ['economia/iabanco', 'IA do banco', 'O que a IA está fazendo e o que ela pode fazer'], ['economia/tesouro', 'Cofre e tesouro', 'De onde veio e para onde foi o dinheiro do cofre']]],
    ['Cobranças', [['economia/impostos', 'Impostos', 'Quem paga, quanto e quem está devendo'], ['economia/emprestimos', 'Empréstimos', 'Contratos abertos, parcelas e atrasos'], ['economia/dividas', 'Dívidas', 'Quem deve e quem está negativado'], ['economia/credito', 'Cartões e crédito', 'Limites, faturas e empréstimos entre jogadores']]]]],
  ['grupos', 'Grupos', 'users-alt', [
    ['', [['grupos', 'Grupos', 'Toque num grupo para mudar as funções dele'], ['graficos/grupo', 'Atividade por grupo', 'Escolha um grupo e veja o movimento dele'], ['registros', 'Registros', 'Grupos registrados e pedidos esperando'], ['usuarios', 'Usuários', 'Quem está registrado ou bloqueado'], ['aluguel', 'Aluguel', 'Grupos alugados e vencimentos']]]]],
  ['mensagens', 'Mensagens', 'paper-plane', [
    ['', [['transmissao', 'Transmissão', 'Mande a mesma mensagem para vários grupos'], ['enviar', 'Enviar mensagem', 'Para uma pessoa ou um grupo, agora'], ['agendados', 'Agendadas', 'Mensagens com dia e hora marcados'], ['autorespostas', 'Respostas automáticas', 'O que o bot responde quando alguém escreve uma palavra'], ['protecaotm', 'Proteção das transmissões', 'Limites para o número não ser bloqueado']]]]],
  ['bot', 'Bot', 'settings-sliders', [
    ['Ajustes', [['config', 'Configurações', 'Nome, prefixo, perfil e funções gerais'], ['ia', 'Inteligência artificial', 'Chaves, modelo e o que a IA pode fazer'], ['modelos', 'Molduras', 'Imagens de boas-vindas, saída e registro'], ['cartas', 'Cartas', 'Coleção de cartas dos jogadores'], ['subbots', 'Sub-bots', 'Outros números ligados a este bot'], ['aparencia', 'Aparência do painel', 'Tema, cor e tamanho do texto']]],
    ['Comandos', [['comandos', 'Lista de comandos', 'Todos os comandos e quanto cada um é usado'], ['intervalo', 'Intervalo', 'Tempo de espera entre um comando e outro'], ['bloqueios', 'Bloqueados', 'Comandos desligados']]],
    ['Funcionamento', [['conta', 'Conta e diagnóstico', 'Saúde do número no WhatsApp'], ['console', 'Console', 'Registros e erros ao vivo'], ['backups', 'Backups', 'Cópias dos dados do bot'], ['sistema', 'Limpeza', 'Espaço usado e arquivos temporários'], ['atualizacao', 'Atualização', 'Versão instalada e novidades']]]]]
];
const ROTAS = AREAS.flatMap(a => a[3].flatMap(b => b[1].map(r => ({ h: r[0], nome: r[1], desc: r[2], area: a[0], areaNome: a[1] }))));
const PAGS = [...new Set(ROTAS.map(r => r.h.split('/')[0]))].map(k => [k, (ROTAS.find(r => r.h === k) || { nome: k }).nome]).concat([['mais', 'Todas as páginas']]);
const fi = (n, tam) => `<i class="fi fi-rr-${n}"${tam ? ` style="font-size:${tam}px"` : ''}></i>`;
const rotaAtual = () => {
  const h = (location.hash.slice(1) || 'inicio').split('?')[0], [k, sub] = h.split('/');
  let alvo = k; if (k === 'economia') alvo = 'economia/' + (sub === 'ajustes' ? 'central' : sub || sessionStorage.getItem('ecoAba') || 'geral'); if (k === 'graficos') alvo = 'graficos/' + (sub || sessionStorage.getItem('grAba') || 'eco');
  return ROTAS.find(r => r.h === alvo) || ROTAS.find(r => r.h.split('/')[0] === k) || (k === 'mais' ? { h: 'mais', nome: 'Todas as páginas', desc: '', area: 'mais' } : ROTAS[0]);
};
// lembra a última página aberta em cada área
const ULT_AREA = {};
const TABS = [['inicio', 'Início', 'home'], ['economia', 'Economia', 'coins'], ['bolsa', 'Bolsa', 'chart-line-up'], ['grupos', 'Grupos', 'users-alt'], ['mais', 'Mais', 'apps']];
let AG_N = 0, AREA_AT = null;
function montarNav() {
  $('#areas').innerHTML = AREAS.map(a => `<a href="#${a[3][0][1][0][0]}" data-ar="${a[0]}">${esc(a[1])}</a>`).join('');
  $('#tabbar').innerHTML = TABS.map(([k, n, f]) => `<a href="#${k === 'mais' ? 'mais' : AREAS.find(a => a[0] === k)[3][0][1][0][0]}" data-ar="${k}">${fi(f)}<span>${n}</span></a>`).join('');
}
function pintarContas() {
  const e = ST?.erros || 0;
  for (const s of ['#nErr', '#nErr2']) { const x = $(s); if (x) { x.style.display = e ? '' : 'none'; x.textContent = e; } }
  for (const s of ['#nAg', '#nAg2']) { const x = $(s); if (x) { x.style.display = AG_N ? '' : 'none'; x.textContent = AG_N; } }
}
function marcarNav() {
  const r = rotaAtual(), a = AREAS.find(x => x[0] === r.area);
  if (AREA_AT !== r.area) {
    AREA_AT = r.area;
    const link = (suf) => ([h, n]) => `<a href="#${h}" data-r="${h}">${esc(n)}${h === 'console' ? `<span class="cnt" id="nErr${suf}" style="display:none"></span>` : h === 'agendados' ? `<span class="cnt ac" id="nAg${suf}" style="display:none"></span>` : ''}</a>`;
    $('#nav').innerHTML = a ? a[3].map(([t, l]) => (t ? `<h3>${esc(t)}</h3>` : '') + l.map(link('')).join('')).join('') : AREAS.map(x => `<a href="#${x[3][0][1][0][0]}">${esc(x[1])}</a>`).join('');
    $('#subnav').innerHTML = a ? a[3].flatMap(b => b[1]).map(link('2')).join('') : ''; $('#subnav').hidden = !a;
    pintarContas();
  }
  if (a) { ULT_AREA[r.area] = r.h; const h = `#${r.h}`; $$(`[data-ar="${r.area}"]`).forEach(x => { x.href = h; }); }
  $$('#nav a, #subnav a').forEach(x => { const on = x.dataset.r === r.h; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  const s = $('#subnav a.on'); if (s) $('#subnav').scrollLeft = s.offsetLeft - 60;
  $$('#areas a').forEach(x => x.classList.toggle('on', x.dataset.ar === r.area));
  const tab = TABS.some(t => t[0] === r.area) ? r.area : 'mais'; $$('#tabbar a').forEach(x => x.classList.toggle('on', x.dataset.ar === tab));
  const t = r.h === 'inicio' ? 'Início' : r.nome; $('#tit').textContent = t; $('#tDesc').textContent = r.desc || ''; $('#tDesc').hidden = !r.desc; document.title = `${t} · Painel`;
}
function menuP() {
  const ja = $('.menuP'); if (ja) return ja.fechar();
  const claro = document.documentElement.classList.contains('claro');
  const its = [['lua', claro ? 'Usar tema escuro' : 'Usar tema claro', () => tema()], ['paleta', 'Aparência do painel', () => { location.hash = 'aparencia'; }], null, ['escudo', ST?.manutencao ? 'Desligar manutenção' : 'Ligar manutenção', () => manut()], ['baixar', 'Baixar backup', () => backup()], ['update', 'Reiniciar o bot', () => reiniciar()], null, ['x', 'Sair do painel', () => sair()]];
  const d = document.createElement('div'); d.className = 'menuP'; d.innerHTML = its.map((x, i) => x ? `<button data-i="${i}">${ic(x[0])}${x[1]}</button>` : '<hr>').join(''); document.body.appendChild(d); d.fechar = VOLTA.abrir(() => d.remove());
  $$('button', d).forEach(b => b.onclick = () => { d.fechar(); its[+b.dataset.i][2](); });
  setTimeout(() => document.addEventListener('click', function fora(e) { if (!d.contains(e.target)) { d.fechar(); document.removeEventListener('click', fora); } }), 0);
}
let VIVO = {}, timers = [];
const cada = (f, ms) => timers.push(setInterval(f, ms));
let PAG_ATUAL = null;
let TOPO_ECO = null, ROTA_N = 0, HASH_ANT = location.hash; const ROLAGEM = {}; // onde a pessoa parou em cada tela
async function rota() {
  if (HASH_ANT !== location.hash) { ROLAGEM[HASH_ANT] = scrollY; HASH_ANT = location.hash; }
  const k = (location.hash.slice(1) || 'inicio').split('/')[0]; const subR = location.hash.slice(1).split('/')[1];
  // trocar de seção dentro da mesma página (pela barra lateral) não recarrega tudo
  if (k === PAG_ATUAL && subR) { const bt = k === 'economia' ? $(`#eT button[data-a="${subR}"]`) : k === 'graficos' ? $(`#grA button[data-a="${subR}"]`) : null; if (bt) { if (!bt.classList.contains('on')) bt.click(); else marcarNav(k); return; } }
  PAG_ATUAL = k;
  const p = PAGS.find(x => x[0] === k) || PAGS[0];
  marcarNav(p[0]);
  timers.forEach(clearInterval); timers = []; VIVO = {}; MUD.areas.clear();
  VOLTA.limpar();
  const vez = ++ROTA_N, volta = VOLTA.voltando, h = location.hash, y = volta ? ROLAGEM[h] || 0 : 0;
  // a tela atual continua na frente (sem os ids) enquanto a próxima é montada escondida
  const velha = $('#view'), v = document.createElement('div'), pronta = velha && velha.childNodes.length && !velha.classList.contains('oculta');
  v.id = 'view'; v.className = 'page';
  if (pronta) { $$('.main > .foto').forEach(f => f.remove()); v.style.width = velha.offsetWidth + 'px'; semId(velha); v.classList.add('oculta'); velha.after(v); $('#carga').classList.add('on'); } else if (velha) velha.replaceWith(v);
  if (!pronta && !$('.main > .foto')) v.innerHTML = '<div class="empty"><span class="spin"></span></div>'; else if (!pronta) { v.classList.add('oculta'); v.style.width = $('.main > .foto').offsetWidth + 'px'; }
  try { await V[p[0]](v); if (vez !== ROTA_N) return; if (ST && VIVO.status) VIVO.status(ST); } catch (e) { if (vez !== ROTA_N) return; v.innerHTML = `<div class="box empty">${esc(e.message)}</div>`; }
  if (v.classList.contains('oculta')) await assentar(v, 1200);
  if (vez !== ROTA_N) return;
  $$('.main > .foto').forEach(f => f.remove()); v.classList.remove('oculta'); v.style.width = ''; $('#carga').classList.remove('on'); window.scrollTo(0, y);
}
addEventListener('hashchange', rota);
/* =============== TUDO AO VIVO: redesenha a página aberta quando um dado muda =============== */
// páginas que não precisam redesenhar (têm fluxo próprio ou são só formulário)
const SEM_REDESENHO = new Set(['console', 'aparencia', 'enviar', 'atualizacao', 'backups', 'graficos', 'mais', 'ia']);
// mudanças que acontecem a cada mensagem: só redesenham as páginas que mostram isso
const AREA_RUIDO = { usuarios: ['usuarios', 'registros', 'inicio'], stats: ['estatisticas', 'historico', 'inicio', 'comandos'] };
/* ===== salvar tudo de uma vez: os campos alterados ficam pendentes até tocar em "Salvar tudo" ===== */
const PEND = new Map(); let PEND_DEPOIS = null;
function pend(chave, fn, el) {
  PEND.set(chave, fn); if (el) el.classList.add('mudado');
  let b = document.getElementById('salvaBar');
  if (!b) {
    document.body.insertAdjacentHTML('beforeend', `<div id="salvaBar" class="salvaBar" role="region" aria-label="Alterações não salvas"><span class="dot warn" style="animation:none"></span><span id="salvaN"></span><div class="grow"></div><button class="btn sm ghost" id="salvaX">Descartar</button><button class="btn sm pri" id="salvaOk">Salvar tudo</button></div>`);
    b = document.getElementById('salvaBar');
    document.getElementById('salvaX').onclick = () => { PEND.clear(); barraPend(); if (PEND_DEPOIS) PEND_DEPOIS(); };
    document.getElementById('salvaOk').onclick = salvarPend;
  }
  barraPend();
}
function barraPend() { const b = document.getElementById('salvaBar'); if (!b) return; b.classList.toggle('on', PEND.size > 0); const n = document.getElementById('salvaN'); if (n) n.textContent = `${PEND.size} alteração(ões) sem salvar`; }
async function salvarPend() {
  const bt = document.getElementById('salvaOk'); if (bt) { bt.disabled = true; bt.textContent = 'Salvando…'; }
  let ok = 0; const erros = [];
  for (const [k, fn] of [...PEND]) { try { await fn(); ok++; PEND.delete(k); } catch (e) { erros.push(e.message); } }
  if (bt) { bt.disabled = false; bt.textContent = 'Salvar tudo'; }
  barraPend();
  if (erros.length) toast(`${ok} salvo(s) · ${erros.length} com erro: ${esc(erros[0])}`, 'erro'); else toast(`${ok} alteração(ões) salva(s)`);
  if (!PEND.size && PEND_DEPOIS) PEND_DEPOIS();
}
addEventListener('beforeunload', (e) => { if (PEND.size) { e.preventDefault(); e.returnValue = ''; } });
// a tela só se redesenha sozinha quando a pessoa para de mexer (rolar, clicar, digitar) por alguns segundos
let ULT_MEXEU = 0; ['wheel', 'pointerdown', 'keydown', 'touchstart', 'touchmove'].forEach(ev => addEventListener(ev, () => { ULT_MEXEU = Date.now(); }, { passive: true, capture: true }));
addEventListener('scroll', () => { if (!REDESENHANDO_AGORA) ULT_MEXEU = Date.now(); }, { passive: true, capture: true });
let REDESENHANDO_AGORA = false;
const ocupado = () => {
  if (Date.now() - ULT_MEXEU < 15000) return true; // mexeu há pouco: espera ficar parado
  if (PEND.size) return true; // tem alteração sem salvar: não redesenha a tela por baixo
  if (document.hidden) return true;
  if ($('.ov')) return true; // janela aberta (ficha, grupo, confirmação...)
  const a = document.activeElement; if (a && a.closest('#view') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
  if (String(getSelection?.() || '').length) return true; // a pessoa está selecionando texto
  // formulário com algo digitado e não salvo
  return $$('#view input, #view textarea').some(i => (i.type === 'checkbox' || i.type === 'radio') ? false : i.value !== i.defaultValue);
};
let MUD = { areas: new Set(), t: null, ult: 0, rodando: false };
async function redesenhar() {
  const k = (location.hash.slice(1) || 'inicio').split('/')[0];
  const p = PAGS.find(x => x[0] === k) || PAGS[0];
  const v = $('#view'); if (!v || !V[p[0]]) return;
  const antT = timers, antV = VIVO; timers = []; VIVO = {};
  try { await semPulo(v, async () => { await V[p[0]](v); if (ST && VIVO.status) VIVO.status(ST); }); antT.forEach(clearInterval); }
  catch (e) { timers.forEach(clearInterval); timers = antT; VIVO = antV; console.warn('redesenho', e); }
}
function mudou(areas) {
  for (const a of areas || []) MUD.areas.add(a);
  if (MUD.t) return;
  const espera = Math.max(250, 10000 - (Date.now() - MUD.ult)); // no máximo 1 redesenho a cada 10 s
  MUD.t = setTimeout(async () => {
    MUD.t = null; if (MUD.rodando) return mudou([]);
    const pag = (location.hash.slice(1) || 'inicio').split('/')[0];
    const ar = [...MUD.areas];
    if (ocupado()) return setTimeout(() => mudou([]), 4000); // tenta de novo quando a pessoa parar de mexer
    MUD.areas.clear();
    if (SEM_REDESENHO.has(pag)) return;
    if (VIVO.mudou) { MUD.rodando = true; try { await VIVO.mudou(ar); } finally { MUD.rodando = false; MUD.ult = Date.now(); } return; } // a página cuida
    const relevante = ar.some(a => !AREA_RUIDO[a] || AREA_RUIDO[a].includes(pag));
    if (!relevante) return;
    MUD.rodando = true; try { await redesenhar(); } finally { MUD.rodando = false; MUD.ult = Date.now(); }
  }, espera);
}

/* =============== tema =============== */
const CORES = { garrafa: ['Garrafa', '#0f3d32', '#0b5d48'],  petroleo: ['Petróleo', '#0e4155', '#0e5a78'],  cobalto: ['Cobalto', '#152f6b', '#2449b8'],  violeta: ['Violeta', '#32215f', '#5b3bb0'],  ciano: ['Ciano', '#0b4248', '#0b6a75'],  oliva: ['Oliva', '#2c3f14', '#4a6a1c'],  ambar: ['Âmbar', '#4d3407', '#85590a'],  laranja: ['Laranja', '#5a260e', '#a8440f'],  vermelho: ['Vermelho', '#5a1717', '#a82424'],  rosa: ['Rosa', '#591a3e', '#a52a6c'],  vinho: ['Vinho', '#571b31', '#7d2546'],  grafite: ['Grafite', '#1d2421', '#26302c'] };
const temaSalvo = () => localStorage.getItem('astaTema3') || 'claro';
function corBarra() { $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--barra').trim(); }
function redesenhaGraficos() { if (document.querySelector('.uplot, .gr svg')) setTimeout(() => { redesenhar().catch(() => { }); }, 30); } // os gráficos guardam a cor quando são criados
async function cor(n) { const ant = document.documentElement.dataset.cor; document.documentElement.dataset.cor = n; corBarra(); try { const r = await api('/api/eco/link', { acao: 'cor', cor: n }); toast(r.msg || 'Cor trocada'); } catch (e) { document.documentElement.dataset.cor = ant; toast(esc(e.message), 'erro'); } }
function salvaTema(t) { localStorage.setItem('astaTema3', t); const cl = t === 'auto' ? !matchMedia('(prefers-color-scheme: dark)').matches : t === 'claro'; document.documentElement.classList.toggle('claro', cl); corBarra(); redesenhaGraficos(); }
function tema() { salvaTema(document.documentElement.classList.contains('claro') ? 'escuro' : 'claro'); }
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (temaSalvo() === 'auto') salvaTema('auto'); });
corBarra();
const APAR_P = { fundo: 'padrao', cantos: 'suaves', dens: 'normal', escala: '100', menu: 'lado', faixa: 'nao' };
const APAR = { ...APAR_P };
function aparencia(k, v) {
  if (k) { APAR[k] = v; try { localStorage.setItem('astaApar3', JSON.stringify(APAR)); } catch { } }
  for (const [c, x] of Object.entries(APAR)) document.documentElement.dataset[c] = x;
}
try { Object.assign(APAR, JSON.parse(localStorage.getItem('astaApar3') || '{}')); if (!localStorage.getItem('astaV10901')) { localStorage.setItem('astaV10901', '1'); APAR.faixa = 'nao'; localStorage.setItem('astaApar3', JSON.stringify(APAR)); } } catch { }
aparencia();

/* =============== tempo real =============== */
let ST = null, ES = null, ultimo = 0;
function conectar() {
  if (ES) ES.close();
  ES = new EventSource(`/api/eventos?t=${encodeURIComponent(TOKEN)}`);
  ES.addEventListener('status', (e) => { const ant = ST?.bot?.conectado; ST = JSON.parse(e.data); ultimo = Date.now(); if (ant !== undefined && ant !== ST.bot.conectado) avisar('wifi', ST.bot.conectado ? 'ok' : 'bad', ST.bot.conectado ? 'Bot conectado de novo' : 'Bot desconectou do WhatsApp', ST.bot.conectado ? 'tudo funcionando' : 'ele tenta voltar sozinho', true); pintarTopo(); VIVO.status?.(ST); });
  ES.addEventListener('cmd', (e) => VIVO.cmd?.(JSON.parse(e.data)));
  ES.addEventListener('log', (e) => VIVO.log?.(JSON.parse(e.data)));
  ES.addEventListener('amostra', (e) => { const a = JSON.parse(e.data); if (ST) { ST.amostras.push(a); if (ST.amostras.length > 120) ST.amostras.shift(); } VIVO.amostra?.(a); });
  ES.addEventListener('grupo', (e) => { const g = JSON.parse(e.data); const ac = { add: ['entrou', 'ok', 'entrou', 'entraram'], remove: ['saiu', 'bad', 'saiu', 'saíram'], promote: ['coroa', 'ac', 'virou admin', 'viraram admin'], demote: ['coroa', 'warn', 'deixou de ser admin', 'deixaram de ser admin'] }[g.acao]; if (ac) avisar(ac[0], ac[1], g.n > 1 ? `${g.n} pessoas ${ac[3]}` : `Alguém ${ac[2]}`, g.nome || 'num grupo', false); VIVO.grupo?.(g); });
  ES.addEventListener('eco', (e) => VIVO.eco?.(JSON.parse(e.data)));
  ES.addEventListener('mudou', (e) => { try { mudou(JSON.parse(e.data).areas); } catch { } });
  ES.addEventListener('ecoprot', (e) => { const a = JSON.parse(e.data); avisar('alerta', 'bad', a.tipo === 'funil' ? 'Proteção: várias contas → 1 pessoa' : 'Proteção: ganho suspeito', String(a.texto || '').replace(/\*/g, '').split('\n')[0].slice(0, 90), true); const b = document.getElementById('eProtB'); if (b) { b.style.display = ''; b.textContent = (+b.textContent || 0) + 1; } });
  ES.addEventListener('ecoalerta', (e) => { const a = JSON.parse(e.data); avisar('moedas', a.var1h > 0 ? 'ok' : 'bad', `Bolsa: ${a.k} ${a.var1h > 0 ? 'subindo' : 'caindo'} ${a.var1h.toFixed(1).replace('.', ',')}% em 1h`, 'avisei nos grupos RPG', true); });
  ES.addEventListener('agenda', () => { avisar('agenda', 'ac', 'Mensagem agendada enviada', 'confira em Agendados', true); VIVO.agenda?.(); });
  ES.addEventListener('log', (e) => { const l = JSON.parse(e.data); if (l.tipo === 'erro' && Date.now() - (window.__ultErr || 0) > 30000) { window.__ultErr = Date.now(); avisar('alerta', 'bad', 'Erro no bot', l.txt.split('\n')[0].slice(0, 90), true); } });
  ES.onerror = () => { $('#vDot').className = 'dot warn'; $('#vTx').textContent = 'reconectando'; };
}
setInterval(() => { if (ultimo && Date.now() - ultimo > 5000) { $('#vDot').className = 'dot warn'; $('#vTx').textContent = 'reconectando'; } }, 2000);
/* avisos (sino) */
let AV = []; try { AV = JSON.parse(localStorage.getItem('astaAvisos') || '[]'); } catch { }
const naoLidos = () => AV.filter(a => !a.lido).length;
function pintarSino() { const b = $('#nB'); const n = naoLidos(); b.style.display = n ? 'flex' : 'none'; b.textContent = n > 9 ? '9+' : n; }
function avisar(icone, tipo, titulo, sub, comToast) {
  AV.unshift({ icone, tipo, titulo, sub, at: Date.now() }); AV = AV.slice(0, 60);
  try { localStorage.setItem('astaAvisos', JSON.stringify(AV)); } catch { }
  pintarSino(); if (comToast) toast(`<b>${esc(titulo)}</b> · ${esc(sub)}`, tipo === 'bad' ? 'erro' : 'ok');
  const l = $('#ntfL'); if (l) l.innerHTML = listaAvisos();
}
const listaAvisos = () => AV.map(a => `<div class="it" style="${a.lido ? '' : 'background:rgba(var(--acRgb),.05)'}"><div class="nic ${a.tipo}">${ic(a.icone)}</div><div class="t"><b style="font-size:13px">${esc(a.titulo)}</b><span>${esc(a.sub)}</span></div><span class="mut sm" style="flex:none">${quando(a.at)}</span></div>`).join('') || '<div class="empty">Nenhum aviso ainda.<br>Entradas, saídas, erros e quedas aparecem aqui na hora.</div>';
function avisos() {
  const ja = $('.ntf'); if (ja) { ja.fechar(); return; }
  const d = document.createElement('div'); d.className = 'box ntf';
  d.innerHTML = `<div class="hd"><h2>Avisos</h2><div class="grow"></div><button class="btn sm ghost" id="ntfLimpar">Limpar</button></div><div class="list" id="ntfL">${listaAvisos()}</div>`;
  document.body.appendChild(d); d.fechar = VOLTA.abrir(() => d.remove());
  AV.forEach(a => a.lido = true); try { localStorage.setItem('astaAvisos', JSON.stringify(AV)); } catch { } pintarSino();
  $('#ntfLimpar').onclick = () => { AV = []; localStorage.removeItem('astaAvisos'); $('#ntfL').innerHTML = listaAvisos(); };
  setTimeout(() => document.addEventListener('click', function fora(e) { if (!d.contains(e.target) && !e.target.closest('.bell')) { d.fechar(); document.removeEventListener('click', fora); } }), 0);
}
/* busca rápida (Ctrl+K) */
const ACOES = [['Reiniciar o bot', () => reiniciar(), 'inicio'], ['Ligar ou desligar manutenção', () => manut(), 'config'], ['Baixar backup dos dados', () => backup(), 'baixar'], ['Tema claro ou escuro', () => tema(), 'config'], ['Agendar uma mensagem', () => { location.hash = 'agendados'; setTimeout(() => window.novoAgenda?.(), 500); }, 'agenda']];
async function paleta() {
  if ($('.pal')) return;
  const d = document.createElement('div'); d.className = 'pal';
  d.innerHTML = `<div class="box"><input id="pQ" placeholder="Ir para página, grupo ou ação…" autocomplete="off"><div class="list" id="pL"></div></div>`;
  document.body.appendChild(d);
  let itens = [], sel = 0, gs = GR?.grupos || null;
  const pintar = () => {
    const q = $('#pQ')?.value.toLowerCase().trim() || '';
    itens = [
      ...ROTAS.map(r => ({ t: r.nome, s: r.areaNome, i: null, f: () => { location.hash = r.h; } })),
      ...ACOES.map(a => ({ t: a[0], s: 'Ação', i: a[2], f: a[1] })),
      ...(gs || []).map(g => ({ t: g.nome, s: `${g.membros} membros`, i: 'grupos', f: () => { location.hash = 'grupos'; setTimeout(() => abrirG(g.id), 600); } }))
    ].filter(x => !q || `${x.t} ${x.s}`.toLowerCase().includes(q)).slice(0, 40);
    sel = Math.min(sel, Math.max(0, itens.length - 1));
    if (!$('#pL')) return;
    $('#pL').innerHTML = itens.map((x, k) => `<div class="it click ${k === sel ? 'sel' : ''}" data-k="${k}"><div class="t"><b>${esc(x.t)}</b></div><span class="mut sm">${x.s}</span></div>`).join('') || '<div class="empty">Nada encontrado</div>';
    $$('#pL .it').forEach(el => el.onclick = () => ir(Number(el.dataset.k)));
  };
  if (!gs) api('/api/grupos').then(r => { GR = GR || r; gs = r.grupos; pintar(); }).catch(() => { });
  const fechar = VOLTA.abrir(() => d.remove());
  const ir = (k) => { const x = itens[k]; if (!x) return; fechar(); x.f(); };
  $('#pQ').oninput = () => { sel = 0; pintar(); };
  $('#pQ').onkeydown = (e) => { if (e.key === 'ArrowDown') { sel = Math.min(itens.length - 1, sel + 1); pintar(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); pintar(); e.preventDefault(); } else if (e.key === 'Enter') ir(sel); else if (e.key === 'Escape') fechar(); };
  d.onclick = (e) => { if (e.target === d) fechar(); };
  pintar(); $('#pQ').focus();
}
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); paleta(); } });
async function manut() { const r = await faz(() => api('/api/config', { chave: 'manutencao' })); toast(r.valor ? 'Manutenção ligada: só você usa o bot' : 'Manutenção desligada'); }
function backup() { const a = document.createElement('a'); a.href = img('/api/backup'); a.download = ''; document.body.appendChild(a); a.click(); a.remove(); toast('Baixando o backup…', 'info'); }
/* valor ao passar o dedo ou o mouse no gráfico */
function dicaSvg(box, pontos) {
  const w = box.querySelector('svg'); if (!w || !pontos.length) return;
  box.classList.add('chw');
  let tip = box.querySelector('.tip'), vl = box.querySelector('.vline');
  if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; box.appendChild(tip); vl = document.createElement('div'); vl.className = 'vline'; box.appendChild(vl); }
  const esconder = () => { tip.style.display = vl.style.display = 'none'; };
  const mover = (cx) => {
    const r = w.getBoundingClientRect(), br = box.getBoundingClientRect();
    const pl = 30 * r.width / (w.viewBox.baseVal.width || r.width);
    const k = Math.round((cx - r.left - pl) / (r.width - pl) * (pontos.length - 1));
    if (k < 0 || k >= pontos.length) return esconder();
    const x = r.left - br.left + pl + (r.width - pl) * k / Math.max(1, pontos.length - 1);
    const p = pontos[k];
    tip.innerHTML = `<span class="mut">${esc(p.rotulo)}</span>${p.valores.map(v => `<b><span style="color:${v[2]}">●</span> ${esc(v[0])}: ${v[1]}</b>`).join('')}`;
    tip.style.display = vl.style.display = 'block'; tip.style.left = Math.min(br.width - 70, Math.max(70, x)) + 'px'; tip.style.top = (r.top - br.top + 40) + 'px'; vl.style.left = x + 'px';
  };
  w.onmousemove = (e) => mover(e.clientX); w.onmouseleave = esconder;
  w.ontouchstart = w.ontouchmove = (e) => mover(e.touches[0].clientX); w.ontouchend = () => setTimeout(esconder, 1500);
}
const argsTxt = (a) => { try { const o = JSON.parse(a); return Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}: ${String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/@s\.whatsapp\.net|@lid/g, '')}`).join(', '); } catch { return String(a || '').replace(/[{}"[\]]|@s\.whatsapp\.net/g, ' '); } };
const nomeLimpo = (n) => String(n || '').replace(/[^\p{Script=Latin}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim() || 'ASTA MD'; // sem enfeites no nome (os do WhatsApp continuam)
function pintarTopo() {
  const s = ST, on = s.bot.conectado;
  $('#vDot').className = 'dot ' + (on ? 'ok' : 'bad'); $('#vTx').textContent = on ? 'Ao vivo' : 'Desconectado';
  const nm = nomeLimpo(s.bot.nome); if ($('#sNome').textContent !== nm) $('#sNome').textContent = nm;
  const el = $('#sAv'); if (!el.dataset.ok) { el.dataset.ok = 1; el.textContent = ini(nm); if (s.bot.jid) { const im = new Image(); im.onload = () => el.appendChild(im); im.src = img('/img/foto?jid=' + encodeURIComponent(s.bot.jid)); } }
  pintarContas();
}

/* =============== páginas =============== */
const V = {};
/* =============== PÁGINA GRÁFICOS: economia, uso do bot, por pessoa e por grupo =============== */
V.graficos = async (v) => {
  const partes = location.hash.slice(1).split('/'); let aba = partes[1] || sessionStorage.getItem('grAba') || 'eco', alvo = partes[2] ? decodeURIComponent(partes[2]) : null;
  let dias = Number(sessionStorage.getItem('grDias')) || 14;
  const dm = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
  const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], HRS = Array.from({ length: 24 }, (_, i) => i + 'h');
  const caixa = (id, titulo, sub = '', extra = '') => `<div class="box"><div class="hd"><h2>${titulo}</h2>${sub ? `<span class="sub">${sub}</span>` : ''}<div class="grow"></div>${extra}</div><div class="bd"><div id="${id}"></div></div></div>`;
  const kpi = (l, val, s = '') => `<div class="kpi"><div class="l">${l}</div><div class="v">${val}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
  const pintar = async () => {
    sessionStorage.setItem('grAba', aba); sessionStorage.setItem('grDias', dias);
    v.innerHTML = `<div class="row" style="margin-bottom:var(--gap);gap:10px"><div class="seg" id="grA" hidden>${[['eco', 'Dinheiro'], ['uso', 'Uso do bot'], ['pessoa', 'Por pessoa'], ['grupo', 'Por grupo']].map(([k, n]) => `<button data-a="${k}" class="${k === aba ? 'on' : ''}">${n}</button>`).join('')}</div><div class="grow"></div><div class="seg" id="grD">${[7, 14, 30, 60].map(d => `<button data-d="${d}" class="${d === dias ? 'on' : ''}">${d} dias</button>`).join('')}</div></div><div id="grC"><div class="empty"><span class="spin"></span></div></div>`;
    $$('#grA button').forEach(b => b.onclick = () => { aba = b.dataset.a; alvo = null; history.replaceState(history.state, '', '#graficos/' + aba); marcarNav('graficos'); semPulo(v, pintar, () => window.scrollTo(0, 0)); });
    $$('#grD button').forEach(b => b.onclick = () => { dias = +b.dataset.d; semPulo(v, pintar); });
    const C = $('#grC');
    try { await ({ eco, uso, pessoa, grupo }[aba] || eco)(C); } catch (e) { C.innerHTML = `<div class="box empty">${esc(e.message)}</div>`; }
  };
  const usoGraficos = (C, u, pre = 'u', ant = null) => {
    GF.barras($(`#${pre}Dia`, C), { cats: u.porDia.map(d => dm(d.dia)), series: [{ nome: 'Este período', vals: u.porDia.map(d => d.total) }, ...(ant ? [{ nome: 'Período anterior', vals: ant, cor: 'var(--bd2)' }] : [])], fmt: N, rotDica: (i) => `${dm(u.porDia[i].dia)}${ant ? ' × mesmo dia do período anterior' : ''}` });
    GF.barras($(`#${pre}Uni`, C), { cats: u.porDia.map(d => dm(d.dia)), series: [{ nome: 'Pessoas diferentes', vals: u.porDia.map(d => d.unicos), cor: 'var(--g3)' }], fmt: N });
    GF.calor($(`#${pre}Cal`, C), { linhas: SEM, cols: HRS, vals: u.heat, unidade: 'Comandos' });
    GF.barrasH($(`#${pre}Cmd`, C), { itens: u.cmds.map(([c, n]) => ({ nome: '.' + c, v: n })), fmt: N });
    GF.barrasH($(`#${pre}Quem`, C), { itens: u.quem.map(x => ({ nome: x.nome || tel(x.numero), sub: x.nome ? tel(x.numero) : '', v: x.n, cor: 'var(--g3)' })), fmt: N });
  };
  const blocoUso = (pre, grupos = false) => `<div class="grid c2">${caixa(pre + 'Dia', 'Comandos por dia')}${caixa(pre + 'Uni', 'Pessoas diferentes por dia')}</div>
    <div class="mt">${caixa(pre + 'Cal', 'Quando usam', 'dia da semana × hora · mais escuro = mais comandos')}</div>
    <div class="grid ${grupos ? 'c3' : 'c2'} mt">${caixa(pre + 'Cmd', 'Comandos mais usados')}${caixa(pre + 'Quem', 'Quem mais usa')}${grupos ? caixa(pre + 'Gru', 'Grupos mais ativos') : ''}</div>`;

  async function eco(C) {
    const r = await api(`/api/graficos?tipo=geral&dias=${dias}`); const s = r.serie, u = r.agora || s.at(-1) || {}, q = r.riqueza;
    const totEnt = r.mov.dias.reduce((a, d) => a + d.ent, 0), totSai = r.mov.dias.reduce((a, d) => a + d.sai, 0);
    C.innerHTML = `<div class="kpis">${kpi('Dinheiro em circulação', abv((u.carteiras || 0) + (u.bancos || 0)), 'carteiras + bancos')}${kpi('Investido na bolsa', abv(u.investido || 0))}${kpi(`Entrou em ${dias} dias`, `<span style="color:var(--ok)">+${abv(totEnt)}</span>`, `saiu ${abv(totSai)}`)}${kpi('Os 10% mais ricos têm', q.top10.toFixed(0) + '%', `do dinheiro de ${N(q.jogadores)} pessoas`)}</div>
      <div class="grid c21 mt">${caixa('gCirc', 'Dinheiro em circulação', 'carteiras, bancos e bolsa')}${caixa('gComp', 'Onde está o dinheiro agora')}</div>
      <div class="grid c2 mt">${caixa('gMov', 'Entrou e saiu por dia', 'ganhos × gastos de todo mundo')}${caixa('gSal', 'Saldo de cada dia', 'entrou menos saiu')}</div>
      <div class="grid c2 mt">${caixa('gCmd', 'O que mais mexe no dinheiro', 'por comando · verde entrou, laranja saiu')}${caixa('gHora', 'Horário em que o dinheiro mais mexe')}</div>
      <div class="grid c2 mt">${caixa('gFx', 'Quantas pessoas em cada faixa', 'patrimônio: carteira + banco + bolsa')}${caixa('gTop', 'Mais ricos', 'toque para ver os gráficos da pessoa')}</div>
      <div class="grid c3 mt">${caixa('gConc', 'Concentração', 'quanto do dinheiro está com os mais ricos')}${caixa('gDiv', 'Dívidas e tesouro')}${caixa('gJog', 'Jogadores com conta')}</div>`;
    const pts = (k) => s.map(p => [p.t, p[k]]);
    GF.linha($('#gCirc'), { series: [{ nome: 'Carteiras', pts: pts('carteiras') }, { nome: 'Bancos', pts: pts('bancos') }, { nome: 'Bolsa', pts: pts('investido') }], min0: true });
    GF.compo($('#gComp'), { partes: [{ nome: 'Carteiras', v: u.carteiras || 0 }, { nome: 'Bancos', v: u.bancos || 0 }, { nome: 'Bolsa', v: u.investido || 0 }] });
    const cats = r.mov.dias.map(d => dm(d.dia));
    GF.barras($('#gMov'), { cats, series: [{ nome: 'Entrou', vals: r.mov.dias.map(d => d.ent), cor: 'var(--g3)' }, { nome: 'Saiu', vals: r.mov.dias.map(d => d.sai), cor: 'var(--g2)' }, ...(r.entAnt ? [{ nome: 'Entrou no período anterior', vals: r.entAnt, cor: 'var(--bd2)' }] : [])] });
    GF.barras($('#gSal'), { cats, series: [{ nome: 'Saldo', vals: r.mov.dias.map(d => d.ent - d.sai), cor: 'var(--g1)' }] });
    GF.barrasH($('#gCmd'), { itens: r.mov.cmds.map(c => ({ nome: '.' + c.cmd, v: c.ent + c.sai, sub: `+${abv(c.ent)} · −${abv(c.sai)}`, partes: [[c.ent, 'var(--g3)', 'Entrou'], [c.sai, 'var(--g2)', 'Saiu']] })) });
    GF.barras($('#gHora'), { cats: HRS, series: [{ nome: 'Dinheiro movimentado', vals: r.mov.porHora, cor: 'var(--g7)' }], rotDica: (i) => `${i}h às ${i + 1}h` });
    GF.barras($('#gFx'), { cats: q.faixas.map(f => f.curto), series: [{ nome: 'Pessoas', vals: q.faixas.map(f => f.n) }], fmt: N, rotDica: (i) => q.faixas[i].nome });
    GF.barrasH($('#gTop'), { itens: q.top.map(x => ({ nome: x.nome, v: x.v, click: () => { location.hash = '#graficos/pessoa/' + encodeURIComponent(x.id); } })) });
    GF.compo($('#gConc'), { partes: [{ nome: '1% mais rico', v: q.top1 }, { nome: 'próximos 9%', v: Math.max(0, q.top10 - q.top1) }, { nome: 'próximos 40%', v: Math.max(0, q.top50 - q.top10) }, { nome: 'metade de baixo', v: Math.max(0, 100 - q.top50) }], fmt: (x) => x.toFixed(1).replace('.', ',') + '%', semPct: true });
    GF.linha($('#gDiv'), { series: [{ nome: 'Dívidas', pts: pts('dividas'), cor: 'var(--g2)' }, { nome: 'Tesouro', pts: pts('tesouro'), cor: 'var(--g4)' }], min0: true });
    GF.linha($('#gJog'), { series: [{ nome: 'Jogadores', pts: pts('jogadores'), cor: 'var(--g3)' }], fmt: N, h: 200 });
  }
  async function uso(C) {
    const r = await api(`/api/graficos?tipo=geral&dias=${dias}`); const u = r.uso; const tot = u.porDia.reduce((a, d) => a + d.total, 0);
    const totA = (r.usoAnt || []).reduce((a, b) => a + b, 0); const difA = totA ? (tot / totA - 1) * 100 : null;
    C.innerHTML = `<div class="kpis">${kpi(`Comandos em ${dias} dias`, N(tot), difA === null ? 'sem período anterior' : `<span style="color:${difA >= 0 ? 'var(--ok)' : 'var(--bad)'}">${difA >= 0 ? '▲' : '▼'} ${Math.abs(difA).toFixed(0)}%</span> vs. ${dias} dias antes`)}${kpi('Média por dia', N(Math.round(tot / Math.max(1, u.porDia.length))))}${kpi('Mais pessoas num dia', N(Math.max(0, ...u.porDia.map(d => d.unicos))))}${kpi('Grupo mais ativo', esc(u.grupos[0]?.nome || '—'), u.grupos[0] ? N(u.grupos[0].n) + ' comandos' : '')}</div><div class="mt">${blocoUso('u', true)}</div>`;
    usoGraficos(C, u, 'u', r.usoAnt);
    GF.barrasH($('#uGru'), { itens: u.grupos.map(x => ({ nome: x.nome, v: x.n, cor: 'var(--g7)', click: () => { location.hash = '#graficos/grupo/' + encodeURIComponent(x.id); } })), fmt: N });
  }
  async function pessoa(C) {
    C.innerHTML = `<div class="box"><div class="bd"><input class="inp" id="gpB" placeholder="Buscar pessoa por nome ou número" value=""><div class="list mt" id="gpL" style="max-height:260px;overflow:auto"></div></div></div><div id="gpV" class="mt"></div>`;
    const buscar = async () => { const t = $('#gpB').value.trim(); const r = await api('/api/eco/pessoas?q=' + encodeURIComponent(t)); $('#gpL').innerHTML = r.itens.slice(0, 30).map(x => `<div class="it click" data-id="${esc(x.id)}">${avatar(pesNome2(x), null, 30)}<div class="t"><b>${esc(pesNome2(x))}</b><span>${abv(x.carteira + x.banco)}</span></div></div>`).join('') || '<div class="empty">Ninguém encontrado</div>'; $$('#gpL [data-id]').forEach(el => el.onclick = () => { alvo = el.dataset.id; history.replaceState(history.state, '', '#graficos/pessoa/' + encodeURIComponent(alvo)); ver(); }); };
    let tm; $('#gpB').oninput = () => { clearTimeout(tm); tm = setTimeout(buscar, 250); };
    const ver = async () => {
      if (!alvo) { $('#gpV').innerHTML = '<div class="box empty">Escolha uma pessoa para ver os gráficos dela.</div>'; return; }
      $('#gpL').innerHTML = ''; let r; try { r = await api(`/api/graficos?tipo=pessoa&dias=${dias}&id=${encodeURIComponent(alvo)}`); } catch (e) { $('#gpV').innerHTML = `<div class="box empty">${esc(e.message)}</div>`; return; } const a = r.agora;
      $('#gpV').innerHTML = `<div class="row" style="gap:12px;margin-bottom:12px">${avatar(r.nome, null, 44)}<div><b style="font-size:18px">${esc(r.nome)}</b><div class="sm mut">últimos ${dias} dias</div></div></div>
        <div class="kpis">${kpi('Carteira', abv(a.carteira))}${kpi('Banco', abv(a.banco))}${kpi('Bolsa', abv(a.investido))}${kpi('Dívida', a.divida ? `<span style="color:var(--bad)">${abv(a.divida)}</span>` : '0')}</div>
        <div class="grid c21 mt">${caixa('pPat', 'Patrimônio', 'carteira + banco + bolsa − dívida')}${caixa('pComp', 'Onde está o dinheiro dela')}</div>
        <div class="grid c2 mt">${caixa('pSal', 'Carteira e banco', 'saldo depois de cada movimento')}${caixa('pMov', 'Ganhou e gastou por dia')}</div>
        <div class="grid c2 mt">${caixa('pCmd', 'De onde vem e para onde vai', 'por comando · verde entrou, laranja saiu')}${caixa('uDia', 'Comandos por dia')}</div>
        <div class="mt">${caixa('uCal', 'Quando ela usa o bot', 'dia da semana × hora')}</div>`;
      GF.linha($('#pPat'), { series: [{ nome: 'Patrimônio', pts: r.patrimonio }] });
      GF.compo($('#pComp'), { partes: [{ nome: 'Carteira', v: a.carteira }, { nome: 'Banco', v: a.banco }, { nome: 'Bolsa', v: a.investido }] });
      GF.linha($('#pSal'), { series: [{ nome: 'Carteira', pts: r.carteira }, { nome: 'Banco', pts: r.banco }], min0: true });
      GF.barras($('#pMov'), { cats: r.mov.dias.map(d => dm(d.dia)), series: [{ nome: 'Ganhou', vals: r.mov.dias.map(d => d.ent), cor: 'var(--g3)' }, { nome: 'Gastou', vals: r.mov.dias.map(d => d.sai), cor: 'var(--g2)' }] });
      GF.barrasH($('#pCmd'), { itens: r.mov.cmds.map(c => ({ nome: '.' + c.cmd, v: c.ent + c.sai, sub: `+${abv(c.ent)} · −${abv(c.sai)}`, partes: [[c.ent, 'var(--g3)', 'Entrou'], [c.sai, 'var(--g2)', 'Saiu']] })) });
      GF.barras($('#uDia'), { cats: r.uso.porDia.map(d => dm(d.dia)), series: [{ nome: 'Comandos', vals: r.uso.porDia.map(d => d.total) }], fmt: N });
      GF.calor($('#uCal'), { linhas: SEM, cols: HRS, vals: r.uso.heat, unidade: 'Comandos' });
    };
    await buscar(); await ver();
  }
  async function grupo(C) {
    const gs = (await api('/api/grupos')).grupos;
    C.innerHTML = `<div class="box"><div class="bd"><select class="inp" id="ggS"><option value="">Escolha um grupo…</option>${gs.map(g => `<option value="${esc(g.id)}" ${g.id === alvo ? 'selected' : ''}>${esc(g.nome)} (${g.membros})</option>`).join('')}</select></div></div><div id="ggV" class="mt"></div>`;
    const ver = async () => {
      if (!alvo) { $('#ggV').innerHTML = '<div class="box empty">Escolha um grupo para ver os gráficos dele.</div>'; return; }
      const r = await api(`/api/graficos?tipo=grupo&dias=${dias}&id=${encodeURIComponent(alvo)}`); const u = r.uso; const tot = u.porDia.reduce((a, d) => a + d.total, 0);
      $('#ggV').innerHTML = `<div class="kpis">${kpi('Membros', N(r.membros))}${kpi(`Comandos em ${dias} dias`, N(tot))}${kpi('Média por dia', N(Math.round(tot / Math.max(1, u.porDia.length))))}${kpi('Quem mais usa', esc(u.quem[0]?.nome || '—'))}</div><div class="mt">${blocoUso('u')}</div>`;
      usoGraficos($('#ggV'), u, 'u', r.usoAnt);
    };
    $('#ggS').onchange = () => { alvo = $('#ggS').value || null; history.replaceState(history.state, '', '#graficos/grupo/' + encodeURIComponent(alvo || '')); ver(); };
    await ver();
  }
  await pintar();
};
const pesNome2 = (x) => (x.nome && /[\p{L}\p{N}]/u.test(x.nome) ? x.nome : null) || (x.num ? tel(x.num) : x.id ? 'Jogador ' + String(x.id).split('@')[0].slice(-4) : 'Sem nome');


V.ia = async (v) => {
  let D = await api('/api/ia'); let c = D.cfg;
  const op = (k, t, s = '') => `<label class="op"><div class="t"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div>${sw(`data-ik="${k}"`, c[k])}</label>`;
  const pintar = () => {
    v.innerHTML = `<div class="hero" style="margin-bottom:var(--gap)"><h2 style="margin:0 0 6px">IA ${esc(c.nome)}</h2><p style="margin:0;color:var(--tx2)">${D.pronto ? `✅ Ligada · ${c.provedor === 'groq' ? 'Groq · ' + esc(c.modeloGroq) : 'Google Gemini · ' + esc(c.modeloGemini)}` : '❌ Desligada ou sem chave'} — ela conversa e <b>usa os comandos do bot</b> por quem pediu (cada um só consegue o que já pode fazer).</p><div class="row" style="margin-top:14px;gap:10px"><label class="row" style="gap:10px;font-weight:600">${sw('data-ik="ligado"', c.ligado)} IA ligada</label></div></div>
    <div class="grid c2" style="align-items:start">
      <div class="col">
        <div class="box"><div class="hd"><h2>Provedor e chave</h2></div><div class="bd col" style="gap:12px">
          <div class="seg" id="iaP"><button data-p="gemini" class="${c.provedor !== 'groq' ? 'on' : ''}">Google Gemini</button><button data-p="groq" class="${c.provedor === 'groq' ? 'on' : ''}">Groq</button></div>
          <div><label class="lb">Chave da API do Google (aistudio.google.com › Get API key)</label><input class="inp" type="password" autocomplete="off" data-iv="chaveGemini" value="${esc(c.chaveGemini)}" placeholder="AIza..."></div>
          <div><label class="lb">Modelo do Gemini</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" list="iaLG" data-iv="modeloGemini" value="${esc(c.modeloGemini)}"><datalist id="iaLG"></datalist><button class="btn" data-ml="gemini">Carregar lista</button></div></div>
          <div><label class="lb">Chave da API da Groq (console.groq.com › API Keys)</label><input class="inp" type="password" autocomplete="off" data-iv="chaveGroq" value="${esc(c.chaveGroq)}" placeholder="gsk_..."></div>
          <div><label class="lb">Modelo da Groq</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" list="iaLQ" data-iv="modeloGroq" value="${esc(c.modeloGroq)}"><datalist id="iaLQ"></datalist><button class="btn" data-ml="groq">Carregar lista</button></div></div>
          <div class="sm mut">🔒 As chaves ficam só no seu PC (dados/database/ia-agente.json): não vão para o zip do GitHub nem aparecem aqui depois de salvas.</div>
        </div></div>
        <div class="box"><div class="hd"><h2>Jeito dela</h2></div><div class="bd col" style="gap:12px">
          <div><label class="lb">Nome (as pessoas podem chamar começando a mensagem com ele)</label><input class="inp" data-iv="nome" value="${esc(c.nome)}"></div>
          <div><label class="lb">Personalidade</label><textarea class="inp" rows="4" data-iv="personalidade" style="height:auto;padding:10px 12px">${esc(c.personalidade)}</textarea></div>
          <div class="grid c2" style="gap:10px"><div><label class="lb">Criatividade (0 a 1)</label><input class="inp num" data-iv="temperatura" value="${c.temperatura}"></div><div><label class="lb">Máx. de ações por pedido</label><input class="inp num" data-iv="maxPassos" value="${c.maxPassos}"></div></div>
        </div></div>
      </div>
      <div class="col">
        <div class="box"><div class="hd"><h2>Quando ela responde</h2></div>${op('comandoIa', 'Com o comando .ia', 'ex.: .ia abre uma cafeteria pra mim')}${op('responderMencao', 'Quando marcam ou respondem o bot no grupo')}${op('responderNome', 'Quando a mensagem começa com o nome dela', `ex.: "${esc(c.nome)}, quanto eu tenho?"`)}${op('responderPrivado', 'Todas as mensagens no privado (sem comando)')}</div>
        <div class="box"><div class="hd"><h2>O que ela pode fazer</h2><span class="sub">os comandos ainda conferem a permissão de quem pediu</span></div>${op('podeComandosMembros', 'Rodar comandos para membros')}${op('podeComandosAdm', 'Rodar comandos para admins')}${op('podeComandosDono', 'Rodar comandos para você (dono)')}${op('podeMandarMensagem', 'Mandar mensagem para outros chats', 'só quando você pede')}
          <div class="bd"><label class="lb">Comandos que a IA NUNCA pode usar</label><textarea class="inp" rows="3" data-iv="proibidos" style="height:auto;padding:10px 12px">${esc(c.proibidos)}</textarea><div class="grid c2 mt" style="gap:10px"><div><label class="lb">Perguntas por minuto (por pessoa)</label><input class="inp num" data-iv="limitePorMinuto" value="${c.limitePorMinuto}"></div></div></div></div>
        <div class="box"><div class="hd"><h2>Moderação automática</h2><span class="sub">cada grupo liga com .iamoderar on</span></div>${op('moderacao', 'Permitir moderação automática')}${op('moderarSpam', 'Apagar spam, flood e golpes')}${op('moderarOfensa', 'Apagar ofensas pesadas e ameaças')}${op('moderarLinks', 'Apagar divulgação de outros grupos')}
          <div class="list">${D.moderados.map(g => `<div class="it"><div class="t"><b>${esc(g.nome)}</b><span>moderando</span></div><button class="btn sm ghost" data-md="${esc(g.id)}">Desligar</button></div>`).join('') || '<div class="empty sm">Nenhum grupo com moderação ligada.</div>'}</div></div>
      </div>
    </div>
    <div class="row mt" style="justify-content:flex-end;gap:8px"><button class="btn pri" id="iaS">Salvar</button></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Testar aqui</h2><span class="sub">os comandos não rodam de verdade no teste</span></div><div class="bd col" style="gap:10px"><div id="iaChat" class="col" style="gap:8px;max-height:320px;overflow:auto"></div><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="iaT" placeholder="Pergunte algo… ex.: como abro uma empresa?"><button class="btn pri" id="iaE">Enviar</button></div></div></div>
      <div class="box"><div class="hd"><h2>O que a IA fez</h2></div><div class="list" style="max-height:380px;overflow:auto">${D.log.map(x => `<div class="it"><div class="t"><b style="white-space:normal">${esc(x.acao || x.pergunta || '')}</b><span>${dataBR(x.t)} · ${esc(x.chat || '')}${x.usou?.length ? ' · usou ' + esc(x.usou.join(', ')) : ''}</span></div></div>`).join('') || '<div class="empty">Nada ainda.</div>'}</div></div>
    </div>`;
    const novos = {};
    $$('[data-ik]', v).forEach(i => i.onchange = () => { novos[i.dataset.ik] = i.checked; c[i.dataset.ik] = i.checked; if (i.dataset.ik === 'ligado') salvar(); });
    $$('[data-iv]', v).forEach(i => i.oninput = () => { novos[i.dataset.iv] = i.value; });
    $$('#iaP button').forEach(b => b.onclick = () => { $$('#iaP button').forEach(x => x.classList.toggle('on', x === b)); novos.provedor = b.dataset.p; c.provedor = b.dataset.p; });
    $$('[data-ml]', v).forEach(b => b.onclick = async () => { const p = b.dataset.ml; const ch = $(`[data-iv="${p === 'groq' ? 'chaveGroq' : 'chaveGemini'}"]`, v).value; b.disabled = true; try { const r = await api(`/api/ia/modelos?provedor=${p}&chave=${encodeURIComponent(/^•/.test(ch) ? '' : ch)}`); $(p === 'groq' ? '#iaLQ' : '#iaLG').innerHTML = r.itens.map(m => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join(''); toast(`${r.itens.length} modelos — toque no campo para escolher`); } catch (e) { toast(esc(e.message), 'erro'); } b.disabled = false; });
    $$('[data-md]', v).forEach(b => b.onclick = async () => { await faz(() => api('/api/ia/moderacao', { gid: b.dataset.md, on: false }), 'Moderação desligada'); D = await api('/api/ia'); c = D.cfg; pintar(); });
    const salvar = async () => { try { const r = await faz(() => api('/api/ia/config', novos), 'IA salva'); D = await api('/api/ia'); c = D.cfg; pintar(); return r; } catch { } };
    $('#iaS').onclick = salvar;
    const enviar = async () => { const t = $('#iaT').value.trim(); if (!t) return; $('#iaT').value = ''; const ch = $('#iaChat'); ch.insertAdjacentHTML('beforeend', `<div style="align-self:flex-end;max-width:85%;padding:8px 12px;border-radius:var(--r);background:rgba(var(--acRgb),.18)">${esc(t)}</div><div class="iaW sm mut">pensando…</div>`); ch.scrollTop = 1e9; try { const r = await api('/api/ia/testar', { texto: t }); $('.iaW', ch)?.remove(); ch.insertAdjacentHTML('beforeend', `<div style="max-width:85%;padding:8px 12px;border-radius:var(--r);background:var(--s2);white-space:pre-wrap">${wa(r.texto || '(sem resposta)')}${r.usou?.length ? `<div class="sm mut" style="margin-top:4px">usou: ${esc(r.usou.join(', '))}</div>` : ''}</div>`); } catch (e) { $('.iaW', ch)?.remove(); ch.insertAdjacentHTML('beforeend', `<div class="sm" style="color:var(--bad)">${esc(e.message)}</div>`); } ch.scrollTop = 1e9; };
    $('#iaE').onclick = enviar; $('#iaT').onkeydown = (e) => { if (e.key === 'Enter') enviar(); };
  };
  pintar();
};
const durM = (ms) => ms < 60e3 ? 'menos de 1 min' : dur(ms).replace(/ \d+s$/, ''); // sem os segundos, para o texto não ficar mudando
V.mais = async (v) => {
  v.innerHTML = `<div class="dirs">${[...AREAS].sort((a, b) => innerWidth <= 860 ? TABS.some(t => t[0] === a[0]) - TABS.some(t => t[0] === b[0]) : 0).map(a => `<section><h2>${esc(a[1])}</h2>${a[3].flatMap(b => b[1]).map(([h, n, d]) => `<a href="#${h}"><b>${esc(n)}</b>${d ? `<span>${esc(d)}</span>` : ''}</a>`).join('')}</section>`).join('')}</div>
  <p class="sm mut">Ícones: <a href="https://lucide.dev" target="_blank" rel="noopener"><u>Lucide</u></a> e <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener"><u>Uicons by Flaticon</u></a></p>`;
};

V.inicio = async (v) => {
  if (!ST) ST = (await api('/api/status'));
  const s = ST, hr = new Date().getHours(), pN = (nomeLimpo(s.bot.dono || '').match(/[A-Za-zÀ-ÿ]{2,}/) || [''])[0], oi = (hr < 5 ? 'Boa madrugada' : hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite') + (pN && s.bot.dono ? ', ' + pN[0].toUpperCase() + pN.slice(1).toLowerCase() : '');
  const K = [['msgs', 'Mensagens', 'historico'], ['cmds', 'Comandos hoje', 'estatisticas'], ['pessoas', 'Pessoas hoje', 'estatisticas'], ['grupos', 'Grupos', 'grupos'], ['reg', 'Registrados', 'usuarios'], ['mem', 'Memória', 'sistema']];
  v.innerHTML = `
  <div class="agora"><p id="hSub"></p><div class="row"><a class="btn pri" href="#transmissao">Transmitir para os grupos</a><a class="btn" href="#enviar">Enviar mensagem</a><a class="btn" href="#agendados">Agendar</a><a class="btn" href="#registros">Registros</a><button class="btn" id="bMan" onclick="manut()">Manutenção</button></div></div>
  <div id="tmBox"></div>
  <div class="kgrid">${K.map(([k, l, pg]) => `<a class="kc" href="#${pg}" id="k-${k}"><div class="l">${l}</div><div class="v num">0</div><div class="s"></div></a>`).join('')}</div>
  <div class="grid c21 mt">
    <div class="box"><div class="hd"><h2>Comandos por hora</h2><span class="sub" id="pico"></span></div><div class="bd" id="gHora"></div></div>
    <div class="box"><div class="hd"><h2>Mais usados hoje</h2><div class="grow"></div><a class="btn sm ghost" href="#comandos">Todos os comandos</a></div><div class="bd" id="top"></div></div>
  </div>
  <div class="grid c2 mt">
    <div class="box"><div class="hd"><h2>Últimos comandos</h2><div class="grow"></div><a class="btn sm ghost" href="#historico">Histórico</a></div><div class="list feed" id="feed" style="height:432px;overflow:auto"></div></div>
    <div class="box"><div class="hd"><h2>Dinheiro mexendo</h2><div class="grow"></div><a class="btn sm ghost" href="#economia/movs">Movimentações</a></div><div class="list feed" id="hEcoF" style="height:432px;overflow:auto"><div class="empty"><span class="spin"></span></div></div></div>
  </div>
  <div class="grid c2 mt">
    <div class="box"><div class="hd"><h2>Situação do bot</h2></div><div id="sdL"></div></div>
    <div class="box"><div class="hd"><h2>Economia hoje</h2><div class="grow"></div><a class="btn sm ghost" href="#economia/geral">Visão geral</a></div><div class="kv" id="hEcoK"></div></div>
  </div>
  <div class="box mt"><div class="hd"><h2>Carga do bot</h2><span class="sub">atualiza a cada 30 segundos, arraste para dar zoom</span><div class="grow"></div><div class="lg" style="margin:0"><span><i style="background:var(--g1)"></i>mensagens</span><span><i style="background:var(--g2)"></i>CPU (%)</span></div></div><div class="bd" id="gAtv"></div></div>`;
  api('/api/eco/resumo').then(r => {
    const k = $('#hEcoK'), f = $('#hEcoF'); if (!k || !f) return;
    const usd = r.mercado.find(m => m.k === 'USD');
    k.innerHTML = [['Dinheiro no bot', abv(r.totais.total)], ['Entrou', '+' + abv(r.hoje.entradas)], ['Saiu', '−' + abv(r.hoje.saidas)], ['Em dívidas', `${abv(r.totais.dividas)}${r.totais.negativados ? `, ${N(r.totais.negativados)} negativado(s)` : ''}`], ['Movimentações', N(r.hoje.n)], ['Inflação no mês', pct(r.inflacao.mes)], ['Dólar', `${fmtP(usd?.preco)} (${pct(usd?.var24h)})`]].map(([l, x]) => `<span>${l}</span><span class="num" style="text-align:right">${esc(x)}</span>`).join('');
    f.innerHTML = r.recentes.slice(0, 12).map(m => movLin(m)).join('') || '<div class="empty">Nenhuma movimentação ainda.</div>';
    $$('[data-pid]', f).forEach(el => el.onclick = () => { location.hash = '#economia/pessoas'; });
  }).catch(() => { const f = $('#hEcoF'); if (f) f.innerHTML = '<div class="empty">Não consegui carregar a economia. Recarregue a página.</div>'; });
  VIVO.eco = (m) => { const f = $('#hEcoF'); if (!f) return; if ($('.empty', f)) f.innerHTML = ''; f.insertAdjacentHTML('afterbegin', movLin(m, true)); while (f.children.length > 20) f.lastChild.remove(); };
  const feedIt = (c, novo) => `<div class="it ${novo ? 'novo' : ''}"><span class="hr">${esc(c.hora)}</span><div class="t"><b>${esc((ST?.bot.prefixo || '') + (c.cmd || '?'))}</b><span>${esc(c.nome || c.quem)}${c.grupo ? ` em ${esc(c.grupoNome || 'um grupo')}` : ' no privado'}</span></div></div>`;
  $('#feed').innerHTML = s.ultimos.map(c => feedIt(c)).join('') || '<div class="empty">Esperando o primeiro comando do dia.</div>';
  let aUlt = 0; const desAtv = (forca) => { if (!forca && Date.now() - aUlt < 30000 && aUlt && ST.amostras.length > 6) return; aUlt = Date.now(); const am = ST.amostras, box = $('#gAtv'); if (!box) return; semPulo(box, () => { box.innerHTML = am.length > 1 ? `<div class="chw">${linha([am.map(a => a.msgs), am.map(a => a.cpu)], { h: 190, cores: ['var(--g1)', 'var(--g2)'], area: false, rot: am.map((a, i) => i % (innerWidth < 860 ? 40 : 24) === 0 && i ? new Date(a.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '') })}</div>` : '<div class="empty">Juntando os primeiros dados.</div>'; if (am.length > 1) dica(box.querySelector('.chw') || box, am.map(a => ({ rotulo: new Date(a.at).toLocaleTimeString('pt-BR'), valores: [['Mensagens', a.msgs, 'var(--g1)'], ['CPU', a.cpu + '%', 'var(--g2)']] }))); }); };
  let hSig = ''; const desHora = (forca) => { const ph = ST.porHora, sig = ph.join() + new Date().getHours(); if (!forca && sig === hSig) return; hSig = sig; const m = Math.max(...ph); $('#pico').textContent = m ? `mais movimento às ${ph.indexOf(m)}h` : ''; $('#gHora').innerHTML = barras(ph, ph.map((_, i) => i + 'h'), { h: 250, marca: new Date().getHours(), W: largura($('#gHora')) }); dica($('#gHora'), ph.map((x, i) => ({ rotulo: `${i}h`, valores: [['Comandos', x, 'var(--ac)']] }))); };
  const desTop = () => poe($('#top'), rk(ST.top.slice(0, 6), t => esc(ST.bot.prefixo + t[0]), t => t[1]));
  const kc = (k, val, sub, fmt) => { const b = $('#k-' + k); if (!b) return; anima($('.v', b), val, fmt); poe($('.s', b), sub || ''); };
  const sdL = (ok, txt, pg) => `<a class="sd" href="#${pg}"><span class="dot ${ok === true ? 'ok' : ok === 'warn' ? 'warn' : 'bad'}"></span><span class="t">${txt}</span>${ic('chev', 'class="i chev"')}</a>`;
  VIVO.status = (s) => {
    poe($('#hSub'), s.bot.conectado ? `${esc(oi)}. O bot está <b>ligado há ${durM(s.uptime)}</b> e respondeu <b>${N(s.comandosHoje)} comandos</b> de ${N(s.pessoasHoje)} ${s.pessoasHoje === 1 ? 'pessoa' : 'pessoas'} hoje.` : esc(oi) + '. O bot está <b>desconectado do WhatsApp</b>. Ele tenta voltar sozinho. Se demorar, abra o Console.');
    const itv = s.intervalo || {}, bm = $('#bMan'); if (bm) { bm.classList.toggle('bad', !!s.manutencao); const tx = s.manutencao ? 'Desligar manutenção' : 'Manutenção'; if (bm.textContent !== tx) bm.textContent = tx; }
    poe($('#sdL'), [
      sdL(s.bot.conectado, s.bot.conectado ? `Conectado ao WhatsApp há ${durM(s.conectadoHa)}` : 'Desconectado do WhatsApp', 'conta'),
      sdL(s.erros ? 'warn' : true, s.erros ? `${N(s.erros)} ${s.erros === 1 ? 'erro recente' : 'erros recentes'}` : 'Nenhum erro recente', 'console'),
      sdL(s.fila > 20 ? 'warn' : true, s.fila ? `${N(s.fila)} mensagens na fila` : 'Nenhuma mensagem na fila', 'sistema'),
      sdL(itv.ativo ? true : 'warn', itv.ativo ? `Intervalo de ${itv.seg}s entre comandos, ${N(itv.restritos || 0)} restrito(s)` : 'Intervalo entre comandos desligado', 'intervalo'),
      sdL(s.protecaoTm?.ativo ? true : 'warn', s.protecaoTm?.ativo ? 'Proteção das transmissões ligada' : 'Proteção das transmissões desligada', 'protecaotm'),
      sdL(s.manutencao ? 'warn' : true, s.manutencao ? 'Em manutenção: só você usa o bot' : 'Aberto para todos', 'config')
    ].join(''));
    kc('msgs', s.mensagens, `${N(s.reconexoes)} reconexões`); kc('cmds', s.comandosHoje, s.top[0] ? `mais usado: ${esc(s.bot.prefixo + s.top[0][0])}` : 'nenhum ainda'); kc('pessoas', s.pessoasHoje || 0, 'usaram comandos'); kc('grupos', s.grupos, `${N(s.bloqueados)} bloqueados`); kc('reg', s.registrados, 'pessoas'); kc('mem', s.memoria, `CPU em ${String(s.cpu).replace('.', ',')}%`, x => N(x) + ' MB');
    const t = s.transmissao; const tb = $('#tmBox');
    poe(tb, t?.ativa ? `<div class="box" style="margin-bottom:var(--gap)"><div class="hd"><h2>Transmissão em andamento</h2><span class="sub hide-m">${esc(t.atual || '')}</span><div class="grow"></div><b class="num">${t.done} de ${t.total}</b><button class="btn sm" onclick="pararTm()">Parar</button></div><div class="pg"><i style="width:${t.total ? (t.done + t.falhas) / t.total * 100 : 0}%"></i></div></div>` : '');
    desTop(); desHora();
  };
  VIVO.amostra = () => desAtv();
  VIVO.cmd = (c) => { const f = $('#feed'); if ($('.empty', f)) f.innerHTML = ''; f.insertAdjacentHTML('afterbegin', feedIt(c, true)); while (f.children.length > 15) f.lastChild.remove(); };
  desAtv();
  let rz; window.onresize = () => { clearTimeout(rz); rz = setTimeout(() => { if (VIVO.amostra) { desAtv(true); desHora(true); } }, 150); };
};
async function pararTm() { await faz(() => api('/api/transmissao/parar', {}), 'Transmissão parada'); }

/* ---------- grupos ---------- */
let GR = null;
V.grupos = async (v) => {
  GR = await api('/api/grupos');
  let filtro = '', ord = 'membros';
  v.innerHTML = `<div class="row"><input class="inp" style="max-width:340px" id="gB" placeholder="Buscar grupo"><div class="seg" id="gO"><button class="on" data-o="membros">Membros</button><button data-o="ativ">Atividade</button><button data-o="nome">A–Z</button></div><span class="mut sm" id="gTot"></span><div class="grow hide-m"></div><button class="btn" id="gTodos">Mudar todos os grupos</button></div>
        <div class="mt" id="gL"></div>`;
  $('#gTodos').onclick = () => abrirTodos();
  const pintar = () => {
    let gs = GR.grupos.filter(g => !filtro || g.nome.toLowerCase().includes(filtro));
    gs.sort((a, b) => ord === 'nome' ? a.nome.localeCompare(b.nome) : ord === 'ativ' ? (b.ultimaAtividade || 0) - (a.ultimaAtividade || 0) : b.membros - a.membros);
    $('#gTot').textContent = `${gs.length} grupos · ${N(GR.grupos.reduce((a, g) => a + g.membros, 0))} membros`;
    $('#gL').innerHTML = gs.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Grupo</th><th class="r">Membros</th><th class="hide-m">Última atividade</th><th class="r hide-m">Funções ligadas</th><th class="r">Bot</th></tr></thead><tbody>${gs.map(g => `<tr class="click" onclick="abrirG('${g.id}')"><td><div class="row" style="flex-wrap:nowrap">${avatar(g.nome, g.id, 34)}<b class="ell">${esc(g.nome)}</b></div></td><td class="r">${N(g.membros)}</td><td class="hide-m">${g.ultimaAtividade ? quando(g.ultimaAtividade) : '—'}</td><td class="r hide-m">${N(Object.values(g.flags).filter(Boolean).length)}</td><td class="r">${g.botAdmin ? 'admin' : '<span class="mut">membro</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhum grupo com esse nome.</div>';
  };
  $('#gB').oninput = (e) => { filtro = e.target.value.toLowerCase(); pintar(); };
  $$('#gO button').forEach(b => b.onclick = () => { ord = b.dataset.o; $$('#gO button').forEach(x => x.classList.toggle('on', x === b)); pintar(); });
  let tg; VIVO.grupo = () => { clearTimeout(tg); tg = setTimeout(async () => { GR = await api('/api/grupos?forcar=1'); pintar(); }, 1500); };
  pintar();
};
/* anexo: qualquer arquivo (foto, vídeo, áudio, documento) */
const tamTxt = (b) => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function anexo(box, aoMudar = () => { }, { aceita = '*/*', voz = true } = {}) {
  const st = { arquivo: null, nomeArq: null, mime: '', voz: false };
  const pintar = () => {
    if (!st.arquivo) { box.innerHTML = `<label class="btn">${ic('clipe')}Anexar arquivo<input type="file" accept="${aceita}" hidden></label>`; }
    else {
      const t = st.mime.split('/')[0], icn = { image: 'image', video: 'play', audio: 'mic' }[t] || 'clipe';
      box.innerHTML = `<div class="anx"><span class="nic ac">${ic(icn)}</span><div class="t"><b>${esc(st.nomeArq)}</b><span>${esc(st.mime || 'arquivo')} · ${tamTxt(st.tam)}</span></div>${t === 'audio' && voz ? `<label class="row sm mut" style="gap:6px;flex-wrap:nowrap">${sw('data-voz', st.voz)}voz</label>` : ''}<button class="btn ic sm ghost" data-tira title="Tirar">${ic('x')}</button></div>`;
      const v = $('[data-voz]', box); if (v) v.onchange = () => { st.voz = v.checked; aoMudar(st); };
      $('[data-tira]', box).onclick = () => { Object.assign(st, { arquivo: null, nomeArq: null, mime: '', voz: false }); pintar(); aoMudar(st); };
    }
    const inp = $('input[type=file]', box);
    if (inp) inp.onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 19e6) return toast('Arquivo grande demais (máx. 19 MB)', 'erro'); st.arquivo = await lerArq(f); st.nomeArq = f.name; st.mime = f.type || 'application/octet-stream'; st.tam = f.size; pintar(); aoMudar(st); };
  };
  pintar(); return st;
}
const previaAnexo = (st) => !st?.arquivo ? '' : st.mime.startsWith('image/') ? `<img src="${st.arquivo}">` : st.mime.startsWith('video/') ? `<video src="${st.arquivo}" style="max-width:100%;border-radius:6px;margin-bottom:5px" muted autoplay loop playsinline></video>` : st.mime.startsWith('audio/') ? `<div class="wav">${ic('mic')}<span>${st.voz ? 'Mensagem de voz' : 'Áudio'} · ${esc(st.nomeArq)}</span></div>` : `<div class="wav">${ic('clipe')}<span>${esc(st.nomeArq)}</span></div>`;

async function abrirG(id) {
  const g = GR.grupos.find(x => x.id === id); if (!g) return;
  let mods = null; try { mods = await api('/api/modelos'); } catch { }
  const cats = {}; for (const [k, o] of Object.entries(GR.opcoes)) (cats[o.cat] = cats[o.cat] || []).push([k, o]);
  const o = dlg(`<div class="row" style="gap:10px;flex-wrap:nowrap">${avatar(g.nome, g.id, 30)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g.nome)}</span></div>`, `<div style="padding:12px 18px;border-bottom:1px solid var(--bd)"><div class="seg" id="gT"><button class="on" data-t="op">Opções</button><button data-t="st">Atividade</button><a class="btn sm ghost" style="margin-left:6px;align-self:center" href="#graficos/grupo/${encodeURIComponent(g.id)}">Gráficos</a><button data-t="msg">Mensagem</button><button data-t="mem">Membros</button><button data-t="ed">Editar</button><button data-t="ac">Ações</button></div></div><div id="gC"></div>`, { np: true });
  const abas = {
    op: (c) => {
      c.innerHTML = Object.entries(cats).map(([n, ops]) => `<div class="ophd">${n}</div>${ops.map(([k, x]) => `<label class="op"><div class="t"><b>${esc(x.nome)}</b></div>${sw(`data-k="${k}"`, g.flags[k])}</label>`).join('')}`).join('') + `<div class="ophd">Imagem das boas-vindas</div><div style="padding:12px 18px"><select class="inp" id="gBv"><option value="padrao">Usar o padrão</option><option value="0">Sem imagem</option>${(mods?.bv.itens || []).map(x => `<option value="${x.n}" ${g.bvModelo === x.n ? 'selected' : ''}>${x.n} — ${esc(x.nome)}</option>`).join('')}</select></div>`;
      $$('input[data-k]', c).forEach(i => i.onchange = async () => { try { const r = await api('/api/grupo/opcao', { gid: id, chave: i.dataset.k, valor: i.checked }); g.flags[i.dataset.k] = r.valor; toast(`${esc(GR.opcoes[i.dataset.k].nome)}: ${r.valor ? 'ligado' : 'desligado'}`); } catch (e) { i.checked = !i.checked; toast(esc(e.message), 'erro'); } });
      $('#gBv', c).onchange = async (e) => { const r = await faz(() => api('/api/grupo/opcao', { gid: id, chave: 'bvModelo', valor: e.target.value }), 'Imagem das boas-vindas salva'); g.bvModelo = r.valor; };
    },
    st: async (c) => {
      c.innerHTML = '<div class="empty"><span class="spin"></span></div>';
      const r = await api('/api/grupo/stats?gid=' + encodeURIComponent(id)), pf = ST?.bot.prefixo || '!';
      c.innerHTML = `<div class="mini" style="border-radius:0;border-left:0;border-right:0;border-top:0"><div><div class="l">Membros</div><div class="v num">${N(g.membros)}</div></div><div><div class="l">Admins</div><div class="v num">${N(g.admins)}</div></div><div><div class="l">Comandos (7 dias)</div><div class="v num">${N(r.total)}</div></div><div><div class="l">Última atividade</div><div class="v">${g.ultimaAtividade ? quando(g.ultimaAtividade) : '—'}</div></div></div>
        <div style="padding:16px 18px" id="gSd"></div>
        <div class="grid c2" style="padding:0 18px 18px"><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Comandos mais usados</div>${rk(r.comandos, x => `<span class="cmd">${esc(pf + x[0])}</span>`, x => x[1])}</div><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Quem mais usa</div>${rk(r.usuarios, u => esc(u.nome || '+' + u.numero), u => u.n)}</div></div>`;
      $('#gSd', c).innerHTML = barras(r.porDia.map(d => d.total), r.porDia.map(d => d.dia.slice(8) + '/' + d.dia.slice(5, 7)), { h: 150, W: largura($('#gSd', c)) - 36 });
    },
    msg: (c) => {
      c.innerHTML = `<div class="col" style="padding:18px"><textarea class="inp" id="mT" placeholder="Mensagem para o grupo (pode ir junto com o arquivo)"></textarea><div class="row"><div id="mA"></div><div class="grow"></div><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('id="mM"', false)}Marcar todos</label><button class="btn pri" id="mE">${ic('enviar')}Enviar</button></div></div>`;
      const ax = anexo($('#mA', c));
      $('#mE', c).onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { await faz(() => api('/api/enviar', { para: id, texto: $('#mT', c).value, arquivo: ax.arquivo, nomeArq: ax.nomeArq, voz: ax.voz, marcarTodos: $('#mM', c).checked }), 'Mensagem enviada'); $('#mT', c).value = ''; abas.msg(c); } finally { b.disabled = false; } };
    },
    mem: async (c) => {
      c.innerHTML = '<div class="empty"><span class="spin"></span></div>';
      const r = await api('/api/grupo/membros?gid=' + encodeURIComponent(id));
      c.innerHTML = `<div style="padding:12px 18px;border-bottom:1px solid var(--bd)" class="row"><input class="inp" id="mB" placeholder="Buscar número" style="flex:1"><span class="mut sm num">${r.membros.length} membros</span></div><div class="list" id="mL"></div>`;
      const p = (q = '') => {
        $('#mL', c).innerHTML = r.membros.filter(x => x.numero.includes(q) || String(x.nome || '').toLowerCase().includes(String(q).toLowerCase())).slice(0, 400).map(x => `<div class="it">${avatar(x.nome || x.numero.slice(-4), null, 30)}<div class="t"><b>${x.nome ? esc(x.nome) + ` <span class="sm mut num">+${esc(x.numero)}</span>` : `<span class="num">+${esc(x.numero)}</span>`}</b>${x.admin ? `<span>${x.admin === 'superadmin' ? 'criador do grupo' : 'admin'}</span>` : ''}</div>
          <div class="row" style="gap:4px;flex-wrap:nowrap">${x.admin === 'superadmin' ? '' : x.admin ? `<button class="btn ic sm ghost" title="Tirar admin" data-a="rebaixar" data-j="${esc(x.id)}">${ic('rebaixar')}</button>` : `<button class="btn ic sm ghost" title="Dar admin" data-a="promover" data-j="${esc(x.id)}">${ic('promover')}</button>`}${x.admin === 'superadmin' ? '' : `<button class="btn ic sm ghost" title="Remover do grupo" data-a="remover" data-j="${esc(x.id)}" style="color:var(--bad)">${ic('remover')}</button>`}<button class="btn ic sm ghost" title="Copiar número" data-c="${x.numero}">${ic('copiar')}</button></div></div>`).join('');
        $$('[data-c]', c).forEach(b => b.onclick = () => { navigator.clipboard.writeText(b.dataset.c); toast('Número copiado'); });
        $$('[data-a]', c).forEach(b => b.onclick = async () => {
          const ac = b.dataset.a, n = '+' + b.dataset.j.split('@')[0];
          if (ac === 'remover' && !await confirma('Remover do grupo?', `<b>${esc(n)}</b> vai ser removido de <b>${esc(g.nome)}</b>.`, { ok: 'Remover', perigo: true })) return;
          await faz(() => api('/api/grupo/membro', { gid: id, jid: b.dataset.j, acao: ac }), { promover: 'Agora é admin', rebaixar: 'Não é mais admin', remover: 'Removido do grupo' }[ac]);
          abas.mem(c);
        });
      };
      p(); $('#mB', c).oninput = (e) => p(e.target.value.replace(/\D/g, ''));
    },
    ed: (c) => {
      let foto = null;
      c.innerHTML = `<div class="col" style="padding:18px"><label class="up" style="flex-direction:row;justify-content:flex-start;gap:14px;padding:12px"><input type="file" accept="image/*" id="eF" hidden><span id="eFv">${avatar(g.nome, g.id, 64)}</span><span style="text-align:left"><b style="color:var(--tx);font-weight:500">Foto do grupo</b><br><span class="sm mut">toque para trocar</span></span></label>
        <div><label class="lb">Nome</label><input class="inp" id="eN" maxlength="100" value="${esc(g.nome)}"></div>
        <div><label class="lb">Descrição</label><textarea class="inp" id="eD" style="min-height:110px" maxlength="2000">${esc(g.desc || '')}</textarea></div>
        <div class="row"><span class="sm mut">O bot precisa ser admin.</span><div class="grow"></div><button class="btn pri" id="eS">Salvar</button></div></div>`;
      $('#eF', c).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; foto = await lerArq(f); $('#eFv', c).innerHTML = `<div class="av" style="width:64px;height:64px"><img src="${foto}"></div>`; };
      $('#eS', c).onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { const nome = $('#eN', c).value.trim(), desc = $('#eD', c).value; await faz(() => api('/api/grupo/editar', { gid: id, nome: nome !== g.nome ? nome : null, desc: desc !== (g.desc || '') ? desc : null, foto }), 'Grupo atualizado'); g.nome = nome || g.nome; g.desc = desc; } finally { b.disabled = false; } };
    },
    ac: (c) => {
      c.innerHTML = `<div class="list">
        <div class="it"><span class="nic ac">${ic('link')}</span><div class="t"><b>Link de convite</b><span>O bot precisa ser admin</span></div><button class="btn sm" id="aL">Gerar</button></div>
        <div class="it"><span class="nic ac">${ic(g.anuncio ? 'destranca' : 'tranca')}</span><div class="t"><b>${g.anuncio ? 'Abrir o grupo' : 'Fechar o grupo'}</b><span>${g.anuncio ? 'Todos voltam a mandar mensagem' : 'Só admins mandam mensagem'}</span></div><button class="btn sm" id="aF">${g.anuncio ? 'Abrir' : 'Fechar'}</button></div>
        <div class="it"><span class="nic ac">${ic('arroba')}</span><div class="t"><b>Marcar todo mundo</b><span>Manda uma mensagem marcando todos os membros</span></div><button class="btn sm" id="aM">Marcar</button></div>
        <div class="it"><span class="nic bad">${ic('saiu')}</span><div class="t"><b>Sair do grupo</b><span>O bot sai e para de funcionar lá</span></div><button class="btn sm bad" id="aS">Sair</button></div>
        <div class="it"><div class="t"><span class="mono">${esc(id)}</span></div><button class="btn sm ghost" onclick="navigator.clipboard.writeText('${esc(id)}');toast('ID copiado')">${ic('copiar')}</button></div></div>`;
      $('#aL', c).onclick = async () => { const r = await faz(() => api('/api/grupo/convite', { gid: id })); dlg('Link de convite', `<input class="inp" readonly value="${esc(r.link)}" onclick="this.select()">`, { tam: 'sm', pes: `<button class="btn pri" onclick="navigator.clipboard.writeText('${esc(r.link)}');toast('Link copiado')">Copiar</button>` }); };
      $('#aF', c).onclick = async () => { await faz(() => api('/api/grupo/fechar', { gid: id, fechar: !g.anuncio }), g.anuncio ? 'Grupo aberto' : 'Grupo fechado'); g.anuncio = !g.anuncio; abas.ac(c); };
      $('#aM', c).onclick = () => { const d2 = dlg('Marcar todo mundo', `<textarea class="inp" id="tmM" placeholder="Mensagem (todos os membros recebem a menção)"></textarea>`, { tam: 'sm', pes: `<button class="btn" data-x>Cancelar</button><button class="btn pri" id="tmMo">Enviar</button>` }); $('#tmMo', d2).onclick = async () => { await faz(() => api('/api/enviar', { para: id, texto: $('#tmM', d2).value || '📢', marcarTodos: true }), `Mensagem enviada marcando ${g.membros} pessoas`); d2.fechar(); }; };
      $('#aS', c).onclick = async () => { if (!await confirma('Sair do grupo?', `O bot vai sair de <b>${esc(g.nome)}</b>.`, { ok: 'Sair', perigo: true })) return; await faz(() => api('/api/grupo/sair', { gid: id }), 'O bot saiu do grupo'); o.fechar(); GR.grupos = GR.grupos.filter(x => x.id !== id); redesenhar(); };
    }
  };
  const ir = (t) => { $$('#gT button', o).forEach(b => b.classList.toggle('on', b.dataset.t === t)); abas[t]($('#gC', o)); };
  $$('#gT button', o).forEach(b => b.onclick = () => ir(b.dataset.t));
  ir('op');
}

/* ---------- TODOS OS GRUPOS: tudo de uma vez ---------- */
async function abrirTodos() {
  if (!GR) GR = await api('/api/grupos');
  let mods = null; try { mods = await api('/api/modelos'); } catch { }
  const tot = () => GR.grupos.length;
  const cats = {}; for (const [k, o] of Object.entries(GR.opcoes)) (cats[o.cat] = cats[o.cat] || []).push([k, o]);
  const o = dlg(`<div class="row" style="gap:10px;flex-wrap:nowrap"><span class="nic ac">${ic('grupos')}</span><span>Todos os grupos (${tot()})</span></div>`, `<div style="padding:12px 18px;border-bottom:1px solid var(--bd)"><div class="seg" id="tdT"><button class="on" data-t="op">Opções</button><button data-t="st">Atividade</button><button data-t="msg">Mensagem</button><button data-t="ac">Ações</button></div></div><div id="tdC"></div>`, { np: true });
  const contar = (k) => GR.grupos.filter(g => g.flags[k]).length;
  const aplicar = async (chave, valor, rotulo) => {
    const r = await faz(() => api('/api/grupos/opcao', { chave, valor }), x => `${rotulo}: ${valor === true ? 'ligado' : valor === false ? 'desligado' : 'salvo'} em ${x.grupos} grupos`);
    if (chave !== 'bvModelo') GR.grupos.forEach(g => g.flags[chave] = !!valor); else GR.grupos.forEach(g => g.bvModelo = valor === 'padrao' ? null : Number(valor));
    return r;
  };
  const abas = {
    op: (c) => {
      const linha = ([k, x]) => { const n = contar(k); return `<div class="op"><div class="t"><b>${esc(x.nome)}</b><span class="sm mut">${n === tot() ? 'ligado em todos' : n ? `ligado em ${n} de ${tot()}` : 'desligado em todos'}</span></div><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-on="${k}" ${n === tot() ? 'disabled' : ''}>Ligar todos</button><button class="btn sm ghost" data-off="${k}" ${!n ? 'disabled' : ''}>Desligar</button></div></div>`; };
      c.innerHTML = `<div class="sm mut" style="padding:12px 18px">O que você mudar aqui vale para <b>todos os ${tot()} grupos</b> de uma vez. Depois dá para ajustar grupo por grupo.</div>` + Object.entries(cats).map(([n, ops]) => `<div class="ophd">${n}</div>${ops.map(linha).join('')}`).join('') + `<div class="ophd">Imagem das boas-vindas</div><div style="padding:12px 18px" class="row"><select class="inp" id="tdBv" style="flex:1"><option value="padrao">Usar o padrão</option><option value="0">Sem imagem</option>${(mods?.bv.itens || []).map(x => `<option value="${x.n}">${x.n} — ${esc(x.nome)}</option>`).join('')}</select><button class="btn pri" id="tdBvOk">Aplicar em todos</button></div>`;
      $$('[data-on]', c).forEach(b => b.onclick = async () => { b.disabled = true; await aplicar(b.dataset.on, true, GR.opcoes[b.dataset.on].nome); abas.op(c); });
      $$('[data-off]', c).forEach(b => b.onclick = async () => { b.disabled = true; await aplicar(b.dataset.off, false, GR.opcoes[b.dataset.off].nome); abas.op(c); });
      $('#tdBvOk', c).onclick = () => aplicar('bvModelo', $('#tdBv', c).value, 'Imagem das boas-vindas');
    },
    st: async (c) => {
      c.innerHTML = '<div class="empty"><span class="spin"></span></div>';
      const r = await api('/api/grupos/stats'), pf = ST?.bot.prefixo || '!';
      c.innerHTML = `<div class="mini" style="border-radius:0;border-left:0;border-right:0;border-top:0"><div><div class="l">Grupos</div><div class="v num">${N(r.grupos)}</div></div><div><div class="l">Membros (soma)</div><div class="v num">${N(r.membros)}</div></div><div><div class="l">Ativos nas últimas 24h</div><div class="v num">${N(r.ativos24h)}</div></div><div><div class="l">Comandos (7 dias)</div><div class="v num">${N(r.total)}</div></div></div>
        <div style="padding:16px 18px" id="tdSd"></div>
        <div class="grid c2" style="padding:0 18px 18px"><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Grupos mais ativos</div>${rk(r.topGrupos, x => esc(x.nome), x => x.n)}</div><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Comandos mais usados</div>${rk(r.comandos, x => `<span class="cmd">${esc(pf + x[0])}</span>`, x => x[1])}</div><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Quem mais usa</div>${rk(r.usuarios, u => esc(u.nome || '+' + u.numero), u => u.n)}</div><div><div class="ophd" style="margin:0 -18px 12px;background:none;border:0;padding-top:0">Parados há 7+ dias (${r.parados7d.length})</div>${r.parados7d.length ? `<div class="list">${r.parados7d.slice(0, 10).map(x => `<div class="it click" data-g="${esc(x.id)}"><div class="t"><b>${esc(x.nome)}</b><span>${x.ultima ? 'ativo ' + quando(x.ultima) : 'sem atividade registrada'}</span></div>${ic('chev', 'class="i chev"')}</div>`).join('')}</div>` : '<div class="empty">Todos os grupos estão ativos</div>'}</div></div>`;
      $('#tdSd', c).innerHTML = barras(r.porDia.map(d => d.total), r.porDia.map(d => d.dia.slice(8) + '/' + d.dia.slice(5, 7)), { h: 150, W: largura($('#tdSd', c)) - 36 });
      $$('[data-g]', c).forEach(x => x.onclick = () => { o.fechar(); abrirG(x.dataset.g); });
    },
    msg: (c) => {
      c.innerHTML = `<div class="col" style="padding:18px"><div class="sm mut">Vai para os ${tot()} grupos (menos os excluídos da transmissão), com uma pausa entre cada um.</div><textarea class="inp" id="tdM" placeholder="Mensagem para todos os grupos"></textarea><div class="row"><div id="tdA"></div><div class="grow"></div><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('id="tdMt"', false)}Marcar todos</label><button class="btn pri" id="tdE">${ic('enviar')}Enviar a todos</button></div></div>`;
      const ax = anexo($('#tdA', c), () => { }, { voz: false });
      $('#tdE', c).onclick = async (e) => {
        const t = $('#tdM', c).value; if (!t.trim() && !ax.arquivo) return toast('Escreva a mensagem ou anexe um arquivo', 'erro');
        if (!await confirma('Enviar para todos os grupos?', `A mensagem vai para <b>${tot()} grupos</b>.`, { ok: 'Enviar' })) return;
        e.currentTarget.disabled = true;
        await faz(() => api('/api/transmissao', { texto: t, arquivo: ax.arquivo, nomeArq: ax.nomeArq, marcarTodos: $('#tdMt', c).checked }), 'Transmissão começou — acompanhe na página Transmissão');
        o.fechar();
      };
    },
    ac: (c) => {
      const fech = GR.grupos.filter(g => g.anuncio).length, adm = GR.grupos.filter(g => g.botAdmin).length;
      c.innerHTML = `<div class="sm mut" style="padding:12px 18px">O bot é admin em <b>${adm}</b> de ${tot()} grupos — só nesses dá para abrir e fechar.</div><div class="list">
        <div class="it"><span class="nic ac">${ic('tranca')}</span><div class="t"><b>Fechar todos os grupos</b><span>Só admins mandam mensagem · ${fech} já fechados</span></div><button class="btn sm" id="tdF">Fechar</button></div>
        <div class="it"><span class="nic ac">${ic('destranca')}</span><div class="t"><b>Abrir todos os grupos</b><span>Todos voltam a mandar mensagem</span></div><button class="btn sm" id="tdAb">Abrir</button></div></div>`;
      const mudar = async (fechar) => {
        if (!await confirma(fechar ? 'Fechar todos os grupos?' : 'Abrir todos os grupos?', `Vale para os ${adm} grupos em que o bot é admin. Pode levar ${Math.ceil(adm * 0.8)} segundos.`, { ok: fechar ? 'Fechar' : 'Abrir', perigo: fechar })) return;
        const gids = GR.grupos.filter(g => g.botAdmin).map(g => g.id);
        const r = await faz(() => api('/api/grupos/fechar', { fechar, gids }), x => `${fechar ? 'Fechados' : 'Abertos'}: ${x.grupos}${x.falhou ? ` · ${x.falhou} não deixaram` : ''}`);
        GR.grupos.forEach(g => { if (gids.includes(g.id)) g.anuncio = fechar; }); abas.ac(c); return r;
      };
      $('#tdF', c).onclick = () => mudar(true); $('#tdAb', c).onclick = () => mudar(false);
    }
  };
  const ir = (t) => { $$('#tdT button', o).forEach(b => b.classList.toggle('on', b.dataset.t === t)); abas[t]($('#tdC', o)); };
  $$('#tdT button', o).forEach(b => b.onclick = () => ir(b.dataset.t));
  ir('op');
}

/* ---------- transmissão ---------- */
V.transmissao = async (v) => {
  const [gr, ex] = await Promise.all([api('/api/grupos'), api('/api/transmissao/excluidos')]);
  let ax = null, modo = 'todos'; const esc2 = new Set(), excl = new Set(ex.excluidos);
  v.innerHTML = `<div id="tP"></div><div class="grid c2" style="align-items:start">
   <div class="col">
    <div class="box"><div class="hd"><h2>Mensagem</h2><div class="grow"></div><span class="mut sm num" id="tC">0</span></div><div class="bd col">
      <div class="row"><button class="btn sm" data-f="*"><b>N</b></button><button class="btn sm" data-f="_"><i>I</i></button><button class="btn sm" data-f="~"><s>R</s></button><button class="btn sm mono" data-f="\`\`\`">{ }</button><div class="grow"></div></div>
      <textarea class="inp" id="tT" style="min-height:180px" placeholder="Escreva a mensagem…"></textarea>
      <div class="row"><div id="tAx"></div><div class="grow"></div><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('id="tMt"', false)}Marcar todos</label></div></div></div>
    <div class="box"><div class="hd"><h2>Para quem</h2></div><div class="bd"><div class="seg" id="tM"><button class="on" data-m="todos">Todos</button><button data-m="esc">Escolher</button><button data-m="excl">Excluídos</button></div><div id="tA" class="mt"></div></div></div>
    <button class="btn pri" id="tE" style="height:42px">${ic('tm')}Enviar transmissão</button>
   </div>
   <div class="wa"><div class="h"><div class="av">${ic('grupos')}</div><div><div style="font-size:14px;font-weight:500">Seus grupos</div><div style="font-size:12px;color:#8696a0">prévia</div></div></div><div class="b"><div class="bub" id="tV"></div></div></div>
  </div>`;
  const tx = $('#tT');
  const prev = () => { $('#tV').innerHTML = previaAnexo(ax) + (tx.value ? wa(tx.value) : ax?.arquivo ? '' : '<span style="color:#8fa6ae">A mensagem aparece aqui</span>') + `<span class="tm">${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>`; $('#tC').textContent = tx.value.length; };
  tx.oninput = prev;
  $$('[data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f, a = tx.selectionStart, z = tx.selectionEnd; tx.setRangeText(f + (tx.value.slice(a, z) || 'texto') + f, a, z, 'select'); tx.focus(); prev(); });
  ax = anexo($('#tAx'), () => prev(), { voz: false });
  const alvo = () => {
    const b = $('#tA');
    if (modo === 'todos') { const n = gr.grupos.filter(g => !excl.has(g.id)).length; b.innerHTML = `<div class="sm" style="color:var(--tx2)"><b style="color:var(--tx)">${n} grupos</b> vão receber${excl.size ? ` · ${excl.size} excluídos ficam de fora` : ''}.</div>`; return; }
    const sel = modo === 'esc' ? esc2 : excl;
    b.innerHTML = `${modo === 'excl' ? '<div class="sm mut" style="margin-bottom:10px">Os marcados nunca recebem transmissão (nem do !tm).</div>' : ''}<input class="inp" id="tB" placeholder="Buscar grupo"><div class="list mt" id="tL" style="max-height:300px;overflow:auto;border:1px solid var(--bd);border-radius:var(--r)">${gr.grupos.map(g => `<label class="op" data-n="${esc(g.nome.toLowerCase())}"><div class="t"><b>${esc(g.nome)}</b><span>${g.membros} membros</span></div>${sw(`data-g="${g.id}"`, sel.has(g.id))}</label>`).join('')}</div>`;
    $('#tB').oninput = (e) => $$('#tL label').forEach(l => l.style.display = l.dataset.n.includes(e.target.value.toLowerCase()) ? '' : 'none');
    $$('#tL input').forEach(i => i.onchange = async () => { i.checked ? sel.add(i.dataset.g) : sel.delete(i.dataset.g); if (modo === 'excl') await faz(() => api('/api/transmissao/excluidos', { excluidos: [...excl] })); });
  };
  $$('#tM button').forEach(b => b.onclick = () => { modo = b.dataset.m; $$('#tM button').forEach(x => x.classList.toggle('on', x === b)); alvo(); });
  alvo(); prev();
  $('#tE').onclick = async () => {
    if (!tx.value.trim() && !ax.arquivo) return toast('Escreva a mensagem ou escolha um arquivo', 'erro');
    const n = modo === 'esc' ? esc2.size : gr.grupos.filter(g => !excl.has(g.id)).length;
    if (!n) return toast('Nenhum grupo escolhido', 'erro');
    if (!await confirma('Enviar transmissão?', `A mensagem vai para <b>${n} grupo(s)</b>, um de cada vez.`, { ok: 'Enviar' })) return;
    await faz(() => api('/api/transmissao', { texto: tx.value, arquivo: ax.arquivo, nomeArq: ax.nomeArq, marcarTodos: $('#tMt').checked, grupos: modo === 'esc' ? [...esc2] : null }), r => `Transmissão iniciada para ${r.total} grupos`);
  };
  VIVO.status = (s) => {
    const t = s.transmissao; const b = $('#tP'); if (!b) return;
    if (!t) { b.innerHTML = ''; return; }
    const pc = t.total ? Math.round((t.done + t.falhas) / t.total * 100) : 100;
    b.innerHTML = `<div class="box" style="margin-bottom:14px"><div class="hd"><span class="dot ${t.ativa ? 'ok' : ''}"></span><h2>${t.ativa ? 'Enviando' : t.stop ? 'Parada' : 'Concluída'}</h2><span class="sub hide-m">${t.ativa ? esc(t.atual || '') : ''}</span><div class="grow"></div><span class="num" style="font-weight:600">${pc}%</span>${t.ativa ? '<button class="btn sm" onclick="pararTm()">Parar</button>' : ''}</div><div class="bd"><div class="pg"><i style="width:${pc}%"></i></div><div class="row sm mut mt num"><span>${t.done} enviadas</span><span>${t.falhas} falhas</span><span>${t.total} grupos</span></div></div></div>`;
  };
};

/* ---------- enviar ---------- */
V.enviar = async (v) => {
  const gr = await api('/api/grupos'); let ax = null, tipo = 'num';
  v.innerHTML = `<div class="grid c2" style="align-items:start"><div class="box"><div class="hd"><h2>Nova mensagem</h2></div><div class="bd col">
    <div class="seg" id="eT"><button class="on" data-t="num">Número</button><button data-t="gp">Grupo</button></div><div id="eA"></div>
    <textarea class="inp" id="eX" placeholder="Mensagem"></textarea>
    <div class="row"><div id="eAx"></div><div class="grow"></div><label class="row sm" id="eMtL" style="gap:8px;flex-wrap:nowrap;display:none">${sw('id="eMt"', false)}Marcar todos</label><button class="btn pri" id="eE">${ic('enviar')}Enviar</button></div></div></div>
    <div class="wa"><div class="h"><div class="av">${ic('pessoa')}</div><div><div style="font-size:14px;font-weight:500" id="eP">Destino</div><div style="font-size:12px;color:#8696a0">prévia</div></div></div><div class="b"><div class="bub" id="eV"></div></div></div></div>`;
  const dest = () => tipo === 'num' ? ($('#eNum')?.value || '') : ($('#eGp')?.value || '');
  const prev = () => { const d = dest(); $('#eP').textContent = tipo === 'gp' ? (gr.grupos.find(g => g.id === d)?.nome || 'Grupo') : d ? '+' + d.replace(/\D/g, '') : 'Destino'; const t = $('#eX').value; $('#eMtL').style.display = tipo === 'gp' ? 'flex' : 'none'; $('#eV').innerHTML = previaAnexo(ax) + (t ? wa(t) : ax?.arquivo ? '' : '<span style="color:#8fa6ae">A mensagem aparece aqui</span>') + `<span class="tm">${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>`; };
  const alvo = () => { $('#eA').innerHTML = tipo === 'num' ? `<input class="inp" id="eNum" placeholder="Nome ou número com DDD">` : `<select class="inp" id="eGp">${gr.grupos.map(g => `<option value="${g.id}">${esc(g.nome)}</option>`).join('')}</select>`; buscaPessoa($('#eNum'), { numero: true }); ($('#eNum') || $('#eGp')).oninput = prev; if ($('#eGp')) $('#eGp').onchange = prev; prev(); };
  $$('#eT button').forEach(b => b.onclick = () => { tipo = b.dataset.t; $$('#eT button').forEach(x => x.classList.toggle('on', x === b)); alvo(); });
  $('#eX').oninput = prev;
  ax = anexo($('#eAx'), () => prev());
  $('#eE').onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { await faz(() => api('/api/enviar', { para: dest(), texto: $('#eX').value, arquivo: ax.arquivo, nomeArq: ax.nomeArq, voz: ax.voz, marcarTodos: tipo === 'gp' && $('#eMt').checked }), 'Mensagem enviada'); $('#eX').value = ''; ax = anexo($('#eAx'), () => prev()); prev(); } finally { b.disabled = false; } };
  alvo();
};

/* ---------- modelos ---------- */
V.modelos = async (v) => {
  const M = await api('/api/modelos');
  const NM = { bv: ['Boas-vindas', 'Padrão para os grupos que não escolheram um modelo.'], reg: ['Registro de membro', 'Imagem de quem termina o !registrar.'], regg: ['Registro de grupo', 'Certificado do grupo registrado.'] };
  let tipo = 'bv', cat = 'todos';
  const pintar = () => {
    const d = M[tipo], cats = [...new Set(d.itens.map(x => x.cat).filter(Boolean))], at = d.itens.find(x => x.n === d.atual);
    v.innerHTML = `<div class="row"><div class="seg" id="mT">${Object.entries(NM).map(([k, n]) => `<button data-t="${k}" class="${k === tipo ? 'on' : ''}">${n[0]}</button>`).join('')}</div>${cats.length ? `<div class="seg" id="mC"><button data-c="todos" class="${cat === 'todos' ? 'on' : ''}">Todos</button>${cats.map(c => `<button data-c="${c}" class="${c === cat ? 'on' : ''}">${c}</button>`).join('')}</div>` : ''}</div>
    <div class="box mt"><div class="list"><div class="it"><div class="t"><b>${NM[tipo][0]}: ${at ? `${at.n} — ${esc(at.nome)}` : 'nenhum modelo'}</b><span>${NM[tipo][1]}</span></div>${tipo !== 'regg' && d.atual ? `<button class="btn sm" onclick="usarM('${tipo}',0)">Desligar</button>` : ''}</div></div></div>
    <div class="mg mt">${d.itens.filter(x => cat === 'todos' || x.cat === cat).map(x => `<div class="box mc ${x.n === d.atual ? 'on' : ''}"><img class="sk" loading="lazy" src="${img(`/img/modelo?tipo=${tipo}&n=${x.n}`)}" onload="this.classList.remove('sk')" onclick="zoom(this.src)"><div class="ft"><span class="mut num sm">${x.n}</span><b>${esc(x.nome)}</b>${x.n === d.atual ? '<span class="tag ac">em uso</span>' : `<button class="btn sm" onclick="usarM('${tipo}',${x.n})">Usar</button>`}</div></div>`).join('')}</div>`;
    $$('#mT button').forEach(b => b.onclick = () => { tipo = b.dataset.t; cat = 'todos'; pintar(); });
    $$('#mC button').forEach(b => b.onclick = () => { cat = b.dataset.c; pintar(); });
  };
  window.usarM = async (t, n) => { const r = await faz(() => api('/api/modelos', { tipo: t, n }), n ? `Modelo ${n} escolhido` : 'Modelo desligado'); M[t].atual = r.atual; pintar(); };
  pintar();
};

/* ---------- usuários ---------- */
V.usuarios = async (v) => {
  v.innerHTML = `<div class="seg" id="uT"><button class="on" data-t="b">Bloqueados</button><button data-t="r">Registrados</button><button data-t="s">Subdonos</button></div><div id="uB" class="mt"></div>`;
  const UN = { minutos: 'minutos', minuto: 'minutos', horas: 'horas', hora: 'horas', dias: 'dias', dia: 'dias', semanas: 'semanas', semana: 'semanas', meses: 'meses', mes: 'meses', anos: 'anos', ano: 'anos', permanente: 'para sempre' };
  const blq = async () => {
    const r = await api('/api/bloqueados');
    $('#uB').innerHTML = `<div class="grid c12" style="align-items:start"><div class="box"><div class="hd"><h2>Bloquear</h2></div><div class="bd col">
      <div><label class="lb">Número</label><input class="inp" id="bN" inputmode="tel" placeholder="11 98765-4321"></div>
      <div class="row" style="flex-wrap:nowrap"><div style="flex:1"><label class="lb">Quanto</label><input class="inp" id="bQ" type="number" min="1" value="1"></div><div style="flex:1.4"><label class="lb">Unidade</label><select class="inp" id="bU">${r.unidades.map(u => `<option value="${u}" ${/^dia/.test(u) ? 'selected' : ''}>${UN[u] || u}</option>`).join('')}</select></div></div>
      <div><label class="lb">Motivo (opcional)</label><input class="inp" id="bM"></div><button class="btn pri" id="bOk">Bloquear</button></div></div>
      <div class="box"><div class="hd"><h2>Bloqueados</h2><span class="tag">${r.itens.length}</span></div><div class="list">${r.itens.map(i => `<div class="it"><div class="t"><b class="num">${esc(i.bonito || i.original || i.chave)}</b><span>${i.ate ? `faltam ${esc(i.falta)} · até ${esc(i.ateTxt)}` : 'para sempre'}${i.motivo ? ' · ' + esc(i.motivo) : ''}</span></div><button class="btn sm" data-d="${esc(i.chave || i.original)}">Desbloquear</button></div>`).join('') || '<div class="empty">Ninguém bloqueado</div>'}</div></div></div>`;
    $('#bU').onchange = (e) => { $('#bQ').disabled = e.target.value === 'permanente'; };
    $('#bOk').onclick = async () => { await faz(() => api('/api/bloquear', { numero: $('#bN').value, qtd: Number($('#bQ').value), unidade: $('#bU').value, motivo: $('#bM').value }), 'Bloqueado'); blq(); };
    $$('[data-d]').forEach(b => b.onclick = async () => { await faz(() => api('/api/desbloquear', { numero: b.dataset.d }), 'Desbloqueado'); blq(); });
  };
  const reg = async (q = '') => {
    const r = await api('/api/registrados?q=' + encodeURIComponent(q));
    if (!$('#rB')) $('#uB').innerHTML = `<div class="box"><div class="hd"><h2>Registrados</h2><span class="tag" id="rN"></span><div class="grow"></div><input class="inp hide-m" style="max-width:260px;height:32px" id="rB" placeholder="Buscar"></div><div class="list" id="rL"></div></div>`;
    $('#rN').textContent = r.total;
    $('#rL').innerHTML = r.itens.map(u => `<div class="it"><span class="mut num sm" style="width:46px">#${String(u.n).padStart(4, '0')}</span><div class="t"><b>${esc(u.nome)}${u.idade ? `<span class="mut" style="font-weight:400"> · ${esc(u.idade)} anos</span>` : ''}</b><span class="num">+${esc(u.numero)} · ${dataBR(u.data)}</span></div><button class="btn sm ghost" data-r="${esc(u.chave)}" data-n="${esc(u.nome)}">Remover</button></div>`).join('') || '<div class="empty">Ninguém registrado</div>';
    let t; $('#rB').oninput = (e) => { clearTimeout(t); t = setTimeout(() => reg(e.target.value), 250); };
    $$('[data-r]').forEach(b => b.onclick = async () => { if (!await confirma('Remover registro?', `<b>${b.dataset.n}</b> vai precisar se registrar de novo.`, { ok: 'Remover', perigo: true })) return; await faz(() => api('/api/desregistrar', { chave: b.dataset.r }), 'Registro removido'); reg($('#rB').value); });
  };
  const sub = async () => {
    const r = await api('/api/subdonos');
    $('#uB').innerHTML = `<div class="grid c12" style="align-items:start"><div class="box"><div class="hd"><h2>Adicionar subdono</h2></div><div class="bd col"><div class="sm mut">Subdonos usam os comandos de dono (com as permissões que você der no !permsub).</div><div><label class="lb">Número</label><input class="inp" id="sN" inputmode="tel" placeholder="11 98765-4321"></div><button class="btn pri" id="sOk">${ic('addpessoa')}Adicionar</button></div></div>
      <div class="box"><div class="hd"><h2>Subdonos</h2><span class="tag">${r.itens.length}</span></div><div class="list">${r.itens.map(i => `<div class="it">${avatar(i.nome || i.numero.slice(-4), i.pn ? i.pn : (i.lid ? null : i.jid), 32)}<div class="t"><b>${i.nome ? esc(i.nome) : `<span class="num">+${esc(i.pn ? String(i.pn).split('@')[0] : i.numero)}</span>`}</b><span>${i.nome ? `+${esc(i.pn ? String(i.pn).split('@')[0] : i.numero)} · ` : ''}${i.lid ? 'conta com LID' : 'número'}</span></div><button class="btn sm ghost" data-r="${esc(i.jid)}" style="color:var(--bad)">Remover</button></div>`).join('') || '<div class="empty">Nenhum subdono</div>'}</div></div></div>`;
    $('#sOk').onclick = async () => { await faz(() => api('/api/subdonos', { numero: $('#sN').value }), 'Subdono adicionado'); sub(); };
    $$('[data-r]', $('#uB')).forEach(b => b.onclick = async () => { if (!await confirma('Remover subdono?', 'Ele perde os comandos de dono.', { ok: 'Remover', perigo: true })) return; await faz(() => api('/api/subdonos', { remover: b.dataset.r }), 'Subdono removido'); sub(); });
  };
  $$('#uT button').forEach(b => b.onclick = () => { $$('#uT button').forEach(x => x.classList.toggle('on', x === b)); $('#uB').innerHTML = ''; ({ b: blq, r: reg, s: sub })[b.dataset.t](); });
  blq();
};

/* ---------- estatísticas ---------- */
V.estatisticas = async (v) => {
  let dias = 7;
  const pintar = async () => {
    const r = await api('/api/estatisticas?dias=' + dias), pf = ST?.bot.prefixo || '!', mh = Math.max(1, ...r.horas);
    v.innerHTML = `<div class="seg" id="eD">${[1, 7, 15, 30].map(d => `<button data-d="${d}" class="${d === dias ? 'on' : ''}">${d === 1 ? 'Hoje' : d + ' dias'}</button>`).join('')}</div>
    <div class="grid c4 mt">${[['Comandos', N(r.total), `${N(Math.round(r.total / dias))} por dia`], ['Pessoas', N(r.ativosUnicos), 'usaram o bot'], ['Mais usado', r.comandos[0] ? esc(pf + r.comandos[0][0]) : '—', r.comandos[0] ? N(r.comandos[0][1]) + ' usos' : ''], ['Grupo mais ativo', r.grupos[0] ? esc(r.grupos[0].nome) : '—', r.grupos[0] ? N(r.grupos[0].n) + ' comandos' : '']].map(([l, x, s2]) => `<div class="box stat" style="padding-bottom:16px"><div class="l">${l}</div><div class="v num" style="font-size:${x.length > 12 ? 17 : 26}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x}</div><div class="s">${s2}</div></div>`).join('')}</div>
    ${dias > 1 ? `<div class="box mt"><div class="hd"><h2>Por dia</h2></div><div class="bd" id="sD" style="padding-bottom:10px"></div></div>` : ''}
    <div class="box mt"><div class="hd"><h2>Horários</h2><span class="sub">quanto mais forte, mais uso</span></div><div class="bd"><div class="heat">${r.horas.map((h, i) => `<div title="${i}h: ${h}" style="background:rgba(var(--acRgb),${h ? .12 + .88 * h / mh : .05})"></div>`).join('')}</div><div class="heatl">${r.horas.map((_, i) => `<span>${i % 3 ? '' : i + 'h'}</span>`).join('')}</div></div></div>
    <div class="grid c3 mt">
      <div class="box"><div class="hd"><h2>Comandos</h2></div><div class="bd">${rk(r.comandos, c => `<span class="cmd">${esc(pf + c[0])}</span>`, c => c[1])}</div></div>
      <div class="box"><div class="hd"><h2>Pessoas</h2></div><div class="bd">${rk(r.usuarios, u => `${esc(u.nome || '+' + u.numero)}`, u => u.n)}</div></div>
      <div class="box"><div class="hd"><h2>Grupos</h2></div><div class="bd">${rk(r.grupos, g => esc(g.nome), g => g.n)}</div></div></div>`;
    if ($('#sD')) $('#sD').innerHTML = barras(r.porDia.map(d => d.total), r.porDia.map(d => d.dia.slice(8) + '/' + d.dia.slice(5, 7)), { h: 210, W: largura($('#sD')) - 36 });
    $$('#eD button').forEach(b => b.onclick = () => { dias = Number(b.dataset.d); pintar(); });
  };
  await pintar();
};

/* ---------- histórico ---------- */
V.historico = async (v) => {
  const hoje = hojeISO();
  v.innerHTML = `<div class="row"><input type="date" class="inp" style="max-width:170px" id="hD" value="${hoje}" max="${hoje}"><input class="inp" style="max-width:320px" id="hQ" placeholder="Buscar comando, nome ou número"><div class="grow hide-m"></div><span class="mut sm num" id="hN"></span></div>
  <div class="box mt"><div class="list feed" id="hL"></div></div>`;
  const it = (c, novo) => `<div class="it ${novo ? 'novo' : ''}"><span class="hr">${esc(c.hora)}</span><div class="t"><b><span class="cmd">${esc((ST?.bot.prefixo || '') + (c.cmd || '?'))}</span> <span style="font-weight:400" class="sm">${esc(c.nome || '—')}</span> <span class="mut sm num" style="font-weight:400">+${esc(c.quem)}</span></b><span>${c.grupo ? esc(c.grupoNome || 'grupo') : 'privado'} · ${esc(c.corpo)}</span></div></div>`;
  let total = 0;
  const carregar = async () => { const r = await api(`/api/historico?dia=${$('#hD').value}&q=${encodeURIComponent($('#hQ').value)}`); total = r.total; $('#hN').textContent = `${N(total)} registros`; $('#hL').innerHTML = r.itens.map(c => it(c)).join('') || '<div class="empty">Nada neste dia</div>'; };
  let t; $('#hQ').oninput = () => { clearTimeout(t); t = setTimeout(carregar, 250); }; $('#hD').onchange = carregar;
  VIVO.cmd = (c) => { if ($('#hD').value !== hojeISO()) return; const q = $('#hQ').value.toLowerCase(); if (q && !`${c.corpo} ${c.nome} ${c.quem}`.toLowerCase().includes(q)) return; const l = $('#hL'); if ($('.empty', l)) l.innerHTML = ''; l.insertAdjacentHTML('afterbegin', it(c, true)); $('#hN').textContent = `${N(++total)} registros`; };
  await carregar();
};

/* ---------- comandos ---------- */
V.comandos = async (v) => {
  const r = await api('/api/comandos'), pf = ST?.bot.prefixo || '!'; let ord = 'uso';
  const usados = r.comandos.filter(c => c.uso).length;
  v.innerHTML = `<div class="mini"><div><div class="l">Comandos no código</div><div class="v num">${N(r.comandos.length)}</div></div><div><div class="l">Usados em 7 dias</div><div class="v num">${N(usados)}</div></div><div><div class="l">Sem uso em 7 dias</div><div class="v num">${N(r.comandos.length - usados)}</div></div></div>
  <div class="row mt"><input class="inp" style="max-width:320px" id="cQ" placeholder="Buscar comando"><div class="seg" id="cO"><button class="on" data-o="uso">Mais usados</button><button data-o="az">A–Z</button></div><div class="grow hide-m"></div><span class="mut sm hide-m">toque para copiar</span></div>
  <div class="box mt"><div class="bd"><div class="cmds" id="cL"></div></div></div>`;
  const p = () => { const q = $('#cQ').value.toLowerCase().replace(pf, ''); let l = r.comandos.filter(c => c.c.includes(q)); if (ord === 'uso') l = [...l].sort((a, b) => b.uso - a.uso || a.c.localeCompare(b.c)); $('#cL').innerHTML = l.slice(0, 800).map(c => `<span class="ck" onclick="navigator.clipboard.writeText('${esc(pf + c.c)}');toast('Copiado: ${esc(pf + c.c)}','info')">${esc(pf + c.c)}${c.uso ? `<small class="num">${c.uso}</small>` : ''}</span>`).join('') + (l.length > 800 ? `<span class="mut sm" style="padding:6px">+${l.length - 800}</span>` : ''); };
  $('#cQ').oninput = p; $$('#cO button').forEach(b => b.onclick = () => { ord = b.dataset.o; $$('#cO button').forEach(x => x.classList.toggle('on', x === b)); p(); });
  p();
};

/* ---------- console (ao vivo) ---------- */
V.console = async (v) => {
  let filtro = 'todos', pausa = false, linhas = [];
  v.innerHTML = `<div class="row"><div class="seg" id="kT"><button class="on" data-t="todos">Tudo</button><button data-t="info">Info</button><button data-t="aviso">Avisos</button><button data-t="erro">Erros</button></div><input class="inp" style="max-width:240px;height:34px" id="kQ" placeholder="Filtrar"><div class="grow hide-m"></div><button class="btn" id="kP">Pausar</button><button class="btn" id="kL">Limpar</button><button class="btn" id="kE">Erros salvos</button></div><div class="term mt" id="kTerm"></div>`;
  const term = $('#kTerm'), hora = (t) => new Date(t).toLocaleTimeString('pt-BR');
  const passa = (x) => (filtro === 'todos' || x.tipo === filtro) && (!$('#kQ').value || x.txt.toLowerCase().includes($('#kQ').value.toLowerCase()));
  const ln = (x, novo) => `<div class="ln ${x.tipo} ${novo ? 'novo' : ''}"><span class="t">${hora(x.at)}</span><span>${esc(x.txt)}</span></div>`;
  const tudo = () => { term.innerHTML = linhas.filter(passa).slice(-600).map(x => ln(x)).join('') || '<div style="color:#55555c">Esperando mensagens do bot…</div>'; term.scrollTop = term.scrollHeight; };
  const r = await api('/api/console?desde=0'); linhas = r.linhas; tudo();
  VIVO.log = (x) => { linhas.push(x); if (linhas.length > 2000) linhas.splice(0, 500); if (pausa || !passa(x)) return; const fim = term.scrollTop + term.clientHeight >= term.scrollHeight - 40; if (term.firstElementChild && !term.firstElementChild.classList.contains('ln')) term.innerHTML = ''; term.insertAdjacentHTML('beforeend', ln(x, true)); while (term.children.length > 700) term.firstChild.remove(); if (fim) term.scrollTop = term.scrollHeight; };
  $$('#kT button').forEach(b => b.onclick = () => { filtro = b.dataset.t; $$('#kT button').forEach(x => x.classList.toggle('on', x === b)); tudo(); });
  $('#kQ').oninput = tudo;
  $('#kP').onclick = (e) => { pausa = !pausa; e.currentTarget.textContent = pausa ? 'Continuar' : 'Pausar'; if (!pausa) tudo(); };
  $('#kL').onclick = () => { linhas = []; tudo(); };
  $('#kE').onclick = async () => { const r2 = await api('/api/erros'); const o = dlg('Erros salvos', r2.itens.length ? r2.itens.map(e => `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="sm mut">${dataBR(e.at)}</div><pre class="mono" style="white-space:pre-wrap;font-size:12px;margin:6px 0 0;color:var(--bad)">${esc(e.msg)}</pre></div>`).join('') : '<div class="empty">Nenhum erro</div>', { pes: r2.itens.length ? '<button class="btn bad" id="eLp">Limpar erros</button>' : '' }); const b = $('#eLp', o); if (b) b.onclick = async () => { await faz(() => api('/api/erros/limpar', {}), 'Erros limpos'); o.fechar(); }; };
};

/* ---------- configurações ---------- */
V.config = async (v) => {
  const c = await api('/api/config'); let foto = null, menu = null;
  const gr = {}; for (const [k, o] of Object.entries(c.opcoes)) (gr[o.grupo] = gr[o.grupo] || []).push([k, o]);
  v.innerHTML = `<div class="grid c2" style="align-items:start"><div class="col">
    <div class="box"><div class="hd"><h2>Bot</h2></div>${Object.entries(c.campos).filter(([, f]) => !f.pagina).map(([k, f]) => `<label class="campo"><span>${esc(f.nome)}</span><input class="inp" data-c="${k}" value="${esc(f.valor)}" ${f.num ? 'type="number"' : ''} ${f.max ? `maxlength="${f.max}"` : ''}></label>`).join('')}</div>
    ${Object.entries(gr).map(([g, ops]) => `<div class="box"><div class="hd"><h2>${esc(g)}</h2></div>${ops.map(([k, o]) => `<label class="op"><div class="t"><b>${esc(o.nome)}</b><span>${esc(o.desc)}</span></div>${sw(`data-o="${k}"`, o.valor)}</label>`).join('')}</div>`).join('')}
  </div><div class="col">
    <div class="box"><div class="hd"><h2>Perfil do WhatsApp</h2></div><div class="bd col">
      <label class="up"><input type="file" accept="image/*" id="pF" hidden><div id="pV">${ST?.bot.jid ? `<img src="${img('/img/foto?jid=' + encodeURIComponent(ST.bot.jid))}" onerror="this.remove()" style="width:96px;height:96px;border-radius:50%;object-fit:cover">` : ''}</div><span>Trocar foto</span></label>
      <div><label class="lb">Nome</label><input class="inp" id="pN" maxlength="25" placeholder="${esc(ST?.bot.nomeWa || '')}"></div>
      <div><label class="lb">Recado</label><input class="inp" id="pR" maxlength="139"></div>
      <button class="btn pri" id="pOk">Salvar perfil</button></div></div>
    <div class="box"><div class="hd"><h2>Mídia do menu</h2><span class="sub">foto ou vídeo do !menu</span></div><div class="bd col">
      <label class="up"><input type="file" accept="image/*,video/mp4" id="mF" hidden><div id="mV">${c.menu ? (c.menu.endsWith('mp4') ? `<video src="${img('/api/menu-midia')}" muted autoplay loop playsinline></video>` : `<img src="${img('/api/menu-midia')}&r=${Date.now()}">`) : ''}</div><span>Trocar mídia</span></label>
      <button class="btn pri" id="mOk" disabled>Salvar mídia</button></div></div>
  </div></div>`;
  $$('[data-c]', v).forEach(i => i.oninput = () => pend('cfg:' + i.dataset.c, () => api('/api/config', { chave: i.dataset.c, valor: i.value }), i));
  PEND_DEPOIS = () => { if (PAG_ATUAL === 'config') { PEND.clear(); redesenhar(); } };
  $$('[data-o]').forEach(i => i.onchange = async () => { try { const r = await api('/api/config', { chave: i.dataset.o, valor: i.checked }); toast(`${esc(c.opcoes[i.dataset.o].nome)}: ${r.valor ? 'ligado' : 'desligado'}`); } catch (e) { i.checked = !i.checked; toast(esc(e.message), 'erro'); } });
  $('#pF').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; foto = await lerArq(f); $('#pV').innerHTML = `<img src="${foto}" style="width:96px;height:96px;border-radius:50%;object-fit:cover">`; };
  $('#pOk').onclick = async (e) => { const b = e.currentTarget; b.disabled = true; try { await faz(() => api('/api/perfil', { nome: $('#pN').value || null, recado: $('#pR').value || null, foto }), 'Perfil atualizado'); foto = null; } finally { b.disabled = false; } };
  $('#mF').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 19e6) return toast('Arquivo grande demais (máx. 19 MB)', 'erro'); menu = await lerArq(f); $('#mV').innerHTML = f.type.startsWith('video') ? `<video src="${menu}" muted autoplay loop playsinline></video>` : `<img src="${menu}">`; $('#mOk').disabled = false; };
  $('#mOk').onclick = async (e) => { e.currentTarget.disabled = true; await faz(() => api('/api/menu-midia', { arquivo: menu }), 'Mídia do menu trocada'); };
};

/* ---------- atualização ---------- */
V.atualizacao = async (v) => {
  const r = await api('/api/atualizacao');
  v.innerHTML = `<div class="grid c12" style="align-items:start"><div class="col"><div class="box"><div class="bd" style="text-align:center;padding:28px 18px"><div class="mut sm">Versão instalada</div><div class="num" style="font-size:38px;font-weight:600;margin:4px 0 16px">v${esc(r.atual)}</div><div id="uR"></div><button class="btn pri" id="uV">Procurar atualização</button></div></div>
    <div class="box"><div class="bd sm" style="color:var(--tx2);line-height:1.6">O bot confere o GitHub sozinho. Com <b>Atualizar sozinho</b> ligado em Configurações, ele instala e reinicia sem você fazer nada.</div></div></div>
    <div class="box"><div class="hd"><h2>Novidades</h2></div><div class="tl">${r.novidades.map(n => `<div class="ev"><h3><span style="color:var(--acT)">v${esc(n.versao)}</span> · ${esc(n.titulo)}</h3><pre>${esc(n.texto)}</pre></div>`).join('') || '<div class="empty">Sem novidades</div>'}</div></div></div>`;
  $('#uV').onclick = async (e) => {
    const b = e.currentTarget; b.disabled = true; b.innerHTML = '<span class="spin"></span> Procurando';
    try {
      const x = await api('/api/atualizacao?verificar=1');
      $('#uR').innerHTML = x.erroVerificar ? `<div class="tag bad" style="margin-bottom:14px">${esc(x.erroVerificar)}</div>` : x.disponivel ? `<div style="margin-bottom:14px"><span class="tag ok">Versão nova: v${esc(x.nova)}</span><div class="sm mut" style="margin-top:8px">${esc(x.mensagem || '')}</div><button class="btn pri mt" id="uI">Instalar agora</button></div>` : '<div style="margin-bottom:14px"><span class="tag ok">Você está na versão mais nova</span></div>';
      const bi = $('#uI'); if (bi) bi.onclick = async () => { if (!await confirma('Instalar?', 'O bot baixa a versão nova e reinicia. Leva uns 30 segundos.', { ok: 'Instalar' })) return; bi.disabled = true; const y = await faz(() => api('/api/atualizar', {})); if (y.nada) return toast('Já está atualizado'); toast(`v${esc(y.versao)} instalada, reiniciando`); voltar(); };
    } finally { b.disabled = false; b.textContent = 'Procurar de novo'; }
  };
};

/* ---------- intervalo entre comandos ---------- */
V.intervalo = async (v) => {
  let r = await api('/api/intervalo');
  const salvar = async (chave, valor, msg) => { const x = await faz(() => api('/api/intervalo', { chave, valor }), msg); r.cfg = x.cfg; pintar(); };
  const tempoTxt = (sg) => sg >= 3600 ? `${+(sg / 3600).toFixed(1)}h` : sg >= 60 ? `${+(sg / 60).toFixed(1)} min` : `${sg} seg`;
  const pessoa = (x, rest) => `<div class="it">${avatar(x.nome || x.numero.slice(-4), null, 38)}<div class="t"><b>${x.nome ? esc(x.nome) + ` <span class="sm mut num">+${esc(x.numero)}</span>` : `<span class="num">+${esc(x.numero)}</span>`}</b><span>${rest ? `restrito: falta ${emQuanto(x.restritoAte).replace('em ', '')}` : `${x.adv}/${r.cfg.advPorRestricao} advertências · ${x.avisos} aviso(s)`} · ${x.total} vezes no total</span></div><button class="btn sm" data-lib="${esc(x.chave)}">Liberar</button></div>`;
  const pintar = () => {
    const c = r.cfg, todos = c.grupos === 'todos';
    v.innerHTML = `<div class="box hero" style="padding:26px 28px"><div class="row" style="gap:18px;flex-wrap:nowrap;align-items:flex-start"><div class="nic ac hide-m" style="width:52px;height:52px;border-radius:var(--r)">${fi('stopwatch', 24)}</div>
      <div class="grow" style="min-width:0"><div class="eb">Anti-flood de comandos</div><h2 style="font-size:24px;margin:6px 0 6px">Intervalo entre comandos</h2><p style="margin:0">Cada pessoa só usa outro comando depois do tempo escolhido. Quem insiste recebe avisos, advertências e, no fim, fica um tempo sem usar o bot.</p></div>
      <label style="padding-top:4px">${sw('id="iA"', c.ativo)}</label></div>
      <div class="row mt" style="margin-top:22px"><span class="lb" style="margin:0 6px 0 0">Tempo:</span><div class="seg" id="iT">${[3, 5, 10, 15, 30, 60].map(x => `<button data-s="${x}" class="${c.seg === x ? 'on' : ''}">${tempoTxt(x)}</button>`).join('')}</div><input class="inp num" id="iTo" type="number" min="1" max="3600" style="width:110px;height:42px" placeholder="outro" value="${[3, 5, 10, 15, 30, 60].includes(c.seg) ? '' : c.seg}"><span class="mut sm">segundos</span></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Punições</h2></div>
        <div class="op"><div class="t"><b>Avisos de spam antes da advertência</b><span>a pessoa é avisada essas vezes; na próxima leva advertência</span></div><div class="seg" data-n="avisosPorAdv">${[2, 3, 5].map(x => `<button data-v="${x}" class="${c.avisosPorAdv === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="op"><div class="t"><b>Advertências até a restrição</b><span>depois disso fica sem usar o bot</span></div><div class="seg" data-n="advPorRestricao">${[2, 3, 5].map(x => `<button data-v="${x}" class="${c.advPorRestricao === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="op" style="flex-wrap:wrap"><div class="t"><b>Tempo da restrição</b><span>agora: ${tempoTxt(Math.round(c.restricaoHoras * 3600))}</span></div><div class="seg" data-n="restricaoHoras">${[[1, '1h'], [6, '6h'], [12, '12h'], [24, '24h'], [48, '48h']].map(([x, n]) => `<button data-v="${x}" class="${c.restricaoHoras === x ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <label class="op"><div class="t"><b>Me avisar no privado</b><span>a cada advertência e restrição</span></div>${sw('data-b="avisarDono"', c.avisarDono)}</label>
        <label class="op"><div class="t"><b>Admins dos grupos livres</b><span>desligado: os admins também seguem o intervalo</span></div>${sw('data-b="isentarAdmins"', c.isentarAdmins)}</label>
      </div>
      <div class="box"><div class="hd"><h2>Onde vale</h2><div class="grow"></div><div class="seg" id="iG"><button data-g="todos" class="${todos ? 'on' : ''}">Todos os grupos</button><button data-g="esc" class="${todos ? '' : 'on'}">Escolher</button></div></div>
        <label class="op"><div class="t"><b>No privado do bot</b><span>conversas diretas com o bot</span></div>${sw('data-b="pv"', c.pv !== false)}</label>
        ${todos ? `<div class="empty" style="padding:28px">Vale em todos os ${r.grupos.length} grupos. Toque em <b>Escolher</b> para limitar.</div>` : `<div style="padding:12px 22px;border-bottom:1px solid var(--bd)"><input class="inp" id="iB" placeholder="Buscar grupo"></div><div class="list" id="iL" style="max-height:360px;overflow:auto">${r.grupos.map(g => `<label class="op" data-nm="${esc(g.nome.toLowerCase())}">${avatar(g.nome, g.id, 34)}<div class="t"><b>${esc(g.nome)}</b><span>${g.membros} membros</span></div>${sw(`data-gid="${g.id}"`, g.on)}</label>`).join('') || '<div class="empty">Nenhum grupo</div>'}</div>`}
      </div>
    </div>
    <div class="secT"><h3>Pessoas</h3><span>atualiza sozinho</span></div>
    <div class="grid c2" style="align-items:start">
      <div class="box"><div class="hd"><h2>Restritas agora</h2><span class="tag ${r.restritos.length ? 'bad' : ''}">${r.restritos.length}</span></div><div class="list">${r.restritos.map(x => pessoa(x, true)).join('') || '<div class="empty">Ninguém restrito 🎉</div>'}</div></div>
      <div class="box"><div class="hd"><h2>Com advertência</h2><span class="tag ${r.comAdv.length ? 'warn' : ''}">${r.comAdv.length}</span></div><div class="list">${r.comAdv.map(x => pessoa(x)).join('') || '<div class="empty">Ninguém com advertência</div>'}</div>
        <div class="bd" style="border-top:1px solid var(--bd)"><label class="lb">Restringir alguém na mão</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="iRn" placeholder="Nome ou número com DDD"><select class="inp" id="iRh" style="width:110px"><option value="1">1h</option><option value="12">12h</option><option value="24" selected>24h</option><option value="72">3 dias</option></select><button class="btn bad" id="iRok">Restringir</button></div></div></div>
    </div>`;
    $('#iA').onchange = (e) => salvar('ativo', e.target.checked, e.target.checked ? 'Intervalo ligado' : 'Intervalo desligado');
    $$('#iT button').forEach(b => b.onclick = () => salvar('seg', Number(b.dataset.s), `Tempo: ${tempoTxt(Number(b.dataset.s))}`));
    $('#iTo').onchange = (e) => { const n = Number(e.target.value); if (n) salvar('seg', n, `Tempo: ${tempoTxt(n)}`); };
    $$('[data-n]').forEach(g => $$('button', g).forEach(b => b.onclick = () => salvar(g.dataset.n, Number(b.dataset.v), 'Salvo')));
    $$('[data-b]').forEach(i => i.onchange = () => salvar(i.dataset.b, i.checked, 'Salvo'));
    $$('#iG button').forEach(b => b.onclick = async () => { if (b.dataset.g === 'todos') return salvar('grupos', 'todos', 'Vale em todos os grupos'); if (r.cfg.grupos === 'todos') { await salvar('grupos', [], 'Agora escolha os grupos'); } });
    $$('[data-gid]').forEach(i => i.onchange = async () => { const x = await faz(() => api('/api/intervalo', { grupo: i.dataset.gid, on: i.checked })); r.cfg.grupos = x.grupos; toast(i.checked ? 'Grupo incluído' : 'Grupo tirado'); });
    const iB = $('#iB'); if (iB) iB.oninput = (e) => $$('#iL [data-nm]').forEach(l => l.style.display = l.dataset.nm.includes(e.target.value.toLowerCase()) ? '' : 'none');
    $$('[data-lib]').forEach(b => b.onclick = async () => { await faz(() => api('/api/intervalo', { liberar: b.dataset.lib }), 'Pessoa liberada'); r = await api('/api/intervalo'); pintar(); });
    buscaPessoa($('#iRn'), { numero: true });
    $('#iRok').onclick = async () => { await faz(() => api('/api/intervalo', { restringir: $('#iRn').value, horas: Number($('#iRh').value) }), 'Pessoa restrita'); r = await api('/api/intervalo'); pintar(); };
  };
  pintar();
  cada(async () => { if (document.activeElement?.closest('#view input,#view select')) return; const n = await api('/api/intervalo').catch(() => null); if (n && (n.restritos.length !== r.restritos.length || n.comAdv.length !== r.comAdv.length || n.comAdv.some((x, i) => x.adv !== r.comAdv[i]?.adv))) { r = n; pintar(); } }, 8000);
};

/* ---------- proteção das transmissões ---------- */
V.protecaotm = async (v) => {
  let r = await api('/api/protecaotm');
  const H = 3600e3, D = 24 * H;
  const tt = (ms) => { if (!ms) return 'nunca'; const p = (n, a, b) => `${+n.toFixed(1)} ${n === 1 ? a : b}`; if (ms >= 365 * D && ms % (365 * D) === 0) return p(ms / (365 * D), 'ano', 'anos'); if (ms >= 30 * D && ms % (30 * D) === 0) return p(ms / (30 * D), 'mês', 'meses'); if (ms >= 7 * D && ms % (7 * D) === 0) return p(ms / (7 * D), 'semana', 'semanas'); if (ms >= D) return p(ms / D, 'dia', 'dias'); if (ms >= H) return p(ms / H, 'hora', 'horas'); return p(ms / 60e3, 'minuto', 'minutos'); };
  const salvar = async (chave, valor, msg = 'Salvo') => { const x = await faz(() => api('/api/protecaotm', { chave, valor }), msg); r.cfg = x.cfg; pintar(); };
  // campo de tempo: número + unidade (horas, dias, semanas, meses, anos)
  const UNS = [['h', 'horas', H], ['d', 'dias', D], ['semanas', 'semanas', 7 * D], ['mes', 'meses', 30 * D], ['ano', 'anos', 365 * D]];
  const decompor = (ms) => { for (const [k, , m] of [...UNS].reverse()) if (ms && ms % m === 0) return [ms / m, k]; return [Math.max(1, Math.round(ms / H)), 'h']; };
  const tempoCampo = (chave, ms, permiteNunca) => { const [n, u] = ms ? decompor(ms) : [1, 'mes']; return `<div class="row" style="gap:6px;flex-wrap:nowrap" data-tc="${chave}"><input class="inp num" type="number" min="1" max="999" value="${ms ? n : ''}" placeholder="${permiteNunca ? 'nunca' : ''}" style="width:78px;height:38px"><select class="inp" style="width:118px;height:38px">${UNS.map(([k, nm]) => `<option value="${k}" ${k === u ? 'selected' : ''}>${nm}</option>`).join('')}</select><button class="btn sm">OK</button></div>`; };
  const numCampo = (chave, n, opcoes, zeroTxt) => `<div class="seg" data-nc="${chave}">${opcoes.map(x => `<button data-v="${x}" class="${n === x ? 'on' : ''}">${x === 0 ? zeroTxt : x}</button>`).join('')}</div>`;
  const punTxt = (p) => !p ? '' : p.tipo === 'saida' ? '<span class="tag bad">bot saiu</span>' : `<span class="tag ${p.tipo === 'bloqueio' ? 'bad' : 'warn'}">${p.tipo === 'bloqueio' ? 'comandos bloqueados' : 'admins sem comandos'} · ${emQuanto(p.ate)}</span>`;
  const pintar = () => {
    const c = r.cfg;
    v.innerHTML = `<div class="box hero" style="padding:26px 28px"><div class="row" style="gap:18px;flex-wrap:nowrap;align-items:flex-start"><div class="nic ac hide-m" style="width:52px;height:52px;border-radius:var(--r)">${fi('shield-check', 24)}</div>
      <div class="grow" style="min-width:0"><div class="eb">Transmissões e divulgação</div><h2 style="font-size:24px;margin:6px 0 6px">Proteção das transmissões</h2><p style="margin:0">Se os admins de um grupo apagarem as mensagens de transmissão ou de divulgação do bot, o grupo leva advertências e punições: admins sem comandos, comandos bloqueados e, no fim, o bot sai do grupo avisando para falarem com você.</p></div>
      <label style="padding-top:4px">${sw('id="vA"', c.ativo)}</label></div>
      <div class="row" style="margin-top:18px;gap:18px"><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('data-b="tm"', c.tm)}Contar transmissões (!tm, painel, avisos)</label><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('data-b="divdono"', c.divdono)}Contar divulgação do dono (!divdono)</label></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Quando vira advertência</h2></div>
        <div class="op"><div class="t"><b>Avisos antes da advertência</b><span>cada mensagem apagada é 1 aviso; depois deles, a próxima vira advertência</span></div>${numCampo('limite', c.limite, [1, 2, 3, 5, 10])}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Os avisos contam por</b><span>agora: ${tt(c.periodo)}</span></div>${tempoCampo('periodo', c.periodo)}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Validade da advertência</b><span>agora: ${c.validadeAdv ? tt(c.validadeAdv) : 'nunca some'} · vazio = nunca</span></div>${tempoCampo('validadeAdv', c.validadeAdv, true)}</div>
        <label class="op"><div class="t"><b>Avisar o grupo</b><span>mensagem no grupo quando apagam</span></div>${sw('data-b="avisarGrupo"', c.avisarGrupo)}</label>
        <label class="op"><div class="t"><b>Me avisar no privado</b><span>cada mensagem apagada, advertência e punição</span></div>${sw('data-b="avisarDono"', c.avisarDono)}</label>
      </div>
      <div class="box"><div class="hd"><h2>Punições</h2></div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Admins sem comandos</b><span>com quantas advertências</span></div>${numCampo('advRestricao', c.advRestricao, [0, 1, 2, 3], 'Não usar')}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Por quanto tempo</b><span>agora: ${tt(c.tempoRestricao)}</span></div>${tempoCampo('tempoRestricao', c.tempoRestricao)}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Comandos bloqueados no grupo</b><span>com quantas advertências</span></div>${numCampo('advBloqueio', c.advBloqueio, [0, 2, 3, 4], 'Não usar')}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>Por quanto tempo</b><span>agora: ${tt(c.tempoBloqueio)}</span></div>${tempoCampo('tempoBloqueio', c.tempoBloqueio)}</div>
        <div class="op" style="flex-wrap:wrap;row-gap:10px"><div class="t" style="flex:1 1 220px"><b>O bot sai do grupo</b><span>com quantas advertências (avisa e passa seu contato)</span></div>${numCampo('advSaida', c.advSaida, [0, 3, 4, 5], 'Nunca')}</div>
      </div>
    </div>
    <div class="secT"><h3>Grupos</h3><span>atualiza sozinho</span></div>
    <div class="box"><div class="list">${r.grupos.map(g => `<div class="it" style="flex-wrap:wrap">${avatar(g.nome, g.gid, 38)}<div class="t" style="min-width:180px"><b>${esc(g.nome)}</b><span>⚠️ ${g.adv} advertência(s) · 🗑️ ${g.apagadas}/${c.limite} aviso(s)${g.ultimo ? ` · ${esc(g.ultimo.txt)} ${quando(g.ultimo.em)}` : ''}</span></div>${punTxt(g.punicao)}<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm ghost" data-hist="${esc(g.gid)}">Histórico</button><button class="btn sm" data-adv="${esc(g.gid)}">Advertir</button><button class="btn sm pri" data-perd="${esc(g.gid)}">Perdoar</button></div></div>`).join('') || '<div class="empty">Nenhum grupo apagou transmissões 🎉</div>'}</div></div>`;
    $('#vA').onchange = (e) => salvar('ativo', e.target.checked, e.target.checked ? 'Proteção ligada' : 'Proteção desligada');
    $$('[data-b]', v).forEach(i => i.onchange = () => salvar(i.dataset.b, i.checked));
    $$('[data-nc]', v).forEach(g => $$('button', g).forEach(b => b.onclick = () => salvar(g.dataset.nc, Number(b.dataset.v))));
    $$('[data-tc]', v).forEach(g => { const [inp, sel, ok] = [$('input', g), $('select', g), $('button', g)]; ok.onclick = () => { const n = inp.value.trim(); if (!n && g.dataset.tc === 'validadeAdv') return salvar('validadeAdv', 'nunca'); if (!(Number(n) > 0)) return toast('Coloque um número', 'erro'); salvar(g.dataset.tc, `${n} ${sel.value}`); }; });
    $$('[data-perd]', v).forEach(b => b.onclick = async () => { await faz(() => api('/api/protecaotm', { perdoar: b.dataset.perd }), 'Grupo perdoado'); r = await api('/api/protecaotm'); pintar(); });
    $$('[data-adv]', v).forEach(b => b.onclick = async () => { const g = r.grupos.find(x => x.gid === b.dataset.adv); if (!await confirma('Dar uma advertência?', `<b>${esc(g.nome)}</b> vai levar mais uma advertência e pode ser punido.`, { ok: 'Advertir', perigo: true })) return; await faz(() => api('/api/protecaotm', { advertir: b.dataset.adv }), x => `Advertência ${x.adv} aplicada`); r = await api('/api/protecaotm'); pintar(); });
    $$('[data-hist]', v).forEach(b => b.onclick = () => { const g = r.grupos.find(x => x.gid === b.dataset.hist); dlg(esc(g.nome), `<div class="list">${g.historico.map(h => `<div class="it"><div class="t"><b>${esc(h.txt)}</b><span>${quando(h.em)}</span></div></div>`).join('') || '<div class="empty">Sem histórico</div>'}</div>`, { tam: 'sm', np: true }); });
  };
  pintar();
  cada(async () => { if (document.activeElement?.closest('#view input,#view select')) return; const n = await api('/api/protecaotm').catch(() => null); if (n && JSON.stringify(n.grupos.map(g => [g.gid, g.adv, g.apagadas, g.punicao?.tipo])) !== JSON.stringify(r.grupos.map(g => [g.gid, g.adv, g.apagadas, g.punicao?.tipo]))) { r = n; pintar(); } }, 8000);
};

/* ---------- cartas colecionáveis ---------- */
V.cartas = async (v) => {
  const r = await api('/api/cartas'); let filtro = 'todas';
  const RN = { comum: 'Comuns', rara: 'Raras', epica: 'Épicas', lendaria: 'Lendárias' };
  const pintar = () => {
    v.innerHTML = `<div class="kgrid" style="margin-top:0">
      <div class="box kc">${fi('playing-cards')}<div class="v num">${r.cartas.length}</div><div class="l">Cartas no jogo</div><div class="s">4 raridades</div></div>
      <div class="box kc">${fi('users-alt')}<div class="v num">${N(r.colecionadores)}</div><div class="l">Colecionadores</div><div class="s">pessoas com cartas</div></div>
      <div class="box kc">${fi('diamond')}<div class="v num">${r.cartas.filter(c => c.donos).length}</div><div class="l">Já encontradas</div><div class="s">de ${r.cartas.length}</div></div>
      <div class="box kc">${fi('layers')}<div class="v num">${r.grupos.length}</div><div class="l">Grupos com cartas</div><div class="s">!colecao on</div></div></div>
    <div class="grid c12 mt" style="align-items:start">
      <div class="col"><div class="box"><div class="hd"><h2>Maiores colecionadores</h2></div><div class="list">${r.rank.slice(0, 12).map((x, i) => `<div class="it"><span class="num" style="width:26px;text-align:center;font-weight:650;color:${i < 3 ? 'var(--ac)' : 'var(--tx3)'}">${i + 1}</span>${avatar(x.nome || x.numero.slice(-4), null, 36)}<div class="t"><b>${x.nome ? esc(x.nome) + ` <span class="sm mut num">+${esc(x.numero)}</span>` : `<span class="num">+${esc(x.numero)}</span>`}</b><span>${x.unicas}/${r.cartas.length} cartas · ${x.total} pegas</span></div><b class="num">${N(x.pontos)} pts</b></div>`).join('') || '<div class="empty">Ninguém tem cartas ainda</div>'}</div></div>
        <div class="box"><div class="hd"><h2>Grupos com cartas ligadas</h2></div><div class="list">${r.grupos.map(g => `<div class="it">${avatar(g.nome, g.id, 34)}<div class="t"><b>${esc(g.nome)}</b><span>uma carta a cada ~${g.freq} mensagens</span></div></div>`).join('') || '<div class="empty">Ligue num grupo com <b>!colecao on</b> ou na aba Opções do grupo</div>'}</div></div></div>
      <div><div class="row" style="margin-bottom:14px"><div class="seg" id="cF"><button data-f="todas" class="${filtro === 'todas' ? 'on' : ''}">Todas</button>${Object.entries(RN).map(([k, n]) => `<button data-f="${k}" class="${filtro === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div class="mg" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${r.cartas.filter(c => filtro === 'todas' || c.rar === filtro).map(c => `<div class="box mc"><img class="sk" loading="lazy" style="aspect-ratio:.711" src="${img('/img/carta?id=' + c.id)}" onload="this.classList.remove('sk')" onclick="zoom(this.src)"><div class="ft"><span class="mut num sm">#${c.id}</span><b>${esc(c.nome)}</b></div><div class="sm mut" style="padding:0 14px 12px">${c.donos ? `${c.donos} ${c.donos === 1 ? 'pessoa tem' : 'pessoas têm'}` : 'ninguém tem ainda'}</div></div>`).join('')}</div></div>
    </div>`;
    $$('#cF button').forEach(b => b.onclick = () => { filtro = b.dataset.f; pintar(); });
  };
  pintar();
};

/* ---------- economia ---------- */
/* ---------- economia (completa) ---------- */
const qtdAbv = (q) => { q = Number(q) || 0; return Math.abs(q) >= 1000 ? abv(q) : q.toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(q) >= 1 ? 2 : 4 }); };
const abv = (n) => { const v = Math.abs(Math.round(Number(n) || 0)), s = n < 0 ? '-' : ''; if (v < 1000) return s + N(v); for (const [d, a, b] of [[1e21, 'sextilhão', 'sextilhões'], [1e18, 'quintilhão', 'quintilhões'], [1e15, 'quatrilhão', 'quatrilhões'], [1e12, 'trilhão', 'trilhões'], [1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões'], [1e3, 'mil', 'mil']]) if (v >= d) { const q = Math.floor(v / d * 100 + 1e-6) / 100; return `${s}${q.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${q < 2 ? a : b}`; } return s + N(v); };
const fmtP = (p) => p >= 1e4 ? abv(p) : p >= 100 ? N(Math.round(p)) : Number(p || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: p < 1 ? 4 : 2 });
const pct = (v) => { v = Number(v) || 0; if (Math.abs(v) < .005) return '0,00%'; return `${v > 0 ? '+' : ''}${v.toFixed(2).replace('.', ',')}%`; };
const corPct = (v) => (v || 0) > 0.005 ? 'var(--ok)' : (v || 0) < -0.005 ? 'var(--bad)' : 'var(--tx3)';
const CMD_NOME = { trabalhar: 'Trabalho', work: 'Trabalho', pix: 'Pix', transferir: 'Transferência', doar: 'Doação', doardinheiro: 'Doação', painel: 'Painel web', juros: 'Juros da dívida', adicionardinheiro: 'Dono adicionou', rpgadd: 'Dono adicionou', removerdinheiro: 'Dono tirou', rpgremove: 'Dono tirou', emprestimo: 'Empréstimo', pagardivida: 'Pagou dívida', quitar: 'Pagou dívida', investir: 'Investiu', resgatar: 'Resgatou', roubar: 'Roubo', assaltar: 'Assalto', apostar: 'Aposta', aposta: 'Aposta', bet: 'Aposta', slots: 'Caça-níquel', diario: 'Diário', daily: 'Diário', depositar: 'Depósito', dep: 'Depósito', sacar: 'Saque', saque: 'Saque', comprar: 'Compra', buy: 'Compra', minerar: 'Mineração', mine: 'Mineração', pescar: 'Pesca', fish: 'Pesca', explorar: 'Exploração', cacar: 'Caça', crime: 'Crime', inflacao: 'Inflação', sistema: 'Sistema', mensagem: 'Mensagem', presente: 'Presente', vender: 'Venda' };
const cmdNome = (c) => CMD_NOME[c] || (c ? '.' + c : '—');
const nomeOk = (n) => !!n && /[\p{L}\p{N}]/u.test(String(n).replace(/[\u200b-\u200f\u2060\ufeff\ufff0-\uffff]/g, ''));
const pesNome = (x) => (nomeOk(x?.nome) ? x.nome : null) || (x?.num ? tel(x.num) : x?.id ? 'Jogador ' + String(x.id).split('@')[0].slice(-4) : '—');
const pesSub = (x) => x?.num ? tel(x.num) : x?.id ? 'LID ' + String(x.id).split('@')[0] : '';
function grafMSvg(series, { h = 240, cores = ['var(--ac)'], fmt = abv, min0 = true, W = 800, area = true } = {}) {
  const pl = 30, pb = 6, pt = 22; const fl = series.flat().filter(Number.isFinite);
  if (fl.length < 2) return '<div class="empty">Sem dados ainda. O gráfico vai enchendo com o tempo.</div>';
  let mn = min0 ? Math.min(0, ...fl) : Math.min(...fl), mx = Math.max(...fl); if (mx === mn) mx = mn + 1;
  if (!min0) { const pd = (mx - mn) * .12; mn -= pd; mx += pd; }
  const n = Math.max(2, ...series.map(s => s.length));
  const x = (i) => pl + (W - pl) * i / (n - 1), y = (v) => pt + (h - pt - pb) * (1 - (v - mn) / (mx - mn));
  let g = '';
  for (let i = 0; i <= 3; i++) { const vv = mx - (mx - mn) * i / 3, yy = y(vv); g += `<line x1="${pl}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--bd)"/><text x="${pl + 6}" y="${yy - 5}">${esc(fmt(vv))}</text>`; }
  series.forEach((s, k) => {
    const p = s.map((v, i) => Number.isFinite(v) ? [x(i), y(v)] : null).filter(Boolean); if (p.length < 2) return;
    const d = p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    const id = 'gm' + Math.random().toString(36).slice(2, 8);
    if (area && k === 0) g += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${cores[k]}" stop-opacity=".28"/><stop offset="1" stop-color="${cores[k]}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${p.at(-1)[0]},${h - pb} L${p[0][0]},${h - pb}Z" fill="url(#${id})"/>`;
    g += `<path d="${d}" fill="none" stroke="${cores[k]}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  });
  return `<svg class="ch" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px">${g}</svg>`;
}
const spark = (vals, cor) => { if (!vals || vals.length < 2) return ''; const mn = Math.min(...vals), mx = Math.max(...vals) || 1, W = 120, H = 34; const p = vals.map((v, i) => `${(W * i / (vals.length - 1)).toFixed(1)},${(H - 3 - (H - 6) * (v - mn) / ((mx - mn) || 1)).toFixed(1)}`).join(' '); return `<svg viewBox="0 0 ${W} ${H}" style="width:120px;height:34px;flex:none" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="${cor}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
function movLin(m, novo) {
  const ent = m.delta > 0, div = m.campo === 'divida';
  const onde = { carteira: 'carteira', banco: 'banco', divida: 'dívida', conta: 'conta' }[m.campo] || m.campo;
  const por = m.proprio ? '' : m.porNome || m.porNum ? ` · por <b>${esc(m.porNome || tel(m.porNum))}</b>${m.porNum && m.porNome ? ` (${esc(tel(m.porNum))})` : ''}` : '';
  return `<div class="it${novo ? ' novo' : ''}" data-pid="${esc(m.id)}"><span class="hr">${new Date(m.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><div class="t"><b title="${esc(pesSub(m))}">${esc(pesNome(m))}</b><span>${esc(cmdNome(m.cmd))}, ${onde}${por.replace(' · ', ', ')}${m.grupoNome ? ' em ' + esc(m.grupoNome) : ''}${m.obs ? ', ' + esc(m.obs) : ''}</span></div><div style="text-align:right;flex:none"><b class="num" style="color:${div ? (ent ? 'var(--warn)' : 'var(--ok)') : ent ? 'var(--ok)' : 'var(--bad)'}">${ent ? '+' : '−'}${esc(abv(Math.abs(m.delta)))}</b><div class="sm mut num">saldo ${esc(abv(m.saldo))}</div></div></div>`;
}
Object.assign(CMD_NOME, { cassino: 'Cassino', dobroounada: 'Dobro ou nada', caraoucoroa: 'Cara ou coroa', coinflip: 'Cara ou coroa', moeda: 'Cara ou coroa', dado: 'Dado', dados: 'Dado', roleta: 'Roleta', double: 'Double', crash: 'Crash', plinko: 'Plinko', tigrinho: 'Tigrinho', raspadinha: 'Raspadinha', caixamisteriosa: 'Caixa misteriosa', bicho: 'Jogo do bicho', corrida: 'Corrida', mines: 'Mines', blackjack: 'Blackjack', bj: 'Blackjack', '21': 'Blackjack', loteria: 'Loteria', palpite: 'Bets (palpite)', bets: 'Bets (resultado)', esportes: 'Bets (resultado)', cobrar: 'Cobrança (penhora)', imposto: 'Imposto', pagarimposto: 'Imposto pago', poupanca: 'Poupança', cdb: 'CDB', seguro: 'Seguro', empresa: 'Empresa', x1: 'X1', apostarrodada: 'Roleta ao vivo', roletaaovivo: 'Roleta ao vivo', eventoeco: 'Evento econômico', trabalhar: 'Trabalho', horaextra: 'Hora extra', bico: 'Bico', freela: 'Bico', estudar: 'Matrícula em curso', emprego: 'Emprego' });
const ATV = {}; // ativos da bolsa (símbolo e cor vêm do servidor)
const seloAt = (k) => `<span class="cod">${esc(String(k).slice(0, 6))}</span>`;
const sparkA = (vals, cor) => { if (!vals || vals.length < 2) return ''; const mn = Math.min(...vals), mx = Math.max(...vals); const W = 200, H = 46; const p = vals.map((v, i) => [W * i / (vals.length - 1), H - 4 - (H - 10) * (v - mn) / ((mx - mn) || 1)]); const d = p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' '); const id = 'sa' + Math.random().toString(36).slice(2, 7); return `<svg class="sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".3"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W},${H} L0,${H}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
function barrasPN(vals, { h = 200, W = 800, rot = [], corP = 'var(--ok)', corN = 'var(--bad)', fmt = abv } = {}) {
  // barras positivas/negativas (ex.: lucro da casa por dia; entradas x saídas por hora)
  if (!vals.length) return '<div class="empty">Sem dados ainda</div>';
  const mx = Math.max(1, ...vals.map(v => Math.abs(Array.isArray(v) ? Math.max(v[0], v[1]) : v)));
  const temNeg = vals.some(v => Array.isArray(v) ? v[1] > 0 : v < 0);
  const z = temNeg ? h / 2 : h - 18, esc_ = temNeg ? (h / 2 - 14) : (h - 30);
  const bw = W / vals.length; let g = `<line x1="0" x2="${W}" y1="${z}" y2="${z}" stroke="var(--bd2)"/>`;
  vals.forEach((v, i) => {
    const w = Math.max(2, Math.min(46, bw * .68)), x = i * bw + (bw - w) / 2;
    const [p, n] = Array.isArray(v) ? v : [Math.max(0, v), Math.max(0, -v)];
    if (p) { const hh = p / mx * esc_; g += `<rect x="${x}" y="${z - hh}" width="${w}" height="${hh}" rx="3" fill="${corP}"/>`; }
    if (n) { const hh = n / mx * esc_; g += `<rect x="${x}" y="${z}" width="${w}" height="${hh}" rx="3" fill="${corN}" opacity=".85"/>`; }
    if (rot[i] && (vals.length <= 12 || i % Math.ceil(vals.length / 12) === 0)) g += `<text x="${x + w / 2}" y="${h - 2}" text-anchor="middle">${esc(rot[i])}</text>`;
  });
  return `<svg class="ch" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px">${g}</svg>`;
}
function gauge(v, cor) { // 0..1 meia-lua
  const a = Math.PI * (1 - Math.min(1, Math.max(0, v))), r = 70, cx = 90, cy = 86, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
  return `<svg viewBox="0 0 180 100" style="width:190px;height:106px"><path d="M20,86 A70,70 0 0 1 160,86" fill="none" stroke="var(--s3)" stroke-width="14" stroke-linecap="round"/><path d="M20,86 A70,70 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}" fill="none" stroke="${cor}" stroke-width="14" stroke-linecap="round"/><text x="90" y="80" text-anchor="middle" font-size="26" font-weight="650" fill="var(--tx)">${(v * 100).toFixed(0)}</text></svg>`;
}
const DIAS_SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const CORES_ECO = [1, 2, 3, 4, 5, 6, 7, 8].map(i => `var(--g${i})`);
// cores que o bot manda (feitas para as imagens do WhatsApp) → cores do painel
const COR_T = { '#338ced': 'var(--g1)', '#e76624': 'var(--g2)', '#00a888': 'var(--g3)', '#d28e05': 'var(--g4)', '#e24d8b': 'var(--g5)' }; const corT = (c) => COR_T[String(c).toLowerCase()] || c;
function roscaEco(itens, rotTotal = 'total') { // itens: [nome, valor, cor]
  itens = itens.map(([n, x, c]) => [n, x, corT(c)]);
  const tot = itens.reduce((a, x) => a + x[1], 0); if (!tot) return '<div class="empty">Nada ainda</div>';
  let a0 = -Math.PI / 2, g = ''; const R = 70, r = 47, c = 75;
  for (const [n, v, cor] of itens) { const ang = v / tot * Math.PI * 2; if (ang <= 0) continue; const a1 = a0 + Math.max(0.001, ang - (itens.length > 1 ? .03 : 0)); const big = a1 - a0 > Math.PI ? 1 : 0, P = (rr, a) => `${(c + rr * Math.cos(a)).toFixed(2)},${(c + rr * Math.sin(a)).toFixed(2)}`; g += itens.length === 1 ? `<circle cx="${c}" cy="${c}" r="${(R + r) / 2}" fill="none" stroke="${cor}" stroke-width="${R - r}"/>` : `<path d="M${P(R, a0)}A${R},${R} 0 ${big} 1 ${P(R, a1)}L${P(r, a1)}A${r},${r} 0 ${big} 0 ${P(r, a0)}Z" fill="${cor}"><title>${esc(n)}: ${N(v)}</title></path>`; a0 += ang; }
  return `<div class="ecoDon"><svg viewBox="0 0 150 150">${g}<text x="75" y="71" text-anchor="middle" fill="var(--tx3)" font-size="11">${esc(rotTotal)}</text><text x="75" y="89" text-anchor="middle" fill="var(--tx)" font-size="${abv(tot).length > 11 ? 11 : 14}" font-weight="650">${esc(abv(tot))}</text></svg><div class="lg">${itens.map(([n, v, cor]) => `<div><i style="background:${cor}"></i>${esc(n)}<span class="mut" style="margin-left:auto">${(v / tot * 100).toFixed(1).replace('.', ',')}%</span><b class="num" style="margin-left:10px">${esc(abv(v))}</b></div>`).join('')}</div></div>`;
}

V.economia = async (v) => {
  const GRUPOS_ECO = [
    ['ASTABANK', [['astabank', 'Banco central', 'bank'], ['iabanco', 'IA do ASTABANK', 'robot']]],
    ['Visão', [['geral', 'Visão geral', 'home'], ['movs', 'Movimentações', 'time-past'], ['pessoas', 'Pessoas', 'users-alt'], ['mapa', 'Mapa da economia', 'apps']]],
    ['Mercado', [['mercado', 'Bolsa', 'chart-line-up'], ['invest', 'Investimentos', 'chart-pie-alt'], ['empresas', 'Empresas e bancos', 'building'], ['robos', 'Robôs de IA', 'robot']]],
    ['Crédito e impostos', [['emprestimos', 'Empréstimos', 'hand-holding-usd'], ['dividas', 'Dívidas', 'credit-card'], ['credito', 'Cartões e P2P', 'hand-holding-usd'], ['impostos', 'Impostos', 'percentage']]],
    ['Jogos e grupos', [['cassino', 'Cassino', 'playing-cards'], ['social', 'Cofres e leilões', 'piggy-bank'], ['cidade', 'Cidade', 'home']]],
    ['Controle', [['tesouro', 'Tesouro', 'coins'], ['protecao', 'Proteção', 'shield-check'], ['editor', 'Editor', 'edit'], ['central', 'Banco central', 'bank'], ['link', 'Link público', 'globe']]]
  ];
  const ABAS = GRUPOS_ECO.flatMap(g => g[1]);
  let aba = location.hash.split('/')[1] || sessionStorage.getItem('ecoAba') || 'geral'; if (aba === 'ajustes') aba = 'central'; if (!ABAS.some(a => a[0] === aba)) aba = 'geral'; sessionStorage.setItem('ecoAba', aba);
  let R = null, A = null, K = null, perSerie = '24h', ativoSel = 'USD', perAtivo = '24h';
  let catSel = 'todos', mkBusca = '', mkOrd = 'padrao', mkRk = 'a';
  // onde colocar o dinheiro: carteira, ASTABANK ou um banco de jogador
  const opOnde = (contas = null, todos = false) => { const bs = contas ? contas.map(c => ({ ...c, emoji: '🏦' })) : (R?.bancosLista || []); return `<option value="carteira">👛 ${todos ? 'na carteira' : 'Carteira'}</option><option value="banco">🏛️ ${todos ? 'no ASTABANK' : 'ASTABANK'}</option>${bs.length ? `<optgroup label="Bancos dos jogadores">${bs.map(b => `<option value="empbanco:${esc(b.donoId)}">${b.emoji} ${todos ? 'no ' : ''}${esc(b.nome)}${b.dono ? ` (de ${esc(b.dono)})` : ''}${b.saldo != null ? ` — tem ${abv(b.saldo)}` : ''}</option>`).join('')}</optgroup>` : ''}`; };
  const faixa = () => { const cp = (k, h, c = '') => `<button type="button"${c ? ` class="${c}" tabindex="-1" aria-hidden="true"` : ''} data-fx="${esc(k)}">${h}</button>`, l = R.mercado.filter(q => !q.fixo).map(q => [q.k, `${seloAt(q.k)}<b>${esc(q.nome)}</b><span class="num">${fmtP(q.preco)}</span><span class="num" style="color:${corPct(q.var24h)}">${pct(q.var24h)}</span>`]).concat((R.empresasBolsa || []).map(x => ['emp:' + x.donoId, `<b>${esc(x.nome)}</b><span class="num">${fmtP(x.preco)}</span><span class="num" style="color:${corPct(x.var24h)}">${pct(x.var24h)}</span>`])); return `<div style="--vel:${Math.max(40, l.length * 4.5)}s">${l.map(x => cp(...x)).join('')}${l.map(x => cp(...x, 'cp')).join('')}</div>`; };
  const pintaFaixa = () => { const f = $('#eTk'); if (f) por(f, faixa()); };
  const carregar = async () => { R = await api('/api/eco/resumo'); R.mercado.forEach(q => { ATV[q.k] = q; }); pintaFaixa(); };
  await carregar();
  const giDe = (k) => Math.max(0, GRUPOS_ECO.findIndex(([, l]) => l.some(x => x[0] === k))); const GIC = ['home', 'chart-line-up', 'coins', 'playing-cards', 'shield-check'];
  v.innerHTML = `<div class="faixa" id="eTk" aria-label="Cotações">${faixa()}</div><div class="ecoNav2"><div id="eG">${GRUPOS_ECO.map(([gt], i) => `<button data-g="${i}" class="${giDe(aba) === i ? 'on' : ''}">${gt}</button>`).join('')}</div><nav class="ecoSub" id="eT">${GRUPOS_ECO.map(([, l], i) => l.map(([k, n, f]) => `<button data-a="${k}" data-gi="${i}" class="${k === aba ? 'on' : ''}"${giDe(aba) !== i ? ' hidden' : ''}>${fi(f)}${n}${k === 'dividas' && R.totais.negativados ? `<span class="bdg bad">${R.totais.negativados}</span>` : k === 'pessoas' ? `<span class="bdg">${N(R.totais.jogadores)}</span>` : k === 'protecao' ? '<span class="bdg bad" id="eProtB" style="display:none"></span>' : ''}</button>`).join('')).join('')}</nav></div><div id="eC" style="min-width:0"></div>`;
  $$('#eG button').forEach(b => b.onclick = () => { const gi = b.dataset.g; $$('#eG button').forEach(x => x.classList.toggle('on', x === b)); $$('#eT button').forEach(x => { x.hidden = x.dataset.gi !== gi; }); const alvoB = $(`#eT button[data-gi="${gi}"].on`) || $(`#eT button[data-gi="${gi}"]`); alvoB?.click(); });
  $$('#eT button').forEach(b => b.onclick = async () => { if (PEND.size) { if (await confirma('Salvar as alterações?', `Você tem ${PEND.size} alteração(ões) sem salvar nesta tela.`, { ok: 'Salvar e continuar' })) await salvarPend(); else { PEND.clear(); barraPend(); } } PEND_DEPOIS = null; aba = b.dataset.a; VOLTA.limpar(); { const volta = VOLTA.voltando, y = volta ? ROLAGEM['#economia/' + aba] || 0 : 0; TOPO_ECO = () => window.scrollTo(0, y); } sessionStorage.setItem('ecoAba', aba); history.replaceState(history.state, '', '#economia/' + aba); marcarNav('economia'); $$('#eT button').forEach(x => x.classList.toggle('on', x === b)); await pintar(); });
  $('#eTk', v).onclick = (e) => { const b = e.target.closest('[data-fx]'); if (!b) return; ativoSel = b.dataset.fx; if (aba === 'mercado') mercado(); else ir('mercado'); };
  const C = () => $('#eC');
  const ir = (k) => { location.hash = 'economia/' + k; };
  const ligarPessoas = (raiz) => $$('[data-pid]', raiz).forEach(el => el.onclick = () => ficha(el.dataset.pid));
  const varSerie = (campo, ms) => { const s = R.serie; if (s.length < 2) return null; const alvo = Date.now() - ms; const p0 = s.find(p => p.t >= alvo) || s[0]; const a = p0[campo], b = s.at(-1)[campo]; return a ? (b / a - 1) * 100 : null; };
  const K_ = (t, f, v_, s, sp, cor, extra = '') => `<div class="ecoK"${extra}><div class="t">${t}</div><div class="v num">${v_}</div><div class="s">${s}</div>${sp && sp.length > 2 ? spark(sp, 'currentColor') : ''}</div>`;

  /* ================= VISÃO GERAL ================= */
  const geral = () => semPulo(C(), geral_);
  const geral_ = async () => {
    const t = R.totais, h = R.hoje, inf = R.inflacao;
    const v24 = varSerie('total', 864e5), s24 = R.serie.filter(p => p.t >= Date.now() - 864e5);
    const base = Math.max(1, t.carteiras + t.bancos + t.investido);
    const PARTES = [['Carteiras', t.carteiras, 'var(--g1)'], ['Bancos', t.bancos, 'var(--g3)'], ['Bolsa', t.investido, 'var(--g2)']];
    C().innerHTML = `
    <div class="massa">
      <div>
        <div class="lbl">Dinheiro em circulação</div>
        <div class="big num" id="eBig" title="${N(t.total)}">${abv(t.total)}</div>
        <div class="mut">${v24 == null ? '' : `<b style="color:${corPct(v24)}">${pct(v24)}</b> em 24 horas. `}Hoje entrou <b style="color:var(--ok)">${abv(h.entradas)}</b> e saiu <b style="color:var(--bad)">${abv(h.saidas)}</b>.</div>
        <div class="fatia">
          <div class="ecoBar">${PARTES.map(([, x, c]) => x > 0 ? `<i style="flex:${x / base};background:${c}"></i>` : '').join('')}</div>
          ${PARTES.map(([n, x, c]) => `<div class="lin"><i style="background:${c}"></i>${n}<b class="num">${abv(x)}</b><em class="num">${(x / base * 100).toFixed(x / base < .1 ? 1 : 0).replace('.', ',')}%</em></div>`).join('')}
        </div>
        <div class="row"><button class="btn pri" id="eDar">Dar ou tirar moedas</button><button class="btn" data-ir="astabank">Banco central</button></div>
      </div>
      <div class="box"><div class="hd"><h2>Evolução</h2><div class="grow"></div><div class="seg" id="ePs">${['24h', '7d', '14d'].map(p => `<button data-p="${p}" class="${p === perSerie ? 'on' : ''}">${p.replace('d', ' dias')}</button>`).join('')}</div></div><div id="eSer"></div></div>
    </div>
    <div class="grid c4 mt">
      ${K_('Jogadores', 'users-alt', N(t.jogadores), `${N(h.n)} movimentações hoje`, null)}
      ${K_('Em dívidas', 'credit-card', abv(t.dividas), `${N(t.devedores)} devendo, ${N(t.negativados)} negativado(s)`, R.serie.slice(-96).map(p => p.dividas), null, ' data-ir="dividas" style="cursor:pointer"')}
      ${K_('Inflação no mês', 'flame', `<span style="color:${corPct(inf.mes)}">${pct(inf.mes)}</span>`, `hoje ${pct(inf.dia)}, índice ${inf.indice.toFixed(3).replace('.', ',')}`, inf.hist.slice(-96).map(p => p[1]))}
      <div id="eKcas">${K_('Lucro do cassino', 'playing-cards', '…', 'carregando', null)}</div>
    </div>
    <div class="grid c21 mt">
      <div class="box"><div class="hd"><h2>Entrou e saiu hoje, por hora</h2><div class="grow"></div><div class="ecoLg" style="margin:0"><span><i style="background:var(--ok)"></i>entrou</span><span><i style="background:var(--bad)"></i>saiu</span></div></div><div class="bd" id="eFlx"><div class="empty"><span class="spin"></span></div></div>
        <div class="grid c2" style="margin-top:28px">
          <div class="box"><div class="hd"><h2>Mais ricos</h2><div class="grow"></div><button class="btn sm ghost" data-ir="pessoas">Todos</button></div><div class="list">${R.ricos.slice(0, 8).map((x, i) => `<div class="it click" data-pid="${esc(x.id)}"><span class="num mut" style="width:16px">${i + 1}</span><div class="t"><b>${esc(pesNome(x))}</b></div><b class="num">${abv(x.total)}</b></div>`).join('') || '<div class="empty">Ninguém tem moedas ainda.</div>'}</div></div>
          <div class="box"><div class="hd"><h2>Resultado de hoje</h2><div class="grow"></div><div class="seg" id="eGP"><button data-g="g" class="on">Ganharam</button><button data-g="p">Perderam</button></div></div><div class="list" id="eGPl"><div class="empty"><span class="spin"></span></div></div></div>
        </div>
      </div>
      <div class="box"><div class="hd"><h2>Ao vivo</h2><div class="grow"></div><button class="btn sm ghost" data-ir="movs">Movimentações</button></div><div class="list feed" id="eFeed" style="max-height:760px;overflow:auto">${R.recentes.slice(0, 30).map(m => movLin(m)).join('') || '<div class="empty">Quando alguém ganhar ou gastar moedas, aparece aqui na hora.</div>'}</div></div>
    </div>
    <div class="grid c2 mt">
      <div class="box"><div class="hd"><h2>De onde vem e para onde vai</h2><span class="sub">últimas 24 horas</span></div>${R.porCmd.length ? `<table class="tbl"><thead><tr><th>Origem</th><th class="r">Vezes</th><th class="r">Entrou</th><th class="r">Saiu</th></tr></thead><tbody>${R.porCmd.map(c => `<tr><td>${esc(cmdNome(c.cmd))}</td><td class="r">${N(c.n)}</td><td class="r" style="color:${c.entrou ? 'var(--ok)' : 'var(--tx3)'}">${c.entrou ? abv(c.entrou) : '—'}</td><td class="r" style="color:${c.saiu ? 'var(--bad)' : 'var(--tx3)'}">${c.saiu ? abv(c.saiu) : '—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Sem movimento nas últimas 24 horas.</div>'}</div>
      <div class="box"><div class="hd"><h2>Dar ou tirar moedas</h2></div><div class="bd col">
        <div><label class="lb" for="eQn">Pessoa</label><input class="inp" id="eQn" placeholder="Nome ou número com DDD" ></div>
        <div class="grid c2" style="gap:12px"><div><label class="lb" for="eQv">Valor</label><input class="inp num" id="eQv" placeholder="5k, 2kk, 1b"></div><div><label class="lb" for="eQo">Onde</label><select class="inp" id="eQo">${opOnde()}</select></div></div>
        <div class="row"><button class="btn pri" id="eQd">Dar moedas</button><button class="btn bad" id="eQt">Tirar moedas</button></div>
      </div></div>
    </div>
    <div class="grid c3 mt">
      <div class="box"><div class="hd"><h2>Bolsa: o que mais mexeu</h2><div class="grow"></div><button class="btn sm ghost" data-ir="mercado">Cotações</button></div><div class="list">${[...R.mercado].filter(q => !q.fixo).sort((a, b) => Math.abs(b.var24h) - Math.abs(a.var24h)).slice(0, 7).map(q => `<div class="it click" data-ativo="${q.k}">${seloAt(q.k)}<div class="t"><b>${esc(q.nome)}</b></div><span class="num">${fmtP(q.preco)}</span><b class="num" style="color:${corPct(q.var24h)};width:66px;text-align:right">${pct(q.var24h)}</b></div>`).join('')}</div></div>
      <div class="box"><div class="hd"><h2>Quem tem o dinheiro</h2></div><div class="bd" id="eGini"><div class="empty"><span class="spin"></span></div></div></div>
      <div class="box"><div class="hd"><h2>Faixas de riqueza</h2></div><div class="bd" id="eFx"><div class="empty"><span class="spin"></span></div></div></div>
    </div>
    <div class="grid c21 mt">
      <div class="box"><div class="hd"><h2>Quando a economia mexe</h2><span class="sub">por dia e hora, últimos 7 dias</span></div><div class="bd" id="eCal"><div class="empty"><span class="spin"></span></div></div></div>
      <div class="box"><div class="hd"><h2>Grupos mais movimentados</h2><span class="sub">7 dias</span></div><div class="list" id="eGr"><div class="empty"><span class="spin"></span></div></div></div>
    </div>`;
    const pintarSerie = () => {
      const ms = { '24h': 864e5, '7d': 7 * 864e5, '14d': 14 * 864e5 }[perSerie];
      const s = R.serie.filter(p => p.t >= Date.now() - ms); const box = $('#eSer'); if (!box) return;
      box.innerHTML = `<div class="ecoLg" style="margin-bottom:6px"><span><i style="background:var(--tx)"></i>total</span><span><i style="background:var(--g1)"></i>carteiras</span><span><i style="background:var(--g3)"></i>bancos</span><span><i style="background:var(--g2)"></i>dívidas</span></div><div id="eSerG"></div>`;
      const g = $('#eSerG'); g.innerHTML = grafM([s.map(p => p.total), s.map(p => p.carteiras), s.map(p => p.bancos), s.map(p => p.dividas)], { cores: ['var(--tx)', 'var(--g1)', 'var(--g3)', 'var(--g2)'], W: largura(g), h: 250 });
      dica(g, s.map(p => ({ rotulo: new Date(p.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), valores: [['total', abv(p.total), 'var(--tx)'], ['carteiras', abv(p.carteiras), 'var(--g1)'], ['bancos', abv(p.bancos), 'var(--g3)'], ['dívidas', abv(p.dividas), 'var(--g2)']] })));
    };
    pintarSerie();
    $$('#ePs button').forEach(b => b.onclick = () => { perSerie = b.dataset.p; $$('#ePs button').forEach(x => x.classList.toggle('on', x === b)); pintarSerie(); });
    $$('[data-ir]', C()).forEach(b => b.onclick = () => ir(b.dataset.ir));
    $$('[data-ativo]', C()).forEach(b => b.onclick = () => { ativoSel = b.dataset.ativo; ir('mercado'); });
    $('#eDar').onclick = () => { $('#eQn').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('#eQn').focus(), 400); };
    ligarPessoas(C());
    buscaPessoa($('#eQn'));
    const rapido = async (acao) => {
      const qn = $('#eQn').value.trim(); if (!qn) return toast('Diga o número ou o nome', 'erro');
      const alvo = $('#eQn').dataset.id ? { id: $('#eQn').dataset.id } : R.ricos.find(x => (x.nome || '').toLowerCase() === qn.toLowerCase() || x.id === qn || x.num === qn.replace(/\D/g, ''));
      await faz(() => api('/api/eco/acao', { ...(alvo ? { id: alvo.id } : { numero: qn }), acao, valor: $('#eQv').value, onde: $('#eQo').value }), (r) => `${r.msg} · carteira ${abv(r.carteira)} · banco ${abv(r.banco)}`);
      $('#eQv').value = ''; await carregar(); geral();
    };
    $('#eQd').onclick = () => rapido('dar'); $('#eQt').onclick = () => rapido('tirar');
    let totalVivo = t.total;
    VIVO.eco = (m) => {
      const f = $('#eFeed'); if (!f) return; if ($('.empty', f)) f.innerHTML = ''; f.insertAdjacentHTML('afterbegin', movLin(m, true)); while (f.children.length > 50) f.lastChild.remove(); ligarPessoas(f);
      if (m.campo === 'carteira' || m.campo === 'banco') { totalVivo += m.delta; const b = $('#eBig'); if (b) { b.textContent = abv(totalVivo); b.title = N(totalVivo); } }
    };
    // análises e cassino chegam depois (não travam a tela)
    api('/api/eco/cassino').then(k => { K = k; const el = $('#eKcas'); if (!el) return; const l = k.total.lucro; el.outerHTML = K_('Lucro do cassino', 'playing-cards', `<span style="color:${l > 0 ? 'var(--ok)' : l < 0 ? 'var(--bad)' : ''}">${l >= 0 ? '+' : '−'}${abv(Math.abs(l))}</span>`, `${N(k.total.n)} apostas · jackpot ${abv(k.jackpot)}`, k.dias.map(d => d.lucro), 'var(--g1)', ' data-ircas style="cursor:pointer"'); $('[data-ircas]')?.addEventListener('click', () => ir('cassino')); }).catch(() => { });
    try {
      A = await api('/api/eco/analise'); if (!$('#eFlx')) return;
      const fb = $('#eFlx'); const hAg = new Date().getHours();
      fb.innerHTML = barrasPN(A.fluxo.slice(0, hAg + 1).map(x => [x.ent, x.sai]), { W: largura(fb), h: 190, rot: A.fluxo.slice(0, hAg + 1).map((_, i) => i + 'h') });
      dica(fb, A.fluxo.slice(0, hAg + 1).map((x, i) => ({ rotulo: `${i}h às ${i + 1}h`, valores: [['entrou', '+' + abv(x.ent), 'var(--ok)'], ['saiu', '−' + abv(x.sai), 'var(--bad)']] })));
      const gc = A.gini > .8 ? 'var(--bad)' : A.gini > .55 ? 'var(--warn)' : 'var(--ok)';
      $('#eGini').innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:2px">${gauge(A.gini, gc)}<div class="sm mut" style="margin-top:-6px">índice de desigualdade (0 a 100)</div></div><div class="col mt" style="gap:9px">${[['1% mais ricos têm', A.top1, 'var(--bad)'], ['10% mais ricos têm', A.top10, 'var(--g2)'], ['A metade mais pobre tem', A.metade, 'var(--g1)']].map(([n, p, c]) => `<div><div class="row sm" style="justify-content:space-between"><span>${n}</span><b class="num">${p.toFixed(1).replace('.', ',')}%</b></div><div class="pg" style="margin-top:4px"><i style="width:${p}%;background:${c}"></i></div></div>`).join('')}</div>`;
      const mxF = Math.max(1, ...A.faixas.map(x => x.n));
      $('#eFx').innerHTML = `<div class="col" style="gap:11px">${A.faixas.map(x => `<div><div class="row sm" style="justify-content:space-between"><span>${x.nome}</span><b class="num">${N(x.n)}</b></div><div class="pg" style="margin-top:4px"><i style="width:${x.n / mxF * 100}%;background:var(--ac)"></i></div></div>`).join('')}</div><div class="sm mut mt">patrimônio = carteira + banco + bolsa</div>`;
      const gp = (q) => { const l = q === 'g' ? A.ganhadores : A.perdedores; $('#eGPl').innerHTML = l.map(x => `<div class="it click" data-pid="${esc(x.id)}">${avatar(pesNome(x), null, 30)}<div class="t"><b>${esc(pesNome(x))}</b><span>${N(x.n)} movimentação(ões)</span></div><b class="num" style="color:${x.saldo > 0 ? 'var(--ok)' : 'var(--bad)'}">${x.saldo > 0 ? '+' : '−'}${abv(Math.abs(x.saldo))}</b></div>`).join('') || `<div class="empty">${q === 'g' ? 'Ninguém ganhou' : 'Ninguém perdeu'} nada hoje</div>`; ligarPessoas($('#eGPl')); };
      gp('g'); $$('#eGP button').forEach(b => b.onclick = () => { $$('#eGP button').forEach(x => x.classList.toggle('on', x === b)); gp(b.dataset.g); });
      const mxC = Math.max(1, ...A.calor.flat());
      $('#eCal').innerHTML = `<div class="ecoCalor"><span></span>${Array.from({ length: 24 }, (_, i) => `<span style="text-align:center">${i % 3 === 0 ? i : ''}</span>`).join('')}${A.calor.map((l, d) => `<span style="align-self:center">${DIAS_SEM[d]}</span>${l.map((n, hh) => `<i title="${DIAS_SEM[d]} ${hh}h: ${n} movimentação(ões)" style="${n ? `background:rgba(var(--acRgb),${(.15 + .85 * n / mxC).toFixed(2)})` : ''}"></i>`).join('')}`).join('')}</div><div class="row sm mut mt" style="gap:8px">menos <span style="display:inline-flex;gap:3px">${[.15, .4, .65, 1].map(o => `<i style="width:14px;height:14px;border-radius:4px;display:inline-block;background:rgba(var(--acRgb),${o})"></i>`).join('')}</span> mais</div>`;
      const mxG = Math.max(1, ...A.grupos.map(g => g.volume));
      $('#eGr').innerHTML = A.grupos.map(g => `<div class="it" style="flex-direction:column;align-items:stretch;gap:6px"><div class="row" style="flex-wrap:nowrap;gap:10px">${avatar(g.nome, g.id, 30)}<div class="t"><b>${esc(g.nome)}</b><span>${N(g.pessoas)} pessoa(s) · ${N(g.n)} mov.</span></div><b class="num">${abv(g.volume)}</b></div><div class="pg"><i style="width:${g.volume / mxG * 100}%;background:var(--ac)"></i></div></div>`).join('') || '<div class="empty">Sem movimento em grupos</div>';
    } catch (e) { console.warn(e); }
  };

  /* ================= MOVIMENTAÇÕES ================= */
  const movs = () => semPulo(C(), movs_);
  const movs_ = async () => {
    C().innerHTML = `<div class="grid c4" id="mRes"></div>
    <div class="box mt"><div class="hd" style="gap:10px"><input class="inp" id="mB" placeholder="Buscar nome, número, comando ou grupo" style="max-width:300px;height:38px"><div class="seg" id="mD">${[['1', 'Hoje'], ['3', '3 dias'], ['7', '7 dias'], ['30', '30 dias']].map(([d, n]) => `<button data-d="${d}" class="${d === '1' ? 'on' : ''}">${n}</button>`).join('')}</div><div class="seg" id="mF">${[['tudo', 'Tudo'], ['ent', 'Entradas'], ['sai', 'Saídas'], ['div', 'Dívidas'], ['cas', 'Cassino'], ['dono', 'Feito pelo dono']].map(([k, n]) => `<button data-f="${k}" class="${k === 'tudo' ? 'on' : ''}">${n}</button>`).join('')}</div><div class="grow"></div><button class="btn sm" id="mCsv">${ic('baixar')}Planilha</button></div><div class="list feed" id="mL" style="max-height:78vh;overflow:auto"><div class="empty"><span class="spin"></span></div></div></div>`;
    let dias = '1', filtro = 'tudo', busca = '', itens = [];
    const CAS_CMDS = new Set(Object.keys(CMD_NOME).filter(k => ['Cassino', 'Dobro ou nada', 'Cara ou coroa', 'Dado', 'Roleta', 'Double', 'Crash', 'Plinko', 'Tigrinho', 'Raspadinha', 'Caixa misteriosa', 'Jogo do bicho', 'Corrida', 'Mines', 'Blackjack', 'Loteria', 'Bets (palpite)', 'Bets (resultado)', 'Aposta', 'Caça-níquel'].includes(CMD_NOME[k])));
    const passa = (m) => filtro === 'tudo' || (filtro === 'ent' && m.delta > 0 && m.campo !== 'divida') || (filtro === 'sai' && m.delta < 0 && m.campo !== 'divida') || (filtro === 'div' && m.campo === 'divida') || (filtro === 'cas' && CAS_CMDS.has(m.cmd)) || (filtro === 'dono' && ['painel', 'adicionardinheiro', 'removerdinheiro', 'rpgadd', 'rpgremove', 'perdoardivida'].includes(m.cmd));
    const resumo = (l) => { const e = l.filter(m => m.campo !== 'divida' && m.delta > 0).reduce((a, m) => a + m.delta, 0), s = l.filter(m => m.campo !== 'divida' && m.delta < 0).reduce((a, m) => a - m.delta, 0), pes = new Set(l.map(m => m.id)).size; $('#mRes').innerHTML = K_('Movimentações', 'time-past', N(l.length), dias === '1' ? 'hoje' : `últimos ${dias} dias`) + K_('Entrou', 'chart-line-up', `<span style="color:var(--ok)">+${abv(e)}</span>`, 'ganhos, prêmios, depósitos') + K_('Saiu', 'wallet', `<span style="color:var(--bad)">−${abv(s)}</span>`, 'gastos, apostas, perdas') + K_('Pessoas', 'users-alt', N(pes), `saldo ${e - s >= 0 ? '+' : '−'}${abv(Math.abs(e - s))}`); };
    const desenhar = () => { const l = itens.filter(passa); resumo(l); $('#mL').innerHTML = l.slice(0, 500).map(m => movLin(m)).join('') || '<div class="empty">Nada encontrado</div>'; ligarPessoas($('#mL')); };
    const buscar = async () => { $('#mL').innerHTML = '<div class="empty"><span class="spin"></span></div>'; itens = (await api(`/api/eco/movimentos?dias=${dias}&busca=${encodeURIComponent(busca)}`)).itens; desenhar(); };
    $$('#mD button').forEach(b => b.onclick = () => { dias = b.dataset.d; $$('#mD button').forEach(x => x.classList.toggle('on', x === b)); buscar(); });
    $$('#mF button').forEach(b => b.onclick = () => { filtro = b.dataset.f; $$('#mF button').forEach(x => x.classList.toggle('on', x === b)); desenhar(); });
    let tm; $('#mB').oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { busca = e.target.value.trim(); buscar(); }, 300); };
    $('#mCsv').onclick = () => {
      const l = itens.filter(passa); const linhas = [['data', 'pessoa', 'numero', 'id', 'onde', 'valor', 'saldo', 'comando', 'feito por', 'numero de quem fez', 'grupo']].concat(l.map(m => [new Date(m.t).toLocaleString('pt-BR'), m.nome || '', m.num || '', m.id, m.campo, m.delta, m.saldo, m.cmd, m.porNome || '', m.porNum || '', m.grupoNome || '']));
      const csv = '\ufeff' + linhas.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `movimentacoes-${hojeISO()}.csv`; a.click();
    };
    await buscar();
    VIVO.eco = (m) => { if (dias !== '1' || busca) return; itens.unshift(m); if (!passa(m)) return; const f = $('#mL'); if ($('.empty', f)) f.innerHTML = ''; f.insertAdjacentHTML('afterbegin', movLin(m, true)); resumo(itens.filter(passa)); ligarPessoas(f); };
  };

  /* ================= PESSOAS ================= */
  const pessoas = () => semPulo(C(), pessoas_);
  const pessoas_ = async () => {
    let q = '', ordem = 'total', modo = localStorage.getItem('ecoPesModo2') || 'tab', fil = 'todos', lista = [];
    C().innerHTML = `<div class="box"><div class="hd" style="gap:10px"><input class="inp" id="pB" placeholder="Buscar nome ou número" style="max-width:260px;height:38px"><div class="seg" id="pF">${[['todos', 'Todos'], ['invest', 'Investidores'], ['dev', 'Devendo'], ['neg', 'Negativados']].map(([k, n]) => `<button data-f="${k}" class="${k === fil ? 'on' : ''}">${n}</button>`).join('')}</div><select class="inp" id="pO" style="width:auto;height:38px">${[['total', 'Ordenar: patrimônio'], ['carteira', 'Carteira'], ['banco', 'Banco'], ['investido', 'Investido'], ['divida', 'Dívida'], ['nivel', 'Nível']].map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><div class="grow"></div><span class="sm mut" id="pN"></span><div class="seg" id="pM"><button data-m="cards" class="${modo === 'cards' ? 'on' : ''}">Cartões</button><button data-m="tab" class="${modo === 'tab' ? 'on' : ''}">Tabela</button></div></div><div id="pL"></div></div>`;
    const desenhar = () => {
      const l = lista.filter(x => fil === 'todos' || (fil === 'invest' && x.investido > 0) || (fil === 'dev' && x.divida > 0) || (fil === 'neg' && x.negativado));
      $('#pN').textContent = `${N(l.length)} conta(s)`;
      const mx = Math.max(1, ...l.map(x => Math.max(0, x.total)));
      if (modo === 'cards') $('#pL').innerHTML = `<div class="ecoCards">${l.map((x, i) => { const b = Math.max(1, x.carteira + x.banco + x.investido + x.divida); return `<div class="ecoCard" data-pid="${esc(x.id)}"><div class="row" style="flex-wrap:nowrap;gap:11px">${avatar(pesNome(x), null, 40)}<div style="min-width:0;flex:1"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(pesNome(x))}</b><span class="sm mut">${esc(pesSub(x))}</span></div><span class="tag${i < 3 && ordem === 'total' && fil === 'todos' ? ' ac' : ''}">#${i + 1}</span></div><div><div class="sm mut">Patrimônio</div><b class="num" style="font-size:22px;color:${x.total < 0 ? 'var(--bad)' : ''}">${abv(x.total)}</b></div><div class="ecoBar" style="height:8px"><i style="width:${x.carteira / b * 100}%;background:var(--g3)"></i><i style="width:${x.banco / b * 100}%;background:var(--g1)"></i><i style="width:${x.investido / b * 100}%;background:var(--g5)"></i><i style="width:${x.divida / b * 100}%;background:var(--g2)"></i></div><div class="row sm mut" style="justify-content:space-between">nível ${N(x.nivel)}${x.negativado ? '<span class="tag bad">negativado</span>' : x.divida ? `<span class="tag warn">deve ${abv(x.divida)}</span>` : x.investido ? `<span class="tag ac">bolsa ${abv(x.investido)}</span>` : ''}</div></div>`; }).join('') || '<div class="empty">Ninguém encontrado</div>'}</div>`;
      else $('#pL').innerHTML = `<div class="scroll"><table class="tbl"><thead><tr><th>#</th><th>Pessoa</th><th>Carteira</th><th>Banco</th><th class="hide-m">Investido</th><th>Dívida</th><th>Patrimônio</th><th class="hide-m">Nível</th></tr></thead><tbody>${l.map((x, i) => `<tr data-pid="${esc(x.id)}" style="cursor:pointer"><td class="mut num">${i + 1}</td><td><div class="row" style="flex-wrap:nowrap;gap:10px">${avatar(pesNome(x), null, 30)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px">${esc(pesNome(x))}</b><span class="sm mut">${esc(pesSub(x))}</span></div></div></td><td class="num">${abv(x.carteira)}</td><td class="num">${abv(x.banco)}</td><td class="num hide-m">${x.investido ? abv(x.investido) : '—'}</td><td class="num" style="color:${x.divida ? (x.negativado ? 'var(--bad)' : 'var(--warn)') : ''}">${x.divida ? abv(x.divida) + (x.negativado ? ' 🚫' : '') : '—'}</td><td><div class="col" style="gap:4px"><b class="num" style="color:${x.total < 0 ? 'var(--bad)' : ''}">${abv(x.total)}</b><div class="pg" style="width:90px"><i style="width:${Math.max(0, x.total) / mx * 100}%;background:var(--ac)"></i></div></div></td><td class="num hide-m">${N(x.nivel)}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Ninguém encontrado</td></tr>'}</tbody></table></div>`;
      ligarPessoas($('#pL'));
    };
    const buscar = async () => { const r = await api(`/api/eco/pessoas?q=${encodeURIComponent(q)}&ordem=${ordem}`); lista = r.itens; desenhar(); };
    let tm; $('#pB').oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { q = e.target.value.trim(); buscar(); }, 250); };
    $('#pO').onchange = (e) => { ordem = e.target.value; buscar(); };
    $$('#pF button').forEach(b => b.onclick = () => { fil = b.dataset.f; $$('#pF button').forEach(x => x.classList.toggle('on', x === b)); desenhar(); });
    $$('#pM button').forEach(b => b.onclick = () => { modo = b.dataset.m; localStorage.setItem('ecoPesModo2', modo); $$('#pM button').forEach(x => x.classList.toggle('on', x === b)); desenhar(); });
    await buscar();
  };

  /* ================= BOLSA ================= */
  const mercado = () => semPulo(C(), mercado_);
  const mercado_ = async () => {
    const inf = R.inflacao, EB = R.empresasBolsa || [], EF = R.empresasFora || [];
    if (String(ativoSel).startsWith('emp:') && !EB.some(x => 'emp:' + x.donoId === ativoSel)) ativoSel = R.mercado[0]?.k;
    if (catSel === 'empresas' && EB.length && !String(ativoSel).startsWith('emp:')) ativoSel = 'emp:' + EB[0].donoId;
    const CATS = [['moeda', 'Moedas'], ['cripto', 'Cripto'], ['indice', 'Bolsas do mundo'], ['acao', 'Ações'], ['commodity', 'Commodities'], ['rpg', 'RPG']];
    const mov = R.mercado.filter(q => !q.fixo), media = (l) => l.length ? l.reduce((a, q) => a + q.var24h, 0) / l.length : 0;
    const sobe = mov.filter(q => q.var24h > 0.005).length, cai = mov.filter(q => q.var24h < -0.005).length;
    const MED = [['todos', 'Todos os ativos', media(mov)], ...CATS.map(([k, n]) => [k, n, media(mov.filter(q => q.cat === k))]), ['empresas', `Dos jogadores (${EB.length})`, media(EB)]];
    const codE = (x) => `<span class="cod">${esc(x.ticker || String(x.nome).replace(/[^\p{L}]/gu, '').slice(0, 4).toUpperCase())}</span>`;
    const linhaA = (q) => `<tr data-at="${q.k}" class="${q.k === ativoSel ? 'on' : ''}"><td><div class="row" style="flex-wrap:nowrap">${seloAt(q.k)}<b class="ell">${esc(q.nome)}</b></div></td><td class="r">${fmtP(q.preco)}</td><td class="r" style="color:${corPct(q.var24h)};font-weight:600">${pct(q.var24h)}</td><td class="spk hide-m">${spark((q.hist || []).map(p => p[1]), corPct(q.var24h))}</td></tr>`;
    const linhaE = (x) => { const k = 'emp:' + x.donoId; return `<tr data-at="${esc(k)}" class="${k === ativoSel ? 'on' : ''}"><td><div class="row" style="flex-wrap:nowrap">${codE(x)}<div style="min-width:0"><b class="ell">${esc(x.nome)}</b><div class="sm mut ell">${x.banco ? 'banco' : 'empresa'} de ${esc(x.dono)}</div></div></div></td><td class="r">${fmtP(x.preco)}</td><td class="r" style="color:${corPct(x.var24h)};font-weight:600">${pct(x.var24h)}</td><td class="spk hide-m">${spark((x.hist || []).map(p => p[1]), corPct(x.var24h))}</td></tr>`; };
    // média de todos os ativos nas últimas 24 h (base 0%)
    const indice = (() => { const hs = mov.map(q => (q.hist || [])).filter(h => h.length > 3).slice(0, 40); if (!hs.length) return []; const t0 = Date.now() - 864e5, o = []; for (let i = 0; i <= 48; i++) { const t = t0 + i * 18e5; let so = 0; for (const h of hs) { let v = h[0][1]; for (const p of h) { if (p[0] <= t) v = p[1]; else break; } so += v / h[0][1]; } o.push([t, so / hs.length * 100 - 100]); } const v = o.map(p => p[1]).sort((a, b) => a - b), med = v[Math.floor(v.length / 2)]; return o.filter(p => Math.abs(p[1] - med) < Math.max(30, Math.abs(med) * 3)); })();
    C().innerHTML = `
    <div class="setor" id="mkC" role="group" aria-label="Filtrar por mercado">${MED.map(([k, n, m]) => `<button data-c="${k}" class="${k === catSel ? 'on' : ''}" aria-pressed="${k === catSel}"><span>${n}</span><b class="num" style="color:${corPct(m)}">${pct(m)}</b></button>`).join('')}</div>
    <div class="mesa">
      <div class="box"><div class="hd"><input class="inp" id="mkQ" type="search" placeholder="Procurar ativo" aria-label="Procurar ativo" value="${esc(mkBusca)}" style="flex:1;min-width:130px"><select class="inp" id="mkOrd" aria-label="Ordenar" style="width:auto">${[['padrao', 'Por mercado'], ['alta', 'Maiores altas'], ['queda', 'Maiores quedas'], ['nome', 'Nome']].map(([k, n]) => `<option value="${k}" ${k === mkOrd ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="rol"><table class="tb tbMk"><thead><tr><th>Ativo</th><th class="r">Preço</th><th class="r">24 h</th><th class="hide-m">Tendência</th></tr></thead><tbody id="mkL"></tbody></table></div></div>
      <div class="box ficha"><div class="hd"><span id="mkI" style="display:inline-flex"></span><h2 id="mkT"></h2><span class="sub" id="mkS"></span></div>
        <div class="fPre"><span class="p num" id="mkPr"></span><span class="d num" id="mkVar"></span><div class="grow"></div></div>
        <div class="row" style="justify-content:space-between;margin-bottom:14px"><div class="seg" id="mkP">${[['1h', '1 hora'], ['24h', '24 horas'], ['7d', '7 dias'], ['30d', '30 dias']].map(([p, n]) => `<button data-p="${p}" class="${p === perAtivo ? 'on' : ''}">${n}</button>`).join('')}</div><div class="seg" id="mkV">${[['linha', 'Linha'], ['velas', 'Velas']].map(([k, n]) => `<button data-v="${k}" class="${(localStorage.getItem('astaMkVis') || 'linha') === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
        <div id="mkG" style="min-height:300px"><div class="empty"><span class="spin"></span></div></div>
        <div id="mkAn" class="iaAn"></div>
        <div class="kv" id="mkM" style="margin-top:14px"></div></div>
    </div>
    <div class="box mt" id="mkIa"><div class="hd"><h2>IA da Bolsa</h2></div></div>
    <div class="grid c2 mt">
      <div class="box"><div class="hd"><h2>Ranking de hoje</h2><div class="grow"></div><div class="seg" id="mkRk">${[['a', 'Altas'], ['q', 'Quedas'], ['m', 'Mais mexeram']].map(([k, n]) => `<button data-r="${k}" class="${k === mkRk ? 'on' : ''}">${n}</button>`).join('')}</div></div><div class="list" id="mkRkL"></div></div>
      <div class="box"><div class="hd"><h2>Por mercado</h2></div><div class="list">${CATS.map(([c, n]) => { const l = mov.filter(q => q.cat === c).sort((a, b) => b.var24h - a.var24h); if (!l.length) return ''; const m = media(l); return `<div class="it click" data-mcat="${c}"><div class="t"><b>${n}</b><span>${l.filter(q => q.var24h > .005).length} subindo, ${l.filter(q => q.var24h < -.005).length} caindo, ${esc(l[0].nome)} na frente</span></div><b class="num" style="width:66px;text-align:right;color:${corPct(m)}">${pct(m)}</b></div>`; }).join('')}</div></div>
    </div>
    <div class="grid c3 mt">
      <div class="box"><div class="hd"><h2>Média do mercado em 24 horas</h2></div><p class="mut" style="margin:0 0 10px">${sobe} subindo e ${cai} caindo. ${R.mercado.filter(q => q.fonte === 'real').length} ativos seguem a cotação de verdade.</p><div class="kv" style="margin-bottom:12px">${(() => { const o = [...mov].sort((a, b) => b.var24h - a.var24h), n = [...mov].sort((a, b) => Math.abs(b.var1h || 0) - Math.abs(a.var1h || 0))[0]; return o.length ? [['Maior alta', o[0], o[0].var24h], ['Maior queda', o.at(-1), o.at(-1).var24h], ['Mais negociado na última hora', n, n.var1h]].map(([t, q, x]) => `<span>${t}</span><span style="text-align:right">${esc(q.nome)} <b class="num" style="color:${corPct(x)}">${pct(x)}</b></span>`).join('') : ''; })()}</div><div id="mkIdx"></div></div>
      <div class="box"><div class="hd"><h2>Inflação do bot</h2></div><div class="mini">${[['Hoje', pct(inf.dia)], ['No mês', pct(inf.mes)], ['No ano', pct(inf.ano)]].map(([l, x]) => `<div><div class="l">${l}</div><div class="v">${x}</div></div>`).join('')}</div><div id="ifG" class="mt"></div></div>
      <div class="box"><div class="hd"><h2>Maiores investidores</h2><div class="grow"></div><a class="btn sm ghost" href="#economia/invest">Todos</a></div><div class="list">${R.investidores.slice(0, 8).map((x, i) => `<div class="it click" data-pid="${esc(x.id)}"><span class="num mut" style="width:16px">${i + 1}</span><div class="t"><b>${esc(pesNome(x))}</b></div><b class="num">${abv(x.investido)}</b></div>`).join('') || '<div class="empty">Ninguém investiu ainda. No WhatsApp: .investir dolar 1000</div>'}</div></div>
    </div>
    ${catSel === 'empresas' && EF.length ? `<div class="box mt"><div class="hd"><h2>Ainda fora da bolsa</h2></div><div class="list">${EF.slice(0, 30).map(x => `<div class="it"><div class="t"><b>${esc(x.nome)}</b><span>${esc(x.tipoNome)} de ${esc(x.dono)}, nível ${x.nivel}</span></div><b class="num">${abv(x.lucroHora)} por hora</b></div>`).join('')}</div></div>` : ''}`;
    const lista = () => {
      const passa = (x) => !mkBusca || `${x.nome} ${x.k || ''} ${x.ticker || ''}`.toLowerCase().includes(mkBusca);
      const ord = (l) => mkOrd === 'alta' ? [...l].sort((a, b) => b.var24h - a.var24h) : mkOrd === 'queda' ? [...l].sort((a, b) => a.var24h - b.var24h) : mkOrd === 'nome' ? [...l].sort((a, b) => a.nome.localeCompare(b.nome)) : l;
      const at = catSel === 'empresas' ? [] : ord(R.mercado.filter(q => (catSel === 'todos' || q.cat === catSel) && passa(q))), em = catSel === 'todos' || catSel === 'empresas' ? ord(EB.filter(passa)) : [];
      $('#mkL').innerHTML = (at.map(linhaA).join('') + (em.length && at.length ? '<tr class="sep"><td colspan="4">Empresas e bancos dos jogadores</td></tr>' : '') + em.map(linhaE).join('')) || `<tr class="sep"><td colspan="4">${mkBusca ? 'Nenhum ativo com esse nome.' : `Nenhuma empresa abriu capital. O dono usa .empresa ipo (bancos precisam de ${abv(R.minimoIpoBanco || 1e8)}).`}</td></tr>`;
      $$('#mkL [data-at]').forEach(b => b.onclick = () => { ativoSel = b.dataset.at; $$('#mkL [data-at]').forEach(x => x.classList.toggle('on', x === b)); pintarAt(); if (innerWidth < 1100) $('.ficha').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    };
    const kvs = (l) => l.map(([a, b]) => `<span>${a}</span><span class="num" style="text-align:right">${b}</span>`).join('');
    const topoAt = (p, vs) => { const v = vs.length > 1 ? (vs.at(-1) / vs[0] - 1) * 100 : null; $('#mkPr').textContent = p; $('#mkVar').textContent = v == null ? '' : pct(v); $('#mkVar').style.color = corPct(v); return corPct(v) === 'var(--bad)' ? 'var(--bad)' : 'var(--ok)'; };
    const quandoL = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const iaT = (a) => { const b = $('#mkAn'); if (b) b.innerHTML = a?.risco ? `<b>IA: ${esc(a.titulo.toLowerCase())}, risco ${esc(a.risco)}.</b> ${esc(a.texto)}` : ''; };
    const pintarAt = async () => {
      const emp = String(ativoSel).startsWith('emp:'); let nome, h, vazio;
      if (emp) {
        const x = EB.find(y => 'emp:' + y.donoId === ativoSel); if (!x) return; nome = x.nome;
        const lim = { '1h': 36e5, '24h': 864e5, '7d': 6048e5, '30d': 2592e6 }[perAtivo]; h = (x.hist || []).filter(p => p[0] >= Date.now() - lim); if (h.length < 2) h = (x.hist || []).slice(-30);
        $('#mkI').innerHTML = codE(x); $('#mkT').textContent = x.nome; $('#mkS').textContent = `${x.tipoNome} de ${x.dono}`;
        $('#mkM').innerHTML = kvs([['Cotas com investidores', N(x.noMercado)], ['Cotas à venda', N(x.aVenda)], ['Sócios', N(x.socios)], ['Lucro por hora', abv(x.lucroHora)], ...(x.banco ? [['Depósitos', abv(x.depositos)], ['Juros aos clientes', String(x.juros).replace('.', ',') + '% ao dia']] : [['Nível', N(x.nivel)], ['Funcionários', N(x.funcionarios)]])]);
        iaT(null);        $('#mkM').insertAdjacentHTML('beforeend', '<span></span><span style="text-align:right"><button class="btn sm" id="mkTb">Tirar da bolsa</button></span>'); $('#mkTb').onclick = async () => { const E = await api('/api/eco/empresas'), y = E.empresas.find(z => z.bolsa && (x.ticker ? z.bolsa.ticker === x.ticker : z.nome === x.nome)); if (!y) return toast('Essa empresa já saiu da bolsa'); if (await tirarDaBolsa([{ id: y.id, n: y.n, nome: y.nome, ticker: y.bolsa.ticker }])) { await carregar(); mercado(); } };
        topoAt(fmtP(x.preco), h.map(p => p[1])); vazio = 'O gráfico aparece quando a cota mexer com compras, vendas ou lucro.';
      } else {
        const q = R.mercado.find(m => m.k === ativoSel) || R.mercado[0]; if (!q) return; ativoSel = q.k; nome = q.nome;
        $('#mkI').innerHTML = seloAt(q.k); $('#mkT').textContent = q.nome; $('#mkS').textContent = q.fixo ? 'preço fixo' : q.fonte === 'real' ? 'segue a cotação real' : 'simulado'; $('#mkPr').textContent = fmtP(q.preco);
        const pedido = ativoSel + perAtivo; const r = await api(`/api/eco/mercado?k=${ativoSel}&periodo=${perAtivo}`); if (!$('#mkG') || pedido !== ativoSel + perAtivo) return; h = r.hist; const vs = h.map(p => p[1]); iaT(r.ia);
        // o preço da tela acompanha o do gráfico (a inflação pode ter mudado desde que a página abriu)
        const novo = Object.fromEntries((r.cotacoes || []).map(x => [x.k, x])); let mudou = false; for (const x of R.mercado) { const y = novo[x.k]; if (!y) continue; if (x.preco !== y.preco) mudou = true; for (const c of ['preco', 'var1h', 'var24h', 'var7d', 'oficial', 'brl']) x[c] = y[c]; } if (mudou) { const rl = $('.mesa .rol'), y = rl?.scrollTop || 0; lista(); rank(); if (rl) rl.scrollTop = y; } $('#mkPr').textContent = fmtP(q.preco);
        $('#mkM').innerHTML = kvs([['Máxima do período', vs.length ? fmtP(Math.max(...vs)) : '—'], ['Mínima do período', vs.length ? fmtP(Math.min(...vs)) : '—'], ['1 hora', `<span style="color:${corPct(q.var1h)}">${pct(q.var1h)}</span>`], ['24 horas', `<span style="color:${corPct(q.var24h)}">${pct(q.var24h)}</span>`], ['7 dias', `<span style="color:${corPct(q.var7d)}">${pct(q.var7d)}</span>`], ['Raridade', q.fixo ? 'fixo' : RAR[rarM(q)]], ...(q.brl ? [['Em reais', `R$ ${Number(q.brl).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`]] : []), ...(q.oficial && q.oficial.cod !== 'BOT' && !q.fixo ? [['Fora do bot', `${esc(q.oficial.sim)} ${Number(q.oficial.valor).toLocaleString('pt-BR', { maximumFractionDigits: q.oficial.valor < 1 ? 4 : 2, minimumFractionDigits: 2 })}`]] : [])]);
        vazio = 'O gráfico aparece depois das primeiras cotações.';
      }
      // pontos espalhados por igual no tempo (o bot pode ter ficado desligado e as empresas guardam pontos de hora em hora)
      if (h.length > 3) { const o = [], n = Math.min(240, Math.max(60, h.length)), a = h[0][0], z = h.at(-1)[0]; let j = 0; for (let i = 0; i < n; i++) { const t = a + (z - a) * i / (n - 1); while (j < h.length - 2 && h[j + 1][0] < t) j++; const [t0, v0] = h[j], [t1, v1] = h[j + 1]; o.push([t, t1 > t0 ? v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : v1]); } h = o; }
      const g = $('#mkG'), vs = h.map(p => p[1]); topoAt($('#mkPr').textContent, vs); const fon = emp ? EB.find(y => 'emp:' + y.donoId === ativoSel) : R.mercado.find(m => m.k === ativoSel), vC = { '1h': fon?.var1h, '24h': fon?.var24h, '7d': fon?.var7d }[perAtivo]; // mesma variação da lista
      if (Number.isFinite(vC)) { $('#mkVar').textContent = pct(vC); $('#mkVar').style.color = corPct(vC); } const cor = corPct(Number.isFinite(vC) ? vC : (vs.at(-1) / vs[0] - 1) * 100) === 'var(--bad)' ? 'var(--bad)' : 'var(--g1)';
      if (vs.length < 2) { g.innerHTML = `<div class="empty">${vazio}</div>`; return; }
      if ((localStorage.getItem('astaMkVis') || 'linha') === 'velas') { g.innerHTML = ''; velas(g, { pts: h, fmt: fmtP, h: 300, periodo: perAtivo }); return; }
      g.className = ''; g.innerHTML = grafM([vs], { h: 300, min0: false, fmt: fmtP, cores: [cor] });
      dica(g, h.map(p => ({ rotulo: quandoL(p[0]), valores: [[nome, fmtP(p[1]), cor]] })));
    };
    const RAR = ['Comum', 'Raro', 'Épico', 'Lendário'], rarM = (q) => { const r = Math.max(Math.abs(q.var24h || 0) * 1.3, Math.abs(q.var7d || 0) / 2.5); return r < 1.5 ? 0 : r < 3 ? 1 : r < 6 ? 2 : 3; };
    const abre = (k) => { ativoSel = k; $$('#mkL [data-at]').forEach(x => x.classList.toggle('on', x.dataset.at === k)); pintarAt(); $('.ficha').scrollIntoView({ behavior: 'smooth', block: innerWidth < 1100 ? 'start' : 'nearest' }); };
    const rank = () => { const o = [...mov].sort((a, b) => mkRk === 'a' ? b.var24h - a.var24h : mkRk === 'q' ? a.var24h - b.var24h : Math.abs(b.var24h) - Math.abs(a.var24h)).filter(q => mkRk === 'a' ? q.var24h > .005 : mkRk === 'q' ? q.var24h < -.005 : Math.abs(q.var24h) > .005).slice(0, 8);
      $('#mkRkL').innerHTML = o.map((q, i) => { const r = rarM(q); return `<div class="it click" data-rk="${q.k}"><span class="num mut" style="width:16px">${i + 1}</span>${seloAt(q.k)}<div class="t"><b>${esc(q.nome)}</b><span class="rar r${r}">${RAR[r]}</span></div><span class="spk hide-m" style="width:92px">${spark((q.hist || []).map(p => p[1]), corPct(q.var24h))}</span><span class="num" style="text-align:right">${fmtP(q.preco)}</span><b class="num" style="color:${corPct(q.var24h)};width:66px;text-align:right">${pct(q.var24h)}</b></div>`; }).join('') || '<div class="empty">Nada por aqui agora.</div>'; $$('[data-rk]').forEach(b => b.onclick = () => abre(b.dataset.rk)); };
    lista(); rank();
    const iaP = (D) => { const b = $('#mkIa'); if (!b) return; const L = D.leitura;
      b.innerHTML = `<div class="hd"><h2>IA da Bolsa</h2><span class="sub">${D.cfg.ligado ? 'cuidando do mercado agora' : 'desligada'}</span><div class="grow"></div><button class="btn sm" id="iaCf">Conferir os gráficos</button></div><div class="grid c3"><div><b>${esc(L.titulo)}</b>${L.linhas.map(x => `<p class="mut" style="margin:6px 0 0">${esc(x)}</p>`).join('')}</div><div class="list">${Object.entries(D.campos).map(([k, [t, n, d]]) => `<div class="it"><div class="t"><b style="white-space:normal">${esc(n)}</b><span style="white-space:normal">${esc(d)}</span></div>${t === 'bool' ? sw(`data-ia="${k}" aria-label="${esc(n)}"`, D.cfg[k]) : `<input class="inp" data-ia="${k}" value="${String(D.cfg[k]).replace('.', ',')}" inputmode="decimal" aria-label="${esc(n)}" style="width:76px;text-align:right">`}</div>`).join('')}</div><div><b>O que ela fez</b><div class="list" style="max-height:210px;overflow:auto">${D.log.length ? D.log.map(([t, x]) => `<div class="it"><div class="t"><span>${quandoL(t)}</span>${esc(x)}</div></div>`).join('') : '<p class="mut" style="margin:6px 0 0">Nada ainda. Ela age quando a bolsa se desequilibra ou um gráfico dá problema.</p>'}</div></div></div>`;
      const manda = async (x) => { try { const r = await api('/api/eco/iabolsa', x); toast(r.msg || 'Salvo'); iaP(r); } catch (e) { toast(e.message, 'erro'); iaP(D); } };
      $('#iaCf').onclick = () => manda({ acao: 'conferir' }); $$('#mkIa [data-ia]').forEach(i => i.onchange = () => manda({ k: i.dataset.ia, v: i.type === 'checkbox' ? i.checked : i.value })); };
    api('/api/eco/iabolsa').then(iaP).catch(() => { });
    $$('#mkRk button').forEach(b => b.onclick = () => { mkRk = b.dataset.r; $$('#mkRk button').forEach(x => x.classList.toggle('on', x === b)); rank(); });
    $$('[data-mcat]').forEach(b => b.onclick = () => { catSel = b.dataset.mcat; mercado(); });
    const ih = inf.hist || []; $('#ifG').innerHTML = grafM([ih.map(p => p[1])], { h: 130, min0: false, fmt: (x) => x.toFixed(3).replace('.', ','), cores: ['var(--g2)'] }); if (ih.length > 1) dica($('#ifG'), ih.map(p => ({ rotulo: quandoL(p[0]), valores: [['Índice', p[1].toFixed(3).replace('.', ','), 'var(--g2)']] })));
    GF.linha($('#mkIdx'), { series: [{ nome: 'Média', pts: indice, cor: 'var(--g1)' }], h: 190, fmt: (v) => pct(v) });
    $('#mkQ').oninput = (e) => { mkBusca = e.target.value.toLowerCase().trim(); e.target.defaultValue = e.target.value; lista(); };
    $('#mkOrd').onchange = (e) => { mkOrd = e.target.value; lista(); };
    $$('#mkC button').forEach(b => b.onclick = () => { catSel = catSel === b.dataset.c ? 'todos' : b.dataset.c; mercado(); });
    $$('#mkV button').forEach(b => b.onclick = () => { localStorage.setItem('astaMkVis', b.dataset.v); $$('#mkV button').forEach(x => x.classList.toggle('on', x === b)); pintarAt(); });
    $$('#mkP button').forEach(b => b.onclick = () => { perAtivo = b.dataset.p; $$('#mkP button').forEach(x => x.classList.toggle('on', x === b)); pintarAt(); });
    ligarPessoas(C());
    await pintarAt();
  };

  /* ================= CASSINO ================= */
  const cassino = () => semPulo(C(), cassino_);
  const cassino_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    K = await api('/api/eco/cassino');
    const k = K, c = k.cfg, l = k.total.lucro;
    const rtpTeo = 100 - c.vantagemCasa;
    const corRtp = (r) => r == null ? 'var(--tx3)' : r > 105 ? 'var(--bad)' : r > rtpTeo + 3 ? 'var(--warn)' : 'var(--ok)';
    const nomeP = ['casa', 'empate', 'fora'];
    C().innerHTML = `
    <div class="grid c21" style="align-items:stretch">
      <div class="box ecoHero" style="grid-template-columns:1fr"><div class="esq" style="border-right:0">
        <div class="row" style="justify-content:space-between"><div class="lbl">Lucro da casa (desde sempre)</div><span class="tag ${c.ligado ? 'ok' : 'bad'}">${c.ligado ? 'cassino aberto' : 'cassino fechado'}</span></div>
        <div class="big num" style="color:${l > 0 ? 'var(--ok)' : l < 0 ? 'var(--bad)' : ''}">${l >= 0 ? '+' : '−'}${abv(Math.abs(l))}</div>
        <div class="mini">${[['Apostado', abv(k.total.apostado)], ['Pago aos jogadores', abv(k.total.pago)], ['Retorno real', k.total.rtp == null ? '—' : `<span style="color:${corRtp(k.total.rtp)}">${k.total.rtp.toFixed(1).replace('.', ',')}%</span>`], ['Apostas', N(k.total.n)], ['Jogadores', N(k.nJogadores)], ['Vantagem da casa', `${String(c.vantagemCasa).replace('.', ',')}%`]].map(([a, b]) => `<div><div class="l">${a}</div><div class="v num">${b}</div></div>`).join('')}</div>
        <div class="row" style="gap:8px"><button class="btn sm ${c.ligado ? 'bad' : 'pri'}" id="cLig">${c.ligado ? 'Fechar cassino' : 'Abrir cassino'}</button><button class="btn sm ghost" id="cCfgIr">Ajustes</button></div>
      </div></div>
      <div class="box ecoJack"><div class="bd col" style="gap:10px;height:100%"><div class="lbl" style="font-size:13px;color:var(--tx3);font-weight:600">Jackpot do tigrinho</div><div class="big num">${N(Math.floor(k.jackpot))}</div><div class="sm mut">${String(c.jackpotPct).replace('.', ',')}% de cada aposta vai pro pote · sai com 777 na linha do meio</div><div class="row" style="gap:6px;margin-top:auto"><input class="inp num" id="cJv" placeholder="novo valor" style="height:36px;max-width:160px"><button class="btn sm" id="cJok">Definir</button></div></div></div>
    </div>
    <div class="box mt"><div class="hd"><h2>Lucro da casa por dia</h2><span class="sub">verde = a casa ganhou · vermelho = os jogadores ganharam</span></div><div class="bd" id="cDias"></div></div>
    <div class="box mt"><div class="hd"><h2>Jogos</h2><span class="sub">o retorno real tende a ${rtpTeo}% com o tempo (a linha marca esse ponto)</span></div><div class="scroll"><table class="tbl ecoTbJ"><thead><tr><th>Jogo</th><th>Rodadas</th><th class="hide-m">Apostado</th><th class="hide-m hide-l">Pago</th><th>Lucro da casa</th><th>Retorno real</th><th class="hide-m hide-l">Maior prêmio</th><th>Ligado</th></tr></thead><tbody>${k.jogos.map(j => `<tr><td><b>${j.emoji} ${esc(j.nome)}</b></td><td class="num">${N(j.n)}</td><td class="num hide-m">${abv(j.apostado)}</td><td class="num hide-m hide-l">${abv(j.pago)}</td><td class="num" style="color:${j.lucro > 0 ? 'var(--ok)' : j.lucro < 0 ? 'var(--bad)' : ''}">${j.n ? (j.lucro >= 0 ? '+' : '−') + abv(Math.abs(j.lucro)) : '—'}</td><td><div class="row" style="flex-wrap:nowrap;gap:8px"><div class="ecoRtp" style="flex:1"><i style="width:${Math.min(100, (j.rtp || 0) / 1.5)}%;background:${corRtp(j.rtp)}"></i><em style="left:${rtpTeo / 1.5}%"></em></div><b class="num sm" style="color:${corRtp(j.rtp)};min-width:52px;text-align:right">${j.rtp == null ? '—' : j.rtp.toFixed(1).replace('.', ',') + '%'}</b></div></td><td class="num hide-m hide-l">${j.maior ? abv(j.maior) : '—'}</td><td>${sw(`data-jg="${j.k}"`, j.ligado)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Liga ASTA — rodada ${k.bets.rodada}</h2><span class="sub">${N(k.bets.apostas)} aposta(s) · ${abv(k.bets.volume)}</span><div class="grow"></div><button class="btn sm" id="cBets">Encerrar rodada agora</button></div><div class="list">${k.bets.jogos.filter(j => !j.fim).map(j => { const pj = k.bets.porJogo.find(x => x.id === j.id) || { n: 0, v: [0, 0, 0] }; return `<div class="it" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b><span class="tag">${esc(j.id)}</span> ${esc(j.casa)} <span class="mut">x</span> ${esc(j.fora)}</b><span class="sm mut">${pj.n} aposta(s) · resultado em ${(() => { const m = Math.max(0, Math.round((j.inicio - Date.now()) / 6e4)); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m} min`; })()}</span></div><div class="ecoOdd">${[0, 1, 2].map(i => `<div><div class="n">${nomeP[i]}</div><div class="o num">${String(j.odds[i]).replace('.', ',')}</div><div class="n num">${pj.v[i] ? abv(pj.v[i]) : '—'}</div></div>`).join('')}</div></div>`; }).join('') || '<div class="empty">Sem jogos abertos</div>'}</div>
        ${k.bets.resultados.length ? `<div class="hd" style="border-top:1px solid var(--bd)"><h2>Últimos resultados</h2></div><div class="list">${k.bets.resultados.slice(0, 8).map(r => `<div class="it"><div class="t"><b>${esc(r.casa)} <span class="num" style="color:var(--acT)">${r.gc} x ${r.gf}</span> ${esc(r.fora)}</b><span>${r.apostas} aposta(s) · ${quando(r.t)}</span></div></div>`).join('')}</div>` : ''}</div>
      <div class="col">
        <div class="box"><div class="hd"><h2>Loteria</h2><span class="sub">sorteio às ${c.loteriaHora}h</span><div class="grow"></div><button class="btn sm" id="cSort">Sortear agora</button></div><div class="bd"><div class="mini" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><div class="l">Prêmio de hoje</div><div class="v num" style="color:var(--g2)">${N(k.loteria.pote)}</div></div><div><div class="l">Bilhetes</div><div class="v num">${N(k.loteria.bilhetes)}</div></div><div><div class="l">Preço</div><div class="v num">${N(c.loteriaPreco)}</div></div></div></div>
          <div class="list">${k.loteria.compradores.map(x => `<div class="it click" data-pid="${esc(x.id)}">${avatar(pesNome(x), null, 28)}<div class="t"><b>${esc(pesNome(x))}</b><span>${x.n} bilhete(s) · ${(x.n / Math.max(1, k.loteria.bilhetes) * 100).toFixed(1).replace('.', ',')}% de chance</span></div></div>`).join('')}${k.loteria.historico.slice(0, 5).map(h => `<div class="it"><span class="nic ok">🏆</span><div class="t"><b>${esc(h.nome || 'Ganhador')} levou ${abv(h.pote)}</b><span>bilhete #${h.bilhete} de ${N(h.bilhetes)} · ${quando(h.t)}</span></div></div>`).join('') || (k.loteria.compradores.length ? '' : '<div class="empty">Ninguém comprou bilhete hoje</div>')}</div></div>
        <div class="box"><div class="hd"><h2>Grandes vitórias</h2></div><div class="list">${k.grandes.slice(0, 10).map(g => `<div class="it click" ${g.id ? `data-pid="${esc(g.id)}"` : ''}><span class="nic ok">${(k.jogos.find(j => j.k === g.jogo) || {}).emoji || '🎰'}</span><div class="t"><b>${esc(g.nome || 'Alguém')} · ${esc((k.jogos.find(j => j.k === g.jogo) || {}).nome || g.jogo)}</b><span>apostou ${abv(g.aposta)} · ${quando(g.t)}</span></div><div style="text-align:right"><b class="num" style="color:var(--ok)">+${abv(g.pago - g.aposta)}</b><div class="sm mut num">${Number(g.mult).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}x</div></div></div>`).join('') || '<div class="empty">Nenhum prêmio grande ainda</div>'}</div></div>
      </div>
    </div>
    <div class="box mt"><div class="hd"><h2>Jogadores</h2><span class="sub">${N(k.nJogadores)} no total</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Pessoa</th><th>Jogadas</th><th>Apostou</th><th>Resultado</th><th class="hide-m">Maior ganho</th><th class="hide-m">Agora</th></tr></thead><tbody>${k.jogadores.map(x => `<tr data-pid="${esc(x.id)}" style="cursor:pointer"><td><div class="row" style="flex-wrap:nowrap;gap:10px">${avatar(pesNome(x), null, 30)}<div><b>${esc(pesNome(x))}</b><div class="sm mut">${esc(pesSub(x))}</div></div></div></td><td class="num">${N(x.n)}</td><td class="num">${abv(x.apostado)}</td><td class="num" style="color:${x.lucro > 0 ? 'var(--ok)' : x.lucro < 0 ? 'var(--bad)' : ''}"><b>${x.lucro >= 0 ? '+' : '−'}${abv(Math.abs(x.lucro))}</b></td><td class="num hide-m">${x.maior ? abv(x.maior) : '—'}</td><td class="hide-m">${x.aberto ? `<span class="tag ac">jogando ${x.aberto}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Ninguém jogou ainda. No WhatsApp: .cassino</td></tr>'}</tbody></table></div></div>
    <div class="box mt" id="cCfg"><div class="hd"><h2>Ajustes do cassino</h2><span class="sub">valem na hora</span></div><div class="grid c2" style="gap:0">${[
      ['vantagemCasa', 'Vantagem da casa (%)', 'quanto o cassino fica, em média, de cada aposta'], ['minAposta', 'Aposta mínima', ''], ['maxAposta', 'Aposta máxima', 'aceita 5k, 2kk, 1b, 1tri'], ['perdaMaxDia', 'Limite de perda por dia por pessoa', '0 = sem limite'], ['intervaloSeg', 'Intervalo entre apostas (segundos)', 'contra flood'], ['jackpotPct', '% de cada aposta que vai pro jackpot', ''], ['jackpotInicial', 'Jackpot volta para', 'depois que alguém ganha'], ['loteriaPreco', 'Preço do bilhete da loteria', ''], ['loteriaHora', 'Hora do sorteio (0–23)', ''], ['loteriaCasaPct', '% da loteria que fica com a casa', ''], ['betsIntervaloHoras', 'Rodada da Liga ASTA a cada (horas)', ''], ['betsMargem', 'Margem nas odds das bets (%)', '']
    ].map(([kk, n, d]) => `<div class="op" style="cursor:default;flex-wrap:wrap;border-bottom:1px solid var(--bd)"><div class="t"><b>${n}</b><span>${d ? d + ' · ' : ''}padrão ${esc(String(k.padrao[kk]).replace('.', ','))}</span></div><div class="row" style="flex-wrap:nowrap"><input class="inp num" data-kv="${kk}" value="${esc(String(c[kk]).replace('.', ','))}" style="width:120px;height:36px"><button class="btn sm" data-ks="${kk}">Salvar</button></div></div>`).join('')}
      <label class="op"><div class="t"><b>Anunciar resultados nos grupos RPG</b><span>loteria e Liga ASTA · das 8h às 23h · grupos podem desligar com .avisosmercado off</span></div>${sw('data-kb="avisos"', c.avisos)}</label></div>
      <div class="bd row" style="gap:8px;border-top:1px solid var(--bd)"><button class="btn sm bad" id="cZer">Zerar estatísticas</button><span class="sm mut">não mexe no dinheiro de ninguém</span></div></div>`;
    const cd = $('#cDias'); const dl = k.dias.slice(-30);
    cd.innerHTML = dl.length ? barrasPN(dl.map(d => d.lucro), { W: largura(cd), h: 200, rot: dl.map(d => d.d.slice(8) + '/' + d.d.slice(5, 7)) }) : '<div class="empty">Ainda ninguém jogou</div>';
    if (dl.length) dica(cd, dl.map(d => ({ rotulo: d.d.split('-').reverse().join('/'), valores: [['lucro da casa', (d.lucro >= 0 ? '+' : '−') + abv(Math.abs(d.lucro)), d.lucro >= 0 ? 'var(--ok)' : 'var(--bad)'], ['apostado', abv(d.apostado), 'var(--tx2)'], ['apostas', N(d.n), 'var(--tx3)']] })));
    const salvarC = (chave, valor, extra = {}) => faz(() => api('/api/eco/cassino/config', { chave, valor, ...extra }), 'Salvo');
    $('#cLig').onclick = async () => { await salvarC('ligado', !c.ligado); cassino(); };
    $('#cCfgIr').onclick = () => $('#cCfg').scrollIntoView({ behavior: 'smooth' });
    $$('[data-jg]').forEach(i => i.onchange = () => salvarC('jogo', i.checked, { jogo: i.dataset.jg }).catch(() => { i.checked = !i.checked; }));
    $$('[data-ks]').forEach(b => b.onclick = () => salvarC(b.dataset.ks, $(`[data-kv="${b.dataset.ks}"]`).value));
    $$('[data-kb]').forEach(i => i.onchange = () => salvarC(i.dataset.kb, i.checked));
    const acao = async (a, txt, extra = {}) => { await faz(() => api('/api/eco/cassino/acao', { acao: a, ...extra }), r => r.msg); cassino(); };
    $('#cJok').onclick = () => acao('jackpot', '', { valor: $('#cJv').value });
    $('#cSort').onclick = async () => { if (await confirma('Sortear a loteria agora?', 'O prêmio vai para um bilhete sorteado e a loteria de hoje recomeça.', { ok: 'Sortear' })) acao('sortear'); };
    $('#cBets').onclick = async () => { if (await confirma('Encerrar a rodada agora?', 'Os resultados saem na hora, quem acertou recebe e uma rodada nova abre.', { ok: 'Encerrar' })) acao('encerrarBets'); };
    $('#cZer').onclick = async () => { if (await confirma('Zerar estatísticas do cassino?', 'Some o histórico de lucro, os jogos e as grandes vitórias. O dinheiro das pessoas não muda.', { ok: 'Zerar', perigo: true })) acao('zerarStats'); };
    ligarPessoas(C());
  };

  /* ================= DÍVIDAS ================= */
  const dividas = () => semPulo(C(), dividas_);
  const dividas_ = () => {
    const t = R.totais;
    C().innerHTML = `<div class="grid c4">${K_('Total em dívidas', 'credit-card', abv(t.dividas), 'somando os juros', R.serie.slice(-96).map(p => p.dividas), 'var(--g2)')}${K_('Pessoas devendo', 'users-alt', N(t.devedores), 'com empréstimo aberto')}${K_('Negativados', 'ban', `<span style="color:${t.negativados ? 'var(--bad)' : ''}">${N(t.negativados)}</span>`, 'nome sujo · comandos bloqueados')}${K_('Juros ao dia', 'percentage', String(R.cfg.jurosDia).replace('.', ',') + '%', `prazo ${R.cfg.prazoDias} dias · multa ${R.cfg.multaAtrasoPct}%`)}</div>
    <div class="box mt" id="dvCol"><div class="hd"><h2>Coletar as dívidas</h2></div></div>
    <div class="box mt"><div class="hd"><h2>Quem está devendo</h2><span class="sub">o juro entra sozinho a cada 30 minutos</span>${R.devedores.length ? '<div class="grow"></div><button class="btn sm" id="dvCobT">Cobrar todos no privado</button><button class="btn sm" id="dvCobG">Cobrar nos grupos</button><button class="btn sm" id="dvTodos">Perdoar todas</button>' : ''}</div><div class="scroll"><table class="tbl"><thead><tr><th>Pessoa</th><th>Deve</th><th>Situação</th><th class="hide-m">Vence</th><th class="hide-m">Cobranças</th><th></th></tr></thead><tbody>${R.devedores.map(x => { const falta = x.vence ? x.vence - Date.now() : null; return `<tr><td><div class="row" style="flex-wrap:nowrap;gap:10px;cursor:pointer" data-pid="${esc(x.id)}">${avatar(pesNome(x), null, 30)}<div><b>${esc(pesNome(x))}</b><div class="sm mut">${esc(pesSub(x))}</div></div></div></td><td class="num"><b>${abv(x.divida)}</b></td><td>${x.negativado ? '<span class="tag bad">negativado</span>' : falta != null && falta < 864e5 ? '<span class="tag warn">vence logo</span>' : '<span class="tag ok">em dia</span>'}</td><td class="hide-m sm">${x.vence ? dataBR(x.vence) : '—'}</td><td class="hide-m sm">${x.cobrancas ? `${x.cobrancas}× · ${quando(x.ultimaCobranca)}` : '—'}</td><td><div class="row" style="flex-wrap:nowrap;justify-content:flex-end"><button class="btn sm pri" data-col="${esc(x.id)}" data-nm="${esc(pesNome(x))}">Coletar</button><button class="btn sm" data-dv="cobrar" data-id="${esc(x.id)}">Cobrar</button><button class="btn sm" data-dv="cobrarGrupos" data-id="${esc(x.id)}" title="Cobrar em todos os grupos em que a pessoa está">Nos grupos</button><button class="btn sm" data-dv="perdoar" data-id="${esc(x.id)}">Perdoar</button>${x.negativado ? '' : `<button class="btn sm bad" data-dv="negativar" data-id="${esc(x.id)}">Negativar</button>`}</div></td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">Ninguém devendo. 🎉</td></tr>'}</tbody></table></div></div>`;
    ligarPessoas(C());
    /* coletar: tira direto do dinheiro da pessoa, sem ela confirmar */
    const janela = (D, id, nome) => {
      const o = dlg(id ? `Coletar a dívida de ${esc(nome)}` : 'Coletar as dívidas', `<div class="col" style="gap:14px"><p class="mut" style="margin:0">O valor sai na hora, sem a pessoa confirmar. ${D.cfg.avisar ? 'Ela recebe um aviso no privado com o que saiu e de onde.' : 'Os avisos no privado estão desligados.'}</p>${id ? '' : '<div class="seg" id="clQ" style="display:flex"><button data-q="vencidas" class="on" style="flex:1">Só vencidas</button><button data-q="todas" style="flex:1">Todas</button></div>'}<div class="list">${Object.entries(D.nomes).map(([k, n]) => `<label class="op"><div class="t"><b>${n.charAt(0).toUpperCase() + n.slice(1)}</b></div>${sw(`data-fo="${k}"`, D.cfg[k])}</label>`).join('')}</div><div id="clP" class="iaAn" style="margin:0">Calculando…</div></div>`, { tam: 'sm', pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="clOk" disabled>Coletar</button>' });
      let quem = id ? 'todas' : 'vencidas', vez = 0; const fontes = () => $$('[data-fo]', o).filter(i => i.checked).map(i => i.dataset.fo);
      const ver = async () => { const n = ++vez, b = $('#clOk', o); b.disabled = true; try { const p = await api('/api/eco/coleta', { acao: 'previa', quem, id, fontes: fontes() }); if (n !== vez) return; $('#clP', o).innerHTML = p.total > 0 ? `Dá para coletar <b>${abv(p.total)}</b>${id ? ` dos ${abv(p.deve)} que a pessoa deve` : ` de ${p.n} ${p.n === 1 ? 'pessoa' : 'pessoas'}. O total devido é ${abv(p.deve)}`}.${Object.entries(p.de).map(([k, v]) => `<br>${D.nomes[k].charAt(0).toUpperCase() + D.nomes[k].slice(1)}: ${abv(v)}`).join('')}` : p.devedores ? 'Quem deve não tem dinheiro nesses lugares agora.' : 'Ninguém está com a dívida vencida.'; b.textContent = p.total > 0 ? `Coletar ${abv(p.total)}` : 'Coletar'; b.disabled = !(p.total > 0); } catch (e) { if (n === vez) $('#clP', o).textContent = e.message; } };
      $$('#clQ button', o).forEach(b => b.onclick = () => { quem = b.dataset.q; $$('#clQ button', o).forEach(x => x.classList.toggle('on', x === b)); ver(); }); $$('[data-fo]', o).forEach(i => i.onchange = ver); ver();
      $('#clOk', o).onclick = async () => { $('#clOk', o).disabled = true; const f = fontes(); await faz(() => api('/api/eco/coleta', { acao: 'coletar', quem, id, fontes: f }), r => r.msg); o.fechar(); await carregar(); dividas(); };
    };
    api('/api/eco/coleta').then(D => {
      const b = $('#dvCol'); if (!b) return; const c = D.cfg, v = D.vencidas, h = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const campo = ([k, [t, n, d2, ops]]) => `<${t === 'bool' ? 'label' : 'div'} class="op"><div class="t"><b>${n}</b>${d2 ? `<span>${d2}</span>` : ''}</div>${t === 'bool' ? sw(`data-cl="${k}"`, c[k]) : t === 'sel' ? `<select class="inp" data-cl="${k}" aria-label="${n}" style="width:auto;height:36px">${ops.map(([x, y]) => `<option value="${x}" ${c[k] === x ? 'selected' : ''}>${y}</option>`).join('')}</select>` : `<input class="inp num" data-cl="${k}" value="${k === 'reserva' ? N(c[k]) : c[k]}" aria-label="${n}" style="width:110px;height:36px">`}</${t === 'bool' ? 'label' : 'div'}>`, F = Object.entries(D.campos), lug = ['carteira', 'banco', 'poupanca', 'empresa', 'investimentos'];
      b.innerHTML = `<div class="hd"><h2>Coletar as dívidas</h2><span class="sub">tira direto do dinheiro de quem deve, sem confirmação</span><div class="grow"></div><button class="btn pri" id="clAb"${D.todas.devedores ? '' : ' disabled'}>Coletar agora</button></div>
        <div class="grid c3" style="align-items:start"><div><p style="margin:0">${v.devedores ? `<b>${v.devedores} ${v.devedores === 1 ? 'pessoa está' : 'pessoas estão'} com a dívida vencida.</b> Dá para coletar ${abv(v.total)} agora.` : '<b>Ninguém está com a dívida vencida.</b>'}</p><p class="mut" style="margin:8px 0 0">${c.automatica ? `A coleta automática está ligada. Próxima: ${h(Math.max(D.proxima, Date.now()))}.` : 'A coleta automática está desligada.'}</p>${D.total ? `<p class="mut" style="margin:8px 0 0">Já foram coletados ${abv(D.total)}.</p>` : ''}${D.hist.length ? `<div class="list" style="margin-top:12px">${D.hist.slice(0, 4).map(x => `<div class="it"><div class="t"><b>${abv(x.total)}</b><span>${h(x.t)}, ${x.n} ${x.n === 1 ? 'pessoa' : 'pessoas'}, ${esc(String(x.por).toLowerCase())}</span></div></div>`).join('')}</div>` : ''}</div><div>${F.filter(([k]) => !lug.includes(k)).map(campo).join('')}</div><div>${F.filter(([k]) => lug.includes(k)).map(campo).join('')}</div></div>`;
      $('#clAb').onclick = () => janela(D); $$('[data-cl]', b).forEach(i => i.onchange = async () => { await faz(() => api('/api/eco/coleta', { acao: 'config', k: i.dataset.cl, v: i.type === 'checkbox' ? i.checked : i.value }), r => r.msg); dividas(); });
      $$('[data-col]').forEach(x => x.onclick = () => janela(D, x.dataset.col, x.dataset.nm));
    }).catch(() => { });
    const TXT_DV = { cobrar: ['Cobrar no privado?', 'O bot manda a cobrança no WhatsApp da pessoa, com botões para pagar.', 'Cobrar', false], cobrarGrupos: ['Cobrar nos grupos?', 'O bot marca a pessoa com a cobrança em todos os grupos em que ela está junto com o bot (um de cada vez). Grupos que desligaram com .cobrancasgrupo off ficam de fora.', 'Cobrar nos grupos', false] };
    $$('[data-dv]').forEach(b => { if (!TXT_DV[b.dataset.dv]) return; b.onclick = async () => { const [t1, t2, ok, pg] = TXT_DV[b.dataset.dv]; if (!(await confirma(t1, t2, { ok, perigo: pg }))) return; await faz(() => api('/api/eco/acao', { id: b.dataset.id, acao: b.dataset.dv }), (r) => r.msg); await carregar(); dividas(); }; });
    $('#dvCobG') && ($('#dvCobG').onclick = async () => { if (!(await confirma('Cobrar nos grupos?', 'Em cada grupo do bot, uma mensagem com os devedores que estão lá, marcando cada um. Um grupo de cada vez.', { ok: 'Cobrar nos grupos' }))) return; await faz(() => api('/api/eco/massa', { acao: 'cobrarTodosGrupos' }), r => r.msg); });
    $('#dvCobT') && ($('#dvCobT').onclick = async () => { if (!(await confirma('Cobrar todos os devedores?', `O bot manda a cobrança no privado de ${R.devedores.length} pessoa(s), uma de cada vez.`, { ok: 'Cobrar todos' }))) return; await faz(() => api('/api/eco/massa', { acao: 'cobrarTodos' }), r => r.msg); });
    $$('[data-dv]').forEach(b => { if (TXT_DV[b.dataset.dv]) return; b.onclick = async () => { if (!(await confirma(b.dataset.dv === 'perdoar' ? 'Perdoar dívida' : 'Negativar', b.dataset.dv === 'perdoar' ? 'A dívida some e o nome fica limpo.' : 'A pessoa fica com o nome sujo: comandos bloqueados e parte dos ganhos vai para a dívida.', { ok: b.dataset.dv === 'perdoar' ? 'Perdoar' : 'Negativar', perigo: b.dataset.dv !== 'perdoar' }))) return; await faz(() => api('/api/eco/acao', { id: b.dataset.id, acao: b.dataset.dv }), (r) => r.msg); await carregar(); dividas(); }; });
    $('#dvTodos') && ($('#dvTodos').onclick = async () => { if (!(await confirma('Perdoar todas as dívidas?', 'Todo mundo fica com o nome limpo e sem dever nada.', { ok: 'Perdoar todas' }))) return; await faz(() => api('/api/eco/massa', { acao: 'perdoarTodos' }), r => r.msg); await carregar(); dividas(); });
  };


  /* ================= IMPOSTOS ================= */
  const impostos = () => semPulo(C(), impostos_);
  const impostos_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const I = await api('/api/eco/impostos'); const c = I.cfg;
    const r0 = I.rodadas[0];
    let filtroI = 'abertos';
    C().innerHTML = `<div class="grid c4">${K_('Arrecadado (total)', 'bank', `<span style="color:var(--ok)">${abv(I.arrecadado)}</span>`, `tesouro: ${abv(I.tesouro)}`)}${K_('Em aberto', 'time-past', `<span style="color:${I.abertos.n ? 'var(--warn)' : ''}">${abv(I.abertos.total)}</span>`, `${N(I.abertos.n)} boleto(s) para pagar`)}${K_('Se cobrar agora', 'percentage', abv(I.previsao.total), `${N(I.previsao.n)} pessoa(s) pagariam`)}${K_('Situação', 'badge-check', c.ligado ? '<span style="color:var(--ok)">Ligado</span>' : '<span style="color:var(--bad)">Desligado</span>', c.automatico ? `automático: dia ${c.diaDoMes} às ${c.horaCobranca}h` : 'cobrança manual')}</div>
    <div class="grid c21 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Cobrar imposto</h2><span class="sub">cada um paga de acordo com o que tem</span></div><div class="bd col" style="gap:12px">
        <div class="sm mut">⚔️ Vale só para quem está em grupo com o Modo RPG ligado${I.gruposRpg != null ? ` (${I.gruposRpg} grupo(s) agora)` : ' (o bot precisa estar conectado)'} e tem dinheiro acima da faixa isenta. Gera um boleto para cada pessoa com o valor calculado pelas faixas. ${c.atraso === 'bloqueio' ? `Quem não pagar em ${c.prazoDias} dia(s) tem a economia travada (piora a cada dia, multa de ${c.multaPct}% + ${c.multaDiaPct}%/dia) e com ${c.penhoraDias} dias de atraso a Receita penhora.` : `Quem não pagar em ${c.prazoDias} dia(s) fica com o valor + ${c.multaPct}% de multa como dívida.`}</div>
        <div class="row" style="gap:8px"><button class="btn pri" data-ig="grupos">Gerar e anunciar nos grupos</button><button class="btn" data-ig="pv">Gerar e mandar no privado</button><button class="btn ghost" data-ig="">Só gerar</button></div>
        ${I.abertos.n ? `<div class="row" style="gap:8px;border-top:1px solid var(--bd);padding-top:12px"><span class="sm"><b>${N(I.abertos.n)}</b> em aberto:</span><button class="btn sm pri" id="iCol">Coletar todos agora</button><button class="btn sm" data-il="grupos">Lembrar nos grupos</button><button class="btn sm" data-il="pv">Lembrar no privado</button><button class="btn sm" id="iVen">Vencer agora</button><button class="btn sm bad" id="iCan">Cancelar abertos</button></div>` : ''}
      </div></div>
      <div class="box"><div class="hd"><h2>Rodadas</h2></div><div class="list">${I.rodadas.map(r => `<div class="it" style="flex-direction:column;align-items:stretch;gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${esc(r.id)}</b><span class="sm mut">${quando(r.criada)} · ${esc(r.por || '')}</span></div><div class="row sm" style="justify-content:space-between"><span>${r.pagos}/${r.n} pagos${r.vencidos ? ` · <span style="color:var(--bad)">${r.vencidos} vencido(s)</span>` : ''}</span><b class="num">${abv(r.arrecadado)} / ${abv(r.total)}</b></div><div class="pg"><i style="width:${r.total ? Math.min(100, r.arrecadado / r.total * 100) : 0}%;background:var(--ok)"></i></div></div>`).join('') || '<div class="empty">Nenhuma rodada ainda</div>'}</div></div>
    </div>
    <div class="box mt"><div class="hd" style="gap:10px"><h2>Pessoas</h2><div class="seg" id="iF"><button data-f="abertos" class="on">Em aberto</button><button data-f="pagos">Pagaram</button><button data-f="vencidos">Atrasados / dívida</button><button data-f="todos">Todos (previsão)</button></div></div><div class="scroll" id="iT"></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Faixas</h2><span class="sub">cada parte do dinheiro paga a alíquota da sua faixa</span></div><div class="bd col" style="gap:8px"><div id="iFx" class="col" style="gap:8px"></div><div class="row" style="gap:8px"><button class="btn sm" id="iFxAdd">${ic('plus')}Faixa</button><button class="btn sm ghost" id="iFxPad">Voltar ao padrão</button></div><div class="sm mut" id="iFxSim"></div></div></div>
      <div class="box"><div class="hd"><h2>Ajustes</h2></div>
        <label class="op"><div class="t"><b>Imposto ligado</b><span>desligado: ninguém pode ser cobrado</span></div>${sw('data-ib="ligado"', c.ligado)}</label>
        <div class="op" style="cursor:default"><div class="t"><b>Quem não paga no prazo</b><span>bloqueio: a economia trava e piora a cada dia (🟡 → 🟠 → 🔴 → ⚖️ penhora)</span></div><select class="inp" data-isel="atraso" style="width:auto;height:36px"><option value="bloqueio" ${c.atraso === 'bloqueio' ? 'selected' : ''}>Trava a economia</option><option value="divida" ${c.atraso === 'divida' ? 'selected' : ''}>Vira dívida</option></select></div>
        <div class="op" style="cursor:default"><div class="t"><b>Sobre o que é cobrado</b></div><select class="inp" data-isel="base" style="width:auto;height:36px">${[['carteira+banco', 'Carteira + banco'], ['banco', 'Só o banco'], ['carteira', 'Só a carteira'], ['patrimonio', 'Tudo (com a bolsa)']].map(([k, n]) => `<option value="${k}" ${c.base === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${[['prazoDias', 'Prazo para pagar (dias)'], ['multaPct', 'Multa se atrasar (%)'], ['multaDiaPct', 'Multa a mais por dia de atraso (%)'], ['penhoraDias', 'Dias de atraso até a penhora'], ['minimo', 'Valor mínimo do boleto'], ['lembreteHoras', 'Lembrar nos grupos X horas antes de vencer (0 = não)']].map(([k, n]) => `<div class="op" style="cursor:default"><div class="t"><b>${n}</b><span>padrão: ${I.padrao[k]}</span></div><div class="row" style="flex-wrap:nowrap"><input class="inp num" data-iv="${k}" value="${esc(String(c[k]))}" style="width:100px;height:36px"></div></div>`).join('')}
        <label class="op"><div class="t"><b>Cobrar sozinho todo mês</b><span>gera os boletos e anuncia nos grupos</span></div>${sw('data-ib="automatico"', c.automatico)}</label>
        ${[['diaDoMes', 'Dia do mês (1–28)'], ['horaCobranca', 'Hora (0–23)']].map(([k, n]) => `<div class="op" style="cursor:default"><div class="t"><b>${n}</b></div><div class="row" style="flex-wrap:nowrap"><input class="inp num" data-iv="${k}" value="${esc(String(c[k]))}" style="width:100px;height:36px"></div></div>`).join('')}
        <label class="op"><div class="t"><b>Anunciar nos grupos</b><span>na cobrança automática e no lembrete</span></div>${sw('data-ib="anunciarGrupos"', c.anunciarGrupos)}</label>
        <label class="op"><div class="t"><b>Mandar o boleto no privado</b><span>na cobrança automática</span></div>${sw('data-ib="avisarPv"', c.avisarPv)}</label>
        <div class="bd sm mut">💡 No WhatsApp: <b>.imposto</b> (ver boleto) · <b>.pagarimposto</b> · <b>.cobrarimposto</b> (dono) · <b>.impostoconfig</b> (dono)</div>
      </div>
    </div>`;
    const tabela = () => {
      const l = I.pessoas.filter(x => filtroI === 'todos' ? x.previsto > 0 || x.boleto : filtroI === 'abertos' ? x.boleto && x.boleto.falta > 0 : filtroI === 'pagos' ? x.boleto?.pago : (x.boleto?.vencido || (x.boleto?.atraso && !x.boleto?.pago)));
      $('#iT').innerHTML = `<table class="tbl ecoTbJ"><thead><tr><th>Pessoa</th><th class="hide-l hide-m">Base</th><th>${filtroI === 'todos' ? 'Pagaria agora' : 'Boleto'}</th><th>Situação</th><th class="hide-m hide-l">Score</th><th></th></tr></thead><tbody>${l.map(x => { const b = x.boleto; const sit = !b ? '<span class="mut sm">sem boleto</span>' : b.atraso && !b.pago ? `<span class="tag bad">${['', '🟡 atrasado', '🟠 dinheiro travado', '🔴 bloqueio total', '⚖️ penhora'][b.atraso]}${b.penhorado ? ` · penhorou ${abv(b.penhorado)}` : ''}</span>` : b.vencido ? `<span class="tag bad">virou dívida (${abv(b.valor)})</span>` : b.perdoado ? '<span class="tag">perdoado</span>' : b.cancelado ? '<span class="tag">cancelado</span>' : b.pago ? '<span class="tag ok">pago</span>' : b.parcial ? `<span class="tag warn">pagou ${abv(b.parcial)} · falta ${abv(b.falta)}</span>` : `<span class="tag warn">vence ${dataBR(b.vence)}</span>`; return `<tr><td><div class="row" style="flex-wrap:nowrap;gap:10px;cursor:pointer" data-pid="${esc(x.id)}">${avatar(pesNome(x), null, 30)}<div><b>${esc(pesNome(x))}</b><div class="sm mut">${esc(pesSub(x))}</div></div></div></td><td class="num hide-l hide-m">${abv(x.base)}</td><td class="num"><b>${abv(filtroI === 'todos' ? x.previsto : b?.falta || b?.valor || 0)}</b><div class="sm mut">${x.efetiva ? x.efetiva.toFixed(2).replace('.', ',') + '%' : ''}</div></td><td>${sit}</td><td class="num hide-m hide-l">${x.score}</td><td><div class="row" style="flex-wrap:nowrap;justify-content:flex-end">${b && b.falta > 0 ? `<button class="btn sm" data-ilp="${esc(x.id)}">Lembrar</button><button class="btn sm" data-ipd="${esc(x.id)}">Perdoar</button>` : ''}</div></td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Ninguém aqui</td></tr>'}</tbody></table>`;
      ligarPessoas($('#iT'));
      $$('[data-ilp]').forEach(bt => bt.onclick = () => faz(() => api('/api/eco/impostos/acao', { acao: 'lembrar', onde: 'pv', id: bt.dataset.ilp }), r => r.msg));
      $$('[data-ipd]').forEach(bt => bt.onclick = async () => { if (!(await confirma('Perdoar o imposto?', 'O boleto dessa pessoa é cancelado (o que ela já pagou fica).', { ok: 'Perdoar' }))) return; await faz(() => api('/api/eco/impostos/acao', { acao: 'perdoar', id: bt.dataset.ipd }), r => r.msg); impostos(); });
    };
    tabela();
    $$('#iF button').forEach(bt => bt.onclick = () => { filtroI = bt.dataset.f; $$('#iF button').forEach(x => x.classList.toggle('on', x === bt)); tabela(); });
    $$('[data-ig]').forEach(bt => bt.onclick = async () => { if (!(await confirma('Gerar a rodada de imposto?', `${N(I.previsao.n)} pessoa(s) recebem boleto, somando ${N(I.previsao.total)} moedas.${bt.dataset.ig === 'grupos' ? ' O bot anuncia em cada grupo quanto cada um deve.' : bt.dataset.ig === 'pv' ? ' O bot manda o boleto no privado de cada um.' : ''}`, { ok: 'Gerar' }))) return; await faz(() => api('/api/eco/impostos/acao', { acao: 'gerar', avisar: bt.dataset.ig }), r => r.msg); impostos(); });
    $$('[data-il]').forEach(bt => bt.onclick = () => faz(() => api('/api/eco/impostos/acao', { acao: 'lembrar', onde: bt.dataset.il }), r => r.msg));
    $('#iCol') && ($('#iCol').onclick = async () => { if (!(await confirma('Coletar todos os impostos agora?', 'O bot tira o valor de cada boleto em aberto direto da carteira e do banco de cada pessoa e manda para o tesouro. Quem não tiver o suficiente paga o que tem e o resto continua em aberto.', { ok: 'Coletar todos' }))) return; await faz(() => api('/api/eco/impostos/acao', { acao: 'coletar' }), r => r.msg); impostos(); });
    $('#iVen') && ($('#iVen').onclick = async () => { if (!(await confirma('Vencer todos os boletos agora?', `Quem não pagou fica com o valor + ${c.multaPct}% de multa como dívida.`, { ok: 'Vencer agora', perigo: true }))) return; await faz(() => api('/api/eco/impostos/acao', { acao: 'vencer' }), r => r.msg); impostos(); });
    $('#iCan') && ($('#iCan').onclick = async () => { if (!(await confirma('Cancelar os boletos em aberto?', 'Ninguém mais precisa pagar esta rodada. O que já foi pago fica.', { ok: 'Cancelar boletos', perigo: true }))) return; await faz(() => api('/api/eco/impostos/acao', { acao: 'cancelar' }), r => r.msg); impostos(); });
    const salvarI = (chave, valor) => api('/api/eco/impostos/config', { chave, valor });
    PEND_DEPOIS = () => impostos();
    $$('[data-ib]').forEach(i => i.onchange = () => pend('imp:' + i.dataset.ib, () => salvarI(i.dataset.ib, i.checked), i.closest('.op') || i));
    $$('[data-iv]').forEach(i => i.oninput = () => pend('imp:' + i.dataset.iv, () => salvarI(i.dataset.iv, i.value), i));
    $$('[data-isel]').forEach(sel => sel.onchange = () => pend('imp:' + sel.dataset.isel, () => salvarI(sel.dataset.isel, sel.value), sel));
    // editor de faixas
    let FX = c.faixas.map(f => [...f]);
    const simula = (base) => { let t = 0; FX.slice().sort((a, b) => a[0] - b[0]).forEach(([de, p], i, arr) => { const ate = arr[i + 1]?.[0] ?? Infinity; if (base > de) t += (Math.min(base, ate) - de) * p / 100; }); return Math.floor(t); };
    let fxMexeu = false;
    const pintaFx = () => {
      if (fxMexeu) pend('imp:faixas', () => salvarI('faixas', FX.slice().sort((a, b) => a[0] - b[0])), $('#iFx')); fxMexeu = true;
      $('#iFx').innerHTML = FX.map(([de, p], i) => `<div class="row" style="flex-wrap:nowrap;gap:8px"><span class="sm mut" style="white-space:nowrap;flex:none">a partir de</span><input class="inp num" data-fxa="${i}" value="${de ? N(de) : '0'}" ${i === 0 ? 'disabled' : ''} style="height:36px"><input class="inp num" data-fxp="${i}" value="${String(p).replace('.', ',')}" style="width:80px;height:36px"><span class="sm">%</span>${i ? `<button class="btn sm ghost" data-fxx="${i}" title="Tirar"></button>` : '<span style="width:34px"></span>'}</div>`).join('');
      $('#iFxSim').innerHTML = 'Exemplos: ' + [5e4, 5e5, 5e6, 5e8].map(v => `${abv(v)} paga <b>${abv(simula(v))}</b>`).join(' · ');
      $$('[data-fxa]').forEach(i => i.onchange = () => { const v = i.value.trim(); const n = /[a-z]/i.test(v) ? ({ k: 1e3, mil: 1e3, m: 1e6, mi: 1e6, kk: 1e6, b: 1e9, bi: 1e9, t: 1e12, tri: 1e12 }[(v.match(/[a-z]+/i) || [''])[0].toLowerCase()] || 1) * parseFloat(v.replace(',', '.')) : Number(v.replace(/\./g, '').replace(',', '.')); FX[+i.dataset.fxa][0] = Number.isFinite(n) ? n : 0; pintaFx(); });
      $$('[data-fxp]').forEach(i => i.onchange = () => { FX[+i.dataset.fxp][1] = Number(i.value.replace(',', '.')) || 0; pintaFx(); });
      $$('[data-fxx]').forEach(bt => bt.onclick = () => { FX.splice(+bt.dataset.fxx, 1); pintaFx(); });
    };
    pintaFx(); fxMexeu = true;
    $('#iFxAdd').onclick = () => { const ult = FX[FX.length - 1]; FX.push([ult[0] ? ult[0] * 10 : 1e4, ult[1] + 2]); pintaFx(); };
    $('#iFxPad').onclick = () => { FX = I.padrao.faixas.map(f => [...f]); pintaFx(); };
  };

  let REDESENHO = false; // true enquanto a aba se atualiza sozinha (não mostra "carregando", não mexe na rolagem)
  /* ================= helpers das abas novas ================= */
  const cfgCampos = (cfg, padrao, nomes, attr) => nomes.map(([k, n, dica]) => typeof padrao[k] === 'boolean'
    ? `<label class="op"><div class="t"><b>${n}</b>${dica ? `<span>${dica}</span>` : ''}</div>${sw(`${attr}b="${k}"`, cfg[k])}</label>`
    : `<div class="op" style="cursor:default"><div class="t"><b>${n}</b>${dica ? `<span>${dica}</span>` : ''}</div><input class="inp num" ${attr}v="${k}" value="${esc(String(cfg[k] ?? '').replace('.', ','))}" style="width:130px;height:36px"></div>`).join('');
  const ligarCfg = (attr, salvar) => { // salvar(chave, valor) → promessa (sem aviso); o aviso sai no "Salvar tudo"
    $$(`[${attr}b]`).forEach(i => i.onchange = () => { const k = i.getAttribute(attr + 'b'); pend(`${attr}:${k}`, () => salvar(k, i.checked), i.closest('.op') || i); });
    $$(`[${attr}v]`).forEach(i => i.oninput = () => { const k = i.getAttribute(attr + 'v'); pend(`${attr}:${k}`, () => salvar(k, i.value), i); });
  };
  const tag = (t, c = '') => `<span class="ecoTag ${c}">${t}</span>`;
  const pesLin = (x, extra = '') => `<div class="row" style="gap:10px;flex-wrap:nowrap;min-width:0">${avatar(pesNome(x), null, 32)}<div style="min-width:0"><b class="ell" style="display:block">${esc(pesNome(x))}</b><span class="sm mut">${esc(pesSub(x))}${extra}</span></div></div>`;

  /* ================= TESOURO ================= */
  let tesDias = 30;
  const tesouro = () => semPulo(C(), tesouro_);
  const tesouro_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/tesouro?dias=' + tesDias); const r = D.resumo, T_ = D.temporada, c = T_.cfg;
    const mx = Math.max(1, ...r.porTipo.map(x => Math.max(x.entrou, x.saiu)));
    const rk = (l, val) => l.length ? l.slice(0, 3).map((x, i) => `<div class="row sm" style="justify-content:space-between;padding:5px 0;flex-wrap:nowrap"><span class="ell" style="min-width:0">${i + 1}. ${esc(x.nome)}</span><b class="num" style="white-space:nowrap">${val(x)}</b></div>`).join('') : '<div class="sm mut">ninguém ainda</div>';
    const exp = (t, n, d) => `<a class="btn sm" href="${img('/api/eco/exportar?tipo=' + t)}" download>${n}</a><span class="sm mut" style="margin-right:12px">${d}</span>`;
    C().innerHTML = `<div class="grid c4">${K_('Tesouro agora', 'coins', abv(D.tesouro), 'dinheiro do bot para prêmios e fundo garantidor', D.serie.map(p => p[1]), 'var(--g5)')}${K_(`Entrou (${tesDias} dias)`, 'arrow-trend-up', `<span style="color:var(--ok)">${abv(r.entrou)}</span>`, 'impostos, alvarás, taxas…')}${K_(`Saiu (${tesDias} dias)`, 'hand-holding-usd', `<span style="color:var(--bad)">${abv(r.saiu)}</span>`, 'prêmios, cofres, fundo garantidor')}${K_('Bancos de jogador', 'bank', abv(D.extras.emprestadoBancos), `emprestado · FGC pago ${abv(D.extras.fgc)}${D.extras.perdasBancos ? ` · perdas ${abv(D.extras.perdasBancos)}` : ''}`)}</div>
    <div class="grid mt" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start">
      <div class="box"><div class="hd"><h2>Tesouro ao longo do tempo</h2><div class="grow"></div><div class="seg" id="tsD">${[7, 30, 90].map(d => `<button data-d="${d}" class="${d === tesDias ? 'on' : ''}">${d} dias</button>`).join('')}</div></div><div class="bd" id="tsG"></div></div>
      <div class="box"><div class="hd"><h2>De onde vem e para onde vai</h2></div><div class="bd col" style="gap:10px">${r.porTipo.length ? r.porTipo.map(x => `<div><div class="row sm" style="justify-content:space-between;flex-wrap:nowrap"><span>${esc(x.nome)}</span><span class="num">${x.entrou ? `<b style="color:var(--ok)">+${abv(x.entrou)}</b>` : ''}${x.saiu ? ` <b style="color:var(--bad)">−${abv(x.saiu)}</b>` : ''}</span></div><div class="ecoPg" style="margin-top:5px"><i style="width:${Math.max(x.entrou, x.saiu) / mx * 100}%;background:${x.entrou >= x.saiu ? 'var(--ok)' : 'var(--bad)'}"></i></div></div>`).join('') : '<div class="empty">Ainda sem registros (começam a aparecer a partir desta versão)</div>'}</div></div>
    </div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Temporada ${esc(T_.estado.mes || '')}</h2><span class="sub">prêmios na virada do mês, em cada categoria</span></div><div class="bd"><div class="grid c3" style="gap:14px"><div><div class="lb">💰 Mais rico</div>${rk(T_.ranking.rico, x => abv(x.pat))}</div><div><div class="lb">📈 Mais cresceu</div>${rk(T_.ranking.cresceu, x => '+' + abv(x.cresceu))}</div><div><div class="lb">🏢 Maior empresa</div>${rk(T_.ranking.empresa, x => abv(x.empresa))}</div></div>${T_.estado.historico?.length ? `<div class="sm mut" style="margin-top:12px">Temporadas passadas: ${T_.estado.historico.map(h => `${h.mes} (🥇 ${esc(h.cats?.rico?.[0]?.nome || '—')})`).join(' · ')}</div>` : ''}</div>
        ${cfgCampos(c, T_.padrao, [['temporada', 'Temporada mensal ligada']], 'data-tp')}
        <div class="op" style="cursor:default"><div class="t"><b>Prêmios (1º, 2º, 3º)</b><span>hoje valem ${T_.premios.map(abv).join(' · ')} (sobem com a inflação)</span></div><input class="inp num" data-tpv="premios" value="${esc(c.premios.join(' '))}" style="width:200px;height:36px"></div>
        ${cfgCampos(c, T_.padrao, [['metas', 'Metas diárias e semanais'], ['premioMetasMult', 'Multiplicador dos prêmios das metas', '1 = normal · 2 = dobro'], ['resumoSemanal', 'Mandar o resumo da semana no privado'], ['resumoHora', 'Hora do resumo (domingo)']], 'data-tp')}
      </div>
      <div class="col" style="gap:var(--gap)">
        <div class="box"><div class="hd"><h2>Notícias do mercado</h2><div class="grow"></div><button class="btn sm" id="tsN">Publicar uma agora</button></div><div class="list" style="max-height:300px;overflow:auto">${D.noticias.map(n => `<div class="it"><span class="nic ${n.pct >= 0 ? 'ok' : 'bad'}">${ic(n.pct >= 0 ? 'linha' : 'alerta')}</span><div class="t"><b>${esc(n.texto)}</b><span>${dataBR(n.t)} · ${n.pct >= 0 ? '+' : ''}${n.pct.toFixed(1).replace('.', ',')}% em ${esc(n.alvo)}</span></div></div>`).join('') || '<div class="empty">Elas saem sozinhas das 9h às 22h</div>'}</div></div>
        <div class="box"><div class="hd"><h2>Exportar planilha</h2><span class="sub">abre no Excel e no Google Planilhas</span></div><div class="bd expL">${exp('pessoas', 'Pessoas', 'saldos, score, dívida')}${exp('emprestimos', 'Empréstimos', 'parcelas e credor')}${exp('empresas', 'Empresas', 'bolsa e bancos')}${exp('movimentos', 'Movimentações', '7 dias')}</div></div>
      </div>
    </div>
    <div class="box mt"><div class="hd"><h2>Crédito dos bancos, fundo garantidor e taxas</h2></div><div class="grid c2" style="gap:0 var(--gap)"><div>${cfgCampos(D.creditoCfg, D.creditoPadrao, [['creditoBancos', 'Bancos de jogador podem emprestar'], ['reservaPct', 'Reserva obrigatória dos depósitos (%)', 'o banco não pode emprestar essa parte'], ['multJurosMin', 'Juros mínimo do banco (× tabela do bot)'], ['multJurosMax', 'Juros máximo do banco (× tabela do bot)']], 'data-tc')}</div><div>${cfgCampos(D.creditoCfg, D.creditoPadrao, [['fgcLigado', 'Fundo garantidor ligado'], ['fgcTaxaDiaPct', 'Taxa do fundo (% dos depósitos por dia)'], ['fgcLimite', 'Quanto o fundo cobre por cliente'], ['capDepositosMult', 'Multiplicar o limite de depósitos de todos os bancos (1 = normal)'], ['taxaMercadoCotasPct', 'Taxa do mercado de cotas (%)'], ['taxaVendaEmpresaPct', 'Taxa de venda de empresa (%)']], 'data-tc')}</div></div></div>
    <div class="box mt"><div class="hd"><h2>Últimos registros do tesouro</h2></div><div class="list" style="max-height:340px;overflow:auto">${r.ultimos.map(x => `<div class="it"><div class="t"><b>${esc(x.d || '')}</b><span>${dataBR(x.t)}</span></div><b class="num" style="color:${x.v >= 0 ? 'var(--ok)' : 'var(--bad)'}">${x.v >= 0 ? '+' : ''}${abv(x.v)}</b></div>`).join('') || '<div class="empty">Nada ainda</div>'}</div></div>`;
    const g = $('#tsG'); g.innerHTML = grafM([D.serie.map(p => p[1])], { h: 220, W: largura(g), cores: ['var(--g5)'], min0: false });
    $$('#tsD button').forEach(b => b.onclick = () => { tesDias = +b.dataset.d; tesouro(); });
    $('#tsN').onclick = () => faz(() => api('/api/eco/noticia', {}), r2 => r2.msg).then(() => tesouro());
    PEND_DEPOIS = () => tesouro();
    ligarCfg('data-tp', (chave, valor) => api('/api/eco/temporada/config', { chave, valor }));
    ligarCfg('data-tc', (chave, valor) => api('/api/eco/empresas/config', { chave, valor }));
    $$('[data-tpv]').forEach(i => i.oninput = () => pend('tp:premios', () => api('/api/eco/temporada/config', { chave: 'premios', valor: i.value }), i));
  };

  /* ================= EMPRÉSTIMOS PARCELADOS ================= */
  const emprestimos = () => semPulo(C(), emprestimos_);
  const emprestimos_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/emprestimos'); const c = D.cfg, r = D.resumo; let fE = 'todos';
    let TJ = Object.entries(c.juros).map(([n, p]) => [Number(n), Number(p)]).sort((a, b) => a[0] - b[0]);
    C().innerHTML = `<div class="grid c4">${K_('Empréstimos ativos', 'hand-holding-usd', N(r.ativos), `${abv(r.emprestado)} emprestados · ${N(r.quitados)} já quitados`)}${K_('A receber', 'bank', abv(r.aReceber), 'com os juros das parcelas')}${K_('Atrasado', 'alarm-clock', `<span style="color:${r.atrasado ? 'var(--bad)' : ''}">${abv(r.atrasado)}</span>`, 'multa + juros por dia')}${K_('Bloqueados', 'ban', `<span style="color:${r.bloqueados ? 'var(--bad)' : ''}">${N(r.bloqueados)}</span>`, 'só podem pagar e ganhar')}</div>
    <div class="grid mt" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start">
      <div class="box"><div class="hd"><h2>Juros por número de parcelas</h2><span class="sub">no total, sobre o valor pego</span></div><div class="bd col" style="gap:8px"><div id="ejT" class="col" style="gap:8px"></div>
        <div class="row" style="gap:8px"><button class="btn sm" id="ejAdd">+ Linha</button><button class="btn sm ghost" id="ejPad">Voltar ao padrão</button><div class="grow"></div></div>
        <div class="sm mut" style="margin-top:6px">Simular: <input class="inp num" id="ejV" value="10 mil" style="width:120px;height:32px;display:inline-block"> <span id="ejS"></span></div>
        <div class="sm mut">O score muda os juros (excelente paga ~18% menos, muito baixo ~30% mais) e com fiador caem mais ${c.fiadorDescontoPct}%.</div></div></div>
      <div class="box"><div class="hd"><h2>Regras</h2></div>
        ${cfgCampos(c, D.padrao, [['ligado', 'Empréstimo parcelado ligado', 'desligado: volta o empréstimo antigo, com juros por dia'], ['intervaloH', 'Horas entre uma parcela e outra', '24 = uma por dia · 168 = uma por semana'], ['carenciaH', 'Carência até a 1ª parcela (horas)'], ['cobrarDoBanco', 'Cobrança automática também tira do banco'], ['multaPct', 'Multa da parcela atrasada (%)'], ['jurosAtrasoDia', 'Juros por dia de atraso (%)'], ['bloqueioAposH', 'Bloquear depois de quantas horas de atraso', '0 = na hora'], ['lembreteH', 'Avisar no privado quantas horas antes'], ['descontoQuitacaoPct', 'Desconto nos juros futuros ao quitar antes (%)'], ['renegociar', 'Deixar renegociar'], ['renegociarJurosPct', 'Acréscimo da renegociação (%)'], ['renegociarVezes', 'Quantas renegociações por empréstimo'], ['fiador', 'Aceitar fiador'], ['fiadorDescontoPct', 'Desconto nos juros com fiador (%)'], ['fiadorCobrarAposH', 'Cobrar do fiador depois de (horas de atraso)'], ['avisarPv', 'Avisar no privado'], ['avisarGrupo', 'Avisar no grupo quando bloquear ou quitar']], 'data-em')}
        <div class="op" style="cursor:default;flex-direction:column;align-items:stretch;gap:8px"><div class="t"><b>Comandos liberados para quem está bloqueado</b><span>o resto do bot fica travado até pagar</span></div><textarea class="inp" id="emLib" rows="3" style="height:auto;padding:10px;font-size:13px">${esc((c.liberados || []).join(' '))}</textarea></div>
      </div>
    </div>
    <div class="box mt"><div class="hd" style="gap:10px"><h2>Quem está pagando</h2><div class="seg" id="emF"><button data-f="todos" class="on">Todos</button><button data-f="atrasados">Atrasados</button><button data-f="bloqueados">Bloqueados</button><button data-f="emdia">Em dia</button></div></div><div class="bd" style="overflow-x:auto" id="emL"></div></div>
    <div class="box mt"><div class="bd sm mut">💡 No WhatsApp: <b>.emprestimo</b> · <b>.parcelas</b> (carnê) · <b>.pagarparcela</b> · <b>.quitaremprestimo</b> · <b>.renegociar</b> · <b>.simularemprestimo</b> · <b>.fiador aceitar</b> · <b>.historicoemprestimos</b> — dono: <b>.emprestimos</b> · <b>.cobrarparcelas</b> · <b>.prorrogar @pessoa</b> · <b>.emprestimoconfig</b></div></div>`;
    const lerV = (t) => { const m = String(t).toLowerCase().replace(/\s+/g, '').match(/^([\d.,]+)(mil|k|mi|m|kk|bi|b)?/); if (!m) return 10000; const n = parseFloat(m[1].replace(/\.(?=\d{3})/g, '').replace(',', '.')); return n * ({ mil: 1e3, k: 1e3, mi: 1e6, m: 1e6, kk: 1e6, bi: 1e9, b: 1e9 }[m[2]] || 1); };
    const pintaT = () => {
      $('#ejT').innerHTML = TJ.map(([n, p], i) => `<div class="row" style="flex-wrap:nowrap;gap:8px"><input class="inp num" data-tn="${i}" value="${n}" style="width:70px;height:34px"><span class="sm mut" style="flex:none">parcelas →</span><input class="inp num" data-tp="${i}" value="${String(p).replace('.', ',')}" style="width:80px;height:34px"><span class="sm mut" style="flex:none">% de juros</span><div class="grow"></div><button class="btn sm ghost" data-tx="${i}"></button></div>`).join('');
      const v = lerV($('#ejV').value);
      $('#ejS').innerHTML = TJ.slice(0, 6).map(([n, p]) => `<b>${n}x</b> ${abv(Math.ceil(v * (1 + p / 100) / n))}`).join(' · ');
      $$('[data-tn]').forEach(i => i.onchange = () => { TJ[+i.dataset.tn][0] = Math.max(1, parseInt(i.value, 10) || 1); pendTJ(); pintaT(); });
      $$('[data-tp]').forEach(i => i.onchange = () => { TJ[+i.dataset.tp][1] = Math.max(0, Number(i.value.replace(',', '.')) || 0); pendTJ(); pintaT(); });
      $$('[data-tx]').forEach(b => b.onclick = () => { TJ.splice(+b.dataset.tx, 1); pendTJ(); pintaT(); });
    };
    const pendTJ = () => pend('emp:juros', () => api('/api/eco/emprestimos/config', { chave: 'juros', valor: Object.fromEntries(TJ) }), $('#ejT'));
    pintaT();
    $('#ejV').oninput = pintaT;
    $('#ejAdd').onclick = () => { const u = TJ.at(-1) || [0, 0]; TJ.push([u[0] + 2, u[1] + 8]); pendTJ(); pintaT(); };
    $('#ejPad').onclick = () => { TJ = Object.entries(D.padrao.juros).map(([n, p]) => [Number(n), Number(p)]); pendTJ(); pintaT(); };
    ligarCfg('data-em', (chave, valor) => api('/api/eco/emprestimos/config', { chave, valor })); PEND_DEPOIS = () => emprestimos();
    $('#emLib').oninput = () => pend('emp:liberados', () => api('/api/eco/emprestimos/config', { chave: 'liberados', valor: $('#emLib').value }), $('#emLib'));
    const COR_ST = { paga: 'var(--ok)', atrasada: 'var(--bad)', parcial: 'var(--warn)', aberta: 'var(--s3)' };
    const lista = () => {
      const l = D.lista.filter(x => fE === 'todos' || (fE === 'bloqueados' ? x.bloqueado : fE === 'atrasados' ? x.valorAtrasado > 0 : !x.valorAtrasado));
      $('#emL').innerHTML = l.length ? `<table class="tbl ecoTbJ"><thead><tr><th>Pessoa</th><th>Parcelas</th><th class="ecoTR">Falta</th><th class="hide-m">Próxima</th><th>Situação</th><th></th></tr></thead><tbody>${l.map(x => `<tr><td class="click" data-pid="${esc(x.id)}">${pesLin(x, ` · pegou ${abv(x.tomado)}`)}</td><td style="min-width:150px"><div style="display:flex;gap:3px">${x.parcelas.map(st => `<i style="flex:1;height:8px;border-radius:3px;background:${COR_ST[st]}" title="${st}"></i>`).join('')}</div><div class="sm mut" style="margin-top:4px">${x.pagas}/${x.n} · +${String(x.juros).replace('.', ',')}%${x.credor ? ' · banco ' + esc(x.credor) : ''}${x.fiador ? ' · fiador ' + esc(x.fiador) : ''}${x.reneg ? ' · renegociado' : ''}</div></td><td class="ecoTR num"><b>${abv(x.resta)}</b>${x.valorAtrasado ? `<div class="sm" style="color:var(--bad)">${abv(x.valorAtrasado)} atrasado</div>` : ''}</td><td class="hide-m sm">${x.proxima ? `${abv(x.proxima.falta)}<div class="mut">${dataBR(x.proxima.vence)}</div>` : '—'}</td><td>${x.bloqueado ? tag('🚫 bloqueado', 'bad') : x.valorAtrasado ? tag('atrasado', 'warn') : tag('em dia', 'ok')}</td><td style="white-space:nowrap"><button class="btn sm ghost" data-ea="cobrar" data-eid="${esc(x.id)}">Cobrar</button><button class="btn sm ghost" data-ea="prorrogar" data-eid="${esc(x.id)}">+ prazo</button>${x.valorAtrasado ? `<button class="btn sm ghost" data-ea="perdoarAtraso" data-eid="${esc(x.id)}">Tirar multa</button>` : ''}<button class="btn sm ghost" data-ea="perdoar" data-eid="${esc(x.id)}">Perdoar</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">Ninguém com empréstimo parcelado aqui</div>';
      ligarPessoas($('#emL'));
      $$('[data-ea]').forEach(b => b.onclick = async () => { const a = b.dataset.ea; if (a === 'perdoar' && !(await confirma('Perdoar o empréstimo?', 'A dívida dessa pessoa some e ela desbloqueia.', { ok: 'Perdoar', perigo: true }))) return; await faz(() => api('/api/eco/emprestimos/acao', { id: b.dataset.eid, acao: a, n: 1 }), r => r.msg); emprestimos(); });
    };
    lista();
    $$('#emF button').forEach(b => b.onclick = () => { fE = b.dataset.f; $$('#emF button').forEach(x => x.classList.toggle('on', x === b)); lista(); });
  };

  /* ================= INVESTIMENTOS ================= */
  const invest = () => semPulo(C(), invest_);
  const invest_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const I = await api('/api/eco/investimentos');
    let busca = '';
    C().innerHTML = `<div class="grid c4">${K_('Tudo investido', 'chart-pie-alt', abv(I.total), `${N(I.n)} investidor(es)`, I.serie.map(p => p[1]), 'var(--g3)')}${K_('Ganhos de todos', 'arrow-trend-up', `<span style="color:${corPct(I.lucro)}">${I.lucro >= 0 ? '+' : ''}${abv(I.lucro)}</span>`, 'bolsa + cotas + poupança')}${K_('Mais investido', 'chart-line-up', I.ativos[0] ? esc(I.ativos[0].nome) : '—', I.ativos[0] ? `${abv(I.ativos[0].valor)} · ${N(I.ativos[0].pessoas)} pessoa(s)` : 'ninguém na bolsa')}${K_('Taxa da bolsa', 'percentage', `${String(I.taxa).replace('.', ',')}%`, 'na compra e na venda (já entra no resultado)')}</div>
    <div class="grid mt" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:start">
      <div class="box"><div class="hd"><h2>Evolução de tudo que está investido</h2><span class="sub">soma de todos · 7 dias</span></div><div class="bd" id="ivG"></div></div>
      <div class="box"><div class="hd"><h2>Onde está o dinheiro</h2></div><div class="bd">${roscaEco(I.classes.map(c => [`${c.n} (${c.pessoas})`, c.v, c.cor]))}</div></div>
    </div>
    <div class="box mt"><div class="hd" style="gap:10px"><h2>Investidores</h2><div class="grow"></div><input class="inp" id="ivB" placeholder="Buscar nome ou número" style="max-width:240px;height:36px"></div><div class="bd" style="overflow-x:auto" id="ivT"></div></div>
    <div class="box mt"><div class="hd"><h2>Ativos da bolsa</h2><span class="sub">quanto o pessoal tem em cada um</span></div><div class="bd rolar">${I.ativos.length ? `<table class="tbl"><thead><tr><th>Ativo</th><th class="ecoTR">Vale</th><th class="ecoTR hide-m">Pagaram</th><th class="ecoTR">Resultado</th><th class="ecoTR hide-m">Pessoas</th></tr></thead><tbody>${I.ativos.map(a => { const pc_ = a.custo ? (a.valor / a.custo - 1) * 100 : 0; return `<tr><td><div class="row" style="gap:10px;flex-wrap:nowrap">${seloAt(a.k, 30)}<b>${esc(a.nome)}</b></div></td><td class="ecoTR num"><b>${abv(a.valor)}</b></td><td class="ecoTR num hide-m">${abv(a.custo)}</td><td class="ecoTR num" style="color:${corPct(pc_)}">${pct(pc_)}</td><td class="ecoTR num hide-m">${N(a.pessoas)}</td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Ninguém investiu na bolsa ainda</div>'}</div></div>`;
    const g = $('#ivG'); g.innerHTML = grafM([I.serie.map(p => p[1])], { h: 220, W: largura(g), cores: ['var(--g3)'], min0: false });
    const tabela = () => {
      const l = I.pessoas.filter(x => !busca || `${x.nome || ''} ${x.num || ''}`.toLowerCase().includes(busca));
      $('#ivT').innerHTML = l.length ? `<table class="tbl ecoTbJ"><thead><tr><th>Pessoa</th><th class="ecoTR">Investido</th><th class="hide-m">Divisão</th><th class="ecoTR">Ganhos</th><th class="ecoTR hide-m">7 dias</th><th class="hide-m"></th></tr></thead><tbody>${l.map(x => { const t = x.aloc.reduce((a, y) => a + y[1], 0) || 1; return `<tr class="click" data-iv="${esc(x.id)}"><td>${pesLin(x)}</td><td class="ecoTR num"><b>${abv(x.total)}</b><div class="sm mut">de ${abv(x.patrimonio)}</div></td><td class="hide-m" style="min-width:140px"><div class="ecoBar" style="height:8px">${x.aloc.map(y => `<i style="width:${y[1] / t * 100}%;background:${corT(y[2])}" title="${esc(y[0])}"></i>`).join('')}</div><div class="sm mut" style="margin-top:4px">${x.aloc.map(y => esc(y[0])).join(' · ')}</div></td><td class="ecoTR num" style="color:${corPct(x.lucro)}">${x.lucro >= 0 ? '+' : ''}${abv(x.lucro)}${x.pctBolsa != null ? `<div class="sm">bolsa ${pct(x.pctBolsa)}</div>` : ''}</td><td class="ecoTR num hide-m" style="color:${corPct(x.var7d)}">${x.var7d == null ? '—' : pct(x.var7d)}</td><td class="hide-m" style="width:130px">${spark(x.spark, 'var(--g3)')}</td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Ninguém</div>';
      $$('[data-iv]').forEach(tr => tr.onclick = () => fichaInvest(tr.dataset.iv));
    };
    tabela();
    $('#ivB').oninput = (e) => { busca = e.target.value.toLowerCase().trim(); tabela(); };
  };
  const fichaInvest = async (id, per = '7d') => {
    const p = await api(`/api/eco/investimentos/pessoa?id=${encodeURIComponent(id)}&p=${per}`);
    const o = dlg(esc(pesNome(p)), `<div class="col">
      <div class="row" style="flex-wrap:nowrap;gap:14px">${avatar(pesNome(p), null, 52)}<div style="flex:1;min-width:0"><b style="font-size:17px">${esc(pesNome(p))}</b><div class="sm mut">${esc(pesSub(p))} · score ${p.score}</div></div><div style="text-align:right"><div class="sm mut">Investido</div><b class="num" style="font-size:22px">${abv(p.total)}</b></div></div>
      <div class="row" style="justify-content:space-between"><div class="lb" style="margin:0">Evolução</div><div class="seg" id="fiP">${['24h', '7d', '30d'].map(x => `<button data-p="${x}" class="${x === per ? 'on' : ''}">${x}</button>`).join('')}</div></div>
      <div id="fiG"></div><div class="ecoLg"><span><i style="background:var(--g3)"></i>investido</span><span><i style="background:var(--g4)"></i>patrimônio</span></div>
      ${roscaEco(p.alocacao)}
      ${p.bolsa.length ? `<div><div class="lb">Bolsa</div>${p.bolsa.map(x => `<div class="row sm" style="justify-content:space-between;padding:6px 0;flex-wrap:nowrap;border-bottom:1px solid var(--bd)"><span class="row" style="gap:8px;flex-wrap:nowrap">${seloAt(x.k, 24)}${esc(x.nome)}</span><span class="num">${abv(x.atual)} <b style="color:${corPct(x.pct)}">${pct(x.pct)}</b></span></div>`).join('')}</div>` : ''}
      ${p.cdbs.length || p.poupanca ? `<div><div class="lb">Renda fixa</div>${p.poupanca ? `<div class="row sm" style="justify-content:space-between;padding:6px 0">Poupança <span class="num">${abv(p.poupanca.valor)} <span style="color:var(--ok)">+${abv(p.poupanca.rendeu)}</span></span></div>` : ''}${p.cdbs.map(c => `<div style="padding:6px 0"><div class="row sm" style="justify-content:space-between">CDB ${c.dias} dias · +${String(c.taxa.toFixed(1)).replace('.', ',')}%<span class="num">${abv(c.valor)} → ${abv(c.valor + c.rende)}</span></div><div class="ecoPg" style="margin-top:5px"><i style="width:${c.progresso * 100}%;background:var(--g1)"></i></div></div>`).join('')}</div>` : ''}
      ${p.cotas.length || p.depositos.length ? `<div><div class="lb">Empresas e bancos</div>${p.cotas.map(c => `<div class="row sm" style="justify-content:space-between;padding:6px 0">Cotas ${esc(c.empresa)} (${c.qtd})<span class="num">${abv(c.valor)}</span></div>`).join('')}${p.depositos.map(b => `<div class="row sm" style="justify-content:space-between;padding:6px 0">Banco ${esc(b.banco)} · ${String(b.juros).replace('.', ',')}%/dia<span class="num">${abv(b.valor)}</span></div>`).join('')}</div>` : ''}
      ${p.link ? `<div class="row" style="gap:8px"><input class="inp" readonly value="${esc(p.link)}" style="flex:1"><button class="btn sm" id="fiL">Copiar link da pessoa</button></div>` : '<div class="sm mut">🌐 Ligue o link público (aba Link público) para cada um ter a página da carteira.</div>'}
      <div><div class="lb">Operações (30 dias)</div><div class="list" style="border:1px solid var(--bd);border-radius:var(--r);max-height:240px;overflow:auto">${p.operacoes.map(m => `<div class="it"><span class="sm mut" style="width:96px">${dataBR(m.t)}</span><span class="t">${esc(cmdNome(m.cmd))}</span><b class="num" style="color:${corPct(m.delta)}">${m.delta >= 0 ? '+' : ''}${abv(m.delta)}</b></div>`).join('') || '<div class="empty">Nada</div>'}</div></div>
    </div>`);
    const g = $('#fiG', o); g.innerHTML = grafM([p.serie.map(x => x[1]), p.serie.map(x => x[2])], { h: 170, W: largura(g), cores: ['var(--g3)', 'var(--g4)'], min0: false });
    $$('#fiP button', o).forEach(b => b.onclick = () => { o.fechar(); fichaInvest(id, b.dataset.p); });
    $('#fiL', o) && ($('#fiL', o).onclick = () => { navigator.clipboard?.writeText(p.link); toast('Link copiado'); });
  };

  /* ================= EMPRESAS E BANCOS ================= */
  const EMP_MARC = new Set(); // empresas marcadas para sair da bolsa (não some quando a tela atualiza)
  const tirarDaBolsa = (lista) => new Promise((ok) => {
    const n = lista.length, o = dlg(n === 1 ? `Tirar a ${esc(lista[0].nome)} da bolsa?` : `Tirar ${n} empresas da bolsa?`, `<div class="col" style="gap:14px">${n > 1 ? `<div class="list" style="max-height:200px;overflow:auto">${lista.map(x => `<div class="it">${x.ticker ? `<span class="cod">${esc(x.ticker)}</span>` : ''}<div class="t"><b>${esc(x.nome)}</b></div></div>`).join('')}</div>` : ''}<p style="margin:0">Cada sócio recebe na hora as cotas dele pelo preço de agora. O dinheiro sai da carteira do dono da empresa, depois do caixa dela e, se faltar, do cofre do ASTABANK.</p><label class="row"><input type="checkbox" id="tbQ"> Não deixar voltar para a bolsa</label><label class="row"><input type="checkbox" id="tbA" checked> Avisar os donos e os sócios no privado</label></div>`, { tam: 'sm', pes: '<button class="btn" data-x>Cancelar</button><button class="btn bad" id="tbOk">Tirar da bolsa</button>' });
    o.onfechar = () => ok(false);
    $('#tbOk', o).onclick = async () => { const r = await faz(() => api('/api/eco/empresas/tirarbolsa', { lista: lista.map(x => ({ id: x.id, n: x.n || 0 })), bloquear: $('#tbQ', o).checked, avisar: $('#tbA', o).checked }), r => r.msg).catch(() => null); if (!r) return; EMP_MARC.clear(); o.onfechar = null; o.fechar(); await carregar().catch(() => {}); ok(true); };
  });
  const empresas = () => semPulo(C(), empresas_);
  const empresas_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const E = await api('/api/eco/empresas'); const l = E.empresas;
    const naBolsa = l.filter(x => x.bolsa), bancos = l.filter(x => x.banco);
    C().innerHTML = `<div class="grid c4">${K_('Empresas', 'building', N(l.length), `valem ${abv(l.reduce((a, x) => a + x.valor, 0))}`)}${K_('Lucro por hora', 'arrow-trend-up', abv(l.reduce((a, x) => a + x.lucroHora, 0)), 'somando todas')}${K_('Na bolsa', 'chart-line-up', N(naBolsa.length), `${N(naBolsa.reduce((a, x) => a + x.bolsa.socios, 0))} sócio(s) no total`)}${K_('Depositado nos bancos', 'bank', abv(bancos.reduce((a, x) => a + x.banco.depositos, 0)), `${N(bancos.length)} banco(s) · ${N(bancos.reduce((a, x) => a + x.banco.clientes, 0))} cliente(s)`)}</div>
    <div class="box mt"><div class="hd"><h2>Todas as empresas</h2><span class="sub">cada pessoa pode ter até 5</span><div class="grow"></div>${naBolsa.length ? `<button class="btn sm" id="empMt">Marcar todas da bolsa</button><button class="btn sm" id="empTb" disabled>Tirar da bolsa</button>` : ''}<button class="btn pri sm" id="empNova">${ic('plus')}Criar empresa</button></div><div class="bd" style="overflow-x:auto">${l.length ? `<table class="tbl tEmp"><thead><tr><th class="mk"><span class="so-leitor">Marcar</span></th><th>Empresa</th><th class="hide-m">Dono</th><th class="r">Lucro por hora</th><th class="r hide-m">Caixa</th><th class="r">Vale</th><th>Bolsa ou banco</th><th class="acoes"></th></tr></thead><tbody>${l.map(x => `<tr><td class="mk">${x.bolsa ? `<input type="checkbox" data-mkb="${esc(x.chave)}" aria-label="Marcar ${esc(x.nome)}"${EMP_MARC.has(x.chave) ? ' checked' : ''}>` : ''}</td><td><b class="ell">${esc(x.nome)}</b><div class="sm mut ell">${esc(x.tipoNome || x.tipo)}, nível ${x.nivel}${x.funcionarios ? `, ${x.funcionarios} func.` : ''}</div>${x.qtdDono > 1 || x.venda || x.leilao || x.foraDaBolsa ? `<div class="tgs">${x.qtdDono > 1 ? tag(`${x.n + 1} de ${x.qtdDono}`) : ''}${x.venda ? tag('à venda por ' + abv(x.venda.preco), 'ok') : ''}${x.leilao ? tag('em leilão', 'bad') : ''}${x.foraDaBolsa ? tag('bloqueada na bolsa', 'warn') : ''}</div>` : ''}</td><td class="hide-m click" data-pid="${esc(x.id)}"><b class="ell">${esc(pesNome({ id: x.id, nome: x.dono, num: x.num }))}</b><div class="sm mut ell">${esc(pesSub({ id: x.id, num: x.num }))}</div></td><td class="r num">${abv(x.lucroHora)}</td><td class="r num hide-m">${abv(x.caixa)}</td><td class="r num"><b>${abv(x.valor)}</b><div class="sm ${x.impostoDevido ? '' : 'mut'}"${x.impostoDevido ? ' style="color:var(--warn)"' : ''}>${x.impostoDevido ? `deve ${abv(x.impostoDevido)} de imposto` : 'imposto em dia'}</div></td><td>${x.bolsa ? `<div class="lnB">${x.bolsa.ticker ? `<span class="cod">${esc(x.bolsa.ticker)}</span>` : ''}<b class="num">${abv(x.bolsa.preco)}</b>${x.bolsa.var24h != null ? `<span class="num" style="color:${corPct(x.bolsa.var24h)}">${pct(x.bolsa.var24h)}</span>` : ''}</div><div class="sm mut">${N(x.bolsa.socios)} ${x.bolsa.socios === 1 ? 'sócio' : 'sócios'}, ${N(x.bolsa.aVenda)} à venda</div>` : ''}${x.banco ? `<div class="sm mut">Banco: ${String(x.banco.juros).replace('.', ',')}% ao dia, ${abv(x.banco.depositos)} guardados${x.banco.semLiquidez ? ' <span style="color:var(--bad)">(sem caixa)</span>' : ''}</div>` : ''}${!x.bolsa && !x.banco ? '<span class="mut">Fora da bolsa</span>' : ''}</td><td class="acoes">${x.banco ? `<button class="btn sm ghost" data-ejm="${esc(x.id)}" data-en="${x.n || 0}" data-ejv="${x.banco.juros}">Juros</button>` : ''}${x.bolsa ? `<button class="btn sm ghost" data-etb="${esc(x.chave)}">Tirar da bolsa</button>` : `<button class="btn sm ghost" data-eipo="${esc(x.id)}" data-en="${x.n || 0}">Pôr na bolsa</button>`}<button class="btn sm" data-ee="${esc(x.id)}" data-en="${x.n || 0}">Editar</button><button class="btn sm ghost" data-en="${x.n || 0}" data-ef="${esc(x.id)}">Fechar</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty">Ninguém abriu empresa ainda (.empresa abrir)</div>'}</div></div>
    <div class="box mt" id="doaBox"><div class="empty sm"><span class="spin"></span></div></div>
    <div class="box mt" id="solBox"><div class="empty sm"><span class="spin"></span></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Tipos de empresa</h2></div><div class="bd rolar"><table class="tbl"><thead><tr><th>Tipo</th><th class="ecoTR">Custa</th><th class="ecoTR">Lucro/h</th></tr></thead><tbody>${E.tipos.map(t => `<tr><td>${t.emoji} ${esc(t.nome)}${t.banco ? ' ' + tag('aceita depósitos') : ''}</td><td class="ecoTR num">${abv(t.custo)}</td><td class="ecoTR num">${abv(t.lucroHora)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="box"><div class="hd"><h2>Bolsa e impostos das empresas</h2><span class="sub">arrecadado: ${abv(E.impostoEmp.arrecadado)} (empresas ${abv(E.impostoEmp.empresas)} · bancos ${abv(E.impostoEmp.bancos)})</span></div>
        ${cfgCampos(E.cfgEmp, E.padraoEmp, [['ipoBancoMin', 'Patrimônio mínimo para pôr o banco na bolsa', `hoje: ${abv(E.minimoIpoBanco)}`], ['ipoBancoInflacao', 'O mínimo sobe com a inflação'], ['ipoOutrasLiberado', 'Outras empresas (não bancos) podem entrar na bolsa'], ['impostoLigado', 'Cobrar imposto de empresas e bancos', 'na hora do .empresa coletar, vai para o tesouro'], ['impostoEmpresaPct', 'Imposto das empresas (% do lucro)'], ['impostoBancoPct', 'Imposto dos bancos (% do lucro)'], ['alvaraDiaPct', 'Alvará (% do valor da empresa por dia)']], 'data-ep')}
      </div>
      <div class="box"><div class="hd"><h2>Regras para não quebrar</h2></div><div class="bd col sm" style="gap:8px">
        <div>📈 <b>Bolsa dos jogadores:</b> no máximo ${E.regras.maxPublico}% da empresa vai para o público (o dono sempre manda). O preço da cota anda no máximo ${Math.round(E.regras.variacaoDia * 100)}% por dia em direção ao valor justo, e o IPO só pode sair entre 50% e 150% do valor justo.</div>
        <div>🏦 <b>Bancos:</b> o depósito fica guardado (o dono não mexe); os juros (até ${String(E.regras.jurosMax).replace('.', ',')}%/dia) saem do caixa do banco; sem caixa, os juros param mas ninguém perde o depósito. Cada banco aceita até 30 dias do próprio lucro. Se fechar, todo mundo recebe de volta.</div>
        <div class="mut">💡 No WhatsApp: .empresa · .empresa ipo · .bolsaempresas · .comprarcota · .bancos · .depositarbanco</div>
      </div></div>
    </div>`;
    ligarPessoas(C());
    ligarCfg('data-ep', (chave, valor) => api('/api/eco/empresas/config', { chave, valor })); PEND_DEPOIS = () => empresas();
    { const da = (k) => l.find(x => x.chave === k), info = (x) => ({ id: x.id, n: x.n, nome: x.nome, ticker: x.bolsa?.ticker });
      for (const k of [...EMP_MARC]) if (!da(k)?.bolsa) EMP_MARC.delete(k);
      const conta = () => { const b = $('#empTb'); if (!b) return; b.disabled = !EMP_MARC.size; b.textContent = EMP_MARC.size ? `Tirar da bolsa (${EMP_MARC.size})` : 'Tirar da bolsa'; $('#empMt').textContent = EMP_MARC.size === naBolsa.length ? 'Desmarcar todas' : 'Marcar todas da bolsa'; };
      $$('[data-mkb]').forEach(c => c.onchange = () => { c.checked ? EMP_MARC.add(c.dataset.mkb) : EMP_MARC.delete(c.dataset.mkb); conta(); });
      if ($('#empTb')) { $('#empMt').onclick = () => { const tira = EMP_MARC.size === naBolsa.length; EMP_MARC.clear(); if (!tira) naBolsa.forEach(x => EMP_MARC.add(x.chave)); $$('[data-mkb]').forEach(c => { c.checked = !tira; }); conta(); }; $('#empTb').onclick = async () => { if (await tirarDaBolsa([...EMP_MARC].map(da).filter(Boolean).map(info))) empresas(); }; conta(); }
      $$('[data-etb]').forEach(b => b.onclick = async () => { const x = da(b.dataset.etb); if (x && await tirarDaBolsa([info(x)])) empresas(); }); }
    $$('[data-ef]').forEach(b => b.onclick = async () => { if (!(await confirma('Fechar a empresa?', 'O dono recebe metade do investido + o caixa. Quem tem cota recebe pelo preço atual e quem depositou recebe tudo de volta.', { ok: 'Fechar empresa', perigo: true }))) return; await faz(() => api('/api/eco/empresas/acao', { id: b.dataset.ef, n: Number(b.dataset.en) || 0, acao: 'fechar' }), r => r.msg); empresas(); });
    $('#empNova').onclick = () => {
      const o = dlg('Criar empresa', `<div class="col" style="gap:12px">
        <div><label class="lb">Dono</label><input class="inp" id="cnN" placeholder="Nome ou número com DDD"></div>
        <div><label class="lb">Tipo</label><select class="inp" id="cnT">${E.tipos.map(t => `<option value="${esc(t.k)}">${t.emoji} ${esc(t.nome)}${t.banco ? ' (banco)' : ''}</option>`).join('')}</select></div>
        <div><label class="lb">Nome (opcional)</label><input class="inp" id="cnM" maxlength="40" placeholder="ex.: Café da Esquina"></div>
        <div class="grid c2" style="gap:10px"><div><label class="lb">Nível</label><input class="inp num" id="cnL" value="1"></div><div><label class="lb">Caixa inicial</label><input class="inp num" id="cnC" placeholder="ex.: 0"></div></div>
        <label class="row" style="gap:8px"><input type="checkbox" id="cnB"> Já pôr na bolsa (25 cotas pelo preço justo)</label><div class="sm mut">A empresa é criada de graça. Se a pessoa já tiver uma, esta entra como mais uma (até 5).</div></div>`, { pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="cnOk">Criar</button>' });
      buscaPessoa(o.querySelector('#cnN'), { numero: true });
      o.querySelector('#cnOk').onclick = async () => { const r = await faz(() => api('/api/eco/empresas/criar', { numero: o.querySelector('#cnN').value, tipo: o.querySelector('#cnT').value, nome: o.querySelector('#cnM').value.trim(), nivel: o.querySelector('#cnL').value, caixa: o.querySelector('#cnC').value }), r => r.msg).catch(() => null); if (r) { if (o.querySelector('#cnB').checked) await api('/api/eco/empresas/acao', { id: r.id, n: r.n || 0, acao: 'ipo', pct: 25 }).catch(() => null); o.fechar(); await empresas(); editarEmpresa(r.id, r.n || 0); } };
    };
    const pedirTxt = (titulo, rot, ph = '') => new Promise(res => { const d = dlg(titulo, `<label class="lb">${rot}</label><input class="inp" id="ptV" placeholder="${esc(ph)}">`, { tam: 'sm', pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="ptOk">OK</button>' }); d.onfechar = () => res(null); const i = d.querySelector('#ptV'); i.focus(); const ok = () => { const v = i.value.trim(); d.onfechar = null; d.fechar(); res(v || null); }; d.querySelector('#ptOk').onclick = ok; i.onkeydown = (ev) => { if (ev.key === 'Enter') ok(); }; });
    const editarEmpresa = async (id, nE = 0) => {
      const D = await api('/api/eco/empresa?id=' + encodeURIComponent(id) + '&n=' + nE); const e = D.e;
      const campo = (k, rot, v, extra = '') => `<div><label class="lb">${rot}</label><input class="inp${typeof v === 'number' ? ' num' : ''}" data-ec="${k}" value="${esc(v ?? '')}" data-orig="${esc(v ?? '')}" ${extra}></div>`;
      const o = dlg(`${esc(D.tipos.find(t => t.k === e.tipo)?.emoji || '🏢')} ${esc(e.nome)}`, `<div class="col" style="gap:16px">
        <div class="mini">${[['Lucro/h', abv(D.lucroHora)], ['Vale', abv(D.valor)], ['Porte', `${esc(D.porte.emoji || '')} ${esc(D.porte.nome)}`], ['Caixa', abv(e.caixa)], ['Funcionários', `${D.funcionarios.length}/${D.maxFunc}`]].map(([a, b]) => `<div><div class="l">${a}</div><div class="v num">${b}</div></div>`).join('')}</div>
        <div class="box" style="margin:0"><div class="bd col" style="gap:12px">
          <div class="row" style="gap:12px;flex-wrap:nowrap">${avatar(D.dono, null, 44)}<div style="flex:1;min-width:0"><div class="sm mut">Dono${D.outras ? ` · tem ${D.outras + 1} empresas (esta é a ${nE ? 'extra ' + (nE + 1) : 'principal'})` : ''}</div><b style="font-size:16px">${esc(D.dono)}</b><div class="sm mut num">${D.num ? '+' + esc(D.num) : esc(id)} · carteira ${abv(D.carteira)} · banco ${abv(D.bancoDono)}</div></div>${nE ? '<button class="btn sm ghost" id="eePr" title="Vira a empresa que aparece primeiro e pode ir para a bolsa">Tornar principal</button>' : ''}</div>
          <div><label class="lb">Trocar o dono</label><div class="row" style="gap:8px;flex-wrap:wrap;position:relative"><input class="inp" id="eeDn" placeholder="Nome ou número (com DDD)" style="flex:1;min-width:200px" autocomplete="off"><label class="row sm" style="gap:6px"><input type="checkbox" id="eeDc"> caixa fica com o dono atual</label><button class="btn sm pri" id="eeDo">Passar empresa</button></div>
            <div class="sm mut" style="margin-top:6px">Vai com tudo: funcionários${D.banco ? ', clientes do banco' : ''}${D.bolsa ? ', sócios' : ''}. Quem recebe pode ter até 5 empresas; se já tiver uma, esta entra como extra.${D.presa ? ` Como ${esc(D.presa).replace(/^a |^o /, 'ela ')}, vira a empresa principal de quem recebe (a dele vai para as extras).` : ''} As duas pessoas são avisadas no PV.</div></div>
          <div><label class="lb">Vender</label>${D.venda ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">${tag('🏷️ à venda por ' + abv(D.venda.preco), 'ok')}<span class="sm mut">código <b>${esc(D.venda.cod)}</b> · no WhatsApp: .comprarempresa ${esc(D.venda.cod)}</span><button class="btn sm ghost" id="eeVt">Tirar da venda</button></div>` : ''}${D.leilao ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">${tag('🔨 leilão até ' + new Date(D.leilao.fim).toLocaleString('pt-BR'), 'bad')}<span class="sm mut">mínimo ${abv(D.leilao.minimo)} · ${D.leilao.lances.length ? `maior lance ${abv(D.leilao.lances.at(-1).v)} (${esc(D.leilao.lances.at(-1).nome)})` : 'sem lances'}</span><button class="btn sm ghost" id="eeLc">Cancelar leilão</button></div>` : ''}
            <div class="seg" id="eeVm" style="margin-bottom:8px"><button data-m="loja" class="on">Anunciar (preço fixo)</button><button data-m="para">Vender para alguém</button>${nE ? '' : '<button data-m="leilao">Leilão</button>'}</div>
            <div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp" id="eeVp" placeholder="Preço" value="${abv(D.valor)}" style="width:150px"><input class="inp" id="eeVq" placeholder="Comprador: nome ou número" style="flex:1;min-width:180px;display:none" autocomplete="off"><input class="inp num" id="eeVh" value="24" title="horas" style="width:80px;display:none"><span class="sm mut" id="eeVhL" style="display:none">horas</span><button class="btn sm pri" id="eeVo">Pôr à venda</button>${[0.8, 1, 1.2].map(f => `<button class="btn sm ghost" data-evp="${Math.round(D.valor * f)}">${f === 1 ? 'valor' : (f < 1 ? '−20%' : '+20%')}</button>`).join('')}</div>
            <div class="sm mut" style="margin-top:6px" id="eeVd">Fica na lista do <b>.empresasavenda</b>: o primeiro que pagar leva. O dono recebe o preço menos ${D.taxaVenda}% de taxa, mais o caixa.</div></div>
        </div></div>
        <div class="grid c2" style="gap:10px">${campo('nome', 'Nome', e.nome, 'maxlength="40"')}<div><label class="lb">Tipo</label><select class="inp" data-ec="tipo">${D.tipos.map(t => `<option value="${esc(t.k)}" ${t.k === e.tipo ? 'selected' : ''}>${t.emoji} ${esc(t.nome)}</option>`).join('')}</select></div>
          ${campo('nivel', `Nível (1 a ${D.nivelMax})`, e.nivel)}${campo('caixa', 'Caixa (ex.: 2 milhões)', abv(e.caixa))}${campo('salario', 'Salário padrão (ex.: 5 mil)', abv(e.salario))}${campo('vagas', `Vagas abertas (máx. ${D.maxFunc} func.)`, e.vagas)}
          ${e.estoque != null ? campo('estoque', 'Estoque', e.estoque) : ''}${D.banco ? campo('juros', `Juros do banco (%/dia, até ${String(D.banco.jurosMax).replace('.', ',')})`, String(D.banco.juros).replace('.', ',')) : ''}</div>
        ${D.aprimoramentos.length ? `<div><div class="lb" style="margin-bottom:6px">Aprimoramentos</div><div class="grid c2" style="gap:8px 14px">${D.aprimoramentos.map(a => `<label class="row" style="gap:8px;flex-wrap:nowrap"><span style="flex:1" class="ell" title="${esc(a.desc)}">${esc(a.emoji)} ${esc(a.nome)}</span><input class="inp num" style="width:70px" data-ea="${a.k}" value="${a.n}"><span class="sm mut">/${a.max}</span></label>`).join('')}</div></div>` : ''}
        ${D.produtos.length ? `<div><div class="lb" style="margin-bottom:6px">Preços dos produtos</div><div class="grid c2" style="gap:8px 14px">${D.produtos.map(p => `<label class="row" style="gap:8px;flex-wrap:nowrap"><span style="flex:1" class="ell">${esc(p.nome)}</span><input class="inp num" style="width:110px" data-epr="${esc(p.k)}" value="${p.preco}"></label>`).join('')}</div></div>` : ''}
        <div><div class="lb" style="margin-bottom:6px">Ações rápidas</div><div class="row" style="gap:8px;flex-wrap:wrap">
          <input class="inp num" id="eeN" value="1" style="width:70px" title="quantos níveis"><button class="btn sm" data-eac="promover">Promover</button><button class="btn sm" data-eac="rebaixar">Rebaixar</button><button class="btn sm" data-eac="maximo">Tudo no máximo</button>
          <button class="btn sm" data-eac="darCaixa">Pôr no caixa</button><button class="btn sm" data-eac="zerarImposto">Perdoar imposto${e.impostoDevido ? ` (${abv(e.impostoDevido)})` : ''}</button></div></div>
        <div><div class="lb" style="margin-bottom:6px">Bolsa de valores</div>${D.bolsa ? `<div class="sm" style="margin-bottom:8px">📈 Cota <b>${abv(D.bolsa.preco)}</b> (justo ${abv(D.justo)}) · ${D.bolsa.noMercado} cota(s) com sócios · ${D.bolsa.aVenda} à venda${D.bolsa.donos.length ? `<br><span class="mut">sócios: ${D.bolsa.donos.map(x => `${esc(x.nome)} (${x.q})`).join(', ')}</span>` : ''}</div>
          <div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp num" id="ebV" style="width:90px" placeholder="à venda" value="${D.bolsa.aVenda}" title="cotas à venda"><input class="inp" id="ebP" style="width:140px" placeholder="preço da cota" value="${abv(D.bolsa.preco)}"><button class="btn sm" id="ebAj">Salvar bolsa</button><button class="btn sm ghost" id="ebFc">Tirar da bolsa</button></div>`
          : `<div class="sm mut" style="margin-bottom:8px">Fora da bolsa. Valor justo da cota: <b>${abv(D.justo)}</b> (de 100 cotas, o dono fica com pelo menos ${100 - D.maxPublico}).</div><div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp num" id="ebQ" style="width:90px" value="25" title="cotas para vender"><input class="inp" id="ebPr" style="width:140px" value="${abv(D.justo)}" title="preço por cota"><button class="btn sm pri" id="ebIpo">Pôr na bolsa</button>${[10, 25, 49].map(n => `<button class="btn sm ghost" data-ebq="${n}">${n} cotas</button>`).join('')}</div>`}</div>
        <div><div class="lb" style="margin-bottom:6px">Robô gestor</div><div class="row" style="gap:8px;flex-wrap:wrap">${D.gestor ? `<span class="sm">${esc(D.gestor.nome || D.gestor.plano)} · ${D.gestor.ativo ? 'até ' + new Date(D.gestor.ate).toLocaleDateString('pt-BR') : 'vencido'}</span>` : '<span class="sm mut">sem gestor</span>'}
          <select class="inp" id="eeGp" style="width:auto">${D.planosGestor.map(p => `<option value="${p.k}">${p.emoji} ${esc(p.nome)}</option>`).join('')}</select><input class="inp num" id="eeGd" value="7" style="width:70px" title="dias"><button class="btn sm" data-eac="gestor">Dar gestor</button>${D.gestor ? '<button class="btn sm ghost" data-eac="tirarGestor">Tirar</button>' : ''}</div></div>
        <div><div class="lb" style="margin-bottom:6px">Funcionários (${D.funcionarios.length}/${D.maxFunc})</div>${D.funcionarios.length ? `<div class="col" style="gap:4px">${D.funcionarios.map(f => `<div class="row" style="gap:8px;justify-content:space-between"><span>${esc(f.nome)} <span class="sm mut">· ${abv(f.salario)}</span></span><button class="btn sm ghost" data-edm="${esc(f.id)}">Demitir</button></div>`).join('')}<button class="btn sm ghost" data-eac="demitirTodos" style="align-self:flex-start">Demitir todos</button></div>` : '<span class="sm mut">ninguém</span>'}</div>
        ${D.banco || D.bolsa || D.franquias.length ? `<div class="sm mut">${D.banco ? `🏦 ${abv(D.banco.depositos)} de ${abv(D.banco.capacidade)} em depósitos · ${D.banco.clientes} cliente(s) · emprestado ${abv(D.banco.emprestado)}<br>` : ''}${D.bolsa ? `📈 cota ${abv(D.bolsa.preco)} · ${D.bolsa.socios} sócio(s)<br>` : ''}${D.franquias.length ? `🏪 franquias: ${D.franquias.map(esc).join(', ')}<br>` : ''}${D.seguro ? '🛡️ com seguro' : ''}</div>` : ''}
      </div>`, { tam: 'grande', pes: '<button class="btn bad ghost" id="eeF">Fechar empresa</button><span style="flex:1"></span><button class="btn" data-x>Cancelar</button><button class="btn pri" id="eeS">Salvar</button>' });
      const acao = async (acao, extra = {}) => { const r = await faz(() => api('/api/eco/empresas/acao', { id, n: nE, acao, ...extra }), r => r.msg).catch(() => null); if (!r) return; o.fechar(); await empresas(); if (!['transferir', 'trocarDono', 'venderPara', 'fechar', 'principal'].includes(acao)) editarEmpresa(id, nE); };
      /* busca de pessoas (nome ou número) para trocar o dono / vender */
      const busca = (inp) => buscaPessoa(inp, { fora: id });
      busca(o.querySelector('#eeDn')); busca(o.querySelector('#eeVq'));
      const quem = (inp) => inp.dataset.id || inp.value.trim();
      o.querySelector('#eeDo').onclick = async () => { const p = quem(o.querySelector('#eeDn')); if (!p) return toast('Escolha a pessoa ou digite o número'); if (await confirma('Passar a empresa?', `A ${e.nome} sai de ${D.dono} e vai para ${o.querySelector('#eeDn').value}, com funcionários${D.banco ? ', clientes' : ''}${D.bolsa ? ' e sócios' : ''}.`, { ok: 'Passar empresa', perigo: true })) acao('trocarDono', { para: p, levarCaixa: !o.querySelector('#eeDc').checked }); };
      let modoV = 'loja'; const vm = o.querySelector('#eeVm');
      const modo = (m) => { modoV = m; vm.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); o.querySelector('#eeVq').style.display = m === 'para' ? '' : 'none'; o.querySelector('#eeVh').style.display = o.querySelector('#eeVhL').style.display = m === 'leilao' ? '' : 'none'; o.querySelector('#eeVp').placeholder = m === 'leilao' ? 'Lance mínimo' : 'Preço'; o.querySelector('#eeVo').textContent = m === 'loja' ? 'Pôr à venda' : m === 'para' ? 'Vender agora' : 'Abrir leilão'; o.querySelector('#eeVd').innerHTML = m === 'loja' ? `Fica na lista do <b>.empresasavenda</b>: o primeiro que pagar leva. O dono recebe o preço menos ${D.taxaVenda}% de taxa, mais o caixa.` : m === 'para' ? `O comprador paga da carteira dele na hora e o dono recebe (menos ${D.taxaVenda}% de taxa). Se ele não tiver o dinheiro, nada muda.` : 'Todo mundo dá lances com .leiloesempresas. Lance nos últimos 10 min estende o prazo. Quem ganhar paga e leva; a dívida do dono é paga primeiro.'; };
      vm.querySelectorAll('button').forEach(b => b.onclick = () => modo(b.dataset.m));
      o.querySelectorAll('[data-evp]').forEach(b => b.onclick = () => { o.querySelector('#eeVp').value = abv(Number(b.dataset.evp)); });
      o.querySelector('#eeVo').onclick = async () => { const v = o.querySelector('#eeVp').value.trim(); if (modoV === 'loja') { if (!v) return toast('Diga o preço'); return acao('porVenda', { valor: v }); } if (modoV === 'leilao') { if (await confirma('Abrir leilão?', `A ${e.nome} vai a leilão por ${o.querySelector('#eeVh').value}h. O dono não consegue cancelar sozinho.`, { ok: 'Abrir leilão', perigo: true })) acao('leiloar', { valor: v, horas: o.querySelector('#eeVh').value }); return; } const p = quem(o.querySelector('#eeVq')); if (!p || !v) return toast('Escolha o comprador e o preço'); if (await confirma('Vender agora?', `${o.querySelector('#eeVq').value} paga ${v} e leva a ${e.nome}.`, { ok: 'Vender', perigo: true })) acao('venderPara', { para: p, valor: v }); };
      o.querySelector('#eeVt') && (o.querySelector('#eeVt').onclick = () => acao('tirarVenda'));
      o.querySelector('#eeLc') && (o.querySelector('#eeLc').onclick = async () => { if (await confirma('Cancelar o leilão?', 'O maior lance volta para quem deu.', { ok: 'Cancelar leilão', perigo: true })) acao('cancelarLeilao'); });
      o.querySelector('#eePr') && (o.querySelector('#eePr').onclick = () => acao('principal'));
      o.querySelectorAll('[data-eac]').forEach(b => b.onclick = async () => {
        const a = b.dataset.eac; const n = o.querySelector('#eeN').value;
        if (a === 'darCaixa') { const v = await pedirTxt('Pôr no caixa', 'Quanto?', 'ex.: 500 mil, 2 milhões'); if (v) acao(a, { valor: v }); return; }
        if (a === 'transferir') { const v = await pedirTxt('Transferir empresa', 'Número do novo dono (com DDD)', '11 98765-4321'); if (v && await confirma('Transferir a empresa?', 'Ela sai do dono atual e vai para a outra pessoa, com tudo (funcionários, depósitos, cotas).', { ok: 'Transferir', perigo: true })) acao(a, { valor: v }); return; }
        if (a === 'gestor') return acao(a, { plano: o.querySelector('#eeGp').value, valor: o.querySelector('#eeGd').value });
        if (a === 'demitirTodos' && !(await confirma('Demitir todos?', 'Todos os funcionários saem da empresa.', { ok: 'Demitir', perigo: true }))) return;
        acao(a, { valor: n });
      });
      o.querySelectorAll('[data-edm]').forEach(b => b.onclick = () => acao('demitir', { func: b.dataset.edm }));
      o.querySelector('#ebIpo') && (o.querySelector('#ebIpo').onclick = () => acao('ipo', { pct: o.querySelector('#ebQ').value, preco: o.querySelector('#ebPr').value }));
      o.querySelectorAll('[data-ebq]').forEach(b => b.onclick = () => { o.querySelector('#ebQ').value = b.dataset.ebq; });
      o.querySelector('#ebAj') && (o.querySelector('#ebAj').onclick = () => { const pr = o.querySelector('#ebP').value.trim(); acao('bolsaAjustar', { aVenda: o.querySelector('#ebV').value, preco: pr !== abv(D.bolsa.preco) ? pr : '' }); });
      o.querySelector('#ebFc') && (o.querySelector('#ebFc').onclick = async () => { if (await tirarDaBolsa([{ id, n: nE, nome: e.nome }])) { o.fechar(); await empresas(); editarEmpresa(id, nE); } });
      o.querySelector('#eeF').onclick = async () => { if (!(await confirma('Fechar a empresa?', 'O dono recebe metade do investido + o caixa. Quem tem cota recebe pelo preço atual e quem depositou recebe tudo de volta.', { ok: 'Fechar empresa', perigo: true }))) return; await faz(() => api('/api/eco/empresas/acao', { id, n: nE, acao: 'fechar' }), r => r.msg).catch(() => null); o.fechar(); empresas(); };
      o.querySelector('#eeS').onclick = async () => {
        const campos = {}; o.querySelectorAll('[data-ec]').forEach(i => { if (i.value !== i.dataset.orig) campos[i.dataset.ec] = i.value; });
        campos.aprimoramentos = {}; o.querySelectorAll('[data-ea]').forEach(i => { campos.aprimoramentos[i.dataset.ea] = i.value; });
        campos.precos = {}; o.querySelectorAll('[data-epr]').forEach(i => { campos.precos[i.dataset.epr] = i.value; });
        const ok = await faz(() => api('/api/eco/empresas/editar', { id, n: nE, campos }), r => r.msg).then(() => true).catch(() => false); if (ok) { o.fechar(); empresas(); }
      };
    };
    $$('[data-ee]').forEach(b => b.onclick = () => editarEmpresa(b.dataset.ee, Number(b.dataset.en) || 0));
    /* pedidos de empresa grátis (v10.84) */
    const pedidos = async () => {
      const box = $('#solBox'); if (!box) return; const S = await api('/api/eco/solicitacoes').catch(() => null); if (!S) { box.innerHTML = ''; return; }
      const pend = S.lista.filter(x => x.status === 'pendente'), hist = S.lista.filter(x => x.status !== 'pendente').slice(0, 12);
      const stT = { aprovada: ['aprovada', 'ok'], recusada: ['recusada', 'bad'], cancelada: ['cancelada', ''] };
      box.innerHTML = `<div class="hd"><h2>Pedidos de empresa grátis</h2><span class="sub">os jogadores pedem com .solicitarempresa · você edita e aprova</span><div class="grow"></div>${pend.length ? tag(pend.length + ' esperando', 'warn') : ''}<label class="row sm" style="gap:8px;margin-left:10px">Aceitando pedidos ${sw('id="solLig"', S.cfg.ligado)}</label></div>
        ${pend.length ? `<div class="bd col" style="gap:12px">${pend.map(x => `<div class="box" style="margin:0;padding:14px" data-sol="${esc(x.cod)}">
          <div class="row" style="gap:12px;flex-wrap:wrap;align-items:center">${avatar(x.nomeDono, null, 40)}<div style="flex:1;min-width:180px"><b>${esc(x.nomeDono)}</b> <span class="sm mut num">+${esc(x.num)} · já tem ${x.empresas} empresa(s)</span><div class="sm mut">pedido ${esc(x.cod)} · ${dataBR(x.t)} · ${esc(x.grupo || '')}${x.motivo ? ` · “${esc(x.motivo)}”` : ''}</div></div></div>
          <div class="grid" style="grid-template-columns:2fr 2fr 90px 140px 90px;gap:10px;margin-top:12px">
            <div><label class="lb">Tipo</label><select class="inp" data-sf="tipo">${S.tipos.map(t => `<option value="${esc(t.k)}" ${t.k === x.tipo ? 'selected' : ''}>${t.emoji} ${esc(t.nome)} · ${abv(t.custo)}</option>`).join('')}</select></div>
            <div><label class="lb">Nome</label><input class="inp" data-sf="nome" maxlength="40" value="${esc(x.nome)}"></div>
            <div><label class="lb">Nível</label><input class="inp num" data-sf="nivel" value="${x.nivel ?? S.cfg.nivelPadrao}"></div>
            <div><label class="lb">Caixa inicial</label><input class="inp" data-sf="caixa" value="${abv(x.caixa ?? S.cfg.caixaPadrao)}"></div>
            <div><label class="lb">Vagas</label><input class="inp num" data-sf="vagas" value="${x.vagas ?? 0}"></div></div>
          <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-end"><input class="inp" data-sm placeholder="Motivo da recusa (opcional)" style="flex:1;min-width:180px;max-width:360px"><button class="btn sm ghost" data-sr style="color:var(--bad)">Recusar</button><button class="btn sm" data-ss>Salvar</button><button class="btn sm pri" data-sa>Aprovar e criar</button></div></div>`).join('')}</div>`
        : '<div class="empty">Nenhum pedido esperando. No WhatsApp: <b>.solicitarempresa</b></div>'}
        ${hist.length ? `<div class="hd" style="border-top:1px solid var(--bd)"><h2 style="font-size:14px">Decididos</h2></div><div class="list">${hist.map(x => `<div class="it"><span class="sm mut" style="width:96px">${dataBR(x.decididoEm || x.t)}</span><span class="t">${esc(x.nomeDono)} · ${esc(x.tipoNome)} “${esc(x.nome)}”${x.motivoRecusa ? ` <span class="sm mut">— ${esc(x.motivoRecusa)}</span>` : ''}</span>${tag(...(stT[x.status] || [x.status, '']))}</div>`).join('')}</div>` : ''}
        <div class="bd row sm mut" style="gap:14px;flex-wrap:wrap;border-top:1px solid var(--bd)"><span>Padrão ao aprovar:</span><label class="row" style="gap:6px">nível <input class="inp num" id="solNv" style="width:70px" value="${S.cfg.nivelPadrao}"></label><label class="row" style="gap:6px">caixa <input class="inp" id="solCx" style="width:110px" value="${S.cfg.caixaPadrao}"></label><label class="row" style="gap:6px">esperar <input class="inp num" id="solEs" style="width:60px" value="${S.cfg.esperaDias}"> dias para pedir de novo</label></div>`;
      const campos = (card) => { const c = {}; card.querySelectorAll('[data-sf]').forEach(i => { c[i.dataset.sf] = i.value; }); return c; };
      box.querySelectorAll('[data-sol]').forEach(card => { const cod = card.dataset.sol;
        card.querySelector('[data-sa]').onclick = async () => { const r = await faz(() => api('/api/eco/solicitacoes/acao', { cod, acao: 'aprovar', campos: campos(card) }), r => r.msg).catch(() => null); if (r) empresas(); };
        card.querySelector('[data-ss]').onclick = async () => { await faz(() => api('/api/eco/solicitacoes/acao', { cod, acao: 'editar', campos: campos(card) }), r => r.msg).catch(() => null); };
        card.querySelector('[data-sr]').onclick = async () => { if (!(await confirma('Recusar o pedido?', 'A pessoa é avisada no PV.', { ok: 'Recusar', perigo: true }))) return; await faz(() => api('/api/eco/solicitacoes/acao', { cod, acao: 'recusar', motivo: card.querySelector('[data-sm]').value }), r => r.msg).catch(() => null); pedidos(); }; });
      const cfgS = (chave, valor) => api('/api/eco/solicitacoes/acao', { acao: 'config', chave, valor }).then(() => toast('Salvo')).catch(e => toast(e.message, 'erro'));
      $('#solLig').onchange = (ev) => cfgS('ligado', ev.target.checked); $('#solNv').onchange = (ev) => cfgS('nivelPadrao', Math.max(1, Number(ev.target.value) || 1)); $('#solCx').onchange = (ev) => cfgS('caixaPadrao', ev.target.value); $('#solEs').onchange = (ev) => cfgS('esperaDias', Math.max(0, Number(ev.target.value) || 0));
    };
    pedidos();
    /* doar empresas (v10.86): o dono cria, divulga nos grupos e quem não tem empresa toca em "Obter empresa" */
    const doacoes = async () => {
      const box = $('#doaBox'); if (!box) return; const D = await api('/api/eco/doacoes').catch(() => null); if (!D) { box.innerHTML = ''; return; }
      const ab = D.lista.filter(x => x.status === 'aberta' && x.restam > 0), fe = D.lista.filter(x => !(x.status === 'aberta' && x.restam > 0)).slice(0, 10);
      const stT = { esgotada: ['esgotada', 'ok'], cancelada: ['cancelada', 'bad'] };
      const gruposHtml = (cod, ja) => `<div class="row" style="gap:6px;flex-wrap:wrap;max-height:150px;overflow:auto;margin-top:8px">${D.grupos.map(g => `<label class="tag" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer;${(ja || []).includes(g.id) ? 'opacity:.7' : ''}"><input type="checkbox" data-dg="${esc(cod)}" value="${esc(g.id)}">${esc(g.nome)} <span class="sm mut">${g.membros}</span>${(ja || []).includes(g.id) ? ' ✓' : ''}</label>`).join('') || '<span class="sm mut">O bot não está em nenhum grupo (ou está desconectado).</span>'}</div>`;
      box.innerHTML = `<div class="hd"><h2>Doar empresas</h2><span class="sub">crie empresas prontas e divulgue: quem tocar em “Obter empresa” leva (até 5 por pessoa)</span></div>
        <div class="bd"><div class="grid" style="grid-template-columns:2fr 2fr 80px 130px 80px;gap:10px">
          <div><label class="lb">Tipo</label><select class="inp" id="dnT">${D.tipos.map(t => `<option value="${esc(t.k)}">${t.emoji} ${esc(t.nome)} · ${abv(t.custo)}</option>`).join('')}</select></div>
          <div><label class="lb">Nome</label><input class="inp" id="dnN" maxlength="40" placeholder="ex.: Padaria do Natal"></div>
          <div><label class="lb">Nível</label><input class="inp num" id="dnL" value="1"></div>
          <div><label class="lb">Caixa inicial</label><input class="inp" id="dnC" placeholder="ex.: 50 mil"></div>
          <div><label class="lb">Quantas</label><input class="inp num" id="dnQ" value="1"></div></div>
          <div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap"><input class="inp" id="dnM" placeholder="Mensagem na divulgação (opcional)" style="flex:1;min-width:220px"><label class="row sm" style="gap:6px"><input type="checkbox" id="dnS"> só para quem não tem empresa</label><button class="btn pri" id="dnOk">${ic('gift')}Criar doação</button></div></div>
        ${ab.length ? `<div class="bd col" style="gap:12px;border-top:1px solid var(--bd)">${ab.map(x => `<div class="box" style="margin:0;padding:14px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><b style="font-size:15px">${esc(x.tipoNome)} · ${esc(x.nome)}</b>${tag('nível ' + x.nivel)}${x.caixa ? tag('caixa ' + abv(x.caixa)) : ''}${tag(x.restam + ' de ' + x.quantidade + ' restante(s)', 'ok')}${x.soSemEmpresa ? tag('só sem empresa') : ''}<span class="sm mut">código ${esc(x.cod)}${x.ultimaDivulgacao ? ' · divulgada ' + dataBR(x.ultimaDivulgacao) : ''}</span><div class="grow"></div><button class="btn sm ghost" data-dc="${esc(x.cod)}" style="color:var(--bad)">Cancelar</button></div>
          ${x.ganhadores.length ? `<div class="sm" style="margin-top:6px">🏆 Pegaram: ${x.ganhadores.map(g => esc(g.nome)).join(', ')}</div>` : ''}
          <div class="lb" style="margin-top:10px">Divulgar em quais grupos</div>${gruposHtml(x.cod, x.divulgadoEm)}
          <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm ghost" data-dt="${esc(x.cod)}">Marcar todos</button><button class="btn sm pri" data-dd="${esc(x.cod)}">${ic('megaphone')}Divulgar com o botão “Obter empresa”</button></div></div>`).join('')}</div>` : ''}
        ${fe.length ? `<div class="hd" style="border-top:1px solid var(--bd)"><h2 style="font-size:14px">Encerradas</h2></div><div class="list">${fe.map(x => `<div class="it"><span class="sm mut" style="width:96px">${dataBR(x.t)}</span><span class="t">${esc(x.tipoNome)} “${esc(x.nome)}” · ${x.quantidade - x.restam}/${x.quantidade} pegas${x.ganhadores.length ? ` <span class="sm mut">— ${x.ganhadores.slice(0, 5).map(g => esc(g.nome)).join(', ')}${x.ganhadores.length > 5 ? '…' : ''}</span>` : ''}</span>${tag(...(stT[x.status] || [x.status, '']))}</div>`).join('')}</div>` : ''}`;
      $('#dnOk').onclick = async () => { const r = await faz(() => api('/api/eco/doacoes/acao', { acao: 'criar', campos: { tipo: $('#dnT').value, nome: $('#dnN').value.trim(), nivel: $('#dnL').value, caixa: $('#dnC').value, quantidade: $('#dnQ').value, mensagem: $('#dnM').value, soSemEmpresa: $('#dnS').checked } }), r => r.msg + ' Agora escolha os grupos e divulgue.').catch(() => null); if (r) doacoes(); };
      box.querySelectorAll('[data-dc]').forEach(b => b.onclick = async () => { if (!(await confirma('Cancelar a doação?', 'Quem tocar no botão depois disso não ganha nada.', { ok: 'Cancelar doação', perigo: true }))) return; await faz(() => api('/api/eco/doacoes/acao', { acao: 'cancelar', cod: b.dataset.dc }), r => r.msg).catch(() => null); doacoes(); });
      box.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { const cs = box.querySelectorAll(`[data-dg="${b.dataset.dt}"]`); const todos = [...cs].every(c => c.checked); cs.forEach(c => { c.checked = !todos; }); });
      box.querySelectorAll('[data-dd]').forEach(b => b.onclick = async () => { const gids = [...box.querySelectorAll(`[data-dg="${b.dataset.dd}"]:checked`)].map(c => c.value); if (!gids.length) return toast('Marque pelo menos um grupo', 'erro'); await faz(() => api('/api/eco/doacoes/acao', { acao: 'divulgar', cod: b.dataset.dd, gids }), r => r.msg).catch(() => null); doacoes(); });
    };
    doacoes();
    $$('[data-eipo]').forEach(b => b.onclick = async () => { if (!(await confirma('Pôr na bolsa?', '25 cotas (de 100) vão à venda pelo preço justo. O dono continua com o controle. Para escolher quantas e o preço, use Editar.', { ok: 'Pôr na bolsa' }))) return; await faz(() => api('/api/eco/empresas/acao', { id: b.dataset.eipo, n: Number(b.dataset.en) || 0, acao: 'ipo', pct: 25 }), r => r.msg).catch(() => null); empresas(); });
    $$('[data-ejm]').forEach(b => b.onclick = () => { const o = dlg('Juros do banco', `<div class="col" style="gap:10px"><div class="sm mut">Quanto o banco paga por dia a quem deposita (de 0 a ${String(E.regras.jurosMax).replace('.', ',')}%). Os juros saem do caixa do banco.</div><input class="inp num" id="ejmV" value="${String(b.dataset.ejv).replace('.', ',')}"><div class="sm mut">A capacidade (o "de X" ao lado) é 30 dias do lucro do banco — sobe quando o dono melhora o banco ou contrata.</div></div>`, { tam: 'sm', pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="ejmOk">Salvar</button>' }); $('#ejmOk', o).onclick = () => faz(() => api('/api/eco/empresas/acao', { id: b.dataset.ejm, n: Number(b.dataset.en) || 0, acao: 'juros', valor: $('#ejmV', o).value }), r => r.msg).then(() => { o.fechar(); empresas(); }); });
  };

  /* ================= CRÉDITO: cartões e empréstimos entre jogadores ================= */
  const credito = () => semPulo(C(), credito_);
  const credito_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/credito'); const r = D.resumo; let fC = 'aberto';
    C().innerHTML = `<div class="grid c4">${K_('Cartões em uso', 'credit-card', N(r.cartoes), `${abv(r.usado)} na fatura`)}${K_('Faturas atrasadas', 'alarm-clock', `<span style="color:${r.faturasAtrasadas ? 'var(--bad)' : ''}">${N(r.faturasAtrasadas)}</span>`, 'cartão bloqueado + juros')}${K_('Empréstimos entre jogadores', 'hand-holding-usd', N(r.contratosAbertos), `${abv(r.emprestado)} a receber`)}${K_('Calotes', 'cross-circle', `<span style="color:${r.calotes ? 'var(--bad)' : ''}">${N(r.calotes)}</span>`, 'o bot cobrou e não deu')}</div>
    <div class="box mt"><div class="hd"><h2>Cartões de crédito</h2><span class="sub">limite pelo score e patrimônio</span></div><div class="bd" style="overflow-x:auto">${D.cartoes.length ? `<table class="tbl ecoTbJ"><thead><tr><th>Pessoa</th><th>Uso do limite</th><th class="ecoTR">Fatura</th><th class="hide-m">Últimas compras</th></tr></thead><tbody>${D.cartoes.map(x => `<tr class="click" data-pid="${esc(x.id)}"><td>${pesLin(x, ' · score ' + x.score)}</td><td style="min-width:160px"><div class="ecoPg"><i style="width:${Math.min(100, x.usado / (x.limite || 1) * 100)}%;background:${x.usado / (x.limite || 1) > .85 ? 'var(--bad)' : 'var(--g3)'}"></i></div><div class="sm mut" style="margin-top:4px">${abv(x.usado)} de ${abv(x.limite)}</div></td><td class="ecoTR">${x.fatura ? `<b class="num">${abv(x.fatura.valor - x.fatura.pago)}</b><div>${x.fatura.atrasada ? tag('atrasada', 'bad') : tag('vence ' + dataBR(x.fatura.vence).slice(0, 5), 'warn')}</div>` : x.gastoMes ? `<span class="num">${abv(x.gastoMes)}</span><div class="sm mut">mês aberto</div>` : '<span class="mut">—</span>'}</td><td class="hide-m sm mut">${x.compras.map(c => esc(c.oque)).join(' · ') || '—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Ninguém usou o cartão ainda (.cartaocredito)</div>'}</div></div>
    <div class="box mt"><div class="hd" style="gap:10px"><h2>Empréstimos entre jogadores</h2><div class="seg" id="crF"><button data-f="aberto" class="on">Abertos</button><button data-f="pago">Pagos</button><button data-f="calote">Calote</button><button data-f="">Todos</button></div></div><div class="bd" style="overflow-x:auto" id="crT"></div></div>
    <div class="box mt"><div class="hd"><h2>Ajustes</h2></div><div class="grid c2" style="gap:0 var(--gap)"><div>${cfgCampos(D.cfg, D.padrao, [['cartaoBase', 'Limite base do cartão'], ['cartaoPorScore', 'Limite extra por ponto de score'], ['cartaoPatrimonioPct', 'Limite extra: % do patrimônio'], ['cartaoMax', 'Limite máximo'], ['cartaoTaxaSaquePct', 'Taxa do saque no crédito (%)'], ['cartaoJurosAtrasoPct', 'Juros da fatura atrasada (%)']].filter(x => x[0] in D.padrao), 'data-cr')}</div><div>${cfgCampos(D.cfg, D.padrao, [['p2pMinimo', 'Empréstimo P2P mínimo'], ['p2pJurosMax', 'Juros máximo no P2P (% no prazo)'], ['p2pDiasMax', 'Prazo máximo do P2P (dias)']].filter(x => x[0] in D.padrao), 'data-cr')}</div></div></div>`;
    ligarPessoas(C());
    const tab = () => { const l = D.contratos.filter(c => !fC || c.status === fC); $('#crT').innerHTML = l.length ? `<table class="tbl"><thead><tr><th>Contrato</th><th>Quem emprestou → quem deve</th><th class="ecoTR">Valor</th><th class="ecoTR">Devolver</th><th>Prazo</th><th>Situação</th></tr></thead><tbody>${l.map(c => `<tr><td class="num">${esc(c.id)}</td><td><b>${esc(c.credorNome)}</b> → <b>${esc(c.devedorNome)}</b></td><td class="ecoTR num">${abv(c.valor)}</td><td class="ecoTR num">${abv(c.total)}${c.pago ? `<div class="sm mut">pagou ${abv(c.pago)}</div>` : ''}</td><td class="sm">${dataBR(c.vence)}</td><td>${c.status === 'aberto' ? (c.vence < Date.now() ? tag('vencido', 'bad') : tag('aberto', 'warn')) : c.status === 'pago' ? tag('pago', 'ok') : tag(esc(c.status), 'bad')}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nenhum</div>'; };
    tab();
    $$('#crF button').forEach(b => b.onclick = () => { fC = b.dataset.f; $$('#crF button').forEach(x => x.classList.toggle('on', x === b)); tab(); });
    ligarCfg('data-cr', (chave, valor) => api('/api/eco/social/acao', { acao: 'config', chave, valor })); PEND_DEPOIS = () => credito();
  };

  /* ================= SOCIAL: cofres, vaquinhas, leilões ================= */
  const cidade = () => semPulo(C(), cidade_);
  const cidade_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/cidade'); const at = D.atual;
    C().innerHTML = `<div class="grid c2" style="align-items:start">
      <div class="box"><div class="hd"><h2>Eventos da cidade</h2><span class="sub">${at ? `agora: ${esc(at.emoji + ' ' + at.nome)} até ${new Date(at.ate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'nenhum evento agora'}</span><div class="grow"></div>${at ? '<button class="btn sm" id="cdEnc">Encerrar</button>' : ''}</div><div class="list">${D.eventos.map(e => `<div class="it"><span class="nic ac">${esc(e.emoji)}</span><div class="t"><b>${esc(e.nome)}</b><span>${esc(e.texto)} · ${e.horas}h</span></div><button class="btn sm" data-ev="${esc(e.k)}">Começar</button></div>`).join('')}</div></div>
      <div class="col">
        <div class="box"><div class="hd"><h2>Ajuste com um clique</h2></div><div class="bd col" style="gap:10px"><div class="sm mut">Mexe de uma vez em salários, prêmios, preço dos cursos e juros. Dá para desfazer apertando o outro botão ou no Editor.</div><div class="row" style="gap:8px"><button class="btn bad" data-aj="dificil">Economia mais difícil</button><button class="btn pri" data-aj="facil">Economia mais fácil</button></div></div></div>
        <div class="box"><div class="hd"><h2>Alertas para você</h2><span class="sub">também chegam no seu privado</span></div><div class="list" style="max-height:280px;overflow:auto">${D.alertas.map(a => `<div class="it"><span class="nic bad">${ic('alerta')}</span><div class="t"><b style="white-space:normal">${esc(a.txt)}</b><span>${dataBR(a.t)}</span></div></div>`).join('') || '<div class="empty">Nenhum alerta. Tudo tranquilo.</div>'}</div></div>
      </div></div>
    <div class="grid c3 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Campeonato entre grupos</h2><span class="sub">PIB do mês</span></div><div class="bd"><div id="cdCamp"></div></div></div>
      <div class="box"><div class="hd"><h2>Prefeituras</h2></div><div class="list">${D.prefeitos.map(p => `<div class="it"><div class="t"><b>${esc(p.grupo)}</b><span>${p.prefeito ? `prefeito ${esc(p.prefeito)}` : 'sem prefeito'} · imposto ${String(p.imposto).replace('.', ',')}% · ${p.votos} voto(s) no mês</span></div><b class="num">${abv(p.arrecadado)}</b></div>`).join('') || '<div class="empty">Nenhuma eleição ainda.<br><span class="sm">No grupo: .votarprefeito @pessoa</span></div>'}</div></div>
      <div class="box"><div class="hd"><h2>Leilões de empresas</h2></div><div class="list">${D.leiloes.map(l => `<div class="it" style="flex-direction:column;align-items:stretch;gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b class="ell">${esc(l.empresa)}</b><b class="num">${abv(l.maior || l.minimo)}</b></div><span class="sm mut">de ${esc(l.dono)} · ${esc(l.motivo)} · termina ${dataBR(l.fim)}</span><div class="row" style="gap:6px"><button class="btn sm" data-lf="${esc(l.donoId)}">Fechar agora</button><button class="btn sm ghost" data-lc="${esc(l.donoId)}">Cancelar</button></div></div>`).join('') || '<div class="empty">Nenhum leilão.</div>'}</div></div>
    </div>
    <div class="box mt"><div class="hd"><h2>Ajustes da cidade</h2></div><div class="grid c2" style="gap:0 var(--gap)"><div>${cfgCampos(D.cfg, D.padrao, [['sinistros', 'Imprevistos nas empresas (assalto, incêndio...)'], ['chanceSinistroHora', 'Chance de imprevisto por hora (%)'], ['chanceRoubo', 'Chance de um roubo dar certo (%)'], ['premioCampeonato', 'Prêmio do campeonato por pessoa'], ['premioTrofeu', 'Multiplicador dos prêmios dos troféus']], 'data-cd')}</div><div>${cfgCampos(D.cfg, D.padrao, [['alertas', 'Me avisar de coisas estranhas no privado'], ['alertaGanho', 'Avisar quando alguém ganhar mais que isso em 1 hora'], ['alertaTesouroMin', 'Avisar quando o tesouro ficar abaixo de']], 'data-cd')}</div></div></div>`;
    GF.barrasH($('#cdCamp'), { itens: D.campeonato.slice(0, 10).map(g => ({ nome: g.nome, sub: `${g.ativos} pessoa(s)`, v: g.pib })), vazioTxt: 'Ninguém pontuou neste mês.' });
    $$('[data-ev]').forEach(b => b.onclick = async () => { if (!(await confirma('Começar o evento?', 'Os grupos com RPG recebem o aviso.', { ok: 'Começar' }))) return; await faz(() => api('/api/eco/cidade/acao', { acao: 'evento', tipo: b.dataset.ev }), r => r.msg); cidade(); });
    $('#cdEnc') && ($('#cdEnc').onclick = async () => { await faz(() => api('/api/eco/cidade/acao', { acao: 'encerrarEvento' }), r => r.msg); cidade(); });
    $$('[data-aj]').forEach(b => b.onclick = async () => { if (!(await confirma(b.textContent + '?', b.dataset.aj === 'dificil' ? 'Salários e prêmios −15%, cursos e juros mais caros.' : 'Salários e prêmios +15%, cursos e juros mais baratos.', { ok: 'Aplicar' }))) return; await faz(() => api('/api/eco/ajuste', { modo: b.dataset.aj }), r => r.msg); });
    $$('[data-lf]').forEach(b => b.onclick = async () => { await faz(() => api('/api/eco/cidade/acao', { acao: 'leilaoFechar', donoId: b.dataset.lf }), r => r.msg); cidade(); });
    $$('[data-lc]').forEach(b => b.onclick = async () => { if (!(await confirma('Cancelar o leilão?', 'O maior lance é devolvido e a empresa fica com o dono.', { ok: 'Cancelar leilão', perigo: true }))) return; await faz(() => api('/api/eco/cidade/acao', { acao: 'leilaoCancelar', donoId: b.dataset.lc }), r => r.msg); cidade(); });
    ligarCfg('data-cd', (chave, valor) => api('/api/eco/cidade/acao', { acao: 'config', chave, valor })); PEND_DEPOIS = () => cidade();
  };
  const mapa = () => semPulo(C(), mapa_);
  const mapa_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/mapa'); const l = D.imperios;
    const chip = (t, cor = 'var(--s3)') => `<span style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;background:${cor};font-size:12.5px;margin:0 6px 6px 0">${t}</span>`;
    C().innerHTML = `<div class="box"><div class="hd"><h2>Quem controla mais dinheiro</h2><span class="sub">empresa + depósitos do banco + imóveis</span></div><div class="bd"><div id="mpTop"></div></div></div>
    <div class="grid c2 mt" style="align-items:start">${l.map(x => `<div class="box"><div class="hd">${avatar(x.dono, null, 34)}<div style="min-width:0"><h2 class="ell">${esc(x.dono)}</h2><span class="sub">controla ${abv(x.controla)} · patrimônio ${abv(x.patrimonio)}</span></div></div><div class="bd">
      ${x.empresa ? `<div style="margin-bottom:10px"><b>${esc(x.empresa.emoji || '')} ${esc(x.empresa.nome)}</b> <span class="sm mut">${esc(x.empresa.tipo || '')} · nível ${x.empresa.nivel} · ${abv(x.empresa.lucroHora)}/h${x.empresa.franquias ? ` · ${x.empresa.franquias} franquia(s)` : ''}</span></div>` : ''}
      ${x.funcionarios.length ? `<div class="sm mut" style="margin:6px 0">👔 Funcionários</div>${x.funcionarios.map(n => chip(esc(n))).join('')}` : ''}
      ${x.socios.length ? `<div class="sm mut" style="margin:6px 0">📈 Sócios (cotas)</div>${x.socios.map(s => chip(`${esc(s.nome)} · ${s.q}`, 'rgba(51,140,237,.18)')).join('')}` : ''}
      ${x.nClientes ? `<div class="sm mut" style="margin:6px 0">🏦 Clientes do banco (${x.nClientes})</div>${x.clientes.slice(0, 12).map(c => chip(`${esc(c.nome)} · ${abv(c.v)}`, 'rgba(0,168,136,.18)')).join('')}` : ''}
      ${x.fornece.length ? `<div class="sm mut" style="margin:6px 0">🚚 Fornece para</div>${x.fornece.map(n => chip(esc(n), 'rgba(210,142,5,.18)')).join('')}` : ''}
      ${x.imoveis ? `<div class="sm mut" style="margin:6px 0">🏠 ${x.imoveis} imóvel(is)${x.inquilinos.length ? ' · alugados para' : ''}</div>${x.inquilinos.map(n => chip(esc(n), 'rgba(152,135,239,.2)')).join('')}` : ''}
    </div></div>`).join('') || '<div class="box empty">Ninguém tem empresa ou imóvel ainda.</div>'}</div>`;
    GF.barrasH($('#mpTop'), { itens: l.slice(0, 10).map(x => ({ nome: x.dono, sub: x.empresa ? x.empresa.nome : '', v: x.controla })) });
  };
  /* ================= ASTABANK: o banco central ================= */
  let AB_DIAS = 30;
  const astabank = () => semPulo(C(), astabank_);
  const astabank_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/astabank?dias=' + AB_DIAS); const R = D.resumo, cf = D.cfg;
    const devendo = D.empresas.filter(x => x.devendo > 0);
    const campoN = (fonte, k, n, dica = '') => { const P = fonte === 'eco' ? cf.ecoP : fonte === 'emp' ? cf.empP : fonte === 'imp' ? cf.impP : cf.appP; const c = fonte === 'eco' ? cf.eco : fonte === 'emp' ? cf.emp : fonte === 'imp' ? cf.imp : cf.app; return typeof P[k] === 'boolean' ? `<label class="op"><div class="t"><b>${n}</b>${dica ? `<span>${dica}</span>` : ''}</div>${sw(`data-ab="${fonte}:${k}"`, c[k])}</label>` : `<div class="op" style="cursor:default"><div class="t"><b>${n}</b>${dica ? `<span>${dica}</span>` : ''}</div><input class="inp num" data-abv="${fonte}:${k}" value="${esc(String(c[k] ?? '').replace('.', ','))}" style="width:130px;height:36px"></div>`; };
    C().innerHTML = `
    <div class="nota"><div class="mut">No cofre do ASTABANK</div><div class="big num">${abv(D.cofre)}</div><div class="mut">Nos últimos ${D.dias} dias entrou <b style="color:var(--ok)">${abv(R.entrou)}</b> e saiu <b style="color:var(--bad)">${abv(R.saiu)}</b>.</div></div>
    <div class="reg" style="margin-top:24px">${[['Nas contas dos clientes', abv(D.contas), `${N(D.clientes)} cliente(s)`], ['Nas carteiras', abv(D.carteiras), 'fora do banco'], ['Dívidas a receber', abv(D.dividas), `${N(D.devedores)} devedor(es)`], ['Imposto de empresas', abv(D.impEmp.arrecadado), `${devendo.length} devendo agora`]].map(([a, b, c]) => `<div><div class="l">${a}</div><div class="v num">${b}</div><div class="s">${c}</div></div>`).join('')}</div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Cofre ao longo do tempo</h2></div><div class="bd"><div id="abG"></div></div></div>
      <div class="box"><div class="hd"><h2>Ações do banco central</h2></div><div class="bd col" style="gap:12px">
        <div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="abV" placeholder="valor: 10 milhões, 2 bi…"><button class="btn pri" id="abIn">Injetar</button><button class="btn" id="abOut">Retirar</button></div>
        <div class="sm mut">Injetar cria dinheiro no cofre; retirar tira (fica registrado).</div>
        <div class="lb" style="margin-top:4px">Inflação · índice ${Number(D.indice || 1).toFixed(3).replace('.', ',')}${cf.eco.inflacao ? '' : ' (congelada)'}</div>
        <div class="row" style="gap:8px;flex-wrap:wrap">${[5, 10, 25].map(n => `<button class="btn sm" data-abi="${n}">Baixar ${n}%</button>`).join('')}<button class="btn sm" data-abi="-10">Subir 10%</button><button class="btn sm ghost" data-abi="zerar">Índice 1</button><button class="btn sm ghost" id="abCg">${cf.eco.inflacao ? '🧊 Congelar' : '🔥 Ligar'}</button></div>
        <div class="sm mut">Baixar deixa loja, cursos, empresas e robôs mais baratos. A inflação automática continua a partir do novo valor.</div>
        <button class="btn" id="abCob">Cobrar o imposto de todas as empresas agora${devendo.length ? ` (${devendo.length} devendo)` : ''}</button>
        <div class="sm mut">Tira do caixa da empresa e, se faltar, da carteira do dono. O resto continua devendo.</div>
        <a class="btn pri" href="#economia/iabanco">Deixar a IA administrar</a>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="#economia/impostos">Imposto das pessoas</a><a class="btn sm" href="#economia/emprestimos">Empréstimos</a><a class="btn sm" href="#economia/dividas">Dívidas</a><a class="btn sm" href="#economia/central">Ajustes gerais</a><a class="btn sm" href="#economia/tesouro">Tesouro detalhado</a></div>
      </div></div>
    </div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>De onde vem o dinheiro</h2><div class="seg" id="abD" style="margin-left:auto">${[7, 30, 90].map(d => `<button data-d="${d}" class="${AB_DIAS === d ? 'on' : ''}">${d} dias</button>`).join('')}</div></div><div class="bd"><div id="abE"></div></div></div>
      <div class="box"><div class="hd"><h2>Para onde vai</h2></div><div class="bd"><div id="abS"></div></div></div>
    </div>
    <div class="box mt"><div class="hd"><h2>Impostos das empresas</h2><span class="sub">todas pagam ao ASTABANK: ${String(cf.emp.impostoEmpresaPct).replace('.', ',')}% do lucro (bancos ${String(cf.emp.impostoBancoPct).replace('.', ',')}%) + alvará de ${String(cf.emp.alvaraDiaPct).replace('.', ',')}% do valor por dia</span></div><div class="bd" style="overflow-x:auto">${D.empresas.length ? `<table class="tbl"><thead><tr><th>Empresa</th><th class="hide-m">Dono</th><th class="ecoTR">Já pagou</th><th class="ecoTR">Devendo</th><th></th></tr></thead><tbody>${D.empresas.slice(0, 40).map(x => `<tr><td>${esc(x.emoji || '🏢')} <b>${esc(x.nome)}</b> <span class="sm mut">nv ${x.nivel} · ${String(x.aliquota).replace('.', ',')}%</span></td><td class="hide-m">${esc(x.dono)}</td><td class="ecoTR num">${abv(x.pago)}</td><td class="ecoTR num" style="color:${x.devendo > 0 ? 'var(--bad)' : ''}">${x.devendo > 0 ? abv(x.devendo) : '—'}</td><td style="white-space:nowrap">${x.devendo > 0 ? `<button class="btn sm" data-abc="${esc(x.id)}">Cobrar</button><button class="btn sm ghost" data-abp="${esc(x.id)}">Perdoar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nenhuma empresa ainda.</div>'}</div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Maiores correntistas</h2><span class="sub">dinheiro guardado no ASTABANK</span></div><div class="bd"><div id="abC"></div></div></div>
      <div class="box"><div class="hd"><h2>Bancos supervisionados</h2><span class="sub">bancos de jogadores</span></div>${D.bancos.length ? `<div class="bd" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Banco</th><th class="ecoTR">Depósitos</th><th class="ecoTR">Caixa</th><th class="ecoTR">Juros</th><th class="ecoTR">Cartões</th></tr></thead><tbody>${D.bancos.map(b => `<tr><td><b>${esc(b.nome)}</b><div class="sm mut">${esc(b.dono)} · ${b.clientes} cliente(s) · FGC pago ${abv(b.fgcPago)}${b.semLiquidez ? ' · <span style="color:var(--bad)">sem liquidez</span>' : ''}</div></td><td class="ecoTR num">${abv(b.depositos)}<div class="sm mut">de ${abv(b.capacidade)}</div></td><td class="ecoTR num">${abv(b.caixa)}<div class="sm mut">emprestado ${abv(b.emprestado)}</div></td><td class="ecoTR num">${String(b.juros).replace('.', ',')}%</td><td class="ecoTR num">${b.cartoes?.n ? `${b.cartoes.n} · ${abv(b.cartoes.usado)}<div class="sm mut">de ${abv(b.cartoes.limites)}${b.cartoes.atrasados ? ` · <span style="color:var(--bad)">${b.cartoes.atrasados} atrasado(s)</span>` : ''}</div>` : `<span class="sm mut">${b.cartoesAtivos ? 'ligado' : '—'}</span>`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhum banco de jogador.</div>'}</div>
    </div>
    <div class="box mt"><div class="hd"><h2>Taxas e juros do ASTABANK</h2><span class="sub">mude e toque em Salvar na barra de baixo</span></div><div class="grid c2" style="gap:0 var(--gap)"><div>
      ${campoN('app', 'taxaPixPct', 'Taxa do Pix pela carteira (%)')}${campoN('app', 'taxaPixBancoPct', 'Taxa do Pix pelo banco (%)')}${campoN('app', 'cobrancaHoras', 'Cobranças valem por (horas)')}${campoN('app', 'maxChaves', 'Máximo de chaves Pix por pessoa')}
      ${campoN('eco', 'jurosDia', 'Juros do empréstimo (% ao dia)')}${campoN('eco', 'multaAtrasoPct', 'Multa ao negativar (%)')}${campoN('eco', 'taxaInvestPct', 'Taxa da bolsa (%)')}
    </div><div>
      ${campoN('emp', 'impostoLigado', 'Empresas pagam imposto')}${campoN('emp', 'impostoEmpresaPct', 'Imposto sobre o lucro das empresas (%)')}${campoN('emp', 'impostoBancoPct', 'Imposto sobre o lucro dos bancos (%)')}${campoN('emp', 'alvaraDiaPct', 'Alvará: % do valor da empresa por dia')}
      ${campoN('emp', 'taxaDivulgarBase', 'Divulgar vagas em todos os grupos: taxa fixa')}${campoN('emp', 'taxaDivulgarGrupo', 'Divulgar vagas: + por grupo')}${campoN('emp', 'divulgarHoras', 'Divulgar vagas: intervalo (horas)')}${campoN('emp', 'fgcTaxaDiaPct', 'FGC: % por dia que os bancos pagam')}
    </div></div></div>`;
    const g = $('#abG'); g.innerHTML = D.serie.length > 1 ? grafM([D.serie.map(p => p[1])], { h: 220, W: largura(g), cores: ['var(--ac)'], min0: false }) : '<div class="empty">O gráfico aparece com o tempo.</div>';
    const ent = R.porTipo.filter(x => x.entrou > 0), sai = R.porTipo.filter(x => x.saiu > 0);
    if (ent.length) GF.barrasH($('#abE'), { itens: ent.map(x => ({ nome: x.nome || x.tipo, sub: `${N(x.n)} vez(es)`, v: x.entrou })), fmt: abv }); else $('#abE').innerHTML = '<div class="empty">Nada entrou nesse período.</div>';
    if (sai.length) GF.barrasH($('#abS'), { itens: sai.map(x => ({ nome: x.nome || x.tipo, sub: `${N(x.n)} vez(es)`, v: x.saiu, cor: 'var(--bad)' })), fmt: abv }); else $('#abS').innerHTML = '<div class="empty">Nada saiu nesse período.</div>';
    if (D.correntistas.length) GF.barrasH($('#abC'), { itens: D.correntistas.map(x => ({ nome: x.nome, sub: `score ${x.score}`, v: x.banco })), fmt: abv }); else $('#abC').innerHTML = '<div class="empty">Ninguém guardou dinheiro ainda.</div>';
    $$('#abD [data-d]').forEach(b => b.onclick = () => { AB_DIAS = Number(b.dataset.d); astabank(); });
    const acao = async (acao, extra = {}) => { await faz(() => api('/api/astabank/acao', { acao, ...extra }), r => r.msg).catch(() => null); astabank(); };
    $('#abIn').onclick = () => { const v = $('#abV').value.trim(); if (!v) return toast('Diga o valor', 'erro'); acao('injetar', { valor: v }); };
    $('#abOut').onclick = () => { const v = $('#abV').value.trim(); if (!v) return toast('Diga o valor', 'erro'); acao('retirar', { valor: v }); };
    $$('[data-abi]').forEach(b => b.onclick = async () => { const v = b.dataset.abi; if (!(await confirma(v === 'zerar' ? 'Voltar ao índice 1?' : Number(v) > 0 ? `Baixar a inflação ${v}%?` : 'Subir a inflação 10%?', 'Os preços do bot mudam na hora (loja, cursos, empresas, robôs).', { ok: 'Confirmar' }))) return; acao('inflacao', v === 'zerar' ? { zerar: true } : { valor: v }); });
    $('#abCg').onclick = async () => { await api('/api/eco/config', { chave: 'inflacao', valor: !cf.eco.inflacao }).catch(e => toast(esc(e.message), 'erro')); toast(cf.eco.inflacao ? 'Inflação congelada' : 'Inflação ligada'); astabank(); };
    $('#abCob').onclick = async () => { if (!(await confirma('Cobrar todas as empresas?', 'O imposto atrasado sai do caixa de cada empresa e, se faltar, da carteira do dono.', { ok: 'Cobrar agora' }))) return; acao('cobrarEmpresas'); };
    $$('[data-abc]').forEach(b => b.onclick = () => acao('cobrarEmpresa', { id: b.dataset.abc }));
    $$('[data-abp]').forEach(b => b.onclick = () => acao('perdoarEmpresa', { id: b.dataset.abp }));
    const salvar = (fonte, k, v) => fonte === 'app' ? api('/api/astabank/config', { chave: k, valor: v }) : fonte === 'emp' ? api('/api/eco/empresas/config', { chave: k, valor: v }) : api('/api/eco/config', { chave: k, valor: v });
    $$('[data-ab]').forEach(i => i.onchange = () => { const [f, k] = i.dataset.ab.split(':'); pend('ab:' + i.dataset.ab, () => salvar(f, k, i.checked), i.closest('.op') || i); });
    $$('[data-abv]').forEach(i => i.oninput = () => { const [f, k] = i.dataset.abv.split(':'); pend('ab:' + i.dataset.abv, () => salvar(f, k, i.value), i); });
    PEND_DEPOIS = () => astabank();
  };
  const iabanco = () => semPulo(C(), iabanco_);
  const iabanco_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/astabank/ia'); const cf = D.cfg, st = D.stats;
    const cont = (t) => { const x = Math.max(0, Math.round((t - Date.now()) / 1000)); return x < 1 ? 'agora' : x < 3600 ? `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}` : `${Math.floor(x / 3600)} h ${Math.floor(x % 3600 / 60)} min`; };
    const agIA = (D) => (D.agenda || []).map(a => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(a.n)}</span><span class="sm num">${cont(a.t)}</span></div>`).join('') || '<div class="empty">Tudo desligado.</div>';
    clearInterval(window.__iaT); window.__iaT = setInterval(async () => { if (!$('#iaAg')) return clearInterval(window.__iaT); if (document.hidden) return; try { const N2 = await api('/api/astabank/ia'); for (const [id, f] of [['iaAg', agIA], ['iaLog', logIA]]) { const el = $('#' + id), h = f(N2); if (el && el.innerHTML !== h) el.innerHTML = h; } } catch { } }, 1000);
    const logIA = (D) => D.log.length ? D.log.map(([t, x, tp]) => `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start"><span class="sm mut" style="min-width:86px">${hm(t)}</span><span class="bdg" style="min-width:74px;text-align:center">${(TIPOS[tp] || TIPOS.info)[1]}</span><span style="flex:1">${esc(x)}</span></div>`).join('') : '<div class="empty">Ainda nada. Ligue a IA ou toque em Rodar agora.</div>'
    const hm = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const cor = Math.abs(D.difPct) <= cf.faixaPct ? 'var(--ok)' : D.difPct > 0 ? 'var(--bad)' : 'var(--warn)';
    const TIPOS = { bolsa: ['📈', 'Bolsa'], inflacao: ['🔥', 'Inflação'], cofre: ['🏦', 'Cofre'], imposto: ['🧾', 'Impostos'], socorro: ['🛟', 'Socorro'], info: ['•', 'Outros'] };
    const liga = (k) => { const C0 = D.campos[k]; return `<label class="op"><span class="t">${esc(C0[1])}</span>${sw(`data-iab="${k}"`, cf[k])}</label>`; };
    const num = (k) => { const C0 = D.campos[k]; return `<label class="op" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)"><span class="sm">${esc(C0[1])}</span><input class="inp" style="max-width:140px" data-iabv="${k}" value="${k === 'reserva' || k.startsWith('estimulo') ? qtdAbv(cf[k]) : String(cf[k]).replace('.', ',')}"></label>`; };
    C().innerHTML = `
    <div class="agora"><p>${D.ligado ? `A IA está <b>ligada</b> e acompanha tudo a cada segundo. <span id="iaUlt">${D.ult.rodada ? 'Última checagem: ' + new Date(D.ult.rodada).toLocaleTimeString('pt-BR') : ''}</span>` : 'A IA está <b>desligada</b>. Ligada, ela cuida do cofre, da inflação, dos juros e dos impostos sozinha.'}</p><div class="row"><button class="btn ${D.ligado ? '' : 'pri'}" id="iaLiga">${D.ligado ? 'Desligar a IA' : 'Ligar a IA'}</button><button class="btn" id="iaAgora">Rodar agora</button></div></div>
    <div class="reg">${[
        ['Cofre', abv(D.cofre), 'dinheiro livre'], ['Reserva', abv(D.reserva), `${String(cf.reservaPct).replace('.', ',')}% de todo o dinheiro do bot`],
        ['Índice de preços', Number(D.indice).toFixed(3).replace('.', ','), `meta ${String(D.meta).replace('.', ',')}, <b style="color:${cor}">${D.difPct >= 0 ? '+' : ''}${D.difPct.toFixed(1).replace('.', ',')}%</b>`],
        ['Juros', String(D.juros).replace('.', ',') + '% ao dia', `entre ${cf.jurosMin}% e ${cf.jurosMax}%`]
      ].map(([a, b, c]) => `<div><div class="l">${a}</div><div class="v num">${b}</div><div class="s">${c}</div></div>`).join('')}</div>
    <div class="reg" style="border-top:0">${[['Impostos coletados', abv((st.impostos || 0) + (st.empresas || 0)), `pessoas ${abv(st.impostos || 0)}, empresas ${abv(st.empresas || 0)}`], ['Moeda emitida', abv(st.emitido || 0), 'para repor a reserva'], ['Consertos da guardiã', N(st.consertos || 0), 'nunca tira dinheiro de ninguém'], ['Dinheiro no bot', abv(D.massa || 0), 'carteiras, bancos, poupança e robôs']].map(([a, b2, c]) => `<div><div class="l">${a}</div><div class="v num">${b2}</div><div class="s">${c}</div></div>`).join('')}</div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>O que a IA está fazendo</h2><span class="sub">ao vivo</span></div><div class="bd" id="iaLog" style="max-height:520px;overflow:auto">${logIA(D)}</div></div>
      <div class="col" style="gap:var(--gap)">
        <div class="box"><div class="hd"><h2>Cotas de empresas do cofre</h2><span class="sub">os dividendos vão para o cofre</span></div><div class="bd">${D.cotasEmpresas.length ? D.cotasEmpresas.map(c => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(c.nome)}</span><span class="sm">${N(c.qtd)} cota(s) · ${abv(c.valor)}</span></div>`).join('') : '<div class="empty">Nenhuma.</div>'}</div></div>
        <div class="box"><div class="hd"><h2>Próximas tarefas</h2><span class="sub">atualiza a cada segundo</span></div><div class="bd" id="iaAg">${agIA(D)}</div></div>
        <div class="box"><div class="bd sm mut">A IA confere tudo (contas, bancos de jogadores, empresas, robôs, gestores e bolsa) e nunca tira dinheiro de ninguém: só conserta valor quebrado, devolve dinheiro preso e cobre buracos com o cofre. Ela não compra nada na bolsa.</div></div>
      </div>
    </div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>O que ela faz</h2><span class="sub">liga e desliga cada função</span></div><div class="bd">${['guardia', 'bancosJog', 'robosGest', 'bolsa', 'inflacao', 'selic', 'emitir', 'impostos', 'empresas', 'debito', 'regularDividas', 'taxas', 'credito', 'estimulo', 'relatorio'].map(liga).join('')}</div></div>
      <div class="box"><div class="hd"><h2>Ajustes</h2><span class="sub">mude e toque em Salvar na barra de baixo</span></div><div class="bd">${['metaIndice', 'faixaPct', 'passoPct', 'jurosMin', 'jurosMax', 'reservaPct', 'reserva', 'impostosHora', 'estimuloValor', 'estimuloLimite', 'pixMin', 'pixMax', 'relatorioHora'].map(num).join('')}</div></div>
    </div>`;
    const ia = async (acao, extra = {}) => { await faz(() => api('/api/astabank/ia', { acao, ...extra }), r => r.msg).catch(() => null); iabanco(); };
    $('#iaLiga').onclick = () => ia(D.ligado ? 'desligar' : 'ligar');
    $('#iaAgora').onclick = () => ia('agora');
    $$('[data-iab]').forEach(i => i.onchange = () => ia('config', { campos: { [i.dataset.iab]: i.checked } }));
    $$('[data-iabv]').forEach(i => i.oninput = () => pend('iab:' + i.dataset.iabv, () => api('/api/astabank/ia', { acao: 'config', campos: { [i.dataset.iabv]: i.value } }), i));
    PEND_DEPOIS = () => iabanco();
    clearInterval(window.__iaT); window.__iaT = setInterval(async () => { if (!$('#iaLog')) return clearInterval(window.__iaT); if (document.hidden || PEND.size || ocupado() || $('.ov')) return; try { const N2 = await api('/api/astabank/ia'); const u = $('#iaUlt'); if (u && N2.ult.rodada) u.textContent = 'Última checagem: ' + new Date(N2.ult.rodada).toLocaleTimeString('pt-BR'); if ((N2.log[0] || [])[0] !== (D.log[0] || [])[0] || Math.round(N2.cofre) !== Math.round(D.cofre)) { REDESENHO = true; const y = scrollY; await iabanco(); REDESENHO = false; scrollTo(0, y); } } catch { } }, 2000);
  };
  const robos = () => semPulo(C(), robos_);
  const robos_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/robos'); clearInterval(window.__rbvT);
    const dt = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const pct = (v) => String(Math.round(v * 100) / 100).replace('.', ',') + '%';
    const st = (x) => !x.ativo ? ' <span class="sm mut">(vencido)</span>' : x.ligado === false ? ' <span class="sm mut">(pausado)</span>' : x.presente ? ' <span class="sm mut">(presente)</span>' : '';
    const bts = (x, t) => `<td style="white-space:nowrap"><button class="btn sm ghost" data-pa="estender" data-pt="${t}" data-pi="${esc(x.id)}">+7 dias</button>${x.ativo ? `<button class="btn sm ghost" data-pa="${x.ligado === false ? 'ligar' : 'pausar'}" data-pt="${t}" data-pi="${esc(x.id)}">${x.ligado === false ? 'Ligar' : 'Pausar'}</button><button class="btn sm ghost" data-pa="tirar" data-pt="${t}" data-pi="${esc(x.id)}" style="color:var(--bad)">Encerrar</button>` : ''}</td>`;
    const tabR = (D) => `${D.robos.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Pessoa</th><th>Plano</th><th>Aplicado</th><th>Rendeu hoje</th><th>Rendeu no total</th><th>Até</th><th></th></tr></thead><tbody>${D.robos.map(r => `<tr><td><b>${esc(r.nome)}</b></td><td>${esc(r.planoNome)}${st(r)}</td><td class="num">${abv(r.aplicado)}</td><td class="num" style="color:var(--ok)">+${abv(r.hoje)}</td><td class="num" style="color:var(--ok)">+${abv(r.rendeu)}</td><td>${dt(r.ate)}</td>${bts(r, 'robo')}</tr>`).join('')}</tbody></table></div>` : '<div class="empty">Ninguém contratou ainda. No WhatsApp: <b>.robo</b></div>'}`, tabG = (D) => `${D.gestores.length ? `<div style="overflow:auto"><table class="tbl"><thead><tr><th>Dono</th><th>Plano</th><th>Empresas</th><th>Lucro coletado</th><th>Até</th><th></th></tr></thead><tbody>${D.gestores.map(g => `<tr><td><b>${esc(g.nome)}</b></td><td>${esc(g.planoNome)}${st(g)}</td><td class="num">${N(g.empresas)}</td><td class="num">${abv(g.coletado)}</td><td>${dt(g.ate)}</td>${bts(g, 'gestor')}</tr>`).join('')}</tbody></table></div>` : '<div class="empty">Ninguém contratou ainda. No WhatsApp: <b>.gestor</b></div>'}`;
    const kpisR = (D) => { const T = D.totais; return `<div class="grid c4">${K_('Robôs ativos', 'robot', N(T.robos), `${N(D.robos.length)} no total`)}${K_('Aplicado nos robôs', 'coins', abv(T.aplicado), `rende ~${abv(T.porDia)} por dia`)}${K_('Rendeu hoje', 'chart-line-up', abv(T.rendeuHoje), `humor da bolsa ${Math.round(D.humor.v * 100)}%`)}${K_('Gestores ativos', 'building', N(T.gestores), `${N(D.gestores.length)} no total`)}</div>`; };
    C().innerHTML = `<div id="rbKpi">${kpisR(D)}</div>
    <div class="box mt"><div class="hd">${fi('gift')}<h2>Dar robô ou gestor de presente</h2><span class="sub">sem cobrar da pessoa · sem aviso, ela vê no .robo / .gestor</span></div><div class="bd"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end">
      <div><label class="lb">Para quem</label><select class="inp" id="prA" style="width:auto"><option value="uma">Uma pessoa</option><option value="lista">Várias pessoas</option><option value="todos">Todo mundo</option><option value="comEmpresa">Todos que têm empresa</option><option value="semPlano">Quem ainda não tem esse plano</option><option value="grupo">Todos de um grupo</option></select></div>
      <div id="prGw" style="display:none"><label class="lb">Grupo</label><select class="inp" id="prG" style="width:auto;max-width:260px"><option value="">carregando…</option></select></div>
      <div style="flex:1;min-width:220px;position:relative" id="prPw"><label class="lb" id="prPl">Pessoa</label><input class="inp" id="prP" placeholder="Nome ou número (com DDD)" autocomplete="off"></div>
      <div><label class="lb">O quê</label><select class="inp" id="prT" style="width:auto"><option value="robo">Robô investidor</option><option value="gestor">Gestor de empresa</option><option value="total">Piloto Total (os dois)</option></select></div>
      <div><label class="lb">Plano</label><select class="inp" id="prM" style="width:auto"></select></div>
      <div><label class="lb">Dias</label><input class="inp num" id="prD" value="7" style="width:80px"></div>
      <div class="row" style="gap:6px">${[7, 30, 365].map(d => `<button class="btn sm ghost" data-prd="${d}">${d === 365 ? '1 ano' : d + ' dias'}</button>`).join('')}</div>
      <button class="btn pri" id="prOk">${ic('gift')}Dar presente</button></div>
      <div id="prV" class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"></div>
      <div class="sm mut" style="margin-top:8px">Se a pessoa já tem o mesmo plano, os dias são somados. O gestor só vai para quem tem empresa (os outros são pulados). Ninguém é avisado: cada um descobre quando usar .robo ou .gestor.</div></div></div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd">${fi('settings-sliders')}<h2>Ajustes</h2></div>
        <label class="op"><div class="t"><b>Robôs e gestores ligados</b><span>desligado: ninguém contrata e nada roda</span></div>${sw('data-rb="ligado"', D.cfg.ligado)}</label>
        <label class="op"><div class="t"><b>Rendimento sai do cofre</b><span>o rendimento dos robôs sai do cofre do ASTABANK. Desligado: é dinheiro novo</span></div>${sw('data-rb="pagarDoCofre"', D.cfg.pagarDoCofre)}</label>
        <label class="op"><div class="t"><b>Mensagens no privado</b><span>só o aviso de quando o plano acaba</span></div>${sw('data-rb="pvRobos"', D.cfg.pvRobos)}</label>
        <div class="op" style="cursor:default"><div class="t"><b>Multiplicador de preço</b><span>1 = normal · 2 = dobro · 0,5 = metade</span></div><input class="inp num" style="width:90px" data-rv="precoMult" value="${String(D.cfg.precoMult).replace('.', ',')}"></div>
      </div>
      <div class="box"><div class="hd">${fi('tags')}<h2>Planos (por semana)</h2></div><div class="list rolar">${D.planos.robo.map(p => `<div class="it" style="justify-content:space-between;gap:14px"><div class="t"><b>${p.emoji} ${esc(p.nome)}</b><span>rende ${pct(p.min)} a ${pct(p.max)} ao dia · aplica até ${abv(p.teto)} · vale a pena a partir de ${abv(p.valer)}</span></div><b class="num">${abv(p.preco)}</b></div>`).join('')}${D.planos.gestor.map(p => `<div class="it" style="justify-content:space-between;gap:14px"><div class="t"><b>${p.emoji} Gestor ${esc(p.nome)}</b><span>${esc(p.desc)}</span></div><b class="num">${abv(p.preco)}</b></div>`).join('')}</div></div>
    </div>
    <div class="box mt"><div class="hd">${fi('robot')}<h2>Robôs investidores</h2><span class="sub">o dinheiro aplicado rende todo dia, nunca negativo</span></div><div id="rbTabR">${tabR(D)}</div></div>
    <div class="box mt"><div class="hd">${fi('building')}<h2>Gestores de empresa</h2></div><div id="rbTabG">${tabG(D)}</div></div>`;
    /* presente */
    const plR = D.planos.robo.map(m => [m.k, m.nome]), plG = D.planos.gestor.map(m => [m.k, m.nome]);
    const pintaPl = () => { const t = $('#prT').value; const l = t === 'gestor' ? plG : plR; $('#prM').innerHTML = l.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join(''); $('#prM').value = t === 'total' ? (l.at(-1)?.[0] || '') : l[0]?.[0]; $('#prM').disabled = false; };
    $('#prT').onchange = pintaPl; pintaPl();
    $$('[data-prd]').forEach(b => b.onclick = () => { $('#prD').value = b.dataset.prd; });
    { const inp = $('#prP'); buscaPessoa(inp, { escolher: (x) => { if ($('#prA').value !== 'lista') return; VARIOS.set(x.id, x.nome); inp.value = ''; pintaV(); return true; } });
      inp.onkeydown = (ev) => { if (ev.key === 'Enter' && $('#prA').value === 'lista' && inp.value.replace(/\D/g, '').length >= 10) { VARIOS.set(inp.value.replace(/\D/g, ''), inp.value.trim()); inp.value = ''; pintaV(); } }; }
    const VARIOS = new Map(); const pintaV = () => { $('#prV').innerHTML = $('#prA').value === 'lista' ? [...VARIOS].map(([id, n]) => `<span class="tag" style="display:inline-flex;gap:6px;align-items:center">${esc(n)}<button data-vx="${esc(id)}" style="background:none;border:0;color:inherit;cursor:pointer"></button></span>`).join('') || '<span class="sm mut">Busque e toque nas pessoas para adicionar (ou digite o número e Enter).</span>' : ''; $$('[data-vx]').forEach(b => b.onclick = () => { VARIOS.delete(b.dataset.vx); pintaV(); }); };
    const modoA = () => { const a = $('#prA').value; $('#prPw').style.display = ['uma', 'lista'].includes(a) ? '' : 'none'; $('#prGw').style.display = a === 'grupo' ? '' : 'none'; $('#prPl').textContent = a === 'lista' ? 'Adicionar pessoas' : 'Pessoa'; pintaV(); if (a === 'grupo' && $('#prG').options.length <= 1) api('/api/eco/doacoes').then(r => { $('#prG').innerHTML = r.grupos.map(g => `<option value="${esc(g.id)}">${esc(g.nome)} (${g.membros})</option>`).join('') || '<option value="">sem grupos</option>'; }).catch(() => { }); };
    $('#prA').onchange = modoA; modoA();
    $('#prOk').onclick = async () => {
      const a = $('#prA').value, base = { tipo: $('#prT').value, plano: $('#prM').value, dias: $('#prD').value };
      if (a === 'uma') { const para = $('#prP').dataset.id || $('#prP').value.trim(); if (!para) return toast('Escolha a pessoa', 'erro'); const r = await faz(() => api('/api/eco/robos/dar', { para, ...base }), r => r.msg).catch(() => null); if (r) robos(); return; }
      if (a === 'lista' && !VARIOS.size) return toast('Adicione as pessoas', 'erro');
      if (a === 'grupo' && !$('#prG').value) return toast('Escolha o grupo', 'erro');
      const txtA = { lista: `${VARIOS.size} pessoa(s)`, todos: 'TODO MUNDO da economia', comEmpresa: 'todos que têm empresa', semPlano: 'quem ainda não tem esse plano', grupo: 'todos do grupo escolhido' }[a];
      if (!(await confirma('Dar para várias pessoas?', `${$('#prT').selectedOptions[0].textContent} · ${$('#prM').selectedOptions[0]?.textContent || ''} · ${$('#prD').value} dia(s) para ${txtA}. Ninguém é avisado no PV.`, { ok: 'Dar presente' }))) return;
      const r = await faz(() => api('/api/eco/robos/darVarios', { alvo: a, ids: [...VARIOS.keys()], gid: $('#prG').value, ...base }), r => r.msg).catch(() => null); if (r) robos();
    };
    C().onclick = async (ev) => { const b = ev.target.closest('[data-pa]'); if (!b) return; if (b.dataset.pa === 'tirar' && !(await confirma('Encerrar o plano?', 'O robô/gestor para agora.', { ok: 'Encerrar', perigo: true }))) return; await faz(() => api('/api/eco/robos/acao', { id: b.dataset.pi, tipo: b.dataset.pt, acao: b.dataset.pa, valor: 7 }), r => r.msg).catch(() => null); robos(); };
    clearInterval(window.__rbvT); window.__rbvT = setInterval(async () => { if (!$('#rbTabR')) return clearInterval(window.__rbvT); if (document.hidden) return; try { const N2 = await api('/api/eco/robos'); for (const [id, f] of [['rbKpi', kpisR], ['rbTabR', tabR], ['rbTabG', tabG]]) { const el = $('#' + id), h = f(N2); if (el && el.innerHTML !== h) el.innerHTML = h; } } catch { } }, 1000);
    $$('[data-rb]').forEach(i => i.onchange = () => api('/api/eco/robos/config', { [i.dataset.rb]: i.checked }).then(() => toast('Salvo')).catch(e => toast(e.message, 'erro')));
    $$('[data-rv]').forEach(i => i.onchange = () => api('/api/eco/robos/config', { [i.dataset.rv]: Number(i.value.replace(',', '.')) }).then(() => toast('Salvo')).catch(e => toast(e.message, 'erro')));
  };
  const social = () => semPulo(C(), social_);
  const social_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const S = await api('/api/eco/social');
    const vqA = S.vaquinhas.filter(v => v.status === 'aberta'), lA = S.leiloes.filter(l => l.status === 'aberto');
    C().innerHTML = `<div class="grid c4">${K_('Nos cofres dos grupos', 'piggy-bank', abv(S.cofres.reduce((a, c) => a + c.saldo, 0)), `${N(S.cofres.length)} grupo(s)`)}${K_('Votações abertas', 'vote-yea', N(S.cofres.filter(c => c.votacao && c.votacao.ate > Date.now()).length), 'o grupo decide o que fazer com o cofre')}${K_('Vaquinhas abertas', 'hand-heart', N(vqA.length), `${abv(vqA.reduce((a, v) => a + v.arrecadado, 0))} arrecadado`)}${K_('Leilões abertos', 'gavel', N(lA.length), 'bens penhorados de devedores')}</div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Cofres dos grupos</h2><span class="sub">parte do imposto pago no grupo vai para o cofre</span></div><div class="list">${S.cofres.map(c => { const v = c.votacao && c.votacao.ate > Date.now() ? c.votacao : null; return `<div class="it" style="flex-direction:column;align-items:stretch;gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b class="ell">${esc(c.grupo)}</b><b class="num">${abv(c.saldo)}</b></div><div class="sm mut">entrou ${abv(c.entrou)} · saiu ${abv(c.saiu)}</div>${v ? `<div class="row sm" style="gap:6px">🗳️ votação até ${dataBR(v.ate).slice(-5)}: ${Object.entries(v.contagem).map(([k, n]) => tag(`${esc(S.opcoes[k]?.nome || k)}: <b>${n}</b>`)).join('')}</div>` : ''}${c.historico.length ? `<div class="sm mut">${c.historico.slice(0, 3).map(h => esc(h.texto || h.motivo || '')).join(' · ')}</div>` : ''}</div>`; }).join('') || '<div class="empty">Nenhum cofre ainda</div>'}</div></div>
      <div class="box"><div class="hd"><h2>Leilões de bens penhorados</h2></div><div class="list">${S.leiloes.slice(0, 40).map(L => `<div class="it" style="flex-direction:column;align-items:stretch;gap:5px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b class="ell">${esc(L.bem)}</b>${L.status === 'aberto' ? tag('aberto até ' + dataBR(L.ate).slice(-5), 'warn') : tag(esc(L.status), L.lance ? 'ok' : '')}</div><div class="sm mut">de ${esc(L.devedor)} · ${esc(L.grupo)} · mínimo ${abv(L.lanceMin)}</div><div class="row sm" style="justify-content:space-between">${L.lance ? `<span>maior lance <b class="num">${abv(L.lance)}</b> de ${esc(L.lancador || '?')} (${L.lances} lance(s))</span>` : '<span class="mut">sem lances</span>'}${L.status === 'aberto' ? `<button class="btn sm ghost" data-lf="${esc(L.id)}">Encerrar agora</button>` : ''}</div></div>`).join('') || '<div class="empty">Nenhum leilão (o dono abre em .cobrar @pessoa → Leiloar)</div>'}</div></div>
    </div>
    <div class="box mt"><div class="hd"><h2>Vaquinhas</h2></div><div class="bd" style="overflow-x:auto">${S.vaquinhas.length ? `<table class="tbl"><thead><tr><th>Para quê</th><th class="hide-m">Grupo</th><th>Meta</th><th class="ecoTR hide-m">Doadores</th><th>Situação</th><th></th></tr></thead><tbody>${S.vaquinhas.map(v => `<tr><td><b>${esc(v.titulo)}</b><div class="sm mut">de ${esc(v.donoNome)}</div></td><td class="hide-m sm">${esc(v.grupo)}</td><td style="min-width:150px"><div class="ecoPg"><i style="width:${Math.min(100, v.arrecadado / v.meta * 100)}%;background:var(--g1)"></i></div><div class="sm mut" style="margin-top:4px">${abv(v.arrecadado)} de ${abv(v.meta)}</div></td><td class="ecoTR num hide-m">${N(v.doadores)}</td><td>${v.status === 'aberta' ? tag('até ' + dataBR(v.ate).slice(0, 5), 'warn') : tag(esc(v.status), v.status === 'cancelada' ? '' : 'ok')}</td><td>${v.status === 'aberta' ? `<button class="btn sm ghost" data-vc="${esc(v.id)}" data-vg="${esc(v.gid)}">Cancelar e devolver</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nenhuma vaquinha (.vaquinha criar)</div>'}</div></div>
    <div class="box mt"><div class="hd"><h2>Ajustes</h2></div><div class="grid c2" style="gap:0 var(--gap)"><div>${cfgCampos(S.cfg, S.padrao, [['cofrePctImposto', 'Parte do imposto que vai para o cofre (%)'], ['votacaoMin', 'Duração da votação do cofre (min)']].filter(x => x[0] in S.padrao), 'data-so')}</div><div>${cfgCampos(S.cfg, S.padrao, [['vaquinhaDias', 'Prazo da vaquinha (dias)'], ['vaquinhaMax', 'Meta máxima da vaquinha'], ['leilaoMin', 'Duração do leilão (min)'], ['leilaoIncrementoPct', 'Aumento mínimo por lance (%)']].filter(x => x[0] in S.padrao), 'data-so')}</div></div></div>`;
    $$('[data-lf]').forEach(b => b.onclick = async () => { if (!(await confirma('Encerrar o leilão agora?', 'Quem deu o maior lance leva o bem; sem lances, o bem volta para o devedor.', { ok: 'Encerrar' }))) return; await faz(() => api('/api/eco/social/acao', { acao: 'leilaoFechar', id: b.dataset.lf }), r => r.msg); social(); });
    $$('[data-vc]').forEach(b => b.onclick = async () => { if (!(await confirma('Cancelar a vaquinha?', 'Cada doador recebe de volta o que deu.', { ok: 'Cancelar e devolver', perigo: true }))) return; await faz(() => api('/api/eco/social/acao', { acao: 'vaquinhaCancelar', id: b.dataset.vc, gid: b.dataset.vg }), r => r.msg); social(); });
    ligarCfg('data-so', (chave, valor) => api('/api/eco/social/acao', { acao: 'config', chave, valor })); PEND_DEPOIS = () => social();
  };

  /* ================= PROTEÇÃO ================= */
  const protecao = () => semPulo(C(), protecao_);
  const protecao_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const P = await api('/api/eco/protecao'); const naoVistos = P.alertas.filter(a => !a.visto).length;
    C().innerHTML = `<div class="grid c4">${K_('Alertas novos', 'shield-exclamation', `<span style="color:${naoVistos ? 'var(--bad)' : ''}">${N(naoVistos)}</span>`, `${N(P.alertas.length)} no total`)}${K_('Limite de pix por dia', 'paper-plane', P.cfg.limitePixDia ? abv(P.cfg.limitePixDia) : 'sem limite', 'por pessoa (dono e subdonos livres)')}${K_('Limite de doação por dia', 'hand-heart', P.cfg.limiteDoarDia ? abv(P.cfg.limiteDoarDia) : 'sem limite', 'por pessoa')}${K_('Ações registradas', 'list-check', N(P.auditoria.length), 'do dono, subdonos e painel')}</div>
    <div class="grid mt" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start">
      <div class="box"><div class="hd"><h2>Alertas</h2><span class="sub">ganho de repente e várias contas mandando para a mesma pessoa</span><div class="grow"></div>${naoVistos ? '<button class="btn sm ghost" id="prV">Marcar como vistos</button>' : ''}</div><div class="list" style="max-height:520px;overflow:auto">${P.alertas.map(a => `<div class="it click" data-pid="${esc(a.id)}" style="align-items:flex-start;${a.visto ? '' : 'background:rgba(248,113,113,.06)'}"><span class="nic ${a.tipo === 'funil' ? 'warn' : 'bad'}">${ic('alerta')}</span><div class="t"><b>${a.tipo === 'funil' ? 'Várias contas → 1 pessoa' : 'Ganho suspeito'}${a.visto ? '' : ' ' + tag('novo', 'bad')}</b><span style="white-space:pre-line">${esc(a.texto.replace(/\*/g, ''))}</span></div><span class="sm mut" style="white-space:nowrap">${dataBR(a.t)}</span></div>`).join('') || '<div class="empty">Nenhum alerta 🎉</div>'}</div></div>
      <div class="box"><div class="hd"><h2>Ajustes</h2></div>${cfgCampos(P.cfg, P.padrao, [['alertas', 'Alertas ligados'], ['alertaPv', 'Mandar no privado do dono', 'no máximo 1 aviso por pessoa a cada 6 h'], ['ganhoMin', 'Ganho suspeito: a partir de (moedas)'], ['ganhoPct', 'Ganho suspeito: % a mais do que tinha'], ['ganhoJanelaMin', 'Ganho suspeito: em quantos minutos'], ['funilContas', 'Várias contas: quantas'], ['funilJanelaMin', 'Várias contas: em quantos minutos'], ['limitePixDia', 'Limite de pix por dia (0 = sem)'], ['limiteDoarDia', 'Limite de doação por dia (0 = sem)']], 'data-pr')}</div>
    </div>
    <div class="box mt"><div class="hd"><h2>Registro do dono e subdonos</h2><span class="sub">quem deu/tirou dinheiro, perdoou, cobrou, mexeu em impostos — pelo WhatsApp ou pelo painel</span></div><div class="bd" style="overflow-x:auto">${P.auditoria.length ? `<table class="tbl"><thead><tr><th>Quando</th><th>Quem</th><th>Comando</th><th class="hide-m">Onde</th></tr></thead><tbody>${P.auditoria.map(a => `<tr><td class="sm" style="white-space:nowrap">${dataBR(a.t)}</td><td>${a.quem === 'painel' ? tag('🖥️ Painel') : `<b>${esc(a.nome || String(a.quem).split('@')[0])}</b> ${a.dono ? tag('dono') : tag('subdono', 'warn')}`}</td><td><code>${esc(a.cmd)}</code> <span class="sm mut">${esc(argsTxt(a.args).slice(0, 110))}</span>${a.resultado ? `<div class="sm mut">${esc(a.resultado)}</div>` : ''}</td><td class="hide-m sm">${esc(a.grupoNome || (a.grupo ? 'grupo' : a.quem === 'painel' ? 'painel' : 'privado'))}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Nada registrado ainda</div>'}</div></div>`;
    ligarPessoas(C());
    $('#prV') && ($('#prV').onclick = () => faz(() => api('/api/eco/protecao', { acao: 'vistos' }), r => r.msg).then(() => { const b = $('#eProtB'); if (b) b.style.display = 'none'; protecao(); }));
    ligarCfg('data-pr', (chave, valor) => api('/api/eco/protecao', { chave, valor })); PEND_DEPOIS = () => protecao();
  };

  /* ================= EDITOR ================= */
  let edSec = 'empregos';
  const editor = () => semPulo(C(), editor_);
  const editor_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const D = await api('/api/eco/editor');
    const SEC = [['empregos', 'Empregos', D.empregos.length], ['cursos', 'Cursos', D.cursos.length], ['loja', 'Loja', D.loja.length], ['premios', 'Prêmios', D.premios.length]];
    const velTxt = (sg) => sg <= 1 ? 'ao vivo' : sg < 60 ? `${sg} s` : `${Math.round(sg / 60 * 10) / 10} min`;
    const inp = (sec, k, campo, v) => `<input class="inp num" data-ed="${sec}|${esc(k)}|${campo}" value="${esc(String(v ?? ''))}">`;
    const corpo = {
      empregos: () => `<table class="tbl ecoEd"><thead><tr><th>Emprego</th><th>Salário mín.</th><th>Salário máx.</th><th class="hide-m">Nível</th><th class="hide-m">Descanso (min)</th><th>Aberto</th><th></th></tr></thead><tbody>${D.empregos.map(j => `<tr><td><b>${j.emoji} ${esc(j.nome)}</b>${j.mudado ? ' ' + tag('editado', 'warn') : ''}<div class="sm mut">${esc(j.area)}${j.curso ? ' · pede curso' : ''}</div></td><td>${inp('empregos', j.k, 'min', j.min)}</td><td>${inp('empregos', j.k, 'max', j.max)}</td><td class="hide-m">${inp('empregos', j.k, 'nivel', j.nivel)}</td><td class="hide-m">${inp('empregos', j.k, 'cd', j.cd)}</td><td>${sw(`data-eda="${esc(j.k)}"`, j.ativo)}</td><td style="white-space:nowrap">${j.mudado ? `<button class="btn sm ghost" data-edr="empregos|${esc(j.k)}" title="Voltar ao original (${j.orig.min}–${j.orig.max})">↺</button>` : ''}</td></tr>`).join('')}</tbody></table><div class="sm mut" style="padding:10px 4px">Os salários são a base (cargo Júnior) e sobem sozinhos com a inflação e o cargo.</div>`,
      cursos: () => `<table class="tbl ecoEd"><thead><tr><th>Curso</th><th>Preço</th><th>Aulas</th><th>Minutos entre aulas</th><th></th></tr></thead><tbody>${D.cursos.map(c => `<tr><td><b>${c.emoji} ${esc(c.nome)}</b>${c.mudado ? ' ' + tag('editado', 'warn') : ''}</td><td>${inp('cursos', c.k, 'preco', c.preco)}</td><td>${inp('cursos', c.k, 'aulas', c.aulas)}</td><td>${inp('cursos', c.k, 'min', c.min)}</td><td style="white-space:nowrap">${c.mudado ? `<button class="btn sm ghost" data-edr="cursos|${esc(c.k)}">↺</button>` : ''}</td></tr>`).join('')}</tbody></table><div class="sm mut" style="padding:10px 4px">Preço base — sobe com a inflação. Minutos entre aulas: quanto tempo a pessoa espera para o próximo .estudar (0 = sem espera).</div>`,
      loja: () => D.loja.length ? `<table class="tbl ecoEd"><thead><tr><th>Item</th><th class="hide-m">Tipo</th><th>Preço agora</th><th></th></tr></thead><tbody>${D.loja.map(it => `<tr><td><b>${esc(it.nome)}</b><div class="sm mut">${esc(it.k)}</div></td><td class="hide-m sm">${esc(it.tipo)}</td><td>${inp('loja', it.k, 'preco', it.preco)}</td><td></td></tr>`).join('')}</tbody></table>` : '<div class="empty">A loja está vazia</div>',
      premios: () => `<table class="tbl ecoEd"><thead><tr><th>Prêmio</th><th>Valor</th><th></th></tr></thead><tbody>${D.premios.map(p => `<tr><td><b>${esc(p.nome)}</b>${p.mudado ? ' ' + tag('editado', 'warn') : ''}<div class="sm mut">original: ${N(p.orig)}</div></td><td>${inp('premios', p.k, 'v', p.v)}</td><td style="white-space:nowrap">${p.mudado ? `<button class="btn sm ghost" data-edr="premios|${esc(p.k)}">↺</button>` : ''}</td></tr>`).join('')}</tbody></table>`
    };
    C().innerHTML = `<div class="box"><div class="hd" style="gap:10px"><h2>Editor da economia</h2><span class="sub">muda na hora, sem reiniciar</span><div class="grow"></div><div class="seg" id="edS">${SEC.map(([k, n, q]) => `<button data-s="${k}" class="${k === edSec ? 'on' : ''}">${n} <span class="mut">${q}</span></button>`).join('')}</div></div>${edSec === 'robos' ? '' : `<div class="bd row" style="gap:10px;border-bottom:1px solid var(--bd)"><span class="sm mut">Mudar todos de uma vez:</span><input class="inp num" id="edAll" placeholder="ex.: 10 ou -20" style="width:130px;height:34px"><span class="sm mut">%</span><button class="btn sm" id="edAllB" disabled>Aplicar em todos</button><div class="grow"></div>`}<span class="sm mut">Mexa em quantos quiser e toque em <b>Salvar tudo</b> lá embaixo.</span></div><div class="bd" style="overflow-x:auto">${corpo[edSec]()}</div></div>
    <div class="box mt"><div class="bd sm mut">💡 Impostos, juros, bolsa, cassino, cartão, cofres e proteção se ajustam nas próprias abas. Aqui ficam os valores do dia a dia do RPG.</div></div>`;
    $$('#edS button').forEach(b => b.onclick = () => { edSec = b.dataset.s; editor(); });
    PEND_DEPOIS = () => editor();
    const pendLinha = (sec, k) => pend(`ed:${sec}|${k}`, () => { const dados = {}; $$(`[data-ed^="${sec}|${k}|"]`).forEach(i => { dados[i.dataset.ed.split('|')[2]] = i.value; }); const a = $(`[data-eda="${k}"]`); if (sec === 'empregos' && a) dados.ativo = a.checked; return api('/api/eco/editor', { secao: sec, chave: k, dados }); });
    $$('[data-ed]').forEach(i => i.oninput = () => { const [sec, k] = i.dataset.ed.split('|'); i.classList.add('mudado'); pendLinha(sec, k); });
    $$('[data-eda]').forEach(i => i.onchange = () => { i.closest('td')?.classList.add('mudado'); pendLinha('empregos', i.dataset.eda); });
    $('#edAll') && ($('#edAll').oninput = () => { const pct = Number($('#edAll').value.replace(',', '.')); $('#edAllB').disabled = !(pct > -100 && pct !== 0); });
    $('#edAllB') && ($('#edAllB').onclick = () => { const pct = Number($('#edAll').value.replace(',', '.')); if (!(pct > -100)) return; const campos = { empregos: ['min', 'max'], cursos: ['preco'], loja: ['preco'], premios: ['v'] }[edSec]; $$('[data-ed]').forEach(i => { const [sec, k, campo] = i.dataset.ed.split('|'); if (sec === edSec && campos.includes(campo)) { const v = Number(String(i.value).replace(/\./g, '').replace(',', '.')) || 0; i.value = Math.max(0, Math.round(v * (1 + pct / 100))); i.classList.add('mudado'); pendLinha(sec, k); } }); toast(`Tudo ${pct > 0 ? '+' : ''}${pct}% — confira e toque em Salvar tudo`, 'info'); });
    $$('[data-edr]').forEach(b => b.onclick = () => { const [sec, k] = b.dataset.edr.split('|'); faz(() => api('/api/eco/editor', { acao: 'restaurar', secao: sec, chave: k }), 'Voltou ao original').then(() => editor()); });
  };

  /* ================= LINK PÚBLICO ================= */
  const link = () => semPulo(C(), link_);
  const link_ = async () => {
    if (!REDESENHO) C().innerHTML = '<div class="empty"><span class="spin"></span></div>';
    const L = await api('/api/eco/link');
    C().innerHTML = `<div class="grid c21" style="align-items:start">
      <div class="box"><div class="hd"><h2>Página da bolsa e carteira de cada jogador</h2></div><div class="bd col" style="gap:12px">
        <div class="row" style="gap:10px">${L.url ? tag('🟢 no ar', 'ok') : L.cfg.ligado ? tag('⏳ liga quando alguém pedir', 'warn') : tag('🔴 desligado', 'bad')}${L.baixando ? tag('baixando o Cloudflare…', 'warn') : ''}${L.erro ? tag(esc(L.erro), 'bad') : ''}</div>
        ${L.url ? [['Bolsa (para todo mundo)', L.url + '/bolsa'], ...(L.meu ? [['Seu banco (só seu, não compartilhe)', L.meu]] : [])].map(([t, u], k) => `<div class="lb">${t}</div><div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" readonly value="${esc(u)}" style="flex:1;min-width:0"><a class="btn sm pri" href="${esc(u)}" target="_blank" rel="noopener">Abrir</a><button class="btn sm" data-lkc="${k}">Copiar</button></div>`).join('') : L.ligando || L.baixando ? '<div class="row" style="gap:10px"><span class="spin"></span><span>Ligando o link… aparece aqui em até 1 minuto.</span></div>' : !L.cfg.ligado ? '<div class="mut">O link está desligado. Toque em <b>Ligar agora</b>.</div>' : ''}
        <div class="sm mut">Quando alguém manda <b>.investimentos</b>, o bot manda no privado dessa pessoa um link só dela, com gráficos da evolução, divisão do dinheiro, CDBs, poupança, cotas, bancos e histórico. O <b>.bolsa</b> manda o link da bolsa completa.</div>
        <div class="row" style="gap:8px">${L.cfg.ligado ? '<button class="btn" id="lkOff">Desligar</button>' : ''}<button class="btn pri" id="lkOn">${L.url ? 'Religar' : 'Ligar agora'}</button><button class="btn ghost" id="lkN">Invalidar links antigos</button></div>
      </div></div>
      <div class="box"><div class="hd"><h2>Segurança</h2></div><div class="bd col sm" style="gap:8px">
        <div>✅ Um servidor separado, só de leitura: a bolsa e a carteira de quem tem o link. O painel do dono continua só no seu PC.</div>
        <div>✅ Cada link de carteira é assinado — ninguém consegue adivinhar o de outra pessoa.</div>
        <div>✅ Usa o túnel grátis do Cloudflare (o programa é baixado sozinho na pasta dados/bin). O endereço muda quando o bot reinicia.</div>
        <div class="lb" style="margin-top:6px">Domínio próprio (opcional)</div>
        <div class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp" id="lkU" placeholder="https://bolsa.meusite.com" value="${esc(L.cfg.urlFixa || '')}"><button class="btn sm" id="lkUs">Salvar</button></div>
        <div class="mut">Aponte o domínio para http://127.0.0.1:${L.cfg.porta} no PC do bot.</div>
      </div></div>
    </div>`;
    const ac = (acao, extra = {}) => faz(() => api('/api/eco/link', { acao, ...extra }), r => r.msg || 'Pronto').then(() => link());
    $('#lkOn').onclick = () => { toast('Ligando… pode levar até 1 minuto', 'info'); ac('ligar'); };
    $('#lkOff') && ($('#lkOff').onclick = () => ac('desligar'));
    $('#lkN').onclick = async () => { if (await confirma('Invalidar os links antigos?', 'Os links de carteira já enviados param de funcionar. Cada um pede o novo com .investimentos.', { ok: 'Invalidar' })) ac('novo'); };
    $('#lkUs').onclick = () => ac('url', { url: $('#lkU').value.trim() });
    $$('[data-lkc]').forEach(x => x.onclick = () => { navigator.clipboard?.writeText(x.previousElementSibling.previousElementSibling.value); toast('Copiado'); });
    if (!L.url && (L.ligando || L.baixando)) setTimeout(() => { if ($('#lkOn')) link(); }, 5000);
  };

  /* ================= BANCO CENTRAL (ajustes + ações em massa) ================= */
  const central = () => semPulo(C(), central_);
  const central_ = () => {
    const c = R.cfg, P = R.padrao;
    const GR = [
      ['Empréstimo e dívida', 'credit-card', [['jurosDia', 'Juros por dia (%)'], ['prazoDias', 'Prazo para pagar (dias)'], ['limiteBase', 'Limite mínimo de empréstimo'], ['limitePorNivel', 'Limite extra por nível'], ['limitePatrimonioPct', 'Limite extra: % do que a pessoa tem'], ['limiteMax', 'Limite máximo por pessoa'], ['multaAtrasoPct', 'Multa ao negativar (%)'], ['descontoGanhosPct', 'Negativado: % dos ganhos que vai para a dívida'], ['bloqueiosNegativado', 'Comandos bloqueados para negativados (separe por vírgula)']]],
      ['Bolsa', 'chart-line-up', [['mercado', 'Bolsa aberta (investir/resgatar)'], ['cotacaoReal', 'Dólar, euro e bitcoin com a cotação real'], ['moedasPorReal', 'Quantas moedas valem R$ 1'], ['taxaInvestPct', 'Taxa para investir/resgatar (%)']]],
      ['Estudos', 'alarm-clock', [['aulaSemTempo', 'Estudar sem esperar entre as aulas (cada .estudar já é uma aula)']]],
      ['Inflação', 'flame', [['inflacao', 'Inflação ligada'], ['inflacaoForca', 'Força da inflação (0,1 fraca · 1 forte)'], ['inflacaoMaxHora', 'Quanto os preços podem mudar por hora (%)']]],
      ['Avisos nos grupos RPG', 'megaphone', [['avisoNoticias', 'Avisar as notícias do mercado'], ['avisoEventos', 'Avisar os eventos (feriado, crise, bolha...)'], ['avisoCassino', 'Avisar resultados da loteria e da liga'], ['avisoTemporada', 'Avisar o fim da temporada'], ['alertas', 'Avisar quando a bolsa sobe/cai muito'], ['alertaPct', 'Avisar a partir de quantos % em 1 hora'], ['alertaHoras', 'Esperar quantas horas para avisar do mesmo ativo'], ['alertaMaxDia', 'Máximo de avisos por dia'], ['alertaHoraIni', 'Avisar a partir de (hora)'], ['alertaHoraFim', 'Avisar até (hora)']]]
    ];
    C().innerHTML = `<div class="grid c3" style="align-items:stretch">
      <div class="box"><div class="hd"><h2>Dar para todo mundo</h2></div><div class="bd col" style="gap:10px"><div class="sm mut">Cada uma das ${N(R.totais.jogadores)} contas recebe o valor.</div><input class="inp num" id="bcDv" placeholder="ex.: 10k"><select class="inp" id="bcDo">${opOnde(null, true)}</select><button class="btn pri" id="bcD">${ic('plus')}Dar para todos</button></div></div>
      <div class="box"><div class="hd"><h2>Cobrar imposto</h2></div><div class="bd col" style="gap:10px"><div class="sm mut">Tira uma % de quem tem mais que o mínimo. Vai para o tesouro (${abv(R.totais.tesouro)}).</div><div class="grid c2" style="gap:8px"><input class="inp num" id="bcIp" placeholder="% ex.: 5"><input class="inp num" id="bcIm" placeholder="isento até ex.: 10k"></div><select class="inp" id="bcIo"><option value="carteira">das carteiras</option><option value="banco">dos bancos</option></select><button class="btn bad" id="bcI">Cobrar imposto</button></div></div>
      <div class="box"><div class="hd"><h2>Situação</h2></div><div class="bd"><div class="mini">${[['Moedas no bot', abv(R.totais.total)], ['Tesouro do RPG', abv(R.totais.tesouro)], ['Índice de preços', R.inflacao.indice.toFixed(3).replace('.', ',')], ['Itens na loja', N(R.loja)]].map(([a, b]) => `<div><div class="l">${a}</div><div class="v num">${b}</div></div>`).join('')}</div></div></div>
    </div>
    <div class="grid c2 mt" style="align-items:start">${GR.map(([tit, f, campos]) => `<div class="box"><div class="hd">${fi(f)}<h2>${tit}</h2></div>${campos.map(([k, n]) => typeof P[k] === 'boolean' ? `<label class="op"><div class="t"><b>${n}</b><span>padrão: ${P[k] ? 'ligado' : 'desligado'}</span></div>${sw(`data-cb="${k}"`, c[k])}</label>` : `<div class="op" style="cursor:default;flex-wrap:wrap"><div class="t" style="flex-basis:${Array.isArray(P[k]) ? '100%' : 'auto'}"><b>${n}</b><span>padrão: ${esc(Array.isArray(P[k]) ? `${P[k].length} comandos` : String(P[k]).replace('.', ','))}</span></div><div class="row" style="flex-wrap:nowrap;${Array.isArray(P[k]) ? 'flex-basis:100%' : ''}">${Array.isArray(P[k]) ? `<textarea class="inp" data-cv="${k}" style="min-height:90px;font-size:13px">${esc(c[k].join(', '))}</textarea>` : `<input class="inp num" data-cv="${k}" value="${esc(String(c[k]).replace('.', ','))}" style="width:130px;height:36px">`}</div></div>`).join('')}</div>`).join('')}</div>
    <div class="box mt"><div class="bd sm mut">💡 No WhatsApp: <b>.bolsa</b> · <b>.investir dolar 5k</b> · <b>.resgatar dolar tudo</b> · <b>.investimentos</b> · <b>.grafico bitcoin 7d</b> · <b>.emprestimo 10k</b> · <b>.pagardivida tudo</b> · <b>.divida</b> · <b>.devedores</b> · <b>.inflacao</b> · <b>.cassino</b> · <b>.perdoardivida @pessoa</b> (dono) · <b>.avisosmercado on/off</b> (adm)</div></div>`;
    PEND_DEPOIS = async () => { await carregar(); central(); };
    $$('[data-cb]').forEach(i => i.onchange = () => pend('cb:' + i.dataset.cb, () => api('/api/eco/config', { chave: i.dataset.cb, valor: i.checked }).then(r => { R.cfg = r.cfg; }), i.closest('.op') || i));
    $$('[data-cv]').forEach(i => i.oninput = () => pend('cb:' + i.dataset.cv, () => api('/api/eco/config', { chave: i.dataset.cv, valor: i.value }).then(r => { R.cfg = r.cfg; }), i));
    $('#bcD').onclick = async () => { const val = $('#bcDv').value.trim(); if (!val) return toast('Diga o valor', 'erro'); if (!(await confirma('Dar para todo mundo?', `Cada conta (${N(R.totais.jogadores)}) recebe <b>${esc(val)}</b> ${$('#bcDo').selectedOptions[0]?.textContent || ''}.`, { ok: 'Dar' }))) return; await faz(() => api('/api/eco/massa', { acao: 'darTodos', valor: val, onde: $('#bcDo').value }), r => r.msg); await carregar(); central(); };
    $('#bcI').onclick = async () => { const p = $('#bcIp').value.trim(); if (!p) return toast('Diga a porcentagem', 'erro'); if (!(await confirma('Cobrar imposto?', `${esc(p)}% ${$('#bcIo').value === 'banco' ? 'dos bancos' : 'das carteiras'} de quem tem mais que ${esc($('#bcIm').value || '0')}.`, { ok: 'Cobrar', perigo: true }))) return; await faz(() => api('/api/eco/massa', { acao: 'imposto', pct: p, minimo: $('#bcIm').value, onde: $('#bcIo').value }), r => r.msg); await carregar(); central(); };
  };

  /* ================= FICHA DA PESSOA ================= */
  const ficha = async (id) => {
    const p = await api('/api/eco/pessoa?id=' + encodeURIComponent(id));
    const d = p.divida && p.divida.valor > 0 ? p.divida : null;
    const total = (p.carteira || 0) + (p.banco || 0) + (p.investido || 0) - (d ? d.valor : 0);
    const cs = p.cassino;
    const o = dlg(esc(pesNome(p)), `<div class="col">
      <div class="row" style="flex-wrap:nowrap;gap:14px">${avatar(pesNome(p), null, 56)}<div style="flex:1;min-width:0"><b style="font-size:18px">${esc(pesNome(p))}</b><div class="sm mut">${esc(pesSub(p))}${p.trabalho ? ' · ' + esc(p.trabalho) : ''} · nível ${N(p.nivel)}</div></div><div style="text-align:right"><div class="sm mut">Patrimônio</div><b class="num" style="font-size:22px;color:${total < 0 ? 'var(--bad)' : ''}">${abv(total)}</b></div></div>
      <div class="mini">${[['Carteira', p.carteira, ''], ['Banco', p.banco, ''], ['Investido', p.investido, ''], ['Dívida', d ? d.valor : 0, d ? (d.negativado ? 'var(--bad)' : 'var(--warn)') : '']].map(([l, x, c]) => `<div title="${N(x)}"><div class="l">${l}</div><div class="v num" style="color:${c}">${x ? abv(x) : '—'}</div>${x >= 1e6 ? `<div class="sm mut num" style="overflow-wrap:anywhere">${N(x)}</div>` : ''}</div>`).join('')}</div>
      <div id="fSal"></div>
      ${d ? `<div class="sm" style="padding:10px 14px;border-radius:var(--r);background:var(--s2);border:1px solid var(--bd)">${d.negativado ? '🚫 <b>Negativado</b>' : '⏳ Vence ' + dataBR(d.vence)} · pegou ${N(d.tomado || 0)} · juros ${String(d.jurosDia ?? R.cfg.jurosDia).replace('.', ',')}%/dia</div>` : `<div class="sm mut">Pode pegar até ${N(p.limiteEmprestimo)} de empréstimo.</div>`}
      ${cs && cs.n ? `<div class="sm" style="padding:10px 14px;border-radius:var(--r);background:var(--s2);border:1px solid var(--bd)">🎰 Cassino: ${N(cs.n)} jogadas · apostou ${abv(cs.apostado)} · <b style="color:${cs.pago >= cs.apostado ? 'var(--ok)' : 'var(--bad)'}">${cs.pago >= cs.apostado ? '+' : '−'}${abv(Math.abs(cs.pago - cs.apostado))}</b> · maior ganho ${abv(cs.maior)}</div>` : ''}
      ${p.investimentos.length ? `<div><div class="lb">Investimentos</div>${p.investimentos.map(x => `<div class="row sm" style="justify-content:space-between;padding:5px 0;flex-wrap:nowrap"><span class="row" style="gap:8px;flex-wrap:nowrap">${seloAt(x.k, 24)} ${esc(x.nome)} <span class="mut">· ${qtdAbv(x.qtd)}</span></span><span class="num" style="white-space:nowrap;margin-left:12px">${abv(x.atual)} <span style="color:${corPct(x.pct)}">${pct(x.pct)}</span></span></div>`).join('')}</div>` : ''}
      <div class="box" style="box-shadow:none"><div class="bd col" style="gap:10px"><div class="grid c2" style="gap:8px;align-items:end"><div><label class="lb">Quanto (1.000.000 · 2kk · 3m · 1b)</label><input class="inp num" id="fV" placeholder="ex.: 2kk"></div><div><label class="lb">Onde</label><select class="inp" id="fO">${opOnde(p.contasJog)}</select></div></div><div class="row" style="gap:6px"><button class="btn pri" data-fa="dar">${ic('plus')}Dar</button><button class="btn" data-fa="tirar">Tirar</button><button class="btn" data-fa="definir" title="Deixar exatamente esse valor">Definir valor</button><a class="btn ghost" href="#graficos/pessoa/${encodeURIComponent(id)}">${ic('estat')}Ver gráficos</a></div>
        <div class="row" style="gap:6px">${d ? `<button class="btn sm pri" data-fa="cobrar">Cobrar no privado</button><button class="btn sm" data-fa="cobrarGrupos">Cobrar nos grupos</button><button class="btn sm" data-fa="penhorar">Penhorar</button><button class="btn sm" data-fa="perdoar">${ic('certo')}Perdoar dívida</button>${d.negativado ? '' : '<button class="btn sm bad" data-fa="negativar">Negativar</button>'}` : ''}<button class="btn sm" data-fa="divida">Adicionar dívida</button>${p.investimentos.length ? '<button class="btn sm" data-fa="resgatarTudo">Vender investimentos</button>' : ''}<button class="btn sm bad" data-fa="zerar">Zerar carteira e banco</button></div></div></div>
      <div><div class="lb">Movimentações (30 dias)</div><div class="list" style="border:1px solid var(--bd);border-radius:var(--r);max-height:320px;overflow:auto">${p.movimentos.map(m => movLin(m)).join('') || '<div class="empty">Nada nos últimos 30 dias</div>'}</div></div>
    </div>`, { tam: '' });
    // gráfico do saldo da carteira com base nas movimentações
    const ms = p.movimentos.filter(m => m.campo === 'carteira' && (m.id === p.id || !m.proprio)).slice().reverse();
    const fs_ = $('#fSal', o); if (ms.length >= 2 && fs_) { fs_.innerHTML = `<div class="lb">Carteira nos últimos 30 dias</div><div id="fSalG"></div>`; const g = $('#fSalG', o); g.innerHTML = grafM([ms.map(m => m.saldo)], { h: 120, W: largura(g), min0: false }); dica(g, ms.map(m => ({ rotulo: new Date(m.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), valores: [[cmdNome(m.cmd), abv(m.saldo), 'var(--ac)']] }))); }
    ligarPessoas(o);
    $$('[data-fa]', o).forEach(b => b.onclick = async () => {
      const acao = b.dataset.fa;
      if (['zerar', 'negativar', 'penhorar'].includes(acao) && !(await confirma({ zerar: 'Zerar', negativar: 'Negativar', penhorar: 'Penhorar' }[acao], { zerar: 'Carteira e banco dessa pessoa vão para 0.', negativar: 'Nome sujo: comandos bloqueados e parte dos ganhos vai para a dívida.', penhorar: 'Tira à força para pagar a dívida: carteira, banco e bolsa. A pessoa é avisada no privado.' }[acao], { ok: 'Confirmar', perigo: true }))) return;
      try { await faz(() => api('/api/eco/acao', { id, acao, valor: $('#fV', o).value, onde: $('#fO', o).value }), (r) => r.msg); o.fechar(); await carregar(); pintar(); ficha(id); } catch { }
    });
  };

  const pintar = async () => {
    VIVO.eco = null; const topo = TOPO_ECO; TOPO_ECO = null;
    try { await ({ geral, movs, pessoas, mercado, cassino, dividas, impostos, central, invest, empresas, credito, social, protecao, editor, link, emprestimos, tesouro, cidade, mapa, robos, astabank, iabanco }[aba] || geral)(); } catch (e) { C().innerHTML = `<div class="vazio">${esc(e.message)}</div>`; }
    topo?.();
  };
  await pintar();
  // tudo ao vivo: quando a economia ou o cassino mudam, a aba aberta se redesenha sozinha (sem perder a rolagem)
  VIVO.mudou = async (areas) => {
    if (!areas.some(a => ['eco', 'cassino', 'painel', 'mercado', 'config'].includes(a))) return;
    await carregar();
   
    const bn = $('#eT [data-a=dividas] .bdg'); if (bn) bn.textContent = R.totais.negativados;
    if (aba === 'movs' || aba === 'editor' || aba === 'link') return; // movs chega item por item; editor e link só mudam quando o dono salva
    if (PEND.size) return; // não apaga o que o dono está editando
    if (aba === 'cassino' && !areas.some(a => ['cassino', 'painel'].includes(a))) return;
    // a cotação muda todo minuto: só redesenha por isso a Bolsa e a Visão geral
    if (!areas.some(a => a !== 'mercado') && !['mercado', 'geral', 'invest'].includes(aba)) return;
    if (['central', 'emprestimos', 'impostos', 'protecao', 'credito', 'social', 'tesouro'].includes(aba) && !areas.some(a => ['eco', 'painel'].includes(a))) return;
    if (Date.now() - (VIVO.ultEco || 0) < 8000) { clearTimeout(VIVO.tEco); VIVO.tEco = setTimeout(() => VIVO.mudou?.(areas), 8000); return; }
    if (ocupado() || $('.ov')) return; // janela aberta ou campo em uso: não mexe
    const fn = { geral, pessoas, mercado, cassino, dividas, impostos, central, invest, empresas, credito, social, protecao, emprestimos, tesouro, cidade, mapa, robos, astabank, iabanco }[aba];
    if (!fn) return; // aba sem atualização automática: nunca troca de aba sozinho
    VIVO.ultEco = Date.now();
    const vivoEco = VIVO.eco; const mud = VIVO.mudou; const depois = PEND_DEPOIS;
    REDESENHO = true;
    try { await fn(); } catch { } finally { REDESENHO = false; }
    if (!VIVO.eco) VIVO.eco = vivoEco; VIVO.mudou = mud; if (!PEND.size) PEND_DEPOIS = depois;
  };
  // a bolsa mexe sozinha (cotação): atualiza o letreiro e os preços a cada 30 s mesmo sem ninguém jogar
  cada(async () => { if (document.hidden) return; await carregar(); if (aba === 'mercado' && !ocupado()) VIVO.mudou(['mercado']); }, 30000);
};

/* ---------- respostas automáticas ---------- */
V.autorespostas = async (v) => {
  const pintar = async () => {
    const r = await api('/api/autorespostas');
    v.innerHTML = `<div class="grid c12" style="align-items:start"><div class="box"><div class="hd"><h2>Nova resposta</h2></div><div class="bd col">
      <div class="sm mut">Quando alguém mandar uma mensagem com o texto abaixo (em qualquer grupo), o bot responde sozinho.</div>
      <div><label class="lb">Quando alguém mandar</label><input class="inp" id="arG" placeholder="Ex.: bom dia"></div>
      <div><label class="lb">O bot responde</label><textarea class="inp" id="arR" style="min-height:110px" placeholder="Ex.: Bom dia! ☀️"></textarea></div>
      <button class="btn pri" id="arOk">${ic('plus')}Adicionar</button></div></div>
      <div class="box"><div class="hd"><h2>Respostas</h2><span class="tag">${r.itens.length}</span></div><div class="list">${r.itens.map(x => `<div class="it"><span class="nic ac">${ic('resposta')}</span><div class="t"><b>"${esc(x.gatilho)}"</b><span>${x.tipo === 'text' ? esc(x.resposta) : esc(x.tipo)}</span></div><button class="btn ic sm ghost" title="Apagar" data-a="${esc(x.id)}" style="color:var(--bad)">${ic('lixo')}</button></div>`).join('') || `<div class="empty">${fi('comment-alt-dots', 30)}<div style="margin-top:10px">Nenhuma resposta automática.</div></div>`}</div></div></div>`;
    $('#arOk').onclick = async () => { await faz(() => api('/api/autorespostas', { gatilho: $('#arG').value, resposta: $('#arR').value }), 'Resposta adicionada'); pintar(); };
    $$('[data-a]', v).forEach(b => b.onclick = async () => { if (!await confirma('Apagar resposta?', 'O bot para de responder essa mensagem.', { ok: 'Apagar', perigo: true })) return; await faz(() => api('/api/autorespostas', { apagar: b.dataset.a }), 'Resposta apagada'); pintar(); });
  };
  await pintar();
};

/* ---------- aluguel ---------- */
V.aluguel = async (v) => {
  let filtro = 'todos';
  const pintar = async () => {
    const r = await api('/api/alugueis');
    const vence = (x) => x.permanente ? '<span class="tag ok">permanente</span>' : !x.expira ? '<span class="tag">sem aluguel</span>' : x.expira < Date.now() ? '<span class="tag bad">vencido</span>' : x.expira - Date.now() < 3 * 864e5 ? `<span class="tag warn">vence ${emQuanto(x.expira)}</span>` : `<span class="tag ac">vence ${emQuanto(x.expira)}</span>`;
    const lista = r.itens.filter(x => filtro === 'todos' || (filtro === 'ativos' && x.ativo) || (filtro === 'vencendo' && x.expira && !x.permanente && x.expira - Date.now() < 3 * 864e5) || (filtro === 'sem' && !x.ativo));
    v.innerHTML = `<div class="box"><label class="op"><div class="t"><b>Modo aluguel</b><span>Ligado: o bot só funciona nos grupos com aluguel ativo</span></div>${sw('id="alM"', r.modo)}</label></div>
    <div class="row mt"><div class="seg" id="alF">${[['todos', 'Todos'], ['ativos', 'Ativos'], ['vencendo', 'Vencendo'], ['sem', 'Sem aluguel']].map(([k, n]) => `<button data-f="${k}" class="${filtro === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="grow"></div><button class="btn" id="alC">${ic('chave')}Criar código</button></div>
    <div class="box mt"><div class="list">${lista.map(x => `<div class="it">${avatar(x.nome || '#', x.noBot ? x.id : null, 34)}<div class="t"><b>${esc(x.nome || x.id)}</b><span>${x.noBot ? `${x.membros} membros` : 'o bot não está mais no grupo'}${x.expira && !x.permanente ? ' · até ' + dataBR(x.expira) : ''}</span></div>${vence(x)}<button class="btn sm" data-g="${x.id}" data-nm="${esc(x.nome || x.id)}">${x.ativo ? 'Renovar' : 'Ativar'}</button></div>`).join('') || '<div class="empty">Nada aqui</div>'}</div></div>
    ${r.codigos.length ? `<div class="box mt"><div class="hd"><h2>Códigos sem uso</h2><span class="tag">${r.codigos.length}</span></div><div class="list">${r.codigos.map(c => `<div class="it"><span class="nic ac">${ic('chave')}</span><div class="t"><b class="mono">${esc(c.codigo)}</b><span>${c.dias === 'permanent' ? 'permanente' : c.dias + ' dias'}${c.grupo ? ' · grupo específico' : ''}</span></div><button class="btn sm ghost" onclick="navigator.clipboard.writeText('${esc(c.codigo)}');toast('Código copiado')">${ic('copiar')}</button></div>`).join('')}</div></div>` : ''}`;
    $('#alM').onchange = async (e) => { await faz(() => api('/api/aluguel', { modo: e.target.checked }), e.target.checked ? 'Modo aluguel ligado' : 'Modo aluguel desligado'); };
    $$('#alF button').forEach(b => b.onclick = () => { filtro = b.dataset.f; pintar(); });
    const escolherDias = (titulo, cb) => { const o = dlg(titulo, `<div class="col"><div class="seg" id="dS">${[['7', '7 dias'], ['15', '15 dias'], ['30', '30 dias'], ['90', '90 dias'], ['permanent', 'Para sempre']].map(([d, n], i) => `<button data-d="${d}" class="${i === 2 ? 'on' : ''}">${n}</button>`).join('')}</div><div><label class="lb">Ou quantos dias</label><input class="inp" id="dN" type="number" min="1" placeholder="30"></div></div>`, { tam: 'sm', pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="dOk">Confirmar</button>' }); let d = '30'; $$('#dS button', o).forEach(b => b.onclick = () => { d = b.dataset.d; $$('#dS button', o).forEach(x => x.classList.toggle('on', x === b)); }); $('#dOk', o).onclick = async () => { const n = $('#dN', o).value; await cb(n ? Number(n) : d === 'permanent' ? 'permanent' : Number(d)); o.fechar(); }; };
    $$('[data-g]', v).forEach(b => b.onclick = () => escolherDias(`Aluguel: ${b.dataset.nm}`, async (dias) => { await faz(() => api('/api/aluguel', { gid: b.dataset.g, dias }), 'Aluguel salvo'); pintar(); }));
    $('#alC').onclick = () => escolherDias('Criar código de aluguel', async (dias) => { const x = await faz(() => api('/api/aluguel', { codigo: true, dias })); dlg('Código criado', `<div style="text-align:center"><div class="mono" style="font-size:26px;font-weight:600;">${esc(x.codigo)}</div><div class="sm mut mt">Mande no grupo para ativar o aluguel.</div></div>`, { tam: 'sm', pes: `<button class="btn pri" onclick="navigator.clipboard.writeText('${esc(x.codigo)}');toast('Código copiado')">Copiar</button>` }); pintar(); });
  };
  await pintar();
};

/* ---------- agendados ---------- */
V.agendados = async (v) => {
  const [gr, r0] = await Promise.all([api('/api/grupos').catch(() => ({ grupos: [] })), api('/api/agenda')]);
  const REP = { nao: 'uma vez', hora: 'toda hora', diario: 'todo dia', semanal: 'toda semana' };
  const pintar = async (r) => {
    r = r || await api('/api/agenda');
    for (const nb of [$('#nAg'), $('#nAg2')]) if (nb) { nb.style.display = r.itens.length ? '' : 'none'; nb.textContent = r.itens.length; }
    v.innerHTML = `<div class="row"><div class="grow"><div class="sm mut">Mensagens que o bot manda sozinho na hora marcada. Podem repetir toda hora, todo dia ou toda semana.</div></div><button class="btn pri" onclick="novoAgenda()">${ic('plus')}Agendar mensagem</button></div>
    <div class="box mt"><div class="hd"><h2>Próximos envios</h2><span class="tag">${r.itens.length}</span></div><div class="list">${r.itens.map(i => `<div class="it"><span class="nic ac">${fi('calendar-clock', 15)}</span><div class="t"><b>${esc(i.texto || (i.imagem ? 'Imagem' : 'Mensagem'))}</b><span>${new Date(i.quando).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${esc(i.paraNome)} · ${REP[i.repetir] || 'uma vez'}${i.imagem ? ' · com imagem' : ''}${i.marcarTodos ? ' · marca todos' : ''}</span></div><span class="tag ${i.quando - Date.now() < 3600e3 ? 'warn' : ''} hide-m">${emQuanto(i.quando)}</span><button class="btn ic sm ghost" title="Enviar agora" data-ag="${i.id}">${ic('play')}</button><button class="btn ic sm ghost" title="Apagar" data-ap="${i.id}" style="color:var(--bad)">${ic('lixo')}</button></div>`).join('') || `<div class="empty">${fi('calendar-clock', 34)}<div style="margin-top:10px">Nada agendado ainda.</div></div>`}</div></div>`;
    $$('[data-ag]', v).forEach(b => b.onclick = async () => { await faz(() => api('/api/agenda/agora', { id: b.dataset.ag }), 'Enviado agora'); pintar(); });
    $$('[data-ap]', v).forEach(b => b.onclick = async () => { if (!await confirma('Apagar agendamento?', 'Ele não vai mais ser enviado.', { ok: 'Apagar', perigo: true })) return; await faz(() => api('/api/agenda/apagar', { id: b.dataset.ap }), 'Agendamento apagado'); pintar(); });
  };
  window.novoAgenda = () => {
    const d0 = new Date(Date.now() + 3600e3); d0.setMinutes(0, 0, 0);
    const loc = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    let im = null;
    const o = dlg('Agendar mensagem', `<div class="col">
      <div><label class="lb">Para</label><select class="inp" id="aP"><option value="todos">Todos os grupos</option>${gr.grupos.map(g => `<option value="${g.id}">${esc(g.nome)}</option>`).join('')}<option value="num">Um número…</option></select><input class="inp mt" id="aN" placeholder="Nome ou número com DDD" style="display:none"></div>
      <div class="row" style="flex-wrap:nowrap"><div style="flex:1.4"><label class="lb">Quando</label><input class="inp" type="datetime-local" id="aQ" value="${loc(d0)}"></div><div style="flex:1"><label class="lb">Repetir</label><select class="inp" id="aR">${Object.entries(REP).map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select></div></div>
      <div><label class="lb">Mensagem</label><textarea class="inp" id="aT" placeholder="Escreva a mensagem…"></textarea></div>
      <div class="row"><label class="btn">${ic('image')}Imagem<input type="file" accept="image/*" id="aI" hidden></label><span class="sm mut" id="aIn"></span><div class="grow"></div><label class="row sm" style="gap:8px;flex-wrap:nowrap">${sw('id="aM"', false)}Marcar todos</label></div></div>`,
      { pes: '<button class="btn" data-x>Cancelar</button><button class="btn pri" id="aOk">Agendar</button>' });
    buscaPessoa($('#aN', o), { numero: true });
    $('#aP', o).onchange = (e) => { $('#aN', o).style.display = e.target.value === 'num' ? '' : 'none'; };
    $('#aI', o).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; im = await lerArq(f); $('#aIn', o).textContent = f.name; };
    $('#aOk', o).onclick = async () => {
      const para = $('#aP', o).value === 'num' ? $('#aN', o).value : $('#aP', o).value;
      await faz(() => api('/api/agenda', { para, quando: new Date($('#aQ', o).value).getTime(), repetir: $('#aR', o).value, texto: $('#aT', o).value, imagem: im, marcarTodos: $('#aM', o).checked }), 'Mensagem agendada');
      o.fechar(); pintar();
    };
  };
  VIVO.agenda = () => pintar();
  await pintar(r0);
};
const emQuanto = (t) => { const s = (t - Date.now()) / 1000; if (s < 60) return 'agora'; if (s < 3600) return `em ${Math.round(s / 60)} min`; if (s < 86400) return `em ${Math.round(s / 3600)} h`; return `em ${Math.round(s / 86400)} d`; };

/* ---------- aparência ---------- */
V.aparencia = async (v) => {
  const seg = (attr, lista, at) => `<div class="seg" ${attr}>${lista.map(([x, n]) => `<button data-v="${x}" class="${at === x ? 'on' : ''}" aria-pressed="${at === x}">${n}</button>`).join('')}</div>`;
  const op = (k, nome, desc, lista) => `<div class="op" style="cursor:default"><div class="t"><b>${nome}</b>${desc ? `<span>${desc}</span>` : ''}</div>${seg(`data-ap="${k}"`, lista, APAR[k])}</div>`;
  const FUNDOS = { padrao: ['Padrão', '#ffffff', '#141817'], carvao: ['Carvão', '#f3eee6', '#1c1a18'], marinho: ['Marinho', '#dbe5f0', '#152132'], musgo: ['Musgo', '#d9e6dc', '#18221b'], vinhof: ['Vinho', '#ecdbe3', '#23161c'], preto: ['Puro', '#ffffff', '#000000'] };
  const pintar = () => {
    const c = document.documentElement.dataset.cor || 'garrafa', cl = document.documentElement.classList.contains('claro');
    por(v, `<div class="box" style="max-width:920px">
      <div class="op" style="cursor:default"><div class="t"><b>Tema</b><span>Automático segue o celular ou o computador</span></div>${seg('id="apT"', [['claro', 'Claro'], ['escuro', 'Escuro'], ['auto', 'Automático']], temaSalvo())}</div>
      <div class="op" style="cursor:default;flex-wrap:wrap"><div class="t" style="flex-basis:100%"><b>Cor de destaque</b><span>Vale para o painel, o site dos jogadores e as imagens do .bolsa e do .investimentos</span></div><div class="cores">${Object.entries(CORES).map(([k, x]) => `<button class="cor ${c === k ? 'on' : ''}" data-cor="${k}" aria-pressed="${c === k}"><i style="background:linear-gradient(135deg,${x[1]} 50%,${x[2]} 50%)"></i>${x[0]}</button>`).join('')}</div></div>
      <div class="op" style="cursor:default;flex-wrap:wrap"><div class="t" style="flex-basis:100%"><b>Cor do fundo</b><span>Cada uma tem a versão clara e a escura</span></div><div class="cores">${Object.entries(FUNDOS).map(([k, x]) => `<button class="cor ${APAR.fundo === k ? 'on' : ''}" data-fd="${k}" aria-pressed="${APAR.fundo === k}"><i style="background:${x[cl ? 1 : 2]};box-shadow:inset 0 0 0 1px var(--bd2)"></i>${x[0]}</button>`).join('')}</div></div>
      ${op('cantos', 'Cantos', '', [['retos', 'Retos'], ['suaves', 'Suaves'], ['redondos', 'Redondos']])}
      ${op('dens', 'Espaço entre linhas', 'Compacto mostra mais coisas na mesma tela', [['normal', 'Confortável'], ['compacta', 'Compacto']])}
      ${op('escala', 'Tamanho do texto', '', [['90', 'Menor'], ['100', 'Normal'], ['110', 'Maior'], ['120', 'Grande']])}
      <div class="hide-m">${op('menu', 'Páginas da área', 'No computador: em coluna do lado ou em linha embaixo do título', [['lado', 'Do lado'], ['topo', 'Em cima']])}</div>
      ${op('faixa', 'Faixa de cotações', 'Os preços da bolsa no alto das telas de economia', [['nao', 'Esconder'], ['parada', 'Parada'], ['corre', 'Correndo']])}
      <div class="op" style="cursor:default"><div class="t"><span>Fora a cor de destaque, tudo fica salvo só neste navegador.</span></div><button class="btn" id="apZ">Voltar ao padrão</button></div>
    </div>`);
    $$('#apT button').forEach(b => b.onclick = () => { salvaTema(b.dataset.v); pintar(); });
    $$('button[data-cor]', v).forEach(b => b.onclick = () => { cor(b.dataset.cor); pintar(); });
    $$('button[data-fd]', v).forEach(b => b.onclick = () => { aparencia('fundo', b.dataset.fd); pintar(); });
    $$('[data-ap]', v).forEach(g => $$('button', g).forEach(b => b.onclick = () => { aparencia(g.dataset.ap, b.dataset.v); pintar(); }));
    $('#apZ').onclick = () => { Object.assign(APAR, APAR_P); aparencia('dens', 'normal'); if (document.documentElement.dataset.cor !== 'garrafa') cor('garrafa'); salvaTema('claro'); pintar(); };
  };
  pintar();
};

/* ---------- registros ---------- */
V.registros = async (v) => {
  const r = await api('/api/registros');
  const P = ST?.bot.prefixo || '!';
  const linha = (g, botoes) => `<div class="it">${avatar(g.nome, g.gid, 40)}<div class="t"><b>${esc(g.nome)}</b><span>${N(g.membros)} membros${g.codigo ? ` · ${esc(g.codigo)}` : ''}${g.quem ? ` · por ${esc(g.quem)}` : ''}${g.em ? ` · ${dataBR(g.em)}` : ''}</span></div><div class="row" style="flex-wrap:nowrap">${botoes(g)}</div></div>`;
  const vazio = (t) => `<div class="empty">${t}</div>`;
  v.innerHTML = `
  <div class="kgrid k4" style="margin-top:0">
    <div class="box kc">${fi('badge-check')}<div class="v num">${N(r.grupos.length)}</div><div class="l">Grupos registrados</div></div>
    <div class="box kc">${fi('stopwatch')}<div class="v num">${N(r.pendentes.length)}</div><div class="l">Em análise</div><div class="s">${r.cfg.registroGrupoAnalise ? 'você aprova cada um' : 'análise desligada'}</div></div>
    <div class="box kc">${fi('users-alt')}<div class="v num">${N(r.semRegistro.length)}</div><div class="l">Grupos sem registro</div><div class="s">${r.cfg.registroGrupo ? 'comandos bloqueados neles' : 'registro desligado'}</div></div>
    <div class="box kc">${fi('id-badge')}<div class="v num">${N(r.pv)}</div><div class="l">Pessoas registradas</div><div class="s">no privado</div></div>
  </div>
  <div class="grid c2 mt" style="align-items:start"><div class="col">
    <div class="box"><div class="hd"><h2>Como funciona</h2></div>
      <label class="op"><div class="t"><b>Registro de grupos</b><span>Grupo sem registro fica com os comandos bloqueados até um adm aceitar os termos (${esc(P)}registrargp)</span></div>${sw('data-o="registroGrupo"', r.cfg.registroGrupo)}</label>
      <label class="op"><div class="t"><b>Grupos em análise</b><span>Depois que o adm aceita, você aprova cada grupo aqui</span></div>${sw('data-o="registroGrupoAnalise"', r.cfg.registroGrupoAnalise)}</label>
      <label class="op"><div class="t"><b>Registro no privado</b><span>No PV, quem não se registrou só consegue usar ${esc(P)}registrar</span></div>${sw('data-o="registroPv"', r.cfg.registroPv)}</label>
    </div>
    <div class="box"><div class="hd"><h2>Em análise</h2><span class="sub">pedidos esperando você</span></div><div class="list">${r.pendentes.map(g => linha(g, x => `<button class="btn sm pri" data-a="aprovar" data-g="${x.gid}">${ic('certo')}Aprovar</button><button class="btn sm bad" data-a="recusar" data-g="${x.gid}">Recusar</button>`)).join('') || vazio('Nenhum pedido agora.')}</div></div>
    <div class="box"><div class="hd"><h2>Regras do registro</h2></div><div class="bd col">
      <div><label class="lb">Registro de grupo vale quantos dias</label><div class="row" style="flex-wrap:nowrap"><input class="inp" type="number" min="0" max="3650" id="rDias" value="${r.cfg.registroGrupoDias}"><button class="btn" id="rDiasOk">Salvar</button></div><div class="sm mut" style="margin-top:6px">0 = vale para sempre. Quando vence, um adm renova com ${esc(P)}registrargp.</div></div>
      <div><label class="lb">Termos de uso (o que a pessoa aceita no registro)</label><textarea class="inp" id="rTermos" maxlength="2000" placeholder="Vazio = usa os termos padrão do bot">${esc(r.cfg.registroTermos)}</textarea><div class="row mt"><div class="grow sm mut">Use *negrito* e quebras de linha como no WhatsApp.</div><button class="btn pri" id="rTermosOk">Salvar termos</button></div></div>
    </div></div>
  </div><div class="col">
    <div class="box"><div class="hd"><h2>Sem registro</h2><span class="sub">${N(r.semRegistro.length)} grupo(s)</span><div class="grow"></div>${r.semRegistro.length ? `<button class="btn sm" id="rTodos">${ic('certo')}Registrar todos</button>` : ''}</div><div class="list" style="max-height:420px;overflow:auto">${r.semRegistro.map(g => linha(g, x => `<button class="btn sm" data-a="registrar" data-g="${x.gid}">Registrar</button>`)).join('') || vazio(ST?.bot.conectado ? 'Todos os grupos estão registrados.' : 'Conecte o bot para ver os grupos.')}</div></div>
    <div class="box"><div class="hd"><h2>Registrados</h2><span class="sub">${N(r.grupos.length)} grupo(s)</span></div><div class="list" style="max-height:520px;overflow:auto">${r.grupos.map(g => linha(g, x => `${r.cfg.registroGrupoDias ? `<button class="btn sm ghost" data-a="renovar" data-g="${x.gid}" title="Renovar">${ic('atualizar')}</button>` : ''}<button class="btn sm ghost" data-a="remover" data-g="${x.gid}" title="Remover registro">${ic('lixo')}</button>`)).join('') || vazio('Nenhum grupo registrado ainda.')}</div></div>
  </div></div>`;
  $$('[data-o]', v).forEach(i => i.onchange = async () => { try { const x = await api('/api/config', { chave: i.dataset.o, valor: i.checked }); toast(`${x.valor ? 'Ligado' : 'Desligado'}`); V.registros(v); } catch (e) { i.checked = !i.checked; toast(esc(e.message), 'erro'); } });
  const acao = async (corpo, ok) => { await faz(() => api('/api/registros/grupo', corpo), ok); V.registros(v); };
  $$('[data-a]', v).forEach(b => b.onclick = async () => {
    const a = b.dataset.a, gid = b.dataset.g, nome = b.closest('.it')?.querySelector('b')?.textContent || 'grupo';
    if (a === 'recusar') { const o = dlg(`Recusar ${esc(nome)}`, `<label class="lb">Motivo (vai para o grupo)</label><input class="inp" id="rMot" maxlength="300" placeholder="opcional">`, { tam: 'sm', pes: `<button class="btn" data-x>Cancelar</button><button class="btn bad" id="rMotOk">Recusar</button>` }); $('#rMotOk', o).onclick = async () => { o.fechar(); await acao({ acao: 'recusar', gid, motivo: $('#rMot', o).value }, 'Pedido recusado'); }; return; }
    if (a === 'remover' && !(await confirma('Remover registro', `Tirar o registro de <b>${esc(nome)}</b>? Os comandos ficam bloqueados lá até um adm registrar de novo.`, { ok: 'Remover', perigo: true }))) return;
    b.disabled = true;
    await acao({ acao: a, gid }, { aprovar: 'Grupo aprovado — avisei no grupo', registrar: 'Grupo registrado — avisei no grupo', renovar: 'Registro renovado', remover: 'Registro removido' }[a]).catch(() => { b.disabled = false; });
  });
  const bT = $('#rTodos'); if (bT) bT.onclick = async () => { if (!(await confirma('Registrar todos', `Registrar os <b>${N(r.semRegistro.length)}</b> grupos de uma vez? (sem mandar mensagem neles)`, { ok: 'Registrar todos' }))) return; const x = await faz(() => api('/api/registros/grupo', { acao: 'registrarTodos' })); toast(`${N(x.feitos)} grupo(s) registrados`); V.registros(v); };
  $('#rDiasOk').onclick = () => faz(() => api('/api/config', { chave: 'registroGrupoDias', valor: $('#rDias').value }), 'Validade salva');
  $('#rTermosOk').onclick = () => faz(() => api('/api/config', { chave: 'registroTermos', valor: $('#rTermos').value }), (x) => x.valor ? 'Termos salvos' : 'Voltaram os termos padrão');
};

/* ---------- comandos bloqueados ---------- */
V.bloqueios = async (v) => {
  const r = await api('/api/bloqueioscmd');
  const P = ST?.bot.prefixo || '!';
  v.innerHTML = `<div class="grid c12" style="align-items:start">
    <div class="box"><div class="hd"><h2>Bloquear um comando</h2><span class="sub">para todo mundo, em todo lugar</span></div><div class="bd col">
      <div><label class="lb">Comando</label><input class="inp mono" id="bCmd" placeholder="ex.: play" maxlength="40"></div>
      <div><label class="lb">Motivo (aparece para quem tentar usar)</label><input class="inp" id="bMot" maxlength="200" placeholder="ex.: em manutenção"></div>
      <button class="btn pri" id="bOk">${ic('tranca')}Bloquear</button>
      <div class="sm mut">Você (dono) também é bloqueado. Leva até 1 minuto para valer. No WhatsApp: ${esc(P)}blockcmd e ${esc(P)}unblockcmd.</div>
    </div></div>
    <div class="col">
      <div class="box"><div class="hd"><h2>Comandos bloqueados</h2><span class="sub">${N(r.comandos.length)}</span></div><div class="list">${r.comandos.map(c => `<div class="it"><span class="nic bad">${fi('ban', 15)}</span><div class="t"><b class="mono">${esc(P + c.cmd)}</b><span>${esc(c.motivo || 'sem motivo')}${c.em ? ` · ${dataBR(c.em)}` : ''}</span></div><button class="btn sm" data-l="${esc(c.cmd)}">${ic('destranca')}Liberar</button></div>`).join('') || '<div class="empty">Nenhum comando bloqueado.</div>'}</div></div>
      <div class="box"><div class="hd"><h2>Pessoas bloqueadas de usar comandos</h2><span class="sub">${N(r.pessoas.length)}</span><div class="grow"></div><a class="btn sm ghost" href="#usuarios">Gerenciar</a></div><div class="list">${r.pessoas.map(p => `<div class="it">${avatar(p.id, null, 36)}<div class="t"><b>${esc(String(p.id).split('@')[0])}</b><span>${esc(p.motivo || 'sem motivo')}</span></div></div>`).join('') || '<div class="empty">Ninguém bloqueado.</div>'}</div></div>
    </div></div>`;
  $('#bOk').onclick = async () => { await faz(() => api('/api/bloqueioscmd', { acao: 'bloquear', cmd: $('#bCmd').value, motivo: $('#bMot').value }), 'Comando bloqueado'); V.bloqueios(v); };
  $('#bCmd').onkeydown = (e) => { if (e.key === 'Enter') $('#bOk').click(); };
  $$('[data-l]', v).forEach(b => b.onclick = async () => { await faz(() => api('/api/bloqueioscmd', { acao: 'liberar', cmd: b.dataset.l }), 'Comando liberado'); V.bloqueios(v); });
};

/* ---------- conta e diagnóstico ---------- */
V.backups = async (v) => {
  const B = await api('/api/backups'); const c = B.cfg;
  const tam = (b) => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB';
  const nomeB = (b) => b.motivo === 'antes-de-restaurar' ? '🛟 Antes de restaurar' : b.motivo === 'manual' ? '✋ Manual' : '🤖 Automático';
  v.innerHTML = `<div class="grid c3">
    <div class="box kc"><div class="t">Backups guardados</div><div class="v num">${B.lista.length}</div><div class="s">os automáticos guardam os últimos ${c.guardar}</div></div>
    <div class="box kc"><div class="t">Último</div><div class="v" style="font-size:20px">${B.lista[0] ? quando(B.lista[0].t) : '—'}</div><div class="s">${B.lista[0] ? `${N(B.lista[0].arquivos)} arquivos · ${tam(B.lista[0].bytes)}` : 'nenhum ainda'}</div></div>
    <div class="box kc"><div class="t">Situação</div><div class="v" style="font-size:20px;color:${c.ligado ? 'var(--ok)' : 'var(--bad)'}">${c.ligado ? 'Ligado' : 'Desligado'}</div><div class="s">todo dia às ${c.hora}h</div></div>
  </div>
  <div class="grid c21 mt" style="align-items:start">
    <div class="box"><div class="hd"><h2>Backups dos dados</h2><span class="sub">economia, grupos, usuários e configurações (a sessão do WhatsApp tem backup próprio)</span><div class="grow"></div><button class="btn sm pri" id="bkF">Fazer backup agora</button></div>
      <div class="list">${B.lista.map(b => `<div class="it"><span class="nic">${b.motivo === 'antes-de-restaurar' ? '🛟' : '💾'}</span><div class="t"><b>${esc(new Date(b.t || 0).toLocaleString('pt-BR'))}</b><span>${nomeB(b)} · ${N(b.arquivos)} arquivos · ${tam(b.bytes)}</span></div><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-bkr="${esc(b.nome)}">↩️ Restaurar</button><button class="btn sm ghost" data-bka="${esc(b.nome)}" title="Apagar"></button></div></div>`).join('') || '<div class="empty">Nenhum backup ainda. O primeiro sai sozinho 1 minuto depois do bot ligar, ou toque em "Fazer backup agora".</div>'}</div></div>
    <div class="box"><div class="hd"><h2>Ajustes</h2></div>
      <label class="op"><div class="t"><b>Backup automático</b><span>uma vez por dia</span></div>${sw('id="bkL"', c.ligado)}</label>
      <div class="op" style="cursor:default"><div class="t"><b>Horário</b><span>0 a 23</span></div><div class="row" style="flex-wrap:nowrap"><input class="inp num" id="bkH" value="${c.hora}" style="width:80px;height:36px"><button class="btn sm" id="bkHs">Salvar</button></div></div>
      <div class="op" style="cursor:default"><div class="t"><b>Quantos guardar</b><span>os mais antigos são apagados</span></div><div class="row" style="flex-wrap:nowrap"><input class="inp num" id="bkG" value="${c.guardar}" style="width:80px;height:36px"><button class="btn sm" id="bkGs">Salvar</button></div></div>
      <div class="bd sm mut">📁 Ficam na pasta <b>dados/backups-auto</b>, fora da pasta database. Se ela for apagada, os backups continuam lá.<br><br>↩️ Restaurar guarda antes uma cópia do estado atual (🛟), então dá para desfazer.</div>
    </div>
  </div>`;
  const acao = (b, ok) => faz(() => api('/api/backups/acao', b), ok).then(() => V.backups(v));
  $('#bkF').onclick = () => acao({ acao: 'fazer' }, r => r.msg);
  $$('[data-bkr]').forEach(bt => bt.onclick = async () => { if (!(await confirma('Restaurar este backup?', 'Os dados do bot voltam para como estavam nesse dia. Antes, eu guardo uma cópia do estado atual para você poder desfazer. Depois reinicie o bot.', { ok: 'Restaurar', perigo: true }))) return; await faz(() => api('/api/backups/acao', { acao: 'restaurar', nome: bt.dataset.bkr }), r => r.msg); if (await confirma('Reiniciar o bot agora?', 'Para todos os sistemas carregarem os dados restaurados.', { ok: 'Reiniciar' })) { await api('/api/reiniciar', {}); toast('Reiniciando…'); } else V.backups(v); });
  $$('[data-bka]').forEach(bt => bt.onclick = async () => { if (await confirma('Apagar este backup?', 'Não dá para desfazer.', { ok: 'Apagar', perigo: true })) acao({ acao: 'apagar', nome: bt.dataset.bka }, 'Apagado'); });
  $('#bkL').onchange = (e) => acao({ acao: 'config', ligado: e.target.checked }, 'Salvo');
  $('#bkHs').onclick = () => acao({ acao: 'config', hora: $('#bkH').value }, 'Salvo');
  $('#bkGs').onclick = () => acao({ acao: 'config', guardar: $('#bkG').value }, 'Salvo');
};
V.conta = async (v) => {
  const c = await api('/api/conta');
  const rs = c.restricao, e = c.envio || {};
  const taxa = (e.ok || 0) + (e.falhou || 0) ? Math.round((e.ok || 0) / ((e.ok || 0) + (e.falhou || 0)) * 100) : 100;
  const restr = rs?.ativa ? `<span class="tag bad">Restrita até ${esc(new Date(rs.ate).toLocaleString('pt-BR'))}</span>` : rs ? '<span class="tag ok">Sem restrição</span>' : '<span class="tag">Ainda não consultado</span>';
  v.innerHTML = `
  <div class="grid c21">
    <div class="box hero" style="padding:28px 30px"><div class="eb"><span class="dot ${c.conectado ? 'ok' : 'bad'}"></span>${c.conectado ? 'conectado' : 'desconectado'}</div>
      <h2 style="font-size:30px">${c.numero ? esc(tel(c.numero)) : 'Bot desconectado'}</h2>
      <p>${esc(c.nomeWa || '')}${c.lid ? ` · LID ${esc(c.lid)}` : ''}</p>
      <div class="row">${restr}<span class="pill">${fi('paper-plane', 14)} ${N(e.ok || 0)} enviadas</span><span class="pill">${N(e.falhou || 0)} falharam</span><span class="pill">${taxa}% de sucesso</span></div>
      <div class="row mt"><button class="btn pri" id="cCons">${ic('atualizar')}Consultar o WhatsApp agora</button></div>
    </div>
    <div class="box"><div class="hd"><h2>Versões</h2></div><div class="bd"><div class="kv">
      <span>Bot</span><span>v${esc(c.versoes.bot)}</span><span>Baileys</span><span>${esc(c.versoes.baileys)}</span><span>WhatsApp Web</span><span>${esc(c.versoes.whatsappWeb)}</span><span>Node.js</span><span>${esc(c.versoes.node)}</span>
      <span>Limite de conversas novas</span><span>${c.limite ? esc(c.limite.capping_status === 'NONE' ? 'sem limite' : `${c.limite.used_quota}/${c.limite.total_quota}`) : '—'}</span>
      <span>Consultado</span><span>${c.consultadoEm ? quando(c.consultadoEm) : '—'}</span>
    </div></div></div>
  </div>
  ${rs?.ativa ? `<div class="box mt" style="border-color:rgba(251,113,133,.5)"><div class="bd row"><span class="nic bad">${ic('alerta')}</span><div class="t grow"><b>A conta do bot está restrita pelo WhatsApp</b><div class="sm mut">Até ${esc(new Date(rs.ate).toLocaleString('pt-BR'))} (${esc(rs.tipo || '')}). O bot pausa as respostas sozinho e volta quando acabar. Evite transmissões e divulgações até lá.</div></div></div></div>` : ''}
  <div class="grid c2 mt" style="align-items:start">
    <div class="col">
      <div class="box"><div class="hd"><h2>Link do painel</h2><span class="sub">ele é a senha — não compartilhe</span></div><div class="bd col">
        <div class="linkbox"><span id="cLink">${esc(c.painel.link || location.origin + '/?t=' + TOKEN)}</span><button class="btn sm" id="cCopia">${ic('copiar')}Copiar</button></div>
        <div class="sm mut">De outro aparelho na mesma rede (Wi-Fi): troque "localhost" pelo IP do computador do bot.</div>
        <div class="row"><button class="btn" id="cSenha">${ic('chave')}Trocar a senha do link</button></div>
      </div></div>
      <div class="box"><div class="hd"><h2>Inteligência artificial</h2></div><div class="bd">${c.ia.foraDoAr.length ? `<div class="sm" style="margin-bottom:10px">Estes modelos saíram do ar e o bot já trocou sozinho por outro:</div><div class="cmds">${c.ia.foraDoAr.map(m => `<span class="ck">${esc(m)}</span>`).join('')}</div>` : '<div class="row"><span class="tag ok">Tudo certo</span><span class="sm mut">nenhum modelo de IA fora do ar desde que o bot ligou</span></div>'}</div></div>
    </div>
    <div class="box"><div class="hd"><h2>Diagnóstico de hoje</h2><span class="sub">conexões, recusas e restrições</span></div><div class="term" style="height:auto;max-height:460px;min-height:160px;border:0;border-radius:0 0 var(--r) var(--r);box-shadow:none">${c.diagHoje.map(l => `<div class="ln ${/RECUSADA|ERRO|RESTRI.*restrita|fechada/i.test(l) ? 'erro' : /LENTO|DEMORADO/i.test(l) ? 'aviso' : ''}">${esc(l)}</div>`).join('') || '<div class="ln">Nada registrado hoje.</div>'}</div></div>
  </div>`;
  $('#cCons').onclick = async (ev) => { ev.currentTarget.disabled = true; await faz(() => api('/api/conta/consultar', {}), 'Consulta feita').catch(() => { }); V.conta(v); };
  $('#cCopia').onclick = () => { navigator.clipboard?.writeText($('#cLink').textContent).then(() => toast('Link copiado'), () => toast('Não consegui copiar', 'erro')); };
  $('#cSenha').onclick = async () => {
    if (!(await confirma('Trocar a senha', 'O link antigo para de funcionar em todos os aparelhos. Este navegador já entra com o link novo.', { ok: 'Trocar' }))) return;
    const x = await faz(() => api('/api/painel/novasenha', {}));
    TOKEN = x.token; localStorage.setItem('astaToken', TOKEN);
    toast('Senha trocada — reconectando…'); setTimeout(() => location.reload(), 1500);
  };
};

/* ---------- sub-bots ---------- */
V.subbots = async (v) => {
  const r = await api('/api/subbots');
  const P = ST?.bot.prefixo || '!';
  v.innerHTML = `<div class="box"><div class="hd"><h2>Sub-bots</h2><span class="sub">${N(r.lista.length)} cadastrado(s) · ${N(r.lista.filter(b => b.isActive).length)} ligado(s)</span></div>
    <div class="list">${r.lista.map(b => `<div class="it"><span class="nic ${b.isActive ? 'ok' : ''}">${fi('robot', 16)}</span><div class="t"><b>${esc(b.number || b.phoneNumber)}</b><span>${b.isActive ? 'ligado' : esc(b.status)} · dono ${esc(String(b.ownerNumber || '-').split('@')[0])} · última conexão ${esc(b.lastConnection === 'Nunca' ? 'nunca' : dataBR(b.lastConnection))}</span></div><div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-r="${esc(b.id)}">${ic('reiniciar')}Reconectar</button><button class="btn sm ghost" data-x2="${esc(b.id)}" title="Remover">${ic('lixo')}</button></div></div>`).join('') || `<div class="vazio" style="margin:18px;border-radius:var(--r)">Nenhum sub-bot ainda.<br><span class="sm mut">No WhatsApp, mande <b class="mono">${esc(P)}addsubbot</b> para criar um.</span></div>`}</div></div>`;
  $$('[data-r]', v).forEach(b => b.onclick = async () => { b.disabled = true; await faz(() => api('/api/subbots', { acao: 'reconectar', id: b.dataset.r }), (x) => esc(x.msg)).catch(() => { }); setTimeout(() => V.subbots(v), 2500); });
  $$('[data-x2]', v).forEach(b => b.onclick = async () => { if (!(await confirma('Remover sub-bot', 'Desconecta e apaga a sessão desse sub-bot.', { ok: 'Remover', perigo: true }))) return; await faz(() => api('/api/subbots', { acao: 'remover', id: b.dataset.x2 }), 'Sub-bot removido'); V.subbots(v); });
};

/* ---------- manutenção ---------- */
V.sistema = async (v) => {
  const pintar = async () => {
    const r = await api('/api/sistema');
    const card = (icn, t, x, sub) => `<div class="box stat" style="padding-bottom:16px"><div class="l"><span class="tile">${fi(icn)}</span>${t}</div><div class="v num">${x}</div><div class="s">${sub}</div></div>`;
    v.innerHTML = `<div class="grid c4">${card('database', 'Dados do bot', tamTxt(r.banco.bytes), `${N(r.banco.arquivos)} arquivos`)}${card('picture', 'Cache de figurinhas', tamTxt(r.cache.bytes), `${N(r.cache.arquivos)} arquivos`)}${card('time-past', 'Arquivos temporários', tamTxt(r.tmp.bytes), `${N(r.tmp.arquivos)} arquivos`)}${card('memo-pad', 'Registro de comandos', tamTxt(r.logs.bytes), 'últimos 7 dias')}</div>
    <div class="grid c2 mt" style="align-items:start">
      <div class="box"><div class="hd"><h2>Limpeza e backup</h2></div><div class="list">
        <div class="it"><span class="nic ac">${ic('limpar')}</span><div class="t"><b>Limpar arquivos temporários</b><span>Sobras de figurinhas, vídeos e downloads · ${tamTxt(r.tmp.bytes)}</span></div><button class="btn sm" data-l="tmp">Limpar</button></div>
        <div class="it"><span class="nic ac">${ic('borracha')}</span><div class="t"><b>Limpar cache de figurinhas</b><span>Figurinhas repetidas serão feitas de novo · ${tamTxt(r.cache.bytes)}</span></div><button class="btn sm" data-l="cache">Limpar</button></div>
        <div class="it"><span class="nic ac">${ic('baixar')}</span><div class="t"><b>Baixar backup dos dados</b><span>Grupos, registros, economia e configurações (sem a sessão do WhatsApp)</span></div><button class="btn sm" onclick="backup()">Baixar</button></div>
        <div class="it"><span class="nic warn">${ic('reiniciar')}</span><div class="t"><b>Reiniciar o bot</b><span>Desliga e liga de novo (uns 20 segundos)</span></div><button class="btn sm" onclick="reiniciar()">Reiniciar</button></div>
      </div></div>
      <div class="box"><div class="hd"><h2>Computador</h2></div><div class="list">
        ${[['Sistema', r.plataforma], ['Node.js', r.node], ['PC ligado há', dur(r.uptimePc)], ['Sessão do WhatsApp', tamTxt(r.sessao.bytes)], ['Processo', 'PID ' + r.pid], ['Pasta do bot', r.pasta]].map(([a, b]) => `<div class="it"><div class="t"><span>${a}</span></div><b class="sm mono" style="font-weight:500;text-align:right;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b)}</b></div>`).join('')}
      </div></div></div>`;
    $$('[data-l]', v).forEach(b => b.onclick = async () => { const x = await faz(() => api('/api/limpar', { alvo: b.dataset.l })); toast(`${tamTxt(x.liberado)} liberados`); pintar(); });
  };
  await pintar();
};

/* =============== global =============== */
async function reiniciar() { if (!await confirma('Reiniciar o bot?', 'O bot desliga e liga de novo. Leva uns 20 segundos.', { ok: 'Reiniciar' })) return; await faz(() => api('/api/reiniciar', {}), 'Reiniciando'); voltar(); }
function voltar() {
  const o = dlg('Reiniciando', '<div class="empty"><span class="spin" style="width:26px;height:26px"></span><div style="margin-top:12px">Esperando o bot voltar…</div></div>', { tam: 'sm' });
  let n = 0; const t = setInterval(async () => { n++; try { const r = await fetch('/api/status', { headers: { 'x-token': TOKEN } }); if (r.ok && n > 2) { clearInterval(t); o.fechar(); toast('O bot voltou'); conectar(); rota(); } } catch { } if (n > 60) { clearInterval(t); o.fechar(); toast('O bot está demorando. Confira o terminal.', 'erro'); } }, 2500);
}
function sair() { localStorage.removeItem('astaToken'); TOKEN = ''; ES?.close(); login(); }
function login(msg) {
  if ($('.login')) return; ES?.close();
  const d = document.createElement('div'); d.className = 'login';
  d.innerHTML = `<div class="box"><h2 style="margin:0 0 6px;font-size:18px">Entrar no painel</h2><p class="mut sm" style="margin:0 0 18px;line-height:1.6">Cole a senha do link que o bot mandou (o que vem depois de <b>?t=</b>) ou abra o link de novo.</p>${msg ? `<div class="tag bad" style="margin-bottom:12px">${esc(msg)}</div>` : ''}<input class="inp" id="lT" placeholder="Senha" autocomplete="off"><button class="btn pri" style="width:100%;margin-top:10px;height:40px" id="lOk">Entrar</button><p class="mut sm" style="margin:16px 0 0">O link aparece no terminal quando o bot liga. Ou mande <b>.web</b> no privado do bot.</p></div>`;
  document.body.appendChild(d);
  const ir = () => { TOKEN = $('#lT').value.trim().replace(/.*[?&]t=/, ''); localStorage.setItem('astaToken', TOKEN); d.remove(); iniciar(); };
  $('#lOk').onclick = ir; $('#lT').onkeydown = (e) => { if (e.key === 'Enter') ir(); };
}
async function iniciar() {
  if (!TOKEN) return login();
  montarNav();
  try { ST = await api('/api/status'); pintarTopo(); } catch { return; }
  pintarSino();
  conectar(); rota();
  api('/api/agenda').then(r => { AG_N = r.itens.length; pintarContas(); }).catch(() => { });
}
iniciar();
