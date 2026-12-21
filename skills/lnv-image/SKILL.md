---
name: lnv-image
description: Posiciona fotos reais (imoveis, produtos, prints) sem distorcao, preservando aspecto e moldura animada.
---

# lnv-image

**Quando acionar:** Usuario envia fotos reais para compor o video.

**Entradas e travas:** Arquivos em `assets/photos/` (verificados via `check-sources`).

## Procedimento
1. Referencie via caminho relativo `assets/...`.
2. Use `object-fit: contain` (ou `cover` controlado apenas quando autorizado) dentro de moldura estilizada pelo tema.
3. Aplique leve movimento de enquadramento sem cortar elementos essenciais.

**Adaptacao por perfil de modelo:** A/B/C: garante integridade da foto real.

**Entregavel e validacao:** Imagem integrada ao tema sem cortes indevidos.
