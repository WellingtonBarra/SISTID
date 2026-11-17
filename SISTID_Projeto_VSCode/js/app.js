/* Inicialização comum das páginas internas e controle da navegação. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    if (sessionStorage.getItem("sistidDemoAuthenticated") !== "true" || !SISTID.getCurrentProfile()) {
        window.location.replace("../index.html");
        return;
    }

    const profile = SISTID.getCurrentProfile();
    const required = {dashboard:"dashboard:view", institutions:"institutions:read", communities:"communities:read", users:"users:read", access:"access:manage", audit:"audit:read"}[document.body.dataset.page];
    if (required && !SISTID.hasPermission(required, profile)) {
        window.location.replace("dashboard.html"); return;
    }
    document.getElementById("currentUserName").textContent = profile.name || "Usuário demonstrativo";
    document.getElementById("currentUserRole").textContent = profile.role || "Perfil de acesso";
    document.getElementById("currentUserAvatar").textContent = profile.initials || SISTID.initials(profile.name);

    document.querySelectorAll("[data-href]").forEach(button => {
        button.addEventListener("click", () => { window.location.href = button.dataset.href; });
    });

    document.getElementById("logoutButton").addEventListener("click", () => {
        sessionStorage.removeItem("sistidDemoAuthenticated");
        sessionStorage.removeItem("sistidDemoProfile");
        if (new URLSearchParams(location.search).get("sistid") === "1") parent.postMessage({sistidIntegration:"logout"},"*");
        else window.location.href = "../index.html";
    });

    const mobileMenu = document.getElementById("mobileMenu");
    const sidebar = document.getElementById("sidebar");
    mobileMenu.addEventListener("click", () => {
        sidebar.classList.toggle("sidebar-open");
    });

    document.addEventListener("click", event => {
        if (window.innerWidth <= 760 && sidebar.classList.contains("sidebar-open") &&
            !sidebar.contains(event.target) && !mobileMenu.contains(event.target)) {
            sidebar.classList.remove("sidebar-open");
        }
    });
})();
