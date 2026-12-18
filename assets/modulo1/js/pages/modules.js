/* Catálogo e configuração de links oficiais dos módulos das outras equipes. */
(function () {
  "use strict";
  const S = window.SISTID;
  const grid = document.getElementById("modulesGrid");
  const profile = S.getCurrentProfile();
  const isManager = S.hasPermission("access:manage", profile);
  const panel = document.getElementById("moduleRoutesPanel");
  const fields = document.getElementById("moduleRoutesFields");
  const form = document.getElementById("moduleRoutesForm");
  function renderModules() {
    grid.innerHTML = S.MODULES.map(m => {
      const allowed = S.canSeeModule(m.id,profile);
      const address = S.resolveModuleRoute(m.id);
      const roles = S.getRoles().filter(role => (role.module === m.id || (m.id === 5 && role.key === "gestor")) && !/^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(role.key || ""));
      const action = !allowed ? '<span class="btn btn-disabled" aria-disabled="true">Sem permissão</span>'
        : address ? `<button class="btn btn-primary" type="button" data-open-module="${m.id}">Abrir módulo ${m.id} →</button>`
        : '<span class="btn btn-disabled" aria-disabled="true">Aguardando endereço</span>';
      return `<article class="panel module-card"><div class="module-identity"><div class="module-top"><span class="module-no">${String(m.id).padStart(2,"0")}</span><span class="tag ${allowed ? "tag-green" : "tag-gray"}">${allowed ? "Acesso permitido (demo)" : "Acesso não autorizado"}</span></div><h2>Módulo ${m.id} · ${S.escapeHTML(m.short)}</h2><p>${S.escapeHTML(m.description)}</p></div><div class="module-meta"><div class="module-roles"><b>Perfis previstos</b><span>${roles.length ? roles.map(role => S.escapeHTML(role.label)).join(" · ") : "A confirmar com a equipe"}</span></div><div class="module-bottom"><span class="subtext">${m.id === 1 ? "Painel do Módulo 1" : address ? "Integrado" : "Integração pendente"}</span>${action}</div></div></article>`;
    }).join("");
  }
  grid.addEventListener("click", event => {
    const button = event.target.closest("button[data-open-module]");
    if (!button) return;
    const result = S.openModule(Number(button.dataset.openModule), profile);
    if (!result.ok) S.toast(result.reason === "missing-route" ? "A equipe ainda não forneceu um endereço para este módulo." : "Seu perfil não tem permissão para acessar este módulo.");
  });
  if (isManager) {
    panel.classList.remove("hidden");
    fields.innerHTML = S.MODULES.filter(m=>m.id!==1).map(m => `<div class="route-field"><label for="route-${m.id}"><strong>Módulo ${m.id}</strong><span>${S.escapeHTML(m.short)}</span></label><input id="route-${m.id}" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://equipe.example.org/ ou caminho/relativo.html" value="${S.escapeHTML(S.getModuleRoute(m.id))}"><small id="route-error-${m.id}" class="route-field-error" aria-live="polite"></small></div>`).join("");
    document.getElementById("resetModuleRoutes").addEventListener("click", () => {
      if (!S.hasPermission("access:manage")) return;
      if (!window.confirm("Restaurar os destinos publicados no código? Os ajustes locais deste navegador serão descartados.")) return;
      S.db.moduleRoutes = {};
      S.addAudit("Destinos dos módulos restaurados para os padrões publicados", profile.name, "Segurança");
      S.save();
      S.MODULES.filter(m => m.id !== 1).forEach(m => {
        document.getElementById(`route-${m.id}`).value = S.getModuleRoute(m.id);
        document.getElementById(`route-error-${m.id}`).textContent = "";
      });
      S.toast("Destinos publicados restaurados.");
      renderModules();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!S.hasPermission("access:manage")) return;
      const updates = {};
      let invalid = false;
      S.MODULES.filter(m=>m.id!==1).forEach(m => {
        const raw = document.getElementById(`route-${m.id}`).value.trim();
        const error = document.getElementById(`route-error-${m.id}`);
        const valid = !raw || S.resolveModuleRoute(m.id,raw);
        error.textContent = valid ? "" : "Informe uma URL HTTPS ou caminho relativo válido (sem credenciais).";
        if (!valid) invalid = true;
        updates[m.id] = raw;
      });
      if (invalid) { S.toast("Corrija os endereços destacados antes de salvar."); return; }
      const old = S.getModuleRoutes();
      const changed = Object.keys(updates).filter(id => (old[id] || "") !== updates[id]);
      S.db.moduleRoutes = {...old, ...updates};
      changed.forEach(id => S.addAudit(`Destino de módulo ${id} ${updates[id] ? "definido/atualizado" : "removido"}`, profile.name, "Segurança"));
      S.save(); S.toast(changed.length ? "Destinos salvos neste navegador." : "Nenhuma alteração nos destinos.");
      renderModules();
    });
  }
  renderModules();
})();
