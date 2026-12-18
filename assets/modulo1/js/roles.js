/* Perfis recebidos das equipes. Somente protótipo local; RBAC de produção exige backend. */
(function () {
  "use strict";
  const S = window.SISTID = window.SISTID || {};
  S.MODULES = [
    {id:1, title:"Governança institucional e intercultural", short:"Governança", description:"Cadastro institucional, terras indígenas, aldeias e usuários, perfis, acesso e rastreabilidade.", status:"Integrado"},
    {id:2, title:"Etnoconhecimento ecológico, econômico, socioterritorial, governança, políticas públicas e controle social", short:"Etnoconhecimento", description:"Submódulos 2.1 a 2.7: registros ambientais, econômicos, sociais, territoriais, de governança e participação.", status:"Integrado"},
    {id:3, title:"Formação, construção pedagógica e gestão dos percursos formativos", short:"Formação", description:"Cursos, trilhas, materiais didáticos, participantes, avaliações e certificados.", status:"Integrado"},
    {id:4, title:"Pesquisa, produção do conhecimento e gestão de dados", short:"Pesquisa e dados", description:"Pesquisas, indicadores, bases, coleta, integração e validação comunitária.", status:"Integrado"},
    {id:5, title:"Monitoramento e avaliação do programa e das políticas públicas", short:"Monitoramento", description:"Painéis, indicadores, metas, alertas e relatórios gerenciais.", status:"Integrado"},
    {id:6, title:"Comunicação, memória e gestão do conhecimento", short:"Comunicação", description:"Comunicados, acervo, contribuição e curadoria com controle de sensibilidade e consentimento.", status:"Integrado"},
    {id:7, title:"Gestão documental e repositório institucional", short:"Repositório", description:"Documentos, organização por categoria, versões, pesquisa e consulta autorizada.", status:"Integrado"},
    {id:8, title:"Base territorial / laboratório de imagens territoriais indígenas", short:"Laboratório de imagens", description:"Mapas, catálogo de imagens, comparação temporal, auditoria, uso offline e base territorial. Acesso conforme os quatro perfis do módulo.", status:"Integrado"}
  ];
  const modulePermission = n => `module:${n}`;
  const base = ["dashboard:view"];
  const defs = [
    {key:"admin", label:"Administrador(a) do sistema", module:1, description:"Aprova cadastros, gerencia contas e permissões; administração não equivale a autorização irrestrita nos outros módulos.", initials:"AD", permissions:[...base,"institutions:read","communities:read","users:read","users:manage","access:manage","audit:read","export:data"]},
    {key:"gestor", label:"Gestor(a) do programa", module:1, description:"Mantém instituições e terras indígenas, analisa solicitações de acesso e também atua na gestão do Módulo 5.", initials:"GP", permissions:[...base,"institutions:read","institutions:write","communities:read","communities:write","users:review","notifications:read","export:data",modulePermission(5)]},
    {key:"coord_geral", label:"Coordenador(a) geral do programa", module:1, description:"Instância superior de governança e administrador supremo do programa: mantém a macroestrutura, valida decisões finais e coordena os responsáveis dos módulos.", initials:"CG", permissions:[...base,"institutions:read","institutions:write","communities:read","communities:write","users:read","users:manage","users:review","access:manage","audit:read","export:data"]},
    {key:"coord_modulo", label:"Coordenador(a) da macroestrutura — Módulo 1", module:1, description:"Administra a macroestrutura do Módulo 1 e realiza a primeira análise das solicitações sob sua responsabilidade.", initials:"CM", permissions:[...base,"institutions:read","institutions:write","communities:read","communities:write","users:read","users:review","audit:read"]},
    {key:"fiscal_geral", label:"Fiscal geral", module:1, description:"Registra notificações e encaminha ocorrências ao gestor, sem alterar cadastros ou conceder acessos.", initials:"FG", permissions:[...base,"notifications:create"]},
    {key:"comunidade", label:"Articulador indígena", module:1, description:"Consulta o conteúdo autorizado de Terras Indígenas e aldeias vinculadas; pode validar ou solicitar correção apenas do território ao qual está associado.", initials:"AI", permissions:[...base,"communities:read","communities:validate"]},
    {key:"suporte", label:"Suporte técnico", module:1, description:"Consulta atividades de auditoria para apoio técnico, sem administrar permissões.", initials:"ST", permissions:[...base,"audit:read"]},
    {key:"consulta", label:"Usuário(a) de consulta", module:1, description:"Consulta registros organizacionais autorizados, sem editar.", initials:"CO", permissions:[...base,"institutions:read","communities:read"]},
    {key:"visitante", label:"Visitante", module:1, description:"Acesso público demonstrativo e somente leitura, sem cadastro ou dados pessoais.", initials:"VI", permissions:[...base,"communities:public"]},
    {key:"m2_membro", label:"Membro da comunidade", module:2, description:"Consulta 2.1–2.7; registra ocorrências, reuniões, demandas e consultas; atualiza os próprios registros não finalizados; envia feedback e sincroniza.", initials:"MC", permissions:[...base,modulePermission(2)]},
    {key:"m2_agente", label:"Agente de campo / ambiental", module:2, description:"Consulta 2.1–2.7; cadastra áreas, unidades produtivas, equipamentos, ações e rotas; atualiza os próprios registros não finalizados e sincroniza.", initials:"AC", permissions:[...base,modulePermission(2)]},
    {key:"m2_analista", label:"Analista FUNAI", module:2, description:"Indicadores e políticas públicas no Módulo 2.", initials:"AF", permissions:[...base,modulePermission(2)]},
    {key:"m3_gestor", label:"Gestor pedagógico", module:3, description:"Cursos, status, trilhas, turmas e relatórios de formação.", initials:"GP", permissions:[...base,modulePermission(3)]},
    {key:"m3_facilitador", label:"Facilitador", module:3, description:"Registra presença e avaliações, acompanha e conclui percursos.", initials:"FA", permissions:[...base,modulePermission(3)]},
    {key:"m3_lideranca", label:"Liderança comunitária — Formação", module:3, description:"Registra ou revoga consentimento comunitário para materiais didáticos.", initials:"LC", permissions:[...base,modulePermission(3)]},
    {key:"m3_participante", label:"Participante indígena", module:3, description:"Participa do percurso formativo e recebe notificações pertinentes.", initials:"PI", permissions:[...base,modulePermission(3)]},
    {key:"m3_certificador", label:"Pessoa que valida certificado", module:3, description:"Emite e valida certificado conforme a regra do Módulo 3.", initials:"VC", permissions:[...base,modulePermission(3)]},
    {key:"m3_admin", label:"Administrador do SISTID — Formação", module:3, description:"Administração interna demonstrativa de Formação, sem acesso à administração global.", initials:"AS", permissions:[...base,modulePermission(3)]},
    {key:"m4_pesquisador", label:"Pesquisador", module:4, description:"Gerencia pesquisas, indicadores e bases, conforme permissões do módulo.", initials:"PE", permissions:[...base,modulePermission(4)]},
    {key:"m4_gestor_funai", label:"Gestor FUNAI — Pesquisa", module:4, description:"Consulta indicadores e valida dados comunitários conforme regras do Módulo 4.", initials:"GF", permissions:[...base,modulePermission(4)]},
    {key:"m4_lideranca", label:"Liderança comunitária — Pesquisa", module:4, description:"Participa da validação e resolução de conflitos de dados comunitários.", initials:"LC", permissions:[...base,modulePermission(4)]},
    {key:"m4_tecnico", label:"Técnico de campo — Pesquisa", module:4, description:"Coleta dados em campo e sincroniza as coletas.", initials:"TC", permissions:[...base,modulePermission(4)]},
    {key:"m4_admin", label:"Administrador — Pesquisa e Dados", module:4, description:"Administra fontes e recursos internos do Módulo 4; não concede administração global.", initials:"AD", permissions:[...base,modulePermission(4)]},
    {key:"m5_lideranca", label:"Liderança Indígena — Monitoramento", module:5, description:"Consulta a visão geral do monitoramento, com recorte territorial autorizado; não administra indicadores nem relatórios.", initials:"LI", permissions:[...base,modulePermission(5),"m5:painel"]},
    {key:"m6_servidor", label:"Servidor FUNAI — Contribuinte", module:6, description:"Submete conteúdo socioterritorial para curadoria.", initials:"SF", permissions:[...base,modulePermission(6)]},
    {key:"m6_comunidade", label:"Membro da comunidade — Contribuinte", module:6, description:"Contribui com relatos e conhecimentos; concede ou nega consentimento FPIC.", initials:"MC", permissions:[...base,modulePermission(6)]},
    {key:"m6_curador", label:"Curador", module:6, description:"Analisa sensibilidade, valida e aprova conteúdos antes de publicar.", initials:"CU", permissions:[...base,modulePermission(6)]},
    {key:"m6_gestor", label:"Gestor do módulo — Comunicação", module:6, description:"Publica comunicados, administra acervo e restrições e gerencia ciclo dos conteúdos.", initials:"GC", permissions:[...base,modulePermission(6)]},
    {key:"m7_gestor", label:"Gestor documental", module:7, description:"Cadastra, organiza, versiona e consulta documentos, inclusive categorias.", initials:"GD", permissions:[...base,modulePermission(7)]},
    {key:"m7_usuario", label:"Usuário — Repositório", module:7, description:"Cadastra, versiona e consulta documentos conforme o diagrama recebido.", initials:"UR", permissions:[...base,modulePermission(7)]},
    {key:"m8_tecnica", label:"Equipe técnica — Laboratório de imagens", module:8, description:"Cadastra, edita e processa imagens; consulta todos os níveis de acesso.", initials:"TE", permissions:[...base,modulePermission(8)]},
    {key:"m8_lideranca", label:"Usuário indígena autorizado — Laboratório de imagens", module:8, description:"Consulta imagens públicas e restritas à comunidade, com localização aproximada nos locais sensíveis.", initials:"LI", permissions:[...base,modulePermission(8)]},
    {key:"m8_pesquisador", label:"Pesquisador — Laboratório de imagens", module:8, description:"Consulta imagens públicas e locais sensíveis com localização aproximada; não altera registros.", initials:"PE", permissions:[...base,modulePermission(8)]},
    {key:"m8_admin", label:"Gestor — Laboratório de imagens", module:8, description:"Cadastra e edita registros, decide sobre alertas e consulta todos os níveis de acesso.", initials:"AT", permissions:[...base,modulePermission(8)]}
  ];
  // Catálogo granular proposto para a integração: módulos 2–8 ainda precisam
  // validar e aplicar estas permissões nos respectivos serviços/servidores.
  S.MODULE_RIGHTS = {
    2: [
      ["m2:consultar", "Consultar registros de etnoconhecimento"],
      ["m2:ocorrencias", "Registrar ocorrências e demandas comunitárias"],
      ["m2:ambiental", "Cadastrar informações ambientais"],
      ["m2:economico", "Cadastrar informações de produção e economia"],
      ["m2:socioterritorial", "Registrar informações socioterritoriais"],
      ["m2:acoes", "Registrar ações, reuniões e participação"],
      ["m2:editar_proprios", "Editar registros próprios não finalizados"],
      ["m2:feedback", "Enviar observações e feedback"],
      ["m2:sincronizar", "Sincronizar registros de campo"]
    ],
    3: [
      ["m3:consultar", "Consultar cursos e formações"],
      ["m3:gerir_cursos", "Criar e administrar cursos, turmas e trilhas"],
      ["m3:inscricoes", "Inscrever e organizar participantes"],
      ["m3:materiais", "Gerenciar materiais didáticos"],
      ["m3:frequencia", "Registrar presença e frequência"],
      ["m3:avaliacoes", "Registrar avaliações e conceitos"],
      ["m3:concluir", "Concluir percursos formativos"],
      ["m3:certificados", "Emitir ou validar certificados"],
      ["m3:consentimento", "Registrar ou revogar consentimento de materiais"],
      ["m3:relatorios", "Consultar relatórios de formação"]
    ],
    4: [
      ["m4:consultar", "Consultar pesquisas e indicadores"],
      ["m4:pesquisas", "Cadastrar e administrar pesquisas"],
      ["m4:coleta", "Registrar coleta de dados em campo"],
      ["m4:bases", "Organizar e integrar bases de dados"],
      ["m4:indicadores", "Gerenciar indicadores e análises"],
      ["m4:validar", "Validar dados com a comunidade"],
      ["m4:conflitos", "Analisar divergências de dados"],
      ["m4:sincronizar", "Sincronizar coletas de campo"]
    ],
    5: [
      ["m5:painel", "Consultar painéis e indicadores"],
      ["m5:indicadores", "Atualizar indicadores"],
      ["m5:metas", "Acompanhar metas e resultados"],
      ["m5:alertas", "Analisar alertas de monitoramento"],
      ["m5:relatorios", "Emitir relatórios de acompanhamento"]
    ],
    6: [
      ["m6:consultar", "Consultar comunicações e acervo"],
      ["m6:contribuir", "Enviar relatos e conteúdos para curadoria"],
      ["m6:consentimento", "Registrar consentimento sobre conteúdos"],
      ["m6:curadoria", "Revisar sensibilidade e qualidade do conteúdo"],
      ["m6:aprovar", "Aprovar ou devolver conteúdo"],
      ["m6:publicar", "Publicar comunicados e notícias"],
      ["m6:acervo", "Organizar e administrar acervo digital"],
      ["m6:restricoes", "Gerenciar restrições e visibilidade de conteúdo"]
    ],
    7: [
      ["m7:consultar", "Consultar e pesquisar documentos"],
      ["m7:cadastrar", "Cadastrar documentos"],
      ["m7:editar", "Editar informações documentais"],
      ["m7:versoes", "Registrar e consultar versões"],
      ["m7:categorias", "Organizar categorias e repositórios"],
      ["m7:excluir", "Excluir registros documentais autorizados"]
    ],
    8: [
      ["m8:consultar", "Consultar imagens e dados territoriais"],
      ["m8:imagens", "Cadastrar imagens territoriais"],
      ["m8:metadados", "Organizar metadados territoriais"],
      ["m8:monitoramento", "Acompanhar séries temporais"],
      ["m8:cartografia", "Gerar visualizações cartográficas"],
      ["m8:consentimento", "Registrar validação de consentimento territorial"],
      ["m8:administrar", "Administrar acervo territorial"]
    ]
  };
  // Valores iniciais sugeridos a partir das descrições dos perfis recebidos.
  // São editáveis pelo administrador e NÃO alteram permissões dos colegas automaticamente.
  S.ROLE_GRANULAR_DEFAULTS = {
    gestor:["m5:painel","m5:indicadores","m5:metas","m5:alertas","m5:relatorios"],
    m5_lideranca:["m5:painel"],
    m2_membro:["m2:consultar","m2:ocorrencias","m2:acoes","m2:editar_proprios","m2:feedback","m2:sincronizar"],
    m2_agente:["m2:consultar","m2:ambiental","m2:economico","m2:socioterritorial","m2:acoes","m2:editar_proprios","m2:sincronizar"],
    m3_gestor:["m3:consultar","m3:gerir_cursos","m3:inscricoes","m3:materiais","m3:relatorios"],
    m3_facilitador:["m3:consultar","m3:inscricoes","m3:materiais","m3:frequencia","m3:avaliacoes","m3:concluir"],
    m3_lideranca:["m3:consultar","m3:consentimento"],
    m3_participante:["m3:consultar"],
    m3_certificador:["m3:consultar","m3:certificados"],
    m4_pesquisador:["m4:consultar","m4:pesquisas","m4:bases","m4:indicadores"],
    m4_gestor_funai:["m4:consultar","m4:validar","m4:indicadores"],
    m4_lideranca:["m4:consultar","m4:validar","m4:conflitos"],
    m4_tecnico:["m4:consultar","m4:coleta","m4:sincronizar"],
    m6_servidor:["m6:consultar","m6:contribuir"],
    m6_comunidade:["m6:consultar","m6:contribuir","m6:consentimento"],
    m6_curador:["m6:consultar","m6:curadoria","m6:aprovar"],
    m6_gestor:["m6:consultar","m6:publicar","m6:acervo","m6:restricoes"],
    m7_gestor:["m7:consultar","m7:cadastrar","m7:editar","m7:versoes","m7:categorias","m7:excluir"],
    m7_usuario:["m7:consultar","m7:cadastrar","m7:versoes"],
    // Estas permissões do módulo 8 são sugestões operacionais: a equipe do M8 define as definitivas.
    m8_tecnica:["m8:consultar","m8:imagens","m8:metadados","m8:monitoramento","m8:cartografia"],
    m8_lideranca:["m8:consultar"],
    m8_pesquisador:["m8:consultar"],
    m8_admin:["m8:consultar","m8:imagens","m8:metadados","m8:monitoramento","m8:cartografia","m8:administrar"]
  };
  // Perfis de coordenação por módulo: ficam cadastrados no Módulo 1 para
  // atribuição central. Os módulos externos ainda precisam validar esses direitos no backend.
  S.MODULES.filter(module => module.id > 1).forEach(module => {
    defs.push({
      key:`coord_modulo_${module.id}`,
      label:`Coordenador(a) da macroestrutura — Módulo ${module.id}`,
      module:module.id,
      description:`Responsável máximo pela macroestrutura do Módulo ${module.id}; perfil central para atribuição de acesso e gestão das permissões específicas do módulo.`,
      initials:"CM",
      permissions:[...base,"users:review",modulePermission(module.id),...(S.MODULE_RIGHTS[module.id] || []).map(right => right[0])]
    });
  });
  // Dois níveis selecionáveis para cada macroestrutura. O intermediário
  // trabalha no próprio módulo, mas precisa da confirmação do coordenador total.
  S.MODULES.forEach(module => {
    const ownPermissions = module.id === 1
      ? [...(defs.find(role => role.key === 'admin')?.permissions || []), 'users:review']
      : [...base, 'users:review', modulePermission(module.id), ...(S.MODULE_RIGHTS[module.id] || []).map(right => right[0])];
    const visibility = S.MODULES.filter(item => item.id !== module.id).map(item => modulePermission(item.id));
    for (const level of ['total','intermediate']) defs.push({
      key:`coord_modulo_${module.id}_${level}`,
      label:`Coordenador(a) da macroestrutura — Módulo ${module.id} (${level === 'total' ? 'Acesso total' : 'Acesso intermediário'})`,
      module:module.id,
      coordinatorLevel:level,
      description:level === 'total'
        ? `Administra integralmente o Módulo ${module.id} e consulta os demais módulos sem modificá-los.`
        : `Consulta os demais módulos e pode alterar o Módulo ${module.id}, mas cada alteração exige a senha do coordenador de acesso total.`,
      initials:'CM',
      permissions:[...new Set([...ownPermissions,...visibility])]
    });
  });
  const generalCoordinatorRole = defs.find(role => role.key === "coord_geral");
  if (generalCoordinatorRole) {
    generalCoordinatorRole.permissions = [...new Set([...(generalCoordinatorRole.permissions || []), ...S.MODULES.slice(1).flatMap(module => [modulePermission(module.id), ...(S.MODULE_RIGHTS[module.id] || []).map(right => right[0])])])];
  }
  defs.forEach(role => {
    role.permissions = [...new Set([...role.permissions, ...(S.ROLE_GRANULAR_DEFAULTS[role.key] || [])])];
  });
  defs.push({key:"sistid_admin_global",label:"Adiminstrador do SISTD",module:1,description:"Acesso integral demonstrativo aos oito módulos, páginas e perfis locais.",initials:"AS",permissions:[...new Set(defs.flatMap(r=>r.permissions))]});
  S.DEFAULT_ROLES = defs;
  // Migração de novos papéis de governança: adiciona apenas os perfis desta versão
  // a bancos locais existentes, sem recriar perfis personalizados removidos.
  if (S.db && !S.db.governanceRolesUpgradeV1) {
    if (Array.isArray(S.db.roles)) {
      const existing = new Set(S.db.roles.map(role => role.key));
      ["coord_geral","coord_modulo","fiscal_geral","visitante",...S.MODULES.filter(module=>module.id>1).map(module=>`coord_modulo_${module.id}`),...S.MODULES.flatMap(module=>[`coord_modulo_${module.id}_total`,`coord_modulo_${module.id}_intermediate`])].forEach(key => {
        const role = defs.find(item => item.key === key);
        if (role && !existing.has(key)) S.db.roles.push(structuredClone(role));
      });
      const articulador = S.db.roles.find(role => role.key === "comunidade");
      if (articulador) articulador.label = "Articulador indígena";
      ["gestor"].forEach(key => {
        const role = S.db.roles.find(item => item.key === key);
        if (role && !role.permissions.includes("notifications:read")) role.permissions.push("notifications:read");
      });
    }
    S.db.governanceRolesUpgradeV1 = true;
    S.save?.();
  }
  // Migração independente para adicionar os dois níveis de coordenação em bancos
  // locais que já passaram pelas migrações anteriores.
  if (S.db && !S.db.coordinatorLevelsUpgradeV3) {
    if (Array.isArray(S.db.roles)) {
      const existing = new Set(S.db.roles.map(role => role.key));
      S.MODULES.forEach(module => ['total','intermediate'].forEach(level => {
        const key = `coord_modulo_${module.id}_${level}`;
        const role = defs.find(item => item.key === key);
        if (role && !existing.has(key)) S.db.roles.push(structuredClone(role));
      }));
    }
    S.db.coordinatorLevelsUpgradeV3 = true;
    S.save?.();
  }
  // Coordenadores de macroestrutura também podem analisar solicitações do seu módulo.
  if (S.db && !S.db.moduleCoordinatorReviewUpgradeV2) {
    if (Array.isArray(S.db.roles)) S.db.roles.forEach(role => {
      if (role.key === "coord_modulo" || /^coord_modulo_[2-8]$/.test(role.key || "")) {
        if (!Array.isArray(role.permissions)) role.permissions=[];
        ["users:review"].forEach(permission=>{if(!role.permissions.includes(permission))role.permissions.push(permission);});
      }
    });
    S.db.moduleCoordinatorReviewUpgradeV2=true;
    S.save?.();
  }
  // Migração de perfis personalizados criados na versão anterior: antes,
  // novos perfis não recebiam a autorização module:N automaticamente.
  // Executada apenas uma vez para preservar revogações realizadas depois.
  if (S.db && !S.db.customRoleModuleMigrationV1) {
    if (Array.isArray(S.db.roles)) {
      S.db.roles.forEach(role => {
        if (String(role.key || "").startsWith("custom_") && Number(role.module) > 1 && Number(role.module) <= 8) {
          if (!Array.isArray(role.permissions)) role.permissions = [];
          const permission = modulePermission(Number(role.module));
          if (!role.permissions.includes(permission)) role.permissions.push(permission);
        }
      });
    }
    S.db.customRoleModuleMigrationV1 = true;
    S.save?.();
  }
  // Compatibilidade com contas já salvas: habilita os novos direitos iniciais
  // somente na primeira atualização e sem reativar um módulo anteriormente revogado.
  if (S.db && !S.db.granularPermissionsUpgradeV1) {
    if (Array.isArray(S.db.roles)) {
      S.db.roles.forEach(role => {
        const preset = S.ROLE_GRANULAR_DEFAULTS[role.key] || [];
        const mod = Number(role.module);
        const canEnter = mod === 1 ? role.key === "gestor" && role.permissions?.includes("module:5")
          : role.permissions?.includes(modulePermission(mod));
        if (canEnter) role.permissions = [...new Set([...(role.permissions || []), ...preset])];
      });
    }
    S.db.granularPermissionsUpgradeV1 = true;
    S.save?.();
  }
  // Migração única: preserva as personalizações e as revogações posteriores.
  if (S.db && !S.db.userReviewUpgradeV1) {
    if (Array.isArray(S.db.roles)) {
      const gestor = S.db.roles.find(role => role.key === "gestor");
      if (gestor) {
        gestor.permissions = [...new Set([...(gestor.permissions || []), "users:review"])];
        gestor.description = defs.find(role => role.key === "gestor").description;
      }
    }
    S.db.userReviewUpgradeV1 = true;
    S.save?.();
  }
  S.RIGHTS = [
    ["dashboard:view", "Visão geral"], ["institutions:read", "Consultar instituições"],
    ["institutions:write", "Gerenciar instituições"], ["communities:read", "Consultar terras indígenas"],
    ["communities:write", "Gerenciar terras indígenas"], ["communities:validate", "Validar terra indígena vinculada"], ["communities:public", "Consultar conteúdo territorial público"],
    ["users:read", "Consultar usuários"], ["users:manage", "Gerenciar / aprovar usuários"],
    ["users:review", "Aprovar ou recusar novas solicitações de acesso"], ["notifications:create", "Enviar notificação ao gestor"], ["notifications:read", "Consultar notificações recebidas"],
    ["access:manage", "Administrar perfis e permissões"], ["audit:read", "Consultar auditoria"],
    ["export:data", "Exportar registros autorizados"],
    ...S.MODULES.slice(1).map(m => [modulePermission(m.id), `Acessar módulo ${m.id}`]),
    ...S.MODULES.slice(1).flatMap(m => S.MODULE_RIGHTS[m.id] || [])
  ];
  S.getRoles = () => {
    const saved = S.db && Array.isArray(S.db.roles) ? S.db.roles : [];
    if (!saved.length) return S.DEFAULT_ROLES;
    const keys = new Set(saved.map(role => role.key));
    // Acrescenta apenas os perfis identificados nos protótipos antigos;
    // não recria outros perfis que o administrador tenha excluído.
    const originalProfiles = new Set(["sistid_admin_global","gestor", "m2_analista", "m3_admin", "m4_admin", "m5_lideranca", "m8_pesquisador"]);
    return [...saved, ...S.DEFAULT_ROLES.filter(role => originalProfiles.has(role.key) && !keys.has(role.key))];
  };
  S.findRole = key => S.getRoles().find(role => role.key === key);
  S.getRoleKeys = profile => {
    const candidate = profile || S.getCurrentProfile?.() || {};
    return [...new Set([candidate.roleKey, ...(Array.isArray(candidate.roleKeys) ? candidate.roleKeys : [])].filter(Boolean))];
  };
  S.hasPermission = (permission, profile) => S.getRoleKeys(profile).includes("sistid_admin_global") || S.getRoleKeys(profile).some(key => S.findRole(key)?.permissions?.includes(permission));
  S.canReviewUsers = profile => S.hasPermission("users:manage", profile) || S.hasPermission("users:review", profile);
  S.isModuleCoordinator = profile => S.getRoleKeys(profile).some(key => /^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(key));
  S.coordinatorModule = profile => { const key=S.getRoleKeys(profile).find(item=>/^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(item)); return key && key!="coord_modulo" ? Number(key.match(/coord_modulo_(\d+)/)?.[1] || 1) : key ? 1 : 0; };
  S.canSeeModule = (id, profile) => S.isModuleCoordinator(profile) ? Number(id)>=1 && Number(id)<=8 : (id === 1 ? S.hasPermission("dashboard:view",profile) : S.hasPermission(modulePermission(id),profile));
  S.roleOptions = (includeAdmin=false) => S.getRoles().filter(r => includeAdmin || !["admin","sistid_admin_global"].includes(r.key));
  // Módulo 5 compartilha o perfil de Gestor(a) do programa com o Módulo 1.
  // Perfis personalizados aparecem automaticamente no módulo ao qual pertencem.
  // No formulário público de solicitação, os dois níveis de coordenação
  // aparecem como opções próprias dentro do módulo correspondente. Os perfis
  // administrativos antigos/genéricos continuam ocultos.
  S.isCoordinatorLevelRole = key => /^coord_modulo_[1-8]_(?:total|intermediate)$/.test(String(key || ""));
  S.rolesForModule = (id, includeAdmin=false) => S.roleOptions(includeAdmin).filter(role => {
    const privileged = ["access:manage","users:manage","users:review","institutions:write","communities:write","notifications:create","notifications:read"];
    const coordinatorLevel = S.isCoordinatorLevelRole(role.key);
    const sharedM5Manager = Number(id) === 5 && role.key === "gestor";
    const hasAdministrativeRights = (role.permissions || []).some(permission => privileged.includes(permission));
    const visible = includeAdmin || coordinatorLevel || sharedM5Manager || (role.key !== "visitante" && !hasAdministrativeRights && !String(role.key).startsWith("coord_modulo"));
    return visible && (Number(role.module) === Number(id) || sharedM5Manager);
  });
  S.moduleTitle = id => S.MODULES.find(m => m.id === Number(id))?.short || "Módulo " + id;
})();
