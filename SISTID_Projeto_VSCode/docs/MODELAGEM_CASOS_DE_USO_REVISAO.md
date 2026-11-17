# SISTID — Módulo 1
## Modelagem revisada de casos de uso e integração dos perfis (2026)

**Natureza:** revisão proposta para validação entre equipes. **Escopo:** somente o Módulo 1 (governança, contas, identidade, cadastros institucionais, comunidades, perfis, permissões, auditoria e entrada nos demais módulos). **Origem:** modelagem original de 15 casos de uso do Módulo 1 e materiais de perfis/casos de uso dos Módulos 2 a 8 enviados pelas equipes.

## 1. Decisão arquitetural

O Módulo 1 autentica o usuário, mantém o cadastro básico e associa uma ou várias **atribuições especializadas por módulo** à mesma identidade. A autenticação deve ocorrer uma vez no SISTID. A autorização é específica por funcionalidade e por módulo. A equipe que implementa cada módulo permanece responsável pelos casos de uso internos e por verificar as permissões específicas sobre os próprios registros.

**Princípio:** administrador do SISTID e administrador do Módulo 8 são papéis diferentes. Ser gestor documental não concede edição de comunidades. Ser liderança comunitária em Formação não equivale automaticamente a representar uma comunidade no UC12 do Módulo 1. Nenhum perfil especializado adquire privilégio administrativo global por similaridade de nome.

O protótipo entregue só demonstra o fluxo em HTML/CSS/JavaScript com `localStorage` e `sessionStorage`. **Não há autorização nem autenticação seguras no servidor**. O backend futuro precisa validar os papéis em todas as requisições, proteger senhas com hash apropriado, rejeitar contas inativas ou pendentes e manter auditoria protegida.

## 2. Catálogo dos perfis recebidos

| Módulo | Atores humanos / perfis relatados | Escopo e cuidados |
|---|---|---|
| 1 — Governança | Visitante, Usuário autenticado (ator geral), Gestor(a) do programa, Administrador(a), Suporte técnico, Representante comunitário e perfil Consulta | Mantém os 15 casos originais e incorpora o vínculo entre identidade e atribuições de outros módulos. |
| 2 — Etnoconhecimento | Membro da comunidade; Agente de campo (agente ambiental) | Foi informado que são **três perfis**, mas a descrição fornecida do terceiro não está completa. Os dois identificados foram cadastrados; o terceiro permanece a confirmar. |
| 3 — Formação | Gestor pedagógico; Facilitador; Liderança comunitária; Participante indígena; Pessoa que valida certificado | Os processos automáticos dos UC15 e UC18 desse módulo não são perfis de login. Os casos internos continuam com a equipe do Módulo 3. |
| 4 — Pesquisa | Pesquisador; Gestor FUNAI; Liderança Comunitária; Técnico de campo | Fontes oficiais, módulo de governança e demais módulos também aparecem como atores/sistemas externos no diagrama, mas não são perfis humanos adicionais. |
| 5 — Monitoramento | Gestor do Programa | A equipe informou **somente o gestor** como perfil; fontes de dados e serviço de e-mail não são contas humanas. Reutiliza-se o papel Gestor(a) do programa do Módulo 1 como ponto de partida. |
| 6 — Comunicação | Gestor do módulo; Curador; Contribuinte Servidor FUNAI; Contribuinte Membro da Comunidade Indígena | Os contribuintes têm especializações; curadoria, consentimento e publicação permanecem sob regras do Módulo 6. |
| 7 — Repositório | Gestor; Usuário | O diagrama recebido permite consulta e outras operações para ambos, enquanto a organização por categoria pertence exclusivamente ao Gestor. Diferenciados do administrador global. |
| 8 — Base territorial | Técnica; Liderança; Agente; Administração | A equipe pediu **sem login próprio**. O SISTID identifica o perfil e transmite autorização no momento da integração. A equipe do Módulo 8 atualiza o consentimento territorial, enquanto cadastro e validação de comunidades ficam no Módulo 1. |

Os nomes que parecem iguais em módulos diferentes não devem ser fundidos sem decisão das equipes. Uma pessoa pode acumular várias atribuições expressamente concedidas.

## 3. Casos de uso do Módulo 1 — matriz consolidada

| Caso | Nome | Atores | Alteração nesta revisão |
|---|---|---|---|
| UC01 | Solicitar cadastro | Visitante | Permite solicitar perfil especializado, nunca administrador global. |
| UC02 | Fazer login | Usuário autenticado e especializações | Identifica todos os perfis vinculados ao usuário. |
| UC03 | Visualizar visão geral | Usuário autenticado e especializações | Mantém painel administrativo do Módulo 1; não substitui os painéis 2–8. |
| UC04 | Buscar e filtrar registros | Usuário autorizado à listagem | A pesquisa respeita escopo e vínculo da comunidade. |
| UC05 | Gerenciar instituições | Gestor(a) do programa | Mantido; o administrador do Módulo 8 não adquire esta função. |
| UC06 | Gerenciar comunidades indígenas | Gestor(a) do programa | Só o Módulo 1 mantém cadastro básico; nova/alterada fica em análise até UC12. |
| UC07 | Exportar registros em CSV | Gestor(a) do programa, Administrador(a), se tiverem direito de consulta da listagem | Aplica filtros e limita os campos autorizados. |
| UC08 | Aprovar ou recusar cadastro | Administrador(a) global | Aprova perfil solicitado e aplica as regras dos perfis de outros módulos. |
| UC09 | Gerenciar usuários | Administrador(a) global | Permite ver/atribuir função principal e atribuições adicionais. |
| UC10 | Gerenciar perfis e permissões | Administrador(a) global | Permissões do Módulo 1 e autorização de entrada separada por módulo. |
| UC11 | Consultar registro de atividades | Administrador(a) global, Suporte técnico | Mantido como histórico administrativo. |
| UC12 | Validar cadastro de comunidade | Representante comunitário **vinculado** à comunidade | Não equivale a qualquer liderança de outros módulos. |
| UC13 | Registro de segurança | Processo automático de UC08 e UC10 (e UC16) | Inclui atribuição e revogação de papéis. |
| UC14 | Conceder perfil diferente do solicitado | Administrador(a), extensão de UC08 | Só ocorre após análise de solicitação; não é autoconcessão. |
| UC15 | Solicitar correção de dados | Representante vinculado, extensão de UC12 | Comunidade segue em análise até correção e validação. |
| **UC16 (proposto)** | **Vincular/revogar perfis especializados por módulo** | Administrador(a) global | Uma identidade pode acumular atribuições de vários módulos. |
| **UC17 (proposto)** | **Consultar catálogo de módulos** | Usuário autenticado | Lista os módulos e sinaliza quais podem ser acessados. |
| **UC18 (proposto)** | **Acessar módulo autorizado** | Usuário autenticado com autorização para o módulo | Verifica permissão e encaminha à interface integrada quando disponível. |

## 4. Complementação do diagrama de casos de uso

![Diagrama suplementar UC16–UC18](DIAGRAMA_INTEGRACAO.png)

Os UC01–UC15 continuam representados pelo diagrama original. Esta figura mostra apenas os **novos casos de integração** e a relação com o registro de segurança; os usuários e módulos externos não viram administradores do SISTID.

## 5. Especificação dos casos de uso (revisada)

### UC01 — Solicitar cadastro
**Ator:** Visitante. **Pré-condição:** não autenticado. **Fluxo:** acessar formulário; informar nome, e-mail, senha e confirmação, vínculo e perfil solicitado; validar campos e e-mail; registrar solicitação **Em análise**; informar que aguarda decisão administrativa. **Exceções:** senha com menos de oito caracteres, confirmação distinta, e-mail já cadastrado e dados obrigatórios ausentes impedem o envio. Perfil administrador global não está disponível para solicitação. **Pós-condição:** conta bloqueada até aprovação. **Observação:** a atribuição solicitada não é uma autorização automática.

### UC02 — Fazer login
**Ator:** Usuário autenticável (inclui todos os perfis dos módulos). **Pré-condição:** conta aprovada e ativa. **Fluxo:** usuário informa credenciais; serviço valida; consulta a identidade e atribuições vinculadas; abre visão geral com menu de módulos e funções autorizados. **Exceções:** senha incorreta, conta pendente, recusada ou inativa — acesso recusado sem exibir recursos protegidos. **Pós-condição:** sessão autenticada. **Segurança:** o backend deve decidir a autorização, não o menu visual.

### UC03 — Visualizar visão geral
**Ator:** Usuário autenticado. **Fluxo:** exibir quantitativos institucionais, comunidades, usuários e perfis, além de cadastros e atividades recentes **segundo a visibilidade do usuário**. **Pós-condição:** panorama administrativo. **Limite:** indicadores de políticas públicas, formações e pesquisas continuam nos Módulos 5, 3 e 4, respectivamente.

### UC04 — Buscar e filtrar registros
**Ator:** Usuário que possua permissão de consulta à listagem. **Fluxo:** abrir uma listagem, definir texto e situação, retornar registros autorizados; permitir limpar o filtro. **Exceções:** sem resultados, apresentar aviso; sem direito de consulta, impedir acesso à listagem. **Pós-condição:** resultados compatíveis com o filtro e autorização.

### UC05 — Gerenciar instituições
**Ator:** Gestor(a) do programa. **Pré-condição:** permissão de gerenciar instituições. **Fluxo:** cadastrar, editar ou inativar/remover registro conforme regra aprovada, validando nome, tipo e situação; confirmar ação. **Pós-condição:** cadastro institucional atualizado. **Limite:** não concede automaticamente gestão documental, pesquisa ou contas.

### UC06 — Gerenciar comunidades indígenas
**Ator:** Gestor(a) do programa. **Fluxo:** registrar nome, referência territorial e representação responsável; criar comunidade **Em análise**, vinculando representante autorizado; corrigir dados solicitados; enviar novamente à validação (UC12). **Exceções:** campos inválidos ou representação ausente/sem vínculo — não liberar aprovação comunitária. **Pós-condição:** dados cadastrais mantidos no Módulo 1. **Limite:** consentimento e imagens territoriais continuam com o Módulo 8.

### UC07 — Exportar registros em CSV
**Atores:** Gestor(a) do programa e Administrador(a) global, conforme leitura permitida. **Fluxo:** aplicar filtros à listagem, selecionar exportação, gerar CSV apenas com colunas e linhas visíveis àquele perfil. **Exceções:** sem dados ou permissão, não gerar exportação. **Pós-condição:** arquivo CSV disponibilizado.

### UC08 — Aprovar ou recusar cadastro
**Ator:** Administrador(a) global. **Pré-condição:** solicitação pendente. **Fluxo:** consultar dados e perfil solicitado; aprovar ou recusar; ao aprovar, vincular atribuição autorizada (UC14 se diferente); gravar histórico (UC13). **Pós-condição:** conta ativa ou recusada, com decisão auditada. **Regra:** administrador de um módulo não pode realizar esta operação global.

### UC09 — Gerenciar usuários
**Ator:** Administrador(a) global. **Fluxo:** cadastrar registro administrativo, consultar, editar vínculo, inativar, manter perfil principal e atribuições adicionais (UC16). **Exceções:** e-mail duplicado ou campos inválidos. **Pós-condição:** cadastro e acessos consistentes. **Regra:** cadastro administrativo sem credencial de acesso não deve permitir login até ativação segura.

### UC10 — Gerenciar perfis e permissões
**Ator:** Administrador(a) global. **Fluxo:** listar perfis por módulo, criar perfil, configurar permissão do Módulo 1 e entrada em módulos, salvar e registrar alteração (UC13). **Exceções:** não é permitido deixar o sistema sem um perfil responsável por administrar permissões. **Pós-condição:** política de perfis atualizada. **Regra:** operações internas dos Módulos 2–8 são responsabilidade das equipes correspondentes.

### UC11 — Consultar registro de atividades
**Atores:** Administrador(a) global, Suporte técnico. **Fluxo:** ordenar eventos por data, buscar ação e responsável, consultar categoria e horário. **Exceções:** nenhuma correspondência, exibir estado vazio. **Pós-condição:** histórico consultado. **Regra:** usuários não podem editar nem excluir a trilha de auditoria.

### UC12 — Validar cadastro de comunidade
**Ator:** Representante comunitário autorizado e vinculado ao registro. **Pré-condição:** comunidade Em análise sob responsabilidade do ator. **Fluxo:** consultar dados cadastrais, confirmar correção e validar; sistema altera comunidade para Ativo. **Exceções:** se os dados estiverem incorretos, acionar UC15; se não houver vínculo, negar operação. **Pós-condição:** comunidade ativa somente após validação própria.

### UC13 — Registro de segurança
**Ator:** Processo interno, sem ator humano direto. **Gatilhos:** UC08, UC10 e UC16. **Fluxo:** registrar responsável, operação, data, horário e categoria; vincular ao registro afetado; confirmar gravação. **Exceção:** falha de gravação impede a conclusão de alteração privilegiada em produção. **Pós-condição:** evento auditável e protegido.

### UC14 — Conceder perfil diferente do solicitado
**Ator:** Administrador(a) global. **Relação:** `<<extend>>` de UC08. **Fluxo:** no momento da aprovação, selecionar outra atribuição e registrar justificativa/decisão conforme política administrativa. **Pós-condição:** perfil efetivamente concedido vinculado à conta.

### UC15 — Solicitar correção de dados
**Ator:** Representante comunitário vinculado. **Relação:** `<<extend>>` de UC12. **Fluxo:** apontar erro em dados cadastrais, informar correção necessária e registrar solicitação; gestor recebe pendência. **Pós-condição:** comunidade continua Em análise até correção e confirmação.

### UC16 — Vincular ou revogar perfis especializados por módulo (NOVO)
**Ator:** Administrador(a) global. **Pré-condição:** usuário existente e perfil de módulo cadastrado; administrador autorizado. **Fluxo:** abrir cadastro do usuário; selecionar uma ou mais atribuições específicas (ex.: Facilitador do M3 + Curador do M6); conferir módulo e justificativa, salvar; registrar concessões e revogações (UC13). **Exceções:** perfil inexistente, ausência de privilégio, tentativa de autoconcessão ou de escalonamento de privilégio — rejeitar. **Pós-condição:** o usuário tem somente as novas atribuições expressamente concedidas. **Relações:** especializa UC09/UC10 e inclui UC13.

### UC17 — Consultar catálogo de módulos (NOVO)
**Ator:** Usuário autenticado. **Pré-condição:** sessão ativa. **Fluxo:** acessar “Módulos do SISTID”; visualizar Módulos 1 a 8, finalidade, situação de integração e se o próprio usuário tem autorização. **Exceções:** módulo não integrado aparece como pendente, sem simular uma tela inexistente. **Pós-condição:** usuário compreende o que pode acessar. **Relação:** pode anteceder UC18.

### UC18 — Acessar módulo autorizado (NOVO)
**Ator:** Usuário autenticado com permissão específica. **Pré-condições:** conta ativa; autorização para o módulo; interface integrada disponível. **Fluxo:** escolher módulo, verificar autorização no servidor, encaminhar contexto autenticado à interface correspondente, sem exigir novo login. **Exceções:** falta de permissão -> negar acesso; integração indisponível -> informar pendência sem simular redirecionamento; sessão expirada -> solicitar autenticação. **Pós-condição:** entra apenas no módulo autorizado. **Responsabilidade:** o Módulo 1 controla identidade e acesso; cada módulo verifica operações internas e seus próprios dados.

## 6. Contratos mínimos com os demais módulos

1. **Identidade:** identificador único do usuário e situação ativa/aprovada.
2. **Atribuições:** lista de perfis com identificação de módulo, e respectivas permissões de acesso concedidas pela administração.
3. **Proteção:** sessão validada pelo backend; não confiar em `localStorage`, `sessionStorage` ou ocultação de botões como proteção.
4. **Comunidades:** Módulo 1 fornece identificador e situação cadastral da comunidade, além de representante vinculado; Módulo 8 cuida do consentimento territorial de sua operação, sem editar o cadastro-base indevidamente.
5. **Separação de dados:** o Módulo 1 não mantém pesquisas, formação, acervo, indicadores, arquivos ou imagens que pertençam aos demais módulos.
6. **Integração de telas:** módulos 2–8 ainda devem disponibilizar URLs/rotas reais; até então o catálogo mostra “Integração pendente”.

## 7. Pendências que devem ser confirmadas entre equipes

- Módulo 2: nome e permissões do **terceiro perfil** citado, mas não detalhado no material recebido.
- Módulo 3: vínculo entre “Pessoa que valida certificado” e eventual autoridade certificadora, sem assumir que seja administrador global.
- Módulo 4: origem e formato da troca de permissões entre serviço do Módulo 1 e verificação interna (UC13 do M4).
- Módulo 7: confirmar se o ator genérico “Usuário” deve poder cadastrar e versionar documentos, como indica o diagrama, ou se haverá restrições extras.
- Módulo 8: detalhar operações internas das quatro funções e a interface de consentimento; não duplicar UC06/UC12 do Módulo 1.
- Todos: rotas ou APIs reais de cada módulo e regras de decisão da coordenação sobre quem concede os perfis.

## 8. Situação do protótipo entregue

**Implementado para demonstração:** catálogo de 26 perfis identificados, seletor de perfil no cadastro, aprovação administrativa, atribuições adicionais em usuários, simulação de permissões, lista dos oito módulos, indicação de acesso, registros básicos, validação comunitária vinculada e solicitação de correção, trilha de eventos local. **Não implementado como produção:** autenticação segura, hashing de senhas, backend, banco compartilhado, integração real com os módulos 2–8, protocolos FPIC ou proteção contra alteração direta do armazenamento do navegador.

**Origem documental:** “SISTID — 5. A modelagem do sistema (casos de uso).pdf” (UC01–UC15), imagens dos Módulos 3, 4, 5, 6 e 7 e texto do arquivo “infos dos outros módulos”. A presente revisão é uma **proposta de integração**, não uma confirmação de aceite das outras equipes.
