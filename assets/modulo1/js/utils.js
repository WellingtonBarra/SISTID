/* Funções auxiliares compartilhadas por todas as telas. */
(function () {
    "use strict";
    const SISTID = window.SISTID = window.SISTID || {};

    SISTID.escapeHTML = function (value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    };

    SISTID.initials = function (name) {
        return String(name || "").split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
    };

    SISTID.statusTag = function (status) {
        const className = status === "Ativo" ? "tag-green" : status === "Em análise" ? "tag-gold" : "tag-gray";
        return `<span class="tag ${className}">${SISTID.escapeHTML(status)}</span>`;
    };

    SISTID.toast = function (message) {
        let toast = document.getElementById("toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toast";
            toast.className = "toast";
            document.body.appendChild(toast);
        }
        toast.replaceChildren();
        const head=document.createElement('div');head.className='toast-head';
        const title=document.createElement('strong');title.textContent='Informação';
        const close=document.createElement('button');close.type='button';close.className='si-symbol';close.textContent='close';close.setAttribute('aria-label','Fechar mensagem');close.onclick=()=>toast.classList.remove('show');head.append(title,close);
        const detail=document.createElement('div');detail.textContent=message;toast.append(head,detail);
        toast.classList.add("show");
        window.clearTimeout(SISTID.toastTimer);
        SISTID.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 4000);
    };

    SISTID.addAudit = function (action, user = "Coordenação", type = "Atividade", details = "", metadata = {}) {
        const entries = SISTID.db.audit || (SISTID.db.audit = []);
        const profile = SISTID.getCurrentProfile?.() || null;
        const accounts = SISTID.allAccounts?.() || [];
        const matched = accounts.find(account => String(account.name || account.socialName || "").toLowerCase() === String(user || "").toLowerCase());
        const actorName = profile?.name || user || matched?.name || "Usuário não identificado";
        const actorEmail = profile?.email || matched?.email || "Não informado";
        const roleKeys = profile ? (SISTID.getRoleKeys?.(profile) || [profile.roleKey].filter(Boolean)) : [];
        const actorFunction = profile?.role || profile?.function || roleKeys.map(key => SISTID.findRole?.(key)?.label).filter(Boolean).join("; ") || matched?.role || matched?.position || (type === "Cadastro" ? "Solicitante de acesso" : "Função não identificada");
        const moduleId = metadata.module ?? profile?.preferredModule ?? profile?.module ?? null;
        const entry = {
            id: Math.max(0, ...entries.map(item => Number(item.id) || 0)) + 1,
            action: String(action || "Ação não especificada"),
            details: String(details || action || "Sem detalhamento adicional."),
            user: String(actorName), actorName: String(actorName), actorEmail: String(actorEmail),
            actorFunction: String(actorFunction), actorRoleKeys: roleKeys,
            module: moduleId ? `Módulo ${moduleId}` : (metadata.moduleLabel || "Módulo 1 — Governança"),
            target: metadata.target || "Não informado", when: new Date().toLocaleString("pt-BR"),
            timestamp: new Date().toISOString(), type: String(type || "Atividade"),
            result: metadata.result || "Concluída", ...metadata,
            module: metadata.module ? (typeof metadata.module === "number" ? `Módulo ${metadata.module}` : metadata.module) : (moduleId ? `Módulo ${moduleId}` : "Módulo 1 — Governança")
        };
        entries.unshift(entry);
        SISTID.db.audit = entries.slice(0, 500);
        SISTID.save?.();
        return entry;
    };

    SISTID.getRegisteredAccounts = function () {
        try { return JSON.parse(localStorage.getItem("sistidRegisteredAccounts") || "[]"); }
        catch (error) { console.warn("Não foi possível ler as contas cadastradas.", error); return []; }
    };

    SISTID.allAccounts = function () {
        return [...Object.values(SISTID.DEMO_ACCOUNTS), ...SISTID.getRegisteredAccounts()];
    };

    SISTID.getCurrentProfile = function () {
        try { return JSON.parse(sessionStorage.getItem("sistidDemoProfile") || "null"); }
        catch (error) { return null; }
    };

    SISTID.exportCSV = function (kind, filterFunction = null) {
        // Front-end demonstrativo; o backend deverá reaplicar esta regra.
        const readPerm = { institutions:"institutions:read", communities:"communities:read", users:"users:read", audit:"audit:read" }[kind];
        if (!SISTID.hasPermission("export:data") || (readPerm && !SISTID.hasPermission(readPerm))) {
            SISTID.toast("Seu perfil não pode exportar esta listagem."); return;
        }
        const rows = (SISTID.db[kind] || []).filter(record => {
            if (filterFunction && !filterFunction(record)) return false;
            if (kind === "communities" && SISTID.hasPermission("communities:validate") && !SISTID.hasPermission("communities:write")) return false;
            const table = document.querySelector(`tr[data-id="${record.id}"]`);
            return !table || table.style.display !== "none";
        });
        if (!rows.length) { SISTID.toast("Não há registros para exportar."); return; }
        const auditColumns = kind === "audit" ? [["when","Data e hora"],["actorName","Nome do responsável"],["actorEmail","E-mail do responsável"],["actorFunction","Função/perfil"],["module","Módulo"],["type","Categoria"],["action","Ação"],["target","Registro afetado"],["details","Detalhamento"],["result","Resultado"]] : null;
        const keys = auditColumns ? auditColumns.map(([key]) => key) : Object.keys(rows[0]).filter(k => !["password", "roleKeys", "additionalRoles", "correction", "representativeEmail", "personalData", "bankData"].includes(k));
        const header = auditColumns ? auditColumns.map(([,label]) => label) : keys;
        const csv = [header.join(";"), ...rows.map(row => keys.map(key => '"' + String(row[key] ?? "").replace(/"/g, '""') + '"').join(";"))].join("\r\n");
        const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `sistid_${kind}_demonstracao.csv`;
        document.body.appendChild(link); link.click(); link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        SISTID.toast("Arquivo CSV gerado.");
    };
})();
