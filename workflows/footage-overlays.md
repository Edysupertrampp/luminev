# Workflow de Videos Prontos & Overlays Sincronizados

Use quando o usuario ja possui um video gravado (`.mp4`, `.mov`, etc.) e deseja adicionar entradas de animacao sincronizadas a fala, sem cobrir quem apresenta.

## Passos
1. **Analise Deterministica (`analyze-video`):**
   - Rode `node bin/luminev.mjs analyze-video <video.mp4> --out <projeto>/references`.
   - O sistema extrai resolucao, fps e duracao (`ffprobe`), detecta cortes, transcreve com timestamps por palavra (Parakeet / Whisper) e sugere zonas seguras (`face-safe`).
2. **Direcao de Entradas (`OVERLAY_PLAN.md`):**
   - Mapeie cada trecho da transcricao para entradas precisas:
     - `0.0s–3.0s`: Hook visual (`lower-third-id` ou titulo superior).
     - Citacoes de topicos/passos: `side-topic-cards` na margem oposta ao rosto.
     - Numeros, precos ou percentuais: `stat-pop-callout`.
     - Explicacoes conceituais de 3–5s: `broll-cutaway` em tela cheia mantendo o audio original continuo por baixo.
     - Provas/prints: `floating-proof-frame`.
     - Legendas sincronizadas: `synced-caption-bar`.
3. **Montagem no HyperFrames:**
   - Monte o `<video>` original na trilha `data-track-index="0"` com `data-has-audio="true"` (nunca controle `play()`/`pause()` por script).
   - Monte os overlays em `data-track-index="1"` (`data-track-kind="graphics"`) com fundo transparente e `z-index` superior.
   - Monte legendas em `data-track-index="2"` (`data-track-kind="captions"`).
4. **Validacao:** verifique `snapshot` exatamente nos timestamps de entrada para garantir que nenhum card cobre o rosto, rode `hyperframes check --json` e renderize o MP4 final.
