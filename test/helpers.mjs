import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const CLI = join(REPO_ROOT, 'bin', 'luminev.mjs');

export function makeTmp(prefix = 'lnv-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  return {
    dir,
    cleanup: () => rmSync(dir, { recursive: true, force: true })
  };
}

export function runCli(args, options = {}) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', stdio: 'pipe', ...options });
}

export function hasBinary(cmd, args = ['-version']) {
  try {
    const res = spawnSync(cmd, args, { stdio: 'pipe' });
    return res.status === 0;
  } catch {
    return false;
  }
}
