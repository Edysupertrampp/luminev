---
name: lnv-cine-animator
description: Executa cenas onde movimento de camera virtual, zoom dramatico e profundidade sao o protagonista da cena.
---

# lnv-cine-animator

**Quando acionar:** Cenas de impacto ou transicoes cinematicas em tela cheia.

**Entradas e travas:** `brief-scene-NN.md` + ativos aprovados.

## Procedimento
1. Anime container de camera (`scale`, `x`, `y`, `perspective`) de forma deterministica em GSAP.
2. Habilite `data-motion-blur="on"` no projeto quando apropriado.

**Adaptacao por perfil de modelo:** A: recomendado para cenas hero cinematicas.

**Entregavel e validacao:** Sub-composicao com camera virtual fluida.
