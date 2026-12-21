---
name: lnv-footage-analyze
description: Extrai metadados (`ffprobe`), detecta cortes e transcreve falas com timestamps palavra-a-palavra (Parakeet/Whisper).
---

# lnv-footage-analyze

**Quando acionar:** Usuario envia um video pronto para receber animacoes, legendas ou B-roll.

**Entradas e travas:** Caminho do video (`.mp4`, `.mov`, `.webm`).

## Procedimento
1. Rode `node bin/luminev.mjs analyze-video <video> --out <projeto>/references`.
2. Inspecione `footage-analysis.json` (duracao, resolucao, fps, segmentos de fala e zonas `face-safe`).
3. Rode `hyperframes measure face` / `cuts` quando precisar refinar posicionamento.

**Adaptacao por perfil de modelo:** A/B/C: execucao 100% deterministica via CLI.

**Entregavel e validacao:** `footage-analysis.json` e `OVERLAY_PLAN.md`.
