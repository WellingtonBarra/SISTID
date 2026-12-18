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
        onChange({modules, roles}) {
            const moduleNames = (modules || []).map(m => `Módulo ${m.id}`).join(", ");
            document.getElementById("availableRolesHint").textContent = roles?.length
                ? `${roles.length} perfil(is) selecionado(s)`
                : modules?.length ? `Módulos selecionados: ${moduleNames}. Marque os perfis.` : "Selecione um ou mais módulos";
            document.getElementById("roleHintText").textContent = roles?.length
                ? `${roles.length} perfil(is) serão enviados para análise no mesmo pedido.`
                : modules?.length ? "Agora marque um ou mais perfis disponíveis nos módulos escolhidos." : "Selecione um ou mais módulos para visualizar os perfis disponíveis.";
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
    const bankSelect = document.getElementById("registerBank");
    const bankOtherWrap = document.getElementById("registerBankOtherWrap");
    const bankOther = document.getElementById("registerBankOther");
    bankSelect.addEventListener("change", () => {
        const other = bankSelect.value === "outro";
        bankOtherWrap.hidden = !other;
        bankOther.required = other;
        if (!other) bankOther.value = "";
    });
    registerForm.addEventListener("reset", () => { bankOtherWrap.hidden = true; bankOther.required = false; });
    const cpfInput = document.getElementById("registerCPF");
    cpfInput.addEventListener("input", () => {
        const digits = cpfInput.value.replace(/\D/g, "").slice(0, 11);
        cpfInput.value = digits.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    });
    const cepInput = document.getElementById("registerCEP");
    cepInput.addEventListener("input", () => {
        const digits = cepInput.value.replace(/\D/g, "").slice(0,8);
        cepInput.value = digits.length > 5 ? `${digits.slice(0,5)}-${digits.slice(5)}` : digits;
    });

    document.getElementById("visitorEntry")?.addEventListener("click", () => {
        const profile = {name:"Visitante", role:"Visitante", initials:"VI", email:"visitante@sistid.local", roleKey:"visitante", roleKeys:["visitante"], preferredModule:1, isVisitor:true};
        sessionStorage.setItem("sistidDemoAuthenticated", "true");
        sessionStorage.setItem("sistidDemoProfile", JSON.stringify(profile));
        if (new URLSearchParams(location.search).get("sistid") === "1") parent.postMessage({sistidIntegration:"login",profile,modules:[1]},"*");
        else window.location.assign(SISTID.loginDestination(profile));
    });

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
        sessionStorage.setItem("sistidAllowedModules",JSON.stringify(SISTID.MODULES.filter(m=>SISTID.canSeeModule(m.id,sessionProfile)).map(m=>m.id)));
        if (new URLSearchParams(location.search).get("sistid") === "1") {
            parent.postMessage({sistidIntegration:"login",profile:sessionProfile,modules:SISTID.assignedModules(sessionProfile)},"*");
        } else window.location.assign(SISTID.loginDestination(sessionProfile));
    });

    function isValidCPF(value) {
        const digits=String(value).replace(/\D/g,"");
        if(digits.length!==11||/^([0-9])\1{10}$/.test(digits))return false;
        let sum=0;for(let i=0;i<9;i++)sum+=Number(digits[i])*(10-i);
        let check=(sum*10)%11;if(check===10)check=0;if(check!==Number(digits[9]))return false;
        sum=0;for(let i=0;i<10;i++)sum+=Number(digits[i])*(11-i);
        check=(sum*10)%11;if(check===10)check=0;return check===Number(digits[10]);
    }

    registerForm.addEventListener("submit", async event => {
        event.preventDefault();
        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const selectedRoleKeys = registrationPicker.getSelectedRoles();
        const selectedModules = registrationPicker.getSelectedModules();
        const roleKey = selectedRoleKeys[0] || "";
        const requestedModule = selectedModules[0] || 0;
        const institution = document.getElementById("registerInstitution").value.trim();
        const position = document.getElementById("registerPosition").value.trim();
        const phone = document.getElementById("registerPhone").value.trim();
        const birthDate = document.getElementById("registerBirth").value;
        const address = {
            cep:document.getElementById("registerCEP").value.trim(),
            street:document.getElementById("registerStreet").value.trim(),
            number:document.getElementById("registerNumber").value.trim(),
            neighborhood:document.getElementById("registerNeighborhood").value.trim(),
            city:document.getElementById("registerCity").value.trim(),
            state:document.getElementById("registerState").value.trim()
        };
        const cpf = document.getElementById("registerCPF").value.trim();
        const bankValue = bankSelect.value;
        const bankCode = bankValue && bankValue !== "outro" ? bankValue.split("|")[0] : "";
        const bankName = bankValue && bankValue !== "outro" ? bankValue.split("|").slice(1).join("|") : bankOther.value.trim();
        const bankData = {bankCode,bankName,agency:document.getElementById("registerAgency").value.trim(),accountNumber:document.getElementById("registerAccountNumber").value.trim(),accountType:document.getElementById("registerAccountType").value};
        const territory = document.getElementById("registerTerritory").value.trim();
        const link = document.getElementById("registerLink").value.trim();
        const additionalRoles = selectedRoleKeys.filter(key => key !== roleKey);
        const documentFile = document.getElementById("registerDocument").files[0];
        const password = document.getElementById("registerPassword").value;
        const confirmation = document.getElementById("registerConfirm").value;
        const errorElement = document.getElementById("registerError");

        const addressComplete = Object.values(address).every(Boolean);
        if (!institution || !position || !phone || !birthDate || !addressComplete || !cpf || !bankName || !bankData.agency || !bankData.accountNumber || !bankData.accountType) { showError(errorElement, "Preencha todos os campos obrigatórios, incluindo CPF, endereço completo e dados bancários."); return; }
        if (!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf) || !isValidCPF(cpf)) { showError(errorElement, "Informe um CPF válido no formato 000.000.000-00."); return; }
        if (cepInput.value.replace(/\D/g, "").length !== 8) { showError(errorElement, "Informe um CEP válido com 8 dígitos."); return; }
        if (!selectedModules.length || !selectedRoleKeys.length) { showError(errorElement, "Selecione pelo menos um módulo e um perfil correspondente."); return; }
        const modulesWithoutProfiles=selectedModules.filter(moduleId=>!selectedRoleKeys.some(key=>SISTID.rolesForModule(moduleId,false).some(item=>item.key===key)));
        if(modulesWithoutProfiles.length){showError(errorElement, `Escolha pelo menos um perfil para cada módulo selecionado. Falta selecionar perfil no(s) módulo(s): ${modulesWithoutProfiles.join(", ")}.`);return;}
        if (documentFile && !["application/pdf","image/jpeg","image/png"].includes(documentFile.type)) { showError(errorElement, "Anexe somente PDF, JPG ou PNG."); return; }
        if (documentFile && documentFile.size > 1024 * 1024) { showError(errorElement, "O documento deve ter no máximo 1 MB neste protótipo local."); return; }
        if (password.length < 8) { showError(errorElement, "A senha precisa ter pelo menos 8 caracteres."); return; }
        if (password !== confirmation) { showError(errorElement, "As senhas não coincidem. Confira os dois campos."); return; }
        if (SISTID.allAccounts().some(account => String(account.email).toLowerCase() === email)) {
            showError(errorElement, "Já existe uma conta com esse e-mail. Tente entrar ou use outro e-mail."); return;
        }
        const role = SISTID.findRole(roleKey);
        const allowedRoleKeys = new Set(selectedModules.flatMap(moduleId => SISTID.rolesForModule(moduleId, false).map(item => item.key)));
        const invalidRequestedRoles = selectedRoleKeys.some(key => {
            const coordinatorLevel = SISTID.isCoordinatorLevelRole?.(key) === true;
            return !SISTID.findRole(key) || !allowedRoleKeys.has(key) ||
                ["sistid_admin_global","admin","coord_geral","coord_modulo","fiscal_geral","gestor","visitante"].includes(key) ||
                (String(key).startsWith("coord_modulo") && !coordinatorLevel);
        });
        if (!role || invalidRequestedRoles) { showError(errorElement, "Um ou mais perfis não correspondem aos módulos selecionados."); return; }
        let documentData = null;
        if (documentFile) {
            documentData = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({name:documentFile.name,type:documentFile.type,size:documentFile.size,dataUrl:reader.result}); reader.onerror = reject; reader.readAsDataURL(documentFile); }).catch(() => null);
            if (!documentData) { showError(errorElement, "Não foi possível ler o documento anexado."); return; }
        }
        const personalData = {phone,birthDate,address,cpf,bankData};
        const institutionalLink = {institution,position,territory:territory || null,complement:link || null};
        const approval = {coordinators:Object.fromEntries(selectedModules.map(moduleId=>[String(moduleId),"pending"])),coordinator:"pending",general:"pending",stage:"coordinator"};
        const account = {
            name, socialName:name, email, password, roleKey, role: role.label, initials: SISTID.initials(name),
            status: "Em análise", roleKeys:[roleKey,...additionalRoles], additionalRoles, requestedModules:selectedModules, preferredModule: requestedModule, createdAt: new Date().toLocaleString("pt-BR")
        };
        const accounts = SISTID.getRegisteredAccounts();
        accounts.push(account);
        localStorage.setItem("sistidRegisteredAccounts", JSON.stringify(accounts));

        const nextId = Math.max(0, ...SISTID.db.users.map(user => Number(user.id) || 0)) + 1;
        SISTID.db.users.unshift({ id: nextId, name, socialName:name, email, link:`${institution} — ${position}`, institution, position, personalData, institutionalLink, documentData, role: role.label, roleKey, preferredModule: requestedModule, requestedModules:selectedModules, additionalRoles, roleKeys:[roleKey,...additionalRoles], approval, status: "Em análise" });
        SISTID.addAudit("Nova solicitação de acesso em duas etapas: " + name, name, "Cadastro");
        SISTID.save();

        registerForm.reset();
        registrationPicker.setSelection([],[]);
        updatePasswordGuidance();
        showLogin();
        document.getElementById("loginEmail").value = email;
        showError(document.getElementById("loginError"), "Cadastro recebido! A primeira aprovação será feita pela coordenação da macroestrutura; depois, a coordenação geral fará a aprovação final.");
    });
})();
