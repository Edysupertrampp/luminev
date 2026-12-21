---
name: lnv-transition
description: Aplica transicoes suaves ou geometricas deterministicas (crossfade, wipe, zoom-through) entre cenas.
---

# lnv-transition

**Quando acionar:** Cenas independentes precisam de passagem polida em vez de corte seco.

**Entradas e travas:** Pontos de emenda entre cenas.

## Procedimento
1. Sobreponha `0.3s–0.5s` no timeline raiz ou anime mascara de saida/entrada dentro das sub-composicoes.
2. Verifique as emendas com `hyperframes snapshot --at ...`.

**Adaptacao por perfil de modelo:** A/B: transicoes limpas sem vazamento de frame.

**Entregavel e validacao:** Emendas verificadas visualmente.
