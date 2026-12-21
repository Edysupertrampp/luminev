#!/usr/bin/env node
import { readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

import { detectEnvironments, syncEnvironmentFiles } from '../lib/detector.mjs';
import { addMemoryNote, setMemoryState, listMemoryNotes } from '../lib/memory-engine.mjs';
import { loadThemesCatalog, suggestTheme, absorbBrandKit, saveBrandProfile, loadBrandProfile, listBrandProfiles } from '../lib/brand-engine.mjs';
import { analyzeFootage } from '../lib/video-analyzer.mjs';
import { synthesizeVoice } from '../lib/voice-engine.mjs';
import { loadTemplatesCatalog, checkSourcesList, initProject, addTemplateToProject, deriveRatio } from '../lib/template-engine.mjs';
import { resolveHyperFramesCli, resolveGlobalSkillsDir, findPythonCmd, resolveFfmpegBin, resolveFfprobeBin } from '../lib/resolve-deps.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..');

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq !== -1) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function printOut(data, asJson) {
  if (asJson) {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof data === 'string') {
    console.log(data);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}

function checkCmd(cmd, args = ['--version']) {
  try {
    const res = spawnSync(cmd, args, { encoding: 'utf8', stdio: 'pipe' });
    return { ok: res.status === 0, out: (res.stdout || res.stderr || '').trim().split('\n')[0] || '' };
  } catch {
    return { ok: false, out: '' };
  }
}

function runDoctor(asJson) {
  const nodeCheck = { name: 'Node.js', ok: Number(process.versions.node.split('.')[0]) >= 22, version: process.versions.node };
  const ffmpeg = checkCmd(resolveFfmpegBin(), ['-version']);
  const ffprobe = checkCmd(resolveFfprobeBin(), ['-version']);
  const hfCli = resolveHyperFramesCli({ allowNpx: true });
  let hf = { ok: false, out: hfCli.label };
  if (hfCli.mode !== 'none') {
    const res = spawnSync(hfCli.cmd, [...hfCli.baseArgs, '--version'], { encoding: 'utf8', stdio: 'pipe' });
    hf = {
      ok: res.status === 0,
      out: res.status === 0 ? `${(res.stdout || '').trim()} (${hfCli.label})` : `falha em ${hfCli.label}`
    };
  }

  const pyCmd = findPythonCmd();
  const edgeTts = pyCmd ? checkCmd(pyCmd, ['-m', 'edge_tts', '--version']) : { ok: false, out: 'Python ausente' };
  const fasterWhisper = pyCmd ? checkCmd(pyCmd, ['-c', 'import faster_whisper; print("ok")']) : { ok: false, out: 'Python ausente' };

  const report = {
    ok: nodeCheck.ok && ffmpeg.ok && ffprobe.ok && hf.ok,
    repoRoot: REPO_ROOT,
    checks: [
      { name: 'Node.js >= 22', ok: nodeCheck.ok, detail: nodeCheck.version },
      { name: 'FFmpeg', ok: ffmpeg.ok, detail: ffmpeg.out || 'ausente' },
      { name: 'FFprobe', ok: ffprobe.ok, detail: ffprobe.out || 'ausente' },
      { name: 'HyperFrames CLI', ok: hf.ok, detail: hf.out || 'ausente' },
      { name: 'edge-tts (Voz PT-BR)', ok: edgeTts.ok, optional: true, detail: edgeTts.ok ? 'instalado' : 'ausente (opcional)' },
      { name: 'faster-whisper (ASR)', ok: fasterWhisper.ok, optional: true, detail: fasterWhisper.ok ? 'instalado' : 'ausente (opcional)' }
    ],
    environmentsDetected: detectEnvironments(process.cwd()).filter((e) => e.detected).map((e) => e.id)
  };

  if (asJson) {
    printOut(report, true);
  } else {
    console.log(`\nLumina Neveu Doctor — status geral: ${report.ok ? 'OK' : 'PENDENTE'}`);
    for (const c of report.checks) {
      const icon = c.ok ? '[OK]' : (c.optional ? '[OPCIONAL]' : '[FALHA]');
      console.log(`  ${icon} ${c.name}: ${c.detail}`);
    }
    console.log(`  Ambientes detectados: ${report.environmentsDetected.join(', ') || 'nenhum'}`);
  }
  if (!report.ok) {
    process.exitCode = 1;
  }
}

function showHelp() {
  console.log(`
Lumina Neveu CLI (Universal Motion & Video Overlays)

Uso:
  node bin/luminev.mjs <comando> [opcoes]

Comandos:
  doctor                          Verifica Node, FFmpeg, HyperFrames, Voz e ASR
  list                            Lista os 6 temas, 20 templates e 53 skills
  suggest-theme "<texto>"         Sugere o melhor tema para o briefing
  init <dir>                      Cria projeto (--type motion|footage --ratio 9:16|4:5|16:9|1:1 --theme <id> --force --dry-run)
  brand <dir>                     Absorve Brand Kit (--logo --primary --bg --surface --text --accent --fonts-dir --theme --profile <nome> --save-profile <nome>)
  brand-profile <save|list|show>  Perfis de marca reutilizaveis (save <nome> --logo --primary ... | list | show <nome>)
  check-sources <p1> [p2...]      Valida existencia real de arquivos antes de produzir
  add-template <dir>              Injeta template (--template <id> --vars '<json>' --duration <s> --start <s>)
  analyze-video <mp4>             Analisa video pronto (--out <dir> --transcribe auto|faster-whisper|hyperframes|none --language pt --model small --scene-threshold 0.3)
  voice <texto-ou-arquivo>        Sintetiza voz normalizada a -16 LUFS (--out <mp3> --voice <nome>)
  derive <dir>                    Gera variante autocontida (--ratio 9:16|4:5|16:9|1:1|thirds --side right|left --force)
  link-agent                      Sincroniza AGENTS.md / SKILL.md / regras (--target <dir> --global-dir <dir> --force --dry-run)
  memory <add|list|state>         Gerencia memoria local de preferencias
`);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];
  const asJson = Boolean(flags.json);

  if (!cmd || flags.help || cmd === '--help' || cmd === '-h') {
    showHelp();
    return;
  }

  switch (cmd) {
    case 'doctor':
      runDoctor(asJson);
      break;

    case 'list': {
      const themes = loadThemesCatalog(REPO_ROOT).map((t) => ({ id: t.id, name: t.name }));
      const templates = loadTemplatesCatalog(REPO_ROOT);
      const skills = readdirSync(join(REPO_ROOT, 'skills')).filter((s) => s !== '_shared');
      const payload = {
        themesCount: themes.length,
        templatesCount: templates.motion.length + templates.overlays.length,
        skillsCount: skills.length,
        themes,
        motionTemplates: templates.motion.map((t) => t.id),
        overlayTemplates: templates.overlays.map((t) => t.id),
        skills
      };
      printOut(payload, asJson);
      break;
    }

    case 'suggest-theme':
      printOut(suggestTheme(REPO_ROOT, positional.slice(1).join(' ')), asJson);
      break;

    case 'init': {
      const target = positional[1];
      if (!target) throw new Error('Informe o diretorio do projeto: init <dir>');
      const res = initProject(REPO_ROOT, resolve(target), {
        type: flags.type || 'motion',
        ratio: flags.ratio || '9:16',
        theme: flags.theme || 'obsidian-liquid',
        mode: flags.mode || 'expresso',
        force: Boolean(flags.force),
        dryRun: Boolean(flags['dry-run'])
      });
      printOut(res, asJson);
      break;
    }

    case 'brand': {
      const target = positional[1];
      if (!target) throw new Error('Informe o diretorio do projeto: brand <dir>');
      const res = absorbBrandKit(REPO_ROOT, resolve(target), {
        themeId: flags.theme || null,
        logo: flags.logo ? resolve(flags.logo) : null,
        primary: flags.primary || null,
        bg: flags.bg || null,
        surface: flags.surface || null,
        text: flags.text || null,
        accent: flags.accent || null,
        fontsDir: flags['fonts-dir'] ? resolve(flags['fonts-dir']) : null,
        brandName: flags.name || null,
        profile: flags.profile || null,
        saveProfile: flags['save-profile'] || null
      });
      printOut(res, asJson);
      break;
    }

    case 'brand-profile': {
      const sub = positional[1];
      if (sub === 'save') {
        const name = positional[2];
        if (!name) throw new Error('Uso: brand-profile save <nome> [--logo --primary --bg --surface --text --accent --fonts-dir --theme --force]');
        printOut(saveBrandProfile(name, {
          logo: flags.logo ? resolve(flags.logo) : null,
          fontsDir: flags['fonts-dir'] ? resolve(flags['fonts-dir']) : null,
          theme: flags.theme || null,
          brandName: flags.name || name,
          primary: flags.primary || null,
          bg: flags.bg || null,
          surface: flags.surface || null,
          text: flags.text || null,
          accent: flags.accent || null,
          force: Boolean(flags.force)
        }), asJson);
      } else if (sub === 'show') {
        const name = positional[2];
        if (!name) throw new Error('Uso: brand-profile show <nome>');
        printOut(loadBrandProfile(name), asJson);
      } else {
        printOut(listBrandProfiles(), asJson);
      }
      break;
    }

    case 'check-sources': {
      const res = checkSourcesList(positional.slice(1));
      printOut(res, asJson);
      if (!res.ok) process.exitCode = 1;
      break;
    }

    case 'add-template': {
      const target = positional[1];
      if (!target || !flags.template) throw new Error('Uso: add-template <dir> --template <id> [--vars <json>]');
      const vars = flags.vars ? JSON.parse(flags.vars) : {};
      const res = addTemplateToProject(REPO_ROOT, resolve(target), {
        templateId: flags.template,
        vars,
        duration: flags.duration !== undefined ? Number(flags.duration) : null,
        start: flags.start !== undefined ? Number(flags.start) : null
      });
      printOut(res, asJson);
      break;
    }

    case 'analyze-video': {
      const video = positional[1];
      if (!video) throw new Error('Uso: analyze-video <video.mp4> --out <dir>');
      const outDir = resolve(flags.out || join(dirname(resolve(video)), 'analysis'));
      printOut(analyzeFootage(resolve(video), outDir, {
        transcribe: flags.transcribe || 'auto',
        language: flags.language || 'pt',
        model: flags.model || undefined,
        sceneThreshold: flags['scene-threshold'] !== undefined ? Number(flags['scene-threshold']) : 0.3
      }), asJson);
      break;
    }

    case 'voice': {
      const input = positional[1];
      if (!input || !flags.out) throw new Error('Uso: voice "<texto-ou-arquivo>" --out <saida.mp3>');
      printOut(synthesizeVoice(input, resolve(flags.out), {
        voice: flags.voice || 'pt-BR-AntonioNeural',
        engine: flags.engine || 'auto',
        normalize: flags['no-normalize'] ? false : true
      }), asJson);
      break;
    }

    case 'derive': {
      const target = positional[1];
      if (!target || !flags.ratio) throw new Error('Uso: derive <dir> --ratio 9:16|4:5|16:9|1:1|thirds');
      printOut(deriveRatio(resolve(target), flags.ratio, { side: flags.side || 'right', force: Boolean(flags.force) }), asJson);
      break;
    }

    case 'link-agent': {
      const target = resolve(flags.target || REPO_ROOT);
      const globalDir = resolveGlobalSkillsDir(flags['global-dir'] || null);
      const result = syncEnvironmentFiles(REPO_ROOT, target, {
        globalSkillsDir: globalDir,
        force: Boolean(flags.force),
        dryRun: Boolean(flags['dry-run'])
      });
      printOut({ ok: true, ...result }, asJson);
      break;
    }

    case 'memory': {
      const sub = positional[1];
      if (sub === 'add') {
        const text = positional.slice(2).join(' ');
        if (!text) throw new Error('Uso: memory add "<regra>" [--axis cor]');
        printOut(addMemoryNote(text, { axis: flags.axis || 'geral', state: flags.state || 'active' }), asJson);
      } else if (sub === 'state') {
        const file = positional[2];
        const st = positional[3];
        if (!file || !st) throw new Error('Uso: memory state <arquivo.md> <active|candidate|suspended|revoked>');
        printOut(setMemoryState(file, st), asJson);
      } else {
        printOut(listMemoryNotes(), asJson);
      }
      break;
    }

    default:
      throw new Error(`Comando desconhecido: ${cmd}`);
  }
}

main().catch((err) => {
  console.error(`Erro: ${err.message}`);
  process.exit(1);
});
