/* Seleção visual de módulo e perfil: mantém selects originais como fonte de dados. */
(function () {
  "use strict";
  const S = window.SISTID = window.SISTID || {};
  const glyphs = {
    1: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    2: '<path d="M20 4c-9 0-15 4-15 12 0 3 2 5 5 5 8 0 12-6 10-17Z"/><path d="M5 21c2-7 6-11 12-14"/>',
    3: '<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
    4: '<circle cx="10" cy="10" r="5"/><path d="m14 14 7 7M9 7v6m-3-3h6"/>',
    5: '<path d="M3 19h18M5 16l5-6 4 3 5-7"/><path d="M16 6h3v3"/>',
    6: '<path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/><path d="M12 3v12M8 8l4-5 4 5"/>',
    7: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Z"/><path d="M3 12h18"/>',
    8: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  const icon = id => `<svg class="module-option-icon" viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[id] || glyphs[1]}</svg>`;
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
           <span class="module-option-top"><span class="module-option-glyph">${icon(m.id)}</span><span class="module-option-check" aria-hidden="true">✓</span></span>
           <span class="module-option-title">${esc(m.short)}</span><span class="module-option-foot">Módulo ${String(m.id).padStart(2,"0")} <span aria-hidden="true">·</span> ${total} ${total === 1 ? "perfil" : "perfis"}</span>
        </button>`;
      }).join("");
    }
    function renderRoles() {
      const roles = availableRoles();
      const chosen = roleSelect.value;
      roleGrid.classList.toggle("is-empty", !roles.length);
      if (!moduleSelect.value) {
        roleGrid.innerHTML = `<div class="role-picker-empty"><span class="empty-glyph" aria-hidden="true">◈</span><strong>Primeiro, escolha seu módulo.</strong><span>Os perfis disponíveis vão aparecer aqui.</span></div>`;
      } else if (!roles.length) {
        roleGrid.innerHTML = `<div class="role-picker-empty"><span class="empty-glyph" aria-hidden="true">◇</span><strong>Nenhum perfil disponível.</strong><span>Consulte a administração do SISTID.</span></div>`;
      } else {
        roleGrid.innerHTML = roles.map((role,index) => {
          const active = role.key === chosen;
          return `<button type="button" class="profile-option${active ? " is-selected" : ""}" data-role="${esc(role.key)}" aria-pressed="${active}" title="${esc(role.description || role.label)}">
            <span class="profile-option-monogram">${esc(role.initials || S.initials(role.label))}</span>
            <span class="profile-option-copy"><strong>${esc(role.label)}</strong><small>${esc(role.description || "Perfil do módulo selecionado.")}</small></span>
            <span class="profile-option-indicator" aria-hidden="true">${active ? "✓" : ""}</span>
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
