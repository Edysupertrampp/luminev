---
name: lnv-scale
description: Ajusta densidade e escala percebida (1 a 10) respeitando a regra diferente entre 16:9 e formatos verticais.
---

# lnv-scale

**Quando acionar:** Elementos parecem pequenos no celular ou apertados demais na composicao.

**Entradas e travas:** Nivel desejado (`1` a `10`, padrao `5`) e proporcao da cena.

## Procedimento
1. Em `16:9`: ajuste tamanho de fontes/elementos preservando espacamentos.
2. Em `9:16` e `4:5`: ao aumentar elementos, reduza proporcionalmente as distancias entre eles.
3. Confirme que nada invadiu margens `title-safe` (`80%`).

**Adaptacao por perfil de modelo:** A/B: ajusta tokens CSS locais da cena.

**Entregavel e validacao:** Hierarquia visual calibrada para o dispositivo alvo.
