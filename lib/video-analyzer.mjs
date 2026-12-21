import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { spawnSync } from 'node:child_process';

function parseFps(rateStr = '30/1') {
  const [n, d] = String(rateStr).split('/').map(Number);
  if (!n || !d) return 30;
  return Number((n / d).toFixed(2));
}

export function analyzeFootage(videoPath, outDir) {
  if (!existsSync(videoPath)) {
    throw new Error(`Video nao encontrado no disco: ${videoPath}`);
  }
  mkdirSync(outDir, { recursive: true });

  const probe = spawnSync('ffprobe', [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    videoPath
  ], { encoding: 'utf8' });

  if (probe.status !== 0) {
    throw new Error(`Falha ao executar ffprobe em ${videoPath}: ${probe.stderr || 'verifique se ffprobe esta no PATH'}`);
  }

  const meta = JSON.parse(probe.stdout || '{}');
  const vStream = (meta.streams || []).find((s) => s.codec_type === 'video') || {};
  const aStream = (meta.streams || []).find((s) => s.codec_type === 'audio') || null;
  const duration = Number(Number(meta.format?.duration || vStream.duration || 0).toFixed(2));
  const width = Number(vStream.width || 1080);
  const height = Number(vStream.height || 1920);
  const fps = parseFps(vStream.r_frame_rate);
  const orientation = height > width ? 'vertical' : width > height ? 'horizontal' : 'square';

  const faceSafeZones = orientation === 'vertical'
    ? [
        { zone: 'top-banner', box: 'x: 8%..92%, y: 6%..20%', bestFor: ['hook', 'stat-pop-callout'] },
        { zone: 'lower-third', box: 'x: 8%..92%, y: 74%..88%', bestFor: ['lower-third-id', 'synced-caption-bar'] }
      ]
    : [
        { zone: 'side-right', box: 'x: 56%..93%, y: 16%..78%', bestFor: ['side-topic-cards', 'floating-proof-frame'] },
        { zone: 'lower-left', box: 'x: 6%..48%, y: 76%..90%', bestFor: ['lower-third-id'] }
      ];

  let transcriptStatus = 'sem-faixa-de-audio';
  let transcriptNote = 'Video sem faixa de audio detectada.';
  if (aStream) {
    transcriptStatus = 'pendente-transcricao-ou-sem-fala';
    transcriptNote = 'Faixa de audio presente. Rode hyperframes transcribe ou faster-whisper para timestamps palavra-a-palavra.';
  }

  const analysis = {
    sourceFile: videoPath,
    fileName: basename(videoPath),
    durationSeconds: duration,
    width,
    height,
    fps,
    orientation,
    hasAudio: Boolean(aStream),
    audioCodec: aStream?.codec_name || null,
    transcriptStatus,
    transcriptNote,
    faceSafeZones,
    suggestedEntries: [
      { start: 0, duration: Math.min(3.2, duration || 3.2), template: 'lower-third-id', zone: 'lower-third', note: 'Hook e identificacao inicial' },
      { start: Math.min(3.5, Math.max(0, duration - 2)), duration: Math.min(3.5, duration || 3.5), template: 'stat-pop-callout', zone: faceSafeZones[0].zone, note: 'Destaque visual de dado/beneficio' }
    ]
  };

  const jsonPath = join(outDir, 'footage-analysis.json');
  writeFileSync(jsonPath, JSON.stringify(analysis, null, 2), 'utf8');

  const planMd = [
    `# Plano de Overlays Sincronizados — ${analysis.fileName}`,
    ``,
    `- **Dimensoes:** \`${width}x${height}\` (${orientation}) · \`${fps} fps\` · \`${duration}s\``,
    `- **Audio:** ${analysis.hasAudio ? `Presente (\`${analysis.audioCodec}\`)` : 'Ausente'}`,
    `- **Transcricao:** ${transcriptNote}`,
    ``,
    `## Zonas Face-Safe Recomendadas`,
    ...faceSafeZones.map((z) => `- **${z.zone}** (\`${z.box}\`) -> ideal para: ${z.bestFor.join(', ')}`),
    ``,
    `## Entradas Sugeridas`,
    ...analysis.suggestedEntries.map((e) => `- \`${e.start}s -> ${(e.start + e.duration).toFixed(2)}s\`: **${e.template}** (${e.zone}) — ${e.note}`),
    ``
  ].join('\n');

  const planPath = join(outDir, 'OVERLAY_PLAN.md');
  writeFileSync(planPath, planMd, 'utf8');

  return { analysis, jsonPath, planPath };
}
