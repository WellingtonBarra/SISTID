(()=>{const modules={"App.js":function(require,exports){
const { html, view }=require("view.js");
const { pesquisasAPI : api, moduloAPI, getContext, updateContext }=require("api.js");
const { Sidebar }=require("components/Sidebar.js");
const { Topbar }=require("components/Topbar.js");
const { Dashboard }=require("components/Dashboard.js");
const { PesquisaList }=require("components/Pesquisas/PesquisaList.js");
const { PesquisaDetail }=require("components/Pesquisas/PesquisaDetail.js");
const { PesquisaForm }=require("components/Pesquisas/PesquisaForm.js");
const { Toast, confirmarAcao }=require("components/common/Common.js");
const { ArrowLeftIcon }=require("components/common/Icons.js");
const { AcessoCampo }=require("AcessoCampo.js");
const { reiniciarDemo }=require("demo.js");
const Modules=require("Modules.js").default;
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


exports["default"]=App;

},
"Modules.js":function(require,exports){
const { view }=require("view.js");
const { IndicadoresView }=require("components/Indicadores/IndicadoresView.js");
const { BasesView }=require("components/Bases/BasesView.js");
const { CampoView }=require("components/Campo/CampoView.js");
const { ComunitariosView }=require("components/Comunitarios/ComunitariosView.js");
const { FontesView }=require("components/Fontes/FontesView.js");
function Modules({ page, notify, version }) {
  if (page === 'indicadores') return view(IndicadoresView, { notify, version })
  if (page === 'bases') return view(BasesView, { notify, version })
  if (page === 'campo') return view(CampoView, { notify, version })
  if (page === 'comunitarios') return view(ComunitariosView, { notify, version })
  if (page === 'fontes') return view(FontesView, { notify, version })
  return null
}

exports["default"]=Modules;

},
"demoBases.js":function(require,exports){
const { agora, csv, excluir, idNovo, localizar, paginar }=require("demoUtils.js");
function lerCSV(texto) {
  const entrada = texto.replace(/^\uFEFF/, '')
  const cabecalho = entrada.split(/\r?\n/, 1)[0].replace(/"(?:[^"]|"")*"/g, '')
  const separador = [';', ',', '\t'].sort((a, b) => cabecalho.split(b).length - cabecalho.split(a).length)[0]
  const linhas = []
  let linha = []
  let campo = ''
  let aspas = false
  for (let i = 0; i < entrada.length; i++) {
    const letra = entrada[i]
    if (letra === '"' && (aspas || !campo)) {
      if (aspas && entrada[i + 1] === '"') { campo += '"'; i++ }
      else aspas = !aspas
    } else if (!aspas && (letra === separador || letra === '\r' || letra === '\n')) {
      linha.push(campo)
      campo = ''
      if (letra !== separador) {
        if (letra === '\r' && entrada[i + 1] === '\n') i++
        if (linha.some(Boolean)) linhas.push(linha)
        linha = []
      }
    } else campo += letra
  }
  if (aspas) throw new Error('O CSV tem um campo com aspas sem fechamento.')
  if (campo || linha.some(Boolean)) linhas.push([...linha, campo])
  const colunas = (linhas.shift() || []).map(nome => nome.trim())
  if (!colunas.length || colunas.some(nome => !nome) || new Set(colunas).size !== colunas.length) {
    throw new Error('Informe um cabeçalho com nomes de colunas únicos.')
  }
  return linhas.map(celulas => Object.fromEntries(colunas.map((nome, i) => [nome, celulas[i] ?? null])))
}

async function analisarArquivo(arquivo, nome) {
  const id = idNovo()
  try {
    if (!(arquivo instanceof Blob) || arquivo.size > 2 * 1024 * 1024) {
      throw new Error('Para a demonstração, use um arquivo fictício de até 2 MB.')
    }
    const extensao = nome.toLowerCase().split('.').at(-1)
    let registros
    if (extensao === 'xlsx') {
      const [p, k] = new Uint8Array(await arquivo.slice(0, 2).arrayBuffer())
      if (p !== 80 || k !== 75) throw new Error('A planilha Excel parece inválida.')
      registros = [{ local: 'Ponto fictício A', amostras: 4 }, { local: 'Ponto fictício B', amostras: 7 }]
    } else if (extensao === 'csv') registros = lerCSV(await arquivo.text())
    else if (['json', 'geojson'].includes(extensao)) {
      const dados = JSON.parse(await arquivo.text())
      registros = dados?.type === 'FeatureCollection'
        ? dados.features.map(item => ({ ...item.properties, geometry: item.geometry }))
        : dados
    } else throw new Error('Use CSV, XLSX, GeoJSON ou JSON.')
    if (!Array.isArray(registros) || !registros.length ||
        registros.some(item => !item || typeof item !== 'object' || Array.isArray(item))) {
      throw new Error('O arquivo precisa conter registros tabulares.')
    }
    const colunas = [...new Set(registros.flatMap(Object.keys))]
    if (!colunas.length) throw new Error('O arquivo precisa conter colunas.')
    const vistos = new Set()
    let duplicadas = 0
    let vazias = 0
    const avisos = []
    registros.forEach((item, i) => {
      const chave = JSON.stringify(colunas.map(nome => item[nome]))
      const problemas = []
      if (vistos.has(chave)) { duplicadas++; problemas.push('Linha duplicada') }
      vistos.add(chave)
      if (colunas.some(nome => item[nome] == null || item[nome] === '')) { vazias++; problemas.push('Campos vazios') }
      if (problemas.length && avisos.length < 20) avisos.push({ linha: i + 1, problemas })
    })
    return { id, nome, status: 'PRONTA', registros,
      relatorio: { colunas, amostra: registros.slice(0, 5), quantidade: registros.length,
        totais: { duplicadas, vazias, fora_do_padrao: 0 }, avisos } }
  } catch (erro) {
    return { id, nome, status: 'FALHA', erro: erro.message }
  }
}

function publicarVersao(base, registros, unidades, comentario, usuario) {
  base.versao_atual = (base.versao_atual || 0) + 1
  base.quantidade = registros.length
  const versao = { id: idNovo(), numero: base.versao_atual, registros, unidades,
    quantidade: registros.length, comentario, criado_por: usuario, criado_em: agora() }
  base.versoes.push(versao)
  return versao
}

function rotaImportacao(dados, [id, acao], method, body, usuario) {
  const lote = localizar(dados.importacoes, id)
  if (!acao && method === 'GET') {
    const { registros, ...resultado } = lote
    return resultado
  }
  if (!acao && method === 'DELETE') { excluir(dados.importacoes, id); return null }
  if (acao !== 'confirmar' || method !== 'POST') throw new Error('Operação de importação indisponível.')
  if (lote.status === 'PUBLICADA') return { base_id: lote.base_id, numero: lote.numero }
  if (lote.status !== 'PRONTA') throw new Error('A importação ainda não está pronta.')
  const destino = lote.relatorio.colunas.map(nome => (body.mapeamento?.[nome] ?? nome).trim())
  if (destino.some(nome => !nome) || new Set(destino).size !== destino.length) {
    throw new Error('Os nomes de destino precisam ser preenchidos e diferentes.')
  }
  const base = body.base_id ? localizar(dados.bases, body.base_id) : { ...body.base, id: idNovo(), versoes: [] }
  if (!body.base_id) dados.bases.push(base)
  const registros = lote.registros.map(item => Object.fromEntries(destino.map((nome, i) => [nome, item[lote.relatorio.colunas[i]] ?? null])))
  const unidades = Object.fromEntries(lote.relatorio.colunas.flatMap((nome, i) =>
    body.unidades?.[nome] ? [[destino[i], body.unidades[nome]]] : []))
  const versao = publicarVersao(base, registros, unidades, 'Importação local: ' + lote.nome, usuario)
  Object.assign(lote, { status: 'PUBLICADA', base_id: base.id, numero: versao.numero })
  delete lote.registros
  return { base_id: base.id, numero: versao.numero }
}

function rotaBase(lista, [id, secao, item, arquivo], method, params, usuario) {
  if (!id && method === 'GET') return paginar(lista, params)
  const base = localizar(lista, id)
  if (!secao && method === 'GET') return base
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  const versao = base.versoes.find(entrada => entrada.numero === Number(item))
  if (secao === 'restaurar' && versao && method === 'POST') {
    return publicarVersao(base, versao.registros, versao.unidades, 'Restauração da versão ' + item, usuario)
  }
  if (secao === 'versoes' && versao && method === 'GET') {
    const colunas = [...new Set(versao.registros.flatMap(Object.keys))]
    if (arquivo === 'exportar.csv') return csv([colunas, ...versao.registros.map(registro => colunas.map(nome => registro[nome]))])
    if (arquivo === 'exportar.json') return new Blob([JSON.stringify(versao, null, 2)], { type: 'application/json' })
    return { ...versao, registros: paginar(versao.registros, params) }
  }
  throw new Error('Versão de base indisponível na demonstração.')
}

function calcularIndicador(bases, indicador) {
  const base = localizar(bases, indicador.base_id)
  const versao = base.versoes.find(item => item.numero === base.versao_atual)
  const formula = /^(CONTAGEM|SOMA|MEDIA|MINIMO|MAXIMO)\(([^()]*)\)$/i.exec(indicador.formula?.trim())
  if (!formula) throw new Error('Use CONTAGEM(), SOMA(coluna), MEDIA(coluna), MINIMO(coluna) ou MAXIMO(coluna).')
  const operacao = formula[1].toUpperCase()
  const coluna = formula[2].trim()
  if ((operacao === 'CONTAGEM') !== !coluna) throw new Error('Informe a coluna da fórmula.')
  const grupos = new Map()
  for (const linha of versao.registros) {
    const medida = operacao === 'CONTAGEM' ? 1 : linha[coluna]
    if (medida == null || medida === '' || !Number.isFinite(Number(String(medida).replace(',', '.')))) continue
    const territorio = linha.territorio_id || base.territorio_id || 'Território fictício'
    const periodo = linha.periodo || agora().slice(0, 4)
    const chave = JSON.stringify([territorio, periodo])
    if (!grupos.has(chave)) grupos.set(chave, [])
    grupos.get(chave).push(Number(String(medida).replace(',', '.')))
  }
  if (!grupos.size) throw new Error('A coluna não contém medições numéricas.')
  const valores = [...grupos].map(([chave, dados]) => {
    const [territorio_id, periodo] = JSON.parse(chave)
    const soma = dados.reduce((total, valor) => total + valor, 0)
    const valor = { CONTAGEM: dados.length, SOMA: soma, MEDIA: soma / dados.length,
      MINIMO: Math.min(...dados), MAXIMO: Math.max(...dados) }[operacao]
    return { id: idNovo(), valor, territorio_id, periodo, fonte: base.nome, versao_base_id: versao.id,
      versao_base_numero: versao.numero, definicao_versao: indicador.definicao_versao || 1 }
  })
  return { base: base.nome, versao: versao.numero, quantidade: valores.length, amostra: valores.slice(0, 10), valores }
}

exports["analisarArquivo"]=analisarArquivo;
exports["publicarVersao"]=publicarVersao;
exports["rotaImportacao"]=rotaImportacao;
exports["rotaBase"]=rotaBase;
exports["calcularIndicador"]=calcularIndicador;

},
"demo.js":function(require,exports){
const { abrirCaderno }=require("components/Campo/armazenamento.js");
const { analisarArquivo, calcularIndicador, rotaBase, rotaImportacao }=require("demoBases.js");
const { rotaCampo, rotaComunitarios }=require("demoCampo.js");
const { agora, csv, excluir, idNovo, localizar, paginar }=require("demoUtils.js");
const sessaoDemo = {
  modo: 'demo',
  perfil: 'administrador',
  user: 'pesquisador-demo',
  nome: 'Conta de demonstração',
  territorio: 'Território fictício',
  equipe: 'Equipe de exemplo',
}

const pesquisa = {
  id: 'demo-001',
  titulo: 'Levantamento ambiental de exemplo',
  objetivo: 'Demonstrar como uma pesquisa territorial aparece no Módulo 4.',
  descricao: 'Registro fictício para testar o formulário e os resultados vazios.',
  territorio_id: sessaoDemo.territorio,
  territorios: [],
  responsavel_id: sessaoDemo.user,
  status: 'CONCLUIDA',
  data_inicio: '2026-03-01',
  data_fim: '2026-03-31',
  perguntas: [],
  equipes: [{ id: 'demo-equipe', equipe_id: 'Equipe de exemplo' }],
}

const chave = 'sistid-m4-demonstracao-v1'
let memoria

function dadosIniciais() {
  return { pesquisas: [
    pesquisa,
    { ...pesquisa, id: 'demo-campo', status: 'EM_CAMPO', titulo: 'Visita de campo de exemplo',
      descricao: 'Use esta pesquisa para simular uma coleta e aprová-la em Dados comunitários.',
      perguntas: [{ id: 'demo-pergunta', ordem: 1, tipo: 'TEXTO', obrigatoria: true,
        enunciados: { 'pt-BR': 'O que foi observado na visita?' }, opcoes: [], regras: {} }] },
  ], indicadores: [], bases: [], fontes: [], coletas: [], importacoes: [], anexos: {} }
}

function carregar() {
  try {
    const salvo = localStorage.getItem(chave)
    if (salvo) {
      const dados = JSON.parse(salvo)
      dados.importacoes ??= []
      dados.anexos ??= {}
      for (const coleta of dados.coletas) {
        if (coleta.client_uuid) continue
        Object.assign(coleta, { client_uuid: coleta.id, equipe_id: coleta.equipe, tecnico_id: sessaoDemo.user,
          territorio_id: sessaoDemo.territorio, sensibilidade: 'RESTRITO', criada_em: coleta.sincronizada_em,
          autorizado_uso: coleta.autorizada, consentimento_referencia: coleta.autorizada ? 'Protocolo fictício' : null,
          conflitos: [], historico: [] })
      }
      return dados
    }
  } catch {}
  return structuredClone(memoria ?? dadosIniciais())
}

function salvar(dados) {
  try { localStorage.setItem(chave, JSON.stringify(dados)) } catch (erro) {
    if (erro.name === 'QuotaExceededError') throw new Error('O armazenamento da demonstração está cheio.')
  }
  memoria = dados
}

async function reiniciarDemo() {
  const caderno = await abrirCaderno(sessaoDemo)
  for (const registro of await caderno.listar('registro:')) await caderno.remover('registro:' + registro.client_uuid, registro)
  await caderno.remover('formularios')
  await caderno.remover('ultima')
  salvar(dadosIniciais())
}

function analisarVariavel(pergunta, coletas, data, opcao) {
  const medir = registros => {
    const presentes = registros.map(item => item.respostas[pergunta.id]).filter(valor => valor != null)
    const frequencias = new Map()
    for (const valor of presentes.flat()) frequencias.set(valor, (frequencias.get(valor) || 0) + 1)
    const numeros = presentes.filter(valor => typeof valor === 'number').sort((a, b) => a - b)
    const centro = Math.floor(numeros.length / 2)
    const estatisticas = numeros.length ? {
      media: numeros.reduce((total, valor) => total + valor, 0) / numeros.length,
      mediana: numeros.length % 2 ? numeros[centro] : (numeros[centro - 1] + numeros[centro]) / 2,
      minimo: numeros[0], maximo: numeros.at(-1),
    } : {}
    return { total: registros.length, validas: presentes.length, ausentes: registros.length - presentes.length,
      invalidas: 0, distintas: frequencias.size, opcao: frequencias.get(opcao) || 0, estatisticas,
      distribuicao: Array.from(frequencias, ([valor, total]) => ({ valor, total })).sort((a, b) => b.total - a.total) }
  }
  const meses = new Map()
  for (const item of coletas) {
    const mes = item[data].slice(0, 7)
    if (!meses.has(mes)) meses.set(mes, [])
    meses.get(mes).push(item)
  }
  const historico = [...meses.keys()].sort().map(mes => {
    const { total, validas, opcao, estatisticas } = medir(meses.get(mes))
    return { mes, total, validas, opcao, media: estatisticas.media }
  })
  return { ...medir(coletas), historico }
}

function lerResultados(dados, registro, secao, item, params) {
  const equipe = params.get('equipe')
  const status = params.get('status')
  const autorizacao = params.get('autorizacao')
  const de = params.get('de')
  const ate = params.get('ate')
  const data = params.get('data_referencia') === 'coleta' ? 'coletada_em' : 'sincronizada_em'
  const coletas = dados.coletas.filter(item => item.pesquisa_id === registro.id &&
    (!equipe || item.equipe === equipe) && (!status || item.status === status) &&
    (!autorizacao || item.autorizada === (autorizacao === 'autorizadas')) &&
    (!de || item[data].slice(0, 10) >= de) && (!ate || item[data].slice(0, 10) <= ate))
  if (secao === 'equipes') return registro.equipes.map(item => item.equipe_id)
  if (secao === 'respostas') return { total: coletas.length, itens: paginar(coletas, params).map(item =>
    ({ ...item, respostas: item.autorizada ? item.respostas : {} })) }
  if (secao === 'respostas.csv') return csv([['Registro', 'Equipe', 'Situação'],
    ...coletas.map(item => [item.id, item.equipe, item.status])])
  const autorizadas = coletas.filter(item => item.autorizada)
  if (secao === 'variaveis') return analisarVariavel(localizar(registro.perguntas, item), autorizadas, data, params.get('opcao'))
  if (secao !== 'resumo') throw new Error('Resultado indisponível na demonstração.')
  const qualidade = Object.fromEntries(registro.perguntas.map(pergunta => {
    const validas = autorizadas.filter(item => item.respostas[pergunta.id] != null).length
    return [pergunta.id, { validas, ausentes: autorizadas.length - validas, invalidas: 0 }]
  }))
  const historico = new Map()
  const situacoes = {}
  for (const item of coletas) {
    situacoes[item.status] = (situacoes[item.status] || 0) + 1
    const mes = item[data].slice(0, 7)
    const linha = historico.get(mes) || { mes, total: 0, autorizadas: 0 }
    linha.total++
    if (item.autorizada) linha.autorizadas++
    historico.set(mes, linha)
  }
  return { total: coletas.length, autorizadas: autorizadas.length, qualidade, situacoes,
    historico: [...historico.values()].sort((a, b) => a.mes.localeCompare(b.mes)) }
}

function rotaPesquisa(dados, [id, secao, item, variavel], method, body, params) {
  const lista = dados.pesquisas
  if (!id && method === 'GET') return paginar(lista, params)
  if (!id && method === 'POST') {
    const nova = { ...body, id: idNovo(), criado_em: agora(), status: 'RASCUNHO', perguntas: [], equipes: [] }
    lista.push(nova)
    return nova
  }
  if (id === 'catalogo-resultados' && method === 'GET') return lista
  const registro = localizar(lista, id)
  if (!secao) {
    if (method === 'GET') return registro
    if (method === 'PATCH') return Object.assign(registro, body, { atualizado_em: agora() })
    if (method === 'DELETE') { excluir(lista, id); dados.coletas = dados.coletas.filter(c => c.pesquisa_id !== id); return null }
  }
  if (secao === 'resultados' && method === 'GET') return lerResultados(dados, registro, item, variavel, params)
  if (secao === 'duplicar' && method === 'POST') {
    const copia = { ...structuredClone(registro), id: idNovo(), titulo: registro.titulo + ' (cópia)',
      criado_em: agora(), atualizado_em: null, status: 'RASCUNHO', equipes: [] }
    copia.perguntas = copia.perguntas.map(pergunta => ({ ...pergunta, id: idNovo() }))
    lista.push(copia)
    return copia
  }
  const estados = { publicar: 'EM_CAMPO', encerrar: 'EM_VALIDACAO', reabrir: 'EM_CAMPO', arquivar: 'ARQUIVADA' }
  if (method === 'POST' && Object.hasOwn(estados, secao)) {
    registro.status = estados[secao]
    return registro
  }
  if (secao === 'equipes') {
    if (method === 'POST' && !registro.equipes.some(equipe => equipe.equipe_id === body.equipe_id)) {
      registro.equipes.push({ id: idNovo(), equipe_id: body.equipe_id })
    }
    if (method === 'DELETE') registro.equipes = registro.equipes.filter(equipe => equipe.equipe_id !== item)
    return registro
  }
  if (secao === 'perguntas' && method === 'POST') {
    const novas = item === 'reutilizar'
      ? body.perguntas_origem.map(origem => localizar(lista.flatMap(p => p.perguntas), origem))
      : [body]
    registro.perguntas.push(...novas.map(pergunta => ({ ...pergunta, id: idNovo() })))
  } else if (secao === 'perguntas' && method === 'PUT') {
    Object.assign(localizar(registro.perguntas, item), body)
  } else if (secao === 'perguntas' && method === 'DELETE') {
    excluir(registro.perguntas, item)
  } else if (secao === 'ordenacao-perguntas' && method === 'PUT') {
    registro.perguntas = body.map(pergunta => localizar(registro.perguntas, pergunta))
  } else {
    throw new Error('Ação de pesquisa indisponível na demonstração.')
  }
  registro.perguntas.forEach((pergunta, index) => { pergunta.ordem = index + 1 })
  return registro
}

function rotaIndicador(dados, [id, secao, item], method, body, params) {
  const { bases, indicadores: lista } = dados
  const territorio = params.get('territorio_id')
  const inicio = params.get('inicio')
  const fim = params.get('fim')
  const medir = indicador => indicador.valores.filter(valor => (!territorio || valor.territorio_id === territorio)
    && (!inicio || valor.periodo >= inicio) && (!fim || valor.periodo <= (fim.length === 4 ? fim + '-12' : fim)))
  if (!id && method === 'GET') return paginar(lista, params).map(indicador => {
    const valores = medir(indicador)
    return { ...indicador, total_medicoes: valores.length, ultimo_valor: valores.at(-1)?.valor }
  })
  if (!id && method === 'POST') {
    const indicador = { ...body, id: idNovo(), ativo: true, definicao_versao: 1, valores: [] }
    if (indicador.base_id) indicador.valores = calcularIndicador(bases, indicador).valores
    lista.push(indicador)
    return indicador
  }
  if (id === 'testar-formula' && method === 'POST') {
    const { base, versao, quantidade, amostra } = calcularIndicador(bases, body)
    return { base, versao, quantidade, amostra }
  }
  const indicador = localizar(lista, id)
  if (!secao && method === 'PATCH') {
    Object.assign(indicador, body)
    if (indicador.base_id && ('formula' in body || 'base_id' in body)) {
      indicador.valores = calcularIndicador(bases, indicador).valores
    }
    return indicador
  }
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  if (secao === 'definicoes' && method === 'GET') {
    const { nome, unidade, fonte, formula } = indicador
    return [{ numero: 1, nome, unidade, fonte, formula }]
  }
  if (secao === 'valores' && method === 'GET') return medir(indicador)
  if (secao === 'valores' && method === 'DELETE') { excluir(indicador.valores, item); return null }
  if (secao === 'valores' && method === 'POST') {
    const valor = { ...body, id: idNovo(), definicao_versao: 1, criado_em: agora() }
    indicador.valores.push(valor)
    return valor
  }
  throw new Error('Ação de indicador indisponível na demonstração.')
}

function rotaFonte(dados, [id, secao], method, body, params) {
  const lista = dados.fontes
  if (!id && method === 'GET') return lista
  if (!id && method === 'POST') {
    const fonte = { ...body, id: idNovo(), ativa: true, situacao: 'CONFIGURADA' }
    lista.push(fonte)
    return fonte
  }
  if (id === 'carregar-padrao' && method === 'POST') {
    if (lista.some(fonte => fonte.id === 'fonte-demo')) return { criadas: 0 }
    lista.push({ id: 'fonte-demo', sigla: 'DEMO', nome: 'Observatório fictício', ativa: true,
      descricao: 'Fonte de exemplo para simular consultas sem serviços externos.',
      tipo_dado: 'Amostra ambiental', tipo_acesso: 'ARQUIVO', situacao: 'CONFIGURADA' })
    return { criadas: 1 }
  }
  const fonte = localizar(lista, id)
  if (!secao && method === 'PATCH') return Object.assign(fonte, body)
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  if (secao === 'testar-conexao' && method === 'POST') {
    Object.assign(fonte, { ultima_verificacao: agora(), situacao: 'ATIVA' })
    return { sucesso: true, mensagem: 'Conexão simulada.', fonte }
  }
  const exemplo = { id: 'amostras-demo', nome: 'Amostras em visita fictícia', unidade: 'amostras',
    valor: 12, observacao: 'Valor fictício para a apresentação.', formula: 'CONTAGEM()', periodo: '2026',
    origem_medicao: 'oficial', escopo: 'territorial' }
  if (secao === 'dados-amostra' && method === 'GET') return { fonte_id: id, sigla: fonte.sigla, dados: {
    territorio_selecionado: { nome: 'Território fictício' }, indicadores_territoriais: [exemplo],
  } }
  if (secao === 'execucoes' && method === 'GET') return { agenda: fonte.agenda, execucoes: fonte.execucoes || [],
    ultima_valida: fonte.ultima_valida, medicao: fonte.medicao }
  if (secao === 'agenda' && method === 'PUT') {
    fonte.agenda = { ...body, proxima: body.intervalo_horas ? new Date(Date.now() + body.intervalo_horas * 3600000).toISOString() : null }
    return fonte.agenda
  }
  if (secao === 'sincronizar-indicador' && method === 'POST') {
    const territorio_id = body?.territorio_id || params.get('territorio_id') || sessaoDemo.territorio
    const nome = fonte.agenda?.produto?.nome || exemplo.nome
    const indicadorId = 'indicador-fonte-' + id
    let indicador = dados.indicadores.find(item => item.id === indicadorId)
    if (!indicador) {
      indicador = { id: indicadorId, nome, unidade: exemplo.unidade, fonte: fonte.sigla, dimensao: 'AMBIENTAL',
        descricao: exemplo.observacao, responsavel_id: sessaoDemo.user, periodicidade: 'ANUAL',
        ativo: true, definicao_versao: 1, valores: [] }
      dados.indicadores.push(indicador)
    }
    const valor = { id: idNovo(), territorio_id, periodo: exemplo.periodo, valor: exemplo.valor,
      fonte: fonte.sigla, definicao_versao: 1 }
    indicador.valores = [...indicador.valores.filter(item => item.territorio_id !== territorio_id || item.periodo !== valor.periodo), valor]
    fonte.ultima_valida = agora()
    fonte.medicao = { ...valor, nome, unidade: indicador.unidade, versao: 1 }
    fonte.execucoes = [{ id: idNovo(), resultado: 'SUCESSO', territorio_id, fim: fonte.ultima_valida,
      mensagem: 'Carga fictícia concluída.' }, ...(fonte.execucoes || [])]
    return { mensagem: 'Carga fictícia concluída.' }
  }
  throw new Error('Consulta de fonte indisponível na demonstração.')
}

async function consultarDemo(path, { method, signal, body }) {
  signal?.throwIfAborted()
  const url = new URL(path, 'https://demo.invalid')
  const [recurso, ...partes] = url.pathname.split('/').slice(3).map(decodeURIComponent)
  const params = url.searchParams
  if (recurso === 'importacoes' && !partes.length && method === 'POST') {
    const lote = await analisarArquivo(body, params.get('nome') || '')
    signal?.throwIfAborted()
    const dados = carregar()
    dados.importacoes.push(lote)
    salvar(dados)
    return { id: lote.id, status: 'PROCESSANDO' }
  }
  const dados = carregar()
  const rotas = {
    pesquisas: () => rotaPesquisa(dados, partes, method, body, params),
    indicadores: () => rotaIndicador(dados, partes, method, body, params),
    bases: () => rotaBase(dados.bases, partes, method, params, sessaoDemo.user),
    importacoes: () => rotaImportacao(dados, partes, method, body, sessaoDemo.user),
    'fontes-oficiais': () => rotaFonte(dados, partes, method, body, params),
    painel: () => ({ indicadores: dados.indicadores.length, bases: dados.bases.length }),
    avisos: () => [],
    campo: () => rotaCampo(dados, partes, method, body, sessaoDemo.user),
    comunitarios: () => rotaComunitarios(dados, partes, method, body, params, sessaoDemo.user),
  }
  if (!Object.hasOwn(rotas, recurso)) throw new Error('Consulta indisponível na demonstração.')
  const resposta = rotas[recurso]()
  if (method !== 'GET') salvar(dados)
  return structuredClone(resposta)
}

exports["sessaoDemo"]=sessaoDemo;
exports["reiniciarDemo"]=reiniciarDemo;
exports["consultarDemo"]=consultarDemo;

},
"demoUtils.js":function(require,exports){
const agora = () => new Date().toISOString()
const idNovo = () => crypto.randomUUID()

function localizar(lista, id) {
  const item = lista.find(entrada => entrada.id === id)
  if (!item) throw Object.assign(new Error('Registro fictício não encontrado.'), { status: 404 })
  return item
}

function excluir(lista, id) {
  lista.splice(lista.indexOf(localizar(lista, id)), 1)
}

function paginar(lista, params) {
  const inicio = Number(params.get('skip') || 0)
  return lista.slice(inicio, inicio + Number(params.get('limit') || lista.length))
}

function csv(linhas) {
  return new Blob([linhas.map(linha => linha.map(valor => {
    const texto = typeof valor === 'object' && valor !== null ? JSON.stringify(valor) : String(valor ?? '')
    return '"' + texto.replaceAll('"', '""') + '"'
  }).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
}

exports["agora"]=agora;
exports["idNovo"]=idNovo;
exports["localizar"]=localizar;
exports["excluir"]=excluir;
exports["paginar"]=paginar;
exports["csv"]=csv;

},
"AcessoCampo.js":function(require,exports){
const { html }=require("view.js");
const { esquecerAcessoOffline, prepararAcessoOffline, temAcessoOffline }=require("acesso-offline.js");
const { getContext }=require("api.js");
function AcessoCampo() {
  const ctx = getContext()
  const [salvo, setSalvo] = this.state('salvo', temAcessoOffline)
  const [mensagem, informar] = this.state('mensagem', '')
  const [ocupado, aguardar] = this.state('ocupado', false)
  if (ctx.perfil !== 'tecnico' || (ctx.modo !== 'development' && !ctx.expira_em)) return null
  const salvar = async e => {
    e.preventDefault()
    const campo = e.currentTarget.elements.senha
    aguardar(true)
    try {
      if (!navigator.serviceWorker?.controller) {
        throw new Error('Aguarde o download do aplicativo com conexão. Se necessário, recarregue a página.')
      }
      await prepararAcessoOffline(ctx, campo.value)
      const persistente = await navigator.storage?.persist?.().catch(() => false)
      campo.value = ''
      setSalvo(true)
      informar('Acesso preparado. Use essa senha para reabrir o caderno sem rede neste aparelho.' +
        (persistente === false ? ' Este navegador pode apagar os dados locais quando faltar espaço.' : ''))
    } catch (err) { informar(err.message) }
    finally { aguardar(false) }
  }
  return html`<details class="offline-settings">
    <summary>Acesso ao caderno sem internet</summary>
    <p>Para reabrir o aplicativo depois de fechar o navegador, defina uma senha para este aparelho.</p>
    ${ctx.expira_em && html`<p>Autorização válida até ${new Date(ctx.expira_em).toLocaleString('pt-BR')}.</p>`}
    <form class="offline-unlock" onSubmit="${salvar}">
      <label>Senha do caderno (8 ou mais caracteres)<input name="senha" type="password" required minlength="8" autocomplete="new-password"></label>
      <button class="btn secondary" disabled="${ocupado}">${salvo ? 'Atualizar senha' : 'Preparar acesso offline'}</button>
      ${salvo && html`<button type="button" class="text-action" onClick="${() => { esquecerAcessoOffline(); setSalvo(false); informar('Acesso offline desativado para a próxima abertura do navegador.') }}">Desativar neste aparelho</button>`}
    </form>
    ${mensagem && html`<p role="status">${mensagem}</p>`}
  </details>`
}

exports["AcessoCampo"]=AcessoCampo;

},
"api.js":function(require,exports){
const { esquecerAcessoOffline, recuperarAcessoOffline }=require("acesso-offline.js");
const { API_BASE }=require("config.js");
const { consultarDemo, sessaoDemo }=require("demo.js");
const SESSION_KEY = 'sistid-m4-perfil-desenvolvimento'
const OFFLINE_SESSION = 'sistid-m4-sessao-campo'
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const defaults = { perfil: 'pesquisador', user: 'pesquisador-local-01', territorio: 'territorio-001', equipe: 'equipe-teste-01' }
const profiles = {
  pesquisador: 'pesquisador-local-01', tecnico: 'tecnico-local-01',
  lideranca: 'lideranca-local-01', gestor_funai: 'gestor-local-01', administrador: 'administrador-local-01',
}
let context = {}
let bearer = ''
let generation = 0
const read = key => {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null') } catch { return null }
}
const getContext = () => ({ ...context })
function iniciarDemo() {
  ++generation
  bearer = ''
  context = { ...sessaoDemo, perfil: window.SISTID_PORTAL.localRole || "administrador" }
}

async function iniciarSessao(token) {
  const version = ++generation
  bearer = typeof token === 'string' ? token : ''
  context = local && !bearer ? { ...defaults, ...read(SESSION_KEY), modo: 'development' } : {}
  try {
    const session = await request('/api/v1/sessao')
    if (version !== generation) return
    context = { ...session, equipe: session.equipe || '', territorio: session.territorio || '' }
    if (context.perfil === 'tecnico') sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
    else sessionStorage.removeItem(OFFLINE_SESSION)
    return getContext()
  } catch (error) {
    const cached = read(OFFLINE_SESSION)
    if (version !== generation) return
    if (!error.status && cached?.perfil === 'tecnico' &&
        ((cached.modo === 'development' && local && !bearer) ||
          (cached.modo !== 'development' && Date.parse(cached.expira_em) > Date.now()))) {
      context = cached
      return getContext()
    }
    context = {}
    if (error.status === 401 || error.status === 403) {
      sessionStorage.removeItem(OFFLINE_SESSION)
      if (token) esquecerAcessoOffline()
    }
    throw error
  }
}
async function entrarNoCaderno(senha) {
  const versao = ++generation
  const sessao = await recuperarAcessoOffline(senha)
  if (versao !== generation) throw new Error('A sessão mudou. Tente novamente.')
  if (sessao.modo === 'development' && !local) throw new Error('Sessão de teste inválida neste endereço.')
  context = sessao
  sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
  return getContext()
}
function encerrarSessao() {
  ++generation
  esquecerAcessoOffline()
  context = {}
  bearer = ''
  sessionStorage.removeItem(OFFLINE_SESSION)
}
function updateContext(changes) {
  if (!['development','demo'].includes(context.modo)) return getContext()
  const novo = { ...context, ...changes }
  if (changes.perfil && changes.perfil !== context.perfil) novo.user = profiles[changes.perfil] || context.user
  if (novo.perfil === 'administrador') novo.territorios = null
  else if (novo.territorio) novo.territorios = [novo.territorio]
  else novo.territorios = ['lideranca', 'gestor_funai'].includes(novo.perfil) ? [] : null
  context = novo
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(context))
  if (context.perfil === 'tecnico') sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
  else sessionStorage.removeItem(OFFLINE_SESSION)
  return getContext()
}

async function request(path, { method = 'GET', body, responseType = 'json', signal } = {}) {
  if (context.modo === 'demo') return consultarDemo(path, { method, signal, body })
  if (path !== '/api/v1/sessao' && context.modo === 'external' && !bearer) {
    throw new Error('Abra o Módulo 4 pelo portal para sincronizar. Suas coletas continuam no aparelho.')
  }
  let response
  const binary = body instanceof Blob
  try {
    response = await fetch(API_BASE + path, {
      method,
      signal,
      headers: {
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : context.modo === 'development' && local ? {
          'X-Dev-User-Id': context.user,
          'X-Dev-Role': context.perfil,
          'X-Dev-Equipe-Id': context.equipe,
          'X-Dev-Territorio-Id': context.territorio,
        } : {}),
        ...(body === undefined ? {} : { 'Content-Type': binary ? 'application/octet-stream' : 'application/json' }),
      },
      cache: 'no-store',
      ...(body === undefined ? {} : { body: binary ? body : JSON.stringify(body) }),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Sem conexão com o servidor do Módulo 4.')
  }
  if (!response.ok) {
    let details
    try { details = (await response.json()).detail } catch { details = null }
    const message = Array.isArray(details)
      ? details.map(e => `${(e.loc || []).slice(-1).join('')}: ${e.msg}`).join('; ')
      : typeof details === 'string' ? details : response.status >= 500
      ? `Erro no servidor (HTTP ${response.status}); confira o terminal do FastAPI.`
      : `Erro HTTP ${response.status}`
    const error = new Error(message)
    error.status = response.status
    if (response.status === 401 && path !== '/api/v1/sessao' && bearer) {
      window.dispatchEvent(new Event('sistid-sessao-expirada'))
    }
    throw error
  }
  if (response.status === 204) return null
  if (responseType === 'blob') return response.blob()
  return response.json()
}

const p = '/api/v1'
const pathId = id => `${p}/pesquisas/${encodeURIComponent(id)}`
const caminhoResultados = (id, secao, filtros = {}) => {
  const qs = new URLSearchParams()
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor !== '' && valor != null) qs.set(nome, valor)
  }
  return `${pathId(id)}/resultados/${secao}${qs.size ? `?${qs}` : ''}`
}

const resultadosAPI = {
  resumo: (id, filtros, signal) => request(caminhoResultados(id, 'resumo', filtros), { signal }),
  equipes: (id, signal) => request(caminhoResultados(id, 'equipes'), { signal }),
  respostas: (id, filtros, signal) => request(caminhoResultados(id, 'respostas', filtros), { signal }),
  variavel: (id, pergunta, filtros, signal) =>
    request(caminhoResultados(id, `variaveis/${encodeURIComponent(pergunta)}`, filtros), { signal }),
  catalogo: signal => request(`${p}/pesquisas/catalogo-resultados`, { signal }),
  exportar: (id, filtros) => request(caminhoResultados(id, 'respostas.csv', filtros), { responseType: 'blob' }),
}

const pesquisasAPI = {
  listar: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.status && params.status !== 'TODAS') qs.set('status', params.status)
    if (params.busca) qs.set('busca', params.busca)
    if (params.territorio_id) qs.set('territorio_id', params.territorio_id)
    if (params.skip) qs.set('skip', params.skip)
    if (params.limit) qs.set('limit', params.limit)
    const queryStr = qs.toString() ? `?${qs.toString()}` : ''
    return request(`${p}/pesquisas${queryStr}`)
  },
  async listarTodas() {
    const pesquisas = []
    const limit = 100
    for (let skip = 0; ; skip += limit) {
      const pagina = await pesquisasAPI.listar({ skip, limit })
      pesquisas.push(...pagina)
      if (pagina.length < limit) return pesquisas
    }
  },
  obter: id => request(pathId(id)),
  criar: data => request(`${p}/pesquisas`, { method: 'POST', body: data }),
  editar: (id, data) => request(pathId(id), { method: 'PATCH', body: data }),
  duplicar: id => request(`${pathId(id)}/duplicar`, { method: 'POST' }),
  arquivar: id => request(`${pathId(id)}/arquivar`, { method: 'POST' }),
  publicar: id => request(`${pathId(id)}/publicar`, { method: 'POST' }),
  adicionarPergunta: (id, data) => request(`${pathId(id)}/perguntas`, { method: 'POST', body: data }),
  reutilizarPerguntas: (id, perguntas_origem) => request(`${pathId(id)}/perguntas/reutilizar`, {
    method: 'POST', body: { perguntas_origem },
  }),
  editarPergunta: (id, qid, data) => request(`${pathId(id)}/perguntas/${encodeURIComponent(qid)}`, { method: 'PUT', body: data }),
  removerPergunta: (id, qid) => request(`${pathId(id)}/perguntas/${encodeURIComponent(qid)}`, { method: 'DELETE' }),
  ordenarPerguntas: (id, ids) => request(`${pathId(id)}/ordenacao-perguntas`, { method: 'PUT', body: ids }),
  atribuirEquipe: (id, equipe_id) => request(`${pathId(id)}/equipes`, { method: 'POST', body: { equipe_id } }),
  retirarEquipe: (id, eid) => request(`${pathId(id)}/equipes/${encodeURIComponent(eid)}`, { method: 'DELETE' }),
  remover: id => request(pathId(id), { method: 'DELETE' }),
}

const moduloAPI = {
  resumo: () => request(`${p}/painel/resumo`),
  indicadores: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.dimensao && params.dimensao !== 'TODOS') qs.set('dimensao', params.dimensao)
    if (params.busca) qs.set('busca', params.busca)
    const queryStr = qs.toString() ? `?${qs.toString()}` : ''
    return request(`${p}/indicadores${queryStr}`)
  },
  criarIndicador: d => request(`${p}/indicadores`, { method: 'POST', body: d }),
  editarIndicador: (id, d) => request(`${p}/indicadores/${id}`, { method: 'PATCH', body: d }),
  removerIndicador: id => request(`${p}/indicadores/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  valores: (id, territorio) => request(`${p}/indicadores/${id}/valores${territorio ? '?territorio_id=' + encodeURIComponent(territorio) : ''}`),
  novoValor: (id, d) => request(`${p}/indicadores/${id}/valores`, { method: 'POST', body: d }),
  removerValor: (id, vid) => request(`${p}/indicadores/${encodeURIComponent(id)}/valores/${encodeURIComponent(vid)}`, { method: 'DELETE' }),
  bases: (busca) => request(`${p}/bases${busca ? '?busca=' + encodeURIComponent(busca) : ''}`),
  criarBase: d => request(`${p}/bases`, { method: 'POST', body: d }),
  obterBase: id => request(`${p}/bases/${id}`),
  removerBase: id => request(`${p}/bases/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  versao: (id, n) => request(`${p}/bases/${id}/versoes/${n}`),
  novaVersao: (id, d) => request(`${p}/bases/${id}/versoes`, { method: 'POST', body: d }),
  restaurar: (id, n) => request(`${p}/bases/${id}/restaurar/${n}`, { method: 'POST' }),
  pesquisasCampo: () => request(`${p}/campo/pesquisas`),
  minhasColetas: () => request(`${p}/campo/coletas`),
  enviarColeta: d => request(`${p}/campo/coletas`, { method: 'POST', body: d }),
  comunitarios: (status) => request(`${p}/comunitarios${status && status !== 'TODOS' ? '?status=' + encodeURIComponent(status) : ''}`),
  validar: (id, d) => request(`${p}/comunitarios/${id}/validar`, { method: 'POST', body: d }),
  conflito: (id, d) => request(`${p}/comunitarios/${id}/conflito`, { method: 'POST', body: d }),
  resolver: (id, d) => request(`${p}/comunitarios/${id}/conflito/resolver`, { method: 'POST', body: d }),
  dadosIntegracao: () => request(`${p}/integracao/dados`),
  fontes: () => request(`${p}/fontes-oficiais`),
  criarFonte: d => request(`${p}/fontes-oficiais`, { method: 'POST', body: d }),
  editarFonte: (id, d) => request(`${p}/fontes-oficiais/${id}`, { method: 'PATCH', body: d }),
  removerFonte: id => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  carregarFontesPadrao: () => request(`${p}/fontes-oficiais/carregar-padrao`, { method: 'POST' }),
  testarFonte: id => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}/testar-conexao`, { method: 'POST' }),
  dadosAmostraFonte: (id, territorio) => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}/dados-amostra${territorio ? '?territorio_id=' + encodeURIComponent(territorio) : ''}`),
  sincronizarFonteIndicador: (id, territorio, indicadorIdAlvo) =>
    request(
      `${p}/fontes-oficiais/${encodeURIComponent(id)}/sincronizar-indicador?territorio_id=${encodeURIComponent(territorio || 'TI-YANOMAMI')}${indicadorIdAlvo ? '&indicador_id_alvo=' + encodeURIComponent(indicadorIdAlvo) : ''}`,
      { method: 'POST' }
    ),
}

exports["getContext"]=getContext;
exports["iniciarDemo"]=iniciarDemo;
exports["iniciarSessao"]=iniciarSessao;
exports["entrarNoCaderno"]=entrarNoCaderno;
exports["encerrarSessao"]=encerrarSessao;
exports["updateContext"]=updateContext;
exports["request"]=request;
exports["resultadosAPI"]=resultadosAPI;
exports["pesquisasAPI"]=pesquisasAPI;
exports["moduloAPI"]=moduloAPI;

},
"config.js":function(require,exports){
const API_BASE =
  ['localhost', '127.0.0.1'].includes(location.hostname) && location.port !== '8000'
    ? 'http://127.0.0.1:8000'
    : ''

exports["API_BASE"]=API_BASE;

},
"view.js":function(require,exports){
// Os valores interpolados são aplicados pelo DOM. Somente o texto literal do
// template é interpretado como HTML.
const templates = new WeakMap()
const bindings = new WeakMap()
const token = (index) => '__sistid_slot_' + index + '__'
const slots = /__sistid_slot_(\d+)__/g

const html = (strings, ...values) => ({ strings, values })
const view = (render, props = {}) => ({ render, props })

function bind(element, name, value) {
  const data = bindings.get(element)
  if (name.startsWith('data-bind-')) {
    for (const [attr, item] of Object.entries(value)) bind(element, attr.toLowerCase(), item)
  } else if (name.startsWith('on')) {
    if (typeof value === 'function') {
      const event =
        name === 'onchange' &&
        element.matches('textarea, input:not([type=file]):not([type=checkbox]):not([type=radio])')
          ? 'input'
          : name.slice(2)
      data.events.set(event, value)
      element.addEventListener(event, value)
    }
  } else if (name === 'key') {
    data.key = value
  } else if (name === 'value' && element.matches('input, select, textarea')) {
    data.value = value == null ? '' : String(value)
  } else if (name === 'checked') {
    element.checked = Boolean(value)
  } else if (name === 'style' && value && typeof value === 'object') {
    for (const [property, item] of Object.entries(value)) {
      const cssName = property.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())
      const unitless = [
        'flex',
        'flex-grow',
        'flex-shrink',
        'font-weight',
        'line-height',
        'opacity',
        'order',
        'z-index',
      ]
      element.style.setProperty(
        cssName,
        typeof item === 'number' && item !== 0 && !unitless.includes(cssName) ? item + 'px' : item,
      )
    }
  } else if (value != null && (typeof value !== 'boolean' || name.startsWith('aria-') || value)) {
    if (
      name === 'href' &&
      /^\s*(javascript|data|vbscript):/i.test(String(value).replace(/[\t\n\r]/g, ''))
    )
      return
    element.setAttribute(name, typeof value === 'boolean' && !name.startsWith('aria-') ? '' : value)
  }
}

function templateFor(strings) {
  if (!templates.has(strings)) {
    const template = document.createElement('template')
    let markup = ''
    let inTag = false
    let quote = ''
    for (const [index, part] of strings.entries()) {
      markup += part
      for (const [character] of part.matchAll(/<\/?[a-zA-Z]|['">]/g)) {
        if (quote) {
          if (character === quote) quote = ''
        } else if (character.startsWith('<')) {
          inTag = true
        } else if (character === '>') {
          inTag = false
        } else if (inTag) {
          quote = character
        }
      }
      if (index < strings.length - 1) {
        // Comentários conservam a posição do marcador dentro de tabelas.
        markup += inTag ? token(index) : '<!--' + token(index) + '-->'
      }
    }
    template.innerHTML = markup
    templates.set(strings, template)
  }
  return templates.get(strings)
}

function build(value, mount, path) {
  if (value == null || typeof value === 'boolean') return ''
  if (Array.isArray(value))
    return value.map((item, index) => build(item, mount, path + '/' + index))
  if (value.render) {
    const name = value.render.name
    const id = path + '/' + JSON.stringify([name, value.props.key])
    const instance = mount.instances.get(id) ?? new ViewState(mount.schedule)
    mount.instances.set(id, instance)
    mount.active.add(id)
    return build(value.render.call(instance, value.props), mount, id)
  }
  if (!value.strings) return String(value)

  const content = templateFor(value.strings).content.cloneNode(true)
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const [index, node] of nodes.entries()) {
    if (node.nodeType === Node.COMMENT_NODE) {
      const [, slot] = node.data.split(slots)
      if (slot !== undefined) {
        const child = build(value.values[Number(slot)], mount, path + '/' + slot)
        node.replaceWith(...[child].flat(Infinity))
      }
      continue
    }
    const data = { template: value.strings, index, events: new Map() }
    bindings.set(node, data)
    for (const attr of [...node.attributes]) {
      const parts = attr.value.split(slots)
      if (parts.length === 1) continue
      node.removeAttributeNode(attr)
      bind(node, attr.name, value.values[Number(parts[1])])
    }
  }
  for (const node of nodes.reverse()) {
    const data = bindings.get(node)
    if (data?.value !== undefined) node.value = data.value
  }
  return content
}

function sameNode(current, next) {
  if (!current || current.nodeType !== next.nodeType) return false
  if (current.nodeType !== Node.ELEMENT_NODE) return true
  const before = bindings.get(current)
  const after = bindings.get(next)
  return (
    before?.template === after?.template &&
    before?.index === after?.index &&
    before?.key === after?.key &&
    current.localName === next.localName
  )
}

function patchNode(current, next) {
  if (current.nodeType !== Node.ELEMENT_NODE) {
    if (current.data !== next.data) current.data = next.data
    return
  }
  const before = bindings.get(current)
  const after = bindings.get(next)
  for (const [event, handler] of before.events) current.removeEventListener(event, handler)
  for (const [event, handler] of after.events) current.addEventListener(event, handler)
  bindings.set(current, after)

  for (const attr of [...current.attributes]) {
    // Preserva a abertura de detalhes controlados pelo próprio navegador.
    if (
      !next.hasAttribute(attr.name) &&
      !(current.localName === 'details' && attr.name === 'open')
    ) {
      current.removeAttributeNode(attr)
    }
  }
  for (const attr of next.attributes) {
    if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value)
  }

  patchChildren(current, next)
  if (after.value !== undefined && current.value !== after.value) current.value = after.value
  if (current.localName === 'input' && current.checked !== next.checked)
    current.checked = next.checked
}

function patchChildren(parent, incoming) {
  let current = parent.firstChild
  for (const next of [...incoming.childNodes]) {
    const key = bindings.get(next)?.key
    if (key != null && !sameNode(current, next)) {
      let match = current
      while (match && !sameNode(match, next)) match = match.nextSibling
      if (match) {
        parent.insertBefore(match, current)
        current = match
      }
    }
    if (sameNode(current, next)) {
      patchNode(current, next)
      current = current.nextSibling
    } else {
      parent.insertBefore(next, current)
    }
  }
  while (current) {
    const obsolete = current
    current = current.nextSibling
    obsolete.remove()
  }
}

const changed = (previous, next) =>
  !previous ||
  previous.length !== next.length ||
  next.some((item, index) => !Object.is(item, previous[index]))

class ViewState {
  values = new Map()
  effects = new Map()
  cache = new Map()
  active = true

  constructor(schedule) {
    this.schedule = schedule
  }

  state(name, initial) {
    if (!this.values.has(name)) {
      this.values.set(name, typeof initial === 'function' ? initial() : initial)
    }
    return [
      this.values.get(name),
      (update) => {
        if (!this.active) return
        const current = this.values.get(name)
        const next = typeof update === 'function' ? update(current) : update
        if (Object.is(current, next)) return
        this.values.set(name, next)
        this.schedule()
      },
    ]
  }

  memo(name, create, inputs) {
    if (changed(this.cache.get(name)?.inputs, inputs)) {
      this.cache.set(name, { inputs, value: create() })
    }
    return this.cache.get(name).value
  }

  effect(name, run, inputs = []) {
    const previous = this.effects.get(name)
    if (changed(previous?.inputs, inputs)) {
      this.effects.set(name, { inputs, run, cleanup: previous?.cleanup })
    }
  }

  commit() {
    for (const effect of this.effects.values()) {
      if (!effect.run) continue
      effect.cleanup?.()
      effect.cleanup = effect.run()
      effect.run = null
    }
  }

  dispose() {
    this.active = false
    for (const effect of this.effects.values()) effect.cleanup?.()
  }
}

function mount(root, render) {
  let scheduled = false
  const context = {
    instances: new Map(),
    active: new Set(),
    schedule() {
      if (scheduled) return
      scheduled = true
      queueMicrotask(update)
    },
  }
  function update() {
    scheduled = false
    context.active.clear()
    patchChildren(root, build(view(render), context, ''))
    for (const [key, instance] of context.instances) {
      if (context.active.has(key)) instance.commit()
      else {
        instance.dispose()
        context.instances.delete(key)
      }
    }
  }
  update()
}

exports["html"]=html;
exports["view"]=view;
exports["mount"]=mount;

},
"acesso-offline.js":function(require,exports){
const key = 'sistid-m4-acesso-offline-v1'
const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))

async function chave(senha, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
const temAcessoOffline = () => localStorage.getItem(key) !== null
const esquecerAcessoOffline = () => localStorage.removeItem(key)

async function prepararAcessoOffline(sessao, senha) {
  if (sessao.perfil !== 'tecnico' || !sessao.user || senha.length < 8) throw new Error('Use uma senha de pelo menos 8 caracteres.')
  if (sessao.modo !== 'development' && !(Date.parse(sessao.expira_em) > Date.now())) {
    throw new Error('O portal precisa autorizar o período de trabalho sem conexão.')
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const segredo = await chave(senha, salt)
  const cifra = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, segredo, new TextEncoder().encode(JSON.stringify(sessao)))
  localStorage.setItem(key, JSON.stringify({salt: encode(salt), iv: encode(iv), dados: encode(cifra)}))
}
async function recuperarAcessoOffline(senha) {
  let sessao
  try {
    const passe = JSON.parse(localStorage.getItem(key))
    const segredo = await chave(senha, decode(passe.salt))
    const dados = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(passe.iv) }, segredo, decode(passe.dados))
    sessao = JSON.parse(new TextDecoder().decode(dados))
  } catch { throw new Error('Não foi possível abrir o caderno com essa senha.') }
  if (sessao.perfil !== 'tecnico' || (sessao.modo !== 'development' && !(Date.parse(sessao.expira_em) > Date.now()))) {
    esquecerAcessoOffline()
    throw new Error('O período de trabalho sem conexão terminou. Entre novamente pelo portal.')
  }
  return sessao
}

exports["temAcessoOffline"]=temAcessoOffline;
exports["esquecerAcessoOffline"]=esquecerAcessoOffline;
exports["prepararAcessoOffline"]=prepararAcessoOffline;
exports["recuperarAcessoOffline"]=recuperarAcessoOffline;

},
"main.js":function(require,exports){
const { temAcessoOffline }=require("acesso-offline.js");
const App=require("App.js").default;
const { encerrarSessao, iniciarDemo, iniciarSessao, entrarNoCaderno }=require("api.js");
const { html, mount, view }=require("view.js");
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
  navigator.serviceWorker.register(new URL('../campo-sw.js', document.baseURI)).catch(() => {
    window.dispatchEvent(new Event('sistid-offline-indisponivel'))
  })
}


},
"demoCampo.js":function(require,exports){
const { publicarVersao }=require("demoBases.js");
const { agora, csv, idNovo, localizar, paginar }=require("demoUtils.js");
function detalhe(dados, coleta, propria = false) {
  const pesquisa = localizar(dados.pesquisas, coleta.pesquisa_id)
  const autorizado = propria || coleta.autorizado_uso
  const respostas = autorizado ? coleta.respostas : {}
  return { ...coleta, pesquisa_titulo: pesquisa.titulo, respostas,
    conflitos: autorizado ? coleta.conflitos : [],
    perguntas_respostas: autorizado ? pesquisa.perguntas.map(pergunta => ({
      pergunta_id: pergunta.id, pergunta: pergunta.enunciados['pt-BR'], valor: respostas[pergunta.id], tipo: pergunta.tipo,
    })) : [] }
}

function receber(dados, envio, usuario, anterior) {
  const pesquisa = localizar(dados.pesquisas, envio.pesquisa_id)
  if (!['EM_CAMPO', 'EM_VALIDACAO'].includes(pesquisa.status)) throw new Error('A pesquisa não está recebendo coletas.')
  if (!envio.client_uuid || !envio.equipe_id) throw new Error('Confira a identificação da coleta e da equipe.')
  if (envio.autorizado_uso && !envio.consentimento_referencia) throw new Error('Informe a referência de consentimento.')
  const existentes = dados.coletas.find(item => item.client_uuid === envio.client_uuid)
  if (existentes && !anterior) return existentes
  const respostas = Object.fromEntries(Object.entries(envio.respostas || {}).map(([id, valor]) => {
    if (!valor?.conteudo) return [id, valor]
    const anexo_id = idNovo()
    dados.anexos[anexo_id] = { conteudo: valor.conteudo, tipo_mime: valor.tipo_mime }
    return [id, { anexo_id, tipo_mime: valor.tipo_mime }]
  }))
  const data = agora()
  const gravacao = { ...envio, respostas, equipe: envio.equipe_id, autorizada: Boolean(envio.autorizado_uso),
    status: 'PENDENTE', criada_em: data, sincronizada_em: data, tecnico_id: usuario }
  if (anterior) {
    Object.assign(anterior, gravacao, { observacao_validacao: null })
    for (const conflito of anterior.conflitos) conflito.situacao = 'SUPERADO'
    anterior.historico.push({ data, autor: usuario, decisao: 'PENDENTE', comentario: 'Coleta corrigida.' })
    return anterior
  }
  const coleta = { ...gravacao, id: idNovo(), conflitos: [], historico: [] }
  dados.coletas.unshift(coleta)
  return coleta
}

function rotaCampo(dados, [recurso, id, acao], method, body, usuario) {
  if (recurso === 'pesquisas' && method === 'GET') {
    return dados.pesquisas.filter(pesquisa => pesquisa.status === 'EM_CAMPO' ||
      dados.coletas.some(coleta => coleta.pesquisa_id === pesquisa.id && coleta.status === 'CORRECAO'))
  }
  if (recurso === 'anexos' && method === 'GET' && Object.hasOwn(dados.anexos, id)) {
    const anexo = dados.anexos[id]
    return new Blob([Uint8Array.from(atob(anexo.conteudo), letra => letra.charCodeAt(0))], { type: anexo.tipo_mime })
  }
  if (recurso !== 'coletas') throw new Error('Consulta de campo indisponível.')
  if (!id && method === 'GET') return dados.coletas.map(coleta => detalhe(dados, coleta, true))
  if (!id && method === 'POST') return detalhe(dados, receber(dados, body, usuario), true)
  if (id === 'lote' && method === 'POST') {
    const confirmados = []
    const falhas = []
    for (const envio of body) {
      try {
        const coleta = receber(dados, envio, usuario)
        confirmados.push({ client_uuid: coleta.client_uuid, id: coleta.id })
      } catch (erro) {
        falhas.push({ client_uuid: envio.client_uuid, detalhe: erro.message })
      }
    }
    return { confirmados, falhas }
  }
  if (acao === 'corrigir' && method === 'POST') {
    const anterior = localizar(dados.coletas, id)
    if (anterior.status !== 'CORRECAO' || anterior.pesquisa_id !== body.pesquisa_id || anterior.client_uuid !== body.client_uuid) {
      throw new Error('A coleta não está aguardando esta correção.')
    }
    return detalhe(dados, receber(dados, body, usuario, anterior), true)
  }
  throw new Error('Operação de campo indisponível.')
}

function consolidar(dados, pesquisa, coleta, usuario) {
  const id = 'comunitaria-' + pesquisa.id + '-' + coleta.territorio_id
  let base = dados.bases.find(item => item.id === id)
  if (!base) {
    base = { id, nome: pesquisa.titulo + ' · ' + coleta.territorio_id, descricao: 'Coletas fictícias aprovadas.',
      origem: 'Pesquisa comunitária', territorio_id: coleta.territorio_id, sensibilidade: coleta.sensibilidade, versoes: [] }
    dados.bases.push(base)
  }
  const registros = [...(base.versoes.at(-1)?.registros || []),
    { coleta: coleta.id, equipe_id: coleta.equipe_id, territorio_id: coleta.territorio_id, ...coleta.respostas }]
  const versao = publicarVersao(base, registros, {}, 'Validação de coleta fictícia', usuario)
  coleta.base_consolidada_id = base.id
  coleta.versao_consolidada = versao.numero
}

function rotaComunitarios(dados, [id, acao, resolver], method, body, params, usuario) {
  if (method === 'GET') {
    const status = params.get('status')
    const lista = paginar(dados.coletas.filter(item => !status || status === 'TODOS' || item.status === status), params)
    if (id === 'exportacao') return csv([['Coleta', 'Pesquisa', 'Equipe', 'Situação'],
      ...lista.map(item => [item.id, localizar(dados.pesquisas, item.pesquisa_id).titulo, item.equipe_id, item.status])])
    return lista.map(item => detalhe(dados, item))
  }
  const coleta = localizar(dados.coletas, id)
  const pesquisa = localizar(dados.pesquisas, coleta.pesquisa_id)
  if (coleta.status !== 'PENDENTE' || pesquisa.status === 'ARQUIVADA') throw new Error('A coleta não está na fila de validação.')
  const registrar = (decisao, comentario) => coleta.historico.push({ data: agora(), autor: usuario, decisao, comentario })
  if (acao === 'validar' && method === 'POST') {
    if (!['APROVADO', 'CORRECAO', 'REJEITADO'].includes(body.decisao)) throw new Error('Decisão de validação inválida.')
    if (body.decisao === 'APROVADO') {
      if (!coleta.autorizado_uso || !coleta.consentimento_referencia) throw new Error('Falta consentimento documentado.')
      if (coleta.conflitos.some(item => item.situacao === 'PENDENTE')) throw new Error('Resolva as divergências antes de aprovar.')
      consolidar(dados, pesquisa, coleta, usuario)
    }
    if (body.decisao === 'CORRECAO' && pesquisa.status === 'EM_VALIDACAO') pesquisa.status = 'EM_CAMPO'
    Object.assign(coleta, { status: body.decisao, observacao_validacao: body.observacao,
      validado_por: usuario, validado_em: agora() })
    registrar(body.decisao, body.observacao)
    if (pesquisa.status === 'EM_VALIDACAO' && dados.coletas.filter(item => item.pesquisa_id === pesquisa.id).every(item => item.status === 'APROVADO')) {
      pesquisa.status = 'CONCLUIDA'
    }
  } else if (acao === 'conflito' && !resolver && method === 'POST') {
    if (!coleta.autorizado_uso || !Object.hasOwn(coleta.respostas, body.pergunta_id)) throw new Error('Selecione uma resposta autorizada.')
    if (coleta.conflitos.some(item => item.pergunta_id === body.pergunta_id && item.situacao !== 'SUPERADO')) {
      throw new Error('A resposta já possui uma divergência.')
    }
    coleta.conflitos.push({ ...body, id: idNovo(), situacao: 'PENDENTE', valor_comunitario: coleta.respostas[body.pergunta_id] })
  } else if (acao === 'conflito' && resolver === 'resolver' && method === 'POST') {
    const conflito = localizar(coleta.conflitos, body.conflito_id)
    if (conflito.situacao !== 'PENDENTE') throw new Error('A divergência já foi analisada.')
    Object.assign(conflito, { decisao: body.decisao, justificativa: body.justificativa,
      situacao: body.decisao === 'INCONCLUSIVO' ? 'PENDENTE' : 'RESOLVIDO' })
    registrar(body.decisao, body.justificativa)
  } else throw new Error('Operação de validação indisponível.')
  return detalhe(dados, coleta)
}

exports["rotaCampo"]=rotaCampo;
exports["rotaComunitarios"]=rotaComunitarios;

},
"components/Dashboard.js":function(require,exports){
const { html, view }=require("view.js");
const { Status }=require("components/common/Status.js");
const { Button, PageHeading }=require("components/common/Common.js");
const { exportarCSV }=require("utils/export.js");
const { DownloadIcon, PlusIcon, SymbolIcon }=require("components/common/Icons.js");
const etapas = [
  [undefined, 'Total de pesquisas'],
  ['RASCUNHO', 'Rascunhos'],
  ['EM_CAMPO', 'Em campo'],
  ['EM_VALIDACAO', 'Em validação'],
  ['CONCLUIDA', 'Concluídas'],
  ['ARQUIVADA', 'Arquivadas'],
]

const listarTerritorios = p => [...new Set([p.territorio_id, ...(p.territorios || [])])].join(', ')

function Dashboard({ pesquisas, generalSummary, loading, busy, setMode, goList, navigate, open, erro, tentar }) {
  const recentes = [...pesquisas]
    .sort((a, b) => String(b.atualizado_em || b.criado_em).localeCompare(String(a.atualizado_em || a.criado_em)))
    .slice(0, 6)
  const exportar = () => exportarCSV(pesquisas.map(p => ({
    ID: p.id, Título: p.titulo, Objetivo: p.objetivo, Territórios: listarTerritorios(p),
    Responsável: p.responsavel_id, Situação: p.status, Início: p.data_inicio, Fim: p.data_fim,
    Perguntas: p.perguntas.length, Equipes: p.equipes.length,
  })), 'pesquisas_sistid_modulo4.csv')

  return html`<div class="module-overview">
    ${view(PageHeading, {
      title: 'Painel geral',
      description: 'Acompanhe as pesquisas, as equipes e a coleta de dados nos territórios.',
      action: [
        pesquisas.length > 0 && view(Button, { secondary: true, icon: DownloadIcon, onClick: exportar, children: 'Exportar CSV' }),
        view(Button, { icon: PlusIcon, onClick: () => setMode('create'), children: 'Nova pesquisa' }),
      ],
    })}
    <section class="panel overview-summary" aria-labelledby="resumo-pesquisas" aria-busy="${loading}">
      <h2 id="resumo-pesquisas">Resumo de pesquisas</h2>
      <div class="overview-metrics">${etapas.map(([id, nome]) => html`
        <button type="button" class="${id ? 'overview-metric' : 'overview-metric total'}" key="${id || 'total'}" onClick="${() => goList(id)}">
          <span class="stat-label">${nome}</span>
          <strong>${loading || erro ? '—' : id ? pesquisas.filter(p => p.status === id).length : pesquisas.length}</strong>
        </button>`)}
      </div>
    </section>
    <div class="dashboard-columns">
      <section class="panel dashboard-recent" aria-labelledby="recentes">
        <div class="panel-header"><h2 id="recentes">Pesquisas recentes</h2>
          <button type="button" class="text-action" onClick="${() => goList()}">Ver todas ${view(SymbolIcon, { name: 'arrow_forward' })}</button></div>
        ${erro ? html`<div role="alert"><p>${erro}</p><button class="btn secondary" onClick="${tentar}">Tentar novamente</button></div>`
        : loading ? html`<p role="status">Carregando pesquisas…</p>`
        : recentes.length ? html`<div class="table-wrap"><table>
          <thead><tr><th scope="col">Pesquisa</th><th scope="col">Território</th><th scope="col">Situação</th></tr></thead>
          <tbody>${recentes.map(p => html`<tr key="${p.id}">
            <td><button type="button" class="table-link" disabled="${busy}" onClick="${() => open(p.id)}">${p.titulo}</button>
              <div class="table-sub">${p.responsavel_id}</div></td>
            <td>${listarTerritorios(p)}</td><td>${view(Status, { status: p.status })}</td>
          </tr>`)}</tbody></table></div>`
        : html`<p>Nenhuma pesquisa cadastrada. Use “Nova pesquisa” para começar.</p>`}
      </section>
      <nav class="panel overview-catalog" aria-labelledby="catalogos">
        <div class="panel-header"><h2 id="catalogos">Catálogos do módulo</h2></div>
        ${[['indicadores', 'Indicadores', generalSummary?.indicadores], ['bases', 'Bases de dados', generalSummary?.bases],
          ['fontes', 'Fontes oficiais', null]].map(([rota, nome, total]) => html`
          <button type="button" key="${rota}" onClick="${() => navigate(rota)}">
            <span>${nome}</span>${total != null && html`<span class="catalog-count">${total}</span>`}
          </button>`)}
      </nav>
    </div>
  </div>`
}

exports["Dashboard"]=Dashboard;

},
"components/Topbar.js":function(require,exports){
const { html, view }=require("view.js");
const perfis = {
  pesquisador: 'Pesquisador', tecnico: 'Técnico de campo', lideranca: 'Liderança comunitária',
  gestor_funai: 'Gestor FUNAI', administrador: 'Administrador',
}

// The same icon paths used by the shared institutional menu.
function ShellIcon({ name }) {
  return html`<svg class="si-standard-icon" viewBox="0 0 24 24" width="20" height="20"
    fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false"><path d="${window.SISTID_PORTAL.shellPath(name)}"></path></svg>`
}

function Identificacao({ contexto, compacta = false }) {
  const nome = contexto.nome || contexto.user
  const perfil = perfis[contexto.perfil]
  const iniciais = nome?.match(/[\p{L}\p{N}]+/gu)?.slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
  return html`<span class="${'sistid-profile ' + (compacta ? 'compactable' : 'si-mini-profile')}">
    <span class="${'sistid-avatar ' + (compacta ? 'si-avatar' : 'si-mini-avatar')}" aria-hidden="true">${iniciais}</span>
    <span class="${'sistid-profile-text ' + (compacta ? 'si-profile-identity' : 'si-mini-identity')}"><strong>${nome}</strong><small>${perfil}</small></span>
  </span>`
}

function Topbar({ devCtx, setProfile, setScope, localizacao, menuAberto, abrirMenu }) {
  const portal=window.SISTID_PORTAL
  const teste = devCtx.modo === 'development' || (devCtx.modo === 'demo' && (portal.admin||portal.coordinator))
  const escape = event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary').focus()
    }
  }
  return html`<header class="topbar">
    <button id="module-menu-open" class="sistid-icon-button mobile-menu si-icon-button si-hamburger" type="button"
      aria-label="Abrir menu" aria-controls="module-sidebar" aria-expanded="${menuAberto}"
      onClick="${abrirMenu}">${view(ShellIcon, { name: 'menu' })}</button>
    <div class="topbar-identity si-location" aria-label="Localização">
      ${localizacao.map((parte, index) => html`
        ${index > 0 && html`<span class="si-separator" aria-hidden="true">·</span>`}
        <span class="${index === localizacao.length - 1 ? 'topbar-current si-standard-current' : ''}">${parte}</span>`)}
    </div>
    <div class="topbar-right si-actions">
      <button type="button" id="sistid-module-switch" class="si-icon-button" title="Módulos do SISTID" aria-label="Módulos do SISTID"
        onClick="${portal.openPicker}">${view(ShellIcon,{name:'apps'})}</button>
      <details class="si-standard-notifications" onKeydown="${escape}">
        <summary class="si-icon-button si-bell" aria-label="Notificações">${view(ShellIcon,{name:'notifications'})}</summary>
        <div class="si-profile-menu"><div class="si-profile-heading">Notificações</div><p class="si-notification-empty">Não há notificações neste módulo.</p></div>
      </details>
      <details class="${'sistid-profile-options si-profile-switcher' + (teste ? ' test-session' : '')}" onKeydown="${escape}">
        <summary class="si-profile-button" aria-label="Alternar perfil">
          ${view(Identificacao, { contexto: devCtx, compacta: true })}
          <span class="si-more">${view(ShellIcon, { name: 'more_vert' })}</span>
        </summary>
        <div class="sistid-profile-popover si-profile-menu">
          ${teste ? html`<div class="si-profile-heading">Selecionar perfil</div>
            ${Object.entries(perfis).filter(([id])=>portal.canRole(id)).map(([id,label])=>html`
              <button type="button" data-role="${id}" role="menuitemradio" aria-checked="${devCtx.perfil===id}"
                onClick="${e=>{setProfile(id);e.currentTarget.closest('details').open=false}}">${label}</button>`)}
            <label>Território de teste<input value="${devCtx.territorio}"
              onBlur="${e => { if (e.target.value !== devCtx.territorio) setScope({ territorio: e.target.value }) }}"></label>
            <label>Equipe de teste<input value="${devCtx.equipe}"
              onBlur="${e => { if (e.target.value !== devCtx.equipe) setScope({ equipe: e.target.value }) }}"></label>
            <small>Use dados fictícios nesta sessão.</small>` : html`
              <div class="si-profile-heading">Perfil atual</div>
              ${view(Identificacao, { contexto: devCtx })}
              ${devCtx.territorio && html`<p>${devCtx.territorio}</p>`}`}
        </div>
      </details>
    </div>
  </header>`
}

exports["ShellIcon"]=ShellIcon;
exports["Identificacao"]=Identificacao;
exports["Topbar"]=Topbar;

},
"components/Sidebar.js":function(require,exports){
const { html, view }=require("view.js");
const { Identificacao, ShellIcon }=require("components/Topbar.js");
const { confirmarAcao }=require("components/common/Common.js");
function Sidebar({ mode, navigate, goList, isResearch, canField, canIndicators, canCommunity, navPesquisaAtiva,
  devCtx, menuAberto, fecharMenu, onLogout }) {
  const portal=window.SISTID_PORTAL
  const links = [
    ['dashboard', 'Painel geral', isResearch],
    ['list', 'Pesquisas', isResearch],
    ['campo', 'Coleta em campo', canField],
    ['comunitarios', 'Dados comunitários', canCommunity],
    ['indicadores', 'Indicadores', canIndicators],
    ['bases', 'Bases de dados', isResearch],
    ['fontes', 'Fontes oficiais', canIndicators],
  ]
  return html`<aside id="module-sidebar" class="${'sidebar' + (menuAberto ? ' is-open' : '')}" aria-label="Navegação institucional">
    <div class="sidebar-brand si-brand">
      <button id="module-menu-close" type="button" class="sistid-icon-button mobile-menu si-close" aria-label="Fechar menu"
        onClick="${fecharMenu}">${view(ShellIcon, { name: 'close' })}</button>
      <img src="${portal.logoURL}" class="brand-logo si-logo" alt="SISTID — Sistema de Inteligência Socioterritorial das Terras Indígenas Desintrusadas">
    </div>
    ${view(Identificacao, { contexto: devCtx })}
    <nav class="sidebar-section si-nav sistid-standard-nav" aria-label="Menu principal do SISTID">
      <button type="button" class="si-nav-item si-standard-row" disabled="${!portal.has(1)}" onClick="${portal.catalogue}">${view(ShellIcon,{name:'space_dashboard'})}<span class="si-nav-label">Painel Principal</span></button>
      ${portal.modules.map(item=>item.id===4?html`
        <details class="si-standard-group" open key="m4">
          <summary class="si-nav-item si-standard-row si-ancestor">${view(ShellIcon,{name:item.icon})}<span class="si-nav-label">${item.label}</span><span class="si-standard-chevron">${view(ShellIcon,{name:'expand_more'})}</span></summary>
          <div class="si-standard-submenu">
            ${links.filter(link=>link[2]).map(([id,name])=>{
              const current=mode===id
              const ancestor=id==='list'&&navPesquisaAtiva&&!current
              return html`<a href="${'#'+id}" key="${id}" class="${'nav-button si-nav-item si-standard-row'+(ancestor?' si-ancestor':'')}" aria-current="${current?'page':null}"
                onClick="${event=>{
                  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
                  event.preventDefault();fecharMenu();if(id==='list')goList();else navigate(id)
                }}"><span class="si-nav-label">${name}</span></a>`
            })}
          </div>
        </details>`:html`<button type="button" key="${item.id}" class="si-nav-item si-standard-row" disabled="${!item.allowed}" onClick="${()=>portal.open(item.id)}">${view(ShellIcon,{name:item.icon})}<span class="si-nav-label">${item.label}</span></button>`)}
    </nav>
    ${onLogout && html`<footer class="sidebar-bottom si-bottom">
      <button type="button" class="nav-button si-nav-item" onClick="${async () => {
        if (await confirmarAcao('Sair da conta? Salve qualquer edição em andamento. O acesso offline precisará ser preparado novamente.')) onLogout()
      }}">${view(ShellIcon, { name: 'logout' })}<span class="si-nav-label">Sair da conta</span></button>
      <p class="si-standard-footer">SISTID · Pesquisa e Dados</p>
    </footer>`}
  </aside>`
}

exports["Sidebar"]=Sidebar;

},
"utils/catalogo.js":function(require,exports){
const { request }=require("api.js");
async function listarCatalogo(rota, filtros = '') {
  const itens = []
  const params = new URLSearchParams(filtros)
  const limite = 100
  params.set('limit', limite)
  for (let skip = 0; ; skip += limite) {
    params.set('skip', skip)
    const pagina = await request(rota + '?' + params)
    itens.push(...pagina)
    if (pagina.length < limite) return itens
  }
}

exports["listarCatalogo"]=listarCatalogo;

},
"utils/export.js":function(require,exports){
/**
 * Converte um array de objetos em CSV e dispara o download no navegador.
 * Trata caracteres especiais, aspas e quebras de linha.
 */
function celula(valor) {
  if (valor == null) return '""'
  if (typeof valor === 'object') valor = JSON.stringify(valor)
  if (typeof valor === 'string' && (/^[\t\n\r]/.test(valor) || /^[=+\-@＝＋－＠]/.test(valor.trimStart()))) {
    valor = "'" + valor
  }
  return '"' + String(valor).replace(/"/g, '""') + '"'
}

function exportarCSV(dados, nomeArquivo = 'dados.csv') {
  if (!dados || !dados.length) {
    alert('Nenhum dado disponível para exportação.')
    return
  }

  const cabecalhos = Object.keys(dados[0])
  const linhas = [
    cabecalhos.map(celula).join(';'),
    ...dados.map(linha => cabecalhos.map(campo => celula(linha[campo])).join(';')),
  ]

  const blob = new Blob(['\uFEFF' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', nomeArquivo.endsWith('.csv') ? nomeArquivo : `${nomeArquivo}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}


exports["exportarCSV"]=exportarCSV;

},
"components/Campo/CampoView.js":function(require,exports){
const { html, view }=require("view.js");
const { moduloAPI, getContext, request }=require("api.js");
const { abrirCaderno, escopoCampo }=require("components/Campo/armazenamento.js");
const rotulo = { PENDENTE: 'Aguardando validação', CORRECAO: 'Correção solicitada', APROVADO: 'Validada', REJEITADO: 'Rejeitada' }
const quando = data => data ? new Date(data).toLocaleString('pt-BR') : '—'
const nivel = {PUBLICO:'Público', RESTRITO:'Restrito', SIGILOSO:'Sigiloso'}
const chave = item => 'registro:' + item.client_uuid
const vazia = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)

function erroResposta(q, v) {
  if (vazia(v)) return q.obrigatoria ? 'Responda a esta pergunta para continuar.' : ''
  const r = q.regras || {}
  if (q.tipo === 'NUMERO' && (!Number.isFinite(Number(v)) || r.minimo != null && v < r.minimo || r.maximo != null && v > r.maximo)) return 'Confira o valor e a faixa permitida.'
  if (q.tipo === 'TEXTO' && (!v.trim() || v.length > (r.tamanho_maximo || 20000))) return 'Confira o tamanho do texto.'
  if (q.tipo === 'LOCALIZACAO' && (v.latitude == null || v.longitude == null || r.precisao_metros && v.precisao > r.precisao_metros)) return 'Capture novamente a posição para atingir a precisão solicitada.'
  return ''
}

function respostaWidget(q, v, atualizar, alertar) {
  if (q.tipo === 'ESCOLHA') return html`<div class="campo-opcoes">${q.opcoes.map(opt => html`<label>
    <input type="${q.regras?.multipla ? 'checkbox' : 'radio'}" name="${q.id}"
      checked="${q.regras?.multipla ? (v || []).includes(opt) : v === opt}"
      onChange="${e => atualizar(q.regras?.multipla ? (e.target.checked ? [...(v||[]),opt] : v.filter(x=>x!==opt)) : opt)}">${opt}</label>`)}</div>`
  if (q.tipo === 'LOCALIZACAO') return html`<div>
    ${v && html`<dl class="mod-meta">
      <div><dt>Latitude</dt><dd>${v.latitude.toFixed(5)}°</dd></div>
      <div><dt>Longitude</dt><dd>${v.longitude.toFixed(5)}°</dd></div>
      <div><dt>Precisão do GPS</dt><dd>${Math.round(v.precisao)} m</dd></div>
    </dl>`}
    <button class="btn secondary" type="button" onClick="${() => {
      if (!navigator.geolocation) return alertar('Localização indisponível neste aparelho.')
      navigator.geolocation.getCurrentPosition(pos => atualizar({latitude:pos.coords.latitude, longitude:pos.coords.longitude, precisao:pos.coords.accuracy}),
        () => alertar('A localização não foi obtida. Confira a permissão de GPS e tente novamente.'), {enableHighAccuracy:true, timeout:30000})
    }}">${v ? 'Atualizar posição pelo GPS' : 'Obter posição pelo GPS'}</button></div>`
  if (q.tipo === 'FOTO' || q.tipo === 'AUDIO') return html`<div><label class="campo-arquivo upload-field">
    ${q.tipo === 'FOTO' ? 'Tirar ou selecionar foto' : 'Gravar ou selecionar áudio'}
    <input type="file" accept="${q.tipo === 'FOTO' ? 'image/jpeg,image/png,image/webp' : 'audio/*'}" capture="${q.tipo === 'FOTO' ? 'environment' : 'user'}"
      onChange="${e => {
        const f = e.target.files?.[0]
        if (!f) return
        if (f.size > 10 * 1024 * 1024) return alertar('Escolha um arquivo de até 10 MB.')
        const reader = new FileReader()
        reader.onload = () => atualizar({tipo_mime:f.type.split(';')[0], conteudo:String(reader.result).split(',')[1], tamanho:f.size})
        reader.onerror = () => alertar('Não foi possível ler o arquivo. Escolha-o novamente.')
        reader.readAsDataURL(f)
      }}"></label>${v && html`<p class="mod-message" role="status">Anexado no aparelho · ${v.tipo_mime || 'Formato não informado'} · ${Math.ceil(v.tamanho / 1024)} KB</p>`}</div>`
  if (q.tipo === 'TEXTO') return html`<textarea aria-label="Resposta" rows="4" maxlength="${q.regras?.tamanho_maximo || 20000}" value="${v || ''}" onChange="${e=>atualizar(e.target.value)}"></textarea>`
  return html`<input aria-label="Resposta" type="${q.tipo === 'DATA' ? 'date' : 'number'}" step="any"
    min="${q.regras?.minimo}" max="${q.regras?.maximo}" value="${v ?? ''}" onChange="${e=>atualizar(e.target.value)}">`
}

function CampoView(props) {
  return view(CadernoCampo, {...props, key:escopoCampo(getContext())})
}

function CadernoCampo({notify, version}) {
  const ctx = getContext()
  const escopo = escopoCampo(ctx)
  const [online, setOnline] = this.state('online', navigator.onLine)
  const [pronto, setPronto] = this.state('pronto', false)
  const [pesquisas, setPesquisas] = this.state('pesquisas', [])
  const [remotas, setRemotas] = this.state('remotas', [])
  const [locais, setLocais] = this.state('locais', [])
  const [draft, setDraft] = this.state('draft', null)
  const [erro, setErro] = this.state('erro', '')
  const [erroCampo, setErroCampo] = this.state('erroCampo', null)
  this.effect('erroCampo', () => {
    if (erroCampo) document.querySelector('[data-campo-invalido]')?.focus()
  }, [erroCampo])
  const [enviando, setEnviando] = this.state('enviando', false)
  const [ultima, setUltima] = this.state('ultima', null)
  const [gravacao, setGravacao] = this.state('gravacao', '')
  const ativo = () => this.vivo && escopo === escopoCampo(getContext()) && (!ctx.expira_em || Date.parse(ctx.expira_em) > Date.now())
  const pendentes = locais.filter(x => x.etapa === 'pendente')
  const falha = msg => { if (ativo()) setErro(msg) }
  const recarregar = async () => {
    const dados = await this.caderno.listar('registro:')
    if (ativo()) setLocais(dados)
  }
  const atualizarCache = async () => {
    const [ps, cs] = await Promise.all([moduloAPI.pesquisasCampo(), moduloAPI.minhasColetas()])
    if (!ativo()) return
    await this.caderno.salvar('formularios', ps)
    if (ativo()) { setPesquisas(ps); setRemotas(cs) }
  }
  const sincronizar = async () => {
    if (!this.caderno || this.enviando || !ativo() || !navigator.onLine) return
    this.enviando = true
    setEnviando(true)
    let aceitos = 0
    let falhou = false
    try {
      const fila = (await this.caderno.listar('registro:')).filter(x => x.etapa === 'pendente')
      const confirmar = async item => { await this.caderno.remover(chave(item), item); aceitos++ }
      const enviarLote = async lote => {
        if (!ativo()) throw new Error('Sessão alterada. A fila permanece no aparelho.')
        const res = await request('/api/v1/campo/coletas/lote', {method:'POST', body:lote.map(item => item.envio || item)})
        for (const rec of res.confirmados) {
          const item = lote.find(x=>x.client_uuid === rec.client_uuid)
          if (item) await confirmar(item)
        }
        for (const f of res.falhas) {
          const item = lote.find(x=>x.client_uuid === f.client_uuid)
          if (item) await this.caderno.salvar(chave(item), {...item, falha:f.detalhe}, item)
          falhou = true
        }
      }
      let lote = []
      let bytes = 0
      for (const item of fila) {
        if (!ativo()) return
        if (item.correcao_id) {
          try {
            await request('/api/v1/campo/coletas/' + item.correcao_id + '/corrigir', {method:'POST',body:item.envio})
            await confirmar(item)
          } catch (e) {
            await this.caderno.salvar(chave(item), {...item, falha:e.message}, item)
            falhou = true
          }
          continue
        }
        const tamanho = JSON.stringify(item.envio || item).length
        if (lote.length && (lote.length >= 100 || bytes + tamanho > 1024 * 1024)) {
          await enviarLote(lote)
          lote = []; bytes = 0
        }
        lote.push(item); bytes += tamanho
      }
      if (lote.length) await enviarLote(lote)
      if (aceitos && ativo()) {
        const data = new Date().toISOString()
        await this.caderno.salvar('ultima', data)
        setUltima(data)
        notify(aceitos + ' coleta(s) recebida(s) pelo servidor.')
      }
      if (falhou) falha('Confira as pendências da fila. Os registros continuam no aparelho.')
      await atualizarCache()
    } catch (e) { falha(e.message) }
    finally {
      this.enviando = false
      if (ativo()) { setEnviando(false); await recarregar() }
    }
  }

  this.effect('abrir', () => {
    this.vivo = true
    const on = () => { setOnline(true); sincronizar() }
    const off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    const preparar = async () => {
      this.caderno = await abrirCaderno(ctx)
      if (!ativo()) return
      setPesquisas(await this.caderno.ler('formularios') || [])
      setUltima(await this.caderno.ler('ultima'))
      await recarregar()
      if (!ativo()) return
      setPronto(true)
      if (navigator.onLine) await sincronizar()
    }
    preparar().catch(e => falha('O caderno não pôde ser aberto: ' + e.message))
    return () => { this.vivo = false; window.removeEventListener('online', on); window.removeEventListener('offline',off) }
  }, [escopo])
  this.effect('atualizar', () => {
    if (this.caderno && navigator.onLine) atualizarCache().catch(e=>falha(e.message))
  }, [version])

  const exibir = item => { this.editando = item; setDraft(item); setErro(''); setErroCampo(null) }
  const salvarLocal = (item) => {
    this.serial = (this.serial || Promise.resolve()).catch(()=>{}).then(() => this.caderno.salvar(chave(item), item))
    return this.serial
  }
  const guardar = (mudanca) => {
    const item = {...this.editando, ...mudanca}
    exibir(item); setGravacao('Salvando no aparelho…')
    return salvarLocal(item).then(() => {
      if (this.editando === item && ativo()) setGravacao('Rascunho salvo neste aparelho')
    }).catch(e => {
      if (ativo()) { setGravacao('Falha ao salvar'); falha('Não feche a tela. Libere espaço e tente salvar novamente. ' + e.message) }
      throw e
    })
  }
  const editar = mudanca => guardar(mudanca).catch(()=>{})
  const abrir = async (p, original) => {
    const item = {client_uuid:original?.client_uuid || crypto.randomUUID(), pesquisa:p,
      correcao_id:original?.id, indice:0, idioma:'pt-BR', etapa:'rascunho', coletada_em:original?.coletada_em || new Date().toISOString(),
      territorio_id:original?.territorio_id || p.territorio_id, sensibilidade:original?.sensibilidade || 'RESTRITO',
      equipe_id:original?.equipe_id || ctx.equipe || p.equipes?.[0]?.equipe_id, respostas:original?.respostas || {},
      autorizado_uso:original?.autorizado_uso || false, consentimento_referencia:original?.consentimento_referencia || '',
      finalidade:original?.finalidade || '', permite_compartilhar:original?.permite_compartilhar || false}
    if (locais.some(x=>x.client_uuid === item.client_uuid)) return falha('Esta correção já está no caderno deste aparelho.')
    try { await guardar(item); await recarregar() } catch {}
  }
  const fechar = async () => {
    try { await guardar({}); await recarregar(); exibir(null) } catch {}
  }
  const q = draft?.pesquisa.perguntas[draft.indice]
  const fim = draft && !q
  const valor = q && draft.respostas[q.id]
  const enunciado = q?.enunciados[draft?.idioma] || q?.enunciados['pt-BR']
  const validacao = campo => {
    const mensagem = erroCampo?.campo === campo ? erroCampo.mensagem : ''
    return {
      atributos: {
        'aria-invalid': mensagem ? 'true' : null,
        'aria-describedby': mensagem ? 'campo-erro-' + campo : null,
        'data-campo-invalido': Boolean(mensagem),
      },
      aviso: mensagem && html`<small class="field-error" role="alert" id="${'campo-erro-' + campo}">${mensagem}</small>`,
    }
  }
  const proxima = () => {
    const aviso = erroResposta(q, valor)
    if (aviso) return setErroCampo({ campo: 'resposta', mensagem: aviso })
    editar({indice:draft.indice + 1})
  }
  const finalizar = async () => {
    const respostas = {}
    for (const pergunta of draft.pesquisa.perguntas) {
      const v = draft.respostas[pergunta.id]
      const aviso = erroResposta(pergunta, v)
      if (aviso) {
        editar({indice:draft.pesquisa.perguntas.indexOf(pergunta)})
        return setErroCampo({ campo: 'resposta', mensagem: aviso })
      }
      if (!vazia(v)) respostas[pergunta.id] = pergunta.tipo === 'NUMERO' ? Number(v) : v
    }
    if (draft.autorizado_uso && !draft.consentimento_referencia.trim()) {
      return setErroCampo({ campo: 'referencia', mensagem: 'Informe a referência do protocolo de consentimento.' })
    }
    if (draft.autorizado_uso && draft.finalidade.trim().length < 3) {
      return setErroCampo({ campo: 'finalidade', mensagem: 'Informe a finalidade autorizada.' })
    }
    const envio = {client_uuid:draft.client_uuid, pesquisa_id:draft.pesquisa.id, territorio_id:draft.territorio_id,
      equipe_id:draft.equipe_id, coletada_em:draft.coletada_em, sensibilidade:draft.sensibilidade, respostas,
      autorizado_uso:draft.autorizado_uso, consentimento_referencia:draft.autorizado_uso ? draft.consentimento_referencia.trim() : null,
      finalidade:draft.autorizado_uso ? draft.finalidade.trim() : null, permite_compartilhar:draft.autorizado_uso && draft.permite_compartilhar}
    try {
      await salvarLocal({...draft, etapa:'pendente', envio})
      await recarregar()
      exibir(null)
      notify('Coleta salva no aparelho.')
      if (navigator.onLine) await sincronizar()
    } catch (e) { falha('Não foi possível confirmar a gravação. ' + e.message) }
  }
  return html`<div class="campo-caderno">
    <header class="page-heading campo-cabecalho"><div><h1>${draft ? draft.pesquisa.titulo : 'Caderno de campo'}</h1>
      <p>${draft ? draft.territorio_id : ctx.equipe || 'Coleta em campo'}</p></div></header>
    <p class="campo-conexao pill pill-wrap" role="status">
      ${online ? 'Com conexão' : 'Sem conexão'} · ${pendentes.length} pendente(s)
    </p>
    ${erro && html`<p class="mod-message error" role="alert">${erro}</p>`}
    ${!pronto ? html`<p role="status">Abrindo o caderno deste aparelho…</p>` : draft ? html`
      <section class="campo-ficha campo-percurso">
        <div class="campo-andamento"><span>${fim ? 'Revisão e consentimento' : 'Pergunta '+(draft.indice+1)+' de '+draft.pesquisa.perguntas.length}</span>
          <button class="text-btn" onClick="${fechar}">Salvar e sair</button></div>
        <progress aria-label="Progresso da coleta" max="${draft.pesquisa.perguntas.length+1}" value="${draft.indice+1}"></progress>
        ${q ? html`<label class="campo-idioma">Idioma do enunciado
          <select value="${draft.idioma}" onChange="${e=>editar({idioma:e.target.value})}">
            ${[...new Set(draft.pesquisa.perguntas.flatMap(x=>Object.keys(x.enunciados)))].map(id=>html`<option value="${id}">${id === 'pt-BR' ? 'Português' : id}</option>`)}
          </select></label>
          <h2 id="campo-enunciado" lang="${q.enunciados[draft.idioma] ? draft.idioma : 'pt-BR'}">${enunciado}</h2>
          <p>${q.obrigatoria ? 'Resposta obrigatória' : 'Resposta opcional'}${!q.enunciados[draft.idioma] ? ' · Tradução ainda indisponível' : ''}</p>
          <button class="text-btn" onClick="${()=> {
            const idioma = q.enunciados[draft.idioma] ? draft.idioma : 'pt-BR'
            const audio = q.regras?.audios?.[idioma]
            if (audio) return new Audio(audio).play().catch(()=>falha('Não foi possível reproduzir o áudio.'))
            const voz = window.speechSynthesis?.getVoices().find(v=>v.lang.toLowerCase() === idioma.toLowerCase() && v.localService)
            if (!voz) return falha('Áudio indisponível para este idioma no aparelho.')
            const fala = new SpeechSynthesisUtterance(enunciado); fala.voice = voz; speechSynthesis.speak(fala)
          }}">Ouvir pergunta</button>
          <div role="group" aria-labelledby="campo-enunciado" tabindex="-1" data-bind-validacao="${validacao('resposta').atributos}">
            ${respostaWidget(q, valor, v=>editar({respostas:{...this.editando.respostas,[q.id]:v}}),
              mensagem => setErroCampo({ campo: 'resposta', mensagem }))}
            ${validacao('resposta').aviso}
          </div>
        ` : html`
          <h2>Uso das respostas</h2>
          <label>Território<select value="${draft.territorio_id}" onChange="${e=>editar({territorio_id:e.target.value})}">
          ${[...new Set([draft.pesquisa.territorio_id, ...draft.pesquisa.territorios||[]])].map(t=>html`<option value="${t}">${t}</option>`)}</select></label>
          <label>Classificação<select value="${draft.sensibilidade}" onChange="${e=>editar({sensibilidade:e.target.value})}">
          ${Object.entries(nivel).map(([id,n])=>html`<option value="${id}">${n}</option>`)}</select></label>
          <label class="campo-check"><input type="checkbox" checked="${draft.autorizado_uso}" onChange="${e=>editar({autorizado_uso:e.target.checked})}"> A comunidade autorizou o uso destas respostas</label>
          ${draft.autorizado_uso && html`<label>Referência do protocolo<input value="${draft.consentimento_referencia}" maxlength="180"
            data-bind-validacao="${validacao('referencia').atributos}" onChange="${e=>editar({consentimento_referencia:e.target.value})}">${validacao('referencia').aviso}</label>
          <label>Finalidade autorizada<input value="${draft.finalidade}" maxlength="250"
            data-bind-validacao="${validacao('finalidade').atributos}" onChange="${e=>editar({finalidade:e.target.value})}">${validacao('finalidade').aviso}</label>
          <label class="campo-check"><input type="checkbox" checked="${draft.permite_compartilhar}" onChange="${e=>editar({permite_compartilhar:e.target.checked})}"> O protocolo permite compartilhar os resultados para essa finalidade</label>`}`}
        <p class="campo-gravacao" role="status">${gravacao}</p>
        <div class="campo-acoes"><button class="btn secondary" disabled="${draft.indice === 0}" onClick="${()=>editar({indice:draft.indice-1})}">Anterior</button>
        <button class="btn primary" onClick="${q ? proxima : finalizar}">${q ? 'Continuar' : 'Finalizar coleta'}</button></div>
      </section>` : html`
      <div class="campo-colunas"><section class="campo-ficha"><h2>Pesquisas no aparelho</h2>
        ${pesquisas.map(p=>html`<div class="campo-linha"><div><strong>${p.titulo}</strong><small>${p.territorio_id} · ${p.perguntas.length} perguntas</small></div>
          <button class="btn secondary" onClick="${()=>abrir(p)}">Iniciar coleta</button></div>`)}
        ${!pesquisas.length && html`<p>Conecte-se para baixar as pesquisas atribuídas à sua equipe.</p>`}
        <button class="text-btn" disabled="${!online || enviando}" onClick="${sincronizar}">Atualizar formulários</button>
      </section><section class="campo-ficha"><h2>Trabalho neste aparelho</h2>
        ${locais.map(x=>html`<div class="campo-linha"><div><strong>${x.pesquisa?.titulo || x.pesquisa_titulo}</strong>
          <small>${x.etapa === 'rascunho' ? 'Rascunho' : 'Pendente de envio'} · ${quando(x.coletada_em)}</small>
          ${x.falha && html`<p class="input-error">${x.falha}</p>`}</div>
          ${(x.etapa === 'rascunho' || x.falha) && x.pesquisa && html`<button class="btn secondary" disabled="${enviando}" onClick="${()=>{ exibir(x); editar({etapa:'rascunho', falha:null}) }}">Revisar</button>`}</div>`)}
        ${!locais.length && html`<p>Nenhuma coleta pendente neste aparelho.</p>`}
        <button class="btn primary" disabled="${!online || enviando || !pendentes.length}" onClick="${sincronizar}">${enviando ? 'Sincronizando…' : 'Enviar pendentes'}</button>
        <small>Último envio confirmado · ${quando(ultima)}</small>
      </section></div>
      ${remotas.length > 0 && html`<section class="campo-ficha"><h2>Coletas recebidas</h2>
        ${remotas.map(x=>html`<div class="campo-linha"><div><strong>${x.pesquisa_titulo}</strong><small>${rotulo[x.status]} · ${quando(x.criada_em)}</small>
          ${x.observacao_validacao && html`<p>${x.observacao_validacao}</p>`}</div>
          ${x.status === 'CORRECAO' && pesquisas.some(p=>p.id===x.pesquisa_id) && html`<button class="btn secondary" onClick="${()=>abrir(pesquisas.find(p=>p.id===x.pesquisa_id), x)}">Corrigir coleta</button>`}
        </div>`)}</section>`}`}
  </div>`
}

exports["CampoView"]=CampoView;

},
"components/Campo/armazenamento.js":function(require,exports){
let abertura
const versaoLida = Symbol('versaoLida')
function requisicao(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
function abrir() {
  if (!abertura) {
    const req = indexedDB.open('sistid-m4-campo', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('chaves')
      req.result.createObjectStore('registros', {keyPath: ['escopo', 'id']}).createIndex('escopo', 'escopo')
    }
    abertura = requisicao(req).catch(erro => { abertura = null; throw erro })
  }
  return abertura
}
function gravar(db, tabela, executar) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(tabela, 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('O armazenamento não confirmou a gravação.'))
    executar(tx.objectStore(tabela))
  })
}
async function chaveLocal(db, escopo) {
  const ler = () => requisicao(db.transaction('chaves').objectStore('chaves').get(escopo))
  const existente = await ler()
  if (existente) return existente
  const chave = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt','decrypt'])
  try {
    await gravar(db, 'chaves', store => store.add(chave, escopo))
    return chave
  } catch (erro) {
    const concorrente = await ler()
    if (concorrente) return concorrente
    throw erro
  }
}
const escopoCampo = ctx => JSON.stringify([ctx.modo || 'development', ctx.user, ctx.equipe, ctx.territorio, ctx.perfil,
  [...(ctx.territorios || [])].sort(), [...(ctx.sensibilidades || [])].sort()])
async function abrirCaderno(ctx) {
  const escopo = escopoCampo(ctx)
  const db = await abrir()
  const chave = await chaveLocal(db, escopo)
  const encoder = new TextEncoder()
  const algoritmo = (id, iv) => ({name:'AES-GCM', iv, additionalData:encoder.encode(JSON.stringify([escopo, id]))})
  const decifrar = async row => {
    const valor = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(algoritmo(row.id, row.iv), chave, row.conteudo)))
    if (valor && typeof valor === 'object') Object.defineProperty(valor, versaoLida, {value:row.iv.join('.')})
    return valor
  }
  const modificar = (id, original, executar) => gravar(db, 'registros', store => {
    if (!original) return executar(store)
    const leitura = store.get([escopo, id])
    leitura.onsuccess = () => {
      if (leitura.result?.iv.join('.') === original[versaoLida]) executar(store)
    }
  })
  const salvar = async (id, valor, original) => {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const conteudo = await crypto.subtle.encrypt(algoritmo(id, iv), chave, encoder.encode(JSON.stringify(valor)))
    await modificar(id, original, store => store.put({escopo, id, iv, conteudo}))
  }
  const ler = async id => {
    const row = await requisicao(db.transaction('registros').objectStore('registros').get([escopo,id]))
    return row && decifrar(row)
  }
  const listar = async prefixo => {
    const range = IDBKeyRange.bound([escopo, prefixo], [escopo, prefixo+'\uffff'])
    const rows = await requisicao(db.transaction('registros').objectStore('registros').getAll(range))
    return Promise.all(rows.map(decifrar))
  }
  const remover = (id, original) => modificar(id, original, store => store.delete([escopo, id]))
  if ((ctx.modo || 'development') === 'development') {
    const oldKey = 'sistid_m4_demo_pendentes_' + ctx.user
    const pendentes = JSON.parse(localStorage.getItem(oldKey) || '[]')
    // Uma fila antiga é por usuário. Migre apenas a equipe atribuída ao contexto atual.
    for (const item of pendentes.filter(item => item.equipe_id === ctx.equipe)) {
      const id = 'registro:' + item.client_uuid
      if (!await ler(id)) await salvar(id, {...item, etapa:'pendente', coletada_em:item.data_local})
    }
    if (pendentes.some(item => item.equipe_id === ctx.equipe)) {
      localStorage.setItem(oldKey, JSON.stringify(pendentes.filter(item => item.equipe_id !== ctx.equipe)))
    }
  }
  return {salvar, ler, listar, remover}
}

exports["escopoCampo"]=escopoCampo;
exports["abrirCaderno"]=abrirCaderno;

},
"components/Comunitarios/ComunitariosView.js":function(require,exports){
const { html, view }=require("view.js");
const { moduloAPI, request }=require("api.js");
const { Button, CatalogBack, PageHeading, focusCatalogDetail }=require("components/common/Common.js");
const { DownloadIcon }=require("components/common/Icons.js");
const situacoes = {PENDENTE:'Aguardando validação', APROVADO:'Validada', CORRECAO:'Correção solicitada', REJEITADO:'Rejeitada'}
const niveis = {PUBLICO:'Público', RESTRITO:'Restrito', SIGILOSO:'Sigiloso'}
const br = valor => valor ? new Date(valor).toLocaleString('pt-BR') : 'Sem registro'
const formatar = valor => {
  if (valor == null) return 'Sem resposta'
  if (Array.isArray(valor)) return valor.join(', ')
  if (valor.latitude != null) return `${valor.latitude}, ${valor.longitude} · precisão de ${valor.precisao} m`
  return typeof valor === 'object' ? JSON.stringify(valor) : String(valor)
}

function Midia({valor}) {
  const [url,setUrl] = this.state('url','')
  const [erro,setErro] = this.state('erro','')
  const [carregando,setCarregando] = this.state('carregando',false)
  this.effect('anexo', () => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const abrir = async () => {
    setCarregando(true); setErro('')
    try {
      const blob = await request('/api/v1/campo/anexos/' + encodeURIComponent(valor.anexo_id), {responseType:'blob'})
      if (this.active) setUrl(URL.createObjectURL(blob))
    } catch(e) { setErro(e.message) }
    finally { setCarregando(false) }
  }
  return html`<div>${url ? (valor.tipo_mime.startsWith('image/') ? html`<img class="comunidade-anexo" src="${url}" alt="Foto anexada à resposta">` :
    html`<audio class="comunidade-anexo" controls src="${url}"></audio>`) :
    html`<button class="btn secondary" disabled="${carregando}" onClick="${abrir}">${carregando ? 'Abrindo…' : 'Abrir anexo'}</button>`}
    ${erro && html`<p role="alert">${erro}</p>`}</div>`
}

function Divergencia({item, salvar, busy, pendente}) {
  const label = {COMUNITARIO:'Valor comunitário', REFERENCIA:'Valor de referência', INCONCLUSIVO:'Manter pendente'}
  return html`<article class="mod-decision-box"><h4>${item.descricao}</h4>
    <dl class="mod-meta"><div><dt>Registro comunitário</dt><dd>${formatar(item.valor_comunitario)}</dd></div>
    <div><dt>${item.referencia_externa}</dt><dd>${item.valor_referencia}</dd></div></dl>
    ${item.situacao === 'PENDENTE' && pendente ? html`<form class="mod-nested-form" onSubmit="${e => {
      e.preventDefault()
      const form = e.currentTarget
      const payload = Object.fromEntries(new FormData(form))
      salvar({...payload, conflito_id:item.id}).then(ok => { if (ok) form.reset() })
    }}">
      <label class="mod-field">Decisão<select name="decisao">${Object.entries(label).map(([id,l]) => html`<option value="${id}">${l}</option>`)}</select></label>
      <label class="mod-field">Justificativa<textarea name="justificativa" required minlength="8" maxlength="2000"></textarea></label>
      <button class="btn secondary" disabled="${busy}">Registrar decisão</button>
    </form>` : html`<p>${item.situacao === 'SUPERADO' ? 'Substituída após correção' : label[item.decisao]} · ${item.justificativa || ''}</p>`}</article>`
}

function Revisao({registro:r, executar, busy}) {
  const pendente = r.status === 'PENDENTE'
  const perguntas = (r.perguntas_respostas || []).filter(q => q.valor != null)
  const pDecisao = r.autorizado_uso && !r.conflitos.some(x => x.situacao === 'PENDENTE')
  return html`<section class="panel mod-details"><header class="panel-header"><div><h2 id="community-details-title" tabindex="-1">${r.pesquisa_titulo}</h2>
    <p>${r.territorio_id}</p></div><div class="mod-row-actions">
      <span class="pill">${niveis[r.sensibilidade]}</span><span class="pill pill-wrap">${situacoes[r.status]}</span>
    </div></header>
    ${view(CatalogBack)}
    <dl class="mod-meta"><div><dt>Equipe</dt><dd>${r.equipe_id}</dd></div><div><dt>Técnico</dt><dd>${r.tecnico_id}</dd></div>
      <div><dt>Coleta em campo</dt><dd>${br(r.coletada_em)}</dd></div><div><dt>Sincronização</dt><dd>${br(r.criada_em)}</dd></div>
      <div><dt>Consentimento</dt><dd>${r.consentimento_referencia || 'Sem autorização registrada'}</dd></div>
      <div><dt>Finalidade autorizada</dt><dd>${r.finalidade || 'Sem registro'}</dd></div></dl>
    <h3>Respostas</h3>
    ${!r.autorizado_uso && html`<p class="mod-message">Respostas protegidas. O protocolo de uso precisa ser documentado.</p>`}
    <dl class="mod-answer-list">${perguntas.map(q => html`<div><dt>${q.pergunta}</dt>
      <dd>${q.valor?.anexo_id ? view(Midia,{key:q.valor.anexo_id,valor:q.valor}) : formatar(q.valor)}</dd></div>`)}</dl>
    ${r.conflitos.length > 0 && html`<h3>Divergências</h3>`}
    ${r.conflitos.map(item => view(Divergencia,{key:item.id,item,busy,pendente,salvar: d => executar(() => moduloAPI.resolver(r.id,d),'Decisão registrada.')}))}
    ${pendente && r.autorizado_uso && perguntas.length > 0 && html`<details class="mod-decision-box"><summary>Registrar divergência</summary>
      <form class="mod-nested-form" onSubmit="${e => {
        e.preventDefault(); const form = e.currentTarget
        executar(() => moduloAPI.conflito(r.id,Object.fromEntries(new FormData(form))), 'Divergência registrada.').then(ok => { if (ok) form.reset() })
      }}">
      <label class="mod-field">Resposta<select name="pergunta_id" required>${perguntas.map(q=>html`<option value="${q.pergunta_id}">${q.pergunta}</option>`)}</select></label>
      <label class="mod-field">Descrição<input required name="descricao" minlength="8" maxlength="2000"></label>
      <label class="mod-field">Fonte da referência<input required name="referencia_externa" minlength="3" maxlength="200"></label>
      <label class="mod-field">Valor da referência<input required name="valor_referencia"></label>
      <button class="btn secondary" disabled="${busy}">Salvar divergência</button></form></details>`}
    ${pendente && html`<form class="mod-nested-form" onSubmit="${e => {
      e.preventDefault(); const dados = Object.fromEntries(new FormData(e.currentTarget))
      executar(() => moduloAPI.validar(r.id,dados),'Validação registrada.')
    }}"><h3>Decisão sobre a coleta</h3>
      <label class="mod-field">Decisão<select name="decisao"><option value="APROVADO" disabled="${!pDecisao}">Aprovar e consolidar</option>
        <option value="CORRECAO">Solicitar correção</option><option value="REJEITADO">Rejeitar</option></select></label>
      <label class="mod-field">Comentário para o técnico<textarea required name="observacao" minlength="3" maxlength="2000"></textarea></label>
      <button class="btn primary" disabled="${busy}">Registrar validação</button></form>`}
    ${r.versao_consolidada && html`<p class="mod-message">Registro consolidado na versão ${r.versao_consolidada} da base comunitária.</p>`}
    ${r.historico.length ? html`<h3>Histórico da revisão</h3><ol>${r.historico.map(item=>html`<li>${br(item.data)} · ${item.autor} · ${situacoes[item.decisao] || item.decisao}
      <p>${item.comentario}</p></li>`)}</ol>` : r.observacao_validacao && html`<p>${r.observacao_validacao}</p>`}
  </section>`
}

function ComunitariosView({notify, version}) {
  const [lista,setLista] = this.state('lista',[])
  const [selecionado,selecionar] = this.state('selecionado',null)
  this.effect('selectedDetails', () => { if (selecionado) focusCatalogDetail('community-details-title') }, [selecionado?.id])
  const [status,setStatus] = this.state('status','PENDENTE')
  const [pagina,setPagina] = this.state('pagina',0)
  const [erro,setErro] = this.state('erro','')
  const [busy,setBusy] = this.state('busy',false)
  const [carregando,setCarregando] = this.state('carregando',true)
  const carregar = async () => {
    const versao = this.versao = (this.versao || 0)+1
    setCarregando(true)
    try {
      const dados = await request('/api/v1/comunitarios?' + new URLSearchParams({status,skip:pagina*50,limit:50}))
      if (versao !== this.versao) return
      setLista(dados); setErro('')
    } catch(e) { if (versao === this.versao) { setErro(e.message); setLista([]); selecionar(null) } }
    finally { if (versao === this.versao) setCarregando(false) }
  }
  this.effect('fila', () => { selecionar(null); carregar() }, [status,pagina,version])
  const executar = async (acao,msg) => {
    setBusy(true)
    try { const registro = await acao(); await carregar(); selecionar(registro); notify(msg); return true }
    catch(e) { setErro(e.message); return false }
    finally { setBusy(false) }
  }
  const exportar = async () => {
    try {
      const arquivo = await request('/api/v1/comunitarios/exportacao?' + new URLSearchParams({status,skip:pagina*50,limit:50}), {responseType:'blob'})
      const url = URL.createObjectURL(arquivo), link = document.createElement('a')
      link.href=url; link.download='fila-comunitaria.csv'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
    } catch(e) { setErro(e.message) }
  }
  return html`${view(PageHeading, {
    title: 'Dados comunitários',
    description: 'Consulte as coletas e acompanhe a validação dos registros.',
    action: view(Button, {
      secondary: true, icon: DownloadIcon, disabled: !lista.length || carregando,
      onClick: exportar, children: 'Exportar página em CSV',
    }),
  })}
    ${erro && html`<p role="alert" class="mod-message error">${erro}</p>`}
    <div class="mod-grid two"><section class="panel mod-list" tabindex="-1"><div class="panel-header"><h2>Fila de validação</h2><button class="btn secondary" disabled="${carregando || busy}" onClick="${carregar}">Atualizar</button></div>
    <label class="mod-field">Situação<select value="${status}" onChange="${e => { setPagina(0); setStatus(e.target.value) }}"><option value="TODOS">Todas</option>
      ${Object.entries(situacoes).map(([id,l]) => html`<option value="${id}">${l}</option>`)}</select></label>
    ${carregando ? html`<p role="status">Carregando registros…</p>` : lista.length ? lista.map(c => html`<button type="button" class="${'mod-list-item ' + (c.id===selecionado?.id?'chosen':'')}" disabled="${busy}"
      aria-pressed="${c.id === selecionado?.id}"
      onClick="${()=>selecionar(c)}"><div><strong>${c.pesquisa_titulo}</strong><span>${c.territorio_id} · ${br(c.coletada_em || c.criada_em)}</span></div><span class="pill pill-wrap">${situacoes[c.status]}</span></button>`) :
      html`<p>Nenhum registro disponível para esta situação.</p>`}
    <div class="mod-actions"><button class="btn secondary" disabled="${!pagina || busy || carregando}" onClick="${()=>setPagina(pagina-1)}">Anterior</button>
      <button class="btn secondary" disabled="${lista.length < 50 || busy || carregando}" onClick="${()=>setPagina(pagina+1)}">Próxima</button></div></section>
    ${selecionado ? view(Revisao,{key:selecionado.id,registro:selecionado,executar,busy}) : html`<section class="panel mod-details"><h2>Revisão da coleta</h2><p>Selecione um registro na fila para ver a origem, o consentimento e as respostas.</p></section>`}</div>`
}

exports["ComunitariosView"]=ComunitariosView;

},
"components/Bases/BasesView.js":function(require,exports){
const { Button, CatalogBack, PageHeading, RecordActions, confirmarAcao, focusCatalogDetail }=require("components/common/Common.js");
const { html, view }=require("view.js");
const { moduloAPI, request }=require("api.js");
const { ImportacaoForm }=require("components/Bases/ImportacaoForm.js");
const { listarCatalogo }=require("utils/catalogo.js");
const { DownloadIcon, PlusIcon, RefreshIcon, SymbolIcon, TrashIcon }=require("components/common/Icons.js");
const niveisAcesso = { PUBLICO: 'Público', RESTRITO: 'Restrito', SIGILOSO: 'Sigiloso' }

const Field = ({ title, children, help }) =>
  html`<label class="mod-field">
    <span>${title}</span>
    ${children}
    ${help && html`<small>${help}</small>`}
  </label>`

const Message = ({ children, type = 'info' }) =>
  html`<div role="status" class="${'mod-message ' + type}">
    ${children}
  </div>`

const Empty = ({ title, details, icon }) =>
  html`<div class="mod-empty">
    ${view(SymbolIcon, { name: icon })}
    <h3>${title}</h3>
    <p>${details}</p>
  </div>`

function PreviewRows({ rows, quantidade = rows.length, title = 'Prévia do arquivo' }) {
  const keys = Object.keys(rows[0] || {}).slice(0, 7)
  return html`<div class="mod-preview">
      <div class="mod-preview-head">
        <strong>${title}</strong>
        <span>
          ${quantidade} registros · mostrando até 5
        </span>
      </div>
      <div class="mod-scroll" tabindex="0" aria-label="${title}">
        <table>
          <thead>
            <tr>
              ${keys.map((k) => html`<th key="${k}">${k}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${rows.slice(0, 5).map(
              (r, i) =>
                html`<tr key="${i}">
                ${keys.map(
                  (k) =>
                    html`<td key="${k}">
                    ${typeof r[k] === 'object' ? JSON.stringify(r[k]) : String(r[k] ?? '')}
                  </td>`,
                )}
              </tr>`,
            )}
          </tbody>
        </table>
      </div>
    </div>`
}

function BasesView({ notify, version }) {
  const [data, setData] = this.state('data', [])
  const [loading, setLoading] = this.state('loading', true)
  const [error, setError] = this.state('error', '')
  const [saving, setSaving] = this.state('saving', false)
  const [newOpen, setNewOpen] = this.state('newOpen', false)
  const [selected, setSelected] = this.state('selected', null)
  this.effect('selectedDetails', () => { if (selected) focusCatalogDetail('base-details-title') }, [selected?.id])
  const [versao, setVersao] = this.state('versao', null)
  const [detail, setDetail] = this.state('detail', null)
  const [formato, setFormato] = this.state('formato', 'csv')
  const [baixando, setBaixando] = this.state('baixando', false)
  const [search, setSearch] = this.state('search', '')

  const reload = async () => {
    setLoading(true)
    setError('')
    try {
      setData(await listarCatalogo('/api/v1/bases'))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  this.effect(
    'loadBases',
    () => {
      reload()
    },
    [version],
  )

  const run = async (cb, msg) => {
    setSaving(true)
    try {
      const result = await cb()
      await reload()
      notify(msg)
      return result ?? true
    } catch (e) {
      notify(e.message, true)
      return null
    } finally {
      setSaving(false)
    }
  }

  const chooseVersion = async (b, n) => {
    const pedido = this.pedidoVersao = (this.pedidoVersao || 0) + 1
    setDetail(null)
    try {
      setVersao(n)
      const resultado = await request('/api/v1/bases/' + b.id + '/versoes/' + n + '?limit=5')
      if (pedido === this.pedidoVersao) setDetail(resultado)
    } catch (e) {
      notify(e.message, true)
    }
  }

  const select = async (b) => {
    const pedido = this.pedidoBase = (this.pedidoBase || 0) + 1
    this.pedidoVersao = (this.pedidoVersao || 0) + 1
    setSelected(null)
    setDetail(null)
    try {
      const v = await moduloAPI.obterBase(b.id)
      if (pedido !== this.pedidoBase) return
      setSelected(v)
      if (v.versoes.length) await chooseVersion(v, v.versao_atual)
    } catch (e) {
      notify(e.message, true)
    }
  }

  const refreshSelected = async () => {
    if (!selected) return
    const b = await moduloAPI.obterBase(selected.id)
    setSelected(b)
    await chooseVersion(b, b.versao_atual)
  }

  const removeBase = async () => {
    if (
      !(await confirmarAcao(
        `Tem certeza que deseja excluir permanentemente a base "${selected.nome}" e todas as suas versões?`,
      ))
    )
      return
    const ok = await run(
      () => moduloAPI.removerBase(selected.id),
      'Base de dados excluída com sucesso.',
    )
    if (ok !== null) {
      setSelected(null)
      setDetail(null)
    }
  }

  const restore = async (n) => {
    if (
      !(await confirmarAcao(
        `Restaurar a versão ${n}? Uma nova versão será criada, sem apagar o histórico.`,
      ))
    )
      return
    const r = await run(() => moduloAPI.restaurar(selected.id, n), `Versão ${n} restaurada.`)
    if (r) await refreshSelected()
  }

  const concluida = async (id) => {
    setNewOpen(false)
    await reload()
    await select({ id })
  }

  const baixar = async (evento) => {
    evento.preventDefault()
    if (baixando || !selected || !detail) return
    setBaixando(true)
    try {
      const versaoUrl = '/api/v1/bases/' + selected.id + '/versoes/' + detail.numero
      const arquivo = await request(versaoUrl + '/exportar.' + formato, { responseType: 'blob' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(arquivo)
      link.download = selected.nome + '-v' + detail.numero + '.' + formato
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBaixando(false)
    }
  }

  const buscas = search.trim().toLowerCase()
  const filtradas = data.filter((base) =>
    [base.nome, base.origem].join(' ').toLowerCase().includes(buscas),
  )

  return html`
      ${view(PageHeading, {
        title: 'Bases de dados',
        description:
          'Consulte a origem e as versões dos dados usados nas pesquisas.',
        action: !newOpen && view(Button, {
          id: 'new-base',
          icon: PlusIcon,
          onClick: () => {
            this.importOpened = true
            setNewOpen(true)
            queueMicrotask(() => document.getElementById('base-import-title')?.focus())
          },
          children: 'Importar base',
        }),
      })}
      <section class="panel mod-toolbar catalog-toolbar" aria-label="Busca e filtros">
        <label class="mod-field filter-search">Buscar bases<input
          placeholder="Buscar base por nome ou origem..."
          value="${search}"
          onChange="${(e) => setSearch(e.target.value)}"
        ></label>
        ${view(Button, {
          secondary: true,
          onClick: reload,
          children: html`
          ${view(RefreshIcon, { size: 14 })} Atualizar
        `,
        })}
      </section>

      ${this.importOpened && html`<section class="panel mod-editor" id="base-import" hidden="${!newOpen}" aria-labelledby="base-import-title">
        ${view(ImportacaoForm, { key: 'nova', notify, concluida, onClose: () => {
          setNewOpen(false)
          queueMicrotask(() => document.getElementById('new-base')?.focus())
        } })}
      </section>`}

      ${error && view(Message, { type: 'error', children: html`${error}` })}

      <div class="mod-grid two">
        <section class="panel mod-list" tabindex="-1">
          <div class="panel-header">
            <div>
              <h2>Catálogo de bases</h2>
              <p>${filtradas.length} de ${data.length} bases exibidas</p>
            </div>
          </div>
          ${
            loading
              ? html`<p>Carregando...</p>`
              : filtradas.map(
                    (b) =>
                      html`<button
                  key="${b.id}"
                  class="${'mod-list-item ' + (selected?.id === b.id ? 'chosen' : '')}"
                  aria-pressed="${selected?.id === b.id}"
                  onClick="${() => select(b)}"
                >
                  <div>
                    <strong>${b.nome}</strong>
                    <span>
                      ${b.origem} · ${b.quantidade} linha(s)
                    </span>
                  </div>
                  <span class="pill">${niveisAcesso[b.sensibilidade] ?? b.sensibilidade}</span>
                </button>`,
                  )
          }
          ${
            !loading &&
            !filtradas.length &&
            view(Empty, {
              title: buscas ? 'Nenhuma base encontrada' : 'Nenhuma base importada',
              icon: 'database',
              details: buscas ? 'Tente outro nome ou origem.' : 'Importe um arquivo para iniciar o catálogo.',
            })
          }
        </section>

        <section class="panel mod-details">
          ${
            !selected
              ? view(Empty, {
                  title: 'Selecione uma base',
                  icon: 'search',
                  details: 'Abra uma base cadastrada para consultar o histórico de versões.',
                })
              : html`
              <div class="panel-header">
                <div>
                  <h2 id="base-details-title" tabindex="-1">${selected.nome}</h2>
                  <p>${selected.descricao}</p>
                </div>
                <div style="${{ display: 'flex', gap: '8px', alignItems: 'center' }}">
                  <span class="pill">${niveisAcesso[selected.sensibilidade] ?? selected.sensibilidade}</span>
                  ${view(RecordActions, { label: "Mais ações para " + selected.nome, children: html`
                  <button
                    type="button"
                    class="record-danger"
                    onClick="${removeBase}"
                    disabled="${saving}"
                    title="Excluir base de dados"
                  >
                    ${view(TrashIcon, { size: 14 })} Excluir base
                  </button>` })}
                </div>
              </div>
              ${view(CatalogBack)}
              <div class="mod-meta">
                <div>
                  <small>Origem</small>
                  <b>${selected.origem}</b>
                </div>
                <div>
                  <small>Versão atual</small>
                  <b>v${selected.versao_atual}</b>
                </div>
                <div>
                  <small>Registros</small>
                  <b>${selected.quantidade}</b>
                </div>
              </div>
              <p class="mod-note">${selected.territorio_id || 'Abrangência geral'} · ${selected.precisao || 'Precisão não informada'} · ${selected.licencia || 'Licença não informada'}</p>
              <h3>Histórico de versões</h3>
              <div class="mod-version-list">
                ${selected.versoes.map(
                  (v) =>
                    html`<div key="${v.id}" class="mod-version">
                    <button
                      type="button"
                      class="${versao === v.numero ? 'mod-version-selected' : ''}"
                      onClick="${() => chooseVersion(selected, v.numero)}"
                    >
                      <strong>Versão ${v.numero}</strong>
                      <span>
                        ${v.quantidade} linhas · ${v.comentario} · ${v.criado_por} · ${new Date(v.criado_em).toLocaleDateString("pt-BR")}
                      </span>
                    </button>
                    ${
                      v.numero !== selected.versao_atual &&
                      html`<button
                        type="button"
                        class="mod-text-button"
                        disabled="${saving}"
                        onClick="${() => restore(v.numero)}"
                      >
                        Restaurar
                      </button>`
                    }
                  </div>`,
                )}
              </div>
              ${
                detail &&
                html`
                  <form class="base-download" onSubmit="${baixar}" aria-label="${'Exportação da versão ' + detail.numero}">
                    <label class="mod-field">Formato
                      <select value="${formato}" onChange="${evento => setFormato(evento.target.value)}" disabled="${baixando}">
                        <option value="csv">CSV — registros</option>
                        <option value="json">JSON — registros e metadados</option>
                      </select>
                    </label>
                    ${view(Button, {
                      type: 'submit',
                      secondary: true,
                      icon: DownloadIcon,
                      disabled: baixando,
                      children: baixando ? 'Preparando…' : 'Baixar dados',
                    })}
                  </form>
                  ${view(PreviewRows, { rows: detail.registros, quantidade: detail.quantidade, title: 'Prévia — versão ' + detail.numero })}
                `
              }
              ${view(ImportacaoForm, { key: selected.id, base: selected, notify, concluida })}
            `
          }
        </section>
      </div>
    `
}

exports["BasesView"]=BasesView;

},
"components/Bases/ImportacaoForm.js":function(require,exports){
const { html, view }=require("view.js");
const { getContext, request }=require("api.js");
const { Button, confirmarAcao }=require("components/common/Common.js");
const { CloseIcon }=require("components/common/Icons.js");
const rota = '/api/v1/importacoes'
const formatos = '.csv,.xlsx,.geojson,.json'
const metadadosIniciais = () => ({
  nome: '', descricao: '', origem: '', territorio_id: getContext().territorio || '',
  precisao: '', sensibilidade: 'RESTRITO', licencia: '',
})

function ImportacaoForm({ base, concluida, notify, onClose }) {
  const chave = 'sistid-importacao:' + JSON.stringify([getContext().user, getContext().territorio, base?.id || null])
  const [meta, setMeta] = this.state('meta', metadadosIniciais)
  const [job, setJob] = this.state('job', () => {
    const id = sessionStorage.getItem(chave)
    return id ? { id, status: 'PROCESSANDO' } : null
  })
  const [mapa, setMapa] = this.state('mapa', {})
  const [unidades, setUnidades] = this.state('unidades', {})
  const [erro, setErro] = this.state('erro', '')
  const [operacao, setOperacao] = this.state('operacao', '')
  const [arquivoLocal, setArquivoLocal] = this.state('arquivoLocal', null)
  const ocupado = Boolean(operacao)

  this.effect('acompanharArquivo', () => {
    if (!job || job.status !== 'PROCESSANDO') return
    let ativo = true
    let timer
    const acompanhar = async () => {
      try {
        const proximo = await request(rota + '/' + job.id)
        if (!ativo) return
        setErro('')
        if (proximo.status === 'PUBLICADA') {
          sessionStorage.removeItem(chave)
          setJob(null)
          await concluida(proximo.base_id)
          return
        }
        setJob(proximo)
        if (proximo.status === 'PROCESSANDO') timer = setTimeout(acompanhar, 1000)
      } catch (e) {
        if (ativo) {
          setErro(e.message)
          if ([403, 404].includes(e.status)) {
            sessionStorage.removeItem(chave)
            setJob(null)
          } else timer = setTimeout(acompanhar, 3000)
        }
      }
    }
    acompanhar()
    return () => { ativo = false; clearTimeout(timer) }
  }, [job?.id, job?.status])

  const enviar = async (arquivo) => {
    if (!arquivo) return
    if (arquivo.size > 100 * 1024 * 1024) { setErro('O limite por arquivo é de 100 MB.'); return }
    setArquivoLocal({ nome: arquivo.name, tamanho: arquivo.size })
    setOperacao('Enviando o arquivo…')
    setErro('')
    try {
      const novo = await request(rota + '?nome=' + encodeURIComponent(arquivo.name), { method: 'POST', body: arquivo })
      sessionStorage.setItem(chave, novo.id)
      setMapa({})
      setUnidades({})
      setJob(novo)
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const cancelar = async () => {
    if (!(await confirmarAcao('Descartar este arquivo e a prévia da importação?', { confirmar: 'Descartar arquivo' }))) return
    setOperacao('Descartando o arquivo e a prévia…')
    try {
      await request(rota + '/' + job.id, { method: 'DELETE' })
      sessionStorage.removeItem(chave)
      setJob(null)
      setArquivoLocal(null)
      setErro('')
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const confirmar = async (e) => {
    e.preventDefault()
    if (job?.status !== 'PRONTA') return
    setErro('')
    setOperacao('Publicando nova versão…')
    try {
      const body = base ? { base_id: base.id } : { base: { ...meta, territorio_id: meta.territorio_id.trim() || null } }
      const resultado = await request(rota + '/' + job.id + '/confirmar', { method: 'POST', body: { ...body, mapeamento: mapa, unidades } })
      sessionStorage.removeItem(chave)
      setJob(null)
      setArquivoLocal(null)
      setMapa({})
      setMeta(metadadosIniciais())
      notify('Versão ' + resultado.numero + ' publicada no catálogo.')
      await concluida(resultado.base_id)
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const campo = (chave, titulo, obrigatorio = false) => html`<label class="mod-field">
    <span>${titulo}${obrigatorio ? ' *' : ''}</span>
    <input value="${meta[chave]}" required="${obrigatorio}" onChange="${e => setMeta({ ...meta, [chave]: e.target.value })}">
  </label>`
  const r = job?.relatorio
  const nomeArquivo = job?.nome || arquivoLocal?.nome
  const formato = nomeArquivo?.match(/\.([^.]+)$/)?.[1].toUpperCase()
  const tamanho = arquivoLocal && Math.ceil(arquivoLocal.tamanho / 1024).toLocaleString('pt-BR') + ' KB'
  return html`<form class="${base ? 'mod-nested-form import-form' : 'import-form'}" onSubmit="${confirmar}">
    ${base ? html`<h3>Importar nova versão</h3>` : html`
      <div class="panel-header editor-heading">
        <h2 id="base-import-title" tabindex="-1">Importar uma base</h2>
        ${view(Button, { variant: 'ghost', icon: CloseIcon, disabled: ocupado, onClick: onClose, children: 'Fechar importação' })}
      </div>`}
    ${!base && html`<div class="mod-form-grid">
      ${campo('nome','Nome da base',true)} ${campo('origem','Origem dos dados',true)}
      ${campo('descricao','Descrição',true)} ${campo('territorio_id','Território')}
      ${campo('precisao','Precisão ou escala')} ${campo('licencia','Licença de uso')}
      <label class="mod-field"><span>Classificação</span><select value="${meta.sensibilidade}"
        onChange="${e => setMeta({ ...meta, sensibilidade: e.target.value })}">
        <option value="PUBLICO">Público</option><option value="RESTRITO">Restrito</option><option value="SIGILOSO">Sigiloso</option>
      </select></label>
    </div>`}
    ${!job && html`<label class="mod-field upload-field"><span>Arquivo de dados</span>
      <input type="file" accept="${formatos}" disabled="${ocupado}" onChange="${e => enviar(e.target.files[0])}">
      <small>CSV em UTF-8, planilha Excel (.xlsx), GeoJSON ou JSON. Até 100 MB.</small></label>`}
    ${(operacao || job?.status === 'PROCESSANDO') && html`<p class="mod-message" role="status">
      ${operacao || 'Verificando o arquivo recebido…'} ${[nomeArquivo, formato, tamanho].filter(Boolean).join(' · ')}
    </p>`}
    ${(erro || job?.erro) && html`<p role="alert" class="mod-message error">${erro || job.erro}</p>`}
    ${job?.status === 'PRONTA' && html`<section class="mod-preview">
      <div class="mod-preview-head"><strong>${job.nome}</strong><span>
        ${[formato, tamanho, r.quantidade.toLocaleString('pt-BR') + ' registros', 'Aguardando confirmação'].filter(Boolean).join(' · ')}
      </span></div>
      <div class="mod-scroll"><table><caption>Prévia e nomes das colunas no catálogo</caption>
        <thead><tr>${r.colunas.map(k => html`<th key="${k}"><label class="mod-field"><span>${k}</span>
          <input aria-label="${'Nome de destino de ' + k}" required value="${mapa[k] ?? k}"
            onChange="${e => setMapa({ ...mapa, [k]: e.target.value })}"></label>
          <label class="mod-field">Unidade (opcional)<input maxlength="32" value="${unidades[k] || ''}"
            onChange="${e => setUnidades({ ...unidades, [k]: e.target.value })}"></label></th>`)}</tr></thead>
        <tbody>${r.amostra.slice(0,5).map((item,n) => html`<tr key="${n}">${r.colunas.map(k => html`<td key="${k}">
          ${typeof item[k] === 'object' ? JSON.stringify(item[k]) : String(item[k] ?? '')}</td>`)}</tr>`)}</tbody>
      </table></div>
      <p class="mod-note">${r.totais.duplicadas} linhas duplicadas · ${r.totais.vazias} com campos vazios · ${r.totais.fora_do_padrao} valores fora do padrão</p>
      ${r.avisos.length > 0 && html`<details><summary>Ver ocorrências de qualidade</summary>
        <ul>${r.avisos.map(a => html`<li key="${a.linha}">Registro ${a.linha} · ${a.problemas.join(', ')}</li>`)}</ul></details>`}
    </section>`}
    <div class="mod-actions">
      ${['PRONTA','FALHA'].includes(job?.status) && html`<button class="btn secondary" disabled="${ocupado}" type="button" onClick="${cancelar}">Descartar arquivo</button>`}
      ${job?.status === 'PRONTA' && html`<button class="btn primary" type="submit" disabled="${ocupado}">Confirmar importação</button>`}
    </div>
  </form>`
}

exports["ImportacaoForm"]=ImportacaoForm;

},
"components/Indicadores/IndicadoresView.js":function(require,exports){
const { Button, CatalogBack, PageHeading, RecordActions, confirmarAcao, focusCatalogDetail }=require("components/common/Common.js");
const { html, view }=require("view.js");
const { moduloAPI, getContext, request }=require("api.js");
const { exportarCSV }=require("utils/export.js");
const { listarCatalogo }=require("utils/catalogo.js");
const { CloseIcon, DownloadIcon, EditIcon, PlusIcon, RefreshIcon, SymbolIcon, TrashIcon }=require("components/common/Icons.js");
const unidadePeriodo = {
  MENSAL: 'Mensal',
  TRIMESTRAL: 'Trimestral',
  SEMESTRAL: 'Semestral',
  ANUAL: 'Anual',
  EVENTUAL: 'Eventual',
}

const dimensoes = {
  AMBIENTAL: 'Ecológica e ambiental', ECONOMICA: 'Econômica e formas de produção',
  SOCIOTERRITORIAL: 'Socioterritorial e políticas sociais',
  GESTAO_AMBIENTAL_TERRITORIAL: 'Gestão ambiental e territorial',
  GOVERNANCA_TERRITORIAL: 'Governança territorial', POLITICAS_PUBLICAS: 'Políticas públicas',
  PARTICIPACAO_CONTROLE_SOCIAL: 'Participação e controle social indígena',
}
const dimensaoOpcoes = () => Object.entries(dimensoes).map(([id, nome]) =>
  html`<option value="${id}">${nome}</option>`)

function CompararTerritorios({ valores, unidadeDaMedicao }) {
  const territorios = [...new Set(valores.map(v => v.territorio_id))].sort()
  const [a, escolherA] = this.state('a', '')
  const [b, escolherB] = this.state('b', '')
  if (territorios.length < 2) return null
  const primeiro = territorios.includes(a) ? a : territorios[0]
  const segundo = territorios.includes(b) && b !== primeiro ? b : territorios.find(t => t !== primeiro)
  const periodos = new Map()
  for (const v of valores) {
    if (v.territorio_id !== primeiro && v.territorio_id !== segundo) continue
    if (!periodos.has(v.periodo)) periodos.set(v.periodo, new Map())
    periodos.get(v.periodo).set(v.territorio_id, fmt(v.valor) + ' ' + unidadeDaMedicao(v))
  }
  const seletor = (rotulo, atual, mudar, opcoes) => html`<label class="mod-field">${rotulo}
    <select value="${atual}" onChange="${e => mudar(e.target.value)}">
      ${opcoes.map(t => html`<option value="${t}">${t}</option>`)}
    </select></label>`
  return html`<details><summary>Comparar territórios</summary>
    <div class="mod-form-grid">${seletor('Primeiro território', primeiro, escolherA, territorios)}
      ${seletor('Segundo território', segundo, escolherB, territorios.filter(t => t !== primeiro))}</div>
    <div class="mod-scroll"><table><caption>Última medição de cada período</caption>
      <thead><tr><th>Período</th><th>${primeiro}</th><th>${segundo}</th></tr></thead>
      <tbody>${[...periodos].map(([p, v]) => html`<tr key="${p}"><th>${p}</th>
        <td>${v.get(primeiro) ?? 'Sem medição'}</td>
        <td>${v.get(segundo) ?? 'Sem medição'}</td></tr>`)}</tbody>
    </table></div></details>`
}

const fmt = (val) =>
  typeof val === 'number'
    ? val.toLocaleString('pt-BR', { maximumFractionDigits: 3 })
    : String(val ?? '—')

const Field = ({ title, children, help }) =>
  html`<label class="mod-field">
    <span>${title}</span>
    ${children}
    ${help && html`<small>${help}</small>`}
  </label>`

const Message = ({ children, type = 'info' }) =>
  html`<div role="status" class="${'mod-message ' + type}">
    ${children}
  </div>`

const Empty = ({ title, details, icon }) =>
  html`<div class="mod-empty">
    ${view(SymbolIcon, { name: icon })}
    <h3>${title}</h3>
    <p>${details}</p>
  </div>`

function serverData(getter, deps = []) {
  const [data, setData] = this.state('data', [])
  const [loading, setLoading] = this.state('loading', true)
  const [error, setError] = this.state('error', '')

  const reload = async () => {
    const atual = this.busca = (this.busca || 0) + 1
    setLoading(true)
    setError('')
    try {
      const itens = await getter()
      if (atual === this.busca) setData(itens)
    } catch (e) {
      if (atual === this.busca) { setError(e.message); setData([]) }
    } finally {
      if (atual === this.busca) setLoading(false)
    }
  }

  this.effect(
    'loadIndicators',
    () => {
      reload()
    },
    deps,
  )

  return { data, loading, error, reload }
}

function action(notify, reload) {
  const [saving, setSaving] = this.state('saving', false)
  const run = async (cb, msg) => {
    setSaving(true)
    try {
      const result = await cb()
      if (reload) await reload()
      notify(msg)
      return result ?? true
    } catch (e) {
      notify(e.message, true)
      return null
    } finally {
      setSaving(false)
    }
  }
  return { run, saving }
}

const indicadorInicial = {
  nome: '',
  dimensao: 'AMBIENTAL',
  descricao: '',
  formula: '',
  unidade: '',
  fonte: '',
  periodicidade: 'ANUAL',
  responsavel_id: 'pesquisador-local-01',
}

function IndicadoresView({ notify, version }) {
  const [recorte, setRecorte] = this.state('recorte', '')
  const raiz = '/api/v1/indicadores'
  const { data, loading, error, reload } = serverData.call(this, () => listarCatalogo(raiz, recorte), [version, recorte])
  const { run, saving } = action.call(this, notify, reload)
  const [formOpen, setFormOpen] = this.state('formOpen', false)
  const [editingId, setEditingId] = this.state('editingId', null)
  const [form, setForm] = this.state('form', indicadorInicial)
  const [erroFormulario, setErroFormulario] = this.state('erroFormulario', '')
  const [selected, setSelected] = this.state('selected', null)
  const [valores, setValores] = this.state('valores', [])
  const [seriesError, setSeriesError] = this.state('seriesError', '')
  const [seriesLoading, setSeriesLoading] = this.state('seriesLoading', false)
  const [filtro, setFiltro] = this.state('filtro', 'TODOS')
  const [query, setQuery] = this.state('query', '')
  const [bases, setBases] = this.state('bases', [])
  const [definicoes, setDefinicoes] = this.state('definicoes', [])
  const [teste, setTeste] = this.state('teste', '')
  const [serieVersao, atualizarSerie] = this.state('serieVersao', 0)
  const [valor, setValor] = this.state('valor', {
    territorio_id: getContext().territorio || '',
    periodo: String(new Date().getFullYear()),
    valor: '',
    fonte: '',
    observacao: '',
  })

  const role = getContext().perfil
  const editAllowed = ['pesquisador', 'administrador'].includes(role)
  this.effect('basesFormulario', () => {
    if (formOpen && editAllowed) listarCatalogo('/api/v1/bases').then(setBases).catch(e => notify(e.message, true))
  }, [formOpen, editAllowed])
  this.effect('limparTeste', () => { setTeste('') }, [form.formula, form.base_id])

  const filtered = (() =>
    data.filter(
      (x) =>
        (filtro === 'TODOS' || x.dimensao === filtro) &&
        (!query ||
          [x.nome, x.fonte, x.descricao].join(' ').toLowerCase().includes(query.toLowerCase())),
    ))()

  this.effect(
    'loadSeries',
    () => {
      let ativa = true
      setValores([])
      setDefinicoes([])
      setSeriesError('')
      setSeriesLoading(Boolean(selected))
      if (selected) Promise.all([
        request(raiz + '/' + selected.id + '/valores?' + recorte),
        request(raiz + '/' + selected.id + '/definicoes'),
      ]).then(([serie, defs]) => { if (ativa) { setValores(serie); setDefinicoes(defs) } })
        .catch(e => { if (ativa) setSeriesError(e.message) })
        .finally(() => { if (ativa) setSeriesLoading(false) })
      return () => { ativa = false }
    },
    [selected?.id, selected?.definicao_versao, recorte, serieVersao, version],
  )

  const open = i => setSelected(i)

  const submit = async (e) => {
    e.preventDefault()
    setErroFormulario('')
    const payload = { ...form }
    if (editingId) delete payload.responsavel_id
    const result = await run(
      () =>
        editingId
          ? moduloAPI.editarIndicador(editingId, payload)
          : moduloAPI.criarIndicador(payload),
      editingId ? 'Indicador atualizado.' : 'Indicador cadastrado.',
    )
    if (result) {
      setEditingId(null)
      setForm(indicadorInicial)
      setFormOpen(false)
      open(result)
    } else {
      setErroFormulario('O indicador não foi salvo. Confira a mensagem e tente novamente.')
    }
  }

  const abrirFormulario = (indicador = null) => {
    const inicial = indicador ? { ...indicador, formula: indicador.formula || '' }
      : { ...indicadorInicial, responsavel_id: getContext().user }
    this.formOriginal = inicial
    setEditingId(indicador?.id || null)
    setForm(inicial)
    setErroFormulario('')
    setTeste('')
    setFormOpen(true)
  }

  const fecharFormulario = async () => {
    if (saving) return
    if (form !== this.formOriginal && !(await confirmarAcao(
      'Volte para continuar editando ou descarte as alterações do indicador.',
      { confirmar: 'Descartar alterações' },
    ))) return
    setFormOpen(false)
    queueMicrotask(() => {
      const opener = this.editorOpener
      const target = opener?.isConnected ? opener : document.getElementById('new-indicator')
      target?.focus()
    })
  }
  this.effect('editor', () => {
    if (formOpen) document.getElementById('indicator-editor-title')?.focus()
  }, [formOpen])

  const update = async () => {
    const r = await run(
      () => moduloAPI.editarIndicador(selected.id, { ativo: !selected.ativo }),
      'Situação do indicador atualizada.',
    )
    if (r) setSelected(r)
  }

  const removeIndicador = async () => {
    if (
      !(await confirmarAcao(
        `Tem certeza que deseja excluir permanentemente o indicador "${selected.nome}" e todo o seu histórico de medições?`,
      ))
    )
      return
    const ok = await run(
      () => moduloAPI.removerIndicador(selected.id),
      'Indicador excluído com sucesso.',
    )
    if (ok !== null) {
      setSelected(null)
      setValores([])
    }
  }

  const addValue = async (e) => {
    e.preventDefault()
    const r = await run(
      () => moduloAPI.novoValor(selected.id, { ...valor, valor: Number(valor.valor) }),
      'Valor registrado no histórico.',
    )
    if (r) {
      atualizarSerie(n => n + 1)
      setValor({ ...valor, valor: '' })
    }
  }

  const removeValor = async (valorId) => {
    if (!(await confirmarAcao('Excluir esta medição do histórico?'))) return
    const ok = await run(
      () => moduloAPI.removerValor(selected.id, valorId),
      'Medição excluída do histórico.',
    )
    if (ok !== null) {
      atualizarSerie(n => n + 1)
    }
  }

  const unidadesPorVersao = new Map(definicoes.map(d => [d.numero, d.unidade]))
  const unidadeDaMedicao = v => unidadesPorVersao.get(v.definicao_versao ?? 1) || selected?.unidade || ''
  const handleExportarValores = () => {
    if (!valores.length) return
    const exportData = valores.map((v) => ({
      Indicador: selected?.nome,
      Território: v.territorio_id,
      Período: v.periodo,
      Valor: v.valor,
      Unidade: unidadeDaMedicao(v),
      'Versão da definição': v.definicao_versao || '',
      'Versão da base': v.versao_base_id || 'Sem versão de origem',
      Fonte: v.fonte,
      Observação: v.observacao || '',
    }))
    exportarCSV(exportData, `indicador_${selected?.nome?.replace(/\s+/g, '_')}_valores.csv`)
  }

  const recentes = valores.slice(-12)
  const unidade = recentes[0] && unidadeDaMedicao(recentes[0])
  const mesmaUnidade = recentes.every(v => unidadeDaMedicao(v) === unidade)
  const minimo = Math.min(0, ...recentes.map(v => v.valor))
  const maximo = Math.max(0, ...recentes.map(v => v.valor))
  const amplitude = maximo - minimo || 1
  const eixo = -minimo / amplitude * 100
  this.effect('selectedDetails', () => { if (selected) focusCatalogDetail('indicator-details-title') }, [selected?.id])

  return html`
      ${view(PageHeading, {
        title: 'Indicadores',
        description:
          'Cadastre definições, registre medições por período e compare informações territoriais.',
        action:
          editAllowed && !formOpen &&
          view(Button, {
            id: 'new-indicator',
            icon: PlusIcon,
            onClick: event => {
              this.editorOpener = event.currentTarget
              setSelected(null)
              abrirFormulario()
            },
            children: 'Novo indicador',
          }),
      })}
      ${
        formOpen &&
        editAllowed &&
        html`<section class="panel mod-editor" aria-labelledby="indicator-editor-title">
          <div class="panel-header editor-heading">
            <div>
              <h2 id="indicator-editor-title" tabindex="-1">${editingId ? 'Editar indicador' : 'Cadastrar indicador'}</h2>
              <p>Informe a metodologia e a origem antes de registrar valores.</p>
            </div>
            ${view(Button, { variant: 'ghost', icon: CloseIcon, onClick: fecharFormulario, disabled: saving, children: 'Fechar formulário' })}
          </div>
          <form onSubmit="${submit}">
            <div class="mod-form-grid">
              ${view(Field, {
                title: 'Nome do indicador *',
                children: html`
                <input
                  required
                  minlength="${3}"
                  value="${form.nome}"
                  onChange="${(e) => setForm({ ...form, nome: e.target.value })}"
                  placeholder="Ex.: Percentual de cobertura vegetal"
                >
              `,
              })}
              ${view(Field, {
                title: 'Dimensão',
                children: html`
                <select
                  value="${form.dimensao}"
                  onChange="${(e) => setForm({ ...form, dimensao: e.target.value })}"
                >
                  ${dimensaoOpcoes()}
                  ${form.dimensao === 'PESQUISA' && html`<option value="PESQUISA">Pesquisa (legado)</option>`}
                </select>
              `,
              })}
              ${view(Field, {
                title: 'Unidade *',
                children: html`
                <input
                  required
                  value="${form.unidade}"
                  maxlength="${32}"
                  onChange="${(e) => setForm({ ...form, unidade: e.target.value })}"
                  placeholder="%, km², quantidade"
                >
              `,
              })}
              ${view(Field, {
                title: 'Periodicidade',
                children: html`
                <select
                  value="${form.periodicidade}"
                  onChange="${(e) => setForm({ ...form, periodicidade: e.target.value })}"
                >
                  ${Object.entries(unidadePeriodo).map(
                    ([k, v]) =>
                      html`<option key="${k}" value="${k}">
                      ${v}
                    </option>`,
                  )}
                </select>
              `,
              })}
              ${view(Field, {
                title: 'Fonte *',
                children: html`
                <input
                  required
                  value="${form.fonte}"
                  onChange="${(e) => setForm({ ...form, fonte: e.target.value })}"
                  placeholder="Ex.: pesquisa comunitária"
                >
              `,
              })}
              ${view(Field, {
                title: 'Responsável *',
                children: html`
                <input
                  required
                  value="${form.responsavel_id}"
                  onChange="${(e) => setForm({ ...form, responsavel_id: e.target.value })}"
                >
              `,
              })}
            </div>
            ${view(Field, {
              title: 'Descrição e finalidade *',
              children: html`
              <textarea
                required
                rows="${2}"
                minlength="${8}"
                value="${form.descricao}"
                onChange="${(e) => setForm({ ...form, descricao: e.target.value })}"
              ></textarea>
            `,
            })}
            <label class="mod-field">Base para cálculo
              <select value="${form.base_id || ''}" onChange="${e => setForm({ ...form, base_id: e.target.value || null })}">
                <option value="">Medições manuais</option>
                ${bases.map(b => html`<option value="${b.id}">${b.nome}</option>`)}
              </select>
            </label>
            ${view(Field, {
              title: 'Fórmula (se aplicável)',
              children: html`
              <input
                value="${form.formula}"
                onChange="${(e) => setForm({ ...form, formula: e.target.value })}"
                placeholder="Ex.: SOMA(area)"
              >
            `,
            })}
            ${erroFormulario && html`<p class="mod-message error" role="alert">${erroFormulario}</p>`}
            <div class="mod-actions">
              <button type="button" class="btn ghost" onClick="${fecharFormulario}" disabled="${saving}">Cancelar</button>
              ${form.base_id && html`<button type="button" class="btn secondary" onClick="${async () => {
                try {
                  const r = await request(raiz + '/testar-formula', { method: 'POST', body: { base_id: form.base_id, formula: form.formula, unidade: form.unidade } })
                  setTeste(r.base + ' · versão ' + r.versao + ' · ' + r.amostra.map(v => v.territorio_id + ' / ' + v.periodo + ' = ' + fmt(v.valor)).join(', '))
                } catch (e) { setTeste(e.message) }
              }}">Testar fórmula</button>`}
              ${teste && html`<p role="status">${teste}</p>`}
              ${view(Button, {
                type: 'submit',
                disabled: saving || !form.nome.trim(),
                children: html`
                ${saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Salvar indicador'}
              `,
              })}
            </div>
          </form>
        </section>`
      }

      <section class="panel catalog-toolbar" aria-label="Filtros dos indicadores">
        <div class="mod-toolbar">
        <label class="mod-field filter-search">Buscar indicadores<input
          placeholder="Nome, descrição ou fonte"
          value="${query}"
          onChange="${(e) => setQuery(e.target.value)}"
        ></label>
        <label class="mod-field">Dimensão<select
          value="${filtro}"
          onChange="${(e) => setFiltro(e.target.value)}"
        >
          <option value="TODOS">Todas as dimensões</option>
          ${dimensaoOpcoes()}
          <option value="PESQUISA">Pesquisa (legado)</option>
        </select></label>
        ${view(Button, {
          secondary: true,
          icon: RefreshIcon,
          onClick: reload,
          children: 'Atualizar',
        })}
        </div>
      <form class="mod-toolbar measurement-filters" onSubmit="${e => {
        e.preventDefault()
        const busca = new URLSearchParams()
        for (const [campo, valor] of new FormData(e.currentTarget)) if (valor.trim()) busca.set(campo, valor.trim())
        setRecorte(busca.toString())
      }}">
        <label class="mod-field">Território<input name="territorio_id" placeholder="Todos os autorizados"></label>
        <label class="mod-field">Período inicial<input name="inicio" pattern="[0-9]{4}(-[0-9]{2})?" placeholder="AAAA ou AAAA-MM"></label>
        <label class="mod-field">Período final<input name="fim" pattern="[0-9]{4}(-[0-9]{2})?" placeholder="AAAA ou AAAA-MM"></label>
        <button type="submit" class="btn secondary">Aplicar filtros</button>
      </form>
      </section>

      <section class="panel mod-summary-row" aria-busy="${loading}" aria-label="Resumo do catálogo">
        <div>
          <strong>${loading || error ? '—' : data.length}</strong>
          <span>Indicadores cadastrados</span>
        </div>
        <div>
          <strong>${loading || error ? '—' : data.filter((x) => x.ativo).length}</strong>
          <span>Indicadores ativos</span>
        </div>
        <div>
          <strong>${loading || error ? '—' : data.reduce((n, x) => n + x.total_medicoes, 0)}</strong>
          <span>Medições registradas</span>
        </div>
      </section>

      ${error && view(Message, { type: 'error', children: html`${error}` })}

      <div class="mod-grid two">
        <section class="panel mod-list" tabindex="-1">
          <div class="panel-header">
            <div>
              <h2>Catálogo de indicadores</h2>
              <p>${filtered.length} registro(s) encontrado(s)</p>
            </div>
          </div>
          ${
            loading
              ? html`<p>Carregando...</p>`
              : filtered.length
                ? filtered.map(
                    (i) =>
                      html`<button
                type="button"
                key="${i.id}"
                onClick="${() => open(i)}"
                class="${'mod-list-item ' + (i.id === selected?.id ? 'chosen' : '')}"
                aria-pressed="${i.id === selected?.id}"
              >
                <div>
                  <strong>${i.nome}</strong>
                  <span>
                    ${dimensoes[i.dimensao] || i.dimensao} · ${i.ultimo_valor == null ? 'Sem medição' : fmt(i.ultimo_valor) + ' ' + i.unidade}
                  </span>
                </div>
                <span class="pill">
                  ${i.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </button>`,
                  )
                : view(Empty, {
                    title: 'Nenhum indicador',
                    icon: 'bar_chart',
                    details: 'Cadastre um indicador para começar a organizar as medições.',
                  })
          }
        </section>

        <section class="panel mod-details">
          ${
            !selected
              ? view(Empty, {
                  title: 'Selecione um indicador',
                  icon: 'search',
                  details:
                    'Clique em um item do catálogo para visualizar os detalhes e o histórico.',
                })
              : html`
              <div class="panel-header indicator-heading">
                <div>
                  <div class="mod-row-actions indicator-status">
                    <span class="pill">
                      ${selected.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                    <span class="pill pill-wrap">${dimensoes[selected.dimensao] || selected.dimensao}</span>
                  </div>
                  <h2 id="indicator-details-title" tabindex="-1">${selected.nome}</h2>
                  <p>${selected.descricao}</p>
                </div>

                <div class="mod-row-actions">
                  ${
                    valores.length > 0 &&
                    html`<button
                      type="button"
                      class="btn secondary small"
                      onClick="${handleExportarValores}"
                      title="Exportar medições para CSV"
                      style="${{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}"
                    >
                      ${view(DownloadIcon, { size: 14 })} Exportar CSV
                    </button>`
                  }
                  ${
                    editAllowed &&
                    html`
                      <button
                        type="button"
                        class="btn secondary small"
                        onClick="${event => { this.editorOpener = event.currentTarget; abrirFormulario(selected) }}"
                        title="Editar dados deste indicador"
                        style="${{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}"
                      >
                        ${view(EditIcon, { size: 14 })} Editar
                      </button>
                      ${view(RecordActions, { label: "Mais ações para " + selected.nome, children: html`
                      <button
                        type="button"

                        onClick="${update}"
                        disabled="${saving}"
                        title="${selected.ativo ? 'Inativar este indicador' : 'Reativar este indicador'}"
                      >
                        ${selected.ativo ? 'Inativar' : 'Reativar'}
                      </button>
                      <button
                        type="button"
                        class="record-danger"
                        onClick="${removeIndicador}"
                        disabled="${saving}"
                        title="Excluir indicador permanentemente"
                      >
                        ${view(TrashIcon, { size: 14 })} Excluir
                      </button>
                      ` })}
                    `
                  }
                </div>
              </div>
              ${view(CatalogBack)}
              <div class="mod-meta">
                <div>
                  <small>Unidade</small>
                  <b>${selected.unidade}</b>
                </div>
                <div>
                  <small>Fonte</small>
                  <b>${selected.fonte}</b>
                </div>
                <div>
                  <small>Frequência</small>
                  <b>${unidadePeriodo[selected.periodicidade]}</b>
                </div>
              </div>
              ${
                selected.formula &&
                html`<p class="mod-note">
                  <strong>Fórmula:</strong> ${selected.formula}
                </p>`
              }
              <details><summary>Histórico da definição</summary>
                ${definicoes.map(d => html`<p>Versão ${d.numero} · ${d.nome} · ${d.formula || 'Medição manual'} · ${d.unidade} · ${d.fonte}</p>`)}
              </details>
              <div class="mod-subheading">
                <h3>Medições registradas</h3>
              </div>
              ${view(CompararTerritorios, { key: selected.id, valores, unidadeDaMedicao })}
              ${seriesError && view(Message, { type: 'error', children: html`${seriesError}` })}
              ${
                valores.length
                  ? html`
                  ${mesmaUnidade ? html`<figure class="measurement-chart">
                    <figcaption>Últimas ${recentes.length} medições${unidade ? ' · ' + unidade : ''}</figcaption>
                    <ul>${recentes.map(v => html`<li key="${v.id}">
                      <span>${v.territorio_id} · ${v.periodo}</span>
                      <strong>${fmt(v.valor)}</strong>
                      <div class="measurement-track" aria-hidden="true" style="${{ '--axis': eixo + '%' }}">
                        <span style="${{ insetInlineStart: (eixo + Math.min(0, v.valor) / amplitude * 100) + '%',
                          width: (Math.abs(v.valor) / amplitude * 100) + '%' }}"></span>
                      </div>
                    </li>`)}</ul>
                  </figure>` : html`<p class="mod-note">As medições usam unidades diferentes. Consulte os valores e as unidades na lista.</p>`}
                  <div class="mod-mini-table">
                    ${valores.map(
                      (v) =>
                        html`<div key="${v.id}" style="${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}">
                        <span>
                          ${v.territorio_id} · ${v.periodo}
                          <small>${v.versao_base_id ? v.observacao : 'Sem versão de origem'}
                            ${v.definicao_versao && html` · definição ${v.definicao_versao}`}</small>
                        </span>
                        <div style="${{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}">
                          <strong>
                            ${fmt(v.valor)} ${unidadeDaMedicao(v)}
                          </strong>
                          ${
                            editAllowed && !v.versao_base_id &&
                            html`<button
                              type="button"
                              class="icon-button"
                              title="Excluir esta medição"
                              onClick="${() => removeValor(v.id)}"
                              style="${{ color: 'var(--primary)', padding: '2px 4px' }}"
                            >
                              ${view(TrashIcon, { size: 13 })}
                            </button>`
                          }
                        </div>
                      </div>`,
                    )}
                  </div>
                `
                  : seriesLoading ? html`<p class="mod-note" role="status">Carregando medições…</p>`
                    : !seriesError && html`<p class="mod-note">Nenhuma medição encontrada para este filtro.</p>`
              }
              ${
                editAllowed &&
                selected.ativo && !selected.base_id &&
                html`<form class="mod-nested-form" onSubmit="${addValue}">
                  <h3>Registrar medição</h3>
                  <div class="mod-form-grid">
                    ${view(Field, {
                      title: 'Território',
                      children: html`
                      <input
                        required
                        value="${valor.territorio_id}"
                        onChange="${(e) => setValor({ ...valor, territorio_id: e.target.value })}"
                      >
                    `,
                    })}
                    ${view(Field, {
                      title: 'Período (AAAA ou AAAA-MM)',
                      children: html`
                      <input
                        required
                        pattern="[0-9]{4}(-[0-9]{2})?"
                        value="${valor.periodo}"
                        onChange="${(e) => setValor({ ...valor, periodo: e.target.value })}"
                      >
                    `,
                    })}
                    ${view(Field, {
                      title: `Valor (${selected.unidade})`,
                      children: html`
                      <input
                        required
                        type="number"
                        step="any"
                        value="${valor.valor}"
                        onChange="${(e) => setValor({ ...valor, valor: e.target.value })}"
                      >
                    `,
                    })}
                    ${view(Field, {
                      title: 'Fonte da medição',
                      children: html`
                      <input
                        required
                        value="${valor.fonte}"
                        onChange="${(e) => setValor({ ...valor, fonte: e.target.value })}"
                      >
                    `,
                    })}
                  </div>
                  ${view(Button, {
                    type: 'submit',
                    disabled: saving,
                    children: html`
                    Adicionar ao histórico
                  `,
                  })}
                </form>`
              }
            `
          }
        </section>
      </div>
    `
}

exports["IndicadoresView"]=IndicadoresView;

},
"components/Pesquisas/PerguntaEditor.js":function(require,exports){
const { html, view }=require("view.js");
const { Field }=require("components/common/Common.js");
const { moduloAPI }=require("api.js");
const tipos = [
  ['TEXTO', 'Texto'],
  ['NUMERO', 'Número'],
  ['ESCOLHA', 'Escolha'],
  ['DATA', 'Data'],
  ['LOCALIZACAO', 'Localização'],
  ['FOTO', 'Foto'],
  ['AUDIO', 'Áudio'],
]

const nomeTipo = (tipo) => tipos.find((t) => t[0] === tipo)?.[1] || tipo

function PerguntaEditor({ pergunta, busy, onSave, onCancel }) {
  const [tipo, setTipo] = this.state('tipo', pergunta?.tipo || 'TEXTO')
  const [regras, setRegras] = this.state('regras', pergunta?.regras || {})
  const [bases, setBases] = this.state('bases', [])
  const [aviso, setAviso] = this.state('aviso', '')
  const [lendoAudio, setLendoAudio] = this.state('lendoAudio', false)
  this.effect('bases', () => {
    moduloAPI.bases().then(lista => setBases(lista.filter(b => b.origem.toLowerCase().startsWith('oficial')))).catch(e => setAviso(e.message))
  }, [])
  const regra = (campo, valor) => setRegras(old => ({ ...old, [campo]: valor }))
  const limite = (campo, titulo, min, passo = 'any') => html`<label class="mod-field">${titulo}
    <input type="number" min="${min}" step="${passo}" value="${regras[campo] ?? ''}" onChange="${e => regra(campo, e.target.value === '' ? null : Number(e.target.value))}"></label>`
  const audioIdioma = (idioma) => html`<label class="mod-field">Áudio da pergunta em ${idioma} (até 1 MB)
    <input type="file" accept="audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/webm" onChange="${e => {
      const f = e.target.files[0]
      if (!f) return
      if (f.size > 1024 * 1024) return setAviso('Selecione uma gravação de até 1 MB.')
      const leitor = new FileReader()
      setLendoAudio(true)
      leitor.onload = () => {
        setRegras(old => ({...old, audios:{...old.audios, [idioma]:leitor.result}}))
        setLendoAudio(false); setAviso('')
      }
      leitor.onerror = () => { setLendoAudio(false); setAviso('Não foi possível ler a gravação.') }
      leitor.readAsDataURL(f)
    }}"></label>
    ${regras.audios?.[idioma] && html`<audio controls src="${regras.audios[idioma]}"></audio><button type="button" class="btn secondary small" onClick="${() => {
      const audios = {...regras.audios}; delete audios[idioma]; regra('audios', audios)
    }}">Remover gravação</button>`}`
  const [enunciado, setEnunciado] = this.state('enunciado', pergunta?.enunciados?.['pt-BR'] || '')
  const [obrigatoria, setObrigatoria] = this.state('obrigatoria', pergunta?.obrigatoria ?? true)
  const [opcoes, setOpcoes] = this.state('opcoes', (pergunta?.opcoes || []).join('\n'))
  const [traducoes, setTraducoes] = this.state(
    'traducoes',
    Object.entries(pergunta?.enunciados || {})
      .filter(([idioma]) => idioma !== 'pt-BR')
      .map(([idioma, texto]) => ({ idioma, texto })),
  )

  const traducoesInvalidas =
    traducoes.some((t) => !t.idioma.trim() || !t.texto.trim() || t.idioma.trim() === 'pt-BR') ||
    new Set(traducoes.map((t) => t.idioma.trim())).size !== traducoes.length

  const editarTraducao = (idx, key, value) =>
    setTraducoes((prev) => prev.map((t, i) => (i === idx ? { ...t, [key]: value } : t)))

  const salvar = (e) => {
    e.preventDefault()
    const alternativas =
      tipo === 'ESCOLHA'
        ? opcoes
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean)
        : []
    if ((tipo === 'ESCOLHA' && alternativas.length < 2) || traducoesInvalidas) return
    const enunciados = { 'pt-BR': enunciado.trim() }
    traducoes.forEach(({ idioma, texto }) => {
      enunciados[idioma.trim()] = texto.trim()
    })
    const audios = Object.fromEntries(Object.entries(regras.audios || {}).filter(([id]) => Object.hasOwn(enunciados, id)))
    const comuns = {audios, base_oficial_id:regras.base_oficial_id || null, coluna_oficial:regras.base_oficial_id ? regras.coluna_oficial : null}
    const campos = {NUMERO:['minimo','maximo','unidade'], TEXTO:['tamanho_maximo'], ESCOLHA:['multipla'], LOCALIZACAO:['precisao_metros']}
    for (const campo of campos[tipo] || []) if (regras[campo] != null) comuns[campo] = regras[campo]
    onSave({ tipo, enunciados, obrigatoria, opcoes: alternativas, regras:comuns })
  }

  const alternativesInvalid =
    tipo === 'ESCOLHA' && opcoes.split('\n').filter((x) => x.trim()).length < 2

  return html`<form onSubmit="${salvar}" class="question-editor">
      <h3>${pergunta ? 'Editar pergunta' : 'Nova pergunta'}</h3>
      <div class="form-grid">
        ${view(Field, {
          label: 'Tipo de resposta',
          required: true,
          children: html`
          <select value="${tipo}" onChange="${(e) => setTipo(e.target.value)}">
            ${tipos.map(
              ([value, label]) =>
                html`<option key="${value}" value="${value}">
                ${label}
              </option>`,
            )}
          </select>
        `,
        })}
        ${view(Field, {
          label: 'Obrigatória',
          children: html`
          <span class="checkbox-line">
            <input
              type="checkbox"
              checked="${obrigatoria}"
              onChange="${(e) => setObrigatoria(e.target.checked)}"
            >${' '}
            Exigir resposta
          </span>
        `,
        })}
      </div>
      ${view(Field, {
        label: 'Enunciado (português)',
        required: true,
        children: html`
        <textarea
          rows="${2}"
          required
          value="${enunciado}"
          onChange="${(e) => setEnunciado(e.target.value)}"
          placeholder="Digite a pergunta"
        ></textarea>
      `,
      })}
      <div class="translations-box">
        ${audioIdioma('pt-BR')}
        <div class="translations-heading">
          <div>
            <h4>Enunciados em outros idiomas (opcional)</h4>
            <p>
              Informe somente traduções revisadas. O código do idioma deve ser informado por quem
              conhece a língua da comunidade.
            </p>
          </div>
          <button
            type="button"
            class="btn secondary small"
            disabled="${busy || traducoes.length >= 5}"
            onClick="${() => setTraducoes((old) => [...old, { idioma: '', texto: '' }])}"
          >
            + Adicionar idioma
          </button>
        </div>
        ${traducoes.map(
          (t, idx) =>
            html`<div class="translation-row" key="${idx}">
            ${view(Field, {
              label: 'Código do idioma',
              children: html`
              <input
                value="${t.idioma}"
                maxlength="${20}"
                placeholder="Ex.: en"
                onChange="${(e) => editarTraducao(idx, 'idioma', e.target.value)}"
              >
            `,
            })}
            ${view(Field, {
              label: 'Tradução da pergunta',
              children: html`
              <textarea
                rows="${2}"
                value="${t.texto}"
                placeholder="Digite o enunciado traduzido"
                onChange="${(e) => editarTraducao(idx, 'texto', e.target.value)}"
              ></textarea>
            `,
            })}
            ${t.idioma.trim() && audioIdioma(t.idioma.trim())}
            <button
              type="button"
              aria-label="${`Remover idioma ${idx + 1}`}"
              title="Remover tradução"
              class="btn ghost small translation-remove"
              onClick="${() => setTraducoes((old) => old.filter((_, i) => i !== idx))}"
            >
              Remover
            </button>
          </div>`,
        )}
        ${
          traducoesInvalidas &&
          html`<p class="input-error">
            Preencha código e tradução, sem repetir idiomas ou utilizar pt-BR novamente.
          </p>`
        }
      </div>
      ${
        tipo === 'ESCOLHA' &&
        view(Field, {
          label: 'Alternativas',
          required: true,
          hint: 'Uma alternativa por linha; informe no mínimo duas.',
          children: html`
          <textarea
            rows="${4}"
            required
            value="${opcoes}"
            onChange="${(e) => setOpcoes(e.target.value)}"
            placeholder="${'Sim\nNão\nNão informado'}"
          ></textarea>
        `,
        })
      }
      ${
        alternativesInvalid &&
        html`<p class="input-error">Informe ao menos duas alternativas para este tipo.</p>`
      }
      <div class="form-actions">
        ${aviso && html`<p role="alert">${aviso}</p>`}
      </div>
      <div class="form-grid">
        ${tipo === 'NUMERO' && html`${limite('minimo','Valor mínimo')}${limite('maximo','Valor máximo')}
          <label class="mod-field">Unidade de medida<input maxlength="32" value="${regras.unidade || ''}" onChange="${e => regra('unidade', e.target.value.trim() || null)}"></label>`}
        ${tipo === 'TEXTO' && limite('tamanho_maximo', 'Limite de caracteres', 1, 1)}
        ${tipo === 'LOCALIZACAO' && limite('precisao_metros', 'Margem de erro máxima do GPS (metros)', 0.01)}
        ${tipo === 'ESCOLHA' && html`<label><input type="checkbox" checked="${regras.multipla}" onChange="${e => regra('multipla',e.target.checked)}"> Permitir várias alternativas</label>`}
        ${(bases.length > 0 || regras.base_oficial_id) && html`<label class="mod-field">Base oficial para comparação
          <select value="${regras.base_oficial_id || ''}" onChange="${e => regra('base_oficial_id',e.target.value || null)}">
            <option value="">Sem comparação</option>${bases.map(b => html`<option value="${b.id}">${b.nome}</option>`)}</select></label>`}
        ${regras.base_oficial_id && html`<label class="mod-field">Coluna do valor oficial<input required maxlength="120" value="${regras.coluna_oficial || ''}" onChange="${e => regra('coluna_oficial', e.target.value)}"></label>`}
      </div>
      <div class="form-actions">
        <button type="button" class="btn ghost" onClick="${onCancel}">
          Cancelar
        </button>
        <button
          disabled="${busy || lendoAudio || alternativesInvalid || traducoesInvalidas || !enunciado.trim()}"
          class="btn primary"
        >
          ${busy ? 'Salvando...' : 'Salvar pergunta'}
        </button>
      </div>
    </form>`
}

exports["tipos"]=tipos;
exports["nomeTipo"]=nomeTipo;
exports["PerguntaEditor"]=PerguntaEditor;

},
"components/Pesquisas/PesquisaDetail.js":function(require,exports){
const { PesquisaActions }=require("components/Pesquisas/PesquisaActions.js");
const { html, view }=require("view.js");
const { Status }=require("components/common/Status.js");
const { Empty }=require("components/common/Empty.js");
const { IconButton, confirmarAcao }=require("components/common/Common.js");
const { PerguntaEditor, nomeTipo }=require("components/Pesquisas/PerguntaEditor.js");
const { PesquisaResultados }=require("components/Pesquisas/PesquisaResultados.js");
const { PesquisaVariaveis }=require("components/Pesquisas/PesquisaVariaveis.js");
const { pesquisasAPI : api, request }=require("api.js");
const { exportarCSV }=require("utils/export.js");
const {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  CloseIcon,
  DownloadIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
}=require("components/common/Icons.js");
const statusNome = { RASCUNHO: 'Rascunho', EM_CAMPO: 'Em campo', EM_VALIDACAO: 'Em validação', CONCLUIDA: 'Concluída', ARQUIVADA: 'Arquivada' }
const dataBR = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—')

function VisaoGeral({ pesquisa, onEdit, busy, abrirAba }) {
  return html`<section class="panel detail-section" aria-labelledby="research-overview-title">
    <header class="panel-header research-section-heading">
      <h2 id="research-overview-title">Informações da pesquisa</h2>
      ${pesquisa.status === 'RASCUNHO' && html`<button type="button" onClick="${onEdit}" disabled="${busy}" class="btn secondary">
        ${view(EditIcon, { size: 16 })} Editar dados
      </button>`}
    </header>
    <div class="research-overview-grid">
      <section class="research-purpose" aria-label="Objetivo e observações">
        <h3>Objetivo</h3>
        <p>${pesquisa.objetivo}</p>
        ${pesquisa.descricao && html`<h3>Observações</h3><p>${pesquisa.descricao}</p>`}
      </section>
      <section class="research-metadata" aria-label="Abrangência e período">
        <h3>Abrangência e período</h3>
        <dl>
          <div><dt>Responsável</dt><dd>${pesquisa.responsavel_id}</dd></div>
          <div><dt>Território principal</dt><dd>${pesquisa.territorio_id}</dd></div>
          ${Boolean(pesquisa.territorios?.length) && html`<div><dt>Outros territórios</dt><dd>${pesquisa.territorios.join(', ')}</dd></div>`}
          <div><dt>Período</dt><dd>${dataBR(pesquisa.data_inicio)} a ${dataBR(pesquisa.data_fim)}</dd></div>
        </dl>
      </section>
    </div>
    <nav class="research-overview-links" aria-label="Formulário e equipes">
      <button type="button" class="text-action" onClick="${() => abrirAba('perguntas')}">
        ${pesquisa.perguntas.length} ${pesquisa.perguntas.length === 1 ? 'pergunta' : 'perguntas'} no formulário
      </button>
      <button type="button" class="text-action" onClick="${() => abrirAba('equipes')}">
        ${pesquisa.equipes.length} ${pesquisa.equipes.length === 1 ? 'equipe atribuída' : 'equipes atribuídas'}
      </button>
    </nav>
  </section>`
}

function Perguntas({ pesquisa, origens, carregandoOrigens, erroOrigens, atualizarOrigens, busy, acao }) {
  const [editing, setEditing] = this.state('editing', null)
  const [showEditor, setShowEditor] = this.state('showEditor', false)
  const [modo, setModo] = this.state('modo', 'nova')
  const [idioma, setIdioma] = this.state('idioma', 'pt-BR')
  const readonly = pesquisa.status !== 'RASCUNHO'
  const questions = [...pesquisa.perguntas].sort((a, b) => a.ordem - b.ordem)

  const abrirEditor = (pergunta = null) => {
    setEditing(pergunta)
    setModo('nova')
    setShowEditor(true)
    queueMicrotask(() => document.getElementById('pesquisa-editor-perguntas')?.focus())
  }

  const fecharEditor = () => {
    setEditing(null)
    setShowEditor(false)
    queueMicrotask(() => document.getElementById('pesquisa-adicionar-pergunta')?.focus())
  }

  const exportarPerguntas = () => {
    const dados = questions.map((q, idx) => ({
      Ordem: idx + 1,
      Tipo: q.tipo,
      Enunciado_PT: q.enunciados?.['pt-BR'] || '',
      Obrigatória: q.obrigatoria ? 'Sim' : 'Não',
      Opções: (q.opcoes || []).join(' | '),
    }))
    exportarCSV(dados, `perguntas_${pesquisa.titulo.replace(/\s+/g, '_')}.csv`)
  }

  const execute = async (fun) => {
    if (await fun()) fecharEditor()
  }

  const move = (index, delta) => {
    const ids = questions.map((q) => q.id)
    ;[ids[index], ids[index + delta]] = [ids[index + delta], ids[index]]
    acao(() => api.ordenarPerguntas(pesquisa.id, ids), 'Ordem das perguntas atualizada.')
  }

  return html`<div class="panel detail-section">
      <div class="panel-header research-section-heading">
        <h2>Formulário de pesquisa</h2>
        <div class="heading-actions">
          ${questions.length > 0 && html`<button type="button" class="btn secondary" onClick="${exportarPerguntas}">
            ${view(DownloadIcon, { size: 16 })} Exportar perguntas
          </button>`}
          ${!readonly && !showEditor && html`<button id="pesquisa-adicionar-pergunta" type="button" class="btn primary" disabled="${busy}"
            onClick="${() => abrirEditor()}">
            ${view(PlusIcon, { size: 14 })} Adicionar pergunta
          </button>`}
        </div>
      </div>
      ${
        readonly &&
        html`<p class="research-readonly">Formulário disponível para consulta. Use <strong>Duplicar pesquisa</strong>
          no menu de três pontos para criar um rascunho editável.</p>`
      }
      ${showEditor && !readonly && html`<section id="pesquisa-editor-perguntas" class="question-add-panel" aria-label="Editor do formulário" tabindex="-1">
        ${!editing && html`<div class="result-nav question-add-modes" role="group" aria-label="Modo de adicionar pergunta">
          <button type="button" aria-pressed="${modo === 'nova'}" disabled="${busy}" onClick="${() => setModo('nova')}">Criar do zero</button>
          <button type="button" aria-pressed="${modo === 'reutilizar'}" disabled="${busy}" onClick="${() => setModo('reutilizar')}">Reutilizar variáveis</button>
        </div>`}
        <div hidden="${modo === 'reutilizar'}">
          ${view(PerguntaEditor, {
            key: editing?.id || 'nova', pergunta: editing, busy, onCancel: fecharEditor,
            onSave: dados => execute(() => acao(
              () => editing ? api.editarPergunta(pesquisa.id, editing.id, dados) : api.adicionarPergunta(pesquisa.id, dados),
              editing ? 'Pergunta atualizada.' : 'Pergunta adicionada.',
            )),
          })}
        </div>
        ${!editing && html`<div hidden="${modo !== 'reutilizar'}">
          ${view(PesquisaVariaveis, {
            origens, pesquisaId: pesquisa.id, carregando: carregandoOrigens, erro: erroOrigens,
            atualizar: atualizarOrigens, busy, onCancel: fecharEditor,
            onSave: ids => execute(() => acao(
              () => api.reutilizarPerguntas(pesquisa.id, ids),
              ids.length === 1 ? 'Variável adicionada ao formulário.' : `${ids.length} variáveis adicionadas ao formulário.`,
              { usarPesquisaRetornada: true },
            )),
          })}
        </div>`}
      </section>`}
      ${
        !questions.length &&
        !showEditor &&
        view(Empty, {
          title: 'Nenhuma pergunta cadastrada',
          icon: 'assignment',
          description: 'Adicione ao menos uma pergunta para publicar esta pesquisa.',
        })
      }
      ${questions.length > 0 && html`<label class="mod-field research-form-language">Idioma da prévia
        <select value="${idioma}" onChange="${e => setIdioma(e.target.value)}">
        ${[...new Set(questions.flatMap(q => Object.keys(q.enunciados)))].map(id => html`<option value="${id}">${id === 'pt-BR' ? 'Português' : id}</option>`)}
        </select></label>`}
      ${questions.map(
        (q, idx) =>
          html`<div key="${q.id}" class="question-row">
          <span class="pill question-number">${idx + 1}</span>
          <div class="question-content">
            <strong lang="${q.enunciados[idioma] ? idioma : 'pt-BR'}">${q.enunciados[idioma] || q.enunciados['pt-BR']}</strong>
            ${!q.enunciados[idioma] && html`<small>Enunciado disponível em português.</small>`}
            <div class="question-meta">
              ${nomeTipo(q.tipo)} · ${q.obrigatoria ? 'Obrigatória' : 'Opcional'}${' '}
              ${q.opcoes?.length ? `· ${q.opcoes.length} alternativas` : ''}
            </div>
            ${q.opcoes?.length > 0 && html`<p class="options-preview">${q.opcoes.join(' / ')}</p>`}
          </div>
          ${
            !readonly &&
            html`<div class="question-actions">
              ${view(IconButton, {
                title: 'Subir pergunta',
                disabled: busy || idx === 0,
                onClick: () => move(idx, -1),
                children: html`
                ${view(ArrowUpIcon, { size: 14 })}
              `,
              })}
              ${view(IconButton, {
                title: 'Descer pergunta',
                disabled: busy || idx === questions.length - 1,
                onClick: () => move(idx, 1),
                children: html`
                ${view(ArrowDownIcon, { size: 14 })}
              `,
              })}
              ${view(IconButton, {
                title: 'Editar pergunta',
                disabled: busy,
                onClick: () => abrirEditor(q),
                children: html`
                ${view(EditIcon, { size: 14 })}
              `,
              })}
              ${view(IconButton, {
                title: 'Remover pergunta',
                disabled: busy,
                onClick: async () => {
                  if (await confirmarAcao('Remover esta pergunta?'))
                    acao(() => api.removerPergunta(pesquisa.id, q.id), 'Pergunta removida.')
                },
                children: html`
                ${view(CloseIcon, { size: 14 })}
              `,
              })}
            </div>`
          }
        </div>`,
      )}
    </div>`
}

function Equipes({ pesquisa, acao, busy }) {
  const [equipeId, setEquipeId] = this.state('equipeId', '')
  const readonly = pesquisa.status !== 'RASCUNHO'
  const ready = pesquisa.perguntas.length > 0 && pesquisa.equipes.length > 0

  return html`<div class="panel detail-section">
      <header class="panel-header research-section-heading"><h2>Equipes e publicação</h2></header>
      <h3 class="subheading">Equipes atribuídas</h3>
      ${
        pesquisa.equipes.length
          ? html`<div class="team-list">
          ${pesquisa.equipes.map(
            (eq) =>
              html`<div class="team-row" key="${eq.id}">
              ${view(UsersIcon)}
              <span>${eq.equipe_id}</span>
              ${
                !readonly &&
                html`<button
                  class="text-btn danger"
                  disabled="${busy}"
                  onClick="${async () => {
                    if (await confirmarAcao(`Remover equipe ${eq.equipe_id}?`))
                      acao(() => api.retirarEquipe(pesquisa.id, eq.equipe_id), 'Equipe removida.')
                  }}"
                >
                  ${view(TrashIcon, { size: 13 })} Remover
                </button>`
              }
            </div>`,
          )}
        </div>`
          : html`<p class="muted">Nenhuma equipe atribuída.</p>`
      }
      ${
        !readonly &&
        html`<form
          class="inline-form"
          onSubmit="${async (e) => {
            e.preventDefault()
            if (
              await acao(
                () => api.atribuirEquipe(pesquisa.id, equipeId.trim()),
                'Equipe atribuída.',
              )
            )
              setEquipeId('')
          }}"
        >
          <input
            required
            aria-label="Identificador da equipe"
            value="${equipeId}"
            maxlength="${100}"
            onChange="${(e) => setEquipeId(e.target.value)}"
            placeholder="Identificador da equipe (ex.: equipe-teste-01)"
          >
          <button disabled="${busy || !equipeId.trim()}" class="btn secondary">
            Atribuir equipe
          </button>
        </form>`
      }
      <section class="publish-box" aria-label="Publicação">
        <h3>Publicação</h3>
        ${!readonly && html`
          <div class="check-line">
            ${pesquisa.perguntas.length ? view(CheckIcon) : null}
            ${pesquisa.perguntas.length ? 'Cumprido' : 'Pendente'} · Pelo menos uma pergunta cadastrada
          </div>
          <div class="check-line">
            ${pesquisa.equipes.length ? view(CheckIcon) : null}
            ${pesquisa.equipes.length ? 'Cumprido' : 'Pendente'} · Pelo menos uma equipe atribuída
          </div>
        `}
        ${
          readonly
            ? html`<div class="publish-actions">
            <strong>${statusNome[pesquisa.status]}</strong>
            ${['EM_CAMPO', 'EM_VALIDACAO'].includes(pesquisa.status) && html`<button type="button" class="btn secondary" disabled="${busy}"
              onClick="${async () => {
                const encerrar = pesquisa.status === 'EM_CAMPO'
                if (await confirmarAcao(encerrar ? 'Encerrar a coleta e iniciar a validação?' : 'Reabrir a coleta desta pesquisa?')) {
                  acao(() => request('/api/v1/pesquisas/' + pesquisa.id + (encerrar ? '/encerrar' : '/reabrir'), {method:'POST'}),
                    encerrar ? 'Coleta encerrada.' : 'Coleta reaberta.')
                }
              }}">${pesquisa.status === 'EM_CAMPO' ? 'Encerrar coleta' : 'Reabrir coleta'}</button>`}
          </div>`
            : html`<div class="publish-actions">
            <p class="muted">
              ${
                ready
                  ? 'A pesquisa está pronta para publicação.'
                  : 'Complete os dois requisitos para publicar.'
              }
            </p>
            <button
              disabled="${busy || !ready}"
              onClick="${async () => {
                if (
                  await confirmarAcao(
                    'Publicar esta pesquisa para coleta em campo? Depois, o formulário não poderá ser editado nesta versão.',
                  )
                )
                  acao(() => api.publicar(pesquisa.id), 'Pesquisa publicada!')
              }}"
              class="btn primary"
            >
              Publicar pesquisa
            </button>
          </div>`
        }
      </section>
    </div>`
}

function PesquisaDetail({ pesquisa, origens, carregandoOrigens, erroOrigens, atualizarOrigens, onBack, onEdit, onDelete, acao, busy, version }) {
  const [tab, setTab] = this.state('tab', 'visao')
  this.effect('resetTab', () => setTab('visao'), [pesquisa.id])

  const abrirAba = (id) => {
    setTab(id)
    queueMicrotask(() => document.getElementById('pesquisa-aba-' + id)?.focus())
  }

  return html`
      <header class="detail-title">
        <button type="button" class="back-link" onClick="${onBack}">
          ${view(ArrowLeftIcon, { size: 14 })} Voltar às pesquisas
        </button>
        <div class="title-line">
          <p class="research-reference">Pesquisa ${pesquisa.id.slice(0, 8).toUpperCase()}</p>
          <h1>${pesquisa.titulo}</h1>
          <div class="research-detail-actions">
            ${view(Status, { status: pesquisa.status })}
            ${view(PesquisaActions, { pesquisa, acao, onDelete, busy })}
          </div>
        </div>
      </header>
      <div class="tabs research-detail-tabs" role="tablist" aria-label="Detalhes da pesquisa" onKeydown="${event => {
        const tabs = [...event.currentTarget.querySelectorAll('[role=tab]')]
        const current = tabs.indexOf(event.target)
        if (current < 0) return
        const positions = { ArrowRight: (current + 1) % tabs.length, ArrowLeft: (current - 1 + tabs.length) % tabs.length,
          Home: 0, End: tabs.length - 1 }
        if (!Object.hasOwn(positions, event.key)) return
        event.preventDefault()
        tabs[positions[event.key]].click()
        tabs[positions[event.key]].focus()
      }}">
        ${[
          ['visao', 'Visão geral'],
          ['perguntas', 'Formulário'],
          ['equipes', 'Equipes e publicação'],
          ['resultados', 'Resultados'],
        ].map(
          ([id, label]) =>
            html`<button
            role="tab"
            id="${'pesquisa-aba-' + id}"
            aria-controls="pesquisa-aba-conteudo"
            tabindex="${tab === id ? 0 : -1}"
            aria-selected="${tab === id}"
            class="${tab === id ? 'active' : ''}"
            key="${id}"
            onClick="${() => setTab(id)}"
          >
            ${label}
          </button>`,
        )}
      </div>
      <div role="tabpanel" id="pesquisa-aba-conteudo" aria-labelledby="${'pesquisa-aba-' + tab}">
      ${tab === 'visao' && view(VisaoGeral, { pesquisa, onEdit, busy, abrirAba })}
      ${tab === 'perguntas' && view(Perguntas, { pesquisa, origens, carregandoOrigens, erroOrigens, atualizarOrigens, acao, busy })}
      ${tab === 'equipes' && view(Equipes, { pesquisa, acao, busy })}
      ${tab === 'resultados' && view(PesquisaResultados, { key: pesquisa.id, pesquisa, version })}
      </div>
    `
}

exports["PesquisaDetail"]=PesquisaDetail;

},
"components/Pesquisas/PesquisaForm.js":function(require,exports){
const { html, view }=require("view.js");
const { Status }=require("components/common/Status.js");
const { Field }=require("components/common/Common.js");
const { getContext }=require("api.js");
const pesquisaVazia = () => ({
  titulo: '',
  objetivo: '',
  descricao: '',
  territorio_id: getContext().territorio || '',
  responsavel_id: getContext().user || '',
  data_inicio: '',
  data_fim: '',
})

function PesquisaForm({ pesquisa, onSave, onCancel, onDirty, busy, saveError }) {
  const [form, setForm] = this.state('form', pesquisa || pesquisaVazia())
  const [adicionais, setAdicionais] = this.state('adicionais', (pesquisa?.territorios || []).join('\n'))
  const [erros, setErros] = this.state('erros', {})
  const initial = pesquisa || pesquisaVazia()
  const dirty = Object.keys(pesquisaVazia()).some(key => form[key] !== initial[key]) ||
    adicionais !== (pesquisa?.territorios || []).join('\n')
  this.effect('formDirty', () => { onDirty(dirty); return () => onDirty(false) }, [dirty])
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }))
  const dateError = form.data_inicio && form.data_fim && form.data_fim < form.data_inicio
  const mensagem = (key) => key === 'data_fim' && dateError
    ? 'A data de término deve ser igual ou posterior à data de início.'
    : erros[key]
  const campo = (key) => ({ error: mensagem(key), errorId: 'pesquisa-erro-' + key })
  const controle = (key) => ({
    'aria-invalid': mensagem(key) ? 'true' : null,
    'aria-describedby': mensagem(key) ? campo(key).errorId : null,
    onInvalid: (event) => setErros(old => ({ ...old, [key]: event.currentTarget.validationMessage })),
    onChange: (event) => {
      set(key, event.target.value)
      if (erros[key]) setErros(old => ({ ...old, [key]: event.target.validationMessage }))
    },
  })

  const submit = (e) => {
    e.preventDefault()
    if (form.data_fim < form.data_inicio) return
    onSave({
      titulo: form.titulo.trim(),
      objetivo: form.objetivo.trim(),
      descricao: form.descricao?.trim() || null,
      territorio_id: form.territorio_id.trim(),
      territorios: [...new Set(adicionais.split(/[,\n]/).map(t => t.trim()).filter(t => t && t !== form.territorio_id.trim()))],
      responsavel_id: form.responsavel_id.trim(),
      data_inicio: form.data_inicio,
      data_fim: form.data_fim,
    })
  }

  return html`<section class="panel form-panel">
      <div class="panel-header">
        <div>
          <h2>Dados da pesquisa</h2>
          <p>
            ${
              pesquisa
                ? 'Atualize os dados desta pesquisa em rascunho.'
                : 'Preencha os dados gerais. A pesquisa será salva como rascunho.'
            }
          </p>
        </div>
        ${view(Status, { status: pesquisa?.status || 'RASCUNHO' })}
      </div>
      <form onSubmit="${submit}" class="form-fields">
        <fieldset class="form-grid sistid-fieldset">
          <legend>Identificação e abrangência</legend>
          ${view(Field, {
            label: 'Título da pesquisa',
            ...campo('titulo'),
            required: true,
            children: html`
            <input
              required
              maxlength="${180}"
              minlength="${3}"
              value="${form.titulo}"
              data-bind-validacao="${controle('titulo')}"
              placeholder="Ex.: Diagnóstico socioambiental"
            >
          `,
          })}
          ${view(Field, {
            label: 'Pesquisador responsável',
            ...campo('responsavel_id'),
            required: true,
            hint: 'Identificador do responsável no SISTID.',
            children: html`
            <input
              required
              value="${form.responsavel_id}"
              data-bind-validacao="${controle('responsavel_id')}"
              maxlength="${100}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Território relacionado',
            ...campo('territorio_id'),
            required: true,
            hint: 'Informe o identificador do território principal.',
            children: html`
            <input
              required
              value="${form.territorio_id}"
              data-bind-validacao="${controle('territorio_id')}"
              placeholder="Ex.: territorio-001"
              maxlength="${100}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Outros territórios',
            hint: 'Um identificador por linha, se a pesquisa abranger outros territórios.',
            children: html`<textarea rows="2" value="${adicionais}" onChange="${e => setAdicionais(e.target.value)}"></textarea>`,
          })}
        </fieldset>
        <fieldset class="form-grid sistid-fieldset">
          <legend>Período e situação</legend>
          ${view(Field, {
            label: 'Data de início',
            ...campo('data_inicio'),
            required: true,
            children: html`
            <input
              required
              type="date"
              value="${form.data_inicio}"
              data-bind-validacao="${controle('data_inicio')}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Data de término',
            ...campo('data_fim'),
            required: true,
            children: html`
            <input
              required
              type="date"
              min="${form.data_inicio || undefined}"
              value="${form.data_fim}"
              data-bind-validacao="${controle('data_fim')}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Situação',
            children: html`<input value="Rascunho" readonly aria-label="Situação inicial da pesquisa" class="readonly-input">`,
          })}
        </fieldset>
        <fieldset class="sistid-fieldset form-fields">
          <legend>Objetivo e observações</legend>
        ${view(Field, {
          label: 'Descrição / objetivo',
          ...campo('objetivo'),
          required: true,
          children: html`
          <textarea
            required
            rows="${3}"
            minlength="${5}"
            maxlength="${5000}"
            value="${form.objetivo}"
            data-bind-validacao="${controle('objetivo')}"
            placeholder="Descreva a finalidade da pesquisa"
          ></textarea>
        `,
        })}
        ${view(Field, {
          label: 'Observações complementares',
          hint: 'Opcional',
          children: html`
          <textarea
            rows="${3}"
            maxlength="${5000}"
            value="${form.descricao || ''}"
            onChange="${(e) => set('descricao', e.target.value)}"
            placeholder="Informações adicionais sobre a pesquisa"
          ></textarea>
        `,
        })}
        </fieldset>
        ${saveError && html`<p class="input-error" role="alert">${saveError}</p>`}
        <div class="form-actions">
          <button type="button" class="btn secondary" onClick="${onCancel}">
            Cancelar
          </button>
          <button class="btn primary" disabled="${busy || Boolean(dateError)}">
            ${busy ? 'Salvando...' : 'Salvar pesquisa'}
          </button>
        </div>
      </form>
    </section>`
}

exports["PesquisaForm"]=PesquisaForm;

},
"components/Pesquisas/PesquisaActions.js":function(require,exports){
const { html, view }=require("view.js");
const { pesquisasAPI : api }=require("api.js");
const { RecordActions, confirmarAcao }=require("components/common/Common.js");
function PesquisaActions({ pesquisa, onOpen, acao, onDelete, busy }) {
  const confirmAction = async (event, message, action) => {
    const menu = event.currentTarget.closest('.record-actions-items')
    menu.hidePopover()
    menu.previousElementSibling.focus({ preventScroll: true })
    if (await confirmarAcao(message)) action()
  }

  return view(RecordActions, {
    label: `Mais ações para ${pesquisa.titulo}`,
    children: html`
      ${onOpen && html`<button type="button" disabled="${busy}" onClick="${() => onOpen(pesquisa.id)}">Ver detalhes</button>`}
      <button type="button" disabled="${busy}" onClick="${(event) => confirmAction(
        event, 'Criar cópia desta pesquisa? As equipes não serão copiadas.',
        () => acao(() => api.duplicar(pesquisa.id), 'Cópia da pesquisa criada.', { openResult: true }),
      )}">Duplicar pesquisa</button>
      ${pesquisa.status !== 'ARQUIVADA' && html`
        <button type="button" disabled="${busy}" onClick="${(event) => confirmAction(
          event, 'Arquivar esta pesquisa? Esta operação não poderá ser desfeita nesta versão.',
          () => acao(() => api.arquivar(pesquisa.id), 'Pesquisa arquivada.'),
        )}">Arquivar pesquisa</button>`}
      <button type="button" class="record-danger" disabled="${busy}" onClick="${(event) => confirmAction(
        event, `Tem certeza que deseja excluir permanentemente a pesquisa "${pesquisa.titulo}"?`,
        () => onDelete(pesquisa.id),
      )}">Excluir pesquisa</button>
    `,
  })
}

exports["PesquisaActions"]=PesquisaActions;

},
"components/Pesquisas/PesquisaResultados.js":function(require,exports){
const { html, view }=require("view.js");
const { resultadosAPI : api }=require("api.js");
const { RecordActions }=require("components/common/Common.js");
const { Empty }=require("components/common/Empty.js");
const { DownloadIcon, RefreshIcon }=require("components/common/Icons.js");
const { nomeTipo }=require("components/Pesquisas/PerguntaEditor.js");
const PAGINA = 25
const secoes = [['resumo', 'Resumo'], ['respostas', 'Respostas individuais'], ['variaveis', 'Variáveis'], ['historico', 'Histórico']]
const statusNomes = {
  PENDENTE: 'Aguardando validação', APROVADO: 'Aprovado', CORRECAO: 'Correção solicitada', REJEITADO: 'Rejeitado',
}
const numeros = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 8 })
const datas = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Fortaleza',
})
const numero = (valor) => Number.isFinite(valor) ? numeros.format(valor) : '—'
const percentual = (parte, total) => total ? 100 * (parte / total) : null
const porcentagem = (valor) => valor == null ? '—' : `${numero(Math.round(valor * 10) / 10)}%`
const diferenca = (a, b, unidade = '') => {
  if (a == null || b == null) return '—'
  const delta = unidade ? Math.round((b - a) * 10) / 10 : b - a
  return Number.isFinite(delta) ? `${delta > 0 ? '+' : ''}${numero(delta)}${unidade}` : '—'
}
const enunciado = (q) => `${q.ordem}. ${q.enunciados['pt-BR']}`
const dataBR = (iso) => iso.split('-').reverse().join('/')
const mesBR = (mes) => mes.split('-').reverse().join('/')

function periodo({ de, ate }) {
  if (!de && !ate) return 'Todo o período'
  if (!de) return `Até ${dataBR(ate)}`
  if (!ate) return `Desde ${dataBR(de)}`
  return `${dataBR(de)} a ${dataBR(ate)}`
}

function usarDados(estado, nome, chave, ler) {
  const [resultado, setResultado] = estado.state(nome, null)
  estado.effect(nome, () => {
    if (chave == null) return
    const requisicao = new AbortController()
    ler(requisicao.signal).then(
      (dados) => { if (!requisicao.signal.aborted) setResultado({ chave, dados }) },
      (erro) => { if (!requisicao.signal.aborted) setResultado({ chave, erro: erro.message }) },
    )
    return () => requisicao.abort()
  }, [chave])
  return resultado?.chave === chave ? resultado : null
}

function estadoConsulta(consulta) {
  return consulta?.erro
    ? html`<div class="mod-message warning" role="alert">${consulta.erro}</div>`
    : html`<p class="muted" role="status">Carregando resultados…</p>`
}

function campo(rotulo, controle, erro) {
  return html`<label class="result-field"><span>${rotulo}</span>${controle}${erro}</label>`
}

function seletorPerguntas(perguntas, id, mudar, placeholder) {
  return html`<select value="${id}" required onChange="${(e) => mudar(e.target.value)}">
    ${placeholder && html`<option value="">${placeholder}</option>`}
    ${perguntas.map((p) => html`<option key="${p.id}" value="${p.id}">${enunciado(p)}</option>`)}
  </select>`
}

function Filtros({ equipes, aplicar }) {
  const [erroPeriodo, setErroPeriodo] = this.state('erroPeriodo', '')
  const enviar = (e) => {
    e.preventDefault()
    const formulario = e.currentTarget
    const dados = Object.fromEntries(new FormData(formulario))
    const fim = formulario.elements.ate
    if (dados.de && dados.ate && dados.de > dados.ate) {
      setErroPeriodo('Informe uma data final igual ou posterior à inicial.')
      fim.focus()
    } else {
      setErroPeriodo('')
      aplicar(dados)
      const painel = formulario.closest('details')
      painel.open = false
      painel.querySelector('summary').focus()
    }
  }

  return html`<form class="result-filters" onSubmit="${enviar}">
    <div class="result-filter-grid">
      ${campo('Data de referência', html`<select name="data_referencia"><option value="sincronizacao">Sincronização</option><option value="coleta">Coleta em campo</option></select>`)}
      ${campo('De', html`<input type="date" name="de" onInput="${() => setErroPeriodo('')}">`)}
      ${campo('Até', html`<input type="date" name="ate" aria-invalid="${erroPeriodo ? 'true' : null}"
        aria-describedby="${erroPeriodo ? 'resultados-erro-periodo' : null}" onInput="${() => setErroPeriodo('')}">`,
        erroPeriodo && html`<small class="field-error" role="alert" id="resultados-erro-periodo">${erroPeriodo}</small>`)}
      ${campo('Equipe', html`<select name="equipe">
        <option value="">Todas</option>
        ${equipes.map((id) => html`<option key="${id}" value="${id}">${id}</option>`)}
      </select>`)}
      ${campo('Validação', html`<select name="status">
        <option value="">Todas</option>
        ${Object.entries(statusNomes).map(([id, label]) => html`<option value="${id}">${label}</option>`)}
      </select>`)}
      ${campo('Uso das respostas', html`<select name="autorizacao">
        <option value="">Todos os registros</option>
        <option value="autorizadas">Com autorização</option>
        <option value="sem_autorizacao">Sem autorização</option>
      </select>`)}
    </div>
    <div class="result-actions">
      <button type="submit" class="btn primary small">Aplicar filtros</button>
      <button type="reset" class="btn secondary small" onClick="${() => {
        setErroPeriodo('')
        aplicar({})
      }}">Limpar</button>
    </div>
  </form>`
}

function indicadores(itens) {
  return html`<dl class="result-metrics">${itens.map(([rotulo, valor]) => html`
    <div key="${rotulo}"><dt>${rotulo}</dt><dd>${numero(valor)}</dd></div>
  `)}</dl>`
}

function barra(valor, escala, negativa = false) {
  const largura = escala > 0 ? Math.min(100, 100 * (Math.abs(valor) / escala)) : 0
  const estilo = { width: `${largura}%` }
  return html`<div class="result-bar" aria-hidden="true">
    <span class="${negativa ? 'negative' : ''}" style="${estilo}"></span>
  </div>`
}

function tabela(caption, colunas, linhas, { empilharNoCelular = false } = {}) {
  return html`<div class="table-wrap result-table" tabindex="0" role="region" aria-label="${caption}">
    <table class="${empilharNoCelular ? 'result-response-table' : null}" role="table">
      <caption class="result-sr">${caption}</caption>
      <thead role="rowgroup"><tr role="row">${colunas.map((coluna) => html`<th scope="col" role="columnheader">${coluna}</th>`)}</tr></thead>
      <tbody role="rowgroup">${linhas.map(([key, cabecalho, ...celulas]) => html`<tr key="${key}" role="row">
        <th scope="row" role="rowheader">${cabecalho}</th>${celulas.map((celula, i) => html`
          <td role="cell" data-label="${empilharNoCelular ? colunas[i + 1] : null}">${celula}</td>`)}
      </tr>`)}</tbody>
    </table>
  </div>`
}

function historicoMensal(periodos, rotulo, obterValor, formatar, contagens, escalaFixa) {
  if (!periodos.length) return html`<p class="muted">Nenhuma coleta para exibir no histórico mensal.</p>`
  const valores = periodos.map(obterValor)
  const escala = escalaFixa ?? valores.reduce((maximo, valor) => Math.max(maximo, Math.abs(valor ?? 0)), 0)
  return tabela('Histórico mensal', ['Mês', ...contagens.map(([nome]) => nome), rotulo], periodos.map((mes, i) => [
    mes.mes, html`<time datetime="${mes.mes}">${mesBR(mes.mes)}</time>`,
    ...contagens.map(([, chave]) => numero(mes[chave])),
    html`<div class="result-chart-value">
      ${barra(valores[i], escala, valores[i] < 0)}<strong>${formatar(valores[i])}</strong>
    </div>`,
  ]))
}

function Resumo({ pesquisa, consulta, abrirVariavel }) {
  const dados = consulta?.dados
  if (!dados) return estadoConsulta(consulta)
  return html`${indicadores([
    ['Coletas recebidas', dados.total], ['Com autorização', dados.autorizadas],
  ])}
  ${dados.total === 0
    ? view(Empty, {
        title: 'Nenhuma coleta neste recorte',
        icon: 'bar_chart',
        description: 'As respostas aparecem após a sincronização da coleta em campo. Você também pode ajustar os filtros.',
      })
    : html`<div class="result-block">
      <h3>Validação das coletas</h3>
      <ul class="result-status-list">${Object.entries(statusNomes).map(([status, rotulo]) => html`
        <li class="pill">${rotulo} <strong>${numero(dados.situacoes[status] || 0)}</strong></li>
      `)}</ul>
      <h3>Coletas por mês</h3>
      ${historicoMensal(dados.historico, 'Recebidas', (m) => m.total, numero, [['Com autorização', 'autorizadas']])}
    </div>`}
  ${pesquisa.perguntas.length > 0 && html`<div class="result-block">
    <h3>Preenchimento por variável</h3>
    <p class="muted">Contagem dentro das ${numero(dados.autorizadas)} coletas com autorização.</p>
    ${tabela('Preenchimento das variáveis', ['Variável', 'Válidas', 'Ausentes', 'Inválidas', 'Preenchimento válido'], pesquisa.perguntas.map((p) => {
      const q = dados.qualidade[p.id]
      return [p.id, html`<button type="button" class="table-link" onClick="${() => abrirVariavel(p.id)}">${enunciado(p)}</button>`,
        numero(q.validas), numero(q.ausentes), numero(q.invalidas), porcentagem(percentual(q.validas, dados.autorizadas))]
    }))}
  </div>`}`
}

function respostaFormatada(valor, tipo) {
  if (valor == null || valor === '' || (Array.isArray(valor) && !valor.length)) return 'Sem resposta'
  if (tipo === 'DATA' && typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return dataBR(valor)
  return typeof valor === 'object' ? JSON.stringify(valor) : String(valor)
}

function Respostas({ pesquisa, filtros, consulta, pagina, mudarPagina }) {
  const [selecionada, setSelecionada] = this.state('selecionada', null)
  const [exportando, setExportando] = this.state('exportando', false)
  const [erro, setErro] = this.state('erroExportacao', '')
  const dados = consulta?.dados
  const registro = dados?.itens.find((r) => r.id === selecionada)
  if (!dados) return estadoConsulta(consulta)
  if (!dados.total) return view(Empty, {
    title: 'Nenhuma resposta encontrada',
    icon: 'search',
    description: 'Ajuste os filtros ou aguarde a sincronização das coletas em campo.',
  })

  const mostrarResposta = (id) => {
    setSelecionada(id)
    queueMicrotask(() => document.getElementById('resultado-resposta-aberta')?.focus())
  }

  const exportar = async () => {
    setExportando(true)
    setErro('')
    try {
      const arquivo = await api.exportar(pesquisa.id, filtros)
      const url = URL.createObjectURL(arquivo)
      const link = document.createElement('a')
      link.href = url
      link.download = `respostas-${pesquisa.id}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExportando(false)
    }
  }

  return html`<div class="result-block">
    <div class="result-section-header">
      <div><h3>Registros de coleta</h3><p class="muted">${numero(dados.total)} ${dados.total === 1 ? 'registro' : 'registros'} no recorte</p></div>
      <button type="button" class="btn secondary small" disabled="${exportando}" onClick="${exportar}">
        ${view(DownloadIcon, { size: 14 })} ${exportando ? 'Preparando CSV…' : 'Exportar respostas em CSV'}
      </button>
    </div>
    ${erro && html`<div class="mod-message warning" role="alert">${erro}</div>`}
    ${registro && html`<article id="resultado-resposta-aberta" tabindex="-1" class="result-record" aria-label="Resposta selecionada">
      <div class="result-section-header">
        <h3>Resposta ${registro.id.slice(0, 8)}</h3>
        <button type="button" class="btn secondary small" onClick="${() => {
          setSelecionada(null)
          queueMicrotask(() => document.getElementById(`resultado-registro-${registro.id}`)
            ?.querySelector('.record-actions-trigger')?.focus())
        }}">Fechar resposta</button>
      </div>
      <dl class="result-response-meta">
        <div><dt>Coleta em campo</dt><dd>${registro.coletada_em ? datas.format(new Date(registro.coletada_em)) : 'Data indisponível'}</dd></div>
        <div><dt>Sincronização</dt><dd>${datas.format(new Date(registro.sincronizada_em))}</dd></div>
        <div><dt>Equipe</dt><dd>${registro.equipe}</dd></div>
        <div><dt>Validação</dt><dd>${statusNomes[registro.status] || registro.status}</dd></div>
      </dl>
      ${registro.autorizada ? html`<h4>Respostas registradas</h4><dl class="result-record-list">
        ${pesquisa.perguntas.map((p) => html`<div key="${p.id}"><dt>${enunciado(p)}</dt>
          <dd>${respostaFormatada(registro.respostas[p.id], p.tipo)}</dd></div>`)}
      </dl>` : html`<p class="muted">Conteúdo protegido. A coleta está sem autorização de uso documentada.</p>`}
    </article>`}
    ${tabela('Registros de coleta', ['Registro', filtros.data_referencia === 'coleta' ? 'Coleta em campo' : 'Sincronização', 'Equipe', 'Validação', 'Autorização'], dados.itens.map((r) => [
      r.id, html`<div class="result-record-cell" id="${`resultado-registro-${r.id}`}">
        <span>${r.id.slice(0, 8)}</span>
        ${view(RecordActions, {
          key: r.id,
          label: `Mais ações para a resposta ${r.id.slice(0, 8)}`,
          children: html`<button type="button" onClick="${() => mostrarResposta(r.id)}">Ver detalhes</button>`,
        })}
      </div>`,
      filtros.data_referencia === 'coleta' ? (r.coletada_em ? datas.format(new Date(r.coletada_em)) : 'Indisponível') : datas.format(new Date(r.sincronizada_em)),
      r.equipe, statusNomes[r.status] || r.status, r.autorizada ? 'Sim' : 'Não',
    ]), { empilharNoCelular: true })}
    ${dados.total > PAGINA && html`<div class="result-pagination">
      <button type="button" class="btn secondary small" disabled="${pagina === 0}" onClick="${() => mudarPagina(pagina - 1)}">Anterior</button>
      <span>Página ${numero(pagina + 1)} de ${numero(Math.ceil(dados.total / PAGINA))}</span>
      <button type="button" class="btn secondary small" disabled="${(pagina + 1) * PAGINA >= dados.total}" onClick="${() => mudarPagina(pagina + 1)}">Próxima</button>
    </div>`}
  </div>`
}

function distribuicao(dados, tipo) {
  const linhas = dados.distribuicao.map(({ valor, total }) => [valor, respostaFormatada(valor, tipo), total])
  if (dados.outras) linhas.push([null, 'Demais valores', dados.outras])
  if (!linhas.length) return html`<p class="muted">Nenhuma resposta válida para distribuir.</p>`
  return html`<div class="result-frequencies">
    ${tipo !== 'ESCOLHA' && html`<p class="muted">${numero(dados.distintas)} valores diferentes. Até 12 valores mais frequentes.</p>`}
    <ul aria-label="Distribuição das respostas válidas">
      ${linhas.map(([id, nome, total]) => html`<li key="${id}">
        <span>${nome}</span>${barra(total, dados.validas)}
        <strong>${numero(total)} · ${porcentagem(percentual(total, dados.validas))}</strong>
      </li>`)}
    </ul>
  </div>`
}

const estatisticas = [['media', 'Média'], ['mediana', 'Mediana'], ['minimo', 'Mínimo'], ['maximo', 'Máximo']]

function Variavel({ pergunta, consulta }) {
  const dados = consulta?.dados
  if (!dados) return estadoConsulta(consulta)
  return html`${indicadores([['Coletas autorizadas', dados.total], ['Válidas', dados.validas], ['Ausentes', dados.ausentes], ['Inválidas', dados.invalidas]])}
    <div class="result-block">
      <div class="result-section-header">
        <div><h3>${enunciado(pergunta)}</h3><p class="muted">${nomeTipo(pergunta.tipo)} · ${pergunta.obrigatoria ? 'Obrigatória' : 'Opcional'}</p></div>
      </div>
      ${!dados.total && html`<p class="muted">Nenhuma coleta com autorização neste recorte.</p>`}
      ${pergunta.tipo === 'NUMERO' && html`<h4>Estatísticas das respostas válidas</h4>
        ${indicadores(estatisticas.map(([chave, rotulo]) => [rotulo, dados.estatisticas?.[chave]]))}`}
      ${['ESCOLHA', 'DATA', 'TEXTO'].includes(pergunta.tipo) && html`<h4>Distribuição das respostas válidas</h4>${distribuicao(dados, pergunta.tipo)}`}
      ${['LOCALIZACAO', 'FOTO', 'AUDIO'].includes(pergunta.tipo) && html`<p class="muted">Os valores registrados podem ser consultados em Respostas individuais.</p>`}
    </div>`
}

function Comparacao({ pesquisa, pergunta, filtros, dadosA, recorteB, dadosB }) {
  const taxa = (d) => percentual(d.validas, d.total)
  const linhas = [
    ['total', 'Coletas autorizadas', numero(dadosA.total), numero(dadosB.total), diferenca(dadosA.total, dadosB.total)],
    ['validas', 'Respostas válidas', numero(dadosA.validas), numero(dadosB.validas), diferenca(dadosA.validas, dadosB.validas)],
    ['ausentes', 'Ausentes', numero(dadosA.ausentes), numero(dadosB.ausentes), diferenca(dadosA.ausentes, dadosB.ausentes)],
    ['invalidas', 'Inválidas', numero(dadosA.invalidas), numero(dadosB.invalidas), diferenca(dadosA.invalidas, dadosB.invalidas)],
    ['taxa', 'Preenchimento válido', porcentagem(taxa(dadosA)), porcentagem(taxa(dadosB)), diferenca(taxa(dadosA), taxa(dadosB), ' p.p.')],
  ]

  const unidadeA = pergunta.regras?.unidade || ''
  const unidadeB = recorteB.pergunta.regras?.unidade || ''
  const unidadesIguais = unidadeA === unidadeB
  if (pergunta.tipo === 'NUMERO' && unidadesIguais) {
    for (const [id, nome] of estatisticas) {
      const a = dadosA.estatisticas?.[id]
      const b = dadosB.estatisticas?.[id]
      linhas.push([id, nome, numero(a), numero(b), diferenca(a, b)])
    }
  }

  const opcoes = new Map(dadosA.distribuicao.map(({ valor, total }) => [valor, [total, null]]))
  if (pergunta.tipo === 'ESCOLHA') {
    for (const { valor, total } of dadosB.distribuicao) {
      opcoes.set(valor, [opcoes.get(valor)?.[0] ?? null, total])
    }
  }

  return html`<div class="result-block" aria-live="polite">
    <div class="result-comparison-labels">
      <div><strong>Recorte A · ${pesquisa.titulo}</strong><span>${enunciado(pergunta)} · ${periodo(filtros)}</span></div>
      <div><strong>Recorte B · ${recorteB.pesquisa.titulo}</strong><span>${enunciado(recorteB.pergunta)} · ${periodo(recorteB)}</span></div>
    </div>
    ${enunciado(pergunta) !== enunciado(recorteB.pergunta) && html`<p class="mod-message warning">O enunciado mudou entre os recortes. Confira o significado das respostas antes de comparar.</p>`}
    ${pergunta.tipo === 'NUMERO' && !unidadesIguais && html`<p class="mod-message warning">As unidades diferem entre os recortes (${unidadeA || 'não informada'} e ${unidadeB || 'não informada'}). A comparação mostra as contagens de respostas.</p>`}
    ${tabela('Comparação dos recortes', ['Medida', 'Recorte A', 'Recorte B', 'Diferença B − A'], linhas)}
    ${pergunta.tipo === 'ESCOLHA' && opcoes.size > 0 && html`
      <h4>Distribuição das alternativas</h4>
      <p class="muted">As alternativas são comparadas pelo texto idêntico. A participação é calculada sobre as respostas válidas de cada recorte.</p>
      ${tabela('Comparação das alternativas', ['Alternativa', 'Recorte A', 'Recorte B', 'Diferença B − A'], [...opcoes].map(([valor, [a, b]]) => {
        const pA = a == null ? null : percentual(a, dadosA.validas)
        const pB = b == null ? null : percentual(b, dadosB.validas)
        return [valor, valor,
          a == null ? 'Opção ausente' : `${numero(a)} · ${porcentagem(pA)}`,
          b == null ? 'Opção ausente' : `${numero(b)} · ${porcentagem(pB)}`,
          diferenca(pA, pB, ' p.p.')]
      }))}
    `}
    ${['DATA', 'TEXTO'].includes(pergunta.tipo) && html`<div class="result-comparison-labels">
      <div><h4>Valores mais frequentes em A</h4>${distribuicao(dadosA, pergunta.tipo)}</div>
      <div><h4>Valores mais frequentes em B</h4>${distribuicao(dadosB, pergunta.tipo)}</div>
    </div>`}
  </div>`
}

function Historico({ pesquisa, pergunta, filtros, consulta, versao, opcao, escolherOpcao }) {
  const [outraPesquisa, setOutraPesquisa] = this.state('outraPesquisa', pesquisa.id)
  const [outraPergunta, setOutraPergunta] = this.state('outraPergunta', pergunta.id)
  const [recorteB, setRecorteB] = this.state('recorteB', null)
  const catalogo = usarDados(this, 'catalogo', versao, (signal) => api.catalogo(signal))
  const alternativas = catalogo?.dados?.filter((p) => p.perguntas.some((q) => q.tipo === pergunta.tipo)) ?? []
  const fonte = alternativas.find((p) => p.id === outraPesquisa) || pesquisa
  const perguntasB = fonte.perguntas.filter((q) => q.tipo === pergunta.tipo)
  const idB = perguntasB.some((q) => q.id === outraPergunta) ? outraPergunta : ''
  const resultadoB = usarDados(this, 'comparacao', recorteB && JSON.stringify([versao, filtros, recorteB]), (signal) =>
    api.variavel(recorteB.pesquisa.id, recorteB.pergunta.id, { ...filtros, de: recorteB.de, ate: recorteB.ate }, signal),
  )
  const dados = consulta?.dados

  const enviar = (e) => {
    e.preventDefault()
    const formulario = e.currentTarget
    const { de, ate } = Object.fromEntries(new FormData(formulario))
    formulario.elements.ate.setCustomValidity(de && ate && de > ate ? 'Informe uma data final igual ou posterior à inicial.' : '')
    if (formulario.reportValidity() && idB) setRecorteB({ de, ate, pesquisa: fonte, pergunta: perguntasB.find((q) => q.id === idB) })
  }

  const ehNumero = pergunta.tipo === 'NUMERO'
  const ehEscolha = pergunta.tipo === 'ESCOLHA' && Boolean(opcao)
  const nomeMetrica = ehNumero ? 'Média' : ehEscolha ? 'Participação da alternativa' : 'Preenchimento válido'
  const metrica = (m) => ehNumero ? m.media : ehEscolha ? percentual(m.opcao, m.validas) : percentual(m.validas, m.total)

  return html`<div class="result-block">
    <div class="result-section-header">
      <div><h3>Evolução mensal</h3><p class="muted">Por mês de ${filtros.data_referencia === 'coleta' ? 'coleta em campo' : 'sincronização'} dos registros com autorização.</p></div>
      ${ehEscolha && campo('Alternativa no gráfico', html`<select value="${opcao}" onChange="${(e) => escolherOpcao(e.target.value)}">
        ${pergunta.opcoes.map((valor) => html`<option value="${valor}">${valor}</option>`)}
      </select>`)}
    </div>
    ${dados ? historicoMensal(dados.historico, nomeMetrica, metrica, ehNumero ? numero : porcentagem, [
      ['Coletas autorizadas', 'total'], ['Respostas válidas', 'validas'],
    ], ehNumero ? undefined : 100) : estadoConsulta(consulta)}
    <details class="result-compare" key="${'comparacao'}">
      <summary>Comparar períodos ou pesquisas</summary>
      <p class="muted">O recorte A usa a variável e o período acima. Escolha a variável e o período do recorte B. Os filtros de equipe, validação e autorização valem para ambos.</p>
      ${catalogo?.erro && html`<p class="mod-message warning" role="alert">${catalogo.erro}</p>`}
      <form onSubmit="${enviar}">
        <div class="result-compare-grid">
          ${campo('Pesquisa do recorte B', html`<select value="${fonte.id}" onChange="${(e) => {
            const alvo = alternativas.find((p) => p.id === e.target.value) || pesquisa
            const iguais = alvo.perguntas.filter((q) => q.tipo === pergunta.tipo && q.enunciados['pt-BR'] === pergunta.enunciados['pt-BR'])
            setOutraPesquisa(alvo.id)
            setOutraPergunta(alvo.id === pesquisa.id ? pergunta.id : iguais.length === 1 ? iguais[0].id : '')
          }}">
            <option value="${pesquisa.id}">Esta pesquisa</option>
            ${alternativas.filter((p) => p.id !== pesquisa.id).map((p) => html`<option key="${p.id}" value="${p.id}">
              ${p.titulo} · ${p.territorio_id} · ${dataBR(p.data_inicio)}
            </option>`)}
          </select>`)}
          ${campo('Variável do recorte B', seletorPerguntas(perguntasB, idB, setOutraPergunta, 'Selecione a variável'))}
          ${campo('Recorte B de', html`<input type="date" name="de" onInput="${(e) => e.target.form.elements.ate.setCustomValidity('')}">`)}
          ${campo('Recorte B até', html`<input type="date" name="ate" onInput="${(e) => e.target.setCustomValidity('')}">`)}
        </div>
        <button type="submit" class="btn primary small" disabled="${!idB}">Comparar recortes</button>
      </form>
    </details>
    ${recorteB && (dados && resultadoB?.dados
      ? view(Comparacao, { pesquisa, pergunta, filtros, dadosA: dados, recorteB, dadosB: resultadoB.dados })
      : estadoConsulta(resultadoB?.erro ? resultadoB : dados ? null : consulta))}
  </div>`
}

function PesquisaResultados({ pesquisa, version }) {
  const [secao, setSecao] = this.state('secao', 'resumo')
  const [filtros, setFiltros] = this.state('filtros', {})
  const [pagina, setPagina] = this.state('pagina', 0)
  const [variavel, setVariavel] = this.state('variavel', '')
  const [opcao, setOpcao] = this.state('opcao', '')
  const [revisao, setRevisao] = this.state('revisao', 0)
  const pergunta = pesquisa.perguntas.find((q) => q.id === variavel) || pesquisa.perguntas[0]
  const alternativa = pergunta?.opcoes?.includes(opcao) ? opcao : pergunta?.opcoes?.[0]
  const versao = `${version}-${revisao}`
  const chave = JSON.stringify([versao, pesquisa.id, filtros])
  const carregarVariavel = pergunta && (secao === 'variaveis' || secao === 'historico')
  const equipes = usarDados(this, 'equipes', `${versao}/${pesquisa.id}`, (signal) => api.equipes(pesquisa.id, signal))
  const resumo = usarDados(this, 'resumo', secao === 'resumo' ? chave : null, (signal) => api.resumo(pesquisa.id, filtros, signal))
  const respostas = usarDados(this, 'respostas', secao === 'respostas' ? `${chave}/${pagina}` : null, (signal) =>
    api.respostas(pesquisa.id, { ...filtros, skip: pagina * PAGINA, limit: PAGINA }, signal),
  )
  const analise = usarDados(this, 'analise', carregarVariavel ? JSON.stringify([chave, pergunta.id, alternativa]) : null, (signal) =>
    api.variavel(pesquisa.id, pergunta.id, { ...filtros, opcao: alternativa }, signal),
  )

  const aplicar = (novosFiltros) => {
    setPagina(0)
    setFiltros(novosFiltros)
    setRevisao((n) => n + 1)
  }

  const escolherVariavel = (id) => {
    setVariavel(id)
    setOpcao('')
  }

  const filtrosAtivos = [
    filtros.data_referencia === 'coleta' && 'Data de coleta',
    (filtros.de || filtros.ate) && periodo(filtros),
    filtros.equipe && `Equipe ${filtros.equipe}`,
    statusNomes[filtros.status],
    filtros.autorizacao === 'autorizadas' && 'Com autorização',
    filtros.autorizacao === 'sem_autorizacao' && 'Sem autorização',
  ].filter(Boolean)

  return html`<section class="panel detail-section result-panel" aria-label="Resultados da pesquisa">
    <header class="panel-header research-section-heading">
      <h2>Resultados da pesquisa</h2>
      <button type="button" class="btn secondary small result-refresh" aria-label="Atualizar resultados"
        title="Atualizar resultados" onClick="${() => aplicar(filtros)}">
        ${view(RefreshIcon, { size: 14 })}<span class="result-refresh-label">Atualizar</span>
      </button>
    </header>
    <nav class="result-nav" aria-label="Visões dos resultados">
      ${secoes.map(([id, nome]) => html`<button type="button" key="${id}" aria-pressed="${secao === id}" onClick="${() => setSecao(id)}">${nome}</button>`)}
    </nav>
    <details class="result-filter-panel">
      <summary>Filtros dos resultados${filtrosAtivos.length > 0 ? ` (${filtrosAtivos.length})` : ''}</summary>
      ${view(Filtros, { equipes: equipes?.dados ?? pesquisa.equipes.map((e) => e.equipe_id), aplicar })}
    </details>
    ${filtrosAtivos.length ? html`<ul class="result-status-list" aria-label="Filtros aplicados">
      ${filtrosAtivos.map(rotulo => html`<li class="pill pill-wrap">${rotulo}</li>`)}
    </ul>` : html`<p class="result-scope">Todos os registros por data de sincronização</p>`}
    ${secao === 'resumo' && view(Resumo, { pesquisa, consulta: resumo, abrirVariavel: (id) => {
      escolherVariavel(id)
      setSecao('variaveis')
    } })}
    ${secao === 'respostas' && view(Respostas, { pesquisa, filtros, consulta: respostas, pagina, mudarPagina: setPagina })}
    ${(secao === 'variaveis' || secao === 'historico') && (pergunta ? html`
      <div class="result-variable">
        ${campo('Variável da pesquisa', seletorPerguntas(pesquisa.perguntas, pergunta.id, escolherVariavel))}
      </div>
      ${secao === 'variaveis' ? view(Variavel, { pergunta, consulta: analise }) : view(Historico, {
        key: pergunta.id, pesquisa, pergunta, filtros, consulta: analise, versao, opcao: alternativa, escolherOpcao: setOpcao,
      })}
    ` : view(Empty, {
      title: 'Nenhuma variável cadastrada',
      icon: 'bar_chart',
      description: 'Adicione perguntas ao formulário para começar a análise.',
    }))}
  </section>`
}

exports["PesquisaResultados"]=PesquisaResultados;

},
"components/Pesquisas/PesquisaList.js":function(require,exports){
const { html, view }=require("view.js");
const { Status }=require("components/common/Status.js");
const { Empty }=require("components/common/Empty.js");
const { Button, PageHeading }=require("components/common/Common.js");
const { exportarCSV }=require("utils/export.js");
const { CloseIcon, DownloadIcon, PlusIcon, RefreshIcon, SearchIcon }=require("components/common/Icons.js");
const { PesquisaActions }=require("components/Pesquisas/PesquisaActions.js");
const dataBR = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—')

function PesquisaList({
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
  onDelete,
  acao,
}) {
  const handleExportar = () => {
    const dados = filtradas.map((p) => ({
      ID: p.id,
      Título: p.titulo,
      Objetivo: p.objetivo,
      Território: p.territorio_id,
      Responsável: p.responsavel_id,
      Status: p.status,
      Início: p.data_inicio,
      Fim: p.data_fim,
      Perguntas: p.perguntas?.length || 0,
      Equipes: p.equipes?.length || 0,
    }))
    exportarCSV(dados, `pesquisas_${filter.toLowerCase()}.csv`)
  }

  return html`
      ${view(PageHeading, {
        title: 'Pesquisas',
        description: 'Consulte, organize e acompanhe as pesquisas registradas nos territórios.',
        action: [
          filtradas.length > 0 && view(Button, {
            secondary: true, icon: DownloadIcon, onClick: handleExportar,
            title: 'Exportar pesquisas filtradas para CSV', children: 'Exportar CSV',
          }),
          view(Button, { icon: PlusIcon, onClick: () => setMode('create'), children: 'Nova pesquisa' }),
        ],
      })}

      <section class="panel list-panel" aria-labelledby="lista-pesquisas">
        <div class="list-heading">
          <div>
            <h2 id="lista-pesquisas">Pesquisas cadastradas</h2>
            <p role="status">
              ${
                loading
                  ? 'Carregando pesquisas...'
                  : `${filtradas.length} de ${pesquisas.length} pesquisas exibidas`
              }
            </p>
          </div>
          ${
            (query || filter !== 'TODAS') &&
            html`<button
              type="button"
              class="text-action"
              onClick="${() => {
                setQuery('')
                setFilter('TODAS')
              }}"
            >
              Limpar filtros
            </button>`
          }
        </div>

        <div class="filters research-filters" role="group" aria-label="Busca e filtros">
          <div class="field"><label for="research-search">Buscar pesquisas</label><div class="search-input-wrap">
            <span aria-hidden="true" style="${{ display: 'flex', alignItems: 'center' }}">
              ${view(SearchIcon, { size: 16 })}
            </span>
            <input
              id="research-search"
              value="${query}"
              onChange="${(e) => setQuery(e.target.value)}"
              placeholder="Título, responsável ou território"
            >
            ${
              query &&
              html`<button
                type="button"
                class="clear-search"
                aria-label="Limpar busca"
                onClick="${() => setQuery('')}"
              >
                ${view(CloseIcon, { size: 20 })}
              </button>`
            }
          </div></div>
          <label class="field"><span>Situação</span><select
            aria-label="Filtrar por situação"
            value="${filter}"
            onChange="${(e) => setFilter(e.target.value)}"
          >
            <option value="TODAS">Todas as situações</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="EM_CAMPO">Em campo</option>
            <option value="EM_VALIDACAO">Em validação</option>
            <option value="CONCLUIDA">Concluída</option>
            <option value="ARQUIVADA">Arquivada</option>
          </select></label>
          <button
            type="button"
            class="btn secondary small"
            disabled="${loading}"
            onClick="${() => {
              reload()
                .then(() => notify('Lista atualizada.'))
                .catch((e) => notify(e.message, true))
            }}"
          >
            ${view(RefreshIcon, { size: 14 })} Atualizar
          </button>
        </div>
        ${
          loading
            ? html`<div class="table-loading">Carregando pesquisas...</div>`
            : !filtradas.length
              ? view(Empty, {
                  title: 'Nenhuma pesquisa encontrada',
                  icon: 'assignment',
                  description: 'Crie uma pesquisa ou ajuste os critérios de busca.',
                  action: html`<button
                type="button"
                class="btn primary small"
                onClick="${() => setMode('create')}"
              >
                ${view(PlusIcon, { size: 14 })} Nova pesquisa
              </button>`,
                })
              : html`<div class="table-wrap" tabindex="0" aria-label="Tabela de pesquisas">
            <table class="research-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col">Pesquisa</th>
                  <th scope="col">Território</th>
                  <th scope="col">Período</th>
                  <th scope="col">Status</th>
                  <th scope="col">Perguntas</th>
                  <th scope="col" class="align-right">Ações</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${filtradas.map(
                  (p) =>
                    html`<tr key="${p.id}" role="row">
                    <td role="cell">
                      <button
                        type="button"
                        class="table-link"
                        onClick="${() => open(p.id)}"
                      >
                        ${p.titulo}
                      </button>
                      <div class="table-sub">${p.responsavel_id}</div>
                    </td>
                    <td role="cell" data-label="Território">${p.territorio_id}</td>
                    <td role="cell" data-label="Período">
                      ${dataBR(p.data_inicio)} — ${dataBR(p.data_fim)}
                    </td>
                    <td role="cell" data-label="Status">
                      ${view(Status, { status: p.status })}
                    </td>
                    <td role="cell" data-label="Perguntas">${p.perguntas?.length || 0}</td>
                    <td role="cell" class="align-right">
                      ${view(PesquisaActions, { key: p.id, pesquisa: p, onOpen: open, acao, onDelete, busy })}
                    </td>
                  </tr>`,
                )}
              </tbody>
            </table>
          </div>`
        }
      </section>
    `
}

exports["PesquisaList"]=PesquisaList;

},
"components/Pesquisas/PesquisaVariaveis.js":function(require,exports){
const { html, view }=require("view.js");
const { CloseIcon }=require("components/common/Icons.js");
const { nomeTipo }=require("components/Pesquisas/PerguntaEditor.js");
const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')

function PesquisaVariaveis({ origens, pesquisaId, carregando, erro, atualizar, onSave, onCancel, busy }) {
  const [origemId, setOrigemId] = this.state('origem', '')
  const [busca, setBusca] = this.state('busca', '')
  const [selecionadas, setSelecionadas] = this.state('selecionadas', [])
  const pesquisas = origens.filter(item => item.id !== pesquisaId && item.perguntas.length > 0)
  const origem = pesquisas.find(item => item.id === origemId)
  const termo = normalizar(busca.trim())
  const perguntas = origem ? origem.perguntas.filter(pergunta =>
    normalizar(`${pergunta.enunciados['pt-BR']} ${nomeTipo(pergunta.tipo)}`).includes(termo),
  ) : []
  const ids = new Set(selecionadas.map(item => item.id))
  const total = selecionadas.length
  const selecionar = (item, marcada) => setSelecionadas(atuais => marcada
    ? [...atuais, item]
    : atuais.filter(atual => atual.id !== item.id))

  return html`<form class="research-reuse" aria-label="Seleção de variáveis" onSubmit="${event => {
    event.preventDefault()
    if (!busy && total) onSave([...ids])
  }}">
      <div class="research-reuse-body">
        ${carregando ? html`<p role="status">Carregando pesquisas de origem…</p>` : erro ? html`
          <p role="alert">Não foi possível carregar as pesquisas de origem.</p>
          <button class="btn secondary" type="button" disabled="${busy}" onClick="${atualizar}">Tentar novamente</button>`
        : !pesquisas.length ? html`<p>Nenhuma pesquisa disponível tem variáveis cadastradas.</p>` : html`
          <p>Escolha uma pesquisa de origem e marque as variáveis que entrarão no novo formulário.</p>`}
        ${(pesquisas.length > 0 || total > 0) && html`<div class="research-reuse-grid">
          ${pesquisas.length > 0 && html`<div class="reuse-source">
            <div class="field"><label for="research-reuse-source">Pesquisa de origem</label>
              <select id="research-reuse-source" value="${origem?.id || ''}" disabled="${busy}"
                onChange="${event => { setOrigemId(event.target.value); setBusca('') }}">
                <option value="">Selecione uma pesquisa</option>
                ${pesquisas.map(item => html`<option key="${item.id}" value="${item.id}">${item.titulo} · ${item.territorio_id}</option>`)}
              </select>
            </div>
            ${origem && html`
              <div class="field"><label for="research-reuse-search">Buscar variável</label>
                <input id="research-reuse-search" type="search" placeholder="Enunciado ou tipo" value="${busca}"
                  disabled="${busy}" onChange="${event => setBusca(event.target.value)}">
              </div>
              <fieldset class="sistid-fieldset reuse-options">
                <legend>Variáveis disponíveis</legend>
                ${perguntas.length ? html`<ul>${perguntas.map(pergunta => html`<li key="${pergunta.id}">
                  <label class="reuse-option">
                    <input type="checkbox" checked="${ids.has(pergunta.id)}" disabled="${busy}"
                      onChange="${event => selecionar({ id: pergunta.id, enunciado: pergunta.enunciados['pt-BR'], pesquisa: origem.titulo }, event.target.checked)}">
                    <span><strong>${pergunta.enunciados['pt-BR']}</strong>
                      <small>${nomeTipo(pergunta.tipo)} · ${pergunta.obrigatoria ? 'Obrigatória' : 'Opcional'}</small></span>
                  </label></li>`)}</ul>` : html`<p>Nenhuma variável corresponde à busca.</p>`}
              </fieldset>`}
          </div>`}
          <section class="reuse-selection" aria-labelledby="research-reuse-selection">
            <h3 id="research-reuse-selection" tabindex="-1">Variáveis selecionadas</h3>
            <p role="status">${total ? `${total} ${total === 1 ? 'variável selecionada' : 'variáveis selecionadas'}` : 'Nenhuma variável selecionada.'}</p>
            ${total > 0 && html`<ol>${selecionadas.map(item => html`<li key="${item.id}">
              <div><strong>${item.enunciado}</strong><small>${item.pesquisa}</small></div>
              <button type="button" class="sistid-icon-button" aria-label="${`Remover variável ${item.enunciado}`}"
                title="Remover da seleção" disabled="${busy}" onClick="${() => {
                  selecionar(item, false)
                  queueMicrotask(() => document.getElementById('research-reuse-selection')?.focus())
                }}">${view(CloseIcon, { size: 20 })}</button>
            </li>`)}</ol>`}
          </section>
        </div>`}
        <div class="form-actions reuse-actions">
          <button class="btn ghost" type="button" disabled="${busy}" onClick="${onCancel}">Cancelar</button>
          <button class="btn primary" type="submit" disabled="${busy || total === 0}">
            ${total === 1 ? 'Adicionar variável selecionada' : `Adicionar variáveis selecionadas${total ? ` (${total})` : ''}`}
          </button>
        </div>
      </div>
  </form>`
}

exports["PesquisaVariaveis"]=PesquisaVariaveis;

},
"components/Fontes/AgendaFonte.js":function(require,exports){
const { html }=require("view.js");
const { request }=require("api.js");
const campos = [
  ['url', 'Endereço HTTPS do produto', 'url'],
  ['nome', 'Nome da medição'], ['unidade', 'Unidade'],
  ['campo_territorio', 'Coluna do território'], ['codigo_territorio', 'Código do território na fonte'],
  ['campo_periodo', 'Coluna do período'], ['periodo', 'Período (AAAA ou AAAA-MM)'],
  ['campo_valor', 'Coluna do valor'],
]
const dimensoes = ['AMBIENTAL','ECONOMICA','SOCIOTERRITORIAL','GESTAO_AMBIENTAL_TERRITORIAL',
  'GOVERNANCA_TERRITORIAL','POLITICAS_PUBLICAS','PARTICIPACAO_CONTROLE_SOCIAL']
const recortes = {INMET: 'estação', INPE: 'produto', MAPBIOMAS: 'coleção', FUNAI: 'camada'}

const data = (s) => s ? new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(s) ? s : s + 'Z').toLocaleString('pt-BR') : '—'

function AgendaFonte({ fonte, territorio, administrador, atualizacao, notify }) {
  const [historico, salvarHistorico] = this.state('historico', null)
  const [erro, salvarErro] = this.state('erro', '')
  const [revisao, atualizar] = this.state('revisao', 0)
  const [ocupada, aguardar] = this.state('ocupada', false)
  const caminho = '/api/v1/fontes-oficiais/' + encodeURIComponent(fonte.id)
  const recorte = recortes[fonte.sigla.toUpperCase()] || 'série'
  const valor = (campo, inicial) => this.edicao?.[campo] ?? inicial ?? ''
  this.effect('historico', () => {
    let ativa = true
    request(caminho + '/execucoes').then(dados => {
      if (ativa) { salvarHistorico(dados); salvarErro('') }
    }).catch(e => { if (ativa) salvarErro(e.message) })
    return () => { ativa = false }
  }, [caminho, revisao, atualizacao])

  async function salvar(evento) {
    evento.preventDefault()
    const entradas = Object.fromEntries(new FormData(evento.currentTarget))
    const produto = fonte.sigla.toUpperCase() === 'IBGE' ? null :
      Object.fromEntries([...campos.map(([k]) => k), 'formato','dimensao','campo_recorte',
        'codigo_recorte','cobertura'].map(k => [k, entradas[k] || null]))
    aguardar(true)
    try {
      await request(caminho + '/agenda', { method: 'PUT', body: {
        intervalo_horas: Number(entradas.intervalo_horas), indicador: entradas.indicador,
        territorio_id: territorio, produto,
      } })
      this.edicao = null
      atualizar(n => n + 1)
      notify('Configuração da fonte salva.')
    } catch (e) { notify(e.message, true) } finally { aguardar(false) }
  }

  async function executar() {
    aguardar(true)
    try {
      const res = await request(caminho + '/sincronizar-indicador', {method:'POST', body:{
        territorio_id: historico.agenda.territorio_id, indicador_id_alvo: historico.agenda.indicador,
      }})
      notify(res.mensagem)
    } catch (e) { notify(e.message, true) } finally {
      atualizar(n => n + 1); aguardar(false)
    }
  }

  const agenda = historico?.agenda
  const edicao = agenda?.territorio_id === territorio ? agenda : null
  const ultima = historico?.execucoes[0]
  const medicao = historico?.medicao
  return html`<section class="panel source-details">
    <h2>Atualizações da fonte</h2>
    ${erro && html`<p role="alert" class="mod-message error">${erro}</p>`}
    ${historico && html`
      ${ultima?.resultado === 'FALHA' && html`<p role="alert" class="mod-message error">
        A carga de ${data(ultima.fim)} falhou. ${ultima.mensagem}
      </p>`}
      <dl class="source-metadata">
        <div><dt>Última carga válida</dt><dd>${data(historico.ultima_valida)}</dd></div>
        <div><dt>Próxima tentativa</dt><dd>${data(agenda?.proxima)}</dd></div>
        <div><dt>Território da agenda</dt><dd>${agenda?.territorio_id || 'Sem agenda'}</dd></div>
      </dl>
      ${medicao && html`<article class="source-indicator">
        <h3>${medicao.nome}</h3>
        <p class="source-value"><strong>${medicao.valor.toLocaleString('pt-BR')}</strong> ${medicao.unidade}</p>
        <p class="source-method">${medicao.territorio_id} · ${medicao.periodo} · Versão ${medicao.versao}</p>
        ${medicao.proveniencia?.codigo_recorte && html`<p>${medicao.proveniencia.tipo_recorte} · ${medicao.proveniencia.codigo_recorte}</p>`}
        ${medicao.proveniencia?.cobertura && html`<p>${medicao.proveniencia.cobertura}</p>`}
      </article>`}
      ${administrador && html`<details>
        <summary>Configurar carga para ${territorio}</summary>
        <form onSubmit="${salvar}" key="${territorio + ':' + revisao}"
          onInput="${e => { this.edicao = Object.fromEntries(new FormData(e.currentTarget)) }}">
          <div class="source-filters">
            <label class="field"><span class="field-label">Intervalo em horas (0 para pausar)</span>
              <input name="intervalo_horas" type="number" min="0" max="8760" required value="${valor('intervalo_horas', edicao?.intervalo_horas ?? 24)}">
            </label>
            <label class="field"><span class="field-label">Indicador</span>
            ${fonte.sigla.toUpperCase() === 'IBGE' ? html`
              <select name="indicador" value="${valor('indicador', edicao?.indicador || 'ibge_pop_residente')}">
                <option value="ibge_pop_residente">População indígena residente</option>
                <option value="ibge_pop_total">População residente total</option>
              </select>` : html`<input name="indicador" maxlength="100" required value="${valor('indicador', edicao?.indicador)}">`}
            </label>
          </div>
          ${fonte.sigla.toUpperCase() !== 'IBGE' && html`<fieldset class="form-grid">
            <legend>Produto oficial por território e período</legend>
            <label class="field"><span class="field-label">Formato</span><select name="formato" value="${valor('formato', edicao?.produto?.formato || 'JSON')}">
              <option>JSON</option><option>CSV</option><option>GEOJSON</option></select></label>
            <label class="field"><span class="field-label">Dimensão</span><select name="dimensao" value="${valor('dimensao', edicao?.produto?.dimensao || 'AMBIENTAL')}">
              ${dimensoes.map(k => html`<option value="${k}">${k.toLowerCase().replaceAll('_',' ')}</option>`)}</select></label>
            ${campos.map(([nome, rotulo, tipo]) => html`<label class="field" key="${nome}">
              <span class="field-label">${rotulo}</span><input required type="${tipo || 'text'}" name="${nome}" value="${valor(nome, edicao?.produto?.[nome])}">
            </label>`)}
            <label class="field"><span class="field-label">Coluna de ${recorte} (se houver)</span>
              <input name="campo_recorte" maxlength="100" value="${valor('campo_recorte',edicao?.produto?.campo_recorte)}"></label>
            <label class="field"><span class="field-label">Código de ${recorte}</span>
              <input name="codigo_recorte" maxlength="180" value="${valor('codigo_recorte',edicao?.produto?.codigo_recorte)}"></label>
            <label class="field"><span class="field-label">Cobertura da observação</span>
              <textarea name="cobertura" maxlength="500" value="${valor('cobertura',edicao?.produto?.cobertura)}"></textarea></label>
          </fieldset>`}
          <button type="submit" disabled="${ocupada}" class="btn primary">Salvar configuração</button>
        </form>
      </details>`}
      ${agenda && administrador && html`<button type="button" class="btn secondary small" disabled="${ocupada}"
        onClick="${executar}">Executar carga agora</button>`}
      ${historico.execucoes.length > 0 && html`<details><summary>Histórico de cargas</summary>
        <ul>${historico.execucoes.map(e => html`<li key="${e.id}"><strong>${data(e.fim)}</strong> · ${e.territorio_id} · ${e.mensagem}</li>`)}</ul>
      </details>`}
    `}
  </section>`
}

exports["AgendaFonte"]=AgendaFonte;

},
"components/Fontes/FontesView.js":function(require,exports){
const { Button, PageHeading, RecordActions, confirmarAcao }=require("components/common/Common.js");
const { html, view }=require("view.js");
const { moduloAPI, getContext, request }=require("api.js");
const { Empty }=require("components/common/Empty.js");
const { AgendaFonte }=require("components/Fontes/AgendaFonte.js");
const {
  PlusIcon,
  CloseIcon,
  TrashIcon,
  RefreshIcon,
  CheckIcon,
}=require("components/common/Icons.js");
const acessoNome = {
  API: 'API (REST)',
  SERVICO_GEOESPACIAL: 'Serviço Geoespacial (WFS/OGC)',
  ARQUIVO: 'Arquivo / Coleção em Massa',
}

const situacaoFonte = {
  PENDENTE: ['gray', 'Pendente'],
  CONFIGURADA: ['gold', 'Configurada'],
  ATIVA: ['green', 'Online / Ativa'],
  FALHA: ['danger', 'Falha / Inacessível'],
}

const fonteInicial = {
  sigla: '',
  nome: '',
  descricao: '',
  tipo_dado: '',
  tipo_acesso: 'API',
  url: '',
}

const territorios = [
  ['TI-YANOMAMI', 'TI Yanomami (AM / RR)'],
  ['TI-APYTEREWA', 'TI Apyterewa (PA)'],
  ['TI-MUNDURUKU', 'TI Munduruku (PA)'],
  ['TI-RAPOSA-SERRA-DO-SOL', 'TI Raposa Serra do Sol (RR)'],
  ['TI-PARAKANA', 'TI Parakanã (PA)'],
]
const indicadoresPopulacao = new Set(['ibge_pop_total', 'ibge_pop_residente'])

function dateFormat(dt) {
  if (!dt) return 'Nunca verificada'
  try {
    return new Date(dt).toLocaleString('pt-BR')
  } catch {
    return String(dt)
  }
}

function FontesView({ notify, version }) {
  const [data, setData] = this.state('data', [])
  const [loading, setLoading] = this.state('loading', true)
  const [error, setError] = this.state('error', null)
  const [erroCadastro, setErroCadastro] = this.state('erroCadastro', '')
  const [formOpen, setFormOpen] = this.state('formOpen', false)
  const [form, setForm] = this.state('form', fonteInicial)
  const [selected, setSelected] = this.state('selected', null)
  const [detalhesAbertos, setDetalhesAbertos] = this.state('detalhesAbertos', false)
  const [saving, setSaving] = this.state('saving', false)
  const [testingId, setTestingId] = this.state('testingId', null)
  const [testResult, setTestResult] = this.state('testResult', null)
  const sessao = getContext()
  const opcoesTerritorio = sessao.modo === 'external' && Array.isArray(sessao.territorios)
    ? sessao.territorios.map(id => territorios.find(([chave]) => chave === id) || [id, id]) : territorios
  const [territorioId, setTerritorioId] = this.state('territorioId', opcoesTerritorio[0]?.[0] || '')
  const [amostra, setAmostra] = this.state('amostra', null)
  const [loadingAmostra, setLoadingAmostra] = this.state('loadingAmostra', false)
  const [revisao, atualizarAgenda] = this.state('revisao', 0)

  const role = getContext().perfil
  const editAllowed = role === 'administrador' || (sessao.modo === 'development' && role === 'pesquisador')
  const [avisos, setAvisos] = this.state('avisos', [])
  this.effect('avisosFontes', () => {
    if (role !== 'administrador') return
    let ativa = true
    const consultar = async () => {
      try {
        const lista = await request('/api/v1/avisos/fontes')
        if (ativa) setAvisos(antes => JSON.stringify(antes) === JSON.stringify(lista) ? antes : lista)
      } catch (e) { if (ativa) setError(e.message) }
    }
    consultar()
    const timer = setInterval(consultar, 60000)
    return () => { ativa = false; clearInterval(timer) }
  }, [role, revisao, version])

  const reload = this.memo(
    'reload',
    () => () => {
      setLoading(true)
      setError(null)
      moduloAPI
        .fontes()
        .then((r) => {
          setData(r)
          setLoading(false)
        })
        .catch((e) => {
          setError(e.message)
          setLoading(false)
        })
    },
    [],
  )

  this.effect(
    'loadSources',
    () => {
      reload()
    },
    [reload, version],
  )

  const submit = async (e) => {
    e.preventDefault()
    setErroCadastro('')
    setSaving(true)
    try {
      const payload = { ...form, url: form.url.trim() || null }
      const r = await moduloAPI.criarFonte(payload)
      notify('Fonte cadastrada com sucesso.')
      setForm(fonteInicial)
      setFormOpen(false)
      selecionarFonte(r)
      reload()
    } catch (err) {
      setErroCadastro(err.message)
      notify(err.message, true)
    } finally {
      setSaving(false)
    }
  }

  const mudarSituacao = async (alteracoes) => {
    setSaving(true)
    try {
      const r = await moduloAPI.editarFonte(selected.id, alteracoes)
      notify('Situação da fonte atualizada.')
      setSelected(r)
      reload()
    } catch (err) {
      notify(err.message, true)
    } finally {
      setSaving(false)
    }
  }

  const testarConexao = async (fonteParaTestar = null) => {
    const f = fonteParaTestar || selected
    if (!f) return
    setTestingId(f.id)
    setTestResult(null)
    try {
      const res = await moduloAPI.testarFonte(f.id)
      setTestResult(res)
      if (res.sucesso) {
        notify(`Conexão com ${f.sigla} bem-sucedida (${res.latencia_ms}ms)!`)
      } else {
        notify(`Falha ao conectar com ${f.sigla}: ${res.mensagem}`, true)
      }
      if (res.fonte) {
        setSelected(res.fonte)
      }
      reload()
    } catch (err) {
      notify(err.message, true)
    } finally {
      setTestingId(null)
    }
  }

  const carregarAmostra = async (f = null, tid = null) => {
    const fonte = f || selected
    if (!fonte) return
    const t = tid || territorioId || 'TI-YANOMAMI'
    const request = Symbol()
    this.amostraEmAndamento = request
    setLoadingAmostra(true)
    setAmostra(null)
    try {
      const res = await moduloAPI.dadosAmostraFonte(fonte.id, t)
      if (this.amostraEmAndamento === request) setAmostra(res)
    } catch (err) {
      if (this.amostraEmAndamento === request) notify(err.message, true)
    } finally {
      if (this.amostraEmAndamento === request) setLoadingAmostra(false)
    }
  }

  const sincronizarIndicador = async (indicadorIdAlvo = null) => {
    if (!selected) return
    setSaving(true)
    try {
      const res = await moduloAPI.sincronizarFonteIndicador(
        selected.id,
        territorioId,
        indicadorIdAlvo,
      )
      notify(res.mensagem || `Indicador de ${selected.sigla} sincronizado com sucesso!`)
      reload()
    } catch (err) {
      notify(err.message, true)
    } finally {
      setSaving(false)
      atualizarAgenda(n => n + 1)
    }
  }

  const carregar = async () => {
    setSaving(true)
    try {
      const r = await moduloAPI.carregarFontesPadrao()
      if (r.criadas) {
        notify(`${r.criadas} fonte(s) adicionada(s) ao catálogo.`)
      } else {
        notify('As fontes padrão já estavam cadastradas.')
      }
      reload()
    } catch (err) {
      notify(err.message, true)
    } finally {
      setSaving(false)
    }
  }

  const remover = async () => {
    if (!(await confirmarAcao(`Tem certeza que deseja remover a fonte "${selected.sigla}"?`))) return
    setSaving(true)
    try {
      await moduloAPI.removerFonte(selected.id)
      this.amostraEmAndamento = null
      setLoadingAmostra(false)
      notify('Fonte oficial removida.')
      setSelected(null)
      setAmostra(null)
      setTestResult(null)
      reload()
    } catch (err) {
      notify(err.message, true)
    } finally {
      setSaving(false)
    }
  }

  const selecionarFonte = (fonte) => {
    if (!fonte) return
    setSelected(fonte)
    setDetalhesAbertos(false)
    setTestResult(null)
    carregarAmostra(fonte, territorioId)
  }

  this.effect('defaultSource', () => {
    if (!loading && !selected && data.length) {
      selecionarFonte(data.find((fonte) => fonte.sigla.toUpperCase() === 'IBGE') || data[0])
    }
  }, [loading, data, selected])

  const resultado = amostra?.dados
  const indicadores = resultado?.indicadores_territoriais || []
  const territorio = resultado?.territorio_selecionado
  const temConsultaIBGE = amostra?.sigla?.toUpperCase() === 'IBGE' && resultado?.amostra?.length > 0
  const isFromIBGE = (indicador) => temConsultaIBGE && indicadoresPopulacao.has(indicador.id)
  const fecharCadastro = () => {
    setFormOpen(false)
    queueMicrotask(() => document.getElementById('new-source')?.focus())
  }

  return html`
    ${view(PageHeading, {
      title: 'Fontes oficiais',
      description: 'Consulte dados por Terra Indígena e importe indicadores para o catálogo do SISTID.',
      action: editAllowed && !formOpen && view(Button, {
        id: 'new-source', icon: PlusIcon, children: 'Cadastrar fonte',
        onClick: () => {
          setFormOpen(true)
          queueMicrotask(() => document.getElementById('source-editor-title')?.focus())
        },
      }),
    })}

      ${
        formOpen &&
        editAllowed &&
        html`<section class="panel mod-editor" aria-labelledby="source-editor-title">
          <div class="panel-header editor-heading">
            <div>
              <h2 id="source-editor-title" tabindex="-1">Cadastrar fonte oficial</h2>
              <p>Registre uma nova instituição governamental e sua URL de conexão.</p>
            </div>
            ${view(Button, { variant: 'ghost', icon: CloseIcon, onClick: fecharCadastro, disabled: saving, children: 'Fechar cadastro' })}
          </div>
          <form onSubmit="${submit}">
            <fieldset class="form-grid sistid-fieldset">
              <legend>Identificação e acesso</legend>
              <label class="field">
                <span class="field-label">Sigla *</span>
                <input
                  required
                  minlength="${2}"
                  maxlength="${30}"
                  value="${form.sigla}"
                  onChange="${(e) => setForm({ ...form, sigla: e.target.value })}"
                  placeholder="Ex.: ICMBio"
                >
              </label>
              <label class="field">
                <span class="field-label">Nome Institucional *</span>
                <input
                  required
                  minlength="${3}"
                  value="${form.nome}"
                  onChange="${(e) => setForm({ ...form, nome: e.target.value })}"
                  placeholder="Ex.: Instituto Chico Mendes"
                >
              </label>
              <label class="field">
                <span class="field-label">Tipo de Dado *</span>
                <input
                  required
                  minlength="${3}"
                  value="${form.tipo_dado}"
                  onChange="${(e) => setForm({ ...form, tipo_dado: e.target.value })}"
                  placeholder="Ex.: Unidades de Conservação e Sobreposição"
                >
              </label>
              <label class="field">
                <span class="field-label">Forma de Acesso</span>
                <select
                  value="${form.tipo_acesso}"
                  onChange="${(e) => setForm({ ...form, tipo_acesso: e.target.value })}"
                >
                  ${Object.entries(acessoNome).map(
                    ([k, v]) =>
                      html`<option key="${k}" value="${k}">
                      ${v}
                    </option>`,
                  )}
                </select>
              </label>
            <label class="field form-wide">
              <span class="field-label">
                Endereço da API ou Serviço (URL)${' '}
                <small style="${{ color: 'var(--muted)' }}">
                  Deve começar com http:// ou https://
                </small>
              </span>
              <input
                type="url"
                value="${form.url}"
                onChange="${(e) => setForm({ ...form, url: e.target.value })}"
                placeholder="https://exemplo.gov.br/api"
              >
            </label>
            </fieldset>
            <label class="field">
              <span class="field-label">Descrição dos Dados *</span>
              <textarea
                required
                minlength="${8}"
                rows="${2}"
                value="${form.descricao}"
                onChange="${(e) => setForm({ ...form, descricao: e.target.value })}"
                placeholder="Descreva quais dados esta fonte oferece e qual o objetivo para a gestão territorial."
              ></textarea>
            </label>
            <div class="mod-actions">
              <button type="button" class="btn ghost" disabled="${saving}" onClick="${fecharCadastro}">Voltar</button>
              <button type="submit" class="btn primary" disabled="${saving}">
                ${saving ? 'Salvando...' : 'Salvar fonte'}
              </button>
            </div>
            ${erroCadastro && html`<p class="mod-message error" role="alert">${erroCadastro}</p>`}
          </form>
        </section>`
      }

    ${error && html`<p role="alert" class="mod-message error">${error}</p>`}
    ${avisos.length > 0 && html`<section class="mod-message warning" role="status">
      <h2>Cargas que precisam de atenção</h2>
      <ul>${avisos.map(a => html`<li><strong>${a.sigla}</strong> · ${a.territorio_id} · ${a.mensagem}</li>`)}</ul>
    </section>`}

    ${data.length > 0 && html`
      <section class="panel source-query" aria-label="Consulta territorial">
        <div class="source-filters">
          <label class="field" for="official-source">
            <span class="field-label">Fonte</span>
            <select id="official-source" value="${selected?.id || ''}" disabled="${saving || Boolean(testingId)}"
              onChange="${(e) => selecionarFonte(data.find((f) => f.id === e.target.value))}">
              ${data.map((fonte) => html`<option key="${fonte.id}" value="${fonte.id}">${fonte.sigla} · ${fonte.nome}</option>`)}
            </select>
          </label>
          <label class="field" for="official-territory">
            <span class="field-label">Terra Indígena</span>
            <select id="official-territory" value="${territorioId}" onChange="${(e) => {
              setTerritorioId(e.target.value)
              carregarAmostra(selected, e.target.value)
            }}">
              ${opcoesTerritorio.map(([id, label]) => html`<option key="${id}" value="${id}">${label}</option>`)}
            </select>
          </label>
          <button type="button" class="btn secondary" disabled="${!selected || loadingAmostra}"
            onClick="${() => carregarAmostra()}">
            ${view(RefreshIcon, { size: 15 })} Atualizar consulta
          </button>
        </div>
      </section>

      <section class="source-results" aria-label="Resultados da consulta" aria-busy="${loadingAmostra}">
        <div class="section-head">
          <div>
            <h2>${territorio?.nome || 'Indicadores disponíveis'}</h2>
            ${temConsultaIBGE
              ? html`<p>${territorio.uf} · Censo 2022 · <a href="${resultado.metadados.tabela}" target="_blank" rel="noopener noreferrer">SIDRA 9719</a></p>`
              : territorio && html`<p>${territorio.uf}${selected?.sigla ? ' · ' + selected.sigla : ''}</p>`}
          </div>
        </div>
        ${resultado?.aviso && html`<p role="status" class="mod-message info">${resultado.aviso}</p>`}
        ${loadingAmostra
          ? html`<p role="status" class="panel">Consultando dados territoriais…</p>`
          : indicadores.length
            ? html`<div class="source-indicators">
                ${indicadores.map((indicador) => html`
                  <article class="panel source-indicator" key="${indicador.id}">
                    <span class="pill pill-wrap">
                      ${isFromIBGE(indicador) ? 'Consultado no IBGE' : 'Referência do catálogo'}
                    </span>
                    <h3>${indicador.nome}</h3>
                    <p class="source-value">
                      <strong>${typeof indicador.valor === 'number' ? indicador.valor.toLocaleString('pt-BR') : indicador.valor}</strong>
                      <span>${indicador.unidade}</span>
                    </p>
                    <p class="source-observation">${indicador.observacao}</p>
                    <small class="source-method">${indicador.formula} · ${indicador.periodo}</small>
                    ${editAllowed && indicador.origem_medicao === 'oficial' && indicador.escopo !== 'nacional' && html`
                      <button type="button" class="btn secondary small" disabled="${saving}"
                        onClick="${() => sincronizarIndicador(indicador.id)}">
                        ${view(CheckIcon, { size: 14 })} Importar indicador
                      </button>`}
                  </article>`)}
              </div>`
            : html`<div class="panel">${view(Empty, {
                icon: 'bar_chart',
                title: 'Nenhum indicador disponível para esta consulta.',
              })}</div>`}
      </section>

      ${selected && html`
        <section class="panel source-details" aria-labelledby="official-source-details" key="${selected.id}">
          <header class="panel-header source-details-heading">
            <h2 id="official-source-details">Detalhes da fonte e conexão</h2>
            ${view(RecordActions, {
              key: selected.id,
              label: `Mais ações para ${selected.sigla}`,
              children: html`<button type="button" aria-controls="official-source-metadata" aria-expanded="${detalhesAbertos}"
                onClick="${() => setDetalhesAbertos(!detalhesAbertos)}">${detalhesAbertos ? 'Ocultar detalhes' : 'Ver detalhes'}</button>`,
            })}
          </header>
          <div id="official-source-metadata" hidden="${!detalhesAbertos}">
            <p class="muted">${selected.descricao}</p>
            <dl class="source-metadata">
              <div><dt>Tipo de dado</dt><dd>${selected.tipo_dado}</dd></div>
              <div><dt>Acesso</dt><dd>${acessoNome[selected.tipo_acesso] || selected.tipo_acesso}</dd></div>
              <div><dt>Situação</dt><dd>${selected.ativa ? (situacaoFonte[selected.situacao]?.[1] || selected.situacao) : 'Desativada'}</dd></div>
              <div><dt>Última verificação</dt><dd>${dateFormat(selected.ultima_verificacao)}</dd></div>
            </dl>
            ${selected.url && html`<p class="source-url"><a href="${selected.url}" target="_blank" rel="noopener noreferrer">${selected.url}</a></p>`}
            ${testResult && html`<p role="status" class="${'mod-message ' + (testResult.sucesso ? 'info' : 'error')}">
              ${testResult.mensagem}
              ${testResult.latencia_ms != null ? ' · ' + testResult.latencia_ms + ' ms' : ''}
              ${testResult.status_http ? ' · HTTP ' + testResult.status_http : ''}
            </p>`}
            ${editAllowed && html`<div class="mod-row-actions">
              <button type="button" class="btn secondary small" disabled="${Boolean(testingId)}"
                onClick="${() => testarConexao()}">${testingId ? 'Testando…' : 'Testar conexão'}</button>
              <button type="button" class="btn secondary small" disabled="${saving}"
                onClick="${() => mudarSituacao({ ativa: !selected.ativa })}">${selected.ativa ? 'Desativar fonte' : 'Reativar fonte'}</button>
              <button type="button" class="btn danger-outline small" disabled="${saving}" onClick="${remover}">
                ${view(TrashIcon, { size: 14 })} Remover fonte
              </button>
            </div>`}
          </div>
        </section>`}
      ${selected && view(AgendaFonte, { key: selected.id + ':' + territorioId, fonte: selected, territorio: territorioId,
          administrador: role === 'administrador', atualizacao: revisao, notify })}
      ${resultado && html`
        <details class="panel source-details">
          <summary>Resposta técnica (JSON)</summary>
          <pre tabindex="0" aria-label="Resposta da consulta">${JSON.stringify(resultado, null, 2)}</pre>
        </details>`}
    `}

    ${loading && !data.length
      ? html`<p role="status" class="panel">Carregando catálogo de fontes…</p>`
      : !data.length && !error && view(Empty, {
          title: 'Nenhuma fonte cadastrada',
          icon: 'account_balance',
          description: editAllowed ? 'Carregue as fontes padrão ou cadastre uma nova fonte.' : 'Aguarde o cadastro de uma fonte.',
        })}

    ${editAllowed && !loading && html`
      <div class="source-catalog-actions">
        <button type="button" class="btn secondary small" disabled="${saving}" onClick="${carregar}">
          ${view(RefreshIcon, { size: 14 })} Carregar fontes padrão
        </button>
      </div>`}


  `
}

exports["FontesView"]=FontesView;

},
"components/common/Status.js":function(require,exports){
const { html, view }=require("view.js");
const { SymbolIcon }=require("components/common/Icons.js");
const statusNome = {
  RASCUNHO: 'Rascunho',
  EM_CAMPO: 'Em campo',
  EM_VALIDACAO: 'Em validação',
  CONCLUIDA: 'Concluída',
  ARQUIVADA: 'Arquivada',
  PENDENTE: 'Pendente',
  APROVADO: 'Aprovado',
  CORRECAO: 'Correção',
  REJEITADO: 'Rejeitado',
}

const statusIcon = {
  RASCUNHO: 'edit',
  EM_CAMPO: 'location_on',
  EM_VALIDACAO: 'info',
  CONCLUIDA: 'check',
}

function Status({ status }) {
  const chave = String(status || '').toUpperCase()
  const icon = statusIcon[chave]
  return html`<span class="${`pill pill-${chave.toLowerCase()}`}">
      ${icon ? view(SymbolIcon, { name: icon, size: 14 }) : html`<span class="dot" aria-hidden="true"></span>`}
      ${statusNome[chave] || status}
    </span>`
}

exports["Status"]=Status;

},
"components/common/Common.js":function(require,exports){
const { html, view }=require("view.js");
const { ArrowLeftIcon, CloseIcon, SymbolIcon }=require("components/common/Icons.js");
function Button({ children, icon, secondary = false, variant = secondary ? 'secondary' : 'primary', type = 'button', ...attributes }) {
  return html`<button type="${type}" class="${'btn ' + variant}" data-bind-button="${attributes}">
    ${icon && view(icon)}${children}
  </button>`
}

function PageHeading({ title, description, action }) {
  return html`<header class="page-heading">
    <div><h1>${title}</h1><p>${description}</p></div>
    ${action && html`<div class="heading-actions">${action}</div>`}
  </header>`
}

function focusCatalogDetail(id) {
  const heading = document.getElementById(id)
  if (heading && getComputedStyle(heading.closest('.mod-grid')).gridTemplateColumns.split(' ').length === 1) {
    heading.focus({ preventScroll: true })
    heading.closest('.mod-details').scrollIntoView({ block: 'start' })
  }
}

function CatalogBack() {
  return html`<button type="button" class="btn ghost catalog-back" onClick="${event => {
    const grid = event.currentTarget.closest('.mod-grid')
    const destination = grid.querySelector('.mod-list-item.chosen') || grid.querySelector('.mod-list')
    destination.focus()
  }}">${view(ArrowLeftIcon)} Voltar à lista</button>`
}

let recordActionsCount = 0

function RecordActions({ label, children }) {
  const [id] = this.state('id', () => `record-actions-${++recordActionsCount}`)
  const [placement, setPlacement] = this.state('placement', null)

  this.effect('viewport', () => {
    if (!placement) return
    const close = (event) => {
      if (event.target !== placement.menu) placement.menu.hidePopover()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [placement])

  return html`<div class="record-actions">
    <button type="button" class="sistid-icon-button record-actions-trigger"
      aria-label="${label}" aria-expanded="${Boolean(placement)}" popovertarget="${id}">
      ${view(SymbolIcon, { name: 'more_vert', size: 24 })}
    </button>
    <div id="${id}" class="record-actions-items" popover="auto" style="${placement?.style}"
      onToggle="${event => {
        if (event.newState === 'closed') {
          setPlacement(null)
          return
        }
        const menu = event.currentTarget
        const trigger = menu.previousElementSibling.getBoundingClientRect()
        const { width, height } = menu.getBoundingClientRect()
        const edge = 8
        const gap = 4
        const viewport = document.documentElement
        const below = trigger.bottom + gap
        const above = trigger.top - gap - height
        const top = below + height <= viewport.clientHeight - edge ? below : above
        setPlacement({ menu, style: {
          top: Math.max(edge, Math.min(top, viewport.clientHeight - height - edge)),
          left: Math.max(edge, Math.min(trigger.right - width, viewport.clientWidth - width - edge)),
        } })
      }}"
      onClick="${event => {
        const menu = event.currentTarget
        if (event.target.closest('button') && menu.matches(':popover-open')) {
          menu.hidePopover()
          menu.previousElementSibling.focus({ preventScroll: true })
        }
      }}">${children}</div>
  </div>`
}
function Field({ label, required, hint, error, errorId, children }) {
  return html`<label class="field">
      <span class="field-label">
        ${label}
        ${required && html`<span class="required"> *</span>`}
      </span>
      ${children}
      ${hint && html`<small>${hint}</small>`}
      ${error && html`<small class="field-error" id="${errorId}">${error}</small>`}
    </label>`
}

function IconButton({ children, title, onClick, disabled }) {
  return html`<button
      type="button"
      class="icon-button"
      title="${title}"
      aria-label="${title}"
      onClick="${onClick}"
      disabled="${disabled}"
    >
      ${children}
    </button>`
}

function Toast({ toast, onClose }) {
  if (!toast) return null
  return html`<div class="toast" role="${toast.isError ? 'alert' : 'status'}">
    <div class="toast-header">
      <strong>${toast.isError ? 'Não foi possível concluir' : 'Mensagem do sistema'}</strong>
      <button class="sistid-icon-button" type="button" onClick="${onClose}" aria-label="Fechar mensagem">
        ${view(CloseIcon, { size: 20 })}
      </button>
    </div>
    <p>${toast.message}</p>
  </div>`
}

function confirmarAcao(mensagem, { confirmar = 'Confirmar' } = {}) {
  const dialogo = document.getElementById('sistid-confirmation')
  if (dialogo.open) return Promise.resolve(false)
  dialogo.returnValue = 'cancel'
  document.getElementById('confirmation-message').textContent = mensagem
  dialogo.querySelector('[value="confirm"]').textContent = confirmar
  return new Promise(resolve => {
    dialogo.addEventListener('close', () => resolve(dialogo.returnValue === 'confirm'), { once: true })
    dialogo.showModal()
  })
}

exports["Button"]=Button;
exports["PageHeading"]=PageHeading;
exports["focusCatalogDetail"]=focusCatalogDetail;
exports["CatalogBack"]=CatalogBack;
exports["RecordActions"]=RecordActions;
exports["Field"]=Field;
exports["IconButton"]=IconButton;
exports["Toast"]=Toast;
exports["confirmarAcao"]=confirmarAcao;

},
"components/common/Empty.js":function(require,exports){
const { html, view }=require("view.js");
const { SymbolIcon }=require("components/common/Icons.js");
function Empty({ title, description, action, icon = 'description' }) {
  return html`<div class="empty">
    <div class="empty-icon">${view(SymbolIcon, { name: icon, size: 28 })}</div>
    <strong>${title}</strong>
    ${description && html`<p>${description}</p>`}
    ${action}
  </div>`
}

exports["Empty"]=Empty;

},
"components/common/Icons.js":function(require,exports){
const { html }=require("view.js");
function SymbolIcon({ name, size = 20, className = '' }) {
  return html`<span class="${'material-symbols-rounded ' + className}"
    style="${{ '--icon-size': size + 'px' }}" aria-hidden="true">${name}</span>`
}

const TrashIcon = props => SymbolIcon({ ...props, name: 'delete' })
const DownloadIcon = props => SymbolIcon({ ...props, name: 'download' })
const RefreshIcon = props => SymbolIcon({ ...props, name: 'refresh' })
const PlusIcon = props => SymbolIcon({ ...props, name: 'add' })
const EditIcon = props => SymbolIcon({ ...props, name: 'edit' })
const ArrowLeftIcon = props => SymbolIcon({ ...props, name: 'arrow_back' })
const ArrowUpIcon = props => SymbolIcon({ ...props, name: 'arrow_upward' })
const ArrowDownIcon = props => SymbolIcon({ ...props, name: 'arrow_downward' })
const CheckIcon = props => SymbolIcon({ ...props, name: 'check' })
const CloseIcon = props => SymbolIcon({ ...props, name: 'close' })
const SearchIcon = props => SymbolIcon({ ...props, name: 'search' })
const HomeIcon = props => SymbolIcon({ ...props, name: 'dashboard' })
const ClipboardListIcon = props => SymbolIcon({ ...props, name: 'assignment' })
const MapPinIcon = props => SymbolIcon({ ...props, name: 'location_on' })
const BarChartIcon = props => SymbolIcon({ ...props, name: 'bar_chart' })
const DatabaseIcon = props => SymbolIcon({ ...props, name: 'database' })
const UsersIcon = props => SymbolIcon({ ...props, name: 'groups' })
const LandmarkIcon = props => SymbolIcon({ ...props, name: 'account_balance' })

exports["SymbolIcon"]=SymbolIcon;
exports["TrashIcon"]=TrashIcon;
exports["DownloadIcon"]=DownloadIcon;
exports["RefreshIcon"]=RefreshIcon;
exports["PlusIcon"]=PlusIcon;
exports["EditIcon"]=EditIcon;
exports["ArrowLeftIcon"]=ArrowLeftIcon;
exports["ArrowUpIcon"]=ArrowUpIcon;
exports["ArrowDownIcon"]=ArrowDownIcon;
exports["CheckIcon"]=CheckIcon;
exports["CloseIcon"]=CloseIcon;
exports["SearchIcon"]=SearchIcon;
exports["HomeIcon"]=HomeIcon;
exports["ClipboardListIcon"]=ClipboardListIcon;
exports["MapPinIcon"]=MapPinIcon;
exports["BarChartIcon"]=BarChartIcon;
exports["DatabaseIcon"]=DatabaseIcon;
exports["UsersIcon"]=UsersIcon;
exports["LandmarkIcon"]=LandmarkIcon;

}};const cache={};function require(id){if(cache[id])return cache[id];const exports=cache[id]={};if(!modules[id])throw Error("Módulo não encontrado: "+id);modules[id](require,exports);return exports;}require("main.js");})();