---
name: lnv-theme-from-media
description: Extrai tokens de tema (cores, tipografia, bordas e motion) a partir de prints, logotipo ou pagina web de referencia.
---

# lnv-theme-from-media

**Quando acionar:** Usuario envia print de tela, URL de site ou imagem de referencia pedindo um estilo visual proprio.

**Entradas e travas:** Imagem/print em `references/` ou URL capturada via `hyperframes capture <url>`.

## Procedimento
1. Analise superfices, contraste, raios de borda, familia tipografica e ritmo de entrada.
2. Gere um arquivo `<nome>.css` seguindo exatamente as variaveis `--lnv-*` de `templates/themes/base-tokens.css`.
3. Registre o novo tema e aplique via `lnv-brand` sinalizando o que precisou de fallback.

**Adaptacao por perfil de modelo:** A: extracao completa 4D. B: mapeia para tokens existentes e sobrescreve cores. C: seleciona o tema nativo mais proximo.

**Entregavel e validacao:** Arquivo CSS de tema em `assets/brand/` pronto para reutilizacao.
