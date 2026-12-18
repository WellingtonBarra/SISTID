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
const { SymbolIcon }=require("components/common/Icons.js");
const perfis = {
  pesquisador: 'Pesquisador', tecnico: 'Técnico de campo', lideranca: 'Liderança comunitária',
  gestor_funai: 'Gestor FUNAI', administrador: 'Administrador',
}

function Identificacao({ contexto, compacta = false }) {
  const nome = contexto.nome || contexto.user
  const perfil = perfis[contexto.perfil]
  const iniciais = nome?.match(/[\p{L}\p{N}]+/gu)?.slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
  return html`<div class="${'sistid-profile' + (compacta ? ' compactable' : '')}">
    <span class="sistid-avatar" aria-hidden="true">${iniciais}</span>
    <div class="sistid-profile-text"><strong>${nome}</strong><small>${perfil}</small></div>
  </div>`
}

function Topbar({ devCtx, setProfile, setScope, localizacao, menuAberto, abrirMenu }) {
  const teste = devCtx.modo === 'development' || (devCtx.modo === 'demo' && window.SISTID_PORTAL.admin)
  return html`<header class="topbar">
    <button id="module-menu-open" class="sistid-icon-button mobile-menu" type="button"
      aria-label="Abrir menu" aria-controls="module-sidebar" aria-expanded="${menuAberto}"
      onClick="${abrirMenu}">${view(SymbolIcon, { name: 'menu', size: 24 })}</button>
    <div class="topbar-identity" aria-label="Localização">
      ${localizacao.map((parte, index) => html`
        ${index > 0 && html`<span aria-hidden="true">·</span>`}
        <span class="${index === localizacao.length - 1 ? 'topbar-current' : ''}">${parte}</span>`)}
    </div>
    <div class="topbar-right">
      ${view(Identificacao, { contexto: devCtx, compacta: true })}
      <details class="${'sistid-profile-options' + (teste ? ' test-session' : '')}" onKeydown="${event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary').focus()
        }
      }}">
        <summary class="sistid-icon-button" aria-label="${teste ? 'Sessão de teste · Opções do perfil' : 'Opções do perfil'}">
          ${view(SymbolIcon, { name: 'more_vert', size: 24 })}
        </summary>
        <div class="sistid-profile-popover">
          ${teste ? html`<p>Sessão de teste</p>
            <label>Perfil de teste<select value="${devCtx.perfil}" onChange="${e => setProfile(e.target.value)}">
              ${Object.entries(perfis).map(([id, label]) => html`<option value="${id}">${label}</option>`)}
            </select></label>
            <label>Território de teste<input value="${devCtx.territorio}"
              onBlur="${e => { if (e.target.value !== devCtx.territorio) setScope({ territorio: e.target.value }) }}"></label>
            <label>Equipe de teste<input value="${devCtx.equipe}"
              onBlur="${e => { if (e.target.value !== devCtx.equipe) setScope({ equipe: e.target.value }) }}"></label>
            <small>Use dados fictícios nesta sessão.</small>` : html`
              ${view(Identificacao, { contexto: devCtx })}
              ${devCtx.territorio && html`<p>${devCtx.territorio}</p>`}`}
        </div>
      </details>
    </div>
  </header>`
}

exports["Identificacao"]=Identificacao;
exports["Topbar"]=Topbar;

},
"components/Sidebar.js":function(require,exports){
const { html, view }=require("view.js");
const { Identificacao }=require("components/Topbar.js");
const { confirmarAcao }=require("components/common/Common.js");
const {
  BarChartIcon, ClipboardListIcon, DatabaseIcon, HomeIcon, LandmarkIcon, MapPinIcon, SymbolIcon, UsersIcon,
}=require("components/common/Icons.js");
const logo = new URL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAGV0AABBzCAYAAABIsmgFAAAACXBIWXMAAC4jAAAuIwF4pT92AAAgAElEQVR4nOzdAQ0AIADDMMC/56NjSWthAna3HQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICKpxQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmmKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECK6QoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQYroCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApJiuAAAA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AAAAAAAAAKAoQlcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoghdAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIoidAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoitAVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoChCVwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICiCF0BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiiJ0BQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACiK0BUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgKEJXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgKIIXQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACKInQFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKIrQFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAoQlcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoghdAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIoidAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoitAVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoChCVwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICiCF0BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiiJ0BQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACiK0BUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgKEJXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgKIIXQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACKInQFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKIrQFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAoQlcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoghdAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIoidAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoitAVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoChCVwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICiCF0BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAiiJ0BQAAAAAAAAAAAAAAAAAAAAD+x94dkAAAAAAI+v+6HYEeEQAAAAAAAACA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', document.baseURI).href

function Sidebar({ mode, navigate, goList, isResearch, canField, canIndicators, canCommunity, navPesquisaAtiva,
  devCtx, menuAberto, fecharMenu, onLogout }) {
  const links = [
    ['dashboard', 'Painel geral', HomeIcon, isResearch],
    ['list', 'Pesquisas', ClipboardListIcon, isResearch],
    ['campo', 'Coleta em campo', MapPinIcon, canField],
    ['comunitarios', 'Dados comunitários', UsersIcon, canCommunity],
    ['indicadores', 'Indicadores', BarChartIcon, canIndicators],
    ['bases', 'Bases de dados', DatabaseIcon, isResearch],
    ['fontes', 'Fontes oficiais', LandmarkIcon, canIndicators],
  ]
  return html`<aside id="module-sidebar" class="${'sidebar' + (menuAberto ? ' is-open' : '')}" aria-label="Módulo 4">
    <div class="sidebar-brand">
      <img src="${logo}" class="brand-logo" alt="SISTID">
      <button id="module-menu-close" type="button" class="sistid-icon-button mobile-menu" aria-label="Fechar menu"
        onClick="${fecharMenu}">${view(SymbolIcon, { name: 'close', size: 24 })}</button>
    </div>
    ${view(Identificacao, { contexto: devCtx })}
    <nav class="sidebar-section" aria-label="Pesquisa e dados">
      ${links.filter(link => link[3]).map(([id, name, icon]) => {
        const current = mode === id
        const ancestor = id === 'list' && navPesquisaAtiva && !current
        return html`<a href="${'#' + id}" key="${id}" class="${'nav-button' + (current ? ' active' : ancestor ? ' ancestor' : '')}"
          aria-current="${current ? 'page' : null}"
          onClick="${event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            fecharMenu()
            if (id === 'list') goList()
            else navigate(id)
          }}">
          ${view(icon, { size: 20 })}${name}
        </a>`
      })}
    </nav>
    ${onLogout && html`<footer class="sidebar-bottom">
      <button type="button" class="nav-button" onClick="${async () => {
        if (await confirmarAcao('Sair da conta? Salve qualquer edição em andamento. O acesso offline precisará ser preparado novamente.')) onLogout()
      }}">
        ${view(SymbolIcon, { name: 'logout' })} Sair da conta
      </button>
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