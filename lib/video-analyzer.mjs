import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findPythonCmd, runHyperFrames, resolveFfmpegBin, resolveFfprobeBin } from './resolve-deps.mjs';

const FFMPEG = resolveFfmpegBin();
const FFPROBE = resolveFfprobeBin();

const NUMERIC_PATTERN = /((?:R\$|US\$|\$|€)\s*\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{1,2})?|\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d+)?\s*(%|por cento|x\b|mil\b|milh[oõ]es|bilh[oõ]es|reais|d[oó]lares|vezes)|\b\d{2,}\b)/i;
const LIST_PATTERN = /\b(primeir[oa]|segund[oa]|terceir[oa]|passo|etapa|dica|importante|regra|erro|segredo|motivo|first|second|third|step|tip)\b/i;
const PROOF_PATTERN = /\b(olha|veja|repara|print|tela|resultado|prova|exemplo|look|see|example|result)\b/i;

function round2(n) {
  return Number(Number(n || 0).toFixed(2));
}

function parseFps(rateStr = '30/1') {
  const [n, d] = String(rateStr).split('/').map(Number);
  if (!n || !d) return 30;
  return round2(n / d);
}

export function probeVideo(videoPath) {
  const probe = spawnSync(FFPROBE, [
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
  const width = Number(vStream.width || 1080);
  const height = Number(vStream.height || 1920);
  return {
    durationSeconds: round2(meta.format?.duration || vStream.duration || 0),
    width,
    height,
    fps: parseFps(vStream.r_frame_rate),
    orientation: height > width ? 'vertical' : width > height ? 'horizontal' : 'square',
    hasAudio: Boolean(aStream),
    audioCodec: aStream?.codec_name || null
  };
}

export function detectSceneCuts(videoPath, threshold = 0.3) {
  const thr = Number(threshold);
  if (!Number.isFinite(thr) || thr <= 0 || thr >= 1) {
    throw new Error(`Limiar de corte invalido "${threshold}". Use um valor entre 0 e 1 (ex.: 0.3).`);
  }
  const res = spawnSync(FFMPEG, [
    '-hide_banner', '-nostats',
    '-i', videoPath,
    '-an',
    '-filter:v', `select='gt(scene,${thr})',showinfo`,
    '-f', 'null', '-'
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  if (res.error) {
    return { ok: false, cuts: [], error: res.error.message };
  }
  const cuts = [];
  const re = /pts_time:\s*([\d.]+)/g;
  let m;
  while ((m = re.exec(res.stderr || '')) !== null) {
    const t = round2(m[1]);
    if (t > 0 && !cuts.includes(t)) cuts.push(t);
  }
  cuts.sort((a, b) => a - b);
  return { ok: res.status === 0, cuts, threshold: thr };
}

export function detectSilences(videoPath, options = {}) {
  const { noiseDb = -35, minDuration = 0.4 } = options;
  const res = spawnSync(FFMPEG, [
    '-hide_banner', '-nostats',
    '-i', videoPath,
    '-vn',
    '-af', `silencedetect=noise=${noiseDb}dB:d=${minDuration}`,
    '-f', 'null', '-'
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  if (res.error) return [];
  const silences = [];
  let currentStart = null;
  for (const line of String(res.stderr || '').split(/\r?\n/)) {
    const s = line.match(/silence_start:\s*(-?[\d.]+)/);
    if (s) currentStart = Math.max(0, Number(s[1]));
    const e = line.match(/silence_end:\s*([\d.]+)/);
    if (e && currentStart !== null) {
      silences.push({ start: round2(currentStart), end: round2(e[1]) });
      currentStart = null;
    }
  }
  return silences;
}

const FASTER_WHISPER_SCRIPT = `
import sys, json, os
from faster_whisper import WhisperModel
path, model_name, lang, out = sys.argv[1:5]
device = os.environ.get("LUMINEV_WHISPER_DEVICE", "cpu")
compute = os.environ.get("LUMINEV_WHISPER_COMPUTE", "int8")
model = WhisperModel(model_name, device=device, compute_type=compute)
segments, info = model.transcribe(path, language=(lang or None), word_timestamps=True, vad_filter=True)
res = {"engine": "faster-whisper", "model": model_name, "language": info.language, "segments": []}
for s in segments:
    res["segments"].append({
        "start": round(s.start, 2),
        "end": round(s.end, 2),
        "text": s.text.strip(),
        "words": [{"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip()} for w in (s.words or [])]
    })
with open(out, "w", encoding="utf-8") as f:
    json.dump(res, f, ensure_ascii=False, indent=2)
print("ok")
`;

function transcribeWithFasterWhisper(videoPath, outPath, { language, model, timeoutMs }) {
  const py = findPythonCmd();
  if (!py) return { ok: false, error: 'Python nao encontrado.' };
  const res = spawnSync(py, ['-c', FASTER_WHISPER_SCRIPT, videoPath, model, language || '', outPath], {
    encoding: 'utf8',
    stdio: 'pipe',
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024
  });
  if (res.status === 0 && existsSync(outPath)) {
    return { ok: true, data: JSON.parse(readFileSync(outPath, 'utf8')) };
  }
  const err = (res.stderr || res.error?.message || 'falha desconhecida').trim().split(/\r?\n/).slice(-3).join(' | ');
  return { ok: false, error: err };
}

function normalizeHyperFramesWords(raw) {
  const words = Array.isArray(raw) ? raw : (raw?.words || raw?.transcript || raw?.result?.words || []);
  return words
    .map((w) => ({
      word: String(w.text ?? w.word ?? '').trim(),
      start: round2(w.start ?? w.startTime ?? 0),
      end: round2(w.end ?? w.endTime ?? 0)
    }))
    .filter((w) => w.word);
}

export function groupWordsIntoSegments(words, options = {}) {
  const { maxGap = 0.7, maxDuration = 6, maxWords = 14 } = options;
  const segments = [];
  let current = null;
  for (const w of words) {
    const startsNew = !current
      || (w.start - current.end) > maxGap
      || (w.end - current.start) > maxDuration
      || current.words.length >= maxWords
      || /[.!?]$/.test(current.words[current.words.length - 1]?.word || '');
    if (startsNew) {
      if (current) segments.push(current);
      current = { start: w.start, end: w.end, words: [w] };
    } else {
      current.end = w.end;
      current.words.push(w);
    }
  }
  if (current) segments.push(current);
  return segments.map((s) => ({
    start: round2(s.start),
    end: round2(s.end),
    text: s.words.map((w) => w.word).join(' ').replace(/\s+([,.!?;:])/g, '$1'),
    words: s.words
  }));
}

function transcribeWithHyperFrames(videoPath, outDir, { language, timeoutMs }) {
  const args = ['transcribe', videoPath, '--dir', outDir, '--json'];
  if (language) args.push('--language', language);
  const res = runHyperFrames(args, { timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 }, { allowNpx: false });
  if (res.status !== 0) {
    return { ok: false, error: (res.stderr || 'hyperframes transcribe falhou').trim().split(/\r?\n/).slice(-2).join(' | ') };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(res.stdout || 'null');
  } catch {
    parsed = null;
  }
  let words = normalizeHyperFramesWords(parsed);
  if (words.length === 0) {
    const candidatePath = parsed?.transcriptPath || parsed?.path || parsed?.output || join(outDir, 'transcript.json');
    if (candidatePath && existsSync(candidatePath)) {
      try {
        words = normalizeHyperFramesWords(JSON.parse(readFileSync(candidatePath, 'utf8')));
      } catch {
        words = [];
      }
    }
  }
  if (words.length === 0) return { ok: false, error: 'hyperframes transcribe nao retornou palavras.' };
  return { ok: true, data: { engine: 'hyperframes', language: language || null, segments: groupWordsIntoSegments(words) } };
}

export function transcribeFootage(videoPath, outDir, options = {}) {
  const {
    engine = 'auto',
    language = 'pt',
    model = process.env.LUMINEV_WHISPER_MODEL || 'small',
    durationSeconds = 60
  } = options;

  const timeoutMs = Number(options.timeoutMs) || Math.max(180000, Math.round(durationSeconds * 8000));
  const outPath = join(outDir, 'transcript.json');
  const attempts = [];
  const order = engine === 'auto' ? ['faster-whisper', 'hyperframes'] : [engine];

  for (const eng of order) {
    let result;
    if (eng === 'faster-whisper') {
      result = transcribeWithFasterWhisper(videoPath, outPath, { language, model, timeoutMs });
    } else if (eng === 'hyperframes') {
      result = transcribeWithHyperFrames(videoPath, outDir, { language, timeoutMs });
    } else {
      throw new Error(`Motor de transcricao invalido "${eng}". Use: auto, faster-whisper, hyperframes ou none.`);
    }
    if (result.ok) {
      const data = { ...result.data, segments: (result.data.segments || []).filter((s) => s.text) };
      writeFileSync(outPath, JSON.stringify(data, null, 2), 'utf8');
      return { ok: true, engine: data.engine, path: outPath, data, attempts };
    }
    attempts.push({ engine: eng, error: result.error });
  }
  return { ok: false, engine: null, path: null, data: null, attempts };
}

function toSrtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const mm = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${mm}`;
}

export function segmentsToSrt(segments = []) {
  return segments
    .map((s, i) => `${i + 1}\n${toSrtTime(s.start)} --> ${toSrtTime(s.end)}\n${s.text}\n`)
    .join('\n');
}

function fitAroundCuts(start, duration, cuts, minDuration = 1.5) {
  let s = start;
  let d = duration;
  for (const cut of cuts) {
    if (cut > s + 0.05 && cut < s + d) {
      if (cut - s >= minDuration) {
        d = cut - s;
      } else {
        s = cut;
      }
    }
  }
  return { start: round2(s), duration: round2(d) };
}

function overlaps(a, b) {
  return a.start < b.start + b.duration && b.start < a.start + a.duration;
}

export function buildOverlaySuggestions(input = {}) {
  const {
    durationSeconds = 0,
    orientation = 'vertical',
    segments = [],
    cuts = [],
    silences = [],
    maxEntries = 8
  } = input;

  const total = Number(durationSeconds) || 0;
  const zones = orientation === 'vertical'
    ? { top: 'top-banner', bottom: 'lower-third', side: 'top-banner' }
    : { top: 'side-right', bottom: 'lower-left', side: 'side-right' };

  const entries = [];
  const push = (candidate) => {
    if (entries.length >= maxEntries) return;
    const fitted = fitAroundCuts(candidate.start, candidate.duration, cuts);
    let start = Math.max(0, fitted.start);
    let duration = fitted.duration;
    if (total > 0) {
      if (start >= total - 0.5) return;
      duration = Math.min(duration, round2(total - start));
    }
    if (duration < 1.2) return;
    const entry = { ...candidate, start: round2(start), duration: round2(duration) };
    if (entries.some((e) => e.zone === entry.zone && overlaps(e, entry))) return;
    entries.push(entry);
  };

  if (segments.length > 0) {
    const first = segments[0];
    push({
      start: first.start,
      duration: 3.5,
      template: 'lower-third-id',
      zone: zones.bottom,
      reason: 'Primeira fala: identificacao do apresentador',
      quote: first.text
    });

    for (const seg of segments) {
      const segDur = Math.max(2.5, Math.min(4, seg.end - seg.start + 0.6));
      if (NUMERIC_PATTERN.test(seg.text)) {
        const stat = (seg.text.match(NUMERIC_PATTERN) || [''])[0].trim();
        push({ start: seg.start, duration: segDur, template: 'stat-pop-callout', zone: zones.top, reason: 'Fala cita numero/dado', quote: seg.text, vars: { STAT: stat } });
      } else if (LIST_PATTERN.test(seg.text)) {
        push({ start: seg.start, duration: Math.max(segDur, 4), template: 'side-topic-cards', zone: zones.side, reason: 'Fala enumera topico/passo', quote: seg.text });
      } else if (PROOF_PATTERN.test(seg.text)) {
        push({ start: seg.start, duration: segDur, template: 'floating-proof-frame', zone: zones.side, reason: 'Fala aponta para prova/exemplo visual', quote: seg.text });
      }
    }

    const longest = [...segments].sort((a, b) => (b.end - b.start) - (a.end - a.start))[0];
    if (longest && longest.end - longest.start >= 3) {
      push({ start: longest.start, duration: Math.min(4.5, longest.end - longest.start), template: 'broll-cutaway', zone: 'fullscreen', reason: 'Trecho longo de fala: quebra visual mantendo o audio', quote: longest.text });
    }
  } else {
    const anchors = [0, ...cuts].filter((t) => total === 0 || t < total - 1.5);
    anchors.forEach((t, i) => {
      push({
        start: t,
        duration: 3.5,
        template: i === 0 ? 'lower-third-id' : 'stat-pop-callout',
        zone: i === 0 ? zones.bottom : zones.top,
        reason: i === 0 ? 'Abertura sem transcricao' : 'Inicio de nova cena detectada'
      });
    });
  }

  const longSilence = silences.find((s) => s.end - s.start >= 1.2);
  if (longSilence) {
    push({ start: longSilence.start, duration: Math.min(3.5, longSilence.end - longSilence.start + 0.4), template: 'broll-cutaway', zone: 'fullscreen', reason: 'Pausa longa na fala: espaco para respiro visual' });
  }

  return entries.sort((a, b) => a.start - b.start);
}

export function analyzeFootage(videoPath, outDir, options = {}) {
  const {
    transcribe = 'auto',
    language = 'pt',
    model,
    sceneThreshold = 0.3,
    timeoutMs
  } = options;

  if (!existsSync(videoPath)) {
    throw new Error(`Video nao encontrado no disco: ${videoPath}`);
  }
  mkdirSync(outDir, { recursive: true });

  const meta = probeVideo(videoPath);
  const sceneResult = detectSceneCuts(videoPath, sceneThreshold);
  const silences = meta.hasAudio ? detectSilences(videoPath) : [];

  let transcriptInfo = { status: 'sem-faixa-de-audio', engine: null, path: null, segments: [], attempts: [] };
  if (meta.hasAudio && transcribe !== 'none') {
    const t = transcribeFootage(videoPath, outDir, { engine: transcribe, language, model, durationSeconds: meta.durationSeconds, timeoutMs });
    transcriptInfo = t.ok
      ? { status: 'transcrito', engine: t.engine, path: t.path, segments: t.data.segments, attempts: t.attempts }
      : { status: 'falha-transcricao', engine: null, path: null, segments: [], attempts: t.attempts };
  } else if (meta.hasAudio) {
    transcriptInfo.status = 'transcricao-desativada';
  }

  let srtPath = null;
  if (transcriptInfo.segments.length > 0) {
    srtPath = join(outDir, 'captions.srt');
    writeFileSync(srtPath, segmentsToSrt(transcriptInfo.segments), 'utf8');
  }

  const faceSafeZones = meta.orientation === 'vertical'
    ? [
        { zone: 'top-banner', box: 'x: 8%..92%, y: 6%..20%', bestFor: ['stat-pop-callout', 'side-topic-cards', 'floating-proof-frame'] },
        { zone: 'lower-third', box: 'x: 8%..92%, y: 74%..88%', bestFor: ['lower-third-id', 'synced-caption-bar'] }
      ]
    : [
        { zone: 'side-right', box: 'x: 56%..93%, y: 16%..78%', bestFor: ['side-topic-cards', 'floating-proof-frame', 'stat-pop-callout'] },
        { zone: 'lower-left', box: 'x: 6%..48%, y: 76%..90%', bestFor: ['lower-third-id', 'synced-caption-bar'] }
      ];

  const suggestedEntries = buildOverlaySuggestions({
    durationSeconds: meta.durationSeconds,
    orientation: meta.orientation,
    segments: transcriptInfo.segments,
    cuts: sceneResult.cuts,
    silences
  });

  const analysis = {
    sourceFile: videoPath,
    fileName: basename(videoPath),
    ...meta,
    sceneCuts: sceneResult.cuts,
    sceneThreshold: sceneResult.threshold,
    silences,
    transcript: {
      status: transcriptInfo.status,
      engine: transcriptInfo.engine,
      path: transcriptInfo.path,
      srtPath,
      segmentsCount: transcriptInfo.segments.length,
      attempts: transcriptInfo.attempts
    },
    faceSafeZones,
    suggestedEntries
  };

  const jsonPath = join(outDir, 'footage-analysis.json');
  writeFileSync(jsonPath, JSON.stringify(analysis, null, 2), 'utf8');

  const transcriptLabel = {
    'transcrito': `Transcrito com \`${transcriptInfo.engine}\` (${transcriptInfo.segments.length} segmentos) -> \`transcript.json\` + \`captions.srt\``,
    'falha-transcricao': `Falhou (${transcriptInfo.attempts.map((a) => `${a.engine}: ${a.error}`).join(' / ')}). Sugestoes baseadas apenas em cortes e pausas.`,
    'transcricao-desativada': 'Desativada (--transcribe none). Sugestoes baseadas apenas em cortes e pausas.',
    'sem-faixa-de-audio': 'Video sem faixa de audio.'
  }[transcriptInfo.status];

  const planMd = [
    `# Plano de Overlays Sincronizados — ${analysis.fileName}`,
    ``,
    `- **Dimensoes:** \`${meta.width}x${meta.height}\` (${meta.orientation}) · \`${meta.fps} fps\` · \`${meta.durationSeconds}s\``,
    `- **Audio:** ${meta.hasAudio ? `Presente (\`${meta.audioCodec}\`)` : 'Ausente'}`,
    `- **Transcricao:** ${transcriptLabel}`,
    `- **Cortes de cena detectados:** ${sceneResult.cuts.length ? sceneResult.cuts.map((c) => `\`${c}s\``).join(', ') : 'nenhum'}`,
    `- **Pausas na fala (>= 0.4s):** ${silences.length ? silences.slice(0, 12).map((s) => `\`${s.start}-${s.end}s\``).join(', ') : 'nenhuma'}`,
    ``,
    `## Zonas Face-Safe Recomendadas`,
    ...faceSafeZones.map((z) => `- **${z.zone}** (\`${z.box}\`) -> ideal para: ${z.bestFor.join(', ')}`),
    ``,
    `## Entradas Sugeridas (sincronizadas)`,
    ...(suggestedEntries.length
      ? suggestedEntries.map((e) => `- \`${e.start}s -> ${round2(e.start + e.duration)}s\`: **${e.template}** (${e.zone}) — ${e.reason}${e.quote ? `\n  > "${e.quote}"` : ''}`)
      : ['- Nenhuma entrada sugerida automaticamente.']),
    ``,
    `## Como aplicar`,
    `- Para cada entrada: \`luminev add-template <projeto> --template <id> --start <s> --duration <s> --vars '<json>'\`.`,
    `- Evite cobrir rostos: respeite as zonas acima e revise com \`hyperframes check\`.`,
    ``
  ].join('\n');

  const planPath = join(outDir, 'OVERLAY_PLAN.md');
  writeFileSync(planPath, planMd, 'utf8');

  return { analysis, jsonPath, planPath, transcriptPath: transcriptInfo.path, srtPath };
}
