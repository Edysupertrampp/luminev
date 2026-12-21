#!/usr/bin/env bash
set -u

MINIMAL=0
CHECK_ONLY=0

for arg in "$@"; do
  case "$arg" in
    --minimal) MINIMAL=1 ;;
    --check-only) CHECK_ONLY=1 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "Lumina Neveu Full-Stack Installer (macOS / Linux)"
echo "Repositorio: $REPO_ROOT"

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
npx -y hyperframes browser ensure || true

if [ "$MINIMAL" -eq 0 ]; then
  echo "==> 4/5 Instalando Voz (edge-tts + kokoro-onnx) e Transcricao (faster-whisper + Parakeet)"
  if command -v python3 >/dev/null 2>&1; then
    python3 -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper || true
  else
    echo "Aviso: Python 3.10+ nao encontrado. Ferramentas Python de voz/transcricao puladas."
  fi
  npx -y hyperframes models install parakeet || true
else
  echo "==> 4/5 Modo --minimal ativo: pulando pacotes locais de Voz e Transcricao"
fi

echo "==> 5/5 Vinculando skill e executando Lumina Neveu Doctor"
node "$REPO_ROOT/bin/luminev.mjs" link-agent || true
node "$REPO_ROOT/bin/luminev.mjs" doctor
