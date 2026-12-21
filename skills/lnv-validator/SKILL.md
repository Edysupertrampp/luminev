---
name: lnv-validator
description: Executa auditoria tecnica (`lint`, `check --json`, contraste WCAG AA, `snapshot`) e orienta revisao humana.
---

# lnv-validator

**Quando acionar:** Apos montar ou editar qualquer projeto antes de renderizar MP4 final.

**Entradas e travas:** Diretorio do projeto HyperFrames.

## Procedimento
1. Rode `npx hyperframes check --json` (ou `node "$HYPERFRAMES_SKILLS_DIR/hyperframes/scripts/plugin-cli.mjs" check --json` quando configurado).
2. Corrija 100% dos erros de lint, runtime, layout e contraste.
3. Capture `snapshot` das cenas/entradas e gere `REVIEW.md` seguindo `prompts/human-review-2min.md`.

**Adaptacao por perfil de modelo:** A/B/C: execucao deterministica via CLI.

**Entregavel e validacao:** Projeto aprovado com `0` erros e `REVIEW.md` preenchido.
