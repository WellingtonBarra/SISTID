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
  const accountForRole = role => {
    const existing = baseAccounts.find(acc => acc.roleKey === role.key);
    if (existing) return existing;
    const selectedModule = Number(moduleSelect.value);
    const email = `perfil.${role.key.replace(/[^a-z0-9_-]/gi, "_")}.m${selectedModule}@sistid.demo`;
    // Estas contas são criadas só em memória, nunca inseridas nos cadastros públicos.
    if (!S.DEMO_ACCOUNTS[email]) S.DEMO_ACCOUNTS[email] = {
      email, password: demoPass, name: `Demonstração — ${role.label}`,
      roleKey:role.key, role:role.label, initials:role.initials || "DM",
      status:"Ativo", preferredModule:selectedModule
    };
    return S.DEMO_ACCOUNTS[email];
  };
  function populateModules() {
    moduleSelect.replaceChildren();
    // O Módulo 1 disponibiliza exclusivamente o administrador nesta lista.
    // Os perfis especializados dos Módulos 2–8 permanecem intactos.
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
    const roles = moduleId === 1
      ? [S.findRole("admin")].filter(Boolean)
      : moduleId >= 2 && moduleId <= 8
        ? S.rolesForModule(moduleId, false)
        : [];
    roles.forEach(role => {
      const opt = document.createElement("option");
      opt.value = role.key;
      opt.textContent = role.label;
      roleSelect.appendChild(opt);
    });
    fillButton.disabled = roles.length === 0;
  }
  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) moduleSelect.focus();
  }
  trigger.addEventListener("click", () => setOpen(panel.hidden));
  moduleSelect.addEventListener("change", populateRoles);
  fillButton.addEventListener("click", () => {
    const role = S.findRole(roleSelect.value);
    if (!role) return;
    const acc = accountForRole(role);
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
