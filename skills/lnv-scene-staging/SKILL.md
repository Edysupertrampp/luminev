---
name: lnv-scene-staging
description: Dirige enquadramento, planos de profundidade (fundo, palco, primeiro plano), oclusao e zona segura antes de animar.
---

# lnv-scene-staging

**Quando acionar:** Cenas ricas com multiplas camadas, cards sobrepostos ou video + motion.

**Entradas e travas:** Sequencia de cenas.

## Procedimento
1. Defina `z-index` explicito para fundo, objeto principal, texto e overlay.
2. Garanta contraste e respiro visual (evitar poluicao acima de 60% da area).

**Adaptacao por perfil de modelo:** A: direcao de planos. B: usa camadas padrao dos templates.

**Entregavel e validacao:** Hierarquia espacial definida por cena.
