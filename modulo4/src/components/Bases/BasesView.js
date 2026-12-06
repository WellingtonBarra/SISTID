import { Button, CatalogBack, PageHeading, RecordActions, confirmarAcao, focusCatalogDetail } from '../common/Common.js'
import { html, view } from '../../view.js'
import { moduloAPI, request } from '../../api.js'
import { ImportacaoForm } from './ImportacaoForm.js'
import { listarCatalogo } from '../../utils/catalogo.js'
import { DownloadIcon, PlusIcon, RefreshIcon, SymbolIcon, TrashIcon } from '../common/Icons.js'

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

export function BasesView({ notify, version }) {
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
