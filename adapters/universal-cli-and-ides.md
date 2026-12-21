# Integracao Universal para CLIs e IDEs

O Lumina Neveu gera e sincroniza automaticamente os arquivos de instrucao para os principais ambientes de desenvolvimento com IA:

| Ambiente | Arquivo lido automaticamente | Como vincular |
| :--- | :--- | :--- |
| **Antigravity** | `SKILL.md` + `AGENTS.md` | `node bin/luminev.mjs link-agent --global-dir <pasta-de-skills>` |
| **Codex / OpenCode / DeepSeek Harness** | `AGENTS.md` + `.agents/skills/luminev/SKILL.md` | Abrir pasta ou rodar `link-agent --target <projeto>` |
| **Gemini CLI** | `GEMINI.md` + `.agents/skills/` | Gerado automaticamente via `link-agent` |
| **Cursor / Windsurf / Cline / Roo** | `.cursorrules` / `.windsurfrules` / `.clinerules` / `.roorules` | Gerado automaticamente via `link-agent` |
| **GitHub Copilot / Aider / Amazon Q** | `.github/copilot-instructions.md` / `CONVENTIONS.md` / `.amazonq/rules/` | Gerado automaticamente via `link-agent` |
