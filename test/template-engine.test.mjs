import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { initProject, addTemplateToProject, deriveRatio, escapeHtml, parseNumericValue } from '../lib/template-engine.mjs';
import { REPO_ROOT, makeTmp } from './helpers.mjs';

test('init: dry-run nao grava e protege sobrescrita sem --force', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    const dry = initProject(REPO_ROOT, proj, { dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(existsSync(join(proj, 'index.html')), false);

    initProject(REPO_ROOT, proj, { ratio: '9:16' });
    assert.throws(() => initProject(REPO_ROOT, proj, { ratio: '16:9' }), /--force/);

    const forced = initProject(REPO_ROOT, proj, { ratio: '16:9', force: true });
    assert.ok(forced.backups.length >= 1);
    assert.match(readFileSync(join(proj, 'index.html.bak'), 'utf8'), /data-aspect="9:16"/);
    assert.match(readFileSync(join(proj, 'index.html'), 'utf8'), /data-aspect="16:9"/);
  } finally {
    tmp.cleanup();
  }
});

test('init: rejeita proporcao, tema e fps invalidos', () => {
  const tmp = makeTmp();
  try {
    assert.throws(() => initProject(REPO_ROOT, join(tmp.dir, 'a'), { ratio: '3:2' }), /Proporcao invalida/);
    assert.throws(() => initProject(REPO_ROOT, join(tmp.dir, 'b'), { theme: 'nao-existe' }), /Tema nao encontrado/);
    assert.throws(() => initProject(REPO_ROOT, join(tmp.dir, 'c'), { fps: 0 }), /FPS invalido/);
  } finally {
    tmp.cleanup();
  }
});

test('add-template: valida duracao, inicio, id e protocolo de imagem', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj);
    for (const duration of [0, -1, NaN, Infinity]) {
      assert.throws(() => addTemplateToProject(REPO_ROOT, proj, { templateId: 'hero-hook', duration }), /Duracao invalida/);
    }
    for (const start of [-0.5, NaN]) {
      assert.throws(() => addTemplateToProject(REPO_ROOT, proj, { templateId: 'hero-hook', start }), /Inicio invalido/);
    }
    assert.throws(() => addTemplateToProject(REPO_ROOT, proj, { templateId: '../x' }), /invalido/i);
    assert.throws(() => addTemplateToProject(REPO_ROOT, proj, { templateId: 'nao-existe' }), /nao encontrado/);
    assert.throws(
      () => addTemplateToProject(REPO_ROOT, proj, { templateId: 'floating-proof-frame', vars: { IMAGE_SRC: 'javascript:alert(1)' } }),
      /javascript/
    );
  } finally {
    tmp.cleanup();
  }
});

test('add-template: aplica escape HTML e encadeia duracao total', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj);
    const a = addTemplateToProject(REPO_ROOT, proj, { templateId: 'hero-hook', vars: { TITLE: '<b>"x"</b> & y' } });
    const html = readFileSync(join(proj, a.sceneFile), 'utf8');
    assert.ok(html.includes('&lt;b&gt;&quot;x&quot;&lt;/b&gt; &amp; y'));
    assert.ok(!html.includes('<b>"x"</b>'));
    const b = addTemplateToProject(REPO_ROOT, proj, { templateId: 'cta-endcard', duration: 3 });
    assert.equal(b.start, a.duration);
    assert.equal(b.totalDuration, Number((a.duration + 3).toFixed(2)));
    assert.equal(escapeHtml(`'`), '&#39;');
  } finally {
    tmp.cleanup();
  }
});

test('chart-stage: largura das barras vem dos valores reais', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj);
    const pct = addTemplateToProject(REPO_ROOT, proj, {
      templateId: 'chart-stage',
      vars: { BAR_1_LABEL: 'A', BAR_1_VALUE: '20%', BAR_2_LABEL: 'B', BAR_2_VALUE: '50%', BAR_3_LABEL: 'C', BAR_3_VALUE: '80%' }
    });
    const pctHtml = readFileSync(join(proj, pct.sceneFile), 'utf8');
    for (const w of ['20', '50', '80']) assert.ok(pctHtml.includes(`width:${w}%;`), `faltou ${w}%`);
    assert.ok(!pctHtml.includes('width:35%;'));

    const abs = addTemplateToProject(REPO_ROOT, proj, {
      templateId: 'chart-stage',
      vars: { BAR_1_LABEL: 'A', BAR_1_VALUE: '100', BAR_2_LABEL: 'B', BAR_2_VALUE: '200', BAR_3_LABEL: 'C', BAR_3_VALUE: '400' }
    });
    const absHtml = readFileSync(join(proj, abs.sceneFile), 'utf8');
    for (const w of ['25', '50', '100']) assert.ok(absHtml.includes(`width:${w}%;`), `faltou ${w}%`);

    const legacy = addTemplateToProject(REPO_ROOT, proj, {
      templateId: 'chart-stage',
      vars: { BAR_1: 'Q1 · 15%', BAR_2: 'Q2 · 45%', BAR_3: 'Q3 · 75%' }
    });
    const legacyHtml = readFileSync(join(proj, legacy.sceneFile), 'utf8');
    for (const w of ['15', '45', '75']) assert.ok(legacyHtml.includes(`width:${w}%;`), `faltou ${w}%`);
  } finally {
    tmp.cleanup();
  }
});

test('derive: gera variante autocontida com sub-composicoes redimensionadas', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj, { ratio: '9:16' });
    addTemplateToProject(REPO_ROOT, proj, { templateId: 'hero-hook' });
    addTemplateToProject(REPO_ROOT, proj, { templateId: 'kpi-metrics' });

    const res = deriveRatio(proj, '4:5');
    assert.equal(res.width, 1080);
    assert.equal(res.height, 1350);
    assert.equal(res.compositions.length, 2);

    const vIndex = readFileSync(res.outPath, 'utf8');
    assert.match(vIndex, /data-aspect="4:5"/);
    assert.match(vIndex, /data-composition-src="compositions\//);
    assert.ok(!vIndex.includes('../../'));
    assert.ok(existsSync(join(res.variantDir, 'assets', 'theme.css')));

    for (const rel of res.compositions) {
      const html = readFileSync(join(res.variantDir, rel), 'utf8');
      assert.match(html, /data-width="1080"/);
      assert.match(html, /data-height="1350"/);
      assert.match(html, /data-aspect="4:5"/);
      assert.ok(!html.includes('data-height="1920"'));
    }
    const hf = JSON.parse(readFileSync(join(res.variantDir, 'hyperframes.json'), 'utf8'));
    assert.equal(hf.height, 1350);

    assert.throws(() => deriveRatio(proj, '4:5'), /--force/);
    writeFileSync(join(res.variantDir, 'marker.txt'), 'v1');
    const again = deriveRatio(proj, '4:5', { force: true });
    assert.ok(existsSync(join(again.backupDir, 'marker.txt')));

    const thirds = deriveRatio(proj, 'thirds', { side: 'left' });
    assert.match(readFileSync(thirds.outPath, 'utf8'), /data-layout-thirds="left"/);
    assert.throws(() => deriveRatio(proj, '2:1'), /Proporcao invalida/);
  } finally {
    tmp.cleanup();
  }
});

test('moeda BR/US: parseNumericValue e chart-stage calculam larguras corretas', () => {
  assert.equal(parseNumericValue('R$ 1.500,00'), 1500);
  assert.equal(parseNumericValue('R$ 750,00'), 750);
  assert.equal(parseNumericValue('R$ 500,00'), 500);
  assert.equal(parseNumericValue('1.234.567,89'), 1234567.89);
  assert.equal(parseNumericValue('$1,500.25'), 1500.25);
  assert.equal(parseNumericValue('12,5%'), 12.5);
  assert.equal(parseNumericValue('1.200'), 1200);
  assert.equal(parseNumericValue('3.4x'), 3.4);

  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj);
    const res = addTemplateToProject(REPO_ROOT, proj, {
      templateId: 'chart-stage',
      vars: {
        BAR_1_LABEL: 'Plano A', BAR_1_VALUE: 'R$ 1.500,00',
        BAR_2_LABEL: 'Plano B', BAR_2_VALUE: 'R$ 750,00',
        BAR_3_LABEL: 'Plano C', BAR_3_VALUE: 'R$ 500,00'
      }
    });
    const html = readFileSync(join(proj, res.sceneFile), 'utf8');
    assert.ok(html.includes('width:100%;'));
    assert.ok(html.includes('width:50%;'));
    assert.ok(html.includes('width:33.3%;'));
  } finally {
    tmp.cleanup();
  }
});

test('seguranca: marcador ausente falha sem criar cena orfa e backups nao se sobrescrevem', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj, { ratio: '9:16' });
    initProject(REPO_ROOT, proj, { ratio: '4:5', force: true });
    const forced2 = initProject(REPO_ROOT, proj, { ratio: '16:9', force: true });
    const indexBak2 = forced2.backups.find((b) => b.includes('index.html.bak.'));
    assert.ok(indexBak2 && existsSync(indexBak2), 'segundo --force deve criar backup timestampado');
    assert.match(readFileSync(join(proj, 'index.html.bak'), 'utf8'), /data-aspect="9:16"/);
    assert.match(readFileSync(indexBak2, 'utf8'), /data-aspect="4:5"/);

    const noMarker = join(proj, 'index.html');
    writeFileSync(noMarker, readFileSync(noMarker, 'utf8').replace('<!-- LNV:SCENES -->', ''), 'utf8');
    assert.throws(() => addTemplateToProject(REPO_ROOT, proj, { templateId: 'hero-hook' }), /LNV:SCENES/);
    assert.equal(existsSync(join(proj, 'compositions', 'scene1-hero-hook.html')), false);
  } finally {
    tmp.cleanup();
  }
});
