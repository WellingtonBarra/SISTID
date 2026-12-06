import { html, view } from '../../view.js'
import { CloseIcon } from '../common/Icons.js'
import { nomeTipo } from './PerguntaEditor.js'

const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')

export function PesquisaVariaveis({ origens, pesquisaId, carregando, erro, atualizar, onSave, onCancel, busy }) {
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
