import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { syncEnvironmentFiles } from '../lib/detector.mjs';
import { addMemoryNote, listMemoryNotes, setMemoryState } from '../lib/memory-engine.mjs';
import { resolveHyperFramesCli, getCandidateSkillsDirs } from '../lib/resolve-deps.mjs';
import { REPO_ROOT, makeTmp, runCli } from './helpers.mjs';

test('link-agent: dry-run, protecao e backup com --force', () => {
  const tmp = makeTmp();
  try {
    const target = join(tmp.dir, 'alvo');
    const dry = syncEnvironmentFiles(REPO_ROOT, target, { dryRun: true });
    assert.ok(dry.wouldWrite.length > 0);
    assert.equal(existsSync(join(target, 'AGENTS.md')), false);

    syncEnvironmentFiles(REPO_ROOT, target);
    assert.throws(() => syncEnvironmentFiles(REPO_ROOT, target), /--force/);
    const forced = syncEnvironmentFiles(REPO_ROOT, target, { force: true });
    assert.ok(forced.backups.length > 0);
    assert.ok(existsSync(join(target, 'AGENTS.md.bak')));

    const globalDir = join(tmp.dir, 'global-skills');
    const g = syncEnvironmentFiles(REPO_ROOT, REPO_ROOT, { globalSkillsDir: globalDir });
    assert.deepEqual(g.written, [join(globalDir, 'luminev', 'SKILL.md')]);
  } finally {
    tmp.cleanup();
  }
});

test('memoria: upsert sem duplicatas e colisao de slug resolvida', () => {
  const tmp = makeTmp();
  try {
    const a = addMemoryNote('Sempre usar contraste alto', { syncHyperframes: false }, tmp.dir);
    const b = addMemoryNote('Sempre usar contraste alto', { axis: 'cor', syncHyperframes: false }, tmp.dir);
    assert.equal(a.action, 'created');
    assert.equal(b.action, 'updated');
    assert.equal(a.id, b.id);

    const long1 = addMemoryNote('Regra muito longa sobre legendas em videos verticais curtos A', { syncHyperframes: false }, tmp.dir);
    const long2 = addMemoryNote('Regra muito longa sobre legendas em videos verticais curtos B', { syncHyperframes: false }, tmp.dir);
    assert.notEqual(long1.file, long2.file);

    const list = listMemoryNotes(tmp.dir);
    assert.equal(list.count, 3);
    assert.equal(list.rules.length, 3);

    setMemoryState(a.file, 'suspended', tmp.dir);
    assert.equal(listMemoryNotes(tmp.dir).rules.find((r) => r.file === a.file).state, 'suspended');
    assert.throws(() => setMemoryState('../preferences.json', 'revoked', tmp.dir), /invalido/i);
    assert.throws(() => addMemoryNote('x', { state: 'invalido', syncHyperframes: false }, tmp.dir), /Estado invalido/);
  } finally {
    tmp.cleanup();
  }
});

test('resolve-deps: HYPERFRAMES_CLI tem prioridade e diretorios sao unicos', () => {
  const prev = process.env.HYPERFRAMES_CLI;
  process.env.HYPERFRAMES_CLI = join(REPO_ROOT, 'bin', 'luminev.mjs');
  try {
    const cli = resolveHyperFramesCli();
    assert.equal(cli.mode, 'script');
    assert.equal(cli.cmd, 'node');
  } finally {
    if (prev === undefined) delete process.env.HYPERFRAMES_CLI;
    else process.env.HYPERFRAMES_CLI = prev;
  }
  const dirs = getCandidateSkillsDirs();
  assert.equal(new Set(dirs.map((d) => d.toLowerCase())).size, dirs.length);
});

test('portabilidade: nenhum caminho absoluto de maquina em bin/, lib/ e installers/', () => {
  const offenders = [];
  const pattern = /\b[A-Z]:[\\/](Antigravity|Projetos|Codex|Users)\b/i;
  for (const sub of ['bin', 'lib', 'installers']) {
    for (const f of readdirSync(join(REPO_ROOT, sub))) {
      const full = join(REPO_ROOT, sub, f);
      if (statSync(full).isFile() && pattern.test(readFileSync(full, 'utf8'))) offenders.push(full);
    }
  }
  assert.deepEqual(offenders, []);
});

test('cli: doctor retorna codigo diferente de zero quando FFmpeg e invalido', () => {
  const bad = runCli(['doctor', '--json'], {
    env: { ...process.env, HYPERFRAMES_FFMPEG_PATH: 'ffmpeg-inexistente-lnv-check' }
  });
  assert.equal(bad.status, 1);
  const report = JSON.parse(bad.stdout);
  assert.equal(report.ok, false);
});

test('thirds CSS: base-tokens aplica largura 2/3 em .lnv-box', () => {
  const css = readFileSync(join(REPO_ROOT, 'templates', 'themes', 'base-tokens.css'), 'utf8');
  assert.match(css, /\[data-layout-thirds="right"\] \.lnv-box/);
  assert.match(css, /\[data-layout-thirds="left"\] \.lnv-box/);
});

test('cli: list, help, dry-run e erros de validacao', () => {
  const list = runCli(['list', '--json']);
  assert.equal(list.status, 0, list.stderr);
  const data = JSON.parse(list.stdout);
  assert.equal(data.themesCount, 6);
  assert.equal(data.templatesCount, 20);
  assert.equal(data.skillsCount, 53);

  const help = runCli(['--help']);
  assert.match(help.stdout, /brand-profile/);

  const tmp = makeTmp();
  try {
    const dry = runCli(['init', join(tmp.dir, 'p'), '--dry-run', '--json']);
    assert.equal(JSON.parse(dry.stdout).dryRun, true);

    runCli(['init', join(tmp.dir, 'q')]);
    const bad = runCli(['add-template', join(tmp.dir, 'q'), '--template', 'hero-hook', '--duration', '0']);
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /Duracao invalida/);

    const unknown = runCli(['nao-existe']);
    assert.notEqual(unknown.status, 0);
  } finally {
    tmp.cleanup();
  }
});
