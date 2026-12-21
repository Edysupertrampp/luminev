---
name: lnv-format-vertical
description: Deriva variante `9:16` (`1080x1920`) sem tocar no original, invertendo fluxos horizontais para verticais.
---

# lnv-format-vertical

**Quando acionar:** Adaptar video `16:9` ou `4:5` para Reels, Shorts e TikTok.

**Entradas e travas:** Projeto existente.

## Procedimento
1. Rode `node bin/luminev.mjs derive <projeto> --ratio 9:16`.
2. Converta layouts lado-a-lado para empilhados e reduza espacamentos conforme `rules/multi-format-axis.md`.
3. Valide com `hyperframes check --json` no arquivo derivado.

**Adaptacao por perfil de modelo:** A/B/C: base via CLI `derive`, ajuste fino de eixo pelo agente.

**Entregavel e validacao:** `index-9x16.html` pronto para render.
