---
name: lnv-scene-sequence
description: Converte a jornada em sequencia causal de cenas (cada cena herda e resolve a anterior sem cortes gratuitos).
---

# lnv-scene-sequence

**Quando acionar:** Estruturacao fina do `SPEC.md` antes de escrever os briefs.

**Entradas e travas:** Mapa de jornada + duracao alvo.

## Procedimento
1. Defina quadro inicial, acao central, micro-virada e gancho de saida para cada cena.
2. Verifique se a soma exata das duracoes bate com o `data-duration` raiz.

**Adaptacao por perfil de modelo:** A/B: tabela sequencial fechada.

**Entregavel e validacao:** Sequencia de cenas fechada em segundos.
