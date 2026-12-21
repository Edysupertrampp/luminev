import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';

export function commandExists(cmd) {
  if (!cmd || !/^[a-zA-Z0-9._-]+$/.test(cmd)) return false;
  try {
    const finder = process.platform === 'win32' ? 'where' : 'which';
    execFileSync(finder, [cmd], { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function readConfiguredSkillsJson() {
  const dirs = [];
  const configPath = join(homedir(), '.gemini', 'config', 'skills.json');
  if (!existsSync(configPath)) return dirs;
  try {
    const raw = JSON.parse(readFileSync(configPath, 'utf8'));
    const collect = (val) => {
      if (typeof val === 'string' && val.trim()) {
        dirs.push(val.trim());
      } else if (Array.isArray(val)) {
        for (const item of val) collect(item);
      } else if (val && typeof val === 'object') {
        if (typeof val.path === 'string') collect(val.path);
        if (val.directories) collect(val.directories);
        if (val.entries) collect(val.entries);
        if (val.skills) collect(val.skills);
      }
    };
    collect(raw);
  } catch {
    // Ignora skills.json malformado sem interromper a descoberta.
  }
  return dirs;
}

export function getCandidateSkillsDirs() {
  const raw = [
    process.env.LUMINEV_SKILLS_DIR,
    process.env.HYPERFRAMES_SKILLS_DIR,
    process.env.ANTIGRAVITY_SKILLS_DIR,
    process.env.CODEX_HOME ? join(process.env.CODEX_HOME, 'skills') : null,
    ...readConfiguredSkillsJson(),
    join(process.cwd(), '.agents', 'skills'),
    join(homedir(), '.agents', 'skills'),
    join(homedir(), '.codex', 'skills'),
    join(homedir(), '.gemini', 'antigravity', 'skills'),
    join(homedir(), '.gemini', 'config', 'skills')
  ];

  const seen = new Set();
  const existing = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'string') continue;
    const normalized = resolve(entry.trim());
    const key = process.platform === 'win32' ? normalized.toLowerCase() : normalized;
    if (seen.has(key)) continue;
    seen.add(key);
    if (existsSync(normalized)) {
      existing.push(normalized);
    }
  }
  return existing;
}

export function resolveGlobalSkillsDir(explicitDir = null) {
  if (explicitDir) return resolve(explicitDir);
  if (process.env.LUMINEV_SKILLS_DIR) return resolve(process.env.LUMINEV_SKILLS_DIR);
  if (process.env.HYPERFRAMES_SKILLS_DIR) return resolve(process.env.HYPERFRAMES_SKILLS_DIR);
  const candidates = getCandidateSkillsDirs();
  return candidates.length > 0 ? candidates[0] : null;
}

export function resolveFfmpegBin() {
  return process.env.HYPERFRAMES_FFMPEG_PATH || 'ffmpeg';
}

export function resolveFfprobeBin() {
  return process.env.HYPERFRAMES_FFPROBE_PATH || 'ffprobe';
}

export function resolveHyperFramesCli(options = {}) {
  const { allowNpx = true } = options;

  if (process.env.HYPERFRAMES_CLI) {
    const cliEnv = resolve(process.env.HYPERFRAMES_CLI);
    if (existsSync(cliEnv)) {
      if (cliEnv.endsWith('.mjs') || cliEnv.endsWith('.js')) {
        return { mode: 'script', cmd: 'node', baseArgs: [cliEnv], path: cliEnv, label: cliEnv };
      }
      return { mode: 'bin', cmd: cliEnv, baseArgs: [], path: cliEnv, label: cliEnv };
    }
  }

  for (const dir of getCandidateSkillsDirs()) {
    const scriptPath = join(dir, 'hyperframes', 'scripts', 'plugin-cli.mjs');
    if (existsSync(scriptPath)) {
      return { mode: 'script', cmd: 'node', baseArgs: [scriptPath], path: scriptPath, label: scriptPath };
    }
  }

  if (commandExists('hyperframes')) {
    return { mode: 'bin', cmd: 'hyperframes', baseArgs: [], path: 'hyperframes', label: 'hyperframes (PATH)' };
  }

  if (allowNpx && commandExists('npx')) {
    const version = (process.env.HYPERFRAMES_NPX_VERSION || '0.10.59').trim();
    const pkg = version ? `hyperframes@${version}` : 'hyperframes';
    return { mode: 'npx', cmd: 'npx', baseArgs: ['-y', pkg], path: null, label: `npx ${pkg} (fallback)` };
  }

  return { mode: 'none', cmd: null, baseArgs: [], path: null, label: 'nao encontrado' };
}

export function runHyperFrames(args = [], spawnOptions = {}, cliOptions = {}) {
  const cli = resolveHyperFramesCli(cliOptions);
  if (cli.mode === 'none') {
    return { status: 127, stdout: '', stderr: 'HyperFrames CLI nao encontrada.', cli };
  }
  const res = spawnSync(cli.cmd, [...cli.baseArgs, ...args], {
    encoding: 'utf8',
    stdio: 'pipe',
    ...spawnOptions
  });
  return { ...res, cli };
}

export function findPythonCmd() {
  const candidates = [
    process.env.LUMINEV_PYTHON,
    'python',
    'python3',
    'py'
  ].filter(Boolean);

  for (const cmd of candidates) {
    try {
      const res = spawnSync(cmd, ['--version'], { stdio: 'pipe', encoding: 'utf8' });
      if (res.status === 0) return cmd;
    } catch {
      // Tenta proximo interpretador disponivel.
    }
  }
  return null;
}
