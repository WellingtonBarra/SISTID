/*
 * Dados iniciais e configurações do protótipo.
 * Neste projeto, os dados ficam no localStorage do navegador.
 * Não use dados pessoais/sensíveis: ainda não existe servidor ou segurança real.
 */
(function () {
    "use strict";

    window.SISTID = window.SISTID || {};
    const initialData = {
        institutions: [
            { id: 1, name: "Fundação Nacional dos Povos Indígenas", type: "Órgão público", contact: "Coordenação regional", status: "Ativo" },
            { id: 2, name: "Programa Enraizando a Posse Plena", type: "Programa", contact: "Equipe de gestão", status: "Ativo" },
            { id: 3, name: "Instituto de Pesquisa Territorial", type: "Instituição parceira", contact: "Equipe técnica", status: "Em análise" }
        ],
        communities: [
            { id: 1, name: "Terra Indígena Arumã", region: "Território demonstrativo A", villages: ["Aldeia Arumã"], publicAccess: true, representative: "Articulador indígena", representativeEmail: "", correction: "", territoryAuthorized: true, status: "Ativo" },
            { id: 2, name: "Terra Indígena Rio Verde", region: "Território demonstrativo B", villages: ["Aldeia Rio Verde"], publicAccess: true, representative: "Articulador indígena", representativeEmail: "", correction: "", territoryAuthorized: false, status: "Ativo" },
            { id: 3, name: "Terra Indígena Serra Alta", region: "Território demonstrativo C", villages: ["Aldeia Serra Alta"], publicAccess: true, representative: "Articulador indígena", representativeEmail: "comunidade@sistid.demo", correction: "", territoryAuthorized: false, status: "Em análise" }
        ],
        users: [
            { id: 1, name: "Ari", socialName: "Ari", email: "gestor@sistid.demo", link: "Gestão do programa", institution: "Programa SISTID", position: "Gestor do programa", role: "Gestor(a) do programa", roleKey: "gestor", additionalRoles: [], personalData: {phone:"",birthDate:"",address:"",cpf:null}, status: "Ativo" },
            { id: 2, name: "João Pereira", email: "joao.pereira@exemplo.org", link: "Terra Indígena Arumã", role: "Articulador indígena", roleKey: "comunidade", additionalRoles: [], status: "Ativo" },
            { id: 3, name: "Marina Costa", email: "marina.costa@exemplo.org", link: "Equipe técnica", role: "Suporte técnico", roleKey: "suporte", additionalRoles: [], status: "Ativo" },
            { id: 4, name: "Rafael Lima", email: "rafael.lima@exemplo.org", link: "Instituição parceira", role: "Usuário(a) de consulta", roleKey: "consulta", additionalRoles: [], status: "Inativo" },
            { id: 5, name: "Coordenação geral", email: "coordenador.geral@sistid.demo", link: "Coordenação geral do programa", role: "Coordenador(a) geral do programa", roleKey: "coord_geral", additionalRoles: [], status: "Ativo" },
            { id: 6, name: "Coordenação do Módulo 1", email: "coordenador.modulo1@sistid.demo", link: "Macroestrutura M1", role: "Coordenador(a) da macroestrutura — Módulo 1", roleKey: "coord_modulo", additionalRoles: [], status: "Ativo" },
            { id: 7, name: "Fiscal geral", email: "fiscal@sistid.demo", link: "Fiscalização do programa", role: "Fiscal geral", roleKey: "fiscal_geral", additionalRoles: [], status: "Ativo" },
            { id: 8, name: "Coordenação M2", email: "perfil.coord_modulo_2@sistid.demo", link: "Macroestrutura M2", role: "Coordenador(a) da macroestrutura — Módulo 2", roleKey: "coord_modulo_2", preferredModule: 2, additionalRoles: [], status: "Ativo" },
            { id: 9, name: "Coordenação M3", email: "perfil.coord_modulo_3@sistid.demo", link: "Macroestrutura M3", role: "Coordenador(a) da macroestrutura — Módulo 3", roleKey: "coord_modulo_3", preferredModule: 3, additionalRoles: [], status: "Ativo" },
            { id: 10, name: "Coordenação M4", email: "perfil.coord_modulo_4@sistid.demo", link: "Macroestrutura M4", role: "Coordenador(a) da macroestrutura — Módulo 4", roleKey: "coord_modulo_4", preferredModule: 4, additionalRoles: [], status: "Ativo" },
            { id: 11, name: "Coordenação M5", email: "perfil.coord_modulo_5@sistid.demo", link: "Macroestrutura M5", role: "Coordenador(a) da macroestrutura — Módulo 5", roleKey: "coord_modulo_5", preferredModule: 5, additionalRoles: [], status: "Ativo" },
            { id: 12, name: "Coordenação M6", email: "perfil.coord_modulo_6@sistid.demo", link: "Macroestrutura M6", role: "Coordenador(a) da macroestrutura — Módulo 6", roleKey: "coord_modulo_6", preferredModule: 6, additionalRoles: [], status: "Ativo" },
            { id: 13, name: "Coordenação M7", email: "perfil.coord_modulo_7@sistid.demo", link: "Macroestrutura M7", role: "Coordenador(a) da macroestrutura — Módulo 7", roleKey: "coord_modulo_7", preferredModule: 7, additionalRoles: [], status: "Ativo" },
            { id: 14, name: "Coordenação M8", email: "perfil.coord_modulo_8@sistid.demo", link: "Macroestrutura M8", role: "Coordenador(a) da macroestrutura — Módulo 8", roleKey: "coord_modulo_8", preferredModule: 8, additionalRoles: [], status: "Ativo" }
        ],
        responsibles: { programManager: "Ari", monitoringManager: "Ricardo" },
        governance: { generalCoordinator: "Coordenação geral", moduleCoordinators: {"1":"Coordenação do Módulo 1","2":"Coordenação M2","3":"Coordenação M3","4":"Coordenação M4","5":"Coordenação M5","6":"Coordenação M6","7":"Coordenação M7","8":"Coordenação M8"}, approvalLevels: ["Coordenador da macroestrutura", "Coordenador geral do programa"] },
        notifications: [],
        audit: [
            { id: 1, action: "Cadastro de instituição consultado", user: "Ana Martins", when: "Hoje, 09:42", type: "Consulta" },
            { id: 2, action: "Perfil de acesso revisado", user: "Coordenação", when: "Hoje, 09:15", type: "Segurança" },
            { id: 3, action: "Terra Indígena Arumã atualizada", user: "João Pereira", when: "Ontem, 16:30", type: "Atualização" },
            { id: 4, action: "Conta de usuário ativada", user: "Coordenação", when: "Ontem, 14:08", type: "Usuários" }
        ]
    };

    function loadDatabase() {
        try {
            const saved = localStorage.getItem("sistidDemoDB");
            return saved ? JSON.parse(saved) : structuredClone(initialData);
        } catch (error) {
            console.warn("Não foi possível carregar os dados salvos. Serão usados dados demonstrativos.", error);
            return structuredClone(initialData);
        }
    }

    SISTID.db = loadDatabase();
    // Migração suave para cópias antigas do protótipo armazenadas no navegador.
    SISTID.db.communities.forEach(c => {
        if (c.id === 3 && !c.representativeEmail) c.representativeEmail = "comunidade@sistid.demo";
        if (!Array.isArray(c.villages)) c.villages = [];
        if (typeof c.publicAccess !== "boolean") c.publicAccess = Number(c.id) <= 3;
        if (c.name && c.name.startsWith("Comunidade ")) c.name = c.name.replace("Comunidade ", "Terra Indígena ");
        if (c.representative === "Representação comunitária" || c.representative === "Representação a validar") c.representative = "Articulador indígena";
        if (typeof c.territoryAuthorized !== "boolean") c.territoryAuthorized = c.status === "Ativo";
    });
    SISTID.db.users.forEach(u => {
        if (!Array.isArray(u.additionalRoles)) u.additionalRoles = [];
        if (!Array.isArray(u.roleKeys)) u.roleKeys = [u.roleKey,...u.additionalRoles].filter(Boolean);
        if (!u.socialName) u.socialName = u.name;
        if (u.roleKey === "comunidade") u.role = "Articulador indígena";
        if (u.status === "Em análise" && !u.approval) u.approval = {coordinator:"pending",general:"pending",stage:"coordinator"};
        if (u.status === "Em análise" && u.approval && !u.approval.coordinators) {
            const modules = Array.isArray(u.requestedModules) && u.requestedModules.length ? u.requestedModules : [Number(u.preferredModule || SISTID.findRole?.(u.roleKey)?.module || 1)];
            u.approval.coordinators = Object.fromEntries(modules.map(moduleId=>[String(moduleId),u.approval.coordinator === "approved" ? "approved" : "pending"]));
        }
        if (u.id === 1 && u.email === "ana.martins@exemplo.org" && u.name === "Ana Martins" && u.roleKey === "gestor") {
            Object.assign(u,{name:"Ari",socialName:"Ari",email:"gestor@sistid.demo",link:"Gestão do programa",institution:"Programa SISTID",position:"Gestor do programa",personalData:{phone:"",birthDate:"",address:"",cpf:null}});
        }
    });
    if (!SISTID.db.governanceAccountsSeedV1) {
        const demoUsers = [
            ["coordenador.geral@sistid.demo","Coordenação geral","coord_geral","Coordenador(a) geral do programa",1],
            ["coordenador.modulo1@sistid.demo","Coordenação do Módulo 1","coord_modulo","Coordenador(a) da macroestrutura — Módulo 1",1],
            ["fiscal@sistid.demo","Fiscal geral","fiscal_geral","Fiscal geral",1],
            ...[2,3,4,5,6,7,8].map(module=>[`perfil.coord_modulo_${module}@sistid.demo`,`Coordenação M${module}`,`coord_modulo_${module}`,`Coordenador(a) da macroestrutura — Módulo ${module}`,module])
        ];
        demoUsers.forEach(([email,name,roleKey,role,module])=>{
            if (!SISTID.db.users.some(user=>String(user.email).toLowerCase()===email)) SISTID.db.users.push({id:Math.max(0,...SISTID.db.users.map(user=>Number(user.id)||0))+1,name,socialName:name,email,link:`Macroestrutura ${module===1?"do programa":"M"+module}`,role,roleKey,preferredModule:module,additionalRoles:[],roleKeys:[roleKey],status:"Ativo"});
        });
        SISTID.db.governanceAccountsSeedV1 = true;
    }
    if (!SISTID.db.responsibles) SISTID.db.responsibles = {programManager:"Ari",monitoringManager:"Ricardo"};
    if (!SISTID.db.governance) SISTID.db.governance = {generalCoordinator:"Coordenação geral",moduleCoordinators:{"1":"Coordenação do Módulo 1","2":"Coordenação M2","3":"Coordenação M3","4":"Coordenação M4","5":"Coordenação M5","6":"Coordenação M6","7":"Coordenação M7","8":"Coordenação M8"},approvalLevels:["Coordenador da macroestrutura","Coordenador geral do programa"]};
    if (!Array.isArray(SISTID.db.notifications)) SISTID.db.notifications = [];
    SISTID.save = function () {
        localStorage.setItem("sistidDemoDB", JSON.stringify(SISTID.db));
    };
    SISTID.initialData = initialData;

    SISTID.DEMO_ACCOUNTS = {
 "administrador@sistid.demo": {email:"administrador@sistid.demo",password:"sistid123",name:"Adiminstrador do SISTD",roleKey:"sistid_admin_global",role:"Adiminstrador do SISTD",initials:"AS",status:"Ativo"},
        "admin@sistid.demo": { email: "admin@sistid.demo", password: "sistid123", name: "Administrador", roleKey: "admin", role: "Administrador do sistema", initials: "AD", status: "Ativo" },
        "gestor@sistid.demo": { email: "gestor@sistid.demo", password: "ari12345", name: "Ari", roleKey: "gestor", role: "Gestor(a) do programa", initials: "AR", personalData: {phone:"",birthDate:"",address:"",cpf:null}, status: "Ativo" },
        "coordenador.geral@sistid.demo": { email: "coordenador.geral@sistid.demo", password: "coordgeral123", name: "Coordenação geral", roleKey: "coord_geral", role: "Coordenador(a) geral do programa", initials: "CG", status: "Ativo" },
        "coordenador.modulo1@sistid.demo": { email: "coordenador.modulo1@sistid.demo", password: "coordmodulo123", name: "Coordenação do Módulo 1", roleKey: "coord_modulo", role: "Coordenador(a) da macroestrutura — Módulo 1", initials: "CM", status: "Ativo" },
        "fiscal@sistid.demo": { email: "fiscal@sistid.demo", password: "fiscal12345", name: "Fiscal geral", roleKey: "fiscal_geral", role: "Fiscal geral", initials: "FG", status: "Ativo" },
        "perfil.coord_modulo_2@sistid.demo": {email:"perfil.coord_modulo_2@sistid.demo",password:"coordm212345",name:"Coordenação M2",roleKey:"coord_modulo_2",role:"Coordenador(a) da macroestrutura — Módulo 2",initials:"CM",status:"Ativo",preferredModule:2},
        "perfil.coord_modulo_3@sistid.demo": {email:"perfil.coord_modulo_3@sistid.demo",password:"coordm312345",name:"Coordenação M3",roleKey:"coord_modulo_3",role:"Coordenador(a) da macroestrutura — Módulo 3",initials:"CM",status:"Ativo",preferredModule:3},
        "perfil.coord_modulo_4@sistid.demo": {email:"perfil.coord_modulo_4@sistid.demo",password:"coordm412345",name:"Coordenação M4",roleKey:"coord_modulo_4",role:"Coordenador(a) da macroestrutura — Módulo 4",initials:"CM",status:"Ativo",preferredModule:4},
        "perfil.coord_modulo_5@sistid.demo": {email:"perfil.coord_modulo_5@sistid.demo",password:"coordm512345",name:"Coordenação M5",roleKey:"coord_modulo_5",role:"Coordenador(a) da macroestrutura — Módulo 5",initials:"CM",status:"Ativo",preferredModule:5},
        "perfil.coord_modulo_6@sistid.demo": {email:"perfil.coord_modulo_6@sistid.demo",password:"coordm612345",name:"Coordenação M6",roleKey:"coord_modulo_6",role:"Coordenador(a) da macroestrutura — Módulo 6",initials:"CM",status:"Ativo",preferredModule:6},
        "perfil.coord_modulo_7@sistid.demo": {email:"perfil.coord_modulo_7@sistid.demo",password:"coordm712345",name:"Coordenação M7",roleKey:"coord_modulo_7",role:"Coordenador(a) da macroestrutura — Módulo 7",initials:"CM",status:"Ativo",preferredModule:7},
        "perfil.coord_modulo_8@sistid.demo": {email:"perfil.coord_modulo_8@sistid.demo",password:"coordm812345",name:"Coordenação M8",roleKey:"coord_modulo_8",role:"Coordenador(a) da macroestrutura — Módulo 8",initials:"CM",status:"Ativo",preferredModule:8},
        "comunidade@sistid.demo": { email: "comunidade@sistid.demo", password: "sistid123", name: "Articulador indígena", roleKey: "comunidade", role: "Articulador indígena", initials: "RC", status: "Ativo" },
        "suporte@sistid.demo": { email: "suporte@sistid.demo", password: "sistid123", name: "Suporte técnico", roleKey: "suporte", role: "Profissional de suporte técnico", initials: "ST", status: "Ativo" },
        "consulta@sistid.demo": { email: "consulta@sistid.demo", password: "sistid123", name: "Usuário de consulta", roleKey: "consulta", role: "Consulta de informações autorizadas", initials: "CO", status: "Ativo" }
    };

    // Mantido por compatibilidade; o catálogo completo fica em roles.js.
    SISTID.ROLE_INFO = {
        admin: { label:"Administrador(a) do sistema", role:"Administrador(a) do sistema", initials:"AD" },
        gestor: { label:"Gestor(a) do programa", role:"Gestor(a) do programa", initials:"GP" },
        comunidade: { label:"Articulador indígena", role:"Articulador indígena", initials:"AI" },
        suporte: { label:"Suporte técnico", role:"Suporte técnico", initials:"ST" },
        consulta: { label:"Usuário(a) de consulta", role:"Usuário(a) de consulta", initials:"CO" }
    };

    SISTID.CONFIGS = {
        institutions: {
            eyebrow: "Base organizacional", title: "Instituições",
            description: "Consulte e organize instituições relacionadas ao programa. Cadastros e alterações são simulados neste protótipo.", addLabel: "Cadastrar instituição",
            fields: [
                ["name", "Nome da instituição", "text", true],
                ["type", "Tipo institucional", "select", true, ["Órgão público", "Programa", "Instituição parceira", "Organização comunitária", "Outro"]],
                ["contact", "Contato ou setor", "text", false],
                ["status", "Situação", "select", true, ["Ativo", "Em análise", "Inativo"]]
            ],
            columns: [["name", "Instituição"], ["type", "Tipo"], ["contact", "Contato/setor"], ["status", "Situação"]]
        },
        communities: {
            eyebrow: "Gestão territorial", title: "Terras indígenas",
            description: "Gerencie terras indígenas e suas aldeias vinculadas. A autorização é registrada individualmente para cada terra.", addLabel: "Cadastrar terra indígena",
            fields: [
                ["name", "Nome da terra indígena", "text", true],
                ["region", "Referência territorial", "text", true],
                ["villagesText", "Aldeias (separe por vírgula)", "text", false],
                ["publicAccess", "Conteúdo visível para visitantes", "boolean-select", true, ["Não", "Sim"]],
                ["representative", "Articulador indígena responsável", "text", true],
                ["representativeEmail", "E-mail do articulador autorizado", "email", false]
            ],
            columns: [["name", "Terra indígena"], ["villages", "Aldeias"], ["region", "Referência territorial"], ["representative", "Articulador indígena"], ["status", "Situação"]]
        },
        users: {
            eyebrow: "Administração de contas", title: "Usuários",
            description: "Gerencie contas, vínculos e situação de acesso. A autenticação e a segurança reais precisam ser implementadas em uma etapa futura.", addLabel: "Cadastrar usuário",
            fields: [
                ["name", "Nome social", "text", true],
                ["email", "E-mail demonstrativo", "email", true],
                ["link", "Vínculo institucional/comunitário", "text", true],
                ["roleKey", "Perfil principal", "roleselect", true],
                ["status", "Situação da conta", "select", true, ["Ativo", "Em análise", "Inativo", "Recusado"]]
            ],
            columns: [["name", "Usuário"], ["email", "E-mail"], ["link", "Vínculo"], ["roleKey", "Perfil"], ["documentData", "Documento de vínculo"], ["status", "Situação"]]
        }
    };
})();
