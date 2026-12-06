/* Seleção visual de módulo e perfil: mantém selects originais como fonte de dados. */
(function () {
  "use strict";
  const S = window.SISTID = window.SISTID || {};
  const glyphs={1:'account_balance',2:'eco',3:'school',4:'science',5:'monitoring',6:'forum',7:'folder_open',8:'location_on'};
  const icon=id=>`<span class="si-symbol" aria-hidden="true">${glyphs[id]||glyphs[1]}</span>`;
  const esc = value => S.escapeHTML(String(value ?? ""));

  S.mountModuleRoleButtons = function ({moduleSelect, roleSelect, moduleGrid, roleGrid, includeAdmin = false, onChange = () => {}}) {
    if (!moduleSelect || !roleSelect || !moduleGrid || !roleGrid) return null;
    moduleSelect.innerHTML = '<option value="">Escolha um módulo</option>' +
      S.MODULES.map(m => `<option value="${m.id}">Módulo ${m.id} — ${esc(m.short)}</option>`).join("");

    function availableRoles() {
      return S.rolesForModule(Number(moduleSelect.value), includeAdmin);
    }
    function renderModules() {
      const selected = moduleSelect.value;
      moduleGrid.innerHTML = S.MODULES.map(m => {
        const active = selected === String(m.id);
        const total = S.rolesForModule(m.id, includeAdmin).length;
        return `<button type="button" class="module-option${active ? " is-selected" : ""}" data-module="${m.id}" aria-pressed="${active}" aria-label="Módulo ${m.id}: ${esc(m.short)}">
           <span class="module-option-top"><span class="module-option-glyph">${icon(m.id)}</span><span class="module-option-check" aria-hidden="true"><span class="si-symbol" aria-hidden="true">check</span></span></span>
           <span class="module-option-title">${esc(m.short)}</span><span class="module-option-foot">Módulo ${String(m.id).padStart(2,"0")} <span aria-hidden="true">·</span> ${total} ${total === 1 ? "perfil" : "perfis"}</span>
        </button>`;
      }).join("");
    }
    function renderRoles() {
      const roles = availableRoles();
      const chosen = roleSelect.value;
      roleGrid.classList.toggle("is-empty", !roles.length);
      if (!moduleSelect.value) {
        roleGrid.innerHTML = `<div class="role-picker-empty"><span class="empty-glyph" aria-hidden="true"><span class="si-symbol" aria-hidden="true">info</span></span><strong>Primeiro, escolha seu módulo.</strong><span>Os perfis disponíveis vão aparecer aqui.</span></div>`;
      } else if (!roles.length) {
        roleGrid.innerHTML = `<div class="role-picker-empty"><span class="empty-glyph" aria-hidden="true"><span class="si-symbol" aria-hidden="true">info</span></span><strong>Nenhum perfil disponível.</strong><span>Consulte a administração do SISTID.</span></div>`;
      } else {
        roleGrid.innerHTML = roles.map((role,index) => {
          const active = role.key === chosen;
          return `<button type="button" class="profile-option${active ? " is-selected" : ""}" data-role="${esc(role.key)}" aria-pressed="${active}" title="${esc(role.description || role.label)}">
            <span class="profile-option-monogram">${esc(role.initials || S.initials(role.label))}</span>
            <span class="profile-option-copy"><strong>${esc(role.label)}</strong><small>${esc(role.description || "Perfil do módulo selecionado.")}</small></span>
            <span class="profile-option-indicator" aria-hidden="true">${active ? '<span class="si-symbol" aria-hidden="true">check</span>' : ""}</span>
          </button>`;
        }).join("");
      }
    }
    function refresh({ preserveRole = false } = {}) {
      const selectedRole = preserveRole ? roleSelect.value : "";
      const roles = availableRoles();
      roleSelect.innerHTML = '<option value="">Selecione seu perfil</option>' + roles.map(r => `<option value="${esc(r.key)}">${esc(r.label)}</option>`).join("");
      roleSelect.disabled = !roles.length;
      roleSelect.value = roles.some(r => r.key === selectedRole) ? selectedRole : "";
      renderModules();
      renderRoles();
      onChange({module: S.MODULES.find(m => String(m.id) === moduleSelect.value) || null,
        role: roles.find(r => r.key === roleSelect.value) || null, roles});
    }
    moduleGrid.addEventListener("click", event => {
      const button = event.target.closest("button[data-module]");
      if (!button || !moduleGrid.contains(button)) return;
      if (moduleSelect.value === button.dataset.module) return;
      moduleSelect.value = button.dataset.module;
      refresh();
    });
    roleGrid.addEventListener("click", event => {
      const button = event.target.closest("button[data-role]");
      if (!button || !roleGrid.contains(button)) return;
      roleSelect.value = button.dataset.role;
      renderRoles();
      const roles = availableRoles();
      onChange({module: S.MODULES.find(m => String(m.id) === moduleSelect.value) || null,
        role: roles.find(r => r.key === roleSelect.value) || null, roles});
    });
    moduleSelect.addEventListener("change", () => refresh());
    roleSelect.addEventListener("change", () => {
      renderRoles();
      const roles = availableRoles();
      onChange({module: S.MODULES.find(m => String(m.id) === moduleSelect.value) || null,
        role: roles.find(r => r.key === roleSelect.value) || null, roles});
    });
    refresh({preserveRole:true});
    return {refresh};
  };
})();
