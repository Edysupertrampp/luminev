---
name: lnv-scene-brief
description: Comprime tudo em 1 brief curto e autossuficiente por cena (`prompts/scene-brief-template.md`) para execucao precisa em qualquer modelo.
---

# lnv-scene-brief

**Quando acionar:** Antes de construir cada cena no modo cinema ou ao delegar para modelos Perfil B/C.

**Entradas e travas:** `SPEC.md` + `BRAND_REPORT.md`.

## Procedimento
1. Gere `references/brief-scene-NN.md` contendo apenas: duracao, proporcao, tema, ancoras de entrada/saida, atores e 3 tempos.
2. Garanta que o construtor da cena N nao precise ler o repositorio inteiro para acertar.

**Adaptacao por perfil de modelo:** Essencial para manter consistencia entre Frontier, Mid-Tier e Locais.

**Entregavel e validacao:** Briefs individuais curtos em `references/`.
