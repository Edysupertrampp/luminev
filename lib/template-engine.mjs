import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, cpSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { readProjectBrand, buildLogoBlock } from './brand-engine.mjs';

export const RATIO_PRESETS = {
  '16:9': { width: 1920, height: 1080, suffix: '16x9' },
  '9:16': { width: 1080, height: 1920, suffix: '9x16' },
  '4:5': { width: 1080, height: 1350, suffix: '4x5' },
  '1:1': { width: 1080, height: 1080, suffix: '1x1' }
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function parseNumericValue(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const str = String(raw ?? '').trim();
  if (!str) return null;
  const match = str.match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?|-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:[.,]\d+)?/);
  if (!match) return null;
  let tok = match[0];
  const lastDot = tok.lastIndexOf('.');
  const lastComma = tok.lastIndexOf(',');
  if (lastDot !== -1 && lastComma !== -1) {
    if (lastComma > lastDot) {
      tok = tok.replaceAll('.', '').replace(',', '.');
    } else {
      tok = tok.replaceAll(',', '');
    }
  } else if (lastComma !== -1) {
    if (/^-?\d{1,3}(,\d{3})+$/.test(tok)) {
      tok = tok.replaceAll(',', '');
    } else {
      tok = tok.replace(',', '.');
    }
  } else if (lastDot !== -1) {
    if (/^-?\d{1,3}(\.\d{3})+$/.test(tok)) {
      tok = tok.replaceAll('.', '');
    }
  }
  const num = Number(tok);
  return Number.isFinite(num) ? num : null;
}

function resolveChartBars(mergedVars, userVars = {}) {
  const entries = [1, 2, 3].map((i) => {
    const userPassedLegacy = userVars[`BAR_${i}`] !== undefined
      && userVars[`BAR_${i}_LABEL`] === undefined
      && userVars[`BAR_${i}_VALUE`] === undefined;
    const rawLabel = userPassedLegacy ? undefined : mergedVars[`BAR_${i}_LABEL`];
    const rawValue = userPassedLegacy ? undefined : mergedVars[`BAR_${i}_VALUE`];
    const legacy = mergedVars[`BAR_${i}`];

    let label = '';
    let value = null;
    let display = '';

    if (rawLabel !== undefined || rawValue !== undefined) {
      label = rawLabel !== undefined ? String(rawLabel) : `Barra ${i}`;
      value = parseNumericValue(rawValue);
      display = rawValue !== undefined ? String(rawValue).trim() : (value !== null ? `${value}%` : '');
    } else if (legacy !== undefined) {
      const legacyStr = String(legacy).trim();
      const parts = legacyStr.split(/\s*[·|:]\s*/);
      if (parts.length >= 2) {
        label = parts[0].trim();
        display = parts.slice(1).join(' ').trim();
        value = parseNumericValue(display);
      } else {
        label = legacyStr;
        value = parseNumericValue(legacyStr);
        display = '';
      }
    }

    return { index: i, label, value: value !== null ? Math.max(0, value) : 0, hasValue: value !== null, display };
  });

  const maxVal = Math.max(0, ...entries.map((e) => e.value));
  const normalizeAgainstMax = maxVal > 100;

  for (const e of entries) {
    let pct = 0;
    if (e.hasValue && e.value > 0) {
      pct = normalizeAgainstMax
        ? Math.min(100, (e.value / maxVal) * 100)
        : Math.min(100, e.value);
    }
    const pctRounded = Number(pct.toFixed(1));
    mergedVars[`BAR_${e.index}_LABEL`] = e.label;
    mergedVars[`BAR_${e.index}_VALUE`] = e.display;
    mergedVars[`BAR_${e.index}_PCT`] = String(pctRounded);
    if (!mergedVars[`BAR_${e.index}`]) {
      mergedVars[`BAR_${e.index}`] = e.display ? `${e.label} · ${e.display}` : e.label;
    }
  }
}

function backupIfExists(filePath) {
  if (!existsSync(filePath)) return null;
  let backupPath = `${filePath}.bak`;
  if (existsSync(backupPath)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    backupPath = `${filePath}.bak.${stamp}`;
    let counter = 1;
    while (existsSync(backupPath)) {
      backupPath = `${filePath}.bak.${stamp}-${counter++}`;
    }
  }
  copyFileSync(filePath, backupPath);
  return backupPath;
}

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
    fps = 30,
    force = false,
    dryRun = false
  } = options;

  const absTarget = resolve(targetDir);
  const dims = RATIO_PRESETS[ratio];
  if (!dims) {
    throw new Error(`Proporcao invalida "${ratio}". Use: 16:9, 9:16, 4:5 ou 1:1.`);
  }
  if (!Number.isFinite(Number(fps)) || Number(fps) <= 0) {
    throw new Error(`FPS invalido "${fps}". Informe um numero maior que zero.`);
  }

  const themeFile = join(repoRoot, 'templates', 'themes', `${theme}.css`);
  const baseTokensFile = join(repoRoot, 'templates', 'themes', 'base-tokens.css');
  if (!existsSync(themeFile)) {
    throw new Error(`Tema nao encontrado: ${theme}`);
  }

  const targets = [
    join(absTarget, 'assets', 'base-tokens.css'),
    join(absTarget, 'assets', 'theme.css'),
    join(absTarget, 'index.html'),
    join(absTarget, 'hyperframes.json'),
    join(absTarget, 'meta.json')
  ];
  const existingConflicts = targets.filter((p) => existsSync(p));

  if (dryRun) {
    return {
      dryRun: true,
      targetDir: absTarget,
      type,
      mode,
      ratio,
      theme,
      width: dims.width,
      height: dims.height,
      wouldWrite: targets,
      existingConflicts,
      wouldBackup: force ? existingConflicts.map((p) => `${p}.bak`) : []
    };
  }

  if (existingConflicts.length > 0 && !force) {
    const preview = existingConflicts.slice(0, 5).join(', ');
    const more = existingConflicts.length > 5 ? ` (+${existingConflicts.length - 5})` : '';
    throw new Error(
      `Projeto ja possui arquivos existentes (${preview}${more}). Use --dry-run para visualizar ou --force para criar backup (.bak) e sobrescrever.`
    );
  }

  const backups = [];
  if (force) {
    for (const conflict of existingConflicts) {
      const bak = backupIfExists(conflict);
      if (bak) backups.push(bak);
    }
  }

  mkdirSync(absTarget, { recursive: true });
  mkdirSync(join(absTarget, 'assets', 'brand'), { recursive: true });
  mkdirSync(join(absTarget, 'assets', 'fonts'), { recursive: true });
  mkdirSync(join(absTarget, 'compositions'), { recursive: true });
  mkdirSync(join(absTarget, 'references'), { recursive: true });

  copyFileSync(baseTokensFile, join(absTarget, 'assets', 'base-tokens.css'));
  copyFileSync(themeFile, join(absTarget, 'assets', 'theme.css'));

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

  writeFileSync(join(absTarget, 'index.html'), indexHtml, 'utf8');
  writeFileSync(join(absTarget, 'hyperframes.json'), JSON.stringify({
    version: 1,
    entry: 'index.html',
    width: dims.width,
    height: dims.height,
    fps
  }, null, 2), 'utf8');

  writeFileSync(join(absTarget, 'meta.json'), JSON.stringify({
    generator: 'luminev',
    type,
    mode,
    ratio,
    theme,
    createdAt: new Date().toISOString()
  }, null, 2), 'utf8');

  return { targetDir: absTarget, type, mode, ratio, theme, width: dims.width, height: dims.height, backups, dryRun: false };
}

export function addTemplateToProject(repoRoot, projectDir, options = {}) {
  const { templateId, vars = {}, duration = null, start = null } = options;
  if (!templateId || typeof templateId !== 'string' || !/^[a-z0-9-]+$/.test(templateId)) {
    throw new Error(`ID de template invalido: "${templateId}".`);
  }
  if (vars !== null && (typeof vars !== 'object' || Array.isArray(vars))) {
    throw new Error('O parametro --vars deve ser um objeto JSON valido.');
  }

  const catalog = loadTemplatesCatalog(repoRoot);
  const all = [...catalog.motion, ...catalog.overlays];
  const tpl = all.find((t) => t.id === templateId);
  if (!tpl) {
    throw new Error(`Template "${templateId}" nao encontrado no catalogo.`);
  }

  const absProject = resolve(projectDir);
  const indexPath = join(absProject, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`index.html nao encontrado em ${absProject}. Execute init primeiro.`);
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

  const rawDuration = duration === null || duration === undefined ? tpl.defaultDuration : duration;
  const sceneDur = Number(rawDuration);
  if (!Number.isFinite(sceneDur) || sceneDur <= 0) {
    throw new Error(`Duracao invalida "${rawDuration}". Informe um numero maior que zero.`);
  }

  const rawStart = start === null || start === undefined ? currentTotal : start;
  const sceneStart = Number(rawStart);
  if (!Number.isFinite(sceneStart) || sceneStart < 0) {
    throw new Error(`Inicio invalido "${rawStart}". Informe um numero maior ou igual a zero.`);
  }

  const sceneMatches = indexHtml.match(/data-composition-id="scene\d+"/g) || [];
  const nextIndex = sceneMatches.length + 1;
  const compId = `scene${nextIndex}`;
  const newTotal = Math.max(currentTotal, Number((sceneStart + sceneDur).toFixed(2)));

  const templatesRoot = resolve(repoRoot, 'templates');
  const tplAbsPath = resolve(templatesRoot, tpl.file);
  if (!tplAbsPath.startsWith(`${templatesRoot}${sep}`)) {
    throw new Error(`Caminho de template invalido no catalogo: ${tpl.file}`);
  }
  if (!existsSync(tplAbsPath)) {
    throw new Error(`Arquivo de template nao encontrado: ${tpl.file}`);
  }

  let tplContent = readFileSync(tplAbsPath, 'utf8');
  const mergedVars = {
    ...tpl.vars,
    ...vars,
    COMP_ID: compId,
    WIDTH: String(width),
    HEIGHT: String(height),
    ASPECT: aspect,
    DURATION: String(sceneDur)
  };

  if (tpl.id === 'chart-stage') {
    resolveChartBars(mergedVars, vars);
  }

  const brandState = readProjectBrand(absProject);
  mergedVars.LOGO_BLOCK = buildLogoBlock(compId, brandState?.logo || null);

  if (typeof mergedVars.IMAGE_SRC === 'string' && /^\s*javascript:/i.test(mergedVars.IMAGE_SRC)) {
    throw new Error('IMAGE_SRC invalido: protocolo javascript: nao e permitido.');
  }

  const rawSafeKeys = new Set([
    'COMP_ID',
    'WIDTH',
    'HEIGHT',
    'ASPECT',
    'DURATION',
    'BAR_1_PCT',
    'BAR_2_PCT',
    'BAR_3_PCT',
    'LOGO_BLOCK'
  ]);

  for (const [key, val] of Object.entries(mergedVars)) {
    const safeVal = rawSafeKeys.has(key) ? String(val) : escapeHtml(val);
    tplContent = tplContent.replaceAll(`{{${key}}}`, safeVal);
  }

  const markerRegex = /([ \t]*)<!--\s*LNV:SCENES\s*-->/;
  if (!markerRegex.test(indexHtml)) {
    throw new Error(`Marcador <!-- LNV:SCENES --> ausente em ${indexPath}. Restaure o marcador antes de adicionar cenas.`);
  }

  const compositionsDir = resolve(absProject, 'compositions');
  mkdirSync(compositionsDir, { recursive: true });
  const sceneRel = `compositions/${compId}-${tpl.id}.html`;
  const sceneAbsPath = resolve(absProject, sceneRel);
  if (!sceneAbsPath.startsWith(`${compositionsDir}${sep}`)) {
    throw new Error(`Caminho de cena invalido: ${sceneRel}`);
  }
  writeFileSync(sceneAbsPath, tplContent, 'utf8');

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

  indexHtml = indexHtml.replace(markerRegex, mountTag);
  indexHtml = indexHtml.replace(
    /(id="root"[\s\S]*?data-duration=")[\d.]+(")/,
    `$1${newTotal}$2`
  );

  writeFileSync(indexPath, indexHtml, 'utf8');

  return { compId, sceneFile: sceneRel, start: sceneStart, duration: sceneDur, totalDuration: newTotal };
}

function rewriteDimensions(html, dims, aspect, { isIndex = false } = {}) {
  let out = html
    .replace(/data-width="\d+"/g, `data-width="${dims.width}"`)
    .replace(/data-height="\d+"/g, `data-height="${dims.height}"`)
    .replace(/data-aspect="[^"]+"/g, `data-aspect="${aspect}"`);
  if (isIndex) {
    out = out
      .replace(/width=\d+, height=\d+/, `width=${dims.width}, height=${dims.height}`)
      .replace(/width:\s*\d+px;\s*height:\s*\d+px;/g, `width: ${dims.width}px; height: ${dims.height}px;`);
  }
  return out;
}

export function deriveRatio(projectDir, ratio, options = {}) {
  const { side = 'right', force = false } = options;
  const absProject = resolve(projectDir);
  const indexPath = join(absProject, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(`index.html nao encontrado em ${absProject}`);
  }
  if (side !== 'right' && side !== 'left') {
    throw new Error(`Lado invalido "${side}". Use: right ou left.`);
  }

  const variantKey = ratio === 'thirds' ? 'thirds' : (RATIO_PRESETS[ratio]?.suffix);
  if (!variantKey) {
    throw new Error(`Proporcao invalida "${ratio}". Use: 16:9, 9:16, 4:5, 1:1 ou thirds.`);
  }

  const orig = readFileSync(indexPath, 'utf8');
  const origW = Number(orig.match(/data-width="(\d+)"/)?.[1] || 1080);
  const origH = Number(orig.match(/data-height="(\d+)"/)?.[1] || 1920);
  const origAspect = orig.match(/data-aspect="([^"]+)"/)?.[1] || '9:16';
  const fps = Number(orig.match(/data-fps="([\d.]+)"/)?.[1] || 30);

  const dims = ratio === 'thirds' ? { width: origW, height: origH } : RATIO_PRESETS[ratio];
  const aspect = ratio === 'thirds' ? origAspect : ratio;

  const variantsRoot = join(absProject, 'variants');
  const variantDir = join(variantsRoot, variantKey);
  let backupDir = null;
  if (existsSync(join(variantDir, 'index.html'))) {
    if (!force) {
      throw new Error(`Variante "${variantKey}" ja existe em ${variantDir}. Use --force para regenerar (a anterior vira ${variantKey}.bak).`);
    }
    backupDir = join(variantsRoot, `${variantKey}.bak`);
    rmSync(backupDir, { recursive: true, force: true });
    cpSync(variantDir, backupDir, { recursive: true });
    rmSync(variantDir, { recursive: true, force: true });
  }
  mkdirSync(join(variantDir, 'compositions'), { recursive: true });

  const assetsDir = join(absProject, 'assets');
  if (existsSync(assetsDir)) {
    cpSync(assetsDir, join(variantDir, 'assets'), { recursive: true });
  }

  const compositionsWritten = [];
  const compDir = join(absProject, 'compositions');
  if (existsSync(compDir)) {
    for (const file of readdirSync(compDir).filter((f) => f.endsWith('.html'))) {
      let html = rewriteDimensions(readFileSync(join(compDir, file), 'utf8'), dims, aspect);
      if (ratio === 'thirds') {
        html = html.replace(/(<div id="root"[^>]*?)(\s*>)/, (m, a, b) => (a.includes('data-layout-thirds') ? m : `${a} data-layout-thirds="${side}"${b}`));
      }
      writeFileSync(join(variantDir, 'compositions', file), html, 'utf8');
      compositionsWritten.push(`compositions/${file}`);
    }
  }

  let derived = rewriteDimensions(orig, dims, aspect, { isIndex: true });
  if (ratio === 'thirds') {
    derived = derived.replace('data-aspect="', `data-layout-thirds="${side}" data-aspect="`);
  }
  const outPath = join(variantDir, 'index.html');
  writeFileSync(outPath, derived, 'utf8');

  writeFileSync(join(variantDir, 'hyperframes.json'), JSON.stringify({
    version: 1,
    entry: 'index.html',
    width: dims.width,
    height: dims.height,
    fps
  }, null, 2), 'utf8');
  writeFileSync(join(variantDir, 'meta.json'), JSON.stringify({
    generator: 'luminev',
    derivedFrom: '../../index.html',
    ratio: ratio === 'thirds' ? `thirds-${side}` : ratio,
    width: dims.width,
    height: dims.height,
    createdAt: new Date().toISOString()
  }, null, 2), 'utf8');

  return {
    outPath,
    variantDir,
    ratio,
    side: ratio === 'thirds' ? side : undefined,
    width: dims.width,
    height: dims.height,
    compositions: compositionsWritten,
    backupDir
  };
}
