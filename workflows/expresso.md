# Workflow Expresso (Direto ao MP4)

Use para videos curtos (10s–30s), pecas ageis de redes sociais ou diagnosticos rapidos sem pausas burocraticas.

## Passos
1. **Intake & Trava de Fontes:** rode `node bin/luminev.mjs init <dir> --mode expresso --ratio <ratio> --theme <tema>` (ou `check-sources` se houver arquivos citados). Se algum arquivo informado nao existir, pare e avise.
2. **Tema & Brand Kit:** sugira o tema adequado; se houver kit de marca, rode `brand` e exiba o `BRAND_REPORT.md` com eventual fallback.
3. **Montagem Rapida:** instancie os templates de `templates/motion/` (ou `templates/overlays/` se houver video pronto) com `add-template` preenchendo textos, cores e tempos.
4. **Voz Opcional:** se houver roteiro falado, gere naracao via `voice` (`edge-tts` ou `Kokoro`, normalizada a `-16 LUFS`).
5. **Validacao & Render:** execute `hyperframes check --json` (exigir `0` erros), inspecione `snapshot` e renderize com `hyperframes render --quality delivery -o <saida>.mp4`.
