---
name: lnv-new
description: Cria estrutura isolada do projeto de video (motion ou overlays em video pronto) com references/ e assets/.
---

# lnv-new

**Quando acionar:** Usuario pede um novo video, anuncio, reel ou edicao animada de video pronto.

**Entradas e travas:** Nome do projeto, frente (motion ou footage), proporcao explicita (16:9, 9:16, 4:5, 1:1) e tema sugerido.

## Procedimento
1. Rode `node bin/luminev.mjs init <projeto> --type <motion|footage> --ratio <ratio> --theme <tema>` (nunca infira proporcao silenciosamente se houver ambiguidade).
2. Crie `references/` imediatamente para que o usuario possa depositar PDFs, fotos, videos brutos ou prints.
3. Sugira o tema e templates mais adequados e pergunte se ha Brand Kit a absorver.

**Adaptacao por perfil de modelo:** A: personaliza metas e cenas. B: usa init padrao e aguarda brief. C: executa init com flags literais.

**Entregavel e validacao:** Pasta pronta com `index.html`, `compositions/`, `assets/`, `references/` e `hyperframes.json`.
