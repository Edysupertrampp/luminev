---
name: lnv-image-prompt
description: Gera prompt JSON estruturado (`prompts/image-prompt-schema.json`) para criar imagens sob medida (Nano Banana, Flux, GPT Image).
---

# lnv-image-prompt

**Quando acionar:** Falta uma foto ou cena "depois" que precisa ser gerada por IA de imagem.

**Entradas e travas:** Objetivo visual, proporcao e paleta do tema/marca.

## Procedimento
1. Colete sujeito, cena, acao, camera, iluminacao e cores do tema.
2. Preencha JSON valido conforme `prompts/image-prompt-schema.json`.
3. Salve a imagem gerada em `assets/` e aplique via `lnv-image`.

**Adaptacao por perfil de modelo:** A/B/C: preenche schema JSON padrao.

**Entregavel e validacao:** Prompt JSON estruturado + ativo salvo em `assets/`.
