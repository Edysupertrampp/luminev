# Lumina Neveu — Kit Universal de Motion & Overlays em Vídeos Prontos

Kit agnóstico de modelo construído do zero sobre **HyperFrames** para criar vídeos MP4 determinísticos em duas frentes principais:

1. **Motion Completo do Zero:** explainers, anúncios, reels, gráficos animados e histórias narradas.
2. **Entradas de Animações em Vídeos Prontos (Overlays & B-Roll):** análise do vídeo gravado (`ffprobe` + transcrição Parakeet/Whisper + zonas `face-safe`) com entradas sincronizadas à fala (hooks, tarjas, cards laterais, callouts numéricos, B-roll mantendo a fala e legendas).

---

## Instalação Rápida (Full-Stack por Padrão)

Por padrão, o instalador prepara Node.js `>= 22.19`, FFmpeg/FFprobe, HyperFrames + Chrome Headless, ferramentas de **Voz** (`edge-tts` PT-BR + `Kokoro TTS`) e **Transcrição** (`faster-whisper` + `Parakeet`):

**Windows (PowerShell):**
```powershell
.\installers\install.ps1
```

**macOS / Linux:**
```bash
bash ./installers/install.sh
```

*(Para ambientes restritos sem pacotes locais de voz/transcrição, use `--minimal` / `-Minimal`.)*

---

## Sugestão de Tema + Absorção de Brand Kit com Fallback

O Lumina Neveu inclui **6 Temas 4D** (`obsidian-liquid`, `swiss-editorial`, `warm-signature`, `daylight-action`, `clean-corporate`, `stage-pure`) e **20 Templates Multi-Proporção** (`12` de Tela Cheia Motion + `8` de Overlays em Vídeo Pronto).

Quando o usuário envia um kit de marca parcial (ex.: só logo e cor primária), o comando `brand` absorve tudo o que foi enviado e gera `BRAND_REPORT.md` **sinalizando explicitamente** o que faltou e qual elemento do tema sugerido foi usado como fallback.

---

## Comandos Principais (`bin/luminev.mjs`)

```bash
node bin/luminev.mjs doctor
node bin/luminev.mjs list
node bin/luminev.mjs init <pasta> --type motion --ratio 9:16 --theme obsidian-liquid
node bin/luminev.mjs brand <pasta> --logo ./logo.png --primary "#E0602E"
node bin/luminev.mjs add-template <pasta> --template hero-hook
node bin/luminev.mjs analyze-video <video.mp4> --out <pasta>/references
node bin/luminev.mjs voice "Seu roteiro aqui" --out <pasta>/assets/voz.mp3
node bin/luminev.mjs derive <pasta> --ratio 4:5
```

## Compatibilidade Multi-Modelo
Funciona em qualquer modelo ou ferramenta que leia `AGENTS.md`, `SKILL.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.clinerules`, `.roorules`, `CONVENTIONS.md` ou `prompts/SYSTEM_PROMPT_COMPACT.md` (Modelos Frontier, Intermediários/Rápidos ou Compactos/Locais via Ollama/OpenRouter). Veja `rules/model-profiles.md`.
