---
name: lnv-format-square
description: Deriva variante `1:1` (`1080x1080`) sem tocar no original, centralizando e reequilibrando o palco.
---

# lnv-format-square

**Quando acionar:** Adaptar video para feed quadrado.

**Entradas e travas:** Projeto existente.

## Procedimento
1. Rode `node bin/luminev.mjs derive <projeto> --ratio 1:1`.
2. Reajuste viewBoxes e limites de linha para o quadro `1080x1080`.
3. Valide contraste e margens seguras.

**Adaptacao por perfil de modelo:** A/B/C: base via CLI `derive`.

**Entregavel e validacao:** `index-1x1.html` pronto para render.
