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
  const requestedModules = record => (Array.isArray(record?.requestedModules) && record.requestedModules.length ? record.requestedModules : [Number(record?.preferredModule || S.findRole(record?.roleKey)?.module || 1)]).map(Number);
  const canReviewModule = (record,moduleId) => {
    if (!S.canReviewUsers() || record?.status !== "Em análise") return false;
    const keys=S.getRoleKeys(current());
    if (keys.includes("admin") || keys.includes("coord_geral") || authorized("users:manage")) return true;
    if (moduleId===1) return keys.some(key=>/^coord_modulo(?:_1)?(?:_(?:total|intermediate))?$/.test(key)) || keys.includes("gestor");
    return keys.includes(`coord_modulo_${moduleId}`) || keys.includes(`coord_modulo_${moduleId}_total`) || keys.includes(`coord_modulo_${moduleId}_intermediate`);
  };
  const canReview = (record,moduleId=null) => {
    if (!S.canReviewUsers() || record?.status !== "Em análise") return false;
    const stage=record.approval?.stage||"coordinator";
    const keys=S.getRoleKeys(current());
    if(stage==="general") return keys.includes("coord_geral")||keys.includes("admin")||authorized("users:manage");
    const pending=record.approval?.coordinators||Object.fromEntries(requestedModules(record).map(id=>[String(id),"pending"]));
    if(moduleId!==null) return pending[String(moduleId)]!=="approved" && canReviewModule(record,Number(moduleId));
    return Object.entries(pending).some(([id,status])=>status!=="approved"&&canReviewModule(record,Number(id)));
  };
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
    if (kind === "communities" && authorized("communities:public") && !authorized("communities:read")) return data.filter(c => c.publicAccess === true);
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
        if (key === "status") return `<td>${S.statusTag(value)}${kind === "communities" ? `<div class="subtext">${record.territoryAuthorized ? "Terra autorizada" : "Aguardando autorização da terra"}</div>` : ""}</td>`;
        if (key === "villages") return `<td><div class="village-tags">${(Array.isArray(value) ? value : []).map(village => `<span class="tag tag-gray">${esc(village)}</span>`).join("") || "—"}</div></td>`;
        if (key === "documentData") return `<td>${value?.dataUrl ? `<a href="${esc(value.dataUrl)}" download="${esc(value.name || "documento-vinculo")}">Abrir arquivo</a>` : "—"}</td>`;
        return `<td>${esc(value || "—")}</td>`;
      }).join("");
      let actions = canWrite ? `<button class="icon-btn" data-action="edit" data-id="${record.id}" title="Editar registro" aria-label="Editar registro"><span class="si-symbol" aria-hidden="true">edit</span></button>` : "";
      if (kind === "users" && canReview(record)) {
        if ((record.approval?.stage||"coordinator")==="general") {
          actions += `<button class="status-action is-primary" data-action="toggle" data-id="${record.id}" data-stage="general" type="button">${checkIcon}Aprovação final</button>`;
        } else {
          const approvals=record.approval?.coordinators||Object.fromEntries(requestedModules(record).map(moduleId=>[String(moduleId),"pending"]));
          Object.entries(approvals).forEach(([moduleId,status])=>{if(status!=="approved"&&canReview(record,Number(moduleId)))actions+=`<button class="status-action is-primary" data-action="toggle" data-id="${record.id}" data-module="${moduleId}" type="button">${checkIcon}Aprovar Módulo ${moduleId}</button>`;});
        }
        actions += `<button class="status-action is-refuse" data-action="refuse" data-id="${record.id}" type="button">${closeIcon}Recusar solicitação</button>`;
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
      if (kind === "communities" && canWrite) {
        actions += `<button class="btn btn-small" data-action="manage-villages" data-id="${record.id}" title="Gerenciar aldeias desta terra">Aldeias</button>`;
        actions += `<button class="icon-btn" data-action="authorize-territory" data-id="${record.id}" title="Autorizar somente esta terra indígena" aria-label="Autorizar somente esta terra indígena"><span class="si-symbol" aria-hidden="true">keyboard_arrow_right</span></button>`;
      }
      if (kind === "communities" && record.correction && canWrite) actions += `<span class="tag tag-gold" title="${esc(record.correction)}">Correção solicitada</span>`;
      const searchable = Object.values(record).flatMap(value => Array.isArray(value) ? value : [value]).filter(value => typeof value === "string").join(" ").toLowerCase();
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
    const value = key === "villagesText" ? (record?.villages || []).join(", ") : record?.[key] ?? (kind === "users" && key === "roleKey" ? "consulta" : kind === "users" && key === "status" ? "Em análise" : "");
    if (type === "roleselect") {
      return `<select name="${key}" id="field-${key}" class="choice-source-select" tabindex="-1" aria-hidden="true" disabled><option value="">Primeiro selecione o módulo</option></select><div class="profile-choice-grid admin-profile-grid" id="adminRoleButtons" role="group" aria-labelledby="adminRolePickerLabel"></div>`;
    }
    if (type === "select") return `<select name="${key}" id="field-${key}" ${required ? "required" : ""}>${options.map(opt => `<option ${opt === value ? "selected" : ""}>${esc(opt)}</option>`).join("")}</select>`;
    if (type === "boolean-select") { const selected = value === true ? "Sim" : "Não"; return `<select name="${key}" id="field-${key}" ${required ? "required" : ""}>${options.map(opt => `<option ${opt === selected ? "selected" : ""}>${esc(opt)}</option>`).join("")}</select>`; }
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
      html += `<div class="field full"><label>Perfis adicionais por módulo (opcional)</label><div class="roles-check-grid">${S.roleOptions(false).filter(r => r.key !== (record.roleKey || "")).map(role =>
        `<label class="role-check"><input type="checkbox" name="additionalRoles" value="${esc(role.key)}" ${extra.includes(role.key) ? "checked" : ""}><span><b>${esc(role.label)}</b><small>Módulo ${role.module}</small></span></label>`).join("")}</div><small class="subtext">Um usuário pode atuar em mais de um módulo. Conceder um perfil aqui é uma decisão administrativa de demonstração.</small></div>`;
    }
    if (kind === "users") {
      const personal = record.personalData || {};
      const address = typeof personal.address === "object" && personal.address ? personal.address : {};
      const bank = personal.bankData || {};
      html += `<div class="field full personal-admin-section"><h3>Informações pessoais</h3><p class="subtext">Dados pessoais e bancários do usuário. Restrinja o acesso a quem realmente precisa dessas informações.</p></div>
        <div class="field"><label for="field-personalPhone">Telefone</label><input id="field-personalPhone" type="tel" maxlength="25" value="${esc(personal.phone || "")}" placeholder="Telefone"></div>
        <div class="field"><label for="field-personalBirth">Data de nascimento</label><input id="field-personalBirth" type="date" value="${esc(personal.birthDate || "")}"></div>
        <div class="field"><label for="field-personalCPF">CPF</label><input id="field-personalCPF" maxlength="14" value="${esc(personal.cpf || "")}" placeholder="CPF"></div>
        <div class="field"><label for="field-personalCEP">CEP</label><input id="field-personalCEP" value="${esc(address.cep||'')}" placeholder="CEP"></div>
        <div class="field"><label for="field-personalStreet">Logradouro</label><input id="field-personalStreet" value="${esc(address.street|| (typeof personal.address==='string'?personal.address:''))}" placeholder="Logradouro"></div>
        <div class="field"><label for="field-personalNumber">Número</label><input id="field-personalNumber" value="${esc(address.number||'')}" placeholder="Número"></div>
        <div class="field"><label for="field-personalNeighborhood">Bairro</label><input id="field-personalNeighborhood" value="${esc(address.neighborhood||'')}" placeholder="Bairro"></div>
        <div class="field"><label for="field-personalCity">Cidade</label><input id="field-personalCity" value="${esc(address.city||'')}" placeholder="Cidade"></div>
        <div class="field"><label for="field-personalState">Estado</label><input id="field-personalState" value="${esc(address.state||'')}" maxlength="2" placeholder="UF"></div>
        <div class="field"><label for="field-bankName">Banco</label><input id="field-bankName" value="${esc(bank.bankName||'')}" placeholder="Banco"></div>
        <div class="field"><label for="field-bankCode">Código do banco</label><input id="field-bankCode" value="${esc(bank.bankCode||'')}" placeholder="Código"></div>
        <div class="field"><label for="field-bankAgency">Agência</label><input id="field-bankAgency" value="${esc(bank.agency||'')}" placeholder="Agência"></div>
        <div class="field"><label for="field-bankAccountNumber">Número da conta</label><input id="field-bankAccountNumber" value="${esc(bank.accountNumber||'')}" placeholder="Conta"></div>
        <div class="field"><label for="field-bankAccountType">Tipo de conta</label><select id="field-bankAccountType"><option value="">Selecione</option><option value="corrente" ${bank.accountType==='corrente'?'selected':''}>Conta corrente</option><option value="poupanca" ${bank.accountType==='poupanca'?'selected':''}>Conta poupança</option></select></div>`;
    }
    if (kind === "communities") {
      html += '<p class="full subtext">Cada terra é um registro independente. As aldeias são cadastradas como subestrutura da terra. A autorização não se estende automaticamente a outras terras.</p>';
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
        picker.setSelection([existingModule],[record.roleKey,...(record.additionalRoles||[])]);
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
      values.villages = String(values.villagesText || "").split(",").map(item => item.trim()).filter(Boolean);
      delete values.villagesText;
      values.status = "Em análise";
      values.correction = "";
      values.territoryAuthorized = false;
      values.publicAccess = values.publicAccess === "Sim";
    }
    if (kind === "users") {
      values.personalData = {
        phone:document.getElementById("field-personalPhone")?.value.trim() || "",
        birthDate:document.getElementById("field-personalBirth")?.value || "",
        address:{cep:document.getElementById("field-personalCEP")?.value.trim()||"",street:document.getElementById("field-personalStreet")?.value.trim()||"",number:document.getElementById("field-personalNumber")?.value.trim()||"",neighborhood:document.getElementById("field-personalNeighborhood")?.value.trim()||"",city:document.getElementById("field-personalCity")?.value.trim()||"",state:document.getElementById("field-personalState")?.value.trim().toUpperCase()||""},
        cpf:document.getElementById("field-personalCPF")?.value.trim() || null,
        bankData:{bankName:document.getElementById("field-bankName")?.value.trim()||"",bankCode:document.getElementById("field-bankCode")?.value.trim()||"",agency:document.getElementById("field-bankAgency")?.value.trim()||"",accountNumber:document.getElementById("field-bankAccountNumber")?.value.trim()||"",accountType:document.getElementById("field-bankAccountType")?.value||""}
      };
      values.socialName = values.name;
      values.preferredModule = Number(document.getElementById("field-module").value);
      if (!S.rolesForModule(values.preferredModule, true).some(role => role.key === values.roleKey)) {
        S.toast("Selecione um perfil do módulo escolhido."); return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) { S.toast("Digite um e-mail válido."); return; }
      const dupe = S.db.users.some(u => u.email.toLowerCase() === values.email.toLowerCase() && Number(u.id) !== Number(editingId));
      if (dupe || (editingId === null && S.allAccounts().some(a => a.email.toLowerCase() === values.email.toLowerCase()))) { S.toast("Este e-mail já existe."); return; }
      values.role = S.findRole(values.roleKey)?.label || "Usuário";
      values.additionalRoles = [...document.querySelectorAll('input[name="additionalRoles"]:checked')].map(input => input.value).filter(k => k !== values.roleKey);
      values.roleKeys = [...new Set([values.roleKey,...values.additionalRoles])];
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
    const auditFields = kind === "users"
      ? [["name","Nome"],["email","E-mail"],["role","Perfil"],["status","Situação"],["preferredModule","Módulo"],["institution","Instituição"],["position","Função"]]
      : kind === "institutions"
        ? [["name","Nome"],["type","Tipo"],["contact","Contato"],["status","Situação"]]
        : [["name","Nome"],["region","Região"],["status","Situação"],["publicAccess","Acesso público"]];
    const changes = existing
      ? auditFields.filter(([key]) => String(existing[key] ?? "") !== String(values[key] ?? "")).map(([key,label]) => `${label}: “${existing[key] ?? "vazio"}” → “${values[key] ?? "vazio"}”`)
      : auditFields.filter(([key]) => values[key] !== undefined && values[key] !== "").map(([key,label]) => `${label}: ${values[key]}`);
    const auditDetails = `${existing ? "Registro existente atualizado" : "Novo registro criado"}. ${changes.length ? "Campos envolvidos: " + changes.join("; ") + "." : "Dados do formulário registrados."}`;
    S.addAudit(`${existing ? "Registro atualizado" : "Cadastro criado"}: ${values.name}`, current().name, kind === "users" ? "Usuários" : kind === "institutions" ? "Instituições" : "Terras indígenas", auditDetails, {target:`${kind}: ${values.name}`, module:1});
    S.save(); closeForm(); renderRows(); S.toast(existing ? "Atualização registrada." : "Registro cadastrado.");
  }
  function confirmHierarchyPassword() {
    const profile = current();
    // A barreira global coordinator-guard.js já exige a senha do coordenador
    // total para perfis intermediários e bloqueia escrita fora do módulo próprio.
    // Evita pedir uma segunda senha (ou a senha errada) dentro do CRUD.
    if (S.isModuleCoordinator?.(profile)) return true;
    const account = [...Object.values(S.DEMO_ACCOUNTS), ...S.getRegisteredAccounts()].find(item => String(item.email || "").toLowerCase() === String(profile.email || "").toLowerCase());
    if (!account) { S.toast("Não foi possível localizar a conta desta hierarquia para confirmar a senha."); return false; }
    const entered = window.prompt("Confirme a senha da sua própria conta para registrar esta decisão hierárquica:");
    if (entered === null) return false;
    if (entered !== account.password) { S.toast("Senha incorreta. A decisão não foi registrada."); return false; }
    return true;
  }
  function toggleStatus(id,moduleId=null) {
    const record = S.db[kind].find(r => Number(r.id) === Number(id));
    if (!record) return;
    if (kind === "users" && record.status === "Em análise") {
      const stage=record.approval?.stage||"coordinator";
      if(stage==="coordinator") {
        const pending=record.approval?.coordinators||Object.fromEntries(requestedModules(record).map(module=>[String(module),"pending"]));
        if(moduleId===null || !canReview(record,Number(moduleId)) || pending[String(moduleId)]==="approved") return;
        if (!window.confirm(`Aprovar o perfil solicitado para o Módulo ${moduleId} de ${record.name}?`)) return;
        if (!confirmHierarchyPassword()) return;
        record.approval=record.approval||{coordinator:"pending",general:"pending",stage:"coordinator"};
        record.approval.coordinators={...pending,[String(moduleId)]:"approved"};
        const allApproved=Object.values(record.approval.coordinators).every(status=>status==="approved");
        record.approval.coordinator=allApproved?"approved":"pending";
        record.approval.stage=allApproved?"general":"coordinator";
        record.status="Em análise";
        S.addAudit(`Aprovação da macroestrutura Módulo ${moduleId}: ${record.name}`,current().name,"Segurança",`Perfis solicitados: ${(record.roleKeys||[record.roleKey,...(record.additionalRoles||[])]).map(key=>S.findRole(key)?.label||key).join(", ")}. ${allApproved?"Todas as macroestruturas aprovaram; encaminhado à coordenação geral.":"Aguardando aprovação das demais macroestruturas."}`);
      } else {
        if (!canReview(record)) return;
        if (!window.confirm(`Aprovar definitivamente o acesso de ${record.name}?`)) return;
        if (!confirmHierarchyPassword()) return;
        record.approval=record.approval||{coordinator:"approved",general:"pending",stage:"general"};
        record.approval.general="approved";record.approval.stage="approved";record.status="Ativo";
        S.addAudit(`Acesso aprovado definitivamente: ${record.name}`,current().name,"Segurança",`Módulos autorizados: ${requestedModules(record).join(", ")}; perfis: ${(record.roleKeys||[record.roleKey,...(record.additionalRoles||[])]).map(key=>S.findRole(key)?.label||key).join(", ")}.`);
      }
    } else {
      if (!authorized(writeRight[kind])) return;
      const previousStatus = record.status;
      record.status = record.status === "Ativo" ? "Inativo" : "Ativo";
      S.addAudit(`Situação alterada: ${record.name}`,current().name,kind === "users" ? "Usuários" : "Situação",`O status do registro mudou de “${previousStatus}” para “${record.status}”.`,{target:`${kind}: ${record.name}`,module:1});
    }
    if (kind === "users") {
      const accounts = S.getRegisteredAccounts();
      const account = accounts.find(a => a.email.toLowerCase() === String(record.email).toLowerCase());
      if (account) { account.status = record.status; account.roleKey = record.roleKey || account.roleKey; account.roleKeys = [account.roleKey, ...(record.additionalRoles || [])]; account.approval = record.approval; localStorage.setItem("sistidRegisteredAccounts",JSON.stringify(accounts)); }
    }
    if(!(kind==="users"&&record.status==="Em análise")) S.addAudit(`${record.status === "Ativo" ? "Acesso aprovado na etapa final" : record.status === "Em análise" ? "Aprovação parcial; aguardando outras macroestruturas" : "Registro inativado"}: ${record.name}`,current().name,kind === "users" ? "Segurança" : "Situação",`Perfis: ${(record.additionalRoles || []).map(key=>S.findRole(key)?.label || key).join(", ") || "nenhum"}; etapa: ${record.approval?.stage || "legado"}.`);
    S.save(); renderRows(); S.toast(record.status === "Ativo" ? "Acesso aprovado e ativado." : record.status === "Em análise" ? (record.approval?.stage==="general"?"Macroestruturas aprovadas. Falta a aprovação final da coordenação geral.":"Aprovação da macroestrutura registrada.") : `Situação atualizada para ${record.status}.`);
  }
  function refuseUser(id) {
    const record = S.db.users.find(u => Number(u.id) === Number(id));
    if (kind !== "users" || !canReview(record)) return;
    if (!window.confirm(`Recusar a solicitação de ${record.name}?`)) return;
    if (!confirmHierarchyPassword()) return;
    record.status = "Recusado";
    record.approval = {...(record.approval || {}), stage:"rejected", rejectedBy:current().name};
    const accounts = S.getRegisteredAccounts();
    const account = accounts.find(a => a.email.toLowerCase() === String(record.email).toLowerCase());
    if (account) { account.status = "Recusado"; localStorage.setItem("sistidRegisteredAccounts",JSON.stringify(accounts)); }
    S.addAudit("Solicitação recusada: " + record.name,current().name,"Segurança",`A solicitação de ${record.name} (${record.email}) foi recusada. O acesso permanece bloqueado. Etapa registrada: ${record.approval.stage}.`,{target:`Usuário: ${record.name} (${record.email})`,module:1,result:"Recusada"});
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
      S.addAudit(`Usuário excluído: ${record.name} (${record.email})`, current().name, "Segurança",`A conta foi removida da lista de usuários e a conta de autenticação vinculada a ${record.email} também foi removida do armazenamento local.`,{target:`Usuário: ${record.name} (${record.email})`,module:1,result:"Excluído"});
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
    if (!record || !canValidate(record)) { S.toast("Você não está vinculado a esta terra indígena."); return; }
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
      S.addAudit(`Cadastro territorial validado: ${record.name}`,current().name,"Comunidades");
      S.toast("Terra indígena validada.");
    }
    S.save(); renderRows();
  }
  function manageVillages(id) {
    if (!authorized("communities:write")) return;
    const record = S.db.communities.find(item => Number(item.id) === Number(id));
    if (!record) return;
    const currentList = (record.villages || []).join(", ");
    const entered = window.prompt(`Aldeias vinculadas à ${record.name}.
Informe os nomes separados por vírgula:`,currentList);
    if (entered === null) return;
    record.villages = entered.split(",").map(name => name.trim()).filter(Boolean);
    S.addAudit(`Submódulo de aldeias atualizado: ${record.name}`,current().name,"Aldeias",`Aldeias vinculadas à terra ${record.name}: ${record.villages.join(", ") || "nenhuma"}.`);
    S.save(); renderRows(); S.toast("Aldeias desta terra atualizadas.");
  }

  function authorizeTerritory(id) {
    if (!authorized("communities:write")) return;
    const record = S.db.communities.find(item => Number(item.id) === Number(id));
    if (!record) return;
    if (!window.confirm(`Autorizar somente a Terra Indígena “${record.name}”? Nenhuma outra terra será alterada.`)) return;
    record.territoryAuthorized = true;
    record.territoryAuthorizedBy = current().name;
    record.territoryAuthorizedAt = new Date().toISOString();
    S.addAudit(`Autorização territorial individual concedida: ${record.name}`,current().name,"Terras indígenas",`Somente a terra ${record.name} foi autorizada; aldeias vinculadas: ${(record.villages || []).join(", ") || "não cadastradas"}.`);
    S.save(); renderRows(); S.toast(`Acesso autorizado somente para ${record.name}.`);
  }

  S.initCrud = function (name) {
    kind = name;
    if (!authorized(readRight[kind]) && !(kind === "users" && S.canReviewUsers()) && !(kind === "communities" && authorized("communities:public"))) { window.location.replace("dashboard.html"); return; }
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
      if (button.dataset.action === "toggle") toggleStatus(id,button.dataset.module ? Number(button.dataset.module) : null);
      if (button.dataset.action === "refuse") refuseUser(id);
      if (button.dataset.action === "delete-user") deleteUser(id);
      if (button.dataset.action === "validate") validateCommunity(id,false);
      if (button.dataset.action === "correction") validateCommunity(id,true);
      if (button.dataset.action === "authorize-territory") authorizeTerritory(id);
      if (button.dataset.action === "manage-villages") manageVillages(id);
    });
    document.getElementById("recordForm").addEventListener("submit",saveRecord);
    document.getElementById("closeModal").addEventListener("click",closeForm);
    document.getElementById("cancelModal").addEventListener("click",closeForm);
    if (kind === "communities" && authorized("communities:validate") && !authorized("communities:write")) {
      document.querySelector(".page-head p").textContent = "Consulte e valide apenas a Terra Indígena vinculada ao seu e-mail, ou solicite correção ao gestor.";
    }
    renderRows();
  };
})();
