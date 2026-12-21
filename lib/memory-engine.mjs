import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { runHyperFrames } from './resolve-deps.mjs';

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
  const cleanText = ruleText.trim();
  const normalizedText = cleanText.toLowerCase().replace(/\s+/g, ' ');
  const prefs = JSON.parse(readFileSync(prefsFile, 'utf8'));
  const baseSlug = cleanText
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36);

  const hashSuffix = createHash('sha1').update(normalizedText).digest('hex').slice(0, 6);
  const candidateSlug = baseSlug || `note-${hashSuffix}`;
  let fileName = `${candidateSlug}.md`;
  let existing = prefs.rules.find((r) => r.file === fileName);
  let action = 'created';
  let id = `note-${Date.now()}`;
  const nowIso = new Date().toISOString();

  if (existing) {
    const existingNorm = String(existing.text || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (existingNorm === normalizedText) {
      action = 'updated';
      id = existing.id;
    } else {
      fileName = `${candidateSlug}-${hashSuffix}.md`;
      existing = prefs.rules.find((r) => r.file === fileName);
      if (existing) {
        action = 'updated';
        id = existing.id;
      }
    }
  }

  const notePath = join(notesDir, fileName);
  const content = [
    `---`,
    `id: ${id}`,
    `axis: ${axis}`,
    `state: ${state}`,
    `updatedAt: ${nowIso}`,
    `---`,
    ``,
    cleanText,
    ``
  ].join('\n');

  writeFileSync(notePath, content, 'utf8');

  prefs.updatedAt = nowIso;
  const entry = { id, file: fileName, axis, state, text: cleanText };
  if (action === 'updated') {
    prefs.rules = prefs.rules.map((r) => (r.file === fileName ? entry : r));
  } else {
    prefs.rules.push(entry);
  }
  writeFileSync(prefsFile, JSON.stringify(prefs, null, 2), 'utf8');

  let hyperframesSynced = false;
  if (syncHyperframes && state === 'active') {
    try {
      const res = runHyperFrames(['memory', 'add', cleanText], { cwd: baseDir }, { allowNpx: false });
      hyperframesSynced = res.status === 0;
    } catch {
      hyperframesSynced = false;
    }
  }

  return { id, file: fileName, path: notePath, axis, state, action, memDir, hyperframesSynced };
}

export function setMemoryState(fileName, newState, baseDir = process.cwd()) {
  if (!VALID_STATES.has(newState)) {
    throw new Error(`Estado invalido "${newState}".`);
  }
  const { notesDir, prefsFile } = ensureMemoryStructure(resolveMemoryDir(baseDir));
  const safeRoot = resolve(notesDir);
  const notePath = resolve(safeRoot, fileName);
  if (!notePath.startsWith(`${safeRoot}${sep}`)) {
    throw new Error(`Caminho de nota invalido: "${fileName}". Informe apenas o nome do arquivo dentro de notes/.`);
  }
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
