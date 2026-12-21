# Integracao via API, OpenRouter, Chat Web ou Modelos Locais (Ollama / LM Studio)

Quando o modelo nao le `AGENTS.md` ou `SKILL.md` do disco automaticamente:

1. **System Prompt:** passe o arquivo `prompts/SYSTEM_PROMPT_COMPACT.md` (~30 linhas) como instrucao de sistema.
2. **Entrada do usuario:** informe o objetivo, a proporcao (`9:16`, `4:5`, `16:9` ou `1:1`) e, se houver, a transcricao de `footage-analysis.json` ou o caminho do Brand Kit.
3. **Execucao deterministica local:**
   - Em modelos **Perfil C (locais 7B–14B)**, peca apenas o JSON de variaveis e aplique cada cena com:
     `node bin/luminev.mjs add-template <projeto> --template <id> --vars '<json>'`
   - Rode sempre `hyperframes check --json` e `hyperframes render` no terminal local.
