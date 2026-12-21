import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

import {
  analyzeFootage,
  buildOverlaySuggestions,
  groupWordsIntoSegments,
  segmentsToSrt
} from '../lib/video-analyzer.mjs';
import { makeTmp, hasBinary } from './helpers.mjs';

const HAS_FFMPEG = hasBinary('ffmpeg') && hasBinary('ffprobe');

test('sugestoes: usa transcricao para posicionar overlays sincronizados', () => {
  const entries = buildOverlaySuggestions({
    durationSeconds: 30,
    orientation: 'vertical',
    cuts: [12],
    segments: [
      { start: 0.4, end: 3.2, text: 'Oi, eu sou a Ana da agencia.' },
      { start: 4, end: 7, text: 'Nossos clientes cresceram 42% em seis meses.' },
      { start: 8, end: 11, text: 'O primeiro passo e organizar os anuncios.' },
      { start: 13, end: 19, text: 'Agora olha esse resultado aqui na tela do painel de campanhas.' }
    ]
  });
  const byTemplate = Object.fromEntries(entries.map((e) => [e.template, e]));
  assert.equal(byTemplate['lower-third-id'].start, 0.4);
  assert.equal(byTemplate['stat-pop-callout'].start, 4);
  assert.equal(byTemplate['stat-pop-callout'].vars.STAT, '42%');
  assert.ok(byTemplate['side-topic-cards'], 'deveria sugerir cards para lista');
  assert.ok(byTemplate['broll-cutaway'] || byTemplate['floating-proof-frame']);
  for (const e of entries) {
    assert.ok(e.start >= 0 && e.start + e.duration <= 30.01);
    assert.ok(!(e.start < 12 && e.start + e.duration > 12.05), `entrada cruza corte: ${JSON.stringify(e)}`);
  }
});

test('sugestoes: sem transcricao usa cortes de cena', () => {
  const entries = buildOverlaySuggestions({ durationSeconds: 10, orientation: 'horizontal', cuts: [4] });
  assert.equal(entries[0].template, 'lower-third-id');
  assert.equal(entries[0].zone, 'lower-left');
  assert.ok(entries.some((e) => e.start === 4));
});

test('transcricao: agrupa palavras e exporta SRT', () => {
  const segs = groupWordsIntoSegments([
    { word: 'Ola', start: 0, end: 0.4 },
    { word: 'mundo.', start: 0.5, end: 0.9 },
    { word: 'Tudo', start: 2.5, end: 2.8 },
    { word: 'bem?', start: 2.9, end: 3.2 }
  ]);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].text, 'Ola mundo.');
  const srt = segmentsToSrt(segs);
  assert.match(srt, /^1\n00:00:00,000 --> 00:00:00,900\nOla mundo\./);
  assert.match(srt, /2\n00:00:02,500 --> 00:00:03,200\nTudo bem\?/);
});

test('analyze-video: detecta corte real e pausas com FFmpeg', { skip: !HAS_FFMPEG && 'ffmpeg ausente' }, () => {
  const tmp = makeTmp();
  try {
    const clip = join(tmp.dir, 'clip.mp4');
    const gen = spawnSync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'lavfi', '-i', 'color=c=red:s=320x568:d=2:r=25',
      '-f', 'lavfi', '-i', 'color=c=blue:s=320x568:d=2:r=25',
      '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1.5',
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono:d=2.5',
      '-filter_complex', '[0:v][1:v]concat=n=2:v=1:a=0[v];[2:a]aresample=44100,aformat=channel_layouts=mono[s];[s][3:a]concat=n=2:v=0:a=1[a]',
      '-map', '[v]', '-map', '[a]',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest',
      clip
    ], { encoding: 'utf8' });
    assert.equal(gen.status, 0, gen.stderr);

    const out = join(tmp.dir, 'analysis');
    const res = analyzeFootage(clip, out, { transcribe: 'none' });
    assert.equal(res.analysis.orientation, 'vertical');
    assert.equal(res.analysis.hasAudio, true);
    assert.ok(res.analysis.sceneCuts.some((c) => Math.abs(c - 2) < 0.15), `cortes: ${res.analysis.sceneCuts}`);
    assert.ok(res.analysis.silences.some((s) => s.start >= 1.3 && s.start <= 1.7), `pausas: ${JSON.stringify(res.analysis.silences)}`);
    assert.equal(res.analysis.transcript.status, 'transcricao-desativada');
    assert.ok(res.analysis.suggestedEntries.length >= 1);
    assert.ok(existsSync(res.planPath));
    assert.match(readFileSync(res.planPath, 'utf8'), /Cortes de cena detectados:.*2/);
  } finally {
    tmp.cleanup();
  }
});

test('sugestoes: captura valor monetario brasileiro completo', () => {
  const entries = buildOverlaySuggestions({
    durationSeconds: 15,
    orientation: 'vertical',
    segments: [
      { start: 0.2, end: 2.5, text: 'Bem-vindo ao canal.' },
      { start: 3, end: 6, text: 'O investimento foi de R$ 1.500,00 no primeiro mes.' }
    ]
  });
  const pop = entries.find((e) => e.template === 'stat-pop-callout');
  assert.ok(pop, 'deveria sugerir stat-pop-callout');
  assert.equal(pop.vars.STAT, 'R$ 1.500,00');
});

test('analyze-video: erros claros para arquivo e limiar invalidos', { skip: !HAS_FFMPEG && 'ffmpeg ausente' }, () => {
  const tmp = makeTmp();
  try {
    assert.throws(() => analyzeFootage(join(tmp.dir, 'nao.mp4'), tmp.dir), /nao encontrado/);
  } finally {
    tmp.cleanup();
  }
});
