import { Button, PageHeading, RecordActions, confirmarAcao } from '../common/Common.js'
import { html, view } from '../../view.js'
import { moduloAPI, getContext, request } from '../../api.js'
import { Empty } from '../common/Empty.js'
import { AgendaFonte } from './AgendaFonte.js'
import {
  PlusIcon,
  CloseIcon,
  TrashIcon,
  RefreshIcon,
  CheckIcon,
} from '../common/Icons.js'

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

export function FontesView({ notify, version }) {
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
