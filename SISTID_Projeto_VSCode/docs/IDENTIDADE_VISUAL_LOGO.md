# Nova identidade visual do SISTID

A versão foi reconstruída usando **a imagem original enviada**, preservando as cores e o desenho.

- Identidade principal: azul-marinho `#0b1731`, azul `#114fa4`, amarelo `#f4bf20`, vermelho `#ca2737` e laranja `#f06b24`.
- Emblema: recorte da marca oficial, sem alteração na ilustração.
- Arquivos: `assets/sistid-marca-oficial.png` e `assets/sistid-emblema.png`.
- Folha de estilos aplicada por último em todas as páginas: `css/identidade-sistid.css`.
- O HTML do login e a marca da barra lateral foram alterados apenas para mostrar a identidade oficial.
- Os arquivos de lógica (login, criação e exclusão de usuários, perfis, redirecionamento e dados offline) permaneceram sem alterações.
- Cache PWA atualizado para `sistid-static-v8-marca-oficial-20261114` e inclui as novas imagens e CSS.

## Para ver a atualização corretamente

1. Substitua **a pasta inteira** do projeto antigo pelos arquivos deste ZIP. Não misture versões.
2. Abra `index.html` com um servidor local (ex.: Live Server) ou publique via HTTPS.
3. Se o navegador persistir na versão anterior, feche e reabra a aba com conexão, e faça uma recarga forçada (Ctrl+F5).
4. Se o site foi instalado como PWA, abra-o conectado para atualizar o service worker antes do próximo uso offline.

O funcionamento offline e o armazenamento de dados continuam os do protótipo original; **não** há login seguro de produção nem sincronização entre aparelhos.
