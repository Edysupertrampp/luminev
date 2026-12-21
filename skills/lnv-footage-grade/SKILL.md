---
name: lnv-footage-grade
description: Aplica tratamento visual, correcao de luz/cor ou recorte de fundo em videos e fotos reais.
---

# lnv-footage-grade

**Quando acionar:** Video gravado esta escuro, lavado, sem contraste ou precisa remover fundo.

**Entradas e travas:** Arquivo de video/imagem em `assets/`.

## Procedimento
1. Use `hyperframes media-treatment` para looks/grades persistentes (nunca simule grade com filtro CSS improvisado).
2. Para remover fundo de apresentador/produto, use `hyperframes remove-background`.
3. Valide contraste dos textos sobrepostos apos o tratamento.

**Adaptacao por perfil de modelo:** A/B: aciona comandos nativos do HyperFrames.

**Entregavel e validacao:** Midia tratada mantendo render deterministico.
