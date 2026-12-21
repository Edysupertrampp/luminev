---
name: lnv-brand
description: Absorve Brand Kit completo ou parcial (logo, cores, fontes, prints) e gera BRAND_REPORT.md com aviso explicito de fallback.
---

# lnv-brand

**Quando acionar:** Usuario envia logo, paleta hexadecimal, arquivos de fonte, manual ou pede para aplicar a identidade da marca.

**Entradas e travas:** Caminho do projeto + qualquer combinacao de `--logo`, `--primary`, `--bg`, `--surface`, `--text`, `--accent`, `--fonts-dir`, `--theme`.

## Procedimento
1. Rode `node bin/luminev.mjs brand <projeto> ...` passando apenas os ativos realmente fornecidos.
2. Copie logos para `assets/brand/` e fontes para `assets/fonts/` gerando `@font-face` e `brand-overrides.css`.
3. Exiba obrigatoriamente ao usuario a tabela do `BRAND_REPORT.md` apontando o que foi absorvido e o que faltou (herdando do tema sugerido).

**Adaptacao por perfil de modelo:** A: ajusta harmonia e contraste WCAG AA. B/C: aciona CLI `brand` e replica o relatorio gerado.

**Entregavel e validacao:** `assets/brand/brand-overrides.css` + `BRAND_REPORT.md`.
