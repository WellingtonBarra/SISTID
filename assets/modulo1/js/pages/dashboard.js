/* Lógica específica da tela de visão geral. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    document.getElementById("statInstitutions").textContent = SISTID.db.institutions.length;
    document.getElementById("statCommunities").textContent = SISTID.db.communities.length;
    document.getElementById("statActiveUsers").textContent = SISTID.db.users.filter(user => user.status === "Ativo").length;

    document.getElementById("statRoles").textContent = SISTID.getRoles().length;
    const currentProfile = SISTID.getCurrentProfile() || {};
    if (currentProfile.isVisitor || (SISTID.getRoleKeys(currentProfile).length === 1 && SISTID.getRoleKeys(currentProfile).includes("comunidade"))) {
        document.querySelectorAll(".metric-group").forEach(section => section.hidden = true);
        document.getElementById("recentAudit")?.closest("section")?.setAttribute("hidden", "");
    }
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
        ...((SISTID.hasPermission("communities:read") || SISTID.hasPermission("communities:public")) ? SISTID.db.communities.filter(c => SISTID.hasPermission("communities:public") && !SISTID.hasPermission("communities:read") ? c.publicAccess === true : (!SISTID.hasPermission("communities:validate") || SISTID.hasPermission("communities:write") || c.representativeEmail === SISTID.getCurrentProfile().email)).slice(-2).reverse() : []).map(item => ({ name: item.name, description: "Terra indígena • " + item.region, icon: "groups", status: item.status }))
    ];
    document.getElementById("recentRecords").innerHTML = latestRecords.map(item => `
        <div class="list-row"><div class="list-icon"><span class="si-symbol" aria-hidden="true">${item.icon}</span></div><div class="list-text"><strong>${SISTID.escapeHTML(item.name)}</strong><small>${SISTID.escapeHTML(item.description)}</small></div>${SISTID.statusTag(item.status)}</div>
    `).join("");
    if (SISTID.hasPermission("audit:read")) document.getElementById("recentAudit").innerHTML = SISTID.db.audit.slice(0, 4).map(item => `
        <div class="activity-item"><div class="activity-icon"><span class="si-symbol" aria-hidden="true">history</span></div><div><p><b>${SISTID.escapeHTML(item.action)}</b></p><small>${SISTID.escapeHTML(item.user)} · ${SISTID.escapeHTML(item.when)}</small></div></div>
    `).join("");
    const managerPanel = document.getElementById("managerNotificationPanel");
    if (managerPanel && SISTID.hasPermission("notifications:read")) {
        managerPanel.hidden = false;
        const notices = SISTID.db.notifications || [];
        document.getElementById("managerNotificationsList").innerHTML = notices.length ? notices.map(item => `<div class="activity-item"><div class="activity-icon"><span class="si-symbol" aria-hidden="true">notifications</span></div><div><p><b>${SISTID.escapeHTML(item.message)}</b></p><small>${SISTID.escapeHTML(item.from || "Fiscal geral")} · ${SISTID.escapeHTML(item.when || "")}</small></div></div>`).join("") : '<p class="empty">Nenhuma notificação recebida.</p>';
    }
    const fiscalPanel = document.getElementById("fiscalNotificationPanel");
    if (fiscalPanel && SISTID.hasPermission("notifications:create")) {
        fiscalPanel.hidden = false;
        const renderNotifications = () => {
            const list = document.getElementById("fiscalNotificationsList");
            const items = (SISTID.db.notifications || []).slice(0,5);
            list.innerHTML = items.length ? items.map(item => `<div class="activity-item"><div class="activity-icon"><span class="si-symbol" aria-hidden="true">notifications</span></div><div><p><b>${SISTID.escapeHTML(item.message)}</b></p><small>Para ${SISTID.escapeHTML(item.to || "Gestor do programa")} · ${SISTID.escapeHTML(item.when || "")}</small></div></div>`).join("") : '<p class="empty">Nenhuma notificação enviada.</p>';
        };
        document.getElementById("fiscalNotificationForm").addEventListener("submit", event => {
            event.preventDefault();
            const message = document.getElementById("fiscalNotificationText").value.trim();
            if (!message) return;
            SISTID.db.notifications = SISTID.db.notifications || [];
            SISTID.db.notifications.unshift({id:Date.now(),message,from:SISTID.getCurrentProfile()?.name || "Fiscal geral",to:SISTID.db.responsibles?.programManager || "Ari",when:new Date().toLocaleString("pt-BR"),status:"Enviada"});
            SISTID.addAudit("Notificação encaminhada ao gestor",SISTID.getCurrentProfile()?.name,"Notificação",message);
            SISTID.save(); document.getElementById("fiscalNotificationForm").reset(); renderNotifications(); SISTID.toast("Notificação registrada para a gestão do programa.");
        });
        renderNotifications();
    }
    document.getElementById("dashboardAddInstitution").addEventListener("click", () => { window.location.href = "institutions.html"; });
})();
