import { existsSync, mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { commandExists, getCandidateSkillsDirs } from './resolve-deps.mjs';

/**
 * Ambientes de IA suportados (neutros, sem acoplamento a fornecedor).
 */
export const AGENT_ENVIRONMENTS = [
  { id: 'agents-md', name: 'Universal AGENTS.md (Codex / OpenCode / CLI)', entryFile: 'AGENTS.md', skillsDir: '.agents/skills' },
  { id: 'antigravity', name: 'Antigravity', entryFile: 'AGENTS.md', skillsDir: '.agents/skills', globalEnvVar: 'HYPERFRAMES_SKILLS_DIR' },
  { id: 'gemini-cli', name: 'Gemini CLI', entryFile: 'GEMINI.md', skillsDir: '.agents/skills' },
  { id: 'deepseek-harness', name: 'DeepSeek Harness', entryFile: 'AGENTS.md', skillsDir: '.agents/skills' },
  { id: 'cursor', name: 'Cursor', entryFile: '.cursorrules', skillsDir: '.agents/skills' },
  { id: 'windsurf', name: 'Windsurf', entryFile: '.windsurfrules', skillsDir: '.agents/skills' },
  { id: 'cline', name: 'Cline', entryFile: '.clinerules', skillsDir: '.agents/skills' },
  { id: 'roo-code', name: 'Roo Code', entryFile: '.roorules', skillsDir: '.agents/skills' },
  { id: 'copilot', name: 'GitHub Copilot', entryFile: '.github/copilot-instructions.md', skillsDir: '.agents/skills' },
  { id: 'aider', name: 'Aider', entryFile: 'CONVENTIONS.md', skillsDir: '.agents/skills' },
  { id: 'kiro', name: 'Kiro', entryFile: null, skillsDir: '.kiro/skills' },
  { id: 'amazon-q', name: 'Amazon Q Developer', entryFile: '.amazonq/rules/luminev.md', skillsDir: '.agents/skills' },
  { id: 'qwen-agent', name: 'Qwen / OpenRouter / API', entryFile: 'prompts/SYSTEM_PROMPT_COMPACT.md', skillsDir: null },
  { id: 'local-llm', name: 'Ollama / LM Studio (Modelos Locais)', entryFile: 'prompts/SYSTEM_PROMPT_COMPACT.md', skillsDir: null }
];

export function detectEnvironments(projectRoot = process.cwd()) {
  const hasSkillsRoot = getCandidateSkillsDirs().length > 0;
  const checks = {
    'agents-md': (r) => existsSync(join(r, 'AGENTS.md')) || commandExists('codex') || commandExists('opencode'),
    'antigravity': (r) => existsSync(join(r, '.antigravity')) || commandExists('agy') || Boolean(process.env.ANTIGRAVITY_SKILLS_DIR) || Boolean(process.env.HYPERFRAMES_SKILLS_DIR) || hasSkillsRoot,
    'gemini-cli': (r) => existsSync(join(r, 'GEMINI.md')) || commandExists('gemini'),
    'deepseek-harness': (r) => existsSync(join(r, '.dsh')) || commandExists('deepseek') || commandExists('dsh'),
    'cursor': (r) => existsSync(join(r, '.cursor')) || existsSync(join(r, '.cursorrules')),
    'windsurf': (r) => existsSync(join(r, '.windsurf')) || existsSync(join(r, '.windsurfrules')),
    'cline': (r) => existsSync(join(r, '.clinerules')) || existsSync(join(r, '.cline')),
    'roo-code': (r) => existsSync(join(r, '.roorules')) || existsSync(join(r, '.roo')),
    'copilot': (r) => existsSync(join(r, '.github', 'copilot-instructions.md')),
    'aider': (r) => existsSync(join(r, '.aider.conf.yml')) || commandExists('aider'),
    'kiro': (r) => existsSync(join(r, '.kiro')) || commandExists('kiro'),
    'amazon-q': (r) => existsSync(join(r, '.amazonq')) || commandExists('q'),
    'qwen-agent': () => true,
    'local-llm': () => commandExists('ollama') || commandExists('lms')
  };

  return AGENT_ENVIRONMENTS.map((env) => ({
    ...env,
    detected: Boolean(checks[env.id]?.(projectRoot))
  }));
}

export function syncEnvironmentFiles(repoRoot, targetDir, options = {}) {
  const { globalSkillsDir = null, force = false, dryRun = false } = options;
  const written = [];
  const backups = [];
  const agentsSource = join(repoRoot, 'AGENTS.md');
  const skillSource = join(repoRoot, 'SKILL.md');
  const compactSource = join(repoRoot, 'prompts', 'SYSTEM_PROMPT_COMPACT.md');

  if (!existsSync(agentsSource) || !existsSync(skillSource)) {
    throw new Error('AGENTS.md ou SKILL.md nao encontrados na raiz do Lumina Neveu.');
  }

  const agentsContent = readFileSync(agentsSource, 'utf8');
  const skillContent = readFileSync(skillSource, 'utf8');
  const compactContent = existsSync(compactSource) ? readFileSync(compactSource, 'utf8') : agentsContent;

  const entryTargets = [
    'AGENTS.md',
    'GEMINI.md',
    '.cursorrules',
    '.windsurfrules',
    '.clinerules',
    '.roorules',
    'CONVENTIONS.md',
    '.github/copilot-instructions.md',
    '.amazonq/rules/luminev.md'
  ];

  const planned = [];
  if (targetDir !== repoRoot) {
    for (const rel of entryTargets) {
      planned.push({
        dest: join(targetDir, rel),
        content: rel.startsWith('.') ? compactContent : agentsContent
      });
    }
    planned.push({
      dest: join(targetDir, '.agents', 'skills', 'luminev', 'SKILL.md'),
      content: skillContent
    });
  }

  if (globalSkillsDir) {
    const adapted = skillContent.replaceAll(
      '{{LUMINEV_ROOT}}',
      repoRoot.replace(/\\/g, '/')
    );
    planned.push({
      dest: join(globalSkillsDir, 'luminev', 'SKILL.md'),
      content: adapted
    });
  }

  const existingConflicts = planned.filter((item) => existsSync(item.dest)).map((item) => item.dest);

  if (dryRun) {
    return {
      dryRun: true,
      written: [],
      backups: [],
      wouldWrite: planned.map((item) => item.dest),
      existingConflicts,
      wouldBackup: force ? existingConflicts.map((p) => `${p}.bak`) : []
    };
  }

  if (existingConflicts.length > 0 && !force) {
    const preview = existingConflicts.slice(0, 5).join(', ');
    const more = existingConflicts.length > 5 ? ` (+${existingConflicts.length - 5})` : '';
    throw new Error(
      `Arquivos de agente ja existem (${preview}${more}). Use --dry-run para visualizar ou --force para criar backup (.bak) e sobrescrever.`
    );
  }

  for (const item of planned) {
    mkdirSync(dirname(item.dest), { recursive: true });
    if (force && existsSync(item.dest)) {
      const bak = `${item.dest}.bak`;
      copyFileSync(item.dest, bak);
      backups.push(bak);
    }
    writeFileSync(item.dest, item.content, 'utf8');
    written.push(item.dest);
  }

  return { dryRun: false, written, backups };
}
