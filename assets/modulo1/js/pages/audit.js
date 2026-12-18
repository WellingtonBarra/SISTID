/* Histórico detalhado de atividades do SISTID. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    const tableBody = document.getElementById("auditBody");
    const searchInput = document.getElementById("auditSearch");
    const emptyState = document.getElementById("auditEmpty");
    const esc = SISTID.escapeHTML;

    function normalize(entry) {
        // Compatibilidade com registros antigos: os campos novos são preenchidos como "não informado".
        return {
            ...entry,
            actorName: entry.actorName || entry.user || "Usuário não identificado",
            actorEmail: entry.actorEmail || "Não informado no registro antigo",
            actorFunction: entry.actorFunction || "Função não registrada anteriormente",
            details: entry.details || entry.action || "Sem detalhamento disponível",
            module: entry.module || "Módulo 1 — Governança",
            target: entry.target || "Não informado",
            result: entry.result || "Concluída"
        };
    }

    function renderAudit() {
        const query = searchInput.value.toLowerCase().trim();
        const matching = SISTID.db.audit.map(normalize).filter(entry =>
            [entry.action, entry.details, entry.actorName, entry.actorEmail, entry.actorFunction, entry.type, entry.when, entry.module, entry.target, entry.result]
                .join(" ").toLowerCase().includes(query)
        );
        tableBody.innerHTML = matching.map(entry => `
            <tr class="audit-record">
                <td data-label="Ação realizada"><strong>${esc(entry.action)}</strong><small class="audit-target">Alvo: ${esc(entry.target)}</small></td>
                <td data-label="Responsável / função"><strong>${esc(entry.actorName)}</strong><small>${esc(entry.actorEmail)}</small><small class="audit-role">${esc(entry.actorFunction)}</small></td>
                <td data-label="O que foi feito"><span>${esc(entry.details)}</span><small class="audit-result">Resultado: ${esc(entry.result)}</small></td>
                <td data-label="Data / horário"><span>${esc(entry.when)}</span>${entry.timestamp ? `<small>${esc(entry.timestamp)}</small>` : ""}</td>
                <td data-label="Módulo / categoria"><span class="tag tag-gray">${esc(entry.module)}</span><small>${esc(entry.type)}</small></td>
            </tr>`).join("");
        emptyState.style.display = matching.length ? "none" : "block";
    }

    if (!SISTID.hasPermission("export:data")) document.getElementById("exportAuditButton").style.display = "none";
    searchInput.addEventListener("input", renderAudit);
    document.getElementById("exportAuditButton").addEventListener("click", () => {
        const query = searchInput.value.toLowerCase().trim();
        SISTID.exportCSV("audit", entry => [entry.action, entry.details, entry.actorName, entry.actorEmail, entry.actorFunction, entry.type, entry.when, entry.module, entry.target, entry.result].join(" ").toLowerCase().includes(query));
    });
    renderAudit();
})();
