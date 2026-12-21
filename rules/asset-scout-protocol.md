# Protocolo Asset Scout (Origem de Atores Visuais)

Antes de desenhar qualquer elemento visual complexo em SVG/Canvas, o agente classifica cada objeto em uma de tres saidas:

1. **DESENHAR (Procedural):** formas geometricas limpas, graficos de dados, malhas, linhas de conexao, badges, particulas matematicas, molduras e diagramas abstratos.
2. **BUSCAR (Uso Aberto + Credito):** icones ou vetores complexos obtidos de repositorios abertos/dominio publico (ex.: Iconify / Openverse / theSVG), embutidos inline ou salvos em `assets/` e obrigatoriamente registrados em `CREDITS.md` (nome, autor, origem, termos de uso aberto).
3. **SOLICITAR (Ativo Real ao Usuario):** fotos reais de produtos/imoveis, capturas de tela do software do cliente, logomarcas oficiais ou modelos 3D especificos. Se nao existir no disco, **parar e pedir ou propor plano B**, nunca inventar imagem falsa como se fosse real.

## Proibicoes Estritas
- **NUNCA** desenhar manualmente via `<path>`/`<circle>` improvisado: figuras humanas, rostos, maos, animais ou veiculos articulados.
- **NUNCA** baixar ou reutilizar arte protegida por propriedade intelectual de terceiros sem autorizacao.
- Se um caminho de arquivo citado pelo usuario nao existir no disco, **falhar imediatamente** com mensagem clara (`check-sources`) em vez de fabricar conteudo ficticio.
