# Lumina Neveu (`luminev`)

**Estúdio de criação de vídeos em `.mp4` guiado por inteligência artificial.**

O **Lumina Neveu** transforma ideias, roteiros, PDFs ou vídeos gravados no celular em peças prontas para publicar — apenas conversando em português com a sua ferramenta de IA preferida, sem depender de editores pesados nem ficar preso a uma única empresa de IA.

Ele trabalha em **duas frentes principais**:

1. **Vídeos Animados do Zero (Motion):** cria vídeos completos a partir de um texto, roteiro ou site — com abertura de impacto, comparativos, gráficos animados, simulações de conversa, narração em português e chamada final.
2. **Animações Dentro de Vídeos Já Gravados:** analisa o vídeo gravado, identifica o segundo exato de cada frase e onde está quem fala, e encaixa tarjas, tópicos laterais, números em destaque, telas explicativas (*B-roll* mantendo sua voz) e legendas sincronizadas.

---

## Como funciona na prática (sem precisar decorar comandos)

Depois de instalar, **quem opera os comandos técnicos é a própria IA**. Você só precisa descrever o que quer em português normal. Exemplos do que você pode pedir:

- **Criar um vídeo do zero:**
  > *"Crie um vídeo vertical (9:16) de 25 segundos explicando os 3 benefícios do nosso serviço, com narração em português e chamada final para o WhatsApp."*
- **Animar um vídeo já gravado:**
  > *"Use este meu vídeo `aula.mp4`, coloque uma tarja com meu nome no início, destaque os números que eu falo em cards laterais sem tampar meu rosto e gere legendas."*
- **Aplicar a marca de um cliente:**
  > *"Use a logo e a cor `#E0602E` que estão na pasta da marca e sugira o melhor estilo visual para completar o restante."*
- **Adaptar para outras redes:**
  > *"Gere também a versão 4:5 para Feed e 16:9 para YouTube a partir desse mesmo projeto."*

---

## Começando em 3 passos

### 1. Baixe o repositório
```bash
git clone https://github.com/Edysupertrampp/luminev.git
cd luminev
```

### 2. Rode o instalador completo (uma única vez)
O instalador já prepara tudo o que é necessário para renderizar vídeos, gerar narração em português e transcrever a fala de vídeos gravados:

- **Windows (PowerShell):**
  ```powershell
  .\installers\install.ps1
  ```
- **macOS / Linux:**
  ```bash
  bash ./installers/install.sh
  ```

*(Se quiser uma instalação enxuta sem pacotes locais de voz e transcrição, adicione `-Minimal` no Windows ou `--minimal` no macOS/Linux.)*

### 3. Abra na sua ferramenta de IA e faça o pedido
Abra a pasta `luminev` na sua ferramenta de IA (ou vincule a skill globalmente) e informe o objetivo do vídeo — ou aponte onde estão seus arquivos (vídeo gravado, fotos, roteiro ou kit de marca).

---

## Identidade Visual & Kit de Marca Inteligente

O Lumina Neveu já traz **6 estilos visuais completos** (cada um com paleta, tipografia, formato de cards e ritmo de movimento próprios) e **sempre sugere o mais adequado** para o seu projeto.

Se você enviar um **Kit de Marca** (mesmo incompleto — por exemplo, apenas a logomarca e uma cor), o sistema absorve tudo o que você enviou, completa o que faltou usando o estilo sugerido e gera um relatório claro (`BRAND_REPORT.md`) **avisando exatamente o que veio da sua marca e o que foi herdado do modelo**.

### Os 6 Estilos Visuais (Temas)

| Código | Visual | Melhor para |
| :--- | :--- | :--- |
| `obsidian-liquid` | Fundo escuro profundo, efeito vidro, dourado e azul | Tecnologia, IA, SaaS e alto padrão |
| `swiss-editorial` | Fundo claro marfim, estilo revista e terracota | Educação, cursos, artigos e consultoria |
| `warm-signature` | Carvão quente, laranja e cards de canto assimétrico | Criadores, mentorias e marca pessoal |
| `daylight-action` | Claro energético, coral e transições com efeito mola | Vendas, ofertas, produtos e anúncios |
| `clean-corporate` | Azul-marinho executivo de alto contraste | Corporativo, financeiro e relatórios B2B |
| `stage-pure` | Palco limpo de alto contraste sem caixas pesadas | Vídeos gravados (overlays) e storytelling livre |

---

## As 20 Peças Animadas Prontas (Templates)

Todas se adaptam automaticamente entre `9:16` (Reels/TikTok/Shorts), `4:5` (Feed), `1:1` (Quadrado) e `16:9` (YouTube).

### 12 Peças de Tela Cheia (Motion)
| Identificador | O que aparece na tela |
| :--- | :--- |
| `hero-hook` | Abertura de impacto (0–4s) com manchete e subtítulo |
| `comparison` | Comparativo lado a lado ou empilhado (Antes vs. Depois) |
| `process-serpentine` | Fluxo em 3 etapas conectadas |
| `maturity-ladder` | Escada de evolução em níveis (1 → 2 → 3) |
| `orbital-hub` | Conceito central conectado a canais ou satélites |
| `kpi-metrics` | Número grande ou resultado em destaque |
| `chart-stage` | Gráfico de barras animado com valores reais (`BAR_*_LABEL` / `BAR_*_VALUE`, inclusive formato `R$ 1.500,00`) |
| `timeline` | Linha do tempo cronológica por marcos ou dias |
| `bento-grid` | Grade moderna com 4 pilares ou benefícios |
| `terminal-typing` | Simulação de comando ou prompt sendo digitado |
| `chat-thread` | Simulação de conversa (ex.: atendimento no WhatsApp) |
| `cta-endcard` | Tela final com chamada para ação e botão |

### 8 Peças para Entrar em Vídeos Gravados (Overlays)
| Identificador | O que faz sobre o seu vídeo |
| :--- | :--- |
| `lower-third-id` | Tarja inferior discreta com nome e cargo/contexto |
| `side-topic-cards` | Cards laterais que entram quando você lista tópicos |
| `stat-pop-callout` | Selo numérico que salta na tela ao citar um dado ou preço |
| `broll-cutaway` | Tela cheia animada ilustrando um conceito enquanto sua voz continua |
| `split-presenter` | Tela dividida vertical (animação em cima + você falando embaixo) |
| `thirds-presenter` | Painel nos 2/3 da tela deixando 1/3 livre para a câmera |
| `floating-proof-frame` | Moldura flutuante exibindo um print, foto ou prova durante a fala |
| `synced-caption-bar` | Barra de legendas sincronizadas com a fala |

---

## Organização das 53 Habilidades (`skills/lnv-*`)

Para manter precisão mesmo em projetos complexos, o sistema organiza suas habilidades em **6 famílias**:
1. **Projeto, Marca & Velocidade (8):** criação isolada, absorção de marca, extração de temas por imagem/site e modos rápidos.
2. **Roteiro & Montagem Core (6):** planejamento de cenas, textos curtos para vídeo, montagem e auditoria técnica/visual.
3. **Vídeos Gravados & Overlays (6):** análise de áudio/rosto, direção de entradas na fala, *B-roll*, legendas e tratamento visual.
4. **Visuais, Dados, 3D & Vetores (12):** gráficos, corridas de dados, QR code, simulação de chat/terminal, 3D determinístico e vetores animados.
5. **Narrativa & Direção Cinematográfica (14):** ângulos criativos, storyboard simplificado, *scene-brief* curto por cena e continuidade.
6. **Continuidade, Formatos & Áudio (7):** cortes contínuos entre cenas, adaptação `9:16` / `1:1` / terços, síntese de voz e mixagem a `-16 LUFS`.

---

## Compatibilidade Multi-Modelo & Referência Técnica (CLI)

O **Lumina Neveu** não depende de recursos fechados de um único fornecedor (`AGENTS.md`, `SKILL.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.clinerules`, `.roorules`, `CONVENTIONS.md` e `prompts/SYSTEM_PROMPT_COMPACT.md`). Veja `rules/model-profiles.md` para como ele se adapta a modelos avançados, modelos rápidos do dia a dia e modelos locais (via Ollama/OpenRouter).

Para uso direto no terminal ou automações (`bin/luminev.mjs`):

```bash
node bin/luminev.mjs doctor
node bin/luminev.mjs list
node bin/luminev.mjs suggest-theme "vídeo sobre educação"
node bin/luminev.mjs init <pasta> --type motion --ratio 9:16 --theme obsidian-liquid [--dry-run] [--force]
node bin/luminev.mjs brand <pasta> --logo ./logo.png --primary "#E0602E" [--profile <nome>] [--save-profile <nome>]
node bin/luminev.mjs brand-profile <save|list|show> [nome]
node bin/luminev.mjs add-template <pasta> --template hero-hook [--vars '<json>'] [--start 0] [--duration 4.5]
node bin/luminev.mjs analyze-video <video.mp4> --out <pasta>/references [--transcribe auto|faster-whisper|hyperframes|none] [--language pt] [--model small] [--scene-threshold 0.3]
node bin/luminev.mjs voice "Seu roteiro aqui" --out <pasta>/assets/voz.mp3
node bin/luminev.mjs derive <pasta> --ratio 4:5|16:9|1:1|thirds [--side right|left] [--force]
node bin/luminev.mjs link-agent [--target <pasta>] [--global-dir <pasta>] [--dry-run] [--force]
npm test
```

Consulte [`.env.example`](./.env.example) para configurar caminhos opcionais (`HYPERFRAMES_FFMPEG_PATH`, `HYPERFRAMES_FFPROBE_PATH`, `HYPERFRAMES_CLI`, `HYPERFRAMES_SKILLS_DIR`, `HYPERFRAMES_NPX_VERSION`, `LUMINEV_SKILLS_DIR`, `LUMINEV_HOME`, `LUMINEV_MEMORY_DIR`, `LUMINEV_WHISPER_MODEL`, `LUMINEV_PYTHON`).

---

## Licença (Source Available — Licença Dupla)

O **Lumina Neveu** utiliza licenciamento duplo (**Source Available**, não Open Source OSI):

- **Gratuita — [Lumina Neveu Community License (LNC)](./LICENSE):** uso pessoal, educacional, interno por empresas/agências e **produção, monetização e venda de vídeos finais** para clientes, sem cobrança de royalties.
- **Comercial — [Lumina Neveu Commercial License (LCL)](./LICENSE-COMMERCIAL.md):** obrigatória apenas para quem comercializar **produtos, SaaS, APIs, plugins, revenda ou soluções white-label** que integrem o Lumina Neveu.

Componentes de terceiros (como HyperFrames sob Apache 2.0) mantêm suas próprias licenças — veja [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) e [`NOTICE`](./NOTICE).
