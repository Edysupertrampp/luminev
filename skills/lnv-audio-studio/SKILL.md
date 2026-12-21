---
name: lnv-audio-studio
description: Sintetiza voz (`edge-tts` / `Kokoro`), normaliza para `-16 LUFS`, alinha trilha com batidas e gera mixagem final.
---

# lnv-audio-studio

**Quando acionar:** Video precisa de locucao, trilha sonora ou efeitos sonoros sincronizados.

**Entradas e travas:** Roteiro falado, arquivo de trilha ou pistas em `assets/`.

## Procedimento
1. Gere locucao via `node bin/luminev.mjs voice <roteiro.txt> --out assets/audio/voz.mp3`.
2. Normalize e ajuste duracao das cenas para caber a fala com folga.
3. Declare `<audio id="...">` no `index.html` e cheque com `hyperframes audio` / `beats`.

**Adaptacao por perfil de modelo:** A/B/C: sintese e normalizacao 100% deterministicas via CLI + FFmpeg.

**Entregavel e validacao:** Faixas de audio normalizadas a `-16 LUFS` e sincronizadas.
