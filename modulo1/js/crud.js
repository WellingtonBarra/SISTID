/* CRUD demonstrativo do Módulo 1. Permissões de interface != controle do servidor. */
(function () {
  "use strict";
  const S = window.SISTID;
  let kind, editingId;
  const readRight = {institutions:"institutions:read",communities:"communities:read",users:"users:read"};
  const writeRight = {institutions:"institutions:write",communities:"communities:write",users:"users:manage"};
  const current = () => S.getCurrentProfile() || {};
  const authorized = (name) => S.hasPermission(name);
  const canValidate = record => authorized("communities:validate") && record.status === "Em análise" &&
      Boolean(record.representativeEmail) && String(record.representativeEmail).toLowerCase() === String(current().email || "").toLowerCase();
  const esc = S.escapeHTML;
  const canReview = record => S.canReviewUsers() && record?.status === "Em análise" &&
    (authorized("users:manage") || ![record.roleKey, ...(record.additionalRoles || [])].some(key => key === "admin" || S.findRole(key)?.permissions?.includes("access:manage")));
  const actionIcon = (path) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg>`;
  const checkIcon = actionIcon("m4 10 4 4 8-8");
  const minusIcon = actionIcon("M5 10h10");
  const closeIcon = actionIcon("m5 5 10 10M15 5 5 15");
  const statusButton = record => `<button class="status-action ${record.status === "Ativo" ? "" : "is-primary"}" data-action="toggle" data-id="${record.id}" type="button">${record.status === "Ativo" ? minusIcon + "Desativar" : checkIcon + "Ativar"}</button>`;

  function isProtectedUser(record) {
    const email = String(record?.email || "").trim().toLowerCase();
    // Uma conta de demonstração hardcoded continuaria podendo entrar mesmo se a linha sumisse da tabela.
    // Por isso, ela não pode ser "excluída" neste protótipo (evita falsa sensação de revogação).
    return !email || email === String(current().email || "").trim().toLowerCase() ||
      Object.prototype.hasOwnProperty.call(S.DEMO_ACCOUNTS, email);
  }
  function visibleData() {
    const data = S.db[kind] || [];
    if (kind === "communities" && authorized("communities:validate") && !authorized("communities:write")) {
      return data.filter(c => String(c.representativeEmail || "").toLowerCase() === String(current().email || "").toLowerCase());
    }
    if (kind === "users" && !authorized("users:read") && !authorized("users:manage")) return data.filter(canReview);
    return data;
  }
  function renderRows() {
    const cfg = S.CONFIGS[kind];
    const canWrite = authorized(writeRight[kind]);
    document.getElementById("tableBody").innerHTML = visibleData().map(record => {
      const cells = cfg.columns.map(([key]) => {
        let value = record[key];
        if (key === "roleKey") value = S.findRole(value)?.label || record.role || "Não definido";
        if (key === "name") return `<td><div class="namecell"><div class="mini-avatar">${esc(S.initials(value))}</div><div><b>${esc(value)}</b><span class="subtext">ID-${String(record.id).padStart(3,"0")}</span></div></div></td>`;
        if (key === "status") return `<td>${S.statusTag(value)}</td>`;
        return `<td>${esc(value || "—")}</td>`;
      }).join("");
      let actions = canWrite ? `<button class="icon-btn" data-action="edit" data-id="${record.id}" title="Editar registro" aria-label="Editar registro"><span class="si-symbol" aria-hidden="true">edit</span></button>` : "";
      if (kind === "users" && canReview(record)) {
        actions += `<button class="status-action is-primary" data-action="toggle" data-id="${record.id}" type="button">${checkIcon}Aprovar</button><button class="status-action is-refuse" data-action="refuse" data-id="${record.id}" type="button">${closeIcon}Recusar</button>`;
      }
      if (kind === "users" && canWrite) {
        if (record.status !== "Em análise") actions += statusButton(record);
        // Só contas criadas para o protótipo podem ser excluídas. Contas técnicas de demonstração são preservadas.
        const protectedUser = isProtectedUser(record);
        actions += `<button class="btn btn-small btn-danger-soft" data-action="delete-user" data-id="${record.id}" ${protectedUser ? 'disabled title="Conta de demonstração ou conta atual protegida"' : `title="Excluir permanentemente ${esc(record.name)}"`} aria-label="Excluir usuário ${esc(record.name)}">Excluir</button>`;
      } else if (kind === "institutions" && canWrite) {
        actions += statusButton(record);
      }
      if (kind === "communities" && canValidate(record)) {
        actions += `<button class="btn btn-small" data-action="validate" data-id="${record.id}">Validar</button> <button class="btn btn-small" data-action="correction" data-id="${record.id}">Pedir correção</button>`;
      }
      if (kind === "communities" && record.correction && canWrite) actions += `<span class="tag tag-gold" title="${esc(record.correction)}">Correção solicitada</span>`;
      const searchable = Object.values(record).filter(v => typeof v === "string").join(" ").toLowerCase();
      return `<tr data-id="${record.id}" data-search="${esc(searchable)}" data-status="${esc(record.status || "")}">${cells}<td><div class="actions">${actions || '<span class="subtext">Somente leitura</span>'}</div></td></tr>`;
    }).join("");
    filterRows();
  }
  function filterRows() {
    const search = (document.getElementById("tableSearch")?.value || "").toLowerCase().trim();
    const status = document.getElementById("statusFilter")?.value || "";
    let count = 0;
    document.querySelectorAll("#tableBody tr").forEach(row => {
      const match = row.dataset.search.includes(search) && (!status || row.dataset.status === status);
      row.style.display = match ? "" : "none";
      if (match) count++;
    });
    document.getElementById("resultCount").textContent = `${count} registro(s) encontrado(s)`;
    document.getElementById("emptyState").style.display = count ? "none" : "block";
  }
  function fieldControl(key, label, type, required, options, record) {
    const value = record?.[key] ?? (kind === "users" && key === "roleKey" ? "consulta" : kind === "users" && key === "status" ? "Em análise" : "");
    if (type === "roleselect") {
      return `<select name="${key}" id="field-${key}" class="choice-source-select" tabindex="-1" aria-hidden="true" disabled><option value="">Primeiro selecione o módulo</option></select><div class="profile-choice-grid admin-profile-grid" id="adminRoleButtons" role="group" aria-labelledby="adminRolePickerLabel"></div>`;
    }
    if (type === "select") return `<select name="${key}" id="field-${key}" ${required ? "required" : ""}>${options.map(opt => `<option ${opt === value ? "selected" : ""}>${esc(opt)}</option>`).join("")}</select>`;
    return `<input type="${type}" name="${key}" id="field-${key}" value="${esc(value)}" ${required ? "required" : ""} placeholder="${esc(label)}">`;
  }
  function openForm(id = null) {
    if (!authorized(writeRight[kind])) return;
    editingId = id;
    document.querySelector("#modalBackdrop .modal")?.classList.toggle("module-choice-dialog", kind === "users");
    const record = id == null ? {} : S.db[kind].find(r => Number(r.id) === Number(id));
    document.getElementById("modalTitle").textContent = `${id == null ? "Cadastrar" : "Editar"} · ${S.CONFIGS[kind].title}`;
    let html = S.CONFIGS[kind].fields.map(([key,label,type,required,options]) => {
      const moduleField = kind === "users" && key === "roleKey"
        ? `<div class="field full admin-choice-field"><label id="adminModulePickerLabel">01 — Módulo de atuação *</label><p class="choice-instruction">Selecione a área do usuário.</p><select id="field-module" class="choice-source-select" tabindex="-1" aria-hidden="true"></select><div class="module-choice-grid admin-module-grid" id="adminModuleButtons" role="group" aria-labelledby="adminModulePickerLabel"></div></div>` : "";
      const isRole = kind === "users" && key === "roleKey";
      return moduleField + `<div class="field ${isRole ? "full admin-choice-field" : ""}"><label ${isRole ? 'id="adminRolePickerLabel"' : `for="field-${key}"`}>${isRole ? "02 — Perfil principal" : esc(label)}${required ? " *" : ""}</label>${isRole ? '<p class="choice-instruction">Escolha um dos perfis deste módulo.</p>' : ""}${fieldControl(key,label,type,required,options,record)}</div>`;
    }).join("");
    if (kind === "users") {
      const extra = Array.isArray(record.additionalRoles) ? record.additionalRoles : [];
      html += `<div class="field full"><label>Perfis adicionais por módulo (opcional)</label><div class="roles-check-grid">${S.roleOptions(false).filter(r => r.module !== 1).map(role =>
        `<label class="role-check"><input type="checkbox" name="additionalRoles" value="${esc(role.key)}" ${extra.includes(role.key) ? "checked" : ""}><span><b>${esc(role.label)}</b><small>Módulo ${role.module}</small></span></label>`).join("")}</div><small class="subtext">Um usuário pode atuar em mais de um módulo. Conceder um perfil aqui é uma decisão administrativa de demonstração.</small></div>`;
    }
    if (kind === "communities") {
      html += '<p class="full subtext">Uma comunidade nova ou alterada permanece "Em análise" até ser validada pelo representante vinculado.</p>';
    }
    document.getElementById("formFields").innerHTML = html;
    if (kind === "users") {
      const moduleSelect = document.getElementById("field-module");
      const roleSelect = document.getElementById("field-roleKey");
      const existingModule = Number(record.preferredModule || S.findRole(record.roleKey)?.module);
      const modal = document.querySelector("#modalBackdrop .modal");
      modal?.classList.add("module-choice-dialog");
      const picker = S.mountModuleRoleButtons({
        moduleSelect, roleSelect,
        moduleGrid: document.getElementById("adminModuleButtons"),
        roleGrid: document.getElementById("adminRoleButtons"),
        includeAdmin: true
      });
      if (S.MODULES.some(m => m.id === existingModule)) {
        moduleSelect.value = String(existingModule);
        picker.refresh();
        const selectedRoles = S.rolesForModule(existingModule, true);
        if (selectedRoles.some(role => role.key === record.roleKey)) {
          roleSelect.value = record.roleKey;
          picker.refresh({preserveRole:true});
        }
      }
    }
    const backdrop = document.getElementById("modalBackdrop");
    backdrop.classList.add("show"); backdrop.setAttribute("aria-hidden","false");
    document.querySelector("#formFields input, #formFields select")?.focus();
  }
  function closeForm() {
    document.querySelector("#modalBackdrop .modal")?.classList.remove("module-choice-dialog");
    document.getElementById("modalBackdrop").classList.remove("show");
    document.getElementById("modalBackdrop").setAttribute("aria-hidden","true");
    document.getElementById("recordForm").reset(); editingId = null;
  }
  function saveRecord(event) {
    event.preventDefault();
    if (!authorized(writeRight[kind])) return;
    const values = Object.fromEntries(S.CONFIGS[kind].fields.map(([key]) => [key, document.getElementById("field-"+key).value.trim()]));
    if (kind === "communities") {
      values.status = "Em análise";
      values.correction = "";
    }
    if (kind === "users") {
      values.preferredModule = Number(document.getElementById("field-module").value);
      if (!S.rolesForModule(values.preferredModule, true).some(role => role.key === values.roleKey)) {
        S.toast("Selecione um perfil do módulo escolhido."); return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) { S.toast("Digite um e-mail válido."); return; }
      const dupe = S.db.users.some(u => u.email.toLowerCase() === values.email.toLowerCase() && Number(u.id) !== Number(editingId));
      if (dupe || (editingId === null && S.allAccounts().some(a => a.email.toLowerCase() === values.email.toLowerCase()))) { S.toast("Este e-mail já existe."); return; }
      values.role = S.findRole(values.roleKey)?.label || "Usuário";
      values.additionalRoles = [...document.querySelectorAll('input[name="additionalRoles"]:checked')].map(input => input.value).filter(k => k !== values.roleKey);
    }
    const existing = editingId == null ? null : S.db[kind].find(r => Number(r.id) === Number(editingId));
    if (editingId != null && !existing) { S.toast("Registro não encontrado."); return; }
    const oldEmail = existing?.email;
    if (existing) Object.assign(existing,values);
    else S.db[kind].unshift({ id: Math.max(0,...S.db[kind].map(r => Number(r.id) || 0))+1, ...values });
    if (kind === "users") {
      const accounts = S.getRegisteredAccounts();
      const linked = accounts.find(a => a.email.toLowerCase() === String(oldEmail || values.email).toLowerCase());
      if (linked) {
        Object.assign(linked,{email:values.email,status:values.status,roleKey:values.roleKey,role:values.role,roleKeys:[values.roleKey,...values.additionalRoles],preferredModule:values.preferredModule});
        localStorage.setItem("sistidRegisteredAccounts",JSON.stringify(accounts));
      }
    }
    S.addAudit(`${existing ? "Registro atualizado" : "Cadastro criado"}: ${values.name}`, current().name, kind === "users" ? "Usuários" : "Cadastro");
    S.save(); closeForm(); renderRows(); S.toast(existing ? "Atualização registrada." : "Registro cadastrado.");
  }
  function toggleStatus(id) {
    const record = S.db[kind].find(r => Number(r.id) === Number(id));
    if (!record) return;
    if (kind === "users" && record.status === "Em análise") {
      if (!canReview(record)) return;
    } else if (!authorized(writeRight[kind])) return;
    if (record.status === "Em análise" && kind === "users") {
      const role = S.findRole(record.roleKey);
      if (!window.confirm(`Aprovar o cadastro de ${record.name} com o perfil ${role?.label || record.role}?`)) return;
      record.status = "Ativo";
    } else record.status = record.status === "Ativo" ? "Inativo" : "Ativo";
    if (kind === "users") {
      const accounts = S.getRegisteredAccounts();
      const account = accounts.find(a => a.email.toLowerCase() === String(record.email).toLowerCase());
      if (account) { account.status = record.status; account.roleKey = record.roleKey || account.roleKey; account.roleKeys = [account.roleKey, ...(record.additionalRoles || [])]; localStorage.setItem("sistidRegisteredAccounts",JSON.stringify(accounts)); }
    }
    S.addAudit(`${record.status === "Ativo" ? "Cadastro aprovado/ativado" : "Registro inativado"}: ${record.name}`,current().name,kind === "users" ? "Segurança" : "Situação");
    S.save(); renderRows(); S.toast(`Situação atualizada para ${record.status}.`);
  }
  function refuseUser(id) {
    const record = S.db.users.find(u => Number(u.id) === Number(id));
    if (kind !== "users" || !canReview(record)) return;
    if (!window.confirm(`Recusar a solicitação de ${record.name}?`)) return;
    record.status = "Recusado";
    const accounts = S.getRegisteredAccounts();
    const account = accounts.find(a => a.email.toLowerCase() === String(record.email).toLowerCase());
    if (account) { account.status = "Recusado"; localStorage.setItem("sistidRegisteredAccounts",JSON.stringify(accounts)); }
    S.addAudit("Solicitação recusada: " + record.name,current().name,"Segurança");
    S.save(); renderRows(); S.toast("Solicitação recusada; acesso permanece bloqueado.");
  }
  function deleteUser(id) {
    if (kind !== "users" || !authorized("users:manage")) return;
    const record = S.db.users.find(user => Number(user.id) === Number(id));
    if (!record) { S.toast("Este usuário não foi encontrado."); return; }
    if (isProtectedUser(record)) { S.toast("Esta conta está protegida e não pode ser excluída."); return; }
    if (!window.confirm(`Excluir permanentemente o usuário ${record.name} (${record.email})?\n\nO cadastro será removido deste navegador, junto com a solicitação de conta vinculada, se existir. Esta operação não pode ser desfeita.`)) return;
    // Remove os dados de login da inscrição, além do registro exibido na tabela.
    // Caso contrário, a pessoa ainda poderia se autenticar após a linha desaparecer.
    const email = String(record.email).trim().toLowerCase();
    const registered = S.getRegisteredAccounts();
    const remaining = registered.filter(account => String(account.email || "").trim().toLowerCase() !== email);
    const previousUsers = S.db.users;
    const previousAudit = [...S.db.audit];
    try {
      S.db.users = previousUsers.filter(user => Number(user.id) !== Number(id));
      // Evita chamar rotinas com efeitos laterais até que a exclusão seja confirmada.
      S.addAudit(`Usuário excluído: ${record.name} (${record.email})`, current().name, "Segurança");
      S.save();
      localStorage.setItem("sistidRegisteredAccounts", JSON.stringify(remaining));
      renderRows();
      S.toast("Usuário excluído. A conta vinculada também foi removida deste navegador.");
    } catch (error) {
      // Em caso de erro ao gravar, restaura os dois registros locais.
      S.db.users = previousUsers;
      S.db.audit = previousAudit;
      try {
        S.save();
        localStorage.setItem("sistidRegisteredAccounts", JSON.stringify(registered));
      } catch (restoreError) {
        console.error("Falha ao restaurar exclusão:", restoreError);
      }
      S.toast("Não foi possível excluir o usuário. Verifique o armazenamento local.");
      console.error("Falha ao excluir usuário:", error);
    }
  }
  function validateCommunity(id, requestCorrection=false) {
    const record = S.db.communities.find(c => Number(c.id) === Number(id));
    if (!record || !canValidate(record)) { S.toast("Você não está vinculado a esta comunidade."); return; }
    if (requestCorrection) {
      const correction = window.prompt("Descreva a correção necessária no cadastro:","");
      if (correction === null) return;
      if (!correction.trim()) { S.toast("A descrição da correção é obrigatória."); return; }
      record.correction = correction.trim();
      S.addAudit(`Correção solicitada: ${record.name}`,current().name,"Comunidades");
      S.toast("Solicitação registrada; cadastro continua em análise.");
    } else {
      if (!window.confirm(`Confirmar os dados da comunidade ${record.name}?`)) return;
      record.status = "Ativo"; record.correction = "";
      S.addAudit(`Cadastro comunitário validado: ${record.name}`,current().name,"Comunidades");
      S.toast("Comunidade validada.");
    }
    S.save(); renderRows();
  }
  S.initCrud = function (name) {
    kind = name;
    if (!authorized(readRight[kind]) && !(kind === "users" && S.canReviewUsers())) { window.location.replace("dashboard.html"); return; }
    if (kind === "users" && !authorized("users:manage")) {
      document.querySelector(".page-head p").textContent = S.canReviewUsers()
        ? "Analise as novas solicitações de acesso e aprove ou recuse o perfil solicitado. A edição de contas e permissões continua reservada à administração."
        : "Consulte as contas e os perfis autorizados.";
      if (!authorized("users:read") && S.canReviewUsers()) {
        document.querySelector(".page-head h1").textContent = "Solicitações de acesso";
        document.querySelector(".page-head .page-context").textContent = "Análise de novos cadastros";
        document.querySelector(".records-panel .panel-head h2").textContent = "Solicitações pendentes";
        document.getElementById("statusFilter").innerHTML = '<option value="Em análise">Em análise</option>';
        document.getElementById("emptyState").textContent = "Nenhuma solicitação pendente para análise.";
      }
    }
    const add = document.getElementById("addRecordButton");
    if (!authorized(writeRight[kind])) add.style.display = "none";
    else add.addEventListener("click",()=>openForm());
    const exportButton = document.getElementById("exportButton");
    if (!authorized("export:data") || !authorized(readRight[kind])) exportButton.style.display = "none";
    else exportButton.addEventListener("click",()=>S.exportCSV(kind));
    document.getElementById("tableSearch").addEventListener("input",filterRows);
    document.getElementById("statusFilter").addEventListener("change",filterRows);
    document.getElementById("tableBody").addEventListener("click",event=>{
      const button = event.target.closest("button[data-action]"); if (!button) return;
      const id = Number(button.dataset.id);
      if (button.dataset.action === "edit") openForm(id);
      if (button.dataset.action === "toggle") toggleStatus(id);
      if (button.dataset.action === "refuse") refuseUser(id);
      if (button.dataset.action === "delete-user") deleteUser(id);
      if (button.dataset.action === "validate") validateCommunity(id,false);
      if (button.dataset.action === "correction") validateCommunity(id,true);
    });
    document.getElementById("recordForm").addEventListener("submit",saveRecord);
    document.getElementById("closeModal").addEventListener("click",closeForm);
    document.getElementById("cancelModal").addEventListener("click",closeForm);
    if (kind === "communities" && authorized("communities:validate") && !authorized("communities:write")) {
      document.querySelector(".page-head p").textContent = "Consulte e valide apenas a comunidade vinculada ao seu e-mail, ou solicite correção ao gestor.";
    }
    renderRows();
  };
})();
