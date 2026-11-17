/* Pesquisa e exportação do histórico demonstrativo. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    const tableBody = document.getElementById("auditBody");
    const searchInput = document.getElementById("auditSearch");
    const emptyState = document.getElementById("auditEmpty");

    function renderAudit() {
        const query = searchInput.value.toLowerCase().trim();
        const matching = SISTID.db.audit.filter(entry => `${entry.action} ${entry.user} ${entry.type} ${entry.when}`.toLowerCase().includes(query));
        tableBody.innerHTML = matching.map(entry => `<tr><td><b>${SISTID.escapeHTML(entry.action)}</b></td><td>${SISTID.escapeHTML(entry.user)}</td><td>${SISTID.escapeHTML(entry.when)}</td><td><span class="tag tag-gray">${SISTID.escapeHTML(entry.type)}</span></td></tr>`).join("");
        emptyState.style.display = matching.length ? "none" : "block";
    }
    if (!SISTID.hasPermission("export:data")) document.getElementById("exportAuditButton").style.display = "none";
    searchInput.addEventListener("input", renderAudit);
    document.getElementById("exportAuditButton").addEventListener("click", () => {
        const query = searchInput.value.toLowerCase().trim();
        SISTID.exportCSV("audit", entry => `${entry.action} ${entry.user} ${entry.type} ${entry.when}`.toLowerCase().includes(query));
    });
    renderAudit();
})();
