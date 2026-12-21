---
name: lnv-extract
description: Extrai fatos, estrutura e dados verificaveis de projetos, PDFs, textos ou sites vinculados.
---

# lnv-extract

**Quando acionar:** Usuario aponta um codigo, documento longo, artigo ou site para virar video.

**Entradas e travas:** Arquivo ou pasta validada em `references/`.

## Procedimento
1. Leia apenas os trechos necessarios do material de origem (sem modificar o original).
2. Extraia promessa central, provas, numeros reais, publico-alvo e objecoes em `references/briefing.md`.
3. Marque explicitamente qualquer dado ausente em vez de inventar numeros.

**Adaptacao por perfil de modelo:** A: sintese profunda. B: extracao por topicos. C: preenchimento de JSON de briefing.

**Entregavel e validacao:** `references/briefing.md` estruturado e fiel a fonte.
