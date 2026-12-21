---
name: lnv-captions
description: Gera legendas dinamicas sincronizadas palavra-a-palavra estilizadas com as cores e fontes do tema.
---

# lnv-captions

**Quando acionar:** Video pronto ou narrado precisa de legendas de alta retencao.

**Entradas e travas:** Transcricao com timestamps de `analyze-video` ou `hyperframes transcribe`.

## Procedimento
1. Use `templates/overlays/synced-caption-bar.html` na trilha dedicada `data-track-kind="captions"`.
2. Mantenha dentro da zona `title-safe` (`80%`) e com contraste WCAG AA sobre qualquer fundo.
3. Evite cobrir rosto ou outros cards inferiores.

**Adaptacao por perfil de modelo:** A/B/C: preenchimento estruturado a partir dos timestamps.

**Entregavel e validacao:** Camada de legendas sincronizada e legivel.
