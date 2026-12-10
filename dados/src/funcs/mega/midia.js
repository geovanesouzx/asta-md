// Efeitos de vídeo e de áudio (ffmpeg) — figurinhas animadas e alteradores
import fs from 'fs';
import path from 'path';
import { ff, comTmp } from './base.js';

export const VFX = {
  reverso: ['Ao contrário', 'reverse'], rapido: ['2x mais rápido', 'setpts=0.5*PTS'], rapido3: ['3x mais rápido', 'setpts=0.33*PTS'], lento: ['Câmera lenta', 'setpts=2*PTS'],
  boomerang: ['Vai e volta', 'BOOM'], espelho: ['Espelhado', 'hflip'], virar: ['De cabeça para baixo', 'vflip'], pb: ['Preto e branco', 'hue=s=0'],
  sepia: ['Sépia', 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131'], blur: ['Desfocado', 'boxblur=6:1'],
  pixel: ['Pixelado', 'scale=iw/12:-2:flags=neighbor,scale=iw*12:-2:flags=neighbor'], negativo: ['Negativo', 'negate'], girar: ['Girando', "rotate='t*2':ow=iw:oh=ih:c=black"],
  zoom: ['Zoom no centro', 'crop=iw/1.6:ih/1.6,scale=iw*1.6:-2'], tremer: ['Tremendo', "crop=in_w-24:in_h-24:'12+12*sin(n*1.7)':'12+12*cos(n*1.3)'"],
  glitch: ['Chuvisco', 'noise=alls=45:allf=t'], vintage: ['Vintage', 'curves=vintage'], neon: ['Contorno neon', 'edgedetect=mode=colormix:high=0.2'],
  arcoiris: ['Cores girando', "hue=h='t*120'"], contraste: ['Mais contraste', 'eq=contrast=1.6'], saturado: ['Cores fortes', 'eq=saturation=2.5'],
  escuro: ['Mais escuro', 'eq=brightness=-0.22'], claro: ['Mais claro', 'eq=brightness=0.22'], quadrado: ['Corte quadrado', "crop='min(iw,ih)':'min(iw,ih)'"],
  vhs: ['Fita VHS', 'noise=alls=18:allf=t,eq=saturation=1.4,curves=vintage']
};
export async function videoFx(buf, chave, { max = 15, semAudio = false } = {}) {
  const vf = VFX[chave][1];
  return comTmp(async (d) => {
    const e = path.join(d, 'in.mp4'), s = path.join(d, 'out.mp4'); fs.writeFileSync(e, buf);
    const base = ['-t', String(max), '-i', e];
    const fim = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
    const par = (v) => `${v},scale=trunc(iw/2)*2:trunc(ih/2)*2`;
    if (vf === 'BOOM') await ff([...base, '-filter_complex', '[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0,scale=trunc(iw/2)*2:trunc(ih/2)*2[v]', '-map', '[v]', '-an', ...fim, s]);
    else if (chave === 'reverso') await ff([...base, '-vf', par('reverse'), ...(semAudio ? ['-an'] : ['-af', 'areverse']), ...fim, s]);
    else if (chave === 'rapido' || chave === 'rapido3' || chave === 'lento') { const r = { rapido: 2, rapido3: 3, lento: 0.5 }[chave]; const at = r === 3 ? 'atempo=2,atempo=1.5' : `atempo=${r}`; await ff([...base, '-vf', par(vf), ...(semAudio ? ['-an'] : ['-af', at]), ...fim, s]); }
    else await ff([...base, '-vf', par(vf), ...(semAudio ? ['-an'] : ['-c:a', 'aac']), ...fim, s]);
    return fs.readFileSync(s);
  });
}

/* ---------------- ÁUDIO ---------------- */
const A = {};
const add = (k, n, f) => { A[k] = [n, f]; };
// fixos
add('nightcore', 'Nightcore', 'asetrate=44100*1.25,aresample=44100,atempo=1.04'); add('slowed', 'Slowed', 'asetrate=44100*0.85,aresample=44100'); add('slowedreverb', 'Slowed + reverb', 'asetrate=44100*0.85,aresample=44100,aecho=0.8:0.88:60:0.4');
add('vaporwave', 'Vaporwave', 'asetrate=44100*0.8,aresample=44100,lowpass=f=3500'); add('daycore', 'Daycore', 'asetrate=44100*0.9,aresample=44100');
add('robo', 'Voz de robô', "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75"); add('esquilo', 'Voz de esquilo', 'asetrate=44100*1.6,aresample=44100,atempo=0.8');
add('monstro', 'Voz de monstro', 'asetrate=44100*0.65,aresample=44100,atempo=1.3'); add('radio', 'Rádio antigo', 'highpass=f=500,lowpass=f=3000,acrusher=bits=10:mix=0.3');
add('telefone', 'Ligação telefônica', 'highpass=f=300,lowpass=f=3400'); add('megafone', 'Megafone', 'highpass=f=800,lowpass=f=4000,volume=2,acrusher=bits=8:mix=0.2');
add('debaixodagua', 'Debaixo d’água', 'lowpass=f=500,aecho=0.8:0.7:40:0.3'); add('caverna', 'Caverna', 'aecho=0.8:0.9:500|1000:0.5|0.3'); add('estadio', 'Estádio', 'aecho=0.8:0.85:120|240:0.4|0.25');
add('igreja', 'Igreja', 'aecho=0.8:0.9:1000|1800:0.3|0.25'); add('banheiro', 'Banheiro', 'aecho=0.6:0.6:30|60:0.5|0.3'); add('reverso', 'Ao contrário', 'areverse');
add('mono', 'Mono', 'pan=mono|c0=0.5*c0+0.5*c1'); add('estereolargo', 'Estéreo largo', 'extrastereo=m=2.5'); add('karaoke', 'Karaokê (tira a voz do meio)', 'pan=stereo|c0=c0-c1|c1=c1-c0');
add('normalizar', 'Volume equilibrado', 'loudnorm'); add('semsilencio', 'Tira os silêncios', 'silenceremove=start_periods=1:stop_periods=-1:stop_duration=0.6:start_threshold=-40dB:stop_threshold=-40dB');
add('fadein', 'Começa baixinho', 'afade=t=in:d=4'); add('fadeout', 'Termina baixinho', 'areverse,afade=t=in:d=4,areverse'); add('chorus', 'Coral', 'chorus=0.5:0.9:50|60|40:0.4|0.32|0.3:0.25|0.4|0.3:2|2.3|1.3');
add('flanger', 'Flanger', 'flanger=depth=8:speed=0.6'); add('phaser', 'Phaser', 'aphaser=type=t:speed=0.6'); add('distorcido', 'Distorcido', 'acrusher=bits=6:mix=0.8,volume=1.5');
add('earrape', 'Estourado (alto!)', 'volume=12,acrusher=bits=8:mix=0.4'); add('sussurro', 'Sussurro', 'highpass=f=1500,volume=0.8'); add('grave', 'Só os graves', 'lowpass=f=200,volume=2');
add('agudo', 'Só os agudos', 'highpass=f=2500'); add('lofi', 'Lo-fi', 'lowpass=f=3200,acrusher=bits=12:mix=0.15,asetrate=44100*0.96,aresample=44100'); add('anos80', 'Anos 80', 'chorus=0.6:0.9:55:0.4:0.25:2,aecho=0.8:0.6:300:0.2');
add('fantasma', 'Fantasma', 'areverse,aecho=0.8:0.9:800:0.6,areverse'); add('alien', 'Alienígena', 'asetrate=44100*1.3,aresample=44100,flanger=depth=10:speed=2'); add('demonio', 'Demônio', 'asetrate=44100*0.55,aresample=44100,atempo=1.4,aecho=0.8:0.6:60:0.4');
add('bebe', 'Bebê', 'asetrate=44100*1.45,aresample=44100,atempo=0.9'); add('gigante', 'Gigante', 'asetrate=44100*0.7,aresample=44100,atempo=1.2,aecho=0.8:0.8:100:0.3'); add('bateria', 'Pulsando', 'apulsator=hz=2');
add('soesquerda', 'Só no lado esquerdo', 'pan=stereo|c0=c0|c1=0*c1'); add('sodireita', 'Só no lado direito', 'pan=stereo|c0=0*c0|c1=c1'); add('trocarlados', 'Troca esquerda/direita', 'pan=stereo|c0=c1|c1=c0');
// níveis
for (let i = 1; i <= 20; i++) add(`bass${i}`, `Grave +${i * 2} dB`, `bass=g=${i * 2}:f=110:w=0.6`);
for (const v of [0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1.1, 1.2, 1.25, 1.3, 1.5, 1.75, 2, 2.5, 3]) add(`vel${String(v).replace('.', '')}`, `Velocidade ${v}x`, v > 2 ? `atempo=2,atempo=${v / 2}` : v < 0.5 ? `atempo=0.5,atempo=${v / 0.5}` : `atempo=${v}`);
for (let s = 1; s <= 12; s++) { add(`tommais${s}`, `Tom +${s} semitom(s)`, `asetrate=44100*${Math.pow(2, s / 12).toFixed(5)},aresample=44100,atempo=${(1 / Math.pow(2, s / 12)).toFixed(5)}`); add(`tommenos${s}`, `Tom −${s} semitom(s)`, `asetrate=44100*${Math.pow(2, -s / 12).toFixed(5)},aresample=44100,atempo=${(1 / Math.pow(2, -s / 12)).toFixed(5)}`); }
for (const v of [10, 20, 30, 40, 50, 60, 70, 80, 90, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500]) add(`vol${v}`, `Volume ${v}%`, `volume=${v / 100}`);
for (let i = 1; i <= 10; i++) add(`eco${i}`, `Eco nível ${i}`, `aecho=0.8:0.8:${i * 90}:${Math.min(0.9, 0.2 + i * 0.07).toFixed(2)}`);
for (let i = 1; i <= 10; i++) add(`reverb${i}`, `Reverb nível ${i}`, `aecho=0.8:0.88:${20 + i * 15}|${40 + i * 25}:${(0.2 + i * 0.05).toFixed(2)}|${(0.15 + i * 0.04).toFixed(2)}`);
for (let i = 1; i <= 10; i++) add(`audio8d${i}`, `8D velocidade ${i}`, `apulsator=hz=${(0.05 * i).toFixed(2)}`);
for (let i = 1; i <= 10; i++) add(`tremolo${i}`, `Tremolo ${i}`, `tremolo=f=${i * 2}:d=0.7`);
for (let i = 1; i <= 10; i++) add(`vibrato${i}`, `Vibrato ${i}`, `vibrato=f=${i}:d=0.6`);
for (let i = 1; i <= 10; i++) add(`crusher${i}`, `Bitcrusher ${i}`, `acrusher=bits=${Math.max(2, 16 - i)}:mix=${(0.1 * i).toFixed(1)}`);
for (let i = 1; i <= 10; i++) add(`grave${i * 100}`, `Corta acima de ${i * 100} Hz`, `lowpass=f=${i * 100}`);
for (let i = 1; i <= 10; i++) add(`agudo${i * 500}`, `Corta abaixo de ${i * 500} Hz`, `highpass=f=${i * 500}`);
for (let i = 1; i <= 5; i++) add(`nightcore${i}`, `Nightcore nível ${i}`, `asetrate=44100*${(1.1 + i * 0.05).toFixed(2)},aresample=44100`);
for (let i = 1; i <= 5; i++) add(`slowed${i}`, `Slowed nível ${i}`, `asetrate=44100*${(0.95 - i * 0.05).toFixed(2)},aresample=44100,aecho=0.8:0.88:60:${(0.1 * i).toFixed(1)}`);
for (let i = 1; i <= 5; i++) add(`distorcao${i}`, `Distorção ${i}`, `acrusher=bits=${10 - i}:mix=${(0.2 * i).toFixed(1)},volume=${1 + i * 0.3}`);
export const AFX = A;

export async function audioFx(buf, chave, { voz = false } = {}) {
  const af = A[chave][1];
  return comTmp(async (d) => {
    const e = path.join(d, 'in'), s = path.join(d, voz ? 'out.ogg' : 'out.mp3'); fs.writeFileSync(e, buf);
    await ff(['-i', e, '-vn', '-t', '600', '-af', af, ...(voz ? ['-c:a', 'libopus', '-b:a', '64k'] : ['-c:a', 'libmp3lame', '-b:a', '192k']), s]);
    return fs.readFileSync(s);
  });
}
// converter formato
export const FORMATOS_AUDIO = { mp3: ['libmp3lame', 'audio/mpeg'], ogg: ['libvorbis', 'audio/ogg'], opus: ['libopus', 'audio/ogg; codecs=opus'], m4a: ['aac', 'audio/mp4'], wav: ['pcm_s16le', 'audio/wav'], flac: ['flac', 'audio/flac'] };
export async function converterAudio(buf, fmt) {
  const [cod] = FORMATOS_AUDIO[fmt];
  return comTmp(async (d) => { const e = path.join(d, 'in'), s = path.join(d, `out.${fmt}`); fs.writeFileSync(e, buf); await ff(['-i', e, '-vn', '-c:a', cod, s]); return fs.readFileSync(s); });
}
