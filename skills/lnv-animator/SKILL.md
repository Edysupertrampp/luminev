---
name: lnv-animator
description: Cria ou substitui a animacao de uma cena especifica mantendo texto, audio e demais cenas intactos.
---

# lnv-animator

**Quando acionar:** Usuario pede para melhorar o movimento de uma cena ou trocar a metafora visual.

**Entradas e travas:** Arquivo `compositions/sceneN.html` existente.

## Procedimento
1. Mantenha ids, copy e duracao da cena.
2. Substitua apenas a coreografia GSAP/Canvas garantindo entrada forte, movimento continuo finito em `[0, duration]` e saida limpa.
3. Revalide com `hyperframes check --json` e `snapshot`.

**Adaptacao por perfil de modelo:** A: coreografia customizada. B: troca por outro template via `add-template`.

**Entregavel e validacao:** Cena atualizada sem quebrar o restante do projeto.
