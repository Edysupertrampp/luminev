# Contrato Deterministico de Render (HyperFrames)

Toda composicao criada pelo Lumina Neveu deve obedecer integralmente ao contrato deterministico de renderizacao quadro a quadro:

1. **Estrutura de Raiz e Sub-Composicoes**
   - `index.html` declara `#root` com `data-composition-id="main"`, `data-start="0"`, `data-duration`, `data-width`, `data-height` e `data-fps="30"`.
   - Cada cena ou camada de overlay e uma sub-composicao montada com `.clip`, `data-composition-id`, `data-composition-src`, `data-start`, `data-duration`, `data-track-index` e `data-track-kind="graphics"` (ou `"captions"`).
   - Cada arquivo de sub-composicao envolve `<style>`, `<div id="root" data-composition-id="..." data-width="..." data-height="...">` e `<script>` dentro de `<template>`.

2. **Timeline Pausada e Finita**
   - Toda cena registra `window.__timelines = window.__timelines || {}; window.__timelines["<id>"] = tl;` com `gsap.timeline({ paused: true })`.
   - **Proibido:** `repeat: -1`, `setInterval`, `setTimeout`, `requestAnimationFrame`, `Date.now()` ou `Math.random()` sem semente fixa.
   - **Movimento continuo finito:** para que elementos nunca parecam mortos durante uma cena de duracao `D`, use interpolacoes finitas de `[0, D]` ou `repeat: 1, yoyo: true` com duracao calculada dentro de `[0, D]`.

3. **CSS, Transforms e Midia**
   - Nunca animar `display`, `visibility` ou `autoAlpha` no elemento `.clip` pai; animar sempre nos filhos internos.
   - Animar via `transform` (`x`, `y`, `scale`, `rotation`) e `opacity`, evitando animar `left`/`top`/`width`/`height`.
   - Nunca chamar `.play()`, `.pause()` ou alterar `currentTime` de `<video>` ou `<audio>` via JS.
   - Fotos reais (imoveis, produtos, pessoas) devem usar `object-fit: contain` (ou `cover` apenas em fundo controlado com scrim) sem distorcao de aspecto.
   - Caminhos de midia sempre relativos: `assets/...` (sem `/` inicial).

4. **Zonas Seguras e Acessibilidade**
   - Conteudo principal dentro de **90% action-safe** e titulos/legendas dentro de **80% title-safe**.
   - Contraste minimo **WCAG AA** (`4.5:1` texto normal, `3:1` texto grande).
   - Validacao obrigatoria antes de finalizar: `hyperframes check --json` com `0` erros.
