import { Button, CatalogBack, PageHeading, RecordActions, confirmarAcao, focusCatalogDetail } from '../common/Common.js'
import { html, view } from '../../view.js'
import { moduloAPI, getContext, request } from '../../api.js'
import { exportarCSV } from '../../utils/export.js'
import { listarCatalogo } from '../../utils/catalogo.js'
import { CloseIcon, DownloadIcon, EditIcon, PlusIcon, RefreshIcon, SymbolIcon, TrashIcon } from '../common/Icons.js'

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

export function IndicadoresView({ notify, version }) {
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
