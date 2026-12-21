---
name: lnv-sequence
description: Cria a cena N+1 partindo exatamente da pose final em que a cena N terminou (corte seco continuo).
---

# lnv-sequence

**Quando acionar:** Duas cenas seguidas devem parecer um unico plano continuo sem piscar.

**Entradas e travas:** Codigo da cena N + objetivo da cena N+1.

## Procedimento
1. Leia coordenadas finais (`x`, `y`, `scale`, `opacity`, cores) dos atores que cruzam o corte na cena N.
2. Inicie a cena N+1 em `t = 0` com exatamente essas coordenadas (zero fade-in nesses atores).
3. Mantenha estado de fallback valido caso a cena seja inspecionada isoladamente.

**Adaptacao por perfil de modelo:** A/B: execucao estritamente serial (N+1 apos ler N).

**Entregavel e validacao:** Par de cenas com continuidade invisivel.
