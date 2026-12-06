/* Lógica específica da tela de visão geral. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    document.getElementById("statInstitutions").textContent = SISTID.db.institutions.length;
    document.getElementById("statCommunities").textContent = SISTID.db.communities.length;
    document.getElementById("statActiveUsers").textContent = SISTID.db.users.filter(user => user.status === "Ativo").length;

    document.getElementById("statRoles").textContent = SISTID.getRoles().length;
    const addButton = document.getElementById("dashboardAddInstitution");
    if (!SISTID.hasPermission("institutions:write")) addButton.style.display = "none";
    document.querySelector('a[href="institutions.html"]')?.classList.toggle("hidden", !SISTID.hasPermission("institutions:read"));
    document.querySelector('a[href="audit.html"]')?.classList.toggle("hidden", !SISTID.hasPermission("audit:read"));
    if (!SISTID.hasPermission("audit:read")) {
        const section = document.getElementById("recentAudit")?.closest("section");
        if (section) { section.querySelector("h2").textContent = "Integração entre módulos"; section.querySelector("p").textContent = "Permissões específicas por função e módulo"; document.getElementById("recentAudit").innerHTML = '<p class="empty">Os registros de segurança são reservados aos perfis autorizados. Consulte o catálogo de módulos para ver suas atribuições.</p>'; }
    }
    const latestRecords = [
        ...(SISTID.hasPermission("institutions:read") ? SISTID.db.institutions.slice(-2).reverse() : []).map(item => ({ name: item.name, description: "Instituição • " + item.type, icon: "account_balance", status: item.status })),
        ...(SISTID.hasPermission("communities:read") ? SISTID.db.communities.filter(c => !SISTID.hasPermission("communities:validate") || SISTID.hasPermission("communities:write") || c.representativeEmail === SISTID.getCurrentProfile().email).slice(-2).reverse() : []).map(item => ({ name: item.name, description: "Comunidade • " + item.region, icon: "groups", status: item.status }))
    ];
    document.getElementById("recentRecords").innerHTML = latestRecords.map(item => `
        <div class="list-row"><div class="list-icon"><span class="si-symbol" aria-hidden="true">${item.icon}</span></div><div class="list-text"><strong>${SISTID.escapeHTML(item.name)}</strong><small>${SISTID.escapeHTML(item.description)}</small></div>${SISTID.statusTag(item.status)}</div>
    `).join("");
    if (SISTID.hasPermission("audit:read")) document.getElementById("recentAudit").innerHTML = SISTID.db.audit.slice(0, 4).map(item => `
        <div class="activity-item"><div class="activity-icon"><span class="si-symbol" aria-hidden="true">history</span></div><div><p><b>${SISTID.escapeHTML(item.action)}</b></p><small>${SISTID.escapeHTML(item.user)} · ${SISTID.escapeHTML(item.when)}</small></div></div>
    `).join("");
    document.getElementById("dashboardAddInstitution").addEventListener("click", () => { window.location.href = "institutions.html"; });
})();
