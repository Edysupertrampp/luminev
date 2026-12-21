param(
  [switch]$Minimal,
  [switch]$CheckOnly
)

$ErrorActionPreference = "Continue"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Resolve-Path (Join-Path $ScriptDir "..")

function Write-Step($msg) {
  Write-Host "`n==> $msg" -ForegroundColor Cyan
}

function Test-Cmd($name) {
  return [bool](Get-Command $name -ErrorAction SilentlyContinue)
}

Write-Host "Lumina Neveu Full-Stack Installer (Windows)" -ForegroundColor Yellow
Write-Host "Repositorio: $RepoRoot"

if ($CheckOnly) {
  Write-Step "Modo --CheckOnly: executando diagnostico sem instalar"
  node (Join-Path $RepoRoot "bin\luminev.mjs") doctor
  exit $LASTEXITCODE
}

Write-Step "1/5 Verificando Node.js (>= 22.19)"
if (-not (Test-Cmd "node")) {
  if (Test-Cmd "winget") {
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  } else {
    Write-Warning "Node.js nao encontrado e winget indisponivel. Instale Node.js 22+ manualmente."
  }
} else {
  node -v
}

Write-Step "2/5 Verificando FFmpeg e FFprobe"
if (-not (Test-Cmd "ffmpeg") -or -not (Test-Cmd "ffprobe")) {
  if (Test-Cmd "winget") {
    winget install Gyan.FFmpeg --accept-package-agreements --accept-source-agreements
  } else {
    Write-Warning "FFmpeg/FFprobe ausentes. Instale via winget ou adicione ao PATH."
  }
} else {
  ffmpeg -version | Select-Object -First 1
}

Write-Step "3/5 Verificando HyperFrames CLI e Chrome Headless"
$hfCli = "F:\Antigravity\skills\hyperframes\scripts\plugin-cli.mjs"
if (Test-Path $hfCli) {
  node $hfCli browser ensure
} elseif (Test-Cmd "npx") {
  npx -y hyperframes browser ensure
}

if (-not $Minimal) {
  Write-Step "4/5 Instalando ferramentas de Voz (edge-tts + Kokoro) e Transcricao (faster-whisper + Parakeet)"
  if (Test-Cmd "python") {
    python -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper
  } elseif (Test-Cmd "py") {
    py -3 -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper
  } else {
    Write-Warning "Python 3.10+ nao encontrado. edge-tts, Kokoro e faster-whisper foram pulados."
  }

  if (Test-Path $hfCli) {
    node $hfCli models install parakeet
  } elseif (Test-Cmd "npx") {
    npx -y hyperframes models install parakeet
  }
} else {
  Write-Step "4/5 Modo --Minimal ativo: pulando pacotes locais de Voz e Transcricao"
}

Write-Step "5/5 Vinculando skill universal e executando Lumina Neveu Doctor"
if (Test-Path "F:\Antigravity\skills") {
  node (Join-Path $RepoRoot "bin\luminev.mjs") link-agent --global-dir "F:\Antigravity\skills"
} else {
  node (Join-Path $RepoRoot "bin\luminev.mjs") link-agent
}

node (Join-Path $RepoRoot "bin\luminev.mjs") doctor
