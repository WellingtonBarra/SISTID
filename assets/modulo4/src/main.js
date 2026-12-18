import { temAcessoOffline } from './acesso-offline.js'
import App from './App.js'
import { encerrarSessao, iniciarDemo, iniciarSessao, entrarNoCaderno } from './api.js'
import { html, mount, view } from './view.js'

const embedded = window.parent !== window && new URLSearchParams(location.search).get('sistid') === '1'
const paginaEstatica = Boolean(document.querySelector('meta[name="sistid-publicacao"][content="github-pages"]'))
if (embedded) document.documentElement.classList.add('sistid-embedded')

function Entrada() {
  const [session, setSession] = this.state('session', null)
  const [error, setError] = this.state('error', '')
  const [oferecerOffline, setOferecerOffline] = this.state('oferecerOffline', false)
  const login = async token => {
    const generation = this.generation = (this.generation || 0) + 1
    setSession(null)
    setOferecerOffline(false)
    setError('')
    try {
      const verified = await iniciarSessao(token)
      if (generation === this.generation) setSession(verified)
    } catch (err) {
      if (generation === this.generation) {
        setError(err.message)
        setOferecerOffline(!err.status && temAcessoOffline())
      }
    }
  }
  const logout = () => {
    this.generation++
    document.getElementById('sistid-confirmation')?.close()
    encerrarSessao()
    setOferecerOffline(false)
    setSession(null)
    setError('A sessão foi encerrada. Abra o Módulo 4 pelo portal para continuar.')
  }
  this.effect('portal', () => {
    const receber = event => {
      if (!embedded || event.origin !== location.origin || event.source !== window.parent) return
      if (event.data?.sistidIntegration === 'logout') logout()
      if (event.data?.sistidIntegration === 'session' && typeof event.data.accessToken === 'string') {
        login(event.data.accessToken)
      }
    }
    window.addEventListener('message', receber)
    window.addEventListener('sistid-sessao-expirada', logout)
    const pedirSessao = () => {
      if (embedded) window.parent.postMessage({ sistidIntegration: 'request-session' }, location.origin)
    }
    login(window.SISTID_SESSION?.accessToken)
    pedirSessao()
    window.addEventListener('online', pedirSessao)
    return () => {
      window.removeEventListener('message', receber)
      window.removeEventListener('sistid-sessao-expirada', logout)
      window.removeEventListener('online', pedirSessao)
    }
  }, [])
  this.effect('validade', () => {
    if (!session?.expira_em || session.modo === 'development') return
    let timer
    const verificar = () => {
      const restante = Date.parse(session.expira_em) - Date.now()
      if (!(restante > 0)) logout()
      else {
        clearTimeout(timer)
        timer = setTimeout(verificar, Math.min(restante, 2147483647))
      }
    }
    verificar()
    document.addEventListener('visibilitychange', verificar)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', verificar)
    }
  }, [session])
  if (session) return view(App, { key: session.user, onLogout: logout })
  return html`<main class="session-entry">
    <p class="research-kicker">SISTID · Módulo 4</p>
    <h1>${error ? 'Acesso ao módulo' : 'Conectando ao módulo…'}</h1>
    ${error && html`<p role="alert">${error}</p><button type="button" class="btn secondary"
      onClick="${() => { if (embedded) window.parent.postMessage({ sistidIntegration: 'request-session' }, location.origin); login(window.SISTID_SESSION?.accessToken) }}">Tentar novamente</button>`}
    ${oferecerOffline && html`<form class="offline-unlock" onSubmit="${async e => {
      e.preventDefault()
      const field = e.currentTarget.elements.senha
      try { const ctx = await entrarNoCaderno(field.value); field.value = ''; setSession(ctx) }
      catch (err) { setError(err.message) }
    }}"><label>Senha do caderno neste aparelho<input type="password" name="senha" required autocomplete="current-password"></label>
      <button class="btn primary">Abrir caderno offline</button></form>`}
  </main>`
}
const demoPublica = paginaEstatica || new URLSearchParams(location.search).get('demo') === '1'
if (demoPublica) iniciarDemo()
mount(document.getElementById('root'), demoPublica ? function IntegratedApp(){return view(App,{onLogout:()=>window.SISTID_PORTAL.logout()})} : Entrada)
if (!demoPublica && 'serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register(new URL('../campo-sw.js', import.meta.url)).catch(() => {
    window.dispatchEvent(new Event('sistid-offline-indisponivel'))
  })
}
