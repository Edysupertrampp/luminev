---
name: lnv-chart
description: Transforma dados (CSV, JSON ou tabela) em graficos animados limpos recomendando o melhor formato visual.
---

# lnv-chart

**Quando acionar:** Video apresenta comparativos numericos, evolucao ou distribuicao.

**Entradas e travas:** Dados numericos reais (nunca inventados).

## Procedimento
1. Escolha barra, linha, donut ou funil conforme o dado.
2. Use `templates/motion/chart-stage.html` ou SVG animado via GSAP (`scaleY` / `strokeDashoffset`).
3. Exiba valores finais legiveis com fonte tabular (`font-variant-numeric: tabular-nums`).

**Adaptacao por perfil de modelo:** A: grafico customizado. B/C: `chart-stage.html` via `--vars`.

**Entregavel e validacao:** Grafico animado fiel aos dados.
