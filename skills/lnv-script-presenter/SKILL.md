---
name: lnv-script-presenter
description: Estrutura videos guiados por roteiro falado alternando apresentador em tela cheia, tercos (`thirds`) e animacoes.
---

# lnv-script-presenter

**Quando acionar:** Usuario traz um `roteiro.md` e um video gravado (ou quer gravar por partes seguindo blocos).

**Entradas e travas:** Roteiro estruturado por blocos + video do apresentador.

## Procedimento
1. Mapeie cada bloco do roteiro para `camera` (tela cheia), `thirds-presenter` (2/3 motion + 1/3 video) ou `split-presenter` (9:16).
2. Sincronize os segmentos via `data-media-start` e `data-start`.
3. Valide transicoes e audio continuo.

**Adaptacao por perfil de modelo:** A/B: usa templates `thirds-presenter` e `split-presenter`.

**Entregavel e validacao:** Composicao hibrida apresentador + motion.
