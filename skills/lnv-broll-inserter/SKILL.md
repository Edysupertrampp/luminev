---
name: lnv-broll-inserter
description: Insere cortes de motion em tela cheia (`broll-cutaway`) durante a fala sem interromper o audio original.
---

# lnv-broll-inserter

**Quando acionar:** Trecho explicativo do video pronto ganha mais retencao se virar animacao visual por 3 a 5 segundos.

**Entradas e travas:** Timestamp inicial, duracao e conceito a ilustrar.

## Procedimento
1. Mantenha `<video data-has-audio="true">` continuo na trilha `0`.
2. Monte `templates/overlays/broll-cutaway.html` (ou cena motion opaca) na trilha `1` com `z-index` superior no intervalo `[t0, t0+dur]`.
3. Verifique corte de entrada e volta com `snapshot`.

**Adaptacao por perfil de modelo:** A/B: edicao exata em `index.html`.

**Entregavel e validacao:** B-roll integrado sem corte de audio.
