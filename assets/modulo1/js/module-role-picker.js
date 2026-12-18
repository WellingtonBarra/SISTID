/* Seletor progressivo: permite vários módulos e vários perfis por solicitação. */
(function () {
  "use strict";
  const S = window.SISTID = window.SISTID || {};
  const glyphs={1:'account_balance',2:'eco',3:'school',4:'science',5:'monitoring',6:'forum',7:'folder_open',8:'location_on'};
  const esc = value => S.escapeHTML(String(value ?? ""));
  S.mountModuleRoleButtons = function ({moduleSelect, roleSelect, moduleGrid, roleGrid, includeAdmin = false, onChange = () => {}}) {
    if (!moduleSelect || !roleSelect || !moduleGrid || !roleGrid) return null;
    const selectedModules = new Set();
    const selectedRoles = new Set();
    moduleSelect.innerHTML = S.MODULES.map(m => `<option value="${m.id}">Módulo ${m.id} — ${esc(m.short)}</option>`).join("");
    moduleSelect.multiple = true;
    roleSelect.multiple = true;
    function syncSelects() {
      [...moduleSelect.options].forEach(o => o.selected = selectedModules.has(Number(o.value)));
      const allowed = new Set(S.MODULES.filter(m=>selectedModules.has(m.id)).flatMap(m=>S.rolesForModule(m.id,includeAdmin).map(r=>r.key)));
      [...selectedRoles].forEach(k=>{if(!allowed.has(k))selectedRoles.delete(k);});
      const allRoles = S.MODULES.filter(m=>selectedModules.has(m.id)).flatMap(m=>S.rolesForModule(m.id,includeAdmin));
      roleSelect.innerHTML = allRoles.map(r=>`<option value="${esc(r.key)}">${esc(r.label)}</option>`).join("");
      [...roleSelect.options].forEach(o=>o.selected=selectedRoles.has(o.value));
      roleSelect.disabled = !selectedModules.size;
    }
    function renderModules() {
      moduleGrid.innerHTML = S.MODULES.map(m => {
        const active = selectedModules.has(m.id), total=S.rolesForModule(m.id,includeAdmin).length;
        return `<button type="button" class="module-option${active?' is-selected':''}" data-module="${m.id}" aria-pressed="${active}" aria-label="Módulo ${m.id}: ${esc(m.short)}"><span class="module-option-top"><span class="module-option-glyph"><span class="si-symbol" aria-hidden="true">${glyphs[m.id]||'apps'}</span></span><span class="module-option-check" aria-hidden="true"><span class="si-symbol">check</span></span></span><span class="module-option-title">${esc(m.short)}</span><span class="module-option-foot">Módulo ${String(m.id).padStart(2,'0')} · ${total} perfis</span></button>`;
      }).join('');
    }
    function renderRoles() {
      if(!selectedModules.size){roleGrid.innerHTML='<div class="role-picker-empty"><strong>Primeiro, selecione um ou mais módulos.</strong><span>Os perfis correspondentes aparecerão nesta área.</span></div>';roleGrid.classList.add('is-empty');return;}
      const groups=S.MODULES.filter(m=>selectedModules.has(m.id)).map(m=>({module:m,roles:S.rolesForModule(m.id,includeAdmin)}));
      roleGrid.classList.toggle('is-empty',!groups.some(g=>g.roles.length));
      roleGrid.innerHTML=groups.map(({module,roles})=>`<section class="role-module-group"><h4>Módulo ${module.id} — ${esc(module.short)}</h4>${roles.length?roles.map(role=>{const active=selectedRoles.has(role.key);return `<label class="profile-option profile-option-check${active?' is-selected':''}"><input type="checkbox" data-role="${esc(role.key)}" ${active?'checked':''}><span class="profile-option-monogram">${esc(role.initials||S.initials(role.label))}</span><span class="profile-option-copy"><strong>${esc(role.label)}</strong><small>${esc(role.description||'Perfil disponível neste módulo.')}</small></span><span class="profile-option-indicator" aria-hidden="true">${active?'<span class="si-symbol">check</span>':''}</span></label>`}).join(''):'<p class="field-assist">Nenhum perfil disponível neste módulo.</p>'}</section>`).join('');
    }
    function notify() {
      const modules=S.MODULES.filter(m=>selectedModules.has(m.id));
      const roles=S.MODULES.filter(m=>selectedModules.has(m.id)).flatMap(m=>S.rolesForModule(m.id,includeAdmin)).filter(r=>selectedRoles.has(r.key));
      const primary=roles[0]||null;
      onChange({module:modules[0]||null,modules,role:primary,roles,selectedModules:[...selectedModules],selectedRoles:[...selectedRoles]});
    }
    function refresh() { syncSelects();renderModules();renderRoles();notify(); }
    moduleGrid.addEventListener('click',e=>{const b=e.target.closest('[data-module]');if(!b)return;const id=Number(b.dataset.module);selectedModules.has(id)?selectedModules.delete(id):selectedModules.add(id);refresh();});
    roleGrid.addEventListener('change',e=>{const input=e.target.closest('input[data-role]');if(!input)return;input.checked?selectedRoles.add(input.dataset.role):selectedRoles.delete(input.dataset.role);syncSelects();renderModules();renderRoles();notify();});
    moduleSelect.addEventListener('change',()=>{selectedModules.clear();[...moduleSelect.selectedOptions].forEach(o=>selectedModules.add(Number(o.value)));refresh();});
    roleSelect.addEventListener('change',()=>{selectedRoles.clear();[...roleSelect.selectedOptions].forEach(o=>selectedRoles.add(o.value));renderRoles();notify();});
    refresh();
    return {refresh, setSelection:(modules,roles)=>{selectedModules.clear();selectedRoles.clear();(modules||[]).forEach(id=>selectedModules.add(Number(id)));(roles||[]).forEach(key=>selectedRoles.add(key));refresh();}, getSelectedModules:()=>[...selectedModules],getSelectedRoles:()=>[...selectedRoles]};
  };
})();
