# Testes rápidos de integração de login

1. Execute o site por HTTPS ou `http://localhost` (não abra `index.html` por `file://` para testar offline).
2. Faça login como `admin@sistid.demo` / `sistid123`. Abra **Módulos do SISTID** e defina uma URL para um módulo, por exemplo um endereço de teste controlado pela equipe.
3. Entre em **Perfis e permissões** e crie um papel no módulo escolhido. Ele já recebe direito de entrada no módulo correspondente. Confirme a exclusão e verifique que o novo papel desaparece. Crie novamente.
4. Solicite uma conta com esse perfil, e aprove-a na página **Usuários**. Saia e entre com a nova conta: ela vai ao destino configurado.
5. Se apagar o endereço do destino e entrar novamente, abrirá **Módulos do SISTID**, com indicação de integração pendente.
6. Atribua ao mesmo usuário papéis de módulos diferentes (em **Usuários**) e entre de novo: aparecerá a escolha de módulos.
7. Tente excluir um perfil atribuído a uma conta: deve ser recusado. O perfil de administrador principal também não pode ser excluído.
8. Teste offline com o mesmo navegador e aparelho após abrir as páginas previamente conectado. **Links de módulos externos não ficam disponíveis offline automaticamente.**

A configuração das URLs, perfis e cadastros é local deste navegador. Para compartilhar essas decisões com a equipe e autenticar usuários reais em múltiplas aplicações é necessário um servidor central e integração segura.

## Excluir usuários cadastrados

1. Entre como administrador e abra **Usuários**. Na coluna **Ações** clique em **Excluir** no usuário criado pelo formulário ou na administração.
2. Confirme a exclusão. O usuário desaparece da lista e, se havia solicitado conta pelo cadastro público, os dados de autenticação demonstrativos vinculados são removidos também.
3. Tente fazer login com essa conta excluída: o protótipo deve recusar. Uma nova solicitação com o mesmo e-mail passa a ser permitida.
4. Contas técnicas demonstrativas e a conta atualmente autenticada são protegidas contra exclusão.
5. A exclusão é local ao navegador/aparelho. Ela não revoga contas em aplicativos externos dos outros módulos; isso só poderá ser feito após integração com um servidor de identidade.
