# SISTID — Como testar a versão integrada do Módulo 1

## Abrir o projeto

1. Descompacte o ZIP completo.
2. Abra a pasta `SISTID_Projeto_VSCode` no VS Code.
3. Use um servidor local estático (por exemplo a extensão **Live Server**) e abra `index.html` pelo navegador.
4. Para conferir a versão administrativa, use as **credenciais demonstrativas** exibidas na própria tela inicial: `admin@sistid.demo` e `sistid123`.

**Nunca utilize senhas reais nem dados reais/sensíveis.** O protótipo armazena credenciais de demonstração sem proteção no navegador. Não está pronto para publicação com dados reais ou autenticação de produção.

## Fluxos para testar

- **Perfis e permissões:** no menu, escolha “Perfis e permissões”; use o filtro por módulo para ver as atribuições recebidas das equipes 2 a 8. Também é possível criar um perfil local e alternar permissões para demonstrar a lógica.
- **Cadastro de pessoa:** saia do admin, escolha “Cadastre-se” no login e solicite um perfil do Módulo 2, 3, 4, 6, 7 ou 8. Volte ao admin; em **Usuários**, encontre a conta “Em análise” e use o botão ◉ para aprová-la ou “Recusar”.
- **Atribuições simultâneas:** em Usuários, clique no lápis de uma conta cadastrada e marque **Perfis adicionais por módulo**. A pessoa pode, por exemplo, ser Facilitador no Módulo 3 e Curador no Módulo 6.
- **Módulos:** na barra lateral, abra “Módulos do SISTID”. Apenas os módulos autorizados aparecem com “Acesso permitido”. Os módulos 2–8 são cartões de integração **pendente**, não telas operacionais inventadas.
- **Comunidades:** a conta demonstrativa `comunidade@sistid.demo` (senha `sistid123`) vê a Comunidade Serra Alta, que está “Em análise”; pode validá-la ou pedir correção. O gestor cadastra ou corrige os dados-base e não pode substituir a validação comunitária.
- **Auditoria:** mudanças de permissão e decisões administrativas geram registros locais que o administrador e suporte técnico conseguem consultar; o histórico não oferece editar/excluir por interface.

## Referências de arquivo

- `js/roles.js`: catálogo de perfis, módulos e direitos.
- `js/data.js`: registros fictícios e configurações de formulários.
- `js/auth.js`: cadastro e login demonstrativos.
- `js/crud.js`: cadastro institucional, comunitário, gerenciamento de usuários e validação comunitária.
- `js/pages/access.js`: painel de perfis/permissões.
- `js/pages/modules.js`: catálogo e indicação dos módulos acessíveis.
- `docs/MODELAGEM_CASOS_DE_USO_REVISAO.md`: revisão do Módulo 1 com UC01–UC18.

## Pendências com as outras equipes

As telas e URLs dos módulos 2–8 **não vieram nos anexos**; somente suas descrições, imagens de casos de uso e perfis. Por isso o sistema não redireciona para páginas inexistentes. É preciso receber HTML, rotas ou repositórios das equipes e definir o contrato de sessão segura antes da integração final.

A equipe do Módulo 2 mencionou três perfis, mas o arquivo de descrição só detalhou **dois**. Não foi inventado um terceiro. A equipe do Módulo 5 declarou apenas o **Gestor do Programa** como perfil humano. Fontes de dados e serviço de e-mail são integrações, não perfis de login.

## Nova tela de cadastro e modo offline

- No cadastro público e no seletor de perfil principal em Usuários, os nomes agora aparecem **sem o prefixo “Módulo X —”**. Os perfis, permissões e vínculos de módulo continuam registrados normalmente.
- O formulário de cadastro foi reorganizado em **Informações pessoais**, **Seu vínculo com o SISTID** e **Proteja seu acesso**, com explicação do perfil e indicação de confirmação da senha.
- O acesso offline funciona **após a primeira abertura conectado em HTTPS ou localhost**, devido ao cache gerenciado por `sw.js`. Abra **Dados offline** no menu para testar, exportar e importar cadastros organizacionais.
- Leia `docs/USO_OFFLINE.md` antes de qualquer demonstração em campo. Não cadastre dados reais ou sensíveis nesta versão acadêmica.
