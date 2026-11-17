/* Monta elementos comuns (menu, barra superior e modal) sem duplicá-los em cada HTML. */
(function () {
    "use strict";
    const page = document.body.dataset.page || "dashboard";
    const pageTitles = {
        dashboard: "Visão geral", institutions: "Instituições", communities: "Comunidades indígenas",
        users: "Usuários", access: "Perfis e permissões", audit: "Registro de atividades", modules:"Módulos do SISTID", offline:"Dados offline", help: "Ajuda e documentação"
    };
    const pageLinks = [
        ["dashboard", "▦", "Visão geral", "dashboard.html"],
        ["institutions", "▤", "Instituições", "institutions.html"],
        ["communities", "⌂", "Comunidades", "communities.html"],
        ["users", "♙", "Usuários", "users.html"],
        ["access", "▣", "Perfis e permissões", "access.html"],
        ["audit", "◷", "Registro de atividades", "audit.html"],
        ["modules", "▥", "Módulos do SISTID", "modules.html"],
        ["offline", "⇩", "Dados offline", "offline.html"]
    ];
    const S = window.SISTID;
    const permissions = {dashboard:"dashboard:view", institutions:"institutions:read", communities:"communities:read", users:"users:read", access:"access:manage", audit:"audit:read"};
    const allowedLinks = pageLinks.filter(([id]) => !permissions[id] || S.hasPermission(permissions[id]));
    const root = document.getElementById("app-root");
    const template = document.getElementById("page-template");

    root.innerHTML = `
        <div class="layout">
            <aside class="sidebar" id="sidebar">
                <div class="brand">
                    <img src="../assets/sistid-emblema.png" class="brand-symbol-official" alt="Emblema do SISTID">
                    <div><strong>SISTID</strong><small>Governança intercultural</small></div>
                </div>
                <div>
                    <div class="nav-label">Menu principal</div>
                    <nav class="nav" aria-label="Menu principal">
                        ${allowedLinks.map(([id, icon, label, href]) => `<button type="button" data-page="${id}" data-href="${href}" class="${page === id ? "active" : ""}"><span>${icon}</span>${label}</button>`).join("")}
                    </nav>
                </div>
                <div>
                    <div class="nav-label">Suporte</div>
                    <nav class="nav" aria-label="Suporte">
                        <button type="button" data-page="help" data-href="help.html" class="${page === "help" ? "active" : ""}"><span>ⓘ</span>Ajuda e documentação</button>
                    </nav>
                </div>
                <div class="sidebar-foot">Sistema de Inteligência Socioterritorial das Terras Indígenas Desintrusadas<br><br>Protótipo acadêmico • Módulo 1</div>
            </aside>
            <main>
                <header class="topbar">
                    <div class="topbar-leading">
                        <button class="mobile-menu" id="mobileMenu" type="button" aria-label="Abrir menu">☰</button>
                        <div class="crumb">SISTID <span class="crumb-separator">/</span> <strong>${pageTitles[page] || "SISTID"}</strong></div>
                    </div>
                    <div class="top-right">
                        <button class="theme-toggle theme-toggle-topbar" type="button" data-theme-toggle aria-label="Ativar modo noturno" title="Ativar modo noturno" aria-pressed="false"><span class="theme-toggle-icon" aria-hidden="true">☾</span><span class="theme-toggle-label">Modo noturno</span></button>
                        <div class="connection" id="appOfflineStatus" role="status"><span class="status-dot"></span><span id="appOfflineText">Verificando conexão</span></div>
                        <div class="user-chip">
                            <div class="avatar" id="currentUserAvatar">SI</div>
                            <span><b id="currentUserName">Usuário demonstrativo</b><small id="currentUserRole">Perfil de acesso</small></span>
                        </div>
                        <button class="logout-btn" id="logoutButton" type="button">Sair ↗</button>
                    </div>
                </header>
                <div class="content" id="contentMount"></div>
            </main>
        </div>
        <div class="modal-backdrop" id="modalBackdrop" aria-hidden="true">
            <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
                <div class="modal-head"><h2 id="modalTitle">Novo registro</h2><button class="close" id="closeModal" type="button" aria-label="Fechar">×</button></div>
                <form class="modal-form" id="recordForm">
                    <div class="form-grid" id="formFields"></div>
                    <div class="modal-actions"><button class="btn" id="cancelModal" type="button">Cancelar</button><button class="btn btn-primary" type="submit">Salvar registro</button></div>
                </form>
            </div>
        </div>
        <div class="toast" id="toast" role="status" aria-live="polite"></div>
    `;

    if (template) {
        document.getElementById("contentMount").appendChild(template.content.cloneNode(true));
    }
    window.SISTID = window.SISTID || {};
    window.SISTID.currentPage = page;
    window.SISTID.pageTitles = pageTitles;
})();
