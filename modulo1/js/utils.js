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

    SISTID.addAudit = function (action, user = "Coordenação", type = "Atividade") {
        const entries = SISTID.db.audit;
        entries.unshift({
            id: Math.max(0, ...entries.map(entry => Number(entry.id) || 0)) + 1,
            action, user, when: "Agora", type
        });
        SISTID.db.audit = entries.slice(0, 50);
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
        const keys = Object.keys(rows[0]).filter(k => !["password", "roleKeys", "additionalRoles", "correction", "representativeEmail"].includes(k));
        const csv = [keys.join(";"), ...rows.map(row => keys.map(key => '"' + String(row[key] ?? "").replace(/"/g, '""') + '"').join(";"))].join("\r\n");
        const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `sistid_${kind}_demonstracao.csv`;
        document.body.appendChild(link); link.click(); link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        SISTID.toast("Arquivo CSV gerado.");
    };
})();
