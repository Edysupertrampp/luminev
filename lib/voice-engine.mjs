import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findPythonCmd, runHyperFrames, resolveFfmpegBin, resolveFfprobeBin } from './resolve-deps.mjs';

export function synthesizeVoice(textOrFile, outPath, options = {}) {
  const {
    voice = 'pt-BR-AntonioNeural',
    engine = 'auto',
    normalize = true
  } = options;

  const text = existsSync(textOrFile) ? readFileSync(textOrFile, 'utf8').trim() : String(textOrFile || '').trim();
  if (!text) {
    throw new Error('Texto ou arquivo de roteiro vazio para sintese de voz.');
  }

  mkdirSync(dirname(outPath), { recursive: true });
  const rawOut = normalize ? outPath.replace(/(\.\w+)$/, '.raw$1') : outPath;
  let usedEngine = null;

  const py = findPythonCmd();
  if ((engine === 'auto' || engine === 'edge-tts') && py) {
    const res = spawnSync(py, ['-m', 'edge_tts', '--voice', voice, '--text', text, '--write-media', rawOut], {
      encoding: 'utf8',
      stdio: 'pipe'
    });
    if (res.status === 0 && existsSync(rawOut)) {
      usedEngine = 'edge-tts';
    }
  }

  if (!usedEngine && (engine === 'auto' || engine === 'kokoro')) {
    const res = runHyperFrames(['tts', '--text', text, '--out', rawOut], {}, { allowNpx: false });
    if (res.status === 0 && existsSync(rawOut)) {
      usedEngine = 'kokoro-hyperframes';
    }
  }

  if (!usedEngine) {
    throw new Error('Nenhum motor de voz disponivel (instale edge-tts ou Kokoro via installers/install.ps1).');
  }

  if (normalize) {
    const norm = spawnSync(resolveFfmpegBin(), [
      '-y', '-i', rawOut,
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
      outPath
    ], { encoding: 'utf8', stdio: 'pipe' });
    if (norm.status !== 0) {
      throw new Error(`Falha ao normalizar audio a -16 LUFS: ${norm.stderr}`);
    }
  }

  const probe = spawnSync(resolveFfprobeBin(), [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    outPath
  ], { encoding: 'utf8' });
  const duration = Number(Number(JSON.parse(probe.stdout || '{}').format?.duration || 0).toFixed(2));

  return { outPath, usedEngine, voice, normalizedLUFS: normalize ? -16 : null, durationSeconds: duration };
}
