/* SISTID offline: guarda somente arquivos estáticos do protótipo.
 * Os cadastros continuam no armazenamento local do navegador (não são enviados pelo SW).
 * Alterar CACHE_VERSION quando houver mudanças no aplicativo. */
const CACHE_VERSION = "sistid-static-v18-kit-34-logo";
const CACHE_PREFIX = "sistid-static-";
const OFFLINE_FILES = [
  "./", "./index.html", "./manifest.webmanifest",
  "../assets/icon-192.png", "../assets/icon-512.png", "../assets/sistid-marca-oficial.png", "../assets/sistid-emblema.png",
  "./css/styles.css", "./css/recomposicao.css", "./css/estrutura.css", "../assets/logoregular.png", "../assets/logovermelha.png", "../assets/simbolobranco.png", "./js/estrutura.js", "./js/icons.js", "./js/structure-data.js",
  "./js/theme.js", "./js/data.js", "./js/roles.js", "./js/demo-picker.js", "./js/module-role-picker.js", "./js/utils.js", "./js/module-routing.js", "./js/auth.js",
  "./js/app.js", "./js/crud.js", "./js/layout.js", "./js/offline.js",
  "./js/pages/dashboard.js", "./js/pages/institutions.js", "./js/pages/communities.js",
  "./js/pages/users.js", "./js/pages/access.js", "./js/pages/audit.js",
  "./js/pages/modules.js", "./js/pages/help.js", "./js/pages/offline-page.js",
  "./pages/dashboard.html", "./pages/institutions.html", "./pages/communities.html",
  "./pages/users.html", "./pages/access.html", "./pages/audit.html",
  "./pages/modules.html", "./pages/help.html", "./pages/offline.html"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(OFFLINE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // HTML: tenta atualizar quando a rede estiver disponível; volta ao arquivo local sem rede.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.put(request, copy)));
      }
      return response;
    }).catch(async () => (await caches.match(request, {ignoreSearch:true})) || (await caches.match(new URL("./index.html", self.registration.scope)))));
    return;
  }
  // Interface em rede: buscar a versão atual primeiro. O antigo cache-first
  // mantinha demo-picker.js e CSS desatualizados mesmo após o push no GitHub.
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(() => caches.match(request, {ignoreSearch:true})));
});
