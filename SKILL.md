---
name: luminev
description: Kit universal multi-modelo para criacao de videos em motion graphics e entradas de animacoes sincronizadas em videos prontos sobre HyperFrames. Suporta sugestao de temas/templates, absorcao de Brand Kit com aviso de fallback, analise de video com transcricao, sintese de voz e derivacao multi-formato.
---

# Lumina Neveu — Roteador Mestre

Raiz do kit: `{{LUMINEV_ROOT}}` (quando executado no repositorio local, use o diretorio atual).

## Como Iniciar Qualquer Pedido de Video
1. **Identifique a Frente:**
   - **Motion do Zero:** escolha entre `workflows/expresso.md` (10–30s direto) ou `workflows/cinema.md` (campanha/storytelling com `STORYBOARD.md`, `SPEC.md` e `scene-brief`).
   - **Video Pronto + Overlays:** siga `workflows/footage-overlays.md` (`analyze-video` -> `OVERLAY_PLAN.md` -> overlays `face-safe` -> legendas -> MP4).
2. **Aplique o Protocolo de Tema & Marca (`rules/brand-fallback-protocol.md`):**
   - Sugira 1 dos 6 temas (`obsidian-liquid`, `swiss-editorial`, `warm-signature`, `daylight-action`, `clean-corporate`, `stage-pure`) e os templates indicados (`templates/motion/*` ou `templates/overlays/*`).
   - Se o usuario enviar logo, cores, fontes ou prints, execute `brand` (ou reaplique um perfil salvo com `--profile <nome>` / salve com `--save-profile <nome>` / `brand-profile save|list|show`) e entregue o `BRAND_REPORT.md` destacando exatamente o que veio da marca e o que usara fallback do tema sugerido.
   - Em `chart-stage`, passe sempre `BAR_1_LABEL`/`BAR_1_VALUE`, `BAR_2_LABEL`/`BAR_2_VALUE`, `BAR_3_LABEL`/`BAR_3_VALUE` (aceita formato brasileiro como `R$ 1.500,00`, `12,5%` e inteiros).
   - Em `init`, `derive` e `link-agent`, use `--dry-run` (quando disponivel) para previa segura e `--force` apenas quando autorizado (cria backups nao destrutivos `.bak`).
   - Em `analyze-video`, use `--transcribe auto|faster-whisper|hyperframes|none`, `--language pt`, `--model small` e `--scene-threshold 0.3` para gerar `transcript.json`, `captions.srt` e `OVERLAY_PLAN.md`.
3. **Adapte ao Modelo em Uso (`rules/model-profiles.md`):**
   - **Perfil A (Frontier):** pode escrever composicoes autorais + usar templates.
   - **Perfil B (Mid-Tier):** trabalhe sempre com `scene-brief` por cena + `add-template`.
   - **Perfil C (Local/Compacto):** produza apenas JSON de variaveis e deixe a CLI montar.
4. **Valide Sempre Antes de Entregar:**
   - `hyperframes check --json` deve retornar `ok: true` e `0` erros.
   - Inspecione `snapshot` nas entradas e transicoes e aplique `prompts/human-review-2min.md`.

## Familias de Skills (`skills/`)
1. **Intake, Marca & Velocidade (8):** `lnv-new`, `lnv-brand`, `lnv-theme-from-media`, `lnv-references`, `lnv-extract`, `lnv-fast`, `lnv-ultrafast`, `lnv-plugin-author`
2. **Linha Editorial & Montagem Core (6):** `lnv-planner`, `lnv-copywriter`, `lnv-builder`, `lnv-animator`, `lnv-scale`, `lnv-validator`
3. **Video Pronto & Overlays (6):** `lnv-footage-analyze`, `lnv-overlay-director`, `lnv-broll-inserter`, `lnv-captions`, `lnv-footage-grade`, `lnv-script-presenter`
4. **Visuais, Dados, 3D & Vetores (12):** `lnv-visuals`, `lnv-image`, `lnv-image-motion`, `lnv-image-prompt`, `lnv-chart`, `lnv-chart-race`, `lnv-svg-morph`, `lnv-icon-morph`, `lnv-svg-rig`, `lnv-3d-stage`, `lnv-typing-ui`, `lnv-qrcode`
5. **Narrativa & Cinema (14):** `lnv-brainstorm`, `lnv-concept-align`, `lnv-storyboard`, `lnv-premise`, `lnv-concept-contract`, `lnv-story-bible`, `lnv-audience-journey`, `lnv-scene-sequence`, `lnv-scene-staging`, `lnv-cinematic-motion`, `lnv-scene-brief`, `lnv-asset-scout`, `lnv-cine-animator`, `lnv-story-film`
6. **Continuidade, Formatos & Audio (7):** `lnv-sequence`, `lnv-sequence-director`, `lnv-transition`, `lnv-format-vertical`, `lnv-format-square`, `lnv-format-thirds`, `lnv-audio-studio`
