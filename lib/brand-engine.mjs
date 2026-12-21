import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

export function loadThemesCatalog(repoRoot) {
  const catalogPath = join(repoRoot, 'templates', 'themes', 'themes-catalog.json');
  return JSON.parse(readFileSync(catalogPath, 'utf8'));
}

export function suggestTheme(repoRoot, query = '') {
  const catalog = loadThemesCatalog(repoRoot);
  const q = query.toLowerCase();
  let best = catalog[0];
  let bestScore = -1;

  for (const theme of catalog) {
    let score = 0;
    for (const kw of theme.bestFor) {
      if (q.includes(kw.toLowerCase())) score += 2;
    }
    if (q.includes(theme.id)) score += 5;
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

export function absorbBrandKit(repoRoot, projectDir, options = {}) {
  const {
    themeId = 'obsidian-liquid',
    logo = null,
    primary = null,
    bg = null,
    surface = null,
    text = null,
    accent = null,
    fontsDir = null,
    brandName = 'Marca do Usuario'
  } = options;

  const catalog = loadThemesCatalog(repoRoot);
  const baseTheme = catalog.find((t) => t.id === themeId) || catalog[0];

  const brandDir = join(projectDir, 'assets', 'brand');
  const fontsOutDir = join(projectDir, 'assets', 'fonts');
  mkdirSync(brandDir, { recursive: true });
  mkdirSync(fontsOutDir, { recursive: true });

  const absorbed = {
    logo: null,
    colors: {},
    fonts: []
  };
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
      fallback: `Usando selo tipografico do tema "${baseTheme.id}"`
    });
  }

  const colorInputs = { primary, bg, surface, text, accent };
  const missingColors = [];
  for (const [k, v] of Object.entries(colorInputs)) {
    if (v) {
      absorbed.colors[k] = v;
    } else {
      missingColors.push(k);
    }
  }
  if (missingColors.length > 0) {
    fallbacks.push({
      item: `Cores (${missingColors.join(', ')})`,
      status: missingColors.length === 5 ? 'Ausentes no kit enviado' : 'Parcialmente enviadas',
      fallback: `Completado com paleta padrao do tema "${baseTheme.id}"`
    });
  }

  if (fontsDir) {
    if (!existsSync(fontsDir)) {
      throw new Error(`Pasta de fontes nao existe no disco: ${fontsDir}`);
    }
    const fontFiles = readdirSync(fontsDir).filter((f) => /\.(woff2|ttf|otf)$/i.test(f));
    for (const ff of fontFiles) {
      copyFileSync(join(fontsDir, ff), join(fontsOutDir, ff));
      absorbed.fonts.push(`assets/fonts/${ff}`);
    }
  }
  if (absorbed.fonts.length === 0) {
    fallbacks.push({
      item: 'Fontes (.woff2 / .ttf / .otf)',
      status: 'Ausentes no kit enviado',
      fallback: `Herdando tipografia do tema "${baseTheme.id}" (${baseTheme.defaults.fontDisplay} / ${baseTheme.defaults.fontBody})`
    });
  }

  fallbacks.push({
    item: 'Geometria & Ritmo de Motion',
    status: 'Nao especificado no kit',
    fallback: `Herdando bordas, sombras e curvas do tema "${baseTheme.id}"`
  });

  const cssLines = [`/* Brand Overrides — ${brandName} (Base: ${baseTheme.id}) */`];
  if (absorbed.fonts.length > 0) {
    const firstFont = absorbed.fonts[0];
    cssLines.push(`@font-face { font-family: "BrandCustom"; src: url("../fonts/${basename(firstFont)}"); font-display: swap; }`);
  }
  cssLines.push(':root {');
  if (absorbed.colors.primary) cssLines.push(`  --lnv-primary: ${absorbed.colors.primary};`);
  if (absorbed.colors.bg) cssLines.push(`  --lnv-bg: ${absorbed.colors.bg};`);
  if (absorbed.colors.surface) cssLines.push(`  --lnv-surface: ${absorbed.colors.surface};`);
  if (absorbed.colors.text) cssLines.push(`  --lnv-text: ${absorbed.colors.text};`);
  if (absorbed.colors.accent) cssLines.push(`  --lnv-accent: ${absorbed.colors.accent};`);
  if (absorbed.fonts.length > 0) {
    cssLines.push('  --lnv-font-display: "BrandCustom", "Outfit", sans-serif;');
  }
  cssLines.push('}');
  writeFileSync(join(brandDir, 'brand-overrides.css'), cssLines.join('\n') + '\n', 'utf8');

  const reportLines = [
    `# Relatorio de Marca & Fallback — ${brandName}`,
    ``,
    `- **Tema-base sugerido:** \`${baseTheme.id}\` (${baseTheme.name})`,
    `- **Arquivo de overrides gerado:** \`assets/brand/brand-overrides.css\``,
    ``,
    `## 1. Itens Absorvidos da Marca`,
    `- **Logo:** ${absorbed.logo ? `\`${absorbed.logo}\`` : '_Nenhuma enviada_'}`,
    `- **Cores fornecidas:** ${Object.keys(absorbed.colors).length ? Object.entries(absorbed.colors).map(([k, v]) => `\`${k}: ${v}\``).join(', ') : '_Nenhuma enviada_'}`,
    `- **Fontes copiadas:** ${absorbed.fonts.length ? absorbed.fonts.map((f) => `\`${f}\``).join(', ') : '_Nenhuma enviada_'}`,
    ``,
    `## 2. Itens Ausentes -> Fallback Aplicado do Modelo Sugerido`,
    `| Elemento | Situacao no Kit | Fallback Aplicado |`,
    `| :--- | :--- | :--- |`,
    ...fallbacks.map((fb) => `| ${fb.item} | ${fb.status} | ${fb.fallback} |`),
    ``
  ];

  const reportPath = join(projectDir, 'BRAND_REPORT.md');
  writeFileSync(reportPath, reportLines.join('\n'), 'utf8');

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

  return {
    themeBase: baseTheme.id,
    absorbed,
    fallbacks,
    overridesPath: join(brandDir, 'brand-overrides.css'),
    reportPath
  };
}
