import { html, view } from '../../view.js'
import { Status } from '../common/Status.js'
import { Empty } from '../common/Empty.js'
import { Button, PageHeading } from '../common/Common.js'
import { exportarCSV } from '../../utils/export.js'
import { CloseIcon, DownloadIcon, PlusIcon, RefreshIcon, SearchIcon } from '../common/Icons.js'
import { PesquisaActions } from './PesquisaActions.js'

const dataBR = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—')

export function PesquisaList({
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
