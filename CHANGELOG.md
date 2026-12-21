# Changelog

Todas as mudanças relevantes do **Lumina Neveu (`luminev`)** são registradas neste arquivo.

## [1.3.2] — 2026-12-21
### Adicionado
- **Licenciamento Source Available (Licença Dupla):** adicionados `LICENSE` (Lumina Neveu Community License — LNC 1.0, gratuita para uso pessoal, interno e produção/venda de vídeos finais), `LICENSE-COMMERCIAL.md` (LCL para comercialização de soluções integradas), `NOTICE`, `THIRD_PARTY_LICENSES.md`, `CONTRIBUTING.md` e `TRADEMARK.md`, além de `"license": "SEE LICENSE IN LICENSE"` no `package.json`.
- **Documentação atualizada:** `README.md`, `SKILL.md` e `.env.example` atualizados com `--dry-run`, `--force`, `brand-profile`, `--transcribe`, `--scene-threshold`, `BAR_*_LABEL`/`BAR_*_VALUE`, `npm test` e novas variáveis de ambiente.

### Corrigido
- `resolveFfmpegBin()` e `resolveFfprobeBin()` centralizados em `lib/resolve-deps.mjs` e usados em `bin/luminev.mjs` (`doctor`), `lib/voice-engine.mjs` e `lib/video-analyzer.mjs`.
- `doctor` agora define `process.exitCode = 1` quando `!report.ok`.
- Fallback `npx` em `lib/resolve-deps.mjs` passa a fixar versão configurável (`HYPERFRAMES_NPX_VERSION`, padrão `0.10.59`).

## [1.3.1] — 2026-12-21
### Corrigido
- `parseNumericValue()` (`lib/template-engine.mjs`) agora interpreta corretamente valores monetários brasileiros e americanos (`R$ 1.500,00`, `750,00`, `$1,500.25`, `1.200`, `12,5%`).
- `NUMERIC_PATTERN` (`lib/video-analyzer.mjs`) agora captura valores monetários completos (`R$ 1.500,00` em vez de `R$ 1`).
- `setMemoryState()` (`lib/memory-engine.mjs`) restringe `fileName` ao diretório `notes/`, bloqueando *path traversal*.
- `addTemplateToProject()` valida a existência de `<!-- LNV:SCENES -->` antes de gravar cena e `index.html`.
- `backupIfExists()` cria backups timestampados não destrutivos quando `.bak` já existe.
- `absorbBrandKit()` copia o novo `assets/theme.css` e atualiza `meta.json` quando o perfil usa tema diferente do projeto.
- `suggestTheme()` normaliza acentos e compara palavras completas (`educação` → `swiss-editorial`).
- `base-tokens.css` aplica `[data-layout-thirds="left|right"]` também em `.lnv-box`.

## [1.3.0] — 2026-12-21
### Adicionado
- **Variantes autocontidas no `derive`:** cada proporção (`16:9`, `9:16`, `4:5`, `1:1` e `thirds`) passa a copiar `assets/` e reescrever todas as sub-composições em `variants/<ratio>/compositions/` com `data-width`, `data-height` e `data-aspect` corretos, além de gerar `hyperframes.json` e `meta.json` próprios. Suporte a `--force` (criando backup `<variante>.bak`).
- **Perfis de marca reutilizáveis (`brand-profile`):** novos subcomandos `save`, `list` e `show`, além de `--profile <nome>` e `--save-profile <nome>` no comando `brand`. Armazenamento em `$LUMINEV_HOME/brands` (padrão `~/.luminev/brands`).
- **Logo automática em `hero-hook` e `cta-endcard`:** marcadores `<!-- LNV:LOGO -->...<!-- /LNV:LOGO -->` injetam e atualizam a logomarca em qualquer ordem (`brand` antes ou depois de `add-template`).

### Corrigido
- `brand-engine.mjs` agora lê o tema real de `meta.json` quando `--theme` não é informado.
- Registro dinâmico de múltiplas fontes `@font-face` (`.woff2`, `.woff`, `.ttf`, `.otf`) com detecção de peso, estilo e famílias distintas para títulos e corpo.
- Validação de cores contra injeção de CSS (`validateColor`).

## [1.2.0] — 2026-12-21
### Adicionado
- **Transcrição real no `analyze-video`:** integração com `faster-whisper` e fallback `hyperframes transcribe`, gerando `transcript.json` e legendas `captions.srt` (`--transcribe auto|faster-whisper|hyperframes|none`, `--language`, `--model`).
- **Detecção real de cortes e pausas via FFmpeg:** `detectSceneCuts()` (filtro `scene` com `--scene-threshold`) e `detectSilences()` (`silencedetect`).
- **Sugestões sincronizadas em `OVERLAY_PLAN.md`:** entradas baseadas na transcrição (números/dados, enumerações, provas visuais, trechos longos) ou nos cortes detectados, respeitando limites de cena e zonas *face-safe*.

## [1.1.0] — 2026-12-21
### Adicionado
- Suíte de testes automatizados com `node --test` (`test/*.test.mjs`, 22 testes cobrindo `init`, proteção `--force`, validação, escape HTML, `chart-stage`, `derive`, `brand-engine`, perfis de marca, `video-analyzer`, `memory-engine`, `resolve-deps`, portabilidade e CLI).
- Script `"test"` no `package.json` e workflow `.github/workflows/ci.yml` (Ubuntu, Windows e macOS em Node 22 e 24).
- Este `CHANGELOG.md`.

## [1.0.2] — 2026-12-21
### Adicionado
- `lib/resolve-deps.mjs` como resolvedor único e portátil (`LUMINEV_SKILLS_DIR` → `HYPERFRAMES_SKILLS_DIR` → `ANTIGRAVITY_SKILLS_DIR` → `CODEX_HOME/skills` → `~/.gemini/config/skills.json` → diretórios padrão → `PATH` → fallback `npx`).

### Alterado
- Removidas todas as referências fixas locais de `bin/luminev.mjs`, `lib/memory-engine.mjs`, `lib/voice-engine.mjs`, `lib/detector.mjs`, `installers/install.ps1` e `installers/install.sh`.
- Instaladores atualizados com detecção dinâmica de diretórios globais e suporte a `--force` / `-Force`.

## [1.0.1] — 2026-12-21
### Corrigido
- `init` e `link-agent` recusam sobrescrever arquivos existentes sem `--force`, criam backups `.bak` quando forçados e suportam `--dry-run`.
- `addTemplateToProject` valida `templateId`, `vars`, `duration > 0`, `start >= 0`, rejeita `NaN`, caminhos fora de `templates/`/`compositions/` e protocolo `javascript:` em `IMAGE_SRC`.
- Escape HTML seguro na substituição de variáveis `{{VAR}}` nos templates.
- `chart-stage.html` passa a calcular a largura das barras dinamicamente a partir dos valores numéricos (`BAR_*_LABEL` / `BAR_*_VALUE`, mantendo compatibilidade com formato legado `BAR_i`).
- `memory-engine.mjs` evita duplicatas em `preferences.json` via *upsert* de regras idênticas e sufixo hash em colisões de slug.

## [1.0.0] — 2026-12-21
### Adicionado
- Release inicial do **Lumina Neveu** (`luminev` / `lnv`): 53 skills `lnv-*`, 6 temas 4D, 20 templates (12 motion + 8 overlays), motor de marca com fallback transparente, analisador de vídeo, síntese de voz `-16 LUFS`, detector multi-ambiente e instaladores Windows/macOS/Linux.
