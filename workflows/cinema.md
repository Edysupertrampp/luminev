# Workflow Cinema (Producao Completa de Alta Retencao)

Use para campanhas, lancamentos, explainers densos (30s–90s+) e videos de venda que exigem direcao visual rigorosa.

## Passos
1. **Intake & Alinhamento:** crie o projeto com `--mode cinema`, valide fontes e absorva eventual Brand Kit (`BRAND_REPORT.md` obrigatorio).
2. **Storylines & Storyboard:** proponha 3 caminhos narrativos em `STORYLINES.md`; apos escolha, gere `STORYBOARD.md` e `boards/storyboard.html` (quadros P&B/simplificados) para aprovacao barata antes de animar.
3. **SPEC.md & Continuidade:** defina paletas, tipografia, duracao exata, lista de cenas e regras de continuidade (`pose final da cena N = pose inicial da cena N+1` nos elementos que cruzam o corte).
4. **Compressao de Contexto (`scene-brief.md`):** gere 1 brief curto e autossuficiente por cena (usando `prompts/scene-brief-template.md`) para que qualquer modelo execute cada cena com precisao maxima.
5. **Asset Scout & Construcao:** classifique atores (`DESENHAR` / `BUSCAR` + `CREDITS.md` / `SOLICITAR`), monte as sub-composicoes em `compositions/` e gere/ajuste imagens via `prompts/image-prompt-schema.json` quando necessario.
6. **Audio & Ritmo:** produza voz (`-16 LUFS`), selecione trilha e alinhe eventos sonoros (`beats` / `sfx`).
7. **Auditoria & Entrega:** rode `hyperframes check --json` (`0` erros, WCAG AA), capture `snapshot` dos momentos-chave e cortes, preencha `REVIEW.md` (seguindo `prompts/human-review-2min.md`) e renderize o MP4 final.
