import { secoes as secoesExtras } from '../funcs/mega/index.js';
import { renderMenu } from './_render.js';

export default async function menudown(prefix, botName = 'MeuBot', userName = 'Usuário', design = {}) {
  return renderMenu(prefix, botName, userName, design, [
    {
      t: '⭐ BAIXAR DE VÁRIOS APPS', i: [
        'baixar <link> — vídeo de qualquer app',
        'baixar audio <link> — só o som (mp3)',
        'baixar foto <link> — fotos do post na qualidade original',
        'autobaixar on/off — mandou link, eu pergunto: vídeo ou áudio',
        'playlist <link> [n] — baixa até 10 músicas da playlist',
        'cortar <link> 0:30 1:00 — baixa só o trecho do vídeo',
        'meusdownloads — seus últimos links, com botão para baixar de novo',
        'fila — vê a fila de downloads pesados'
      ]
    },
    {
      t: '🎵 MÚSICA', i: [
        'play <nome ou link> — áudio (com botões ÁUDIO/VÍDEO)',
        'play2 <nome> — outra fonte de áudio',
        'spotify <link ou nome>',
        'soundcloud <link ou nome>',
        'letra <música> — letra da música'
      ]
    },
    { t: '🎬 VÍDEO', i: ['playvid <nome ou link> — vídeo do YouTube'] },
    {
      t: '📥 REDES SOCIAIS', i: [
        'tiktok <link>',
        'instagram <link>',
        'igstory <usuário>',
        'facebook <link>',
        'twitter <link>',
        'kwai <link>',
        'pinterest <busca ou link> — imagem e também vídeo'
      ]
    },
    { t: '📁 ARQUIVOS', i: ['gdrive <link>', 'mediafire <link>'] },
    ...secoesExtras('down', prefix)
  ]);
}
