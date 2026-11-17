# Como publicar o SISTID no GitHub

## Opção A — Pelo site do GitHub e VS Code

1. Entre em [https://github.com](https://github.com) e faça login.
2. Clique no botão **+** no canto superior direito e escolha **New repository**.
3. Em **Repository name**, informe `sistid-prototipo-web` (ou outro nome).
4. Escreva uma descrição, por exemplo: `Protótipo acadêmico do módulo de Governança Institucional e Intercultural do SISTID`.
5. Escolha **Public** se o professor precisar acessar o projeto; escolha **Private** se preferir restringir o acesso.
6. Para este primeiro envio, deixe desmarcadas as opções de adicionar README, `.gitignore` e licença, porque os arquivos já existem na pasta local.
7. Clique em **Create repository**. Deixe a página criada aberta para copiar o endereço do repositório.
8. No VS Code, abra a pasta principal `SISTID_Projeto_VSCode` (a pasta que contém `README.md`, `index.html`, `css`, `js` e `pages`).
9. Abra **Terminal → New Terminal**. Confira se o terminal está na pasta do projeto.
10. Execute os comandos abaixo, um por vez, substituindo `SEU-USUARIO` pelo seu nome de usuário do GitHub:

```bash
git init
git add .
git commit -m "Organiza prototipo SISTID em HTML CSS e JavaScript"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/sistid-prototipo-web.git
git push -u origin main
```

Se o Git solicitar identidade para o primeiro commit, configure seu nome e e-mail (use o endereço configurado no GitHub):

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

Depois repita o comando `git commit` e `git push`. Se o GitHub solicitar autenticação, siga a janela de login do navegador/VS Code. Senha de conta GitHub não deve ser colocada no código nem em arquivos do projeto.

## Opção B — Publicar com a interface do VS Code

1. Abra a pasta do projeto no VS Code.
2. Se a extensão de controle de versão Git estiver disponível, clique no ícone **Source Control**.
3. Clique em **Initialize Repository**.
4. Faça *Stage* dos arquivos, escreva uma mensagem como `Organiza prototipo SISTID` e faça o commit.
5. Use **Publish to GitHub** e siga as instruções para escolher conta e visibilidade do repositório.

A interface pode variar conforme as extensões e a versão do VS Code.

## Como enviar futuras alterações

Sempre que editar arquivos e quiser atualizar o projeto publicado, abra o terminal na pasta do projeto e execute:

```bash
git add .
git commit -m "Descreva a alteração feita"
git push
```

## Atenção antes de tornar público

- Não inclua dados reais de usuários, comunidades ou territórios.
- Não coloque senhas pessoais, tokens, chaves de API ou arquivos privados no repositório.
- A senha `sistid123` é apenas uma credencial fictícia de demonstração e não deve ser reutilizada em outros serviços.
- Se o repositório for público, qualquer pessoa poderá visualizar o código. O `localStorage` do protótipo não fica publicado no GitHub, mas o código-fonte e a conta demo ficam visíveis.
