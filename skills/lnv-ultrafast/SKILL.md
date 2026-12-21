---
name: lnv-ultrafast
description: Montagem instantanea em lote a partir de um JSON de variaveis sobre um template unico validado.
---

# lnv-ultrafast

**Quando acionar:** Usuario precisa gerar multiplas variacoes ou peca em segundos com estrutura fixa.

**Entradas e travas:** Template alvo + JSON de variaveis (`--vars`).

## Procedimento
1. Rode `init` + `add-template --vars` diretamente sem etapa narrativa longa.
2. Valide com `hyperframes check --json` e renderize.

**Adaptacao por perfil de modelo:** Ideal para Perfil C (modelos compactos/locais) e geracao em escala.

**Entregavel e validacao:** Composicao e MP4 prontos com minimo consumo de tokens.
