#!/usr/bin/env bash
set -u

MINIMAL=0
CHECK_ONLY=0
FORCE=0
GLOBAL_SKILLS_DIR="${LUMINEV_SKILLS_DIR:-${HYPERFRAMES_SKILLS_DIR:-${ANTIGRAVITY_SKILLS_DIR:-}}}"

for arg in "$@"; do
  case "$arg" in
    --minimal) MINIMAL=1 ;;
    --check-only) CHECK_ONLY=1 ;;
    --force) FORCE=1 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

resolve_skills_dir() {
  if [ -n "$GLOBAL_SKILLS_DIR" ] && [ -d "$GLOBAL_SKILLS_DIR" ]; then
    echo "$GLOBAL_SKILLS_DIR"
    return
  fi
  for candidate in "$HOME/.agents/skills" "$HOME/.codex/skills" "$HOME/.gemini/antigravity/skills"; do
    if [ -d "$candidate" ]; then
      echo "$candidate"
      return
    fi
  done
  echo ""
}

run_hyperframes() {
  if [ -n "${HYPERFRAMES_CLI:-}" ] && [ -f "$HYPERFRAMES_CLI" ]; then
    node "$HYPERFRAMES_CLI" "$@"
    return $?
  fi
  if [ -n "$DETECTED_SKILLS_DIR" ] && [ -f "$DETECTED_SKILLS_DIR/hyperframes/scripts/plugin-cli.mjs" ]; then
    node "$DETECTED_SKILLS_DIR/hyperframes/scripts/plugin-cli.mjs" "$@"
    return $?
  fi
  if command -v hyperframes >/dev/null 2>&1; then
    hyperframes "$@"
    return $?
  fi
  npx -y hyperframes "$@"
}

DETECTED_SKILLS_DIR="$(resolve_skills_dir)"

echo "Lumina Neveu Full-Stack Installer (macOS / Linux)"
echo "Repositorio: $REPO_ROOT"
if [ -n "$DETECTED_SKILLS_DIR" ]; then
  echo "Diretorio global de skills detectado: $DETECTED_SKILLS_DIR"
fi

if [ "$CHECK_ONLY" -eq 1 ]; then
  node "$REPO_ROOT/bin/luminev.mjs" doctor
  exit $?
fi

echo "==> 1/5 Verificando Node.js (>= 22.19)"
if ! command -v node >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    brew install node
  else
    echo "Aviso: Node.js 22.19+ nao encontrado. Instale via nvm/fnm ou gerenciador de pacotes."
  fi
fi

echo "==> 2/5 Verificando FFmpeg / FFprobe"
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    brew install ffmpeg
  elif command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update && sudo apt-get install -y ffmpeg
  else
    echo "Aviso: FFmpeg/FFprobe nao encontrados."
  fi
fi

echo "==> 3/5 Garantindo HyperFrames Browser Headless"
run_hyperframes browser ensure || true

if [ "$MINIMAL" -eq 0 ]; then
  echo "==> 4/5 Instalando Voz (edge-tts + kokoro-onnx) e Transcricao (faster-whisper + Parakeet)"
  if command -v python3 >/dev/null 2>&1; then
    python3 -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper || true
  else
    echo "Aviso: Python 3.10+ nao encontrado. Ferramentas Python de voz/transcricao puladas."
  fi
  run_hyperframes models install parakeet || true
else
  echo "==> 4/5 Modo --minimal ativo: pulando pacotes locais de Voz e Transcricao"
fi

echo "==> 5/5 Vinculando skill e executando Lumina Neveu Doctor"
LINK_ARGS=("$REPO_ROOT/bin/luminev.mjs" "link-agent")
if [ -n "$DETECTED_SKILLS_DIR" ]; then
  LINK_ARGS+=("--global-dir" "$DETECTED_SKILLS_DIR")
fi
if [ "$FORCE" -eq 1 ]; then
  LINK_ARGS+=("--force")
fi
node "${LINK_ARGS[@]}" || true
node "$REPO_ROOT/bin/luminev.mjs" doctor
