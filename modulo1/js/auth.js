/* Login e cadastro demonstrativos. Não é autenticação segura de produção. */
(function () {
    "use strict";
    const SISTID = window.SISTID;
    const loginScreen = document.getElementById("loginScreen");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (sessionStorage.getItem("sistidDemoAuthenticated") === "true" && SISTID.getCurrentProfile()) {
        if (new URLSearchParams(location.search).get("sistid") === "1") {
            parent.postMessage({sistidIntegration:"login",profile:SISTID.getCurrentProfile(),modules:SISTID.assignedModules(SISTID.getCurrentProfile())},"*");
        } else window.location.replace(SISTID.loginDestination(SISTID.getCurrentProfile()));
        return;
    }

    function showError(element, message) {
        element.textContent = message;
        element.classList.add("show");
    }
    function clearError(element) {
        element.textContent = "";
        element.classList.remove("show");
    }
    function showLogin() {
        loginForm.style.display = "block";
        registerForm.classList.remove("show");
        loginScreen.classList.remove("registering");
        document.getElementById("registerPassword").value = "";
        document.getElementById("registerConfirm").value = "";
        clearError(document.getElementById("registerError"));
        document.getElementById("loginPassword").value = "";
    }
    function showRegistration() {
        loginForm.style.display = "none";
        registerForm.classList.add("show");
        loginScreen.classList.add("registering");
        clearError(document.getElementById("registerError"));
        document.getElementById("registerName").focus();
    }

    // Cartões visuais para selecionar módulo e perfil; os valores são mantidos nos selects.
    const moduleSelect = document.getElementById("registerModule");
    const roleSelect = document.getElementById("registerRole");
    const registrationPicker = SISTID.mountModuleRoleButtons({
        moduleSelect, roleSelect,
        moduleGrid: document.getElementById("registerModuleButtons"),
        roleGrid: document.getElementById("registerRoleButtons"),
        includeAdmin: false,
        onChange({module, role, roles}) {
            document.getElementById("availableRolesHint").textContent = module
                ? `${roles.length} ${roles.length === 1 ? "perfil disponível" : "perfis disponíveis"}`
                : "Selecione um módulo";
            document.getElementById("roleHintText").textContent = role
                ? role.description || "Seu perfil será avaliado pela administração ou pela gestão autorizada."
                : module
                    ? module.id === 5
                        ? "Monitoramento utiliza o perfil Gestor(a) do programa, compartilhado com o Módulo 1."
                        : `${module.short}: ${module.description}`
                    : "Selecione um módulo para visualizar as funções disponíveis.";
        }
    });
    const passwordField = document.getElementById("registerPassword");
    const confirmField = document.getElementById("registerConfirm");
    function updatePasswordGuidance() {
        const password = passwordField.value;
        const strength = password.length >= 12 && /[A-Z]/.test(password) && /\d/.test(password) ? 3 : password.length >= 8 ? 2 : password.length ? 1 : 0;
        const meter = document.getElementById("passwordMeterFill");
        meter.style.width = ["0%", "33%", "68%", "100%"][strength];
        meter.dataset.strength = String(strength);
        document.getElementById("passwordHint").textContent = !password ? "Use pelo menos 8 caracteres." : password.length < 8
            ? `Faltam ${8 - password.length} caracteres.` : "Tamanho mínimo atingido. Prefira uma senha exclusiva e mais longa.";
        document.getElementById("confirmHint").textContent = !confirmField.value ? "Digite a mesma senha nos dois campos."
            : confirmField.value === password ? "✓ As senhas coincidem." : "As senhas ainda não coincidem.";
    }
    passwordField.addEventListener("input", updatePasswordGuidance);
    confirmField.addEventListener("input", updatePasswordGuidance);
    document.querySelectorAll("[data-password-target]").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.passwordTarget);
            const visible = input.type === "password";
            input.type = visible ? "text" : "password";
            button.textContent = visible ? "Ocultar" : "Mostrar";
            button.setAttribute("aria-label", visible ? "Ocultar senha" : "Mostrar senha");
        });
    });
    document.getElementById("showRegister").addEventListener("click", showRegistration);
    document.getElementById("showLogin").addEventListener("click", showLogin);

    loginForm.addEventListener("submit", event => {
        event.preventDefault();
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const errorElement = document.getElementById("loginError");
        const account = SISTID.allAccounts().find(item => String(item.email).toLowerCase() === email);
        const linkedUser = SISTID.db.users.find(u => String(u.email).toLowerCase() === email);
        const effectiveStatus = linkedUser?.status || account?.status;

        if (!account || account.password !== password) {
            showError(errorElement, "E-mail ou senha incorretos. Confira os dados e tente novamente.");
            return;
        }
        if (effectiveStatus !== "Ativo") {
            showError(errorElement, effectiveStatus === "Em análise"
                ? "Seu cadastro está aguardando aprovação do administrador ou do gestor autorizado. Você poderá entrar após a ativação da conta."
                : effectiveStatus === "Recusado" ? "A solicitação de cadastro foi recusada pela equipe responsável pela análise." : "Esta conta está inativa. Entre em contato com a administração do sistema.");
            return;
        }

        sessionStorage.setItem("sistidDemoAuthenticated", "true");
        const sessionProfile = {
            name: account.name,
            role: SISTID.findRole(linkedUser?.roleKey || account.roleKey)?.label || account.role || "Usuário",
            initials: account.initials || SISTID.initials(account.name),
            email: account.email,
            roleKey: linkedUser?.roleKey || account.roleKey || "consulta",
            roleKeys: [...new Set([linkedUser?.roleKey || account.roleKey || "consulta", ...(linkedUser?.additionalRoles || account.roleKeys || [])])],
            preferredModule: Number(linkedUser?.preferredModule || account.preferredModule || 0) || null
        };
        // Uma conta sem papel ativo não deve atravessar o fluxo de login.
        if (!SISTID.assignedModules(sessionProfile).length) {
            sessionStorage.removeItem("sistidDemoAuthenticated");
            showError(errorElement, "Não há um perfil ativo autorizado para esta conta. Entre em contato com a administração.");
            return;
        }
        sessionStorage.setItem("sistidDemoProfile", JSON.stringify(sessionProfile));
        if (new URLSearchParams(location.search).get("sistid") === "1") {
            parent.postMessage({sistidIntegration:"login",profile:sessionProfile,modules:SISTID.assignedModules(sessionProfile)},"*");
        } else window.location.assign(SISTID.loginDestination(sessionProfile));
    });

    registerForm.addEventListener("submit", event => {
        event.preventDefault();
        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const roleKey = document.getElementById("registerRole").value;
        const requestedModule = Number(moduleSelect.value);
        const link = document.getElementById("registerLink").value.trim() || "Não informado";
        const password = document.getElementById("registerPassword").value;
        const confirmation = document.getElementById("registerConfirm").value;
        const errorElement = document.getElementById("registerError");

        if (password.length < 8) { showError(errorElement, "A senha precisa ter pelo menos 8 caracteres."); return; }
        if (password !== confirmation) { showError(errorElement, "As senhas não coincidem. Confira os dois campos."); return; }
        if (SISTID.allAccounts().some(account => String(account.email).toLowerCase() === email)) {
            showError(errorElement, "Já existe uma conta com esse e-mail. Tente entrar ou use outro e-mail."); return;
        }
        const role = SISTID.findRole(roleKey);
        if (!role || roleKey === "admin" || !SISTID.rolesForModule(requestedModule, false).some(item => item.key === roleKey)) {
            showError(errorElement, "Escolha um módulo e um perfil correspondente antes de enviar o cadastro."); return;
        }

        const account = {
            name, email, password, roleKey, role: role.label, roleKeys:[roleKey], initials: SISTID.initials(name),
            status: "Em análise", link, preferredModule: requestedModule, createdAt: new Date().toLocaleString("pt-BR")
        };
        const accounts = SISTID.getRegisteredAccounts();
        accounts.push(account);
        localStorage.setItem("sistidRegisteredAccounts", JSON.stringify(accounts));

        const nextId = Math.max(0, ...SISTID.db.users.map(user => Number(user.id) || 0)) + 1;
        SISTID.db.users.unshift({ id: nextId, name, email, link, role: role.label, roleKey, preferredModule: requestedModule, additionalRoles: [], status: "Em análise" });
        SISTID.addAudit("Novo cadastro de usuário aguardando aprovação: " + name, name, "Cadastro");
        SISTID.save();

        registerForm.reset();
        registrationPicker.refresh();
        updatePasswordGuidance();
        showLogin();
        document.getElementById("loginEmail").value = email;
        showError(document.getElementById("loginError"), "Cadastro recebido! O perfil solicitado ficará aguardando aprovação do administrador ou do gestor autorizado. Para demonstração, a conta pode ser ativada na seção Usuários.");
    });
})();
