/* Destinos de integração informados pela equipe responsável (protótipo).
 * Nenhuma credencial ou token é colocado na URL. Autorização real requer backend/SSO.
 */
(function () {
  "use strict";
  const S = window.SISTID = window.SISTID || {};
  S.appBaseURL = () => new URL("./", document.body.dataset.page ? new URL("../../../",location.href) : location.href);
  // Para disponibilizar o mesmo destino a TODOS os aparelhos, a equipe deve
  // preencher e publicar este objeto no arquivo JS. A edição na interface
  // administrativa cria APENAS uma preferência local para testes.
  const DEPLOYED_MODULE_URLS = {2:"modulo2.html",3:"modulo3.html",4:"modulo4.html",5:"modulo5.html",6:"modulo6.html",7:"modulo7.html",8:"modulo8.html"};
  S.getModuleRoutes = () => ({...DEPLOYED_MODULE_URLS,
    ...(S.db && S.db.moduleRoutes && typeof S.db.moduleRoutes === "object" ? S.db.moduleRoutes : {})});
  S.getModuleRoute = id => String(S.getModuleRoutes()[String(Number(id))] || "").trim();
  // O Módulo 5 possui perfis locais próprios. Prepara o perfil de entrada
  // antes do redirecionamento, respeitando o vínculo central autenticado.
  S.prepareModuleEntry = (id, profile) => {
    if (Number(id) !== 5 || !profile) return;
    const keys = S.getRoleKeys(profile);
    const coordinatorKey = keys.find(key => /^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(key));
    const coordinatorModule = coordinatorKey === "coord_modulo" ? 1 : Number(coordinatorKey?.match(/coord_modulo_(\d+)/)?.[1] || 0);
    const isCoordinatorOfM5 = Boolean(coordinatorKey && coordinatorModule === 5);
    const isGeneralCoordinator = keys.includes("coord_geral");
    const m5Profile = keys.includes("m5_lideranca") ? "lideranca"
      : (keys.includes("gestor") || isCoordinatorOfM5 || isGeneralCoordinator) ? "gestor"
      : "lideranca"; // Acesso de consulta por padrão ao entrar no M5 vindo de outro módulo.
    try { localStorage.setItem("sistid-perfil", m5Profile); } catch (_) {}
  };
  S.resolveModuleRoute = (id, input = S.getModuleRoute(id)) => {
    if (Number(id) === 1) return new URL("modulo1.html", S.appBaseURL()).href;
    const value = String(input || "").trim();
    if (!value || /[\u0000-\u001f\u007f]/.test(value) || value.startsWith("//") || value.startsWith("\\")) return null;
    try {
      const url = new URL(value, S.appBaseURL());
      const allowed = (url.protocol === "file:" && location.protocol === "file:") || url.protocol === "https:" ||
        (url.protocol === "http:" && (url.origin === location.origin || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)));
      if (!allowed || url.username || url.password) return null;
      return url.href;
    } catch (_) { return null; }
  };
  // O destino principal vem do(s) perfil(is) ATRIBUÍDO(S). Direitos adicionais de um
  // papel (ex.: gestor M1 com acesso também ao M5) não mudam sua página inicial.
  S.assignedModules = profile => S.getRoleKeys(profile).includes("sistid_admin_global") || S.isModuleCoordinator?.(profile) ? S.MODULES.map(module=>module.id) : [...new Set(S.getRoleKeys(profile)
    .map(key => S.findRole(key))
    .filter(Boolean)
    .filter(role => S.canSeeModule(role.module, profile))
    .map(role => Number(role.module)))].sort((a,b) => a-b);
  S.loginDestination = profile => {
    if(S.getRoleKeys(profile).includes("sistid_admin_global")) return new URL("assets/modulo1/pages/modules.html", S.appBaseURL()).href;
    const modules = S.assignedModules(profile);
    const coordinatorKey = S.getRoleKeys(profile).find(key => /^coord_modulo(?:_[1-8])?(?:_(?:total|intermediate))?$/.test(key));
    const coordinatorRole = coordinatorKey ? S.findRole(coordinatorKey) : null;
    const coordinatorModule = coordinatorKey === "coord_modulo" ? 1 : Number(coordinatorRole?.module || coordinatorKey?.match(/coord_modulo_(\d+)/)?.[1] || 1);
    if (coordinatorKey && coordinatorModule >= 1 && coordinatorModule <= 8 && S.canSeeModule(coordinatorModule, profile)) {
      S.prepareModuleEntry(coordinatorModule, profile);
      return S.resolveModuleRoute(coordinatorModule) || new URL("assets/modulo1/pages/modules.html", S.appBaseURL()).href;
    }
    const preferred = Number(profile?.preferredModule);
    // Preferência cadastrada: só influencia o destino se o perfil realmente
    // possuir a permissão de entrada correspondente (M5 compartilha Gestor M1).
    if (modules.length === 1 && preferred && S.canSeeModule(preferred, profile)) {
      S.prepareModuleEntry(preferred, profile);
      return S.resolveModuleRoute(preferred) || new URL("assets/modulo1/pages/modules.html", S.appBaseURL()).href;
    }
    if (modules.length === 1) {
      S.prepareModuleEntry(modules[0], profile);
      const destination = S.resolveModuleRoute(modules[0]);
      if (destination) return destination;
    }
    return new URL("assets/modulo1/pages/modules.html", S.appBaseURL()).href;
  };
  S.openModule = (id, profile) => {
    const module = S.MODULES.find(m => m.id === Number(id));
    if (!module || !S.canSeeModule(Number(id), profile)) return {ok:false, reason:"permission"};
    if(new URLSearchParams(location.search).get("sistid")==="1") {
      parent.postMessage({sistidIntegration:"navigate",moduleId:module.id},"*");
      return {ok:true};
    }
    const destination = S.resolveModuleRoute(module.id);
    if (!destination) return {ok:false, reason:"missing-route"};
    S.prepareModuleEntry(module.id, profile);
    location.assign(destination);
    return {ok:true};
  };
})();
