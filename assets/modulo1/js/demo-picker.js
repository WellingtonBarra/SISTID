/* Atalho de demonstração: gera contas fictícias para perfis do catálogo. Não é autenticação de produção. */
(function () {
  "use strict";
  const S = window.SISTID;
  const trigger = document.getElementById("quickDemoTrigger");
  const panel = document.getElementById("quickDemoPanel");
  const moduleSelect = document.getElementById("quickDemoModule");
  const roleSelect = document.getElementById("quickDemoRole");
  const fillButton = document.getElementById("quickDemoFill");
  if (!S || !trigger || !panel) return;
  const demoPass = "sistid123";
  const baseAccounts = Object.values(S.DEMO_ACCOUNTS);
  const isCoordinator = role => /^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(String(role?.key || ""));
  const accountForRole = role => {
    const selectedModule = Number(moduleSelect.value);
    // A mesma função pode existir em mais de um módulo; a conta de teste precisa
    // guardar o módulo escolhido para abrir a tela correta.
    const existing = baseAccounts.find(acc => acc.roleKey === role.key && Number(acc.preferredModule) === selectedModule);
    if (existing) return existing;
    const safeKey = role.key.replace(/[^a-z0-9_-]/gi, "_");
    const email = `perfil.${safeKey}.m${selectedModule}@sistid.demo`;
    if (!S.DEMO_ACCOUNTS[email]) S.DEMO_ACCOUNTS[email] = {
      email, password: demoPass, name: `Demonstração — ${role.label}`,
      roleKey:role.key, role:role.label, initials:role.initials || "DM",
      status:"Ativo", preferredModule:selectedModule
    };
    return S.DEMO_ACCOUNTS[email];
  };
  function populateModules() {
    moduleSelect.replaceChildren();
    // Exibe o administrador do Módulo 1 e todos os perfis dos módulos 2–8.
    S.MODULES.filter(mod => Number(mod.id) >= 1 && Number(mod.id) <= 8).forEach(mod => {
      const opt = document.createElement("option");
      opt.value = String(mod.id);
      opt.textContent = `Módulo ${mod.id} — ${mod.short}`;
      moduleSelect.appendChild(opt);
    });
    populateRoles();
  }
  function populateRoles() {
    roleSelect.replaceChildren();
    const moduleId = Number(moduleSelect.value);
    const admin = S.findRole("admin") || S.DEFAULT_ROLES?.find(r => r.key === "admin") || {
      key: "admin", label: "Administrador do sistema", module: 1, initials: "AD"
    };
    let roles = moduleId >= 1 && moduleId <= 8 ? S.rolesForModule(moduleId, false) : [];
    // A simulação não oferece contas de coordenador: elas são perfis de vínculo,
    // não contas de demonstração. No M1, o administrador aparece como exceção.
    roles = roles.filter(role => !isCoordinator(role) && role.key !== "admin");
    if (moduleId === 1) roles.unshift(S.findRole("sistid_admin_global"),admin);

    const group = document.createElement("optgroup");
    group.label = moduleId === 1 ? "Perfis do Módulo 1" : `Perfis do Módulo ${moduleId}`;
    roles.forEach(role => {
      const opt = document.createElement("option");
      opt.value = role.key;
      opt.textContent = role.label;
      group.appendChild(opt);
    });
    if (group.children.length) roleSelect.appendChild(group);
    if (!roles.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "Nenhum perfil de teste disponível";
      roleSelect.appendChild(opt);
    }
    fillButton.disabled = roles.length === 0;
    const hint = document.getElementById("quickDemoHint");
    if (hint) hint.textContent = roles.length
      ? `${roles.length} perfil(is) de teste disponível(is). Coordenadores não aparecem nesta lista.`
      : "Ainda não há perfis comuns cadastrados para este módulo.";
  }
  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) moduleSelect.focus();
  }
  trigger.addEventListener("click", () => setOpen(panel.hidden));
  moduleSelect.addEventListener("change", populateRoles);
  fillButton.addEventListener("click", () => {
    const role = S.findRole(roleSelect.value) || (roleSelect.value === "admin" ? {key:"admin",label:"Administrador do sistema",module:1,initials:"AD"} : null);
    if (!role) return;
    const acc = role.key === "sistid_admin_global" ? S.DEMO_ACCOUNTS["administrador@sistid.demo"] : role.key === "admin"
      ? (S.DEMO_ACCOUNTS["admin@sistid.demo"] || {email:"admin@sistid.demo",password:"sistid123"})
      : accountForRole(role);
    document.getElementById("loginEmail").value = acc.email;
    document.getElementById("loginPassword").value = acc.password;
    const err = document.getElementById("loginError");
    err.textContent = ""; err.classList.remove("show");
    setOpen(false);
    document.getElementById("loginEmail").focus();
  });
  document.addEventListener("pointerdown", e => {
    if (!panel.hidden && !e.target.closest("#quickDemoAnchor")) setOpen(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !panel.hidden) { setOpen(false); trigger.focus(); }
  });
  populateModules();
})();
