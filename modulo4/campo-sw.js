const scope = new URL(self.registration.scope)
const prefixo = 'sistid-m4:' + scope.pathname + ':estaticos:'
const VERSION = prefixo + '34'
const asset = (path) => new URL(path, scope).href

// Percorre as importações reais para que um primeiro download já inclua o aplicativo inteiro.
async function preparar() {
  const cache = await caches.open(VERSION)
  const pendentes = [asset('modulo4.html'), asset('campo.webmanifest')]
  const vistos = new Set()
  while (pendentes.length) {
    const url = pendentes.pop()
    if (vistos.has(url)) continue
    vistos.add(url)
    const resposta = await fetch(url, { cache: 'reload' })
    if (!resposta.ok) throw new Error('Falha ao baixar os arquivos do aplicativo')
    const ext = new URL(url).pathname
    if (ext.endsWith('.webmanifest')) {
      const manifesto = await resposta.clone().json()
      for (const icone of manifesto.icons) pendentes.push(new URL(icone.src, url).href)
    } else if (/\.(?:html|js|css)$/.test(ext)) {
      const texto = await resposta.clone().text()
      let referencias
      if (ext.endsWith('.html')) {
        referencias = texto.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g)
      } else if (ext.endsWith('.css')) {
        referencias = texto.matchAll(/url\(["']?(\.{1,2}\/[^"')]+)["']?\)/g)
      } else {
        referencias = texto.matchAll(/(?:from\s*|import\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+\.(?:js|png))['"]/g)
      }
      for (const [, ref] of referencias) pendentes.push(new URL(ref, url).href)
    }
    await cache.put(url, resposta)
  }
}
self.addEventListener('install', (event) => event.waitUntil(preparar().then(() => self.skipWaiting())))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const nome of await caches.keys()) {
    if ((nome.startsWith(prefixo) && nome !== VERSION) || nome === 'sistid-m4-estaticos-v1-' + scope.pathname) {
      await caches.delete(nome)
    }
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.href.startsWith(scope.href)) return
  const local = url.pathname.slice(scope.pathname.length)
  if (event.request.mode === 'navigate' && ['', 'modulo4.html'].includes(local)) {
    event.respondWith((async () => (await (await caches.open(VERSION)).match(asset('modulo4.html'))) || fetch(event.request))())
  } else if (/^src\/[\w/.\-]+\.(?:js|css|png|woff2)$/.test(local) || local === 'campo.webmanifest') {
    event.respondWith(caches.open(VERSION).then(async cache => {
      const salva = await cache.match(event.request, { ignoreVary: true })
      if (salva) return salva
      return fetch(event.request)
    }))
  }
})
