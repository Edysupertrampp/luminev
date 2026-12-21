---
name: lnv-plugin-author
description: Cria novas extensoes e blocos modulares proprios dentro de `templates/` ou `skills/` mantendo compatibilidade universal.
---

# lnv-plugin-author

**Quando acionar:** Usuario pede para empacotar um novo efeito, bloco ou fluxo recorrente no kit.

**Entradas e travas:** Nome do bloco/skill, proporcoes suportadas e parametros `--vars`.

## Procedimento
1. Crie sub-composicao deterministica (`<template>`, `#root`, `window.__timelines`, sem `repeat: -1`).
2. Teste com `hyperframes check --json` em 16:9 e 9:16.
3. Documente no catalogo sem dependencias externas obrigatorias.

**Adaptacao por perfil de modelo:** A: cria bloco novo completo. B: adapta bloco existente. C: nao recomendado.

**Entregavel e validacao:** Novo bloco ou skill validado no kit.
