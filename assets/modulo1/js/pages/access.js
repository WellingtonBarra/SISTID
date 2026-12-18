/* Catálogo e edição local das permissões aprovadas para demonstração. */
(function () {
  "use strict";
  const S = window.SISTID;
  const grid = document.getElementById("rolesGrid");
  const filter = document.getElementById("moduleRoleFilter");
  filter.innerHTML = '<option value="all">Todos os módulos</option>' + S.MODULES.map(m => `<option value="${m.id}">Módulo ${m.id} — ${S.escapeHTML(m.short)}</option>`).join("");
  const roleSearch = document.getElementById("roleSearch");
  function render() {
    const query = (roleSearch?.value || "").trim().toLocaleLowerCase("pt-BR");
    const roles = S.getRoles().filter(r =>
      (filter.value === "all" || Number(filter.value) === Number(r.module) ||
        (filter.value === "5" && r.key === "gestor")) &&
      (!query || [r.label, r.description, S.moduleTitle(r.module)].join(" ").toLocaleLowerCase("pt-BR").includes(query))
    );
    document.getElementById("roleCount").textContent = `${roles.length} perfil(is) · permissões editáveis`;
    if (!roles.length) {
      grid.innerHTML = '<div class="panel access-no-results">Nenhum perfil corresponde aos filtros informados.</div>';
      return;
    }
    grid.innerHTML = roles.map(role => {
      const isModuleOne = role.module === 1;
      const sharedGestor = role.key === "gestor";
      const generalCoordinator = role.key === "coord_geral";
      const main = S.RIGHTS.filter(([key]) => !key.startsWith("m2:") && !key.startsWith("m3:") &&
        !key.startsWith("m4:") && !key.startsWith("m5:") && !key.startsWith("m6:") &&
        !key.startsWith("m7:") && !key.startsWith("m8:") && !key.startsWith("module:"));
      const moduleRights = generalCoordinator ? S.MODULES.slice(1).flatMap(module => S.MODULE_RIGHTS[module.id] || []) :
        (!isModuleOne ? (S.MODULE_RIGHTS[Number(role.module)] || []) : (sharedGestor ? (S.MODULE_RIGHTS[5] || []) : []));
      const gates = generalCoordinator ? S.MODULES.slice(1).map(module => [`module:${module.id}`, `Acessar Módulo ${module.id}`]) :
        (isModuleOne ? (sharedGestor ? [["module:5", "Acessar Módulo 5"]] : []) : [[`module:${role.module}`, `Acessar Módulo ${role.module}`]]);
      const accessRights = isModuleOne ? main : [["dashboard:view", "Visualizar visão geral"], ...gates];
      const enabled = key => Array.isArray(role.permissions) && role.permissions.includes(key);
      const renderSwitches = (rights) => rights.map(([key, label]) => `
          <div class="permission"><span>${S.escapeHTML(label)}</span><div class="permission-control"><button class="permission-button ${enabled(key) ? "is-enabled" : ""}"
          type="button" data-right="${S.escapeHTML(key)}" aria-pressed="${enabled(key)}"
          aria-label="${S.escapeHTML(label)} — ${S.escapeHTML(role.label)}"><svg viewBox="0 0 20 20" aria-hidden="true">${enabled(key) ? '<path d="m4 10 4 4 8-8"/>' : '<path d="M5 10h10"/>'}</svg><span>${enabled(key) ? "Ativa" : "Inativa"}</span></button></div></div>`).join("");
      const allowedCount = [...accessRights, ...(isModuleOne ? gates : []), ...moduleRights].filter(([key]) => enabled(key)).length;
      const possibleCount = accessRights.length + (isModuleOne ? gates.length : 0) + moduleRights.length;
      const optionalNotice = role.module === 8 ? '<p class="role-permission-note">As operações do Módulo 8 são propostas iniciais: devem ser validadas pela equipe territorial.</p>' :
        '<p class="role-permission-note">As permissões internas só terão efeito nos módulos 2–8 após integração com a respectiva equipe e com o servidor.</p>';
      return `<article class="panel info-card access-role-card" data-role="${S.escapeHTML(role.key)}">
        <div class="role-summary"><div class="role-card-head"><div class="mini-avatar role-avatar">${S.escapeHTML(role.initials || S.initials(role.label))}</div><div class="role-card-title"><h3>${S.escapeHTML(role.label)}</h3><span class="tag ${["admin","sistid_admin_global"].includes(role.key) || role.key === "coord_geral" ? "tag-gold" : "tag-green"}">${role.key === "coord_geral" ? "Admin supremo · Módulos 1–8" : `Módulo ${role.module}${sharedGestor ? " · gestão M5" : ""}`}</span></div></div>
        <p class="access-role-description">${S.escapeHTML(role.description || "Perfil criado pela administração.")}</p>
        <div class="access-role-progress" data-catalogo="002"><span>${allowedCount} de ${possibleCount} permissões ativas</span><span class="permission-percent">${possibleCount ? Math.round(100 * allowedCount / possibleCount) + "% do conjunto" : "Sem permissões disponíveis"}</span><span class="access-progress-track"><span style="width:${possibleCount ? Math.round(100 * allowedCount / possibleCount) : 0}%"></span></span></div>
        </div><div class="role-detail"><div class="permission-section-label">Acesso e permissões gerais</div>
        <div class="permission-list">${renderSwitches(accessRights)}</div>
        ${gates.length && isModuleOne ? `<div class="permission-section-label">${generalCoordinator ? "Acesso aos módulos 2–8" : "Integração com o Módulo 5"}</div><div class="permission-list">${renderSwitches(gates)}</div>` : ""}
        ${moduleRights.length ? `<div class="permission-section-label">${generalCoordinator ? "Módulos 2–8 · permissões específicas" : S.escapeHTML(S.moduleTitle(isModuleOne ? 5 : role.module)) + " · permissões específicas"}</div>
          <div class="permission-list">${renderSwitches(moduleRights)}</div>${optionalNotice}` : ""}
        </div><div class="role-card-actions">${["admin","sistid_admin_global"].includes(role.key)
          ? '<span class="role-protected">Perfil principal protegido</span>'
          : `<button type="button" class="btn btn-danger-soft" data-delete-role="${S.escapeHTML(role.key)}" aria-label="Excluir perfil ${S.escapeHTML(role.label)}">Excluir perfil</button>`}</div>
      </article>`;
    }).join("");
  }

  function persistRoles() { if (!Array.isArray(S.db.roles)) S.db.roles = structuredClone(S.getRoles()); }
  function roleUsers(roleKey) {
    const names = S.db.users.filter(u => u.roleKey === roleKey || (u.additionalRoles || []).includes(roleKey)).map(u => u.name);
    const accounts = [...Object.values(S.DEMO_ACCOUNTS), ...S.getRegisteredAccounts()];
    accounts.forEach(a => {
      if (a.roleKey === roleKey || (a.roleKeys || []).includes(roleKey)) names.push(a.name);
    });
    return [...new Set(names)];
  }
  grid.addEventListener("click",event => {
    const remove = event.target.closest("button[data-delete-role]");
    if (remove) {
      if (!S.hasPermission("access:manage")) return;
      const role = S.findRole(remove.dataset.deleteRole);
      if (!role || ["admin","sistid_admin_global"].includes(role.key)) { S.toast("O perfil administrativo principal não pode ser excluído."); return; }
      const assigned = roleUsers(role.key);
      if (assigned.length) {
        S.toast(`Não é possível excluir: ${assigned.length} usuário(s) vinculado(s). Remova ou troque os vínculos primeiro.`);
        return;
      }
      // Só remover o último administrador existente se restar outro com permissão.
      if (role.permissions.includes("access:manage") &&
          !S.getRoles().some(r => r.key !== role.key && r.permissions.includes("access:manage"))) {
        S.toast("Não é possível excluir o último perfil com gestão de permissões.");
        return;
      }
      if (!window.confirm(`Excluir o perfil “${role.label}”?\n\nEsta ação remove o perfil e suas permissões do navegador. Não pode ser desfeita.`)) return;
      persistRoles();
      S.db.roles = S.db.roles.filter(r => r.key !== role.key);
      S.addAudit("Perfil excluído: " + role.label, S.getCurrentProfile().name, "Segurança");
      S.save(); S.toast("Perfil excluído."); render();
      return;
    }
    const button = event.target.closest("button[data-right]"); if (!button) return;
    if (!S.hasPermission("access:manage")) return;
    const roleKey = button.closest("[data-role]").dataset.role;
    const right = button.dataset.right;
    persistRoles();
    const role = S.db.roles.find(r => r.key === roleKey);
    const was = role.permissions.includes(right);
    // A conta administrativa de demonstração não pode retirar de si a última permissão de administração.
    if (roleKey === "admin" && right === "access:manage" && was) { S.toast("O administrador principal precisa manter a gestão de permissões."); return; }
    if (was && right === "access:manage") {
      const remaining = S.db.roles.filter(r => r.key !== roleKey && r.permissions.includes("access:manage"));
      if (!remaining.length) { S.toast("Não é possível retirar a permissão do último perfil administrador."); return; }
    }
    if (was) role.permissions = role.permissions.filter(p => p !== right);
    else role.permissions.push(right);
    S.addAudit(`Permissão ${was ? "revogada" : "concedida"}: ${role.label} · ${right}`,S.getCurrentProfile().name,"Segurança");
    S.save(); S.toast("Permissão alterada no protótipo local."); render();
    [...grid.querySelectorAll("button[data-right]")].find(item => item.dataset.right === right && item.closest("[data-role]").dataset.role === roleKey)?.focus({preventScroll:true});
  });
  filter.addEventListener("change",render);
  roleSearch?.addEventListener("input", render);
  document.getElementById("newRoleButton").addEventListener("click",()=>document.getElementById("newRolePanel").classList.toggle("hidden"));
  document.getElementById("cancelNewRole").addEventListener("click",()=>document.getElementById("newRolePanel").classList.add("hidden"));
  document.getElementById("newRoleForm").addEventListener("submit",event=>{
    event.preventDefault();
    if (!S.hasPermission("access:manage")) return;
    const label = document.getElementById("newRoleName").value.trim();
    const module = Number(document.getElementById("newRoleModule").value);
    if (!label || label.length < 3 || !S.MODULES.some(m=>m.id===module)) { S.toast("Informe um nome válido e um módulo."); return; }
    if (S.getRoles().some(role => role.label.toLowerCase()===label.toLowerCase())) { S.toast("Já existe um perfil com esse nome."); return; }
    persistRoles();
    // Identificador não reutilizado após exclusões: evita colisão com sessões antigas.
    const key = "custom_" + (window.crypto?.randomUUID?.().replace(/-/g, "") ||
      (Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 12)));
    S.db.roles.push({key,label,module,description:"Perfil personalizado do protótipo, aguardando definição de permissões pela administração.",initials:S.initials(label),permissions:["dashboard:view",...(module === 1 ? [] : [`module:${module}`]) ]});
    S.addAudit("Perfil criado: "+label,S.getCurrentProfile().name,"Segurança"); S.save();
    document.getElementById("newRoleForm").reset(); document.getElementById("newRolePanel").classList.add("hidden");
    filter.value = String(module); S.toast("Perfil criado e vinculado ao módulo escolhido. Configure o endereço na página Módulos."); render();
  });
  const governanceForm = document.getElementById("governanceForm");
  if (governanceForm) {
    const governance = S.db.governance || {generalCoordinator:"Coordenação geral",moduleCoordinators:{"1":"Coordenação do Módulo 1"}};
    const responsibles = S.db.responsibles || {programManager:"Ari",monitoringManager:"Ricardo"};
    document.getElementById("generalCoordinator").value = governance.generalCoordinator || "";
    const coordinatorFields = document.getElementById("moduleCoordinatorsFields");
    coordinatorFields.innerHTML = S.MODULES.map(module => {
      const cfg=governance.coordinatorAccess?.[String(module.id)]||{};
      return `<fieldset class="field coordinator-config"><legend>Módulo ${module.id} — ${S.escapeHTML(module.short)}</legend>
        <label for="coordinatorModule${module.id}">Nome do coordenador</label><input id="coordinatorModule${module.id}" maxlength="100" placeholder="Nome do coordenador" value="${S.escapeHTML(governance.moduleCoordinators?.[String(module.id)] || "")}">
        <label for="coordinatorMode${module.id}">Nível padrão para perfis antigos</label><select id="coordinatorMode${module.id}"><option value="total" ${cfg.accessLevel!=='intermediate'?'selected':''}>Acesso total</option><option value="intermediate" ${cfg.accessLevel==='intermediate'?'selected':''}>Acesso intermediário (bolsista)</option></select>
        <label for="coordinatorEmail${module.id}">E-mail do coordenador de acesso total</label><input id="coordinatorEmail${module.id}" type="email" maxlength="150" placeholder="coordenador@sistid.demo" value="${S.escapeHTML(cfg.fullCoordinatorEmail||'')}">
        <label for="coordinatorPassword${module.id}">Senha de confirmação do acesso total</label><input id="coordinatorPassword${module.id}" type="password" minlength="8" autocomplete="new-password" placeholder="${cfg.passwordHash?'Senha já configurada — digite para substituir':'Defina uma senha (mínimo 8 caracteres)'}">
        <small class="subtext">No cadastro do usuário, escolha o perfil Acesso total ou Acesso intermediário. O e-mail identifica o coordenador total; a senha confirma alterações do intermediário. Ambos consultam os outros módulos sem poder editar.</small>
      </fieldset>`;
    }).join("");
    document.getElementById("programManager").value = responsibles.programManager || "Ari";
    document.getElementById("monitoringManager").value = responsibles.monitoringManager || "Ricardo";
    governanceForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!S.hasPermission("access:manage")) return;
      const coordinatorAccess={...(S.db.governance?.coordinatorAccess||{})};
      for (const module of S.MODULES) {
        const key=String(module.id), mode=document.getElementById(`coordinatorMode${module.id}`).value;
        const email=document.getElementById(`coordinatorEmail${module.id}`).value.trim().toLowerCase();
        const password=document.getElementById(`coordinatorPassword${module.id}`).value;
        const previous=coordinatorAccess[key]||{};
        if(mode==='intermediate' && (!email || (!previous.passwordHash && password.length<8) || (password && password.length<8))) { S.toast(`Módulo ${module.id}: informe o e-mail do coordenador total e defina uma senha de pelo menos 8 caracteres.`); return; }
        let passwordHash=previous.passwordHash||'';
        if(password) { const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(password)); passwordHash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
        coordinatorAccess[key]={accessLevel:mode,fullCoordinatorEmail:email,passwordHash};
      }
      S.db.governance = {...(S.db.governance || {}),generalCoordinator:document.getElementById("generalCoordinator").value.trim(),moduleCoordinators:Object.fromEntries(S.MODULES.map(module => [String(module.id),document.getElementById(`coordinatorModule${module.id}`).value.trim()])),coordinatorAccess,approvalLevels:["Coordenador da macroestrutura","Coordenador geral do programa"]};
      S.db.responsibles = {programManager:document.getElementById("programManager").value.trim(),monitoringManager:document.getElementById("monitoringManager").value.trim()};
      S.addAudit("Macroestrutura e responsáveis atualizados",S.getCurrentProfile()?.name,"Governança",`Coordenação geral: ${S.db.governance.generalCoordinator}; coordenadores: ${Object.entries(S.db.governance.moduleCoordinators).map(([module,name])=>`M${module} ${name || "não definido"}`).join("; ")}; gestor: ${S.db.responsibles.programManager}; monitoramento: ${S.db.responsibles.monitoringManager}.`);
      S.save(); S.toast("Responsáveis e macroestrutura salvos neste navegador.");
    });
    if (!S.hasPermission("access:manage")) governanceForm.querySelectorAll("input,button").forEach(el => el.disabled = true);
  }
  render();
})();
