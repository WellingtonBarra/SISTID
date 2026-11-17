# Mapa dos arquivos do SISTID

| Arquivo/pasta | Responsabilidade |
|---|---|
| `index.html` | Tela de login e formulário de cadastro de conta. |
| `pages/dashboard.html` | Estrutura HTML da visão geral e áreas para os indicadores. |
| `pages/institutions.html` | Título, texto, filtro e cabeçalho de tabela de instituições. |
| `pages/communities.html` | Título, texto, filtro e cabeçalho de tabela de comunidades. |
| `pages/users.html` | Título, texto, filtro e cabeçalho de tabela de usuários. |
| `pages/access.html` | Estrutura da tela de perfis e permissões. |
| `pages/audit.html` | Estrutura do histórico de atividades. |
| `pages/help.html` | Textos e orientações da ajuda. |
| `css/styles.css` | Estilo geral de todas as páginas. |
| `css/auth.css` | Detalhes visuais específicos da tela de login e cadastro. |
| `js/data.js` | Dados demonstrativos iniciais, opções de campos e contas demo. |
| `js/utils.js` | Escape de HTML, iniciais, etiquetas, toast, auditoria e exportação. |
| `js/layout.js` | Menu lateral, barra superior, modal compartilhado e montagem da página. |
| `js/app.js` | Verifica sessão de demonstração, mostra o perfil e trata navegação/saída. |
| `js/auth.js` | Valida login, cadastro, duplicidade de e-mail e aprovação. |
| `js/crud.js` | Lógica comum de tabelas: cadastrar, editar, pesquisar, filtrar, ativar e exportar. |
| `js/pages/*.js` | Lógica exclusiva de uma tela. |

## Fluxo básico

1. O navegador carrega `index.html` e valida uma conta de demonstração em `js/auth.js`.
2. Após login, o sistema abre `pages/dashboard.html`.
3. Cada página interna carrega os dados (`data.js`), funções utilitárias (`utils.js`), layout (`layout.js`) e sessão (`app.js`).
4. O JavaScript específico da tela preenche apenas as áreas dinâmicas definidas no HTML.
5. Alterações de demonstração são salvas no armazenamento local do navegador.
