# Protocolo de Marca & Fallback Transparente

Este protocolo rege toda criacao visual no Lumina Neveu (Frente A Motion e Frente B Overlays em Video Pronto).

## 1. Sugestao Padrao Obrigatoria
Antes de gerar cenas, o agente **sempre sugere** o **Tema** (entre os 6 temas nativos) e os **Templates** mais adequados ao nicho, tom e objetivo do video.

## 2. Absorcao de Brand Kit do Usuario
Se o usuario enviar um Brand Kit (completo ou parcial) — pasta de ativos, logo (`.svg`/`.png`), paleta hexadecimal, arquivos de fonte (`.woff2`/`.ttf`/`.otf`), manual em PDF, print de tela ou URL de site:
1. Executar `node bin/luminev.mjs brand ...` (ou o agente `lnv-brand`).
2. Copiar arquivos reais recebidos para `assets/brand/` e `assets/fonts/` no projeto.
3. Gerar `assets/brand/brand-overrides.css` sobrescrevendo os tokens `--lnv-*` correspondentes.

## 3. Regra de Sinalizacao Explicita de Fallback (Inviolavel)
Quando o Brand Kit do usuario estiver **incompleto**, o agente **NUNCA** deve inventar elementos silenciosamente nem deixar o usuario em duvida. Deve:
1. Gerar `BRAND_REPORT.md` na raiz do projeto.
2. Exibir no chat a tabela comparativa **Recebido da Marca vs. Fallback do Modelo Sugerido**:
   - **Logo:** Aplicada da marca OU *Ausente -> fallback: selo tipografico do tema `<tema>`*.
   - **Cores (Primaria / Fundo / Superficie / Texto / Acento):** Aplicadas da marca OU *Ausentes -> fallback: paleta do tema `<tema>` (com ajuste WCAG AA)*.
   - **Tipografia (Display / Corpo / Mono):** Fontes da marca registradas via `@font-face` OU *Ausentes -> fallback: fontes locais do tema `<tema>`*.
   - **Geometria & Ritmo de Motion:** Extraidos de referencia/manual OU *Ausentes -> fallback: bordas, sombras e curvas do tema `<tema>`*.
