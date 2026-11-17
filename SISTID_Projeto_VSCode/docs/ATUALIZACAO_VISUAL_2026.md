# SISTID — Renovação visual (novembro de 2026)

Esta entrega **muda apenas a aparência** do projeto e atualiza a versão do cache offline para que o visual novo chegue aos aparelhos que já abriram o sistema.

## O que mudou

- Interface geral: paleta em verde profundo com detalhes dourados, tipografia e espaçamento aprimorados.
- Navegação: barra lateral, identificação de sessão, barra superior e botões redesenhados.
- Visão geral: indicadores e cartões com hierarquia visual mais clara.
- Listagens: pesquisa, filtros, tabelas e ações com aparência mais limpa.
- Cadastro e login: apresentação, campos, seções e mensagens redesenhados.
- Perfis, módulos e dados offline: cartões, formulários e telas mais consistentes.
- Responsividade: ajustes para celulares e tablets, incluindo menu, tabelas e formulários.
- Foco por teclado e preferência por movimento reduzido mantidos.

## O que não mudou

Todos os arquivos `.js` (exceto a string de versão de cache em `sw.js`) e todos os arquivos `.html` foram preservados exatamente. Portanto, **não foram alterados**: contas, permissões, criação/exclusão de perfis e usuários, validações, login, escolha ou redirecionamento para módulos, armazenamento local ou exportação/importação.

## Arquivos alterados

- `css/styles.css`: camada de refinamento visual para o sistema.
- `css/auth.css`: camada de refinamento do login e do cadastro.
- `sw.js`: **somente o valor de `CACHE_VERSION`** foi atualizado para os novos estilos serem baixados na próxima atualização do aplicativo.

## Aplicação da versão

Publique o conteúdo do ZIP sobre o projeto atual, mantendo a estrutura de pastas. Caso a versão antiga continue aparecendo após a publicação, atualize a página com a rede disponível para instalar a nova versão de cache. A capacidade offline segue sujeita às limitações descritas em `docs/USO_OFFLINE.md`.

As cores e o desenho são criados apenas em CSS; nenhuma fonte externa é necessária para a interface funcionar desconectada.
