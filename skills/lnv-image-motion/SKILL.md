---
name: lnv-image-motion
description: Da movimento cinematografico a imagens estaticas (parallax em camadas, Ken Burns controlado, varredura de luz).
---

# lnv-image-motion

**Quando acionar:** Video baseado em fotos precisa de dinamismo fluido.

**Entradas e travas:** Foto real + duracao da cena.

## Procedimento
1. Anime `scale` e `x`/`y` suavemente dentro de `[0, duration]` sobre container com `overflow: hidden`.
2. Adicione highlight diagonal ou particulas sutis quando coerente com o tema.
3. Evite movimentos bruscos que causem trepidacao.

**Adaptacao por perfil de modelo:** A/B: timeline GSAP linear/suave deterministica.

**Entregavel e validacao:** Foto estatica transformada em plano cinematografico.
