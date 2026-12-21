---
name: lnv-cinematic-motion
description: Define temperamento de movimento, easings semanticos (ex: `power3.out`, `back.out`), camera virtual e ritmo de batidas.
---

# lnv-cinematic-motion

**Quando acionar:** Quando o video precisa de assinatura de movimento coerente do segundo 0 ao fim.

**Entradas e travas:** Tema selecionado + BPM da trilha (se houver).

## Procedimento
1. Aplique as curvas definidas no tema escolhido (`--lnv-ease-enter`, `--lnv-ease-exit`).
2. Alinhe acentos principais com `hyperframes beats` quando houver musica.

**Adaptacao por perfil de modelo:** A: score de motion detalhado. B: aplica variaveis de motion do tema.

**Entregavel e validacao:** Direcao de movimento uniforme.
