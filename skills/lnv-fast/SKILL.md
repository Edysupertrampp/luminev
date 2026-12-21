---
name: lnv-fast
description: Executa o workflow expresso de ponta a ponta sem pausas intermediarias, falhando se houver fonte ausente.
---

# lnv-fast

**Quando acionar:** Usuario pede resultado rapido, direto ao ponto, para peca curta (10s a 30s).

**Entradas e travas:** Tema, proporcao explicita e fonte/roteiro validado.

## Procedimento
1. Valide fontes com `check-sources` (falha imediata se arquivo nao existir).
2. Escolha tema + templates de `templates/motion/` ou `templates/overlays/`.
3. Gere voz se houver fala, rode `hyperframes check --json` e entregue preview/MP4.

**Adaptacao por perfil de modelo:** A/B/C: segue `workflows/expresso.md` com montagem deterministica.

**Entregavel e validacao:** Projeto validado (`0` erros) e MP4 renderizado.
