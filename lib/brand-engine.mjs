import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { join, basename, extname, resolve } from 'node:path';
import { homedir } from 'node:os';

const COLOR_KEYS = ['primary', 'bg', 'surface', 'text', 'accent'];
const SAFE_COLOR = /^(#[0-9a-f]{3,8}|rgba?\([0-9.,%\s/]+\)|hsla?\([0-9.,%\sdeg/]+\)|[a-z]{3,20})$/i;
const FONT_EXT = /\.(woff2|woff|ttf|otf)$/i;
const FONT_FORMAT = { '.woff2': 'woff2', '.woff': 'woff', '.ttf': 'truetype', '.otf': 'opentype' };
const WEIGHT_WORDS = [
  [/(hairline|thin)/i, 100],
  [/(extra|ultra)[-_ ]?light/i, 200],
  [/light/i, 300],
  [/(semi|demi)[-_ ]?bold/i, 600],
  [/(extra|ultra)[-_ ]?bold/i, 800],
  [/(black|heavy)/i, 900],
  [/bold/i, 700],
  [/medium/i, 500],
  [/(regular|normal|book|roman)/i, 400]
];

export function loadThemesCatalog(repoRoot) {
  const catalogPath = join(repoRoot, 'templates', 'themes', 'themes-catalog.json');
  return JSON.parse(readFileSync(catalogPath, 'utf8'));
}

function normalizeForMatch(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function suggestTheme(repoRoot, query = '') {
  const catalog = loadThemesCatalog(repoRoot);
  const q = normalizeForMatch(query);
  let best = catalog[0];
  let bestScore = -1;

  for (const theme of catalog) {
    let score = 0;
    for (const kw of theme.bestFor) {
      const kwNorm = normalizeForMatch(kw);
      const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(kwNorm)}(?:$|[^a-z0-9])`);
      if (re.test(q)) score += 2;
    }
    if (q.includes(normalizeForMatch(theme.id))) score += 5;
    if (score > bestScore) {
      bestScore = score;
      best = theme;
    }
  }

  return {
    suggested: best,
    alternatives: catalog.filter((t) => t.id !== best.id).map((t) => ({ id: t.id, name: t.name, vibe: t.vibe }))
  };
}

export function validateColor(value, key = 'cor') {
  const v = String(value).trim();
  if (!SAFE_COLOR.test(v)) {
    throw new Error(`Valor de ${key} invalido: "${value}". Use hex (#E0602E), rgb(), hsl() ou nome CSS.`);
  }
  return v;
}

export function parseFontFile(fileName) {
  const ext = extname(fileName).toLowerCase();
  const stem = basename(fileName, extname(fileName));
  let weight = 400;
  for (const [re, w] of WEIGHT_WORDS) {
    if (re.test(stem)) { weight = w; break; }
  }
  const style = /italic|oblique/i.test(stem) ? 'italic' : 'normal';
  const familyRaw = stem
    .split(/[-_ ]/)[0]
    .replace(/(VariableFont|Variable|VF).*$/i, '')
    .replace(/[^a-zA-Z0-9]/g, '') || 'Custom';
  const variable = /variable|\bvf\b|\[wght\]/i.test(stem);
  return {
    file: fileName,
    family: `Brand${familyRaw.charAt(0).toUpperCase()}${familyRaw.slice(1)}`,
    weight: variable ? '100 900' : weight,
    maxWeight: variable ? 900 : weight,
    style,
    format: FONT_FORMAT[ext] || 'truetype'
  };
}

export function buildFontFaces(fontFiles = []) {
  const parsed = fontFiles.map(parseFontFile);
  const families = {};
  for (const f of parsed) {
    (families[f.family] ||= []).push(f);
  }
  const familyNames = Object.keys(families).sort();
  let display = null;
  let body = null;
  if (familyNames.length === 1) {
    display = body = familyNames[0];
  } else if (familyNames.length > 1) {
    const byMaxWeight = [...familyNames].sort(
      (a, b) => Math.max(...families[b].map((f) => f.maxWeight)) - Math.max(...families[a].map((f) => f.maxWeight))
    );
    display = byMaxWeight[0];
    body = familyNames.find((n) => n !== display) || display;
  }
  const css = parsed.map((f) =>
    `@font-face { font-family: "${f.family}"; src: url("../fonts/${f.file}") format("${f.format}"); font-weight: ${f.weight}; font-style: ${f.style}; font-display: swap; }`
  );
  return { faces: parsed, families: familyNames, display, body, css };
}

export function buildLogoBlock(compId, logoSrc) {
  if (!logoSrc) return '';
  const safeSrc = String(logoSrc).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<img id="${compId}-logo" class="lnv-brand-logo" src="${safeSrc}" alt="Logo" />`;
}

export function readProjectBrand(projectDir) {
  const brandJson = join(projectDir, 'assets', 'brand', 'brand.json');
  if (!existsSync(brandJson)) return null;
  try {
    return JSON.parse(readFileSync(brandJson, 'utf8'));
  } catch {
    return null;
  }
}

export function applyLogoToCompositions(projectDir, logoSrc) {
  const compDir = join(projectDir, 'compositions');
  if (!existsSync(compDir)) return [];
  const updated = [];
  const marker = /<!-- LNV:LOGO -->[\s\S]*?<!-- \/LNV:LOGO -->/;
  for (const file of readdirSync(compDir).filter((f) => f.endsWith('.html'))) {
    const full = join(compDir, file);
    const html = readFileSync(full, 'utf8');
    if (!marker.test(html)) continue;
    const compId = (html.match(/data-composition-id="([^"]+)"/) || [])[1] || file.replace(/\.html$/, '');
    const next = html.replace(marker, `<!-- LNV:LOGO -->${buildLogoBlock(compId, logoSrc)}<!-- /LNV:LOGO -->`);
    if (next !== html) {
      writeFileSync(full, next, 'utf8');
      updated.push(`compositions/${file}`);
    }
  }
  return updated;
}

function readProjectTheme(projectDir) {
  const metaPath = join(projectDir, 'meta.json');
  if (!existsSync(metaPath)) return null;
  try {
    return JSON.parse(readFileSync(metaPath, 'utf8')).theme || null;
  } catch {
    return null;
  }
}

/* ---------------- Perfis de marca reutilizaveis ---------------- */

export function resolveLuminevHome() {
  return resolve(process.env.LUMINEV_HOME || join(homedir(), '.luminev'));
}

export function slugifyProfile(name) {
  const slug = String(name || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  if (!slug) throw new Error(`Nome de perfil de marca invalido: "${name}".`);
  return slug;
}

export function brandProfilesDir() {
  return join(resolveLuminevHome(), 'brands');
}

export function saveBrandProfile(name, options = {}) {
  const { logo = null, fontsDir = null, theme = null, brandName = null, force = false } = options;
  const slug = slugifyProfile(name);
  const dir = join(brandProfilesDir(), slug);
  const profilePath = join(dir, 'profile.json');
  if (existsSync(profilePath) && !force) {
    throw new Error(`Perfil de marca "${slug}" ja existe. Use --force para atualizar.`);
  }
  mkdirSync(join(dir, 'fonts'), { recursive: true });

  const profile = {
    name: brandName || name,
    slug,
    theme: theme || null,
    colors: {},
    logo: null,
    fonts: [],
    updatedAt: new Date().toISOString()
  };

  for (const key of COLOR_KEYS) {
    if (options[key]) profile.colors[key] = validateColor(options[key], key);
  }

  if (logo) {
    if (!existsSync(logo)) throw new Error(`Logo informada nao existe no disco: ${logo}`);
    const destName = `logo${extname(logo).toLowerCase()}`;
    copyFileSync(logo, join(dir, destName));
    profile.logo = destName;
  }

  if (fontsDir) {
    if (!existsSync(fontsDir)) throw new Error(`Pasta de fontes nao existe no disco: ${fontsDir}`);
    for (const ff of readdirSync(fontsDir).filter((f) => FONT_EXT.test(f))) {
      copyFileSync(join(fontsDir, ff), join(dir, 'fonts', ff));
      profile.fonts.push(ff);
    }
  }

  writeFileSync(profilePath, JSON.stringify(profile, null, 2), 'utf8');
  return { ...profile, dir, profilePath };
}

export function loadBrandProfile(name) {
  const slug = slugifyProfile(name);
  const dir = join(brandProfilesDir(), slug);
  const profilePath = join(dir, 'profile.json');
  if (!existsSync(profilePath)) {
    throw new Error(`Perfil de marca "${slug}" nao encontrado em ${brandProfilesDir()}.`);
  }
  const profile = JSON.parse(readFileSync(profilePath, 'utf8'));
  return {
    ...profile,
    dir,
    logoPath: profile.logo ? join(dir, profile.logo) : null,
    fontsDir: profile.fonts?.length ? join(dir, 'fonts') : null
  };
}

export function listBrandProfiles() {
  const root = brandProfilesDir();
  if (!existsSync(root)) return { dir: root, profiles: [] };
  const profiles = [];
  for (const entry of readdirSync(root)) {
    const p = join(root, entry, 'profile.json');
    if (!existsSync(p)) continue;
    try {
      const data = JSON.parse(readFileSync(p, 'utf8'));
      profiles.push({ slug: data.slug || entry, name: data.name, theme: data.theme, colors: data.colors, hasLogo: Boolean(data.logo), fonts: (data.fonts || []).length });
    } catch {
      // Ignora perfil corrompido.
    }
  }
  return { dir: root, profiles };
}

/* ---------------- Absorcao do Brand Kit no projeto ---------------- */

export function absorbBrandKit(repoRoot, projectDir, options = {}) {
  let profile = null;
  if (options.profile) profile = loadBrandProfile(options.profile);

  const pick = (key) => (options[key] !== undefined && options[key] !== null ? options[key] : null);
  const themeRequested = pick('themeId') || profile?.theme || readProjectTheme(projectDir);
  const logo = pick('logo') || profile?.logoPath || null;
  const fontsDir = pick('fontsDir') || profile?.fontsDir || null;
  const brandName = pick('brandName') || profile?.name || 'Marca do Usuario';

  const colorInputs = {};
  for (const key of COLOR_KEYS) {
    const v = pick(key) || profile?.colors?.[key] || null;
    colorInputs[key] = v ? validateColor(v, key) : null;
  }

  const catalog = loadThemesCatalog(repoRoot);
  const baseTheme = catalog.find((t) => t.id === themeRequested) || catalog[0];
  const themeSource = pick('themeId') ? 'informado' : profile?.theme ? 'perfil' : readProjectTheme(projectDir) ? 'meta.json' : 'padrao';

  const brandDir = join(projectDir, 'assets', 'brand');
  const fontsOutDir = join(projectDir, 'assets', 'fonts');
  mkdirSync(brandDir, { recursive: true });
  mkdirSync(fontsOutDir, { recursive: true });

  const absorbed = { logo: null, colors: {}, fonts: [] };
  const fallbacks = [];

  if (logo) {
    if (!existsSync(logo)) {
      throw new Error(`Logo informada nao existe no disco: ${logo}`);
    }
    const destName = `brand-logo${extname(logo).toLowerCase()}`;
    copyFileSync(logo, join(brandDir, destName));
    absorbed.logo = `assets/brand/${destName}`;
  } else {
    fallbacks.push({
      item: 'Logomarca',
      status: 'Ausente no kit enviado',
      fallback: `Sem logo nas cenas; usando selo tipografico do tema "${baseTheme.id}"`
    });
  }

  const missingColors = [];
  for (const [k, v] of Object.entries(colorInputs)) {
    if (v) absorbed.colors[k] = v;
    else missingColors.push(k);
  }
  if (missingColors.length > 0) {
    fallbacks.push({
      item: `Cores (${missingColors.join(', ')})`,
      status: missingColors.length === COLOR_KEYS.length ? 'Ausentes no kit enviado' : 'Parcialmente enviadas',
      fallback: `Completado com paleta padrao do tema "${baseTheme.id}"`
    });
  }

  if (fontsDir) {
    if (!existsSync(fontsDir)) {
      throw new Error(`Pasta de fontes nao existe no disco: ${fontsDir}`);
    }
    for (const ff of readdirSync(fontsDir).filter((f) => FONT_EXT.test(f))) {
      copyFileSync(join(fontsDir, ff), join(fontsOutDir, ff));
      absorbed.fonts.push(ff);
    }
  }
  const fontInfo = buildFontFaces(absorbed.fonts);
  if (absorbed.fonts.length === 0) {
    fallbacks.push({
      item: 'Fontes (.woff2 / .woff / .ttf / .otf)',
      status: 'Ausentes no kit enviado',
      fallback: `Herdando tipografia do tema "${baseTheme.id}" (${baseTheme.defaults.fontDisplay} / ${baseTheme.defaults.fontBody})`
    });
  } else if (fontInfo.families.length === 1) {
    fallbacks.push({
      item: 'Fonte secundaria (corpo)',
      status: 'Apenas uma familia enviada',
      fallback: `Usando "${fontInfo.display}" para titulos e corpo`
    });
  }

  fallbacks.push({
    item: 'Geometria & Ritmo de Motion',
    status: 'Nao especificado no kit',
    fallback: `Herdando bordas, sombras e curvas do tema "${baseTheme.id}"`
  });

  const cssLines = [`/* Brand Overrides — ${brandName.replace(/\*\//g, '')} (Base: ${baseTheme.id}) */`, ...fontInfo.css];
  cssLines.push(':root {');
  if (absorbed.colors.primary) cssLines.push(`  --lnv-primary: ${absorbed.colors.primary};`);
  if (absorbed.colors.bg) cssLines.push(`  --lnv-bg: ${absorbed.colors.bg};`);
  if (absorbed.colors.surface) cssLines.push(`  --lnv-surface: ${absorbed.colors.surface};`);
  if (absorbed.colors.text) cssLines.push(`  --lnv-text: ${absorbed.colors.text};`);
  if (absorbed.colors.accent) cssLines.push(`  --lnv-accent: ${absorbed.colors.accent};`);
  if (fontInfo.display) cssLines.push(`  --lnv-font-display: "${fontInfo.display}", ${JSON.stringify(baseTheme.defaults.fontDisplay || 'Outfit')}, sans-serif;`);
  if (fontInfo.body) cssLines.push(`  --lnv-font-body: "${fontInfo.body}", ${JSON.stringify(baseTheme.defaults.fontBody || 'Inter')}, sans-serif;`);
  cssLines.push('}');
  cssLines.push('.lnv-brand-logo { display: block; height: 72px; width: auto; max-width: 42%; object-fit: contain; align-self: flex-start; }');
  writeFileSync(join(brandDir, 'brand-overrides.css'), cssLines.join('\n') + '\n', 'utf8');

  const currentThemeId = readProjectTheme(projectDir);
  const themeSrcFile = join(repoRoot, 'templates', 'themes', baseTheme.file || `${baseTheme.id}.css`);
  const themeDstFile = join(projectDir, 'assets', 'theme.css');
  let themeCssUpdated = false;
  if (existsSync(themeSrcFile) && (currentThemeId !== baseTheme.id || !existsSync(themeDstFile))) {
    copyFileSync(themeSrcFile, themeDstFile);
    themeCssUpdated = true;
  }

  const metaPath = join(projectDir, 'meta.json');
  if (existsSync(metaPath) && currentThemeId !== baseTheme.id) {
    try {
      const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
      meta.theme = baseTheme.id;
      meta.updatedAt = new Date().toISOString();
      writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');
    } catch {
      // Ignora meta.json invalido.
    }
  }

  const brandState = {
    name: brandName,
    theme: baseTheme.id,
    profile: profile?.slug || null,
    logo: absorbed.logo,
    colors: absorbed.colors,
    fonts: absorbed.fonts,
    fontDisplay: fontInfo.display,
    fontBody: fontInfo.body,
    updatedAt: new Date().toISOString()
  };
  writeFileSync(join(brandDir, 'brand.json'), JSON.stringify(brandState, null, 2), 'utf8');

  const logoUpdated = applyLogoToCompositions(projectDir, absorbed.logo);

  const reportLines = [
    `# Relatorio de Marca & Fallback — ${brandName}`,
    ``,
    `- **Tema-base:** \`${baseTheme.id}\` (${baseTheme.name}) — origem: ${themeSource}`,
    `- **Perfil de marca:** ${profile ? `\`${profile.slug}\`` : '_nenhum_'}`,
    `- **Arquivo de overrides gerado:** \`assets/brand/brand-overrides.css\``,
    ``,
    `## 1. Itens Absorvidos da Marca`,
    `- **Logo:** ${absorbed.logo ? `\`${absorbed.logo}\` (aplicada em hero-hook e cta-endcard)` : '_Nenhuma enviada_'}`,
    `- **Cores fornecidas:** ${Object.keys(absorbed.colors).length ? Object.entries(absorbed.colors).map(([k, v]) => `\`${k}: ${v}\``).join(', ') : '_Nenhuma enviada_'}`,
    `- **Fontes registradas:** ${fontInfo.faces.length ? fontInfo.faces.map((f) => `\`${f.file}\` (${f.family} ${f.weight} ${f.style})`).join(', ') : '_Nenhuma enviada_'}`,
    fontInfo.display ? `- **Titulos:** \`${fontInfo.display}\` · **Corpo:** \`${fontInfo.body}\`` : '',
    ``,
    `## 2. Itens Ausentes -> Fallback Aplicado do Modelo Sugerido`,
    `| Elemento | Situacao no Kit | Fallback Aplicado |`,
    `| :--- | :--- | :--- |`,
    ...fallbacks.map((fb) => `| ${fb.item} | ${fb.status} | ${fb.fallback} |`),
    ``
  ].filter((l) => l !== '');

  const reportPath = join(projectDir, 'BRAND_REPORT.md');
  writeFileSync(reportPath, reportLines.join('\n') + '\n', 'utf8');

  const indexPath = join(projectDir, 'index.html');
  if (existsSync(indexPath)) {
    const idx = readFileSync(indexPath, 'utf8');
    if (!idx.includes('assets/brand/brand-overrides.css')) {
      const updatedIdx = idx.replace(
        '<link rel="stylesheet" href="assets/theme.css" />',
        '<link rel="stylesheet" href="assets/theme.css" />\n    <link rel="stylesheet" href="assets/brand/brand-overrides.css" />'
      );
      writeFileSync(indexPath, updatedIdx, 'utf8');
    }
  }

  let savedProfile = null;
  if (options.saveProfile) {
    savedProfile = saveBrandProfile(options.saveProfile, {
      logo,
      fontsDir,
      theme: baseTheme.id,
      brandName,
      force: true,
      ...absorbed.colors
    }).slug;
  }

  return {
    themeBase: baseTheme.id,
    themeSource,
    themeCssUpdated,
    profile: profile?.slug || null,
    savedProfile,
    absorbed,
    fontDisplay: fontInfo.display,
    fontBody: fontInfo.body,
    fallbacks,
    logoAppliedTo: logoUpdated,
    overridesPath: join(brandDir, 'brand-overrides.css'),
    reportPath
  };
}
