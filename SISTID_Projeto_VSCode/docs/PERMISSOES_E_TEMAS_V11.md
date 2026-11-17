# SISTID – Perfis detalhados e modo claro/noturno (v11)

## Como gerenciar permissões
1. Entre com o perfil administrativo demonstrativo e abra **Perfis e permissões**.
2. Use o filtro de módulo (1 a 8) ou a busca por função.
3. Em cada cartão, altere os interruptores de acesso e de operações específicas.
4. O estado de cada permissão é salvo automaticamente no `localStorage` deste navegador e registrado no histórico local de alterações.
5. Os perfis cadastrados antes desta versão recebem um conjunto inicial de direitos granulares, apenas uma vez e somente quando o perfil mantém autorização para entrar no módulo. Alterações feitas depois são preservadas.
6. Perfis personalizados iniciam com a permissão de entrada do módulo, e seus direitos operacionais podem ser configurados manualmente.
7. O Gestor do Programa pertence ao Módulo 1 mas também aparece no filtro do Módulo 5, por compartilhar essa atribuição.

**Atenção:** os direitos específicos dos módulos 2–8 são uma proposta de contrato de autorização baseada nas descrições dos papéis. Os aplicativos externos ainda não os verificam; para segurança real, as equipes precisam definir APIs e validar cada operação no servidor. O Módulo 8 exige confirmação das operações pela equipe responsável. Os dados e senhas continuam locais e não são adequados a uso com dados pessoais reais.

## Tema
Use o botão **Modo noturno / Modo claro** na página de login ou no cabeçalho após entrar. A escolha fica no `localStorage` sob `sistidTheme`. O tema não depende de rede após os arquivos estáticos terem sido armazenados no cache offline; o CSS é carregado por último para vencer estilos antigos.

## Atualização offline
A versão de cache do service worker foi atualizada para `v11`. Publique a pasta inteira pelo mesmo endereço HTTPS e abra online uma vez em cada dispositivo para receber os novos arquivos. `Ctrl+F5` ou atualizar o service worker pode ser necessário; não limpe os dados do site sem antes fazer o backup dos cadastros locais.
