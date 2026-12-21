import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const RATIO_PRESETS = {
  '16:9': { width: 1920, height: 1080, suffix: '16x9' },
  '9:16': { width: 1080, height: 1920, suffix: '9x16' },
  '4:5': { width: 1080, height: 1350, suffix: '4x5' },
  '1:1': { width: 1080, height: 1080, suffix: '1x1' }
};

export function loadTemplatesCatalog(repoRoot) {
  return JSON.parse(readFileSync(join(repoRoot, 'templates', 'templates-catalog.json'), 'utf8'));
}

export function checkSourcesList(paths = []) {
  const missing = [];
  const valid = [];
  for (const p of paths) {
    const abs = resolve(p);
    if (existsSync(abs)) valid.push(abs);
    else missing.push(p);
  }
  return { ok: missing.length === 0, valid, missing };
}

export function initProject(repoRoot, targetDir, options = {}) {
  const {
    type = 'motion',
    ratio = '9:16',
    theme = 'obsidian-liquid',
    mode = 'expresso',
    fps = 30
  } = options;

  const dims = RATIO_PRESETS[ratio];
  if (!dims) {
    throw new Error(`Proporcao invalida "${ratio}". Use: 16:9, 9:16, 4:5 ou 1:1.`);
  }

  const themeFile = join(repoRoot, 'templates', 'themes', `${theme}.css`);
  const baseTokensFile = join(repoRoot, 'templates', 'themes', 'base-tokens.css');
  if (!existsSync(themeFile)) {
    throw new Error(`Tema nao encontrado: ${theme}`);
  }

  mkdirSync(targetDir, { recursive: true });
  mkdirSync(join(targetDir, 'assets', 'brand'), { recursive: true });
  mkdirSync(join(targetDir, 'assets', 'fonts'), { recursive: true });
  mkdirSync(join(targetDir, 'compositions'), { recursive: true });
  mkdirSync(join(targetDir, 'references'), { recursive: true });

  copyFileSync(baseTokensFile, join(targetDir, 'assets', 'base-tokens.css'));
  copyFileSync(themeFile, join(targetDir, 'assets', 'theme.css'));

  const indexHtml = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${dims.width}, height=${dims.height}" />
    <title>Lumina Neveu — ${type === 'footage' ? 'Overlays Sincronizados' : 'Motion Project'}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/base-tokens.css" />
    <link rel="stylesheet" href="assets/theme.css" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${dims.width}px; height: ${dims.height}px; overflow: hidden; background: var(--lnv-bg); }
      #root { position: relative; width: ${dims.width}px; height: ${dims.height}px; overflow: hidden; background: var(--lnv-bg); }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="0"
      data-width="${dims.width}"
      data-height="${dims.height}"
      data-fps="${fps}"
      data-aspect="${ratio}"
    >
      <!-- LNV:SCENES -->
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;

  writeFileSync(join(targetDir, 'index.html'), indexHtml, 'utf8');
  writeFileSync(join(targetDir, 'hyperframes.json'), JSON.stringify({
    version: 1,
    entry: 'index.html',
    width: dims.width,
    height: dims.height,
    fps
  }, null, 2), 'utf8');

  writeFileSync(join(targetDir, 'meta.json'), JSON.stringify({
    generator: 'luminev',
    type,
    mode,
    ratio,
    theme,
    createdAt: new Date().toISOString()
  }, null, 2), 'utf8');

  return { targetDir, type, mode, ratio, theme, width: dims.width, height: dims.height };
}

export function addTemplateToProject(repoRoot, projectDir, options = {}) {
  const { templateId, vars = {}, duration = null, start = null } = options;
  const catalog = loadTemplatesCatalog(repoRoot);
  const all = [...catalog.motion, ...catalog.overlays];
  const tpl = all.find((t) => t.id === templateId);
  if (!tpl) {
    throw new Error(`Template "${templateId}" nao encontrado no catalogo.`);
  }

  const indexPath = join(projectDir, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`index.html nao encontrado em ${projectDir}. Execute init primeiro.`);
  }

  let indexHtml = readFileSync(indexPath, 'utf8');
  const wMatch = indexHtml.match(/data-width="(\d+)"/);
  const hMatch = indexHtml.match(/data-height="(\d+)"/);
  const aMatch = indexHtml.match(/data-aspect="([^"]+)"/);
  const dMatch = indexHtml.match(/id="root"[\s\S]*?data-duration="([\d.]+)"/);

  const width = Number(wMatch?.[1] || 1080);
  const height = Number(hMatch?.[1] || 1920);
  const aspect = aMatch?.[1] || '9:16';
  const currentTotal = Number(dMatch?.[1] || 0);

  const sceneMatches = indexHtml.match(/data-composition-id="scene\d+"/g) || [];
  const nextIndex = sceneMatches.length + 1;
  const compId = `scene${nextIndex}`;
  const sceneDur = Number(duration ?? tpl.defaultDuration);
  const sceneStart = Number(start ?? currentTotal);
  const newTotal = Math.max(currentTotal, Number((sceneStart + sceneDur).toFixed(2)));

  let tplContent = readFileSync(join(repoRoot, 'templates', tpl.file), 'utf8');
  const mergedVars = {
    ...tpl.vars,
    ...vars,
    COMP_ID: compId,
    WIDTH: String(width),
    HEIGHT: String(height),
    ASPECT: aspect,
    DURATION: String(sceneDur)
  };

  for (const [key, val] of Object.entries(mergedVars)) {
    tplContent = tplContent.replaceAll(`{{${key}}}`, String(val));
  }

  const sceneRel = `compositions/${compId}-${tpl.id}.html`;
  writeFileSync(join(projectDir, sceneRel), tplContent, 'utf8');

  const mountTag = `      <div
        id="${compId}"
        class="clip"
        data-composition-id="${compId}"
        data-composition-src="${sceneRel}"
        data-start="${sceneStart}"
        data-duration="${sceneDur}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="${width}"
        data-height="${height}"
        style="z-index: 2;"
      ></div>
      <!-- LNV:SCENES -->`;

  indexHtml = indexHtml.replace('      <!-- LNV:SCENES -->', mountTag);
  indexHtml = indexHtml.replace(
    /(id="root"[\s\S]*?data-duration=")[\d.]+(")/,
    `$1${newTotal}$2`
  );

  writeFileSync(indexPath, indexHtml, 'utf8');

  return { compId, sceneFile: sceneRel, start: sceneStart, duration: sceneDur, totalDuration: newTotal };
}

export function deriveRatio(projectDir, ratio, options = {}) {
  const { side = 'right' } = options;
  const indexPath = join(projectDir, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`index.html nao encontrado em ${projectDir}`);
  }
  const orig = readFileSync(indexPath, 'utf8');

  const variantKey = ratio === 'thirds' ? 'thirds' : (RATIO_PRESETS[ratio]?.suffix);
  if (!variantKey) {
    throw new Error(`Proporcao invalida "${ratio}". Use: 16:9, 9:16, 4:5, 1:1 ou thirds.`);
  }

  const variantDir = join(projectDir, 'variants', variantKey);
  mkdirSync(variantDir, { recursive: true });
  let derived = orig
    .replaceAll('href="assets/', 'href="../../assets/')
    .replaceAll('src="assets/', 'src="../../assets/')
    .replaceAll('data-composition-src="compositions/', 'data-composition-src="../../compositions/');

  if (ratio === 'thirds') {
    derived = derived.replace('data-aspect="', `data-layout-thirds="${side}" data-aspect="`);
    const outPath = join(variantDir, 'index.html');
    writeFileSync(outPath, derived, 'utf8');
    return { outPath, ratio: 'thirds', side };
  }

  const dims = RATIO_PRESETS[ratio];
  derived = derived
    .replace(/width=\d+, height=\d+/, `width=${dims.width}, height=${dims.height}`)
    .replace(/width:\s*\d+px;\s*height:\s*\d+px;/g, `width: ${dims.width}px; height: ${dims.height}px;`)
    .replace(/data-width="\d+"/g, `data-width="${dims.width}"`)
    .replace(/data-height="\d+"/g, `data-height="${dims.height}"`)
    .replace(/data-aspect="[^"]+"/, `data-aspect="${ratio}"`);

  const outPath = join(variantDir, 'index.html');
  writeFileSync(outPath, derived, 'utf8');
  return { outPath, ratio, width: dims.width, height: dims.height };
}
