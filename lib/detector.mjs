import { existsSync, mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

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

function commandExists(cmd) {
  if (!/^[a-zA-Z0-9._-]+$/.test(cmd)) return false;
  try {
    const finder = process.platform === 'win32' ? 'where' : 'which';
    execFileSync(finder, [cmd], { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

export function detectEnvironments(projectRoot = process.cwd()) {
  const checks = {
    'agents-md': (r) => existsSync(join(r, 'AGENTS.md')) || commandExists('codex') || commandExists('opencode'),
    'antigravity': (r) => existsSync(join(r, '.antigravity')) || commandExists('agy') || existsSync('F:/Antigravity/skills'),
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
  const { globalSkillsDir = null } = options;
  const written = [];
  const agentsSource = join(repoRoot, 'AGENTS.md');
  const skillSource = join(repoRoot, 'SKILL.md');
  const compactSource = join(repoRoot, 'prompts', 'SYSTEM_PROMPT_COMPACT.md');

  if (!existsSync(agentsSource) || !existsSync(skillSource)) {
    throw new Error('AGENTS.md ou SKILL.md nao encontrados na raiz do Lumina Neveu.');
  }

  const agentsContent = readFileSync(agentsSource, 'utf8');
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

  if (targetDir !== repoRoot) {
    for (const rel of entryTargets) {
      const dest = join(targetDir, rel);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, rel.startsWith('.') ? compactContent : agentsContent, 'utf8');
      written.push(dest);
    }

    const localSkillDest = join(targetDir, '.agents', 'skills', 'luminev', 'SKILL.md');
    mkdirSync(dirname(localSkillDest), { recursive: true });
    copyFileSync(skillSource, localSkillDest);
    written.push(localSkillDest);
  }

  if (globalSkillsDir) {
    const destSkillDir = join(globalSkillsDir, 'luminev');
    mkdirSync(destSkillDir, { recursive: true });
    const adapted = readFileSync(skillSource, 'utf8').replaceAll(
      '{{LUMINEV_ROOT}}',
      repoRoot.replace(/\\/g, '/')
    );
    const globalSkillPath = join(destSkillDir, 'SKILL.md');
    writeFileSync(globalSkillPath, adapted, 'utf8');
    written.push(globalSkillPath);
  }

  return written;
}
