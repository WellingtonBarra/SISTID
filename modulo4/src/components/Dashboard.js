import { html, view } from '../view.js'
import { Status } from './common/Status.js'
import { Button, PageHeading } from './common/Common.js'
import { exportarCSV } from '../utils/export.js'
import { DownloadIcon, PlusIcon, SymbolIcon } from './common/Icons.js'

const etapas = [
  [undefined, 'Total de pesquisas'],
  ['RASCUNHO', 'Rascunhos'],
  ['EM_CAMPO', 'Em campo'],
  ['EM_VALIDACAO', 'Em validação'],
  ['CONCLUIDA', 'Concluídas'],
  ['ARQUIVADA', 'Arquivadas'],
]

const listarTerritorios = p => [...new Set([p.territorio_id, ...(p.territorios || [])])].join(', ')

export function Dashboard({ pesquisas, generalSummary, loading, busy, setMode, goList, navigate, open, erro, tentar }) {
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
