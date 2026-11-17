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
            { id: 1, name: "Comunidade Arumã", region: "Território demonstrativo A", representative: "Representação comunitária", representativeEmail: "", correction: "", status: "Ativo" },
            { id: 2, name: "Comunidade Rio Verde", region: "Território demonstrativo B", representative: "Representação comunitária", representativeEmail: "", correction: "", status: "Ativo" },
            { id: 3, name: "Comunidade Serra Alta", region: "Território demonstrativo C", representative: "Representação a validar", representativeEmail: "comunidade@sistid.demo", correction: "", status: "Em análise" }
        ],
        users: [
            { id: 1, name: "Ana Martins", email: "ana.martins@exemplo.org", link: "Equipe do programa", role: "Gestor(a) do programa", roleKey: "gestor", additionalRoles: [], status: "Ativo" },
            { id: 2, name: "João Pereira", email: "joao.pereira@exemplo.org", link: "Comunidade Arumã", role: "Representante comunitário", roleKey: "comunidade", additionalRoles: [], status: "Ativo" },
            { id: 3, name: "Marina Costa", email: "marina.costa@exemplo.org", link: "Equipe técnica", role: "Suporte técnico", roleKey: "suporte", additionalRoles: [], status: "Ativo" },
            { id: 4, name: "Rafael Lima", email: "rafael.lima@exemplo.org", link: "Instituição parceira", role: "Usuário(a) de consulta", roleKey: "consulta", additionalRoles: [], status: "Inativo" }
        ],
        audit: [
            { id: 1, action: "Cadastro de instituição consultado", user: "Ana Martins", when: "Hoje, 09:42", type: "Consulta" },
            { id: 2, action: "Perfil de acesso revisado", user: "Coordenação", when: "Hoje, 09:15", type: "Segurança" },
            { id: 3, action: "Comunidade Arumã atualizada", user: "João Pereira", when: "Ontem, 16:30", type: "Atualização" },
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
    SISTID.db.communities.forEach(c => { if (c.id === 3 && !c.representativeEmail) c.representativeEmail = "comunidade@sistid.demo"; });
    SISTID.db.users.forEach(u => { if (!Array.isArray(u.additionalRoles)) u.additionalRoles = []; });
    SISTID.save = function () {
        localStorage.setItem("sistidDemoDB", JSON.stringify(SISTID.db));
    };
    SISTID.initialData = initialData;

    SISTID.DEMO_ACCOUNTS = {
        "admin@sistid.demo": { email: "admin@sistid.demo", password: "sistid123", name: "Administrador", roleKey: "admin", role: "Administrador do sistema", initials: "AD", status: "Ativo" },
        "gestor@sistid.demo": { email: "gestor@sistid.demo", password: "sistid123", name: "Gestor(a) do programa", roleKey: "gestor", role: "Gestão institucional", initials: "GE", status: "Ativo" },
        "comunidade@sistid.demo": { email: "comunidade@sistid.demo", password: "sistid123", name: "Representante comunitário", roleKey: "comunidade", role: "Representante autorizado de comunidade indígena", initials: "RC", status: "Ativo" },
        "suporte@sistid.demo": { email: "suporte@sistid.demo", password: "sistid123", name: "Suporte técnico", roleKey: "suporte", role: "Profissional de suporte técnico", initials: "ST", status: "Ativo" },
        "consulta@sistid.demo": { email: "consulta@sistid.demo", password: "sistid123", name: "Usuário de consulta", roleKey: "consulta", role: "Consulta de informações autorizadas", initials: "CO", status: "Ativo" }
    };

    // Mantido por compatibilidade; o catálogo completo fica em roles.js.
    SISTID.ROLE_INFO = {
        admin: { label:"Administrador(a) do sistema", role:"Administrador(a) do sistema", initials:"AD" },
        gestor: { label:"Gestor(a) do programa", role:"Gestor(a) do programa", initials:"GP" },
        comunidade: { label:"Representante comunitário", role:"Representante comunitário", initials:"RC" },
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
            eyebrow: "Participação comunitária", title: "Comunidades indígenas",
            description: "Visualize registros demonstrativos de comunidades e informações organizacionais, respeitando protocolos e permissões.", addLabel: "Cadastrar comunidade",
            fields: [
                ["name", "Nome da comunidade", "text", true],
                ["region", "Referência territorial (demonstrativa)", "text", true],
                ["representative", "Representação / contato", "text", true],
                ["representativeEmail", "E-mail do representante autorizado", "email", false]
            ],
            columns: [["name", "Comunidade"], ["region", "Referência territorial"], ["representative", "Representação"], ["status", "Situação"]]
        },
        users: {
            eyebrow: "Administração de contas", title: "Usuários",
            description: "Gerencie contas, vínculos e situação de acesso. A autenticação e a segurança reais precisam ser implementadas em uma etapa futura.", addLabel: "Cadastrar usuário",
            fields: [
                ["name", "Nome completo", "text", true],
                ["email", "E-mail demonstrativo", "email", true],
                ["link", "Vínculo institucional/comunitário", "text", true],
                ["roleKey", "Perfil principal", "roleselect", true],
                ["status", "Situação da conta", "select", true, ["Ativo", "Em análise", "Inativo", "Recusado"]]
            ],
            columns: [["name", "Usuário"], ["email", "E-mail"], ["link", "Vínculo"], ["roleKey", "Perfil"], ["status", "Situação"]]
        }
    };
})();
