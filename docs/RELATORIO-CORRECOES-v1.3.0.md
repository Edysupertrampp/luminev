# Relatório de Correções & Evolução — Lumina Neveu (`luminev`)

- **Data:** 2026-12-21
- **Repositório:** https://github.com/Edysupertrampp/luminev (`origin/main`, público)
- **Faixa de commits das correções:** `6782e3c` → `e6d4b96` (`22` arquivos alterados, `+2078 / -253`)
- **Versão atual:** `1.3.0` (`package.json`)
- **Checklist de hardening:** `18/18` itens concluídos

---

## 1. Resumo Executivo

Todas as correções críticas e evoluções planejadas após a auditoria técnica do commit `6782e3c` foram implementadas, testadas automaticamente, validadas com renderização real de MP4 e enviadas para o GitHub.

| Fase | Foco | Itens | Status |
| :--- | :--- | :--- | :--- |
| **v1.0.1** | Segurança operacional, validação, gráficos e memória | `1.1` – `1.6` | Concluída e enviada |
| **v1.0.2** | Portabilidade real & resolução única de dependências | `2.1` – `2.3` | Concluída e enviada |
| **v1.1** | Testes automatizados (`node --test`), CI, MP4 real e `CHANGELOG.md` | `3.1` – `3.4` | Concluída e enviada |
| **v1.2** | Transcrição real (`faster-whisper` / HyperFrames) e cortes via FFmpeg | `4.1` – `4.2` | Concluída e enviada |
| **v1.3** | `derive` autocontido, `brand-engine` completo e perfis reutilizáveis | `5.1` – `5.3` | Concluída e enviada |

---

## 2. Detalhamento por Fase

### v1.0.1 — Segurança, Validação, Gráficos e Memória
| Item | Problema anterior | Correção aplicada | Arquivos |
| :--- | :--- | :--- | :--- |
| `1.1` | `init` e `link-agent` sobrescreviam arquivos sem aviso | Recusam sobrescrita sem `--force`; com `--force`, criam backup `<arquivo>.bak` antes de gravar | [`lib/template-engine.mjs`](../lib/template-engine.mjs), [`lib/detector.mjs`](../lib/detector.mjs), [`bin/luminev.mjs`](../bin/luminev.mjs) |
| `1.2` | Sem prévia antes de gravar arquivos | Flag `--dry-run` adicionada ao `init` e ao `link-agent`, listando arquivos e backups previstos sem tocar no disco | [`lib/template-engine.mjs`](../lib/template-engine.mjs), [`lib/detector.mjs`](../lib/detector.mjs), [`bin/luminev.mjs`](../bin/luminev.mjs) |
| `1.3` | `add-template` aceitava `duration <= 0`, `start < 0`, `NaN` e caminhos inseguros | Validação estrita de `templateId`, `vars`, `duration > 0`, `start >= 0`, `NaN`, paths dentro de `templates/` e `compositions/` e bloqueio de `javascript:` em `IMAGE_SRC` | [`lib/template-engine.mjs`](../lib/template-engine.mjs), [`bin/luminev.mjs`](../bin/luminev.mjs) |
| `1.4` | Variáveis `{{VAR}}` inseridas sem escape HTML | `escapeHtml()` aplicado às variáveis de usuário (chaves internas tipadas como `COMP_ID`, `WIDTH`, `HEIGHT`, `ASPECT`, `DURATION`, `BAR_*_PCT` e `LOGO_BLOCK` permanecem seguras) | [`lib/template-engine.mjs`](../lib/template-engine.mjs) |
| `1.5` | `chart-stage.html` tinha larguras fixas (`35%`, `62%`, `94%`) | Separado em `BAR_*_LABEL` / `BAR_*_VALUE` com cálculo dinâmico de `BAR_*_PCT` (direto `0–100`; proporcional ao máximo quando `> 100`), mantendo compatibilidade com formato legado `BAR_i` | [`templates/motion/chart-stage.html`](../templates/motion/chart-stage.html), [`templates/templates-catalog.json`](../templates/templates-catalog.json), [`lib/template-engine.mjs`](../lib/template-engine.mjs) |
| `1.6` | `memory-engine.mjs` criava entradas duplicadas em `preferences.json` | *Upsert* para regras idênticas (mesmo `id` e mesmo `.md`) e sufixo hash `sha1` para colisões de slug | [`lib/memory-engine.mjs`](../lib/memory-engine.mjs) |

### v1.0.2 — Portabilidade Real & Resolução Única
| Item | Problema anterior | Correção aplicada | Arquivos |
| :--- | :--- | :--- | :--- |
| `2.1` | Descoberta de dependências espalhada | Criado resolvedor único (`LUMINEV_SKILLS_DIR` → `HYPERFRAMES_SKILLS_DIR` → `ANTIGRAVITY_SKILLS_DIR` → `CODEX_HOME/skills` → `~/.gemini/config/skills.json` → caminhos padrão → `PATH` → fallback `npx`) + `findPythonCmd()` | [`lib/resolve-deps.mjs`](../lib/resolve-deps.mjs) |
| `2.2` | Caminhos fixos locais no código | Todas as referências fixas removidas de `bin/` e `lib/` (`memory` e `voice` usam `allowNpx: false` para evitar downloads lentos) | [`bin/luminev.mjs`](../bin/luminev.mjs), [`lib/memory-engine.mjs`](../lib/memory-engine.mjs), [`lib/voice-engine.mjs`](../lib/voice-engine.mjs), [`lib/detector.mjs`](../lib/detector.mjs) |
| `2.3` | Instaladores acoplados a caminho local no Windows | `install.ps1` e `install.sh` atualizados para variáveis de ambiente, detecção automática de diretórios/CLI e suporte a `-Force` / `--force` (e `-GlobalSkillsDir` no PowerShell) | [`installers/install.ps1`](../installers/install.ps1), [`installers/install.sh`](../installers/install.sh) |

### v1.1 — Testes Automatizados, CI & Validação de MP4
- **Testes (`3.1`):** 4 suítes + helper ([`test/core.test.mjs`](../test/core.test.mjs), [`test/template-engine.test.mjs`](../test/template-engine.test.mjs), [`test/brand-engine.test.mjs`](../test/brand-engine.test.mjs), [`test/video-analyzer.test.mjs`](../test/video-analyzer.test.mjs), [`test/helpers.mjs`](../test/helpers.mjs)).
- **CI (`3.2`):** `"test": "node --test test/*.test.mjs"` em [`package.json`](../package.json) e matriz multi-SO (Ubuntu, Windows, macOS em Node 22 e 24) em [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
- **Render real (`3.3`):** piloto MP4 renderizado e inspecionado via `ffprobe`.
- **Changelog (`3.4`):** [`CHANGELOG.md`](../CHANGELOG.md) cobrindo `1.0.0` → `1.3.0`.

### v1.2 — Análise Real de Vídeos Gravados
- **Transcrição (`4.1`):** integração automática com `faster-whisper` e fallback `hyperframes transcribe`, gerando `transcript.json` e `captions.srt` (`--transcribe auto|faster-whisper|hyperframes|none`, `--language`, `--model`).
- **Cortes e pausas (`4.2`):** `detectSceneCuts()` (filtro FFmpeg `scene` com `--scene-threshold`) e `detectSilences()` (`silencedetect`), alimentando sugestões sincronizadas em `OVERLAY_PLAN.md` que respeitam cortes e zonas *face-safe*.
- **Arquivo:** [`lib/video-analyzer.mjs`](../lib/video-analyzer.mjs).

### v1.3 — `derive` Autocontido & Brand Kit Persistente
- **`derive` real (`5.1`):** copia `assets/`, reescreve sub-composições dentro de `variants/<ratio>/compositions/` com `data-width`, `data-height` e `data-aspect` corretos, gera `hyperframes.json` e `meta.json` próprios e suporta `--force` (backup `<variante>.bak`).
- **Motor de marca (`5.2`):** lê o tema real de `meta.json` quando `--theme` não é informado, registra múltiplas fontes `@font-face` (peso, estilo, famílias para títulos e corpo), valida cores contra injeção de CSS (`validateColor()`) e injeta a logo em [`templates/motion/hero-hook.html`](../templates/motion/hero-hook.html) e [`templates/motion/cta-endcard.html`](../templates/motion/cta-endcard.html) via `<!-- LNV:LOGO -->...<!-- /LNV:LOGO -->` em qualquer ordem.
- **Perfis reutilizáveis (`5.3`):** `brand-profile save|list|show` e flags `--profile` / `--save-profile` em `brand`, salvando em `$LUMINEV_HOME/brands` (padrão `~/.luminev/brands`).

---

## 3. Evidências de Validação

| Verificação | Resultado |
| :--- | :--- |
| `npm test` (`node --test test/*.test.mjs`) | **22/22 pass, 0 fail** |
| Testes de segurança & validação (`v1.0.1`) | `ALL_V101_TESTS_PASSED` |
| Testes de portabilidade (`v1.0.2`) | `ALL_V102_TESTS_PASSED` (`doctor --json`: `ok: true`) |
| Portabilidade (zero caminhos fixos em `bin/`, `lib/`, `installers/`) | **Passou** (teste automatizado) |
| `analyze-video` real com `faster-whisper` | Concluiu em **44s** (`status: "transcrito"`) |
| `hyperframes check --json` (piloto `v1.3`) | **`ok: true`** (`lint`: 0 erros/avisos, `runtime`: 0 erros/avisos, `layout`: 0 erros / 11 avisos esperados de `outside_safe_zone` TikTok) |
| `chart-stage` (`120 / 210 / 340`) | Barras geradas em **`35.3% / 61.8% / 100%`** |
| `derive 4:5` (piloto `v1.3`) | 3/3 sub-composições copiadas e reescritas em `variants/4x5/compositions/` |
| `hyperframes render` + `ffprobe` (piloto `v1.3`) | `h264` (`yuv420p`), `1080x1920` (`9:16`), `30 fps`, `420` frames, `14.000000s`, `379.0 KB` (sem faixa de áudio neste piloto visual) |
| `git push origin main` | `6782e3c..e6d4b96 main -> main` |

---

## 4. Pendências Opcionais

1. **Documentação:** [`README.md`](../README.md), [`SKILL.md`](../SKILL.md) e [`.env.example`](../.env.example) ainda refletem os comandos da `v1.0.0` (faltam `--force`, `--dry-run`, `brand-profile`, `--transcribe`, `--scene-threshold`, `BAR_*_LABEL`/`BAR_*_VALUE`, `npm test` e novas variáveis de ambiente).
2. **CI no GitHub:** acompanhar a primeira execução do workflow `ci.yml` na aba **Actions** (Ubuntu, Windows e macOS).
