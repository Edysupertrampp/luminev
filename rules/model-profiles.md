# Perfis por Capacidade de Modelo (Agnostico de Fornecedor)

O Lumina Neveu foi desenhado para operar em **qualquer modelo de IA** sem depender de recursos proprietarios de um unico fabricante. Para manter qualidade consistente mesmo quando o usuario alterna entre provedores ou modelos locais, a execucao se adapta em **3 perfis tecnicos**:

---

## Perfil A — Modelos Frontier (Full-Custom & Direcao Completa)
- **Capacidade:** raciocinio complexo multi-etapa, dominio de CSS/SVG/Canvas 2D/GSAP, grande janela de contexto e inspecao visual de imagens (`snapshot`).
- **Exemplos atuais:** modelos topo de linha da Anthropic (Sonnet/Opus), OpenAI (GPT-5 / o-series / Codex), Google (Gemini Pro / Carbon / Helium), DeepSeek (R1 / V3 topo), Alibaba (Qwen3 Max / Coder topo), Muse e equivalentes.
- **Como opera no Lumina Neveu:**
  - Executa `workflows/cinema.md` e `workflows/footage-overlays.md` completos.
  - Combina templates de `templates/` com cenas autorais (Canvas 2D matematico, SVGs animados, particulas, continuidade `lnv-sequence`).
  - Realiza auto-auditoria visual abrindo os PNGs de `hyperframes snapshot`.

## Perfil B — Modelos Intermediarios / Rapidos (Block-Assembly via `scene-brief`)
- **Capacidade:** excelente velocidade e custo-beneficio, boa execucao de comandos, menor margem para matematica Canvas 2D complexa sem guia.
- **Exemplos atuais:** modelos rapidos/economicos (Flash, Mini, Haiku, DeepSeek Chat, Qwen Coder 32B, roteadores via OpenRouter).
- **Como opera no Lumina Neveu:**
  - Trabalha com **1 `scene-brief.md` curto por cena** (contexto comprimido) em vez de carregar todo o repositorio.
  - Monta o projeto instanciando os **20 templates validados** via `node bin/luminev.mjs add-template ...`.
  - Deixa calculo de voz (`-16 LUFS`), brand overrides e derivacao de formatos para a CLI deterministica.

## Perfil C — Modelos Compactos / Locais 7B–14B (Template-Vars JSON)
- **Capacidade:** execucao local privada (Ollama, LM Studio) ou janelas curtas via chat web sem acesso direto ao disco.
- **Exemplos atuais:** Qwen 7B/14B, Llama 8B, Mistral, Gemma, DeepSeek destilados.
- **Como opera no Lumina Neveu:**
  - Carrega apenas `prompts/SYSTEM_PROMPT_COMPACT.md`.
  - Produz **somente um JSON de plano e variaveis** (tema escolhido, lista de templates, textos curtos de cada cena e timestamps de entrada).
  - A CLI deterministica (`init`, `brand`, `add-template`, `voice`, `derive`) materializa 100% do HTML/GSAP sem risco de erro de sintaxe.
