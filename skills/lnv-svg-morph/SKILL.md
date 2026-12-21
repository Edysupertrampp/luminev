---
name: lnv-svg-morph
description: Transforma uma forma SVG em outra sincronizada com a timeline da cena.
---

# lnv-svg-morph

**Quando acionar:** Transicao visual entre dois simbolos ou conceitos em vetor.

**Entradas e travas:** Dois ou mais `<path>` SVG normalizados.

## Procedimento
1. Normaliza `viewBox` e interpola `d` / pontos deterministicamente na timeline pausada.
2. Usa cor de acento da marca/tema e contraste validado.
3. Evita qualquer `repeat: -1`.

**Adaptacao por perfil de modelo:** A: morph multi-ponto. B: crossfade + scale sincronizado se paths forem complexos.

**Entregavel e validacao:** Morph vetorial fluido e deterministico.
