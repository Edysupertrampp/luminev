param(
  [switch]$Minimal,
  [switch]$CheckOnly,
  [string]$GlobalSkillsDir = "",
  [switch]$Force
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

function Resolve-SkillsDir {
  param([string]$Explicit)
  if ($Explicit) { return $Explicit }
  if ($env:LUMINEV_SKILLS_DIR) { return $env:LUMINEV_SKILLS_DIR }
  if ($env:HYPERFRAMES_SKILLS_DIR) { return $env:HYPERFRAMES_SKILLS_DIR }
  if ($env:ANTIGRAVITY_SKILLS_DIR) { return $env:ANTIGRAVITY_SKILLS_DIR }

  $skillsJson = Join-Path $env:USERPROFILE ".gemini\config\skills.json"
  if (Test-Path $skillsJson) {
    try {
      $data = Get-Content $skillsJson -Raw | ConvertFrom-Json
      if ($data.directories) {
        foreach ($d in $data.directories) {
          if ($d -and (Test-Path $d)) { return $d }
        }
      }
      if ($data.path -and (Test-Path $data.path)) { return $data.path }
    } catch { }
  }

  $candidates = @(
    (Join-Path $env:USERPROFILE ".agents\skills"),
    (Join-Path $env:USERPROFILE ".codex\skills"),
    (Join-Path $env:USERPROFILE ".gemini\antigravity\skills")
  )
  foreach ($c in $candidates) {
    if ($c -and (Test-Path $c)) { return $c }
  }
  return $null
}

function Resolve-HyperFramesCli {
  param([string]$SkillsDir)
  if ($env:HYPERFRAMES_CLI -and (Test-Path $env:HYPERFRAMES_CLI)) {
    return @{ Type = "script"; Path = $env:HYPERFRAMES_CLI }
  }
  if ($SkillsDir) {
    $candidate = Join-Path $SkillsDir "hyperframes\scripts\plugin-cli.mjs"
    if (Test-Path $candidate) {
      return @{ Type = "script"; Path = $candidate }
    }
  }
  if (Test-Cmd "hyperframes") {
    return @{ Type = "bin"; Path = "hyperframes" }
  }
  if (Test-Cmd "npx") {
    return @{ Type = "npx"; Path = "npx" }
  }
  return $null
}

function Invoke-HyperFrames {
  param($Cli, [string[]]$Args)
  if (-not $Cli) {
    Write-Warning "HyperFrames CLI nao encontrada."
    return
  }
  if ($Cli.Type -eq "script") {
    node $Cli.Path @Args
  } elseif ($Cli.Type -eq "bin") {
    & $Cli.Path @Args
  } elseif ($Cli.Type -eq "npx") {
    npx -y hyperframes @Args
  }
}

$DetectedSkillsDir = Resolve-SkillsDir -Explicit $GlobalSkillsDir
$HfCli = Resolve-HyperFramesCli -SkillsDir $DetectedSkillsDir

Write-Host "Lumina Neveu Full-Stack Installer (Windows)" -ForegroundColor Yellow
Write-Host "Repositorio: $RepoRoot"
if ($DetectedSkillsDir) {
  Write-Host "Diretorio global de skills detectado: $DetectedSkillsDir"
}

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
Invoke-HyperFrames -Cli $HfCli -Args @("browser", "ensure")

if (-not $Minimal) {
  Write-Step "4/5 Instalando ferramentas de Voz (edge-tts + Kokoro) e Transcricao (faster-whisper + Parakeet)"
  if (Test-Cmd "python") {
    python -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper
  } elseif (Test-Cmd "py") {
    py -3 -m pip install --upgrade edge-tts kokoro-onnx soundfile faster-whisper
  } else {
    Write-Warning "Python 3.10+ nao encontrado. edge-tts, Kokoro e faster-whisper foram pulados."
  }

  Invoke-HyperFrames -Cli $HfCli -Args @("models", "install", "parakeet")
} else {
  Write-Step "4/5 Modo --Minimal ativo: pulando pacotes locais de Voz e Transcricao"
}

Write-Step "5/5 Vinculando skill universal e executando Lumina Neveu Doctor"
$linkArgs = @((Join-Path $RepoRoot "bin\luminev.mjs"), "link-agent")
if ($DetectedSkillsDir) {
  $linkArgs += @("--global-dir", $DetectedSkillsDir)
}
if ($Force) {
  $linkArgs += "--force"
}
node @linkArgs

node (Join-Path $RepoRoot "bin\luminev.mjs") doctor
