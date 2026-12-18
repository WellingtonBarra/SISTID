import { html, view } from './view.js'
import { pesquisasAPI as api, moduloAPI, getContext, updateContext } from './api.js'
import { Sidebar } from './components/Sidebar.js'
import { Topbar } from './components/Topbar.js'
import { Dashboard } from './components/Dashboard.js'
import { PesquisaList } from './components/Pesquisas/PesquisaList.js'
import { PesquisaDetail } from './components/Pesquisas/PesquisaDetail.js'
import { PesquisaForm } from './components/Pesquisas/PesquisaForm.js'
import { Toast, confirmarAcao } from './components/common/Common.js'
import { ArrowLeftIcon } from './components/common/Icons.js'
import { AcessoCampo } from './AcessoCampo.js'
import { reiniciarDemo } from './demo.js'
import Modules from './Modules.js'

const embedded =
  window.parent !== window && new URLSearchParams(location.search).get('sistid') === '1'
const initialRoute = location.hash.slice(1)
const routes = {
  pesquisador: ['dashboard', 'list', 'indicadores', 'bases', 'fontes'],
  administrador: ['dashboard', 'list', 'indicadores', 'bases', 'fontes', 'campo', 'comunitarios'],
  tecnico: ['campo'],
  lideranca: ['comunitarios'],
  gestor_funai: ['comunitarios', 'indicadores', 'fontes'],
}
const sharedRoles = {
  m4_pesquisador: 'pesquisador',
  m4_admin: 'administrador',
  m4_tecnico: 'tecnico',
  m4_lideranca: 'lideranca',
  m4_gestor_funai: 'gestor_funai',
}
const pageFor = (role, requested) => {
  const allowed = Object.hasOwn(routes, role) ? routes[role] : routes.pesquisador
  return allowed.includes(requested) ? requested : allowed[0]
}

function App({ onLogout }) {
  const [pesquisas, setPesquisas] = this.state('pesquisas', [])
  const [menuAberto, setMenuAberto] = this.state('menuAberto', false)
  const [selected, setSelected] = this.state('selected', null)
  const [mode, setModeState] = this.state('mode', () => pageFor(getContext().perfil, initialRoute))
  const [devCtx, setDevCtx] = this.state('devCtx', getContext)
  const [moduleVersion, setModuleVersion] = this.state('moduleVersion', 0)
  const [generalSummary, setGeneralSummary] = this.state('generalSummary', null)
  const [filter, setFilter] = this.state('filter', 'TODAS')
  const [query, setQuery] = this.state('query', '')
  const [busy, setBusy] = this.state('busy', false)
  const [loading, setLoading] = this.state('loading', true)
  const [listError, setListError] = this.state('listError', '')
  const [saveError, setSaveError] = this.state('saveError', '')
  const [toast, setToast] = this.state('toast', null)

  const titlesMap = {
    dashboard: 'Painel geral',
    list: 'Pesquisas',
    create: 'Nova pesquisa',
    edit: 'Editar pesquisa',
    indicadores: 'Indicadores',
    bases: 'Bases de dados',
    campo: 'Coleta em campo',
    comunitarios: 'Dados comunitários',
    fontes: 'Fontes oficiais',
  }
  const setMode = (page, fromHistory = false) => {
    const route = ['list', 'create', 'edit', 'detail'].includes(page) ? 'list' : page
    if (!embedded && !fromHistory && location.hash !== '#' + route) history.pushState(null, '', '#' + route)
    setModeState(page)
  }
  const sairDoFormulario = async () => {
    if (busy) return
    if (this.formDirty && !(await confirmarAcao('Volte para continuar editando ou descarte as alterações não salvas desta pesquisa.', {
      confirmar: 'Descartar alterações',
    }))) return
    setMode(mode === 'edit' ? 'detail' : 'list')
  }

  this.effect(
    'pageTitle',
    () => {
      const pageTitle =
        mode === 'detail' && selected ? selected.titulo : titlesMap[mode] || 'Pesquisas'
      document.title = `${pageTitle} | SISTID · Módulo 4`
    },
    [mode, selected],
  )

  this.effect(
    'sharedRoute',
    () => {
      if (!embedded) return
      const subview = ['create', 'edit', 'detail'].includes(mode) ? 'list' : mode
      const hash = '#' + subview
      if (location.hash !== hash) history.replaceState(history.state, '', hash)
      window.parent.postMessage(
        {
          sistidIntegration: 'route',
          path: location.pathname,
          hash,
        },
        location.origin,
      )
    },
    [mode],
  )

  const fecharMenu = () => { if (menuAberto) setMenuAberto(false) }

  this.effect('mobileMenu', () => {
    if (!menuAberto) return
    const mobile = window.matchMedia('(max-width: 800px)')
    const fechar = () => setMenuAberto(false)
    const teclado = event => { if (event.key === 'Escape') fechar() }
    document.getElementById('module-menu-close')?.focus()
    mobile.addEventListener('change', fechar)
    document.addEventListener('keydown', teclado)
    return () => {
      mobile.removeEventListener('change', fechar)
      document.removeEventListener('keydown', teclado)
      if (mobile.matches) document.getElementById('module-menu-open')?.focus()
    }
  }, [menuAberto])

  this.effect('contentPosition', () => {
    document.querySelector('.content-scroll')?.scrollTo(0, 0)
    setSaveError('')
  }, [mode])

  const notify = (message, isError = false) => setToast({ message, isError })

  this.effect(
    'toastTimer',
    () => {
      if (!toast) return
      const timer = window.setTimeout(() => setToast(null), 4000)
      return () => window.clearTimeout(timer)
    },
    [toast],
  )

  const reload = this.memo(
    'reload',
    () => async () => {
      const list = await api.listarTodas()
      setPesquisas(list)
      return list
    },
    [],
  )

  this.effect(
    'initialResearch',
    () => {
      setPesquisas([])
      setListError('')
      const role = devCtx.perfil
      if (role !== 'pesquisador' && role !== 'administrador') {
        setLoading(false)
        return
      }
      setLoading(true)
      let active = true
      api
        .listarTodas()
        .then((list) => {
          if (active) setPesquisas(list)
        })
        .catch((e) => {
          if (active) { setListError(e.message); notify(e.message, true) }
        })
        .finally(() => {
          if (active) setLoading(false)
        })
      return () => {
        active = false
      }
    },
    [devCtx.user, devCtx.territorio, devCtx.equipe, moduleVersion],
  )

  this.effect(
    'dashboardSummary',
    () => {
      if (
        mode !== 'dashboard' ||
        (devCtx.perfil !== 'pesquisador' && devCtx.perfil !== 'administrador')
      )
        return
      let active = true
      setGeneralSummary(null)
      moduloAPI
        .resumo()
        .then(summary => { if (active) setGeneralSummary(summary) })
        .catch(() => { if (active) setGeneralSummary(null) })
      return () => { active = false }
    },
    [mode, devCtx.perfil, devCtx.territorio, moduleVersion],
  )

  const setProfile = (perfil, requested) => {
    if (!['development','demo'].includes(getContext().modo) || !window.SISTID_PORTAL.canRole(perfil)) return
    const novo = updateContext({ perfil })
    setDevCtx(novo)
    setModuleVersion((v) => v + 1)
    setMode(pageFor(perfil, requested))
    setSelected(null)
    setPesquisas([])
    setGeneralSummary(null)
  }

  this.effect(
    'sharedNavigation',
    () => {
      let receivedRole = false
      const onMessage = (event) => {
        if (event.source !== window.parent || event.origin !== location.origin) return
        if (event.data?.sistidIntegration !== 'set-role') return
        const profile = sharedRoles[event.data.roleKey]
        if (typeof profile !== 'string') return
        const requested = receivedRole ? location.hash.slice(1) : initialRoute
        receivedRole = true
        if (profile !== getContext().perfil) setProfile(profile, requested)
      }
      const onHash = () => {
        setSelected(null)
        setMode(pageFor(getContext().perfil, location.hash.slice(1)), true)
      }
      if (embedded) window.addEventListener('message', onMessage)
      window.addEventListener('hashchange', onHash)
      return () => {
        window.removeEventListener('message', onMessage)
        window.removeEventListener('hashchange', onHash)
      }
    },
    [],
  )

  const setScope = (changes) => {
    setSelected(null)
    setMode(pageFor(getContext().perfil, mode))
    setDevCtx(updateContext(changes))
    setModuleVersion((v) => v + 1)
  }

  const navigate = (page) => {
    setMode(page)
    setModuleVersion((v) => v + 1)
  }

  const isAdmin = devCtx.perfil === 'administrador'
  const demo = devCtx.modo === 'demo'
  const isResearch = devCtx.perfil === 'pesquisador' || isAdmin
  const canIndicators = ['pesquisador', 'gestor_funai', 'administrador'].includes(devCtx.perfil)
  const canCommunity = ['lideranca', 'gestor_funai', 'administrador'].includes(devCtx.perfil)
  const canField = ['tecnico', 'administrador'].includes(devCtx.perfil)

  const open = async (id) => {
    setBusy(true)
    try {
      const p = await api.obter(id)
      setSelected(p)
      setMode('detail')
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  const save = async (data) => {
    setSaveError('')
    setBusy(true)
    try {
      const saved = mode === 'edit' ? await api.editar(selected.id, data) : await api.criar(data)
      await reload()
      setSelected(saved)
      setMode('detail')
      notify(mode === 'edit' ? 'Pesquisa atualizada com sucesso.' : 'Pesquisa criada com sucesso.')
    } catch (e) {
      setSaveError(e.message)
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  const deletePesquisa = async (id) => {
    setBusy(true)
    try {
      await api.remover(id)
      await reload()
      setSelected(null)
      setMode('list')
      notify('Pesquisa excluída com sucesso.')
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  const acao = async (callback, message, { openResult = false, usarPesquisaRetornada = false } = {}) => {
    setBusy(true)
    try {
      const result = await callback()
      if (usarPesquisaRetornada) {
        setSelected(result)
        setPesquisas(atuais => atuais.map(pesquisa => pesquisa.id === result.id ? result : pesquisa))
      } else {
        await reload()
        if (openResult) {
          setSelected(await api.obter(result.id))
          setMode('detail')
        } else if (selected?.id) {
          setSelected(await api.obter(selected.id))
        }
      }
      notify(message)
      return true
    } catch (e) {
      notify(e.message, true)
      return false
    } finally {
      setBusy(false)
    }
  }

  const filtradas = (() =>
    pesquisas.filter(
      (p) =>
        (filter === 'TODAS' || p.status === filter) &&
        (!query.trim() ||
          [p.titulo, p.territorio_id, p.responsavel_id].some((x) =>
            x?.toLowerCase().includes(query.toLowerCase().trim()),
          )),
    ))()

  const goList = (status = 'TODAS') => {
    setQuery('')
    setFilter(status)
    setMode('list')
  }

  const navPesquisaAtiva = ['list', 'create', 'edit', 'detail'].includes(mode)
  const localizacao = navPesquisaAtiva && mode !== 'list'
    ? ['Pesquisas', titlesMap[mode] || 'Detalhes']
    : [titlesMap[mode] || 'Pesquisas']

  return html`<div class="layout">
      <a class="skip-content" href="#main-content" inert="${menuAberto}"
        onClick="${event => { event.preventDefault(); document.getElementById('main-content').focus() }}">Pular para o conteúdo</a>
      ${!embedded && view(Sidebar, { mode, navigate, goList, isResearch, canField, canIndicators, canCommunity,
        navPesquisaAtiva, devCtx, menuAberto, fecharMenu, onLogout })}
      ${menuAberto && html`<div class="sidebar-overlay" aria-hidden="true" onClick="${fecharMenu}"></div>`}

      <div class="main-layout" inert="${menuAberto}">
        ${!embedded && view(Topbar, { devCtx, setProfile, setScope, localizacao, menuAberto,
          abrirMenu: () => setMenuAberto(true) })}
        <div class="content-scroll">
        <main class="content" id="main-content" tabindex="-1">
          ${demo && html`<div class="mod-message info">
            <strong>Demonstração com dados fictícios.</strong> Alterações salvas neste navegador.
            <button type="button" class="text-action" onClick="${async () => {
              if (!(await confirmarAcao('Restaurar os exemplos e apagar as alterações desta demonstração?', { confirmar: 'Restaurar exemplos' }))) return
              try { await reiniciarDemo(); location.reload() } catch (erro) { notify(erro.message, true) }
            }}">Restaurar exemplos</button>
          </div>`}
          ${
            mode === 'dashboard' &&
            view(Dashboard, {
              pesquisas,
              erro: listError,
              tentar: () => setModuleVersion(v => v + 1),
              generalSummary,
              loading,
              busy,
              setMode,
              goList,
              navigate,
              open,
            })
          }

          ${
            mode === 'list' &&
            view(PesquisaList, {
              pesquisas,
              filtradas,
              filter,
              setFilter,
              query,
              setQuery,
              loading,
              busy,
              open,
              setMode,
              reload,
              notify,
              onDelete: deletePesquisa,
              acao,
            })
          }

          ${
            (mode === 'create' || mode === 'edit') &&
            html`
              <div class="page-heading form-page-heading">
                <div>
                  <button
                    type="button"
                    class="back-link"
                    onClick="${sairDoFormulario}"
                  >
                    ${view(ArrowLeftIcon, { size: 14 })} Voltar às pesquisas
                  </button>
                  <h1>${mode === 'edit' ? 'Editar pesquisa' : 'Nova pesquisa'}</h1>
                  <p>Preencha os dados para ${mode === 'edit' ? 'atualizar' : 'cadastrar'} a pesquisa.</p>
                </div>
              </div>
              ${view(PesquisaForm, { key: mode === 'edit' ? selected?.id : 'nova', pesquisa: mode === 'edit' ? selected : null,
                busy, saveError, onSave: save, onDirty: dirty => { this.formDirty = dirty },
                onCancel: sairDoFormulario })}
            `
          }

          ${
            mode === 'detail' &&
            selected &&
            view(PesquisaDetail, {
              pesquisa: selected,
              origens: pesquisas, carregandoOrigens: loading, erroOrigens: listError,
              atualizarOrigens: () => setModuleVersion(v => v + 1),
              version: moduleVersion,
              onBack: () => goList(),
              onEdit: () => setMode('edit'),
              onDelete: deletePesquisa,
              acao,
              busy,
            })
          }

          ${
            ['indicadores', 'bases', 'campo', 'comunitarios', 'fontes'].includes(mode) &&
            view(Modules, {
              key: `${mode}-${devCtx.perfil}-${devCtx.territorio}-${devCtx.equipe}`,
              page: mode,
              version: moduleVersion,
              notify,
            })
          }

          ${mode === 'campo' && view(AcessoCampo, { key: devCtx.user })}
        </main>
        </div>
      </div>

      ${view(Toast, { toast, onClose: () => setToast(null) })}
    </div>`
}

export default App
