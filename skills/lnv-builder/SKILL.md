---
name: lnv-builder
description: Monta `index.html` raiz e sub-composicoes em `compositions/` obedecendo ao contrato do HyperFrames.
---

# lnv-builder

**Quando acionar:** Hora de materializar as cenas planejadas em codigo HTML/CSS/GSAP.

**Entradas e travas:** `SPEC.md`, tema/brand-overrides e templates ou `scene-brief`.

## Procedimento
1. Monte `index.html` com `#root`, tracks ordenados (`0` video/fundo, `1` graphics, `2` captions) e `<audio>` com `id`.
2. Monte cada cena em `compositions/sceneN.html` dentro de `<template>` com `window.__timelines`.
3. Garanta caminhos relativos `assets/...` e zero scripts de timer.

**Adaptacao por perfil de modelo:** A: composicao livre + templates. B/C: via `add-template` + ajustes finos.

**Entregavel e validacao:** `index.html` e `compositions/*.html` completos.
