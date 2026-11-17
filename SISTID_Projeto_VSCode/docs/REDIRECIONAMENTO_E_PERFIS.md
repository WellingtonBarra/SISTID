# SISTID — Perfis, exclusão e redirecionamento por módulo

## Onde configurar

1. Entre com a conta administrativa de demonstração (`admin@sistid.demo` / `sistid123`). **Use apenas para testes, jamais para dados reais.**
2. Abra **Módulos do SISTID**. Na seção **Configurar os destinos dos módulos**, indique o endereço que cada equipe fornecer para os módulos 2 a 8.
3. Utilize URL **HTTPS** de preferência, como `https://site-da-equipe.example/modulo3/`, ou um **caminho relativo** sob a mesma hospedagem, como `modulos/formacao/index.html`.
4. Clique em **Salvar destinos**. Essas configurações são armazenadas somente **neste navegador**; não se propagam para outros dispositivos.
5. **Para que todos os aparelhos usem os mesmos destinos**, preencha o objeto `DEPLOYED_MODULE_URLS` no arquivo `js/module-routing.js`, publique esse arquivo na hospedagem e altere `CACHE_VERSION` em `sw.js`. Os endereços salvos localmente pela página de administração prevalecem sobre os publicados; use **Restaurar destinos publicados** na página Módulos do SISTID para descartar os ajustes locais e aceitar os novos padrões.
6. O painel administrativo de destinos é apenas uma forma de pré-visualização. Na produção, o compartilhamento das configurações deverá ser feito no servidor.
7. A equipe de cada módulo deve entregar uma URL real e implementar sua própria interface. Não foram criadas telas fictícias para as equipes.

## Como o login encaminha o usuário

- O formulário de cadastro solicita um perfil. A equipe administradora precisa aprovar o pedido no Módulo 1.
- Ao entrar, o site identifica os perfis **atribuídos** ao usuário.
- **Um só módulo associado:** o acesso é direcionado à página de entrada daquele módulo, quando houver URL configurada. Caso contrário, abre o catálogo de módulos com o aviso **Aguardando endereço**.
- **Perfis de mais de um módulo:** abre o catálogo **Módulos do SISTID**, permitindo ao usuário escolher um dos módulos autorizados.
- **Perfil do Módulo 1:** direciona para o painel do Módulo 1. Uma permissão extra de consultar outro módulo não muda o módulo principal por si só.
- O usuário não pode abrir links não autorizados através dos botões do protótipo. **Essa verificação é apenas local** e NÃO substitui autorização no servidor de cada módulo.

## Excluir perfis

- Abra **Perfis e permissões**, localize o perfil e clique em **Excluir perfil**.
- A exclusão requer confirmação e registra auditoria local.
- Não é possível excluir o **Administrador(a) do sistema** nem um perfil vinculado a contas (inclusive pendentes, inativas ou de demonstração). Primeiro troque/remova as atribuições na página **Usuários**.
- Os perfis existentes que não estejam vinculados a ninguém também podem ser excluídos; a exclusão persiste ao recarregar.
- Novos perfis dos módulos 2–8 recebem o direito demonstrativo `module:N` ao serem criados. O administrador pode revogar esse direito na própria tela de permissões.

## Integração real com os projetos dos colegas

**A URL faz o redirecionamento, mas não equivale a login único seguro.** O protótipo usa `localStorage` e `sessionStorage`, que não transferem sessões entre domínios diferentes. As equipes ainda precisam coordenar:

- identidade comum (servidor de autenticação, sessão e/ou OAuth/OIDC), com login e status aprovados;
- verificação de permissões **no servidor de cada módulo** — jamais confiar somente em campos do navegador;
- rotas oficiais, credenciais/tokens protegidos (nunca na URL), política de expiração e logout;
- política offline própria de cada módulo, armazenamento seguro, sincronização e cópias de segurança.

O Módulo 1 **não desenvolve** formação, monitoramento, acervo, pesquisas nem imagens territoriais: apenas identifica, atribui perfis e indica o endereço de entrada. Os módulos externos por HTTPS não são armazenados no cache offline deste ZIP.

## Observação sobre uso offline

As URLs e os perfis deste protótipo são persistidos **por navegador e aparelho**. Um aparelho precisa ter recebido as URLs e arquivos enquanto conectado antes do uso offline; mesmo assim, páginas externas de outras equipes podem não funcionar sem internet até implementarem cache/sincronização próprios. Não utilize dados pessoais reais nesta versão acadêmica.
