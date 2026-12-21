---
name: lnv-overlay-director
description: Planeja entradas de animacao sincronizadas aos segundos exatos da fala sem cobrir o rosto do apresentador.
---

# lnv-overlay-director

**Quando acionar:** Apos `lnv-footage-analyze`, para decidir quais overlays entram em cada trecho do video pronto.

**Entradas e travas:** `footage-analysis.json` + tema/marca do projeto.

## Procedimento
1. Planeje Hook (`0s–3s`), `lower-third-id` na apresentacao, `side-topic-cards` em enumeracoes e `stat-pop-callout` em numeros.
2. Posicione cards sempre na zona `face-safe` indicada pela analise.
3. Instancie templates de `templates/overlays/` na trilha `data-track-index="1"` sobre o `<video>` da trilha `0`.

**Adaptacao por perfil de modelo:** A: direcao completa + customizacoes. B/C: instanciacao direta dos 8 templates de overlay.

**Entregavel e validacao:** Timeline de overlays sincronizados com a fala.
