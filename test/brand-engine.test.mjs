import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { initProject, addTemplateToProject } from '../lib/template-engine.mjs';
import {
  absorbBrandKit,
  saveBrandProfile,
  loadBrandProfile,
  listBrandProfiles,
  parseFontFile,
  buildFontFaces,
  validateColor,
  suggestTheme
} from '../lib/brand-engine.mjs';
import { REPO_ROOT, makeTmp } from './helpers.mjs';

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

function makeKit(dir) {
  const logo = join(dir, 'logo.png');
  writeFileSync(logo, PNG_1PX);
  const fonts = join(dir, 'fonts');
  mkdirSync(fonts, { recursive: true });
  for (const f of ['Montserrat-Bold.ttf', 'Montserrat-Regular.ttf', 'Lora-Italic.woff2']) {
    writeFileSync(join(fonts, f), 'fake-font');
  }
  return { logo, fonts };
}

test('brand: le o tema do meta.json quando --theme nao e informado', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj, { theme: 'swiss-editorial' });
    const res = absorbBrandKit(REPO_ROOT, proj, { primary: '#E0602E' });
    assert.equal(res.themeBase, 'swiss-editorial');
    assert.equal(res.themeSource, 'meta.json');
    const report = readFileSync(res.reportPath, 'utf8');
    assert.match(report, /Logomarca/);
    assert.match(report, /bg, surface, text, accent/);
  } finally {
    tmp.cleanup();
  }
});

test('brand: registra multiplas fontes com peso e estilo', () => {
  const tmp = makeTmp();
  try {
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj);
    const kit = makeKit(tmp.dir);
    const res = absorbBrandKit(REPO_ROOT, proj, { fontsDir: kit.fonts });
    const css = readFileSync(res.overridesPath, 'utf8');
    assert.equal((css.match(/@font-face/g) || []).length, 3);
    assert.match(css, /font-family: "BrandMontserrat".*font-weight: 700/);
    assert.match(css, /font-family: "BrandLora".*font-style: italic/);
    assert.match(css, /format\("woff2"\)/);
    assert.equal(res.fontDisplay, 'BrandMontserrat');
    assert.equal(res.fontBody, 'BrandLora');
    assert.match(css, /--lnv-font-body: "BrandLora"/);
  } finally {
    tmp.cleanup();
  }
});

test('brand: logo entra no hero-hook e cta-endcard em qualquer ordem', () => {
  const tmp = makeTmp();
  try {
    const kit = makeKit(tmp.dir);

    const before = join(tmp.dir, 'antes');
    initProject(REPO_ROOT, before);
    const hero = addTemplateToProject(REPO_ROOT, before, { templateId: 'hero-hook' });
    assert.ok(!readFileSync(join(before, hero.sceneFile), 'utf8').includes('lnv-brand-logo"'));
    const res = absorbBrandKit(REPO_ROOT, before, { logo: kit.logo });
    assert.deepEqual(res.logoAppliedTo, [hero.sceneFile]);
    assert.match(readFileSync(join(before, hero.sceneFile), 'utf8'), /<img id="scene1-logo" class="lnv-brand-logo" src="assets\/brand\/brand-logo.png"/);

    const after = join(tmp.dir, 'depois');
    initProject(REPO_ROOT, after);
    absorbBrandKit(REPO_ROOT, after, { logo: kit.logo });
    const cta = addTemplateToProject(REPO_ROOT, after, { templateId: 'cta-endcard' });
    assert.match(readFileSync(join(after, cta.sceneFile), 'utf8'), /id="scene1-logo"/);
    const kpi = addTemplateToProject(REPO_ROOT, after, { templateId: 'kpi-metrics' });
    assert.ok(!readFileSync(join(after, kpi.sceneFile), 'utf8').includes('lnv-brand-logo"'));
  } finally {
    tmp.cleanup();
  }
});

test('brand: rejeita cores com injecao de CSS', () => {
  assert.equal(validateColor('#E0602E'), '#E0602E');
  assert.equal(validateColor('rgb(10, 20, 30)'), 'rgb(10, 20, 30)');
  assert.throws(() => validateColor('red; } body { display:none'), /invalido/);
  assert.throws(() => validateColor('url(javascript:x)'), /invalido/);
});

test('fontes: interpreta nomes de arquivo', () => {
  assert.equal(parseFontFile('Inter-SemiBold.woff2').weight, 600);
  assert.equal(parseFontFile('Inter-ExtraBold.ttf').weight, 800);
  assert.equal(parseFontFile('Inter-Black.otf').weight, 900);
  assert.equal(parseFontFile('Inter-Light.ttf').weight, 300);
  assert.equal(parseFontFile('Inter.ttf').weight, 400);
  assert.equal(buildFontFaces([]).display, null);
});

test('perfis de marca: salvar, listar, reaplicar e sobrescrever com --force', () => {
  const tmp = makeTmp();
  const prevHome = process.env.LUMINEV_HOME;
  process.env.LUMINEV_HOME = join(tmp.dir, 'home');
  try {
    const kit = makeKit(tmp.dir);
    const saved = saveBrandProfile('Agência Livre', { logo: kit.logo, fontsDir: kit.fonts, primary: '#E0602E', theme: 'warm-signature' });
    assert.equal(saved.slug, 'agencia-livre');
    assert.throws(() => saveBrandProfile('Agência Livre', {}), /--force/);

    const listed = listBrandProfiles();
    assert.equal(listed.profiles.length, 1);
    assert.equal(listed.profiles[0].hasLogo, true);

    const loaded = loadBrandProfile('agencia-livre');
    assert.ok(existsSync(loaded.logoPath));

    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj, { theme: 'obsidian-liquid' });
    const res = absorbBrandKit(REPO_ROOT, proj, { profile: 'agencia-livre', accent: '#112233' });
    assert.equal(res.profile, 'agencia-livre');
    assert.equal(res.themeBase, 'warm-signature');
    assert.equal(res.absorbed.colors.primary, '#E0602E');
    assert.equal(res.absorbed.colors.accent, '#112233');
    assert.ok(res.absorbed.logo);
    assert.equal(res.absorbed.fonts.length, 3);

    const proj2 = join(tmp.dir, 'p2');
    initProject(REPO_ROOT, proj2);
    const res2 = absorbBrandKit(REPO_ROOT, proj2, { primary: '#000000', saveProfile: 'Outra Marca' });
    assert.equal(res2.savedProfile, 'outra-marca');
    assert.equal(loadBrandProfile('outra-marca').colors.primary, '#000000');

    assert.throws(() => loadBrandProfile('inexistente'), /nao encontrado/);
  } finally {
    if (prevHome === undefined) delete process.env.LUMINEV_HOME;
    else process.env.LUMINEV_HOME = prevHome;
    tmp.cleanup();
  }
});

test('brand: troca theme.css e meta.json quando perfil usa outro tema', () => {
  const tmp = makeTmp();
  const prevHome = process.env.LUMINEV_HOME;
  process.env.LUMINEV_HOME = join(tmp.dir, 'home');
  try {
    saveBrandProfile('Editorial', { theme: 'swiss-editorial', primary: '#C4502F' });
    const proj = join(tmp.dir, 'p');
    initProject(REPO_ROOT, proj, { theme: 'obsidian-liquid' });
    const res = absorbBrandKit(REPO_ROOT, proj, { profile: 'editorial' });
    assert.equal(res.themeBase, 'swiss-editorial');
    assert.equal(res.themeCssUpdated, true);
    const meta = JSON.parse(readFileSync(join(proj, 'meta.json'), 'utf8'));
    assert.equal(meta.theme, 'swiss-editorial');
    const css = readFileSync(join(proj, 'assets', 'theme.css'), 'utf8');
    const expectedCss = readFileSync(join(REPO_ROOT, 'templates', 'themes', 'swiss-editorial.css'), 'utf8');
    assert.equal(css, expectedCss);
  } finally {
    if (prevHome === undefined) delete process.env.LUMINEV_HOME;
    else process.env.LUMINEV_HOME = prevHome;
    tmp.cleanup();
  }
});

test('suggest-theme: normaliza acentos e respeita palavras completas', () => {
  assert.equal(suggestTheme(REPO_ROOT, 'vídeo sobre educação infantil').suggested.id, 'swiss-editorial');
  assert.equal(suggestTheme(REPO_ROOT, 'anúncio de promoção para ecommerce').suggested.id, 'daylight-action');
  assert.equal(suggestTheme(REPO_ROOT, 'relatório financeiro corporativo').suggested.id, 'clean-corporate');
});
