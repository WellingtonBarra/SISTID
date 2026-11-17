# SISTID — Uso offline (protótipo do Módulo 1)

## Antes de sair para as aldeias

1. Hospede o site por **HTTPS** (ex.: GitHub Pages) ou use `http://localhost` para testes no próprio computador.
2. Em cada aparelho que será levado a campo, **abra o endereço do SISTID com internet ao menos uma vez** e aguarde o carregamento.
3. Navegue para **Dados offline** no menu. O cache de tela passa a permitir acesso sem conexão, usando o mesmo endereço, navegador e dispositivo.
4. **Teste antes da viagem**: desligue o Wi-Fi/dados móveis e abra o endereço novamente. O teste deve ser feito no **mesmo aparelho**.
5. A conta de demonstração e os cadastros locais não são compartilhados com outros aparelhos. Planeje a transferência manual dos registros demonstrativos.

> **Importante:** abrir `index.html` diretamente com duplo clique (`file://`) não instala Service Worker. Também não basta usar um servidor local do laptop e depois desligar esse laptop: o celular precisa ter carregado o site previamente por origem HTTPS própria.

## Redirecionamento aos módulos das outras equipes

O Módulo 1 pode encaminhar ao endereço configurado de cada equipe após o login. **Esse encaminhamento não torna automaticamente offline as páginas dos colegas.** Cada equipe precisa disponibilizar o próprio cache, política de dados locais e sincronização. Consulte `REDIRECIONAMENTO_E_PERFIS.md`.

## O que funciona sem internet

- Página de login e formulário de cadastro demonstrativos;
- Visão geral e páginas do Módulo 1 armazenadas no cache;
- Consultas, cadastros e edição na base local do próprio navegador, respeitando a simulação de perfis;
- Exportação dos dados organizacionais para arquivo JSON e importação manual (somente perfis com autorização).

## Cópia e importação

1. Entre com um perfil autorizado e vá a **Dados offline**.
2. Use **Exportar cópia local**. O arquivo JSON inclui somente instituições e comunidades. Não inclui senhas, contas de acesso, usuários, permissões ou registros de segurança.
3. Guarde esse arquivo em local controlado. **O arquivo não é criptografado.**
4. Para importar, use **Importar cópia**. A importação cria registros novos e ignora registros que possuem mesma identificação nominal; não altera os registros existentes automaticamente.
5. Se o navegador for limpo ou o aparelho perdido, dados sem cópia serão perdidos. A importação não cria contas nem resolve versões conflitantes.

## Limitações de segurança

Este aplicativo ainda é um **protótipo acadêmico**. O código original armazena credenciais de teste e informações em `localStorage`, sem autenticação de servidor, criptografia local ou controle de autorização efetivo contra manipulação direta. Não utilize dados pessoais reais, sensíveis ou conhecimento tradicional nesta versão. Para coleta real: definir protocolos e consentimento, autenticação segura, armazenamento criptografado, gestão de aparelhos, sincronização autenticada, controle de versões, backups protegidos e regras de acesso verificadas no servidor.

## Arquivos acrescentados

- `sw.js`: cache das telas e arquivos do aplicativo;
- `manifest.webmanifest`: metadados de instalação;
- `js/offline.js`: registro do Service Worker e indicador de conectividade;
- `pages/offline.html`, `js/pages/offline-page.js`: instruções, cópia e importação de instituições/comunidades;
- `assets/icon-192.png`, `assets/icon-512.png`: ícones para instalação em dispositivos compatíveis.

**Para forçar a instalação de alterações futuras em arquivos estáticos**, atualize a constante `CACHE_VERSION` em `sw.js` ao publicar uma nova versão.
