---
name: lnv-story-film
description: Monta videos narrados continuos estilo historia ilustrada a partir de um roteiro em dados (`story.json`), com TTS e trilha.
---

# lnv-story-film

**Quando acionar:** Usuario quer transformar uma historia, fabula ou caso contado em filme animado continuo.

**Entradas e travas:** Texto da historia + tema + voz TTS.

## Procedimento
1. Estruture falas e cenas em dados simples (cenario, clima/paleta, atores abertos, acao, legenda).
2. Gere locucao por cena via `lnv-audio-studio` (`edge-tts` / `Kokoro`) e monte sub-composicoes encadeadas.
3. Renderize MP4 unico com ducking de musica.

**Adaptacao por perfil de modelo:** A/B: separacao limpa entre dados da historia e templates visuais.

**Entregavel e validacao:** Filme narrado completo em MP4.
