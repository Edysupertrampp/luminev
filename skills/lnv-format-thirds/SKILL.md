---
name: lnv-format-thirds
description: Deriva variante na regra dos tercos deixando 1/3 da tela livre para apresentador ou overlay externo.
---

# lnv-format-thirds

**Quando acionar:** Video precisa reservar coluna esquerda ou direita limpa para camera ou textos extras.

**Entradas e travas:** Projeto existente + lado livre (`right` ou `left`).

## Procedimento
1. Rode `node bin/luminev.mjs derive <projeto> --ratio thirds --side right`.
2. Empurre animacoes para os 2/3 ativos sem achatar proporcoes.
3. Valide zona livre com `snapshot`.

**Adaptacao por perfil de modelo:** A/B/C: base via CLI `derive`.

**Entregavel e validacao:** `index-thirds.html` validado.
