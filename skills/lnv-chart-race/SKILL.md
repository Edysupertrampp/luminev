---
name: lnv-chart-race
description: Anima series temporais em formato de corrida de barras ou linhas progressivas ao longo da cena.
---

# lnv-chart-race

**Quando acionar:** Dados de ranking que mudam ao longo de meses/anos.

**Entradas e travas:** Dados temporais estruturados.

## Procedimento
1. Interpole posicoes e larguras deterministicamente em funcao do progresso `t` (`0 -> 1`) da timeline.
2. Destaque lideranca com cor de acento do tema.
3. Finalize pausado no ultimo periodo com margem de leitura.

**Adaptacao por perfil de modelo:** A: interpolacao customizada em timeline pausada. B: modo simplificado.

**Entregavel e validacao:** Corrida de grafico deterministica.
