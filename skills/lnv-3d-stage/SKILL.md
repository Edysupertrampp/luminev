---
name: lnv-3d-stage
description: Adiciona profundidade 3D deterministica (CSS 3D `perspective` ou Canvas 2D matematico como Orbe 3D de particulas) controlada pela timeline.
---

# lnv-3d-stage

**Quando acionar:** Cena hero precisa de profundidade, cubo/card 3D ou globo de particulas.

**Entradas e travas:** Conceito 3D e duracao da cena.

## Procedimento
1. Prefira CSS 3D ou Canvas 2D matematico ligado a `tl.progress()` (100% deterministico, sem GPU pesada ou CORS).
2. Exponha rotacao e profundidade como funcao exata do tempo da timeline.
3. Garanta legibilidade do texto frontal.

**Adaptacao por perfil de modelo:** A: cena 3D customizada. B/C: instancia `orbital-hub` ou bloco Orbe 3D pronto.

**Entregavel e validacao:** Elemento 3D deterministico aprovado no `snapshot`.
