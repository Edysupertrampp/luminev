# Regras Multi-Formato e Inversao de Eixo

A composicao-mestre nunca e destruida ao gerar outra proporcao. Cada variante e gravada como arquivo derivado (ex.: `index-9x16.html`, `index-4x5.html`, `index-1x1.html`, `index-thirds.html`).

## Proporcoes Padrao
- `16:9` -> `1920 x 1080` (YouTube, desktop, apresentacoes em tela larga)
- `4:5` -> `1080 x 1350` (Feed Instagram / LinkedIn alta retencao)
- `9:16` -> `1080 x 1920` (Reels, TikTok, Shorts, Stories)
- `1:1` -> `1080 x 1080` (Feed quadrado classico)
- `thirds` -> mantem a proporcao base, reserva 1/3 da largura (direita por padrao, ou esquerda via `--side left`) livre para apresentador/overlay.

## Regra de Inversao Real de Eixo (Nao Apenas Zoom/Corte)
Ao converter horizontal (`16:9`) para vertical (`9:16` ou `4:5`):
1. Fluxos horizontais (`left -> right`) devem virar fluxos verticais (`top -> bottom`).
2. Comparacoes lado a lado (`2 colunas`) devem virar empilhadas (`2 linhas`).
3. Titulos principais encolhem automaticamente para caber em no maximo 2 linhas dentro da zona `title-safe` (`80%`).
4. **Regra de Escala Adaptativa (1 a 10):**
   - Em `16:9`, aumentar a escala de um elemento preserva os espacamentos externos.
   - Em `9:16` e `4:5`, aumentar a escala dos elementos **tambem reduz as distancias entre eles**, mantendo a composicao coesa sem buracos vazios.
