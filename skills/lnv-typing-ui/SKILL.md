---
name: lnv-typing-ui
description: Cena de prompt/comando digitado em terminal ou interface de chat ao vivo (ex: atendimento IA/WhatsApp).
---

# lnv-typing-ui

**Quando acionar:** Demonstracao de prompt, codigo, automacao ou conversa simulada.

**Entradas e travas:** Linhas de comando ou mensagens da thread.

## Procedimento
1. Use `templates/motion/terminal-typing.html` ou `templates/motion/chat-thread.html`.
2. Revele caracteres/baloes via progresso deterministico da timeline (nunca `setInterval`).
3. Garanta fonte mono legivel e alto contraste.

**Adaptacao por perfil de modelo:** A/B/C: preenchimento direto via `--vars` ou edicao do template.

**Entregavel e validacao:** Cena de terminal ou chat sincronizada.
