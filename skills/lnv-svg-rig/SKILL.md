---
name: lnv-svg-rig
description: Anima partes especificas de um SVG fornecido (desenho de contorno `stroke-dashoffset`, rotacao de engrenagens, fluxo em curva).
---

# lnv-svg-rig

**Quando acionar:** Usuario fornece um logotipo vetorial ou ilustracao SVG para ganhar vida.

**Entradas e travas:** Arquivo `.svg` em `assets/`.

## Procedimento
1. Separe grupos (`<g>`) ou paths por funcao mantendo `viewBox` intacto.
2. Defina `transformOrigin` correto e anime com GSAP pausado.
3. Remova fundos opacos indesejados quando necessario.

**Adaptacao por perfil de modelo:** A: rig multi-camada. B: animacao global + draw-stroke.

**Entregavel e validacao:** SVG animado em sub-composicao.
