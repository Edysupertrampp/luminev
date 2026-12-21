import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const VALID_STATES = new Set(['active', 'candidate', 'suspended', 'revoked']);

export function resolveMemoryDir(baseDir = process.cwd()) {
  if (process.env.LUMINEV_MEMORY_DIR) {
    return process.env.LUMINEV_MEMORY_DIR;
  }
  return join(baseDir, '.luminev-memory');
}

export function ensureMemoryStructure(memDir) {
  const notesDir = join(memDir, 'notes');
  mkdirSync(notesDir, { recursive: true });
  const prefsFile = join(memDir, 'preferences.json');
  if (!existsSync(prefsFile)) {
    writeFileSync(prefsFile, JSON.stringify({ updatedAt: new Date().toISOString(), rules: [] }, null, 2), 'utf8');
  }
  return { memDir, notesDir, prefsFile };
}

export function addMemoryNote(ruleText, options = {}, baseDir = process.cwd()) {
  const { axis = 'geral', state = 'active', syncHyperframes = true } = options;
  if (!VALID_STATES.has(state)) {
    throw new Error(`Estado invalido "${state}". Use: active, candidate, suspended ou revoked.`);
  }

  const { memDir, notesDir, prefsFile } = ensureMemoryStructure(resolveMemoryDir(baseDir));
  const id = `note-${Date.now()}`;
  const slug = ruleText
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36) || id;

  const fileName = `${slug}.md`;
  const notePath = join(notesDir, fileName);
  const content = [
    `---`,
    `id: ${id}`,
    `axis: ${axis}`,
    `state: ${state}`,
    `createdAt: ${new Date().toISOString()}`,
    `---`,
    ``,
    ruleText.trim(),
    ``
  ].join('\n');

  writeFileSync(notePath, content, 'utf8');

  const prefs = JSON.parse(readFileSync(prefsFile, 'utf8'));
  prefs.updatedAt = new Date().toISOString();
  prefs.rules.push({ id, file: fileName, axis, state, text: ruleText.trim() });
  writeFileSync(prefsFile, JSON.stringify(prefs, null, 2), 'utf8');

  let hyperframesSynced = false;
  if (syncHyperframes && state === 'active') {
    const cli = 'F:/Antigravity/skills/hyperframes/scripts/plugin-cli.mjs';
    if (existsSync(cli)) {
      try {
        const res = spawnSync('node', [cli, 'memory', 'add', ruleText.trim()], {
          cwd: baseDir,
          stdio: 'pipe',
          encoding: 'utf8'
        });
        hyperframesSynced = res.status === 0;
      } catch {
        hyperframesSynced = false;
      }
    }
  }

  return { id, file: fileName, path: notePath, axis, state, memDir, hyperframesSynced };
}

export function setMemoryState(fileName, newState, baseDir = process.cwd()) {
  if (!VALID_STATES.has(newState)) {
    throw new Error(`Estado invalido "${newState}".`);
  }
  const { notesDir, prefsFile } = ensureMemoryStructure(resolveMemoryDir(baseDir));
  const notePath = join(notesDir, fileName);
  if (!existsSync(notePath)) {
    throw new Error(`Nota nao encontrada: ${notePath}`);
  }
  const raw = readFileSync(notePath, 'utf8');
  const updated = raw.replace(/^state:\s*.+$/m, `state: ${newState}`);
  writeFileSync(notePath, updated, 'utf8');

  const prefs = JSON.parse(readFileSync(prefsFile, 'utf8'));
  prefs.updatedAt = new Date().toISOString();
  prefs.rules = prefs.rules.map((r) => (r.file === fileName ? { ...r, state: newState } : r));
  writeFileSync(prefsFile, JSON.stringify(prefs, null, 2), 'utf8');

  return { file: fileName, state: newState, path: notePath };
}

export function listMemoryNotes(baseDir = process.cwd()) {
  const { memDir, notesDir, prefsFile } = ensureMemoryStructure(resolveMemoryDir(baseDir));
  const files = readdirSync(notesDir).filter((f) => f.endsWith('.md'));
  const prefs = JSON.parse(readFileSync(prefsFile, 'utf8'));
  return { memDir, count: files.length, rules: prefs.rules };
}
