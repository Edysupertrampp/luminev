# Contribuindo com o Lumina Neveu (`CONTRIBUTING.md`)

Obrigado por contribuir com o **Lumina Neveu**!

## Fluxo de contribuição

1. Faça um fork ou crie uma branch descritiva a partir de `main`.
2. Execute a suíte de testes antes de abrir Pull Request:
   ```bash
   npm test
   ```
3. Garanta que não há caminhos absolutos locais em `bin/`, `lib/` ou `installers/`.
4. Atualize `CHANGELOG.md` e a documentação quando alterar comandos ou flags.

## Licenciamento de contribuições

Como o **Lumina Neveu** adota licenciamento duplo (**Source Available**: LNC
gratuita + LCL comercial), ao enviar um Pull Request você declara que é o autor
ou possui direitos sobre a contribuição e concede ao titular do projeto
permissão não exclusiva, gratuita e irrevogável para incorporar, modificar e
distribuir a contribuição sob **ambas** as licenças (`LICENSE` e
`LICENSE-COMMERCIAL.md`), mantendo os créditos aplicáveis.
