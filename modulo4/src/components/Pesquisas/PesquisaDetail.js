import { PesquisaActions } from './PesquisaActions.js'
import { html, view } from '../../view.js'
import { Status } from '../common/Status.js'
import { Empty } from '../common/Empty.js'
import { IconButton, confirmarAcao } from '../common/Common.js'
import { PerguntaEditor, nomeTipo } from './PerguntaEditor.js'
import { PesquisaResultados } from './PesquisaResultados.js'
import { PesquisaVariaveis } from './PesquisaVariaveis.js'
import { pesquisasAPI as api, request } from '../../api.js'
import { exportarCSV } from '../../utils/export.js'
import {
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
} from '../common/Icons.js'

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

export function PesquisaDetail({ pesquisa, origens, carregandoOrigens, erroOrigens, atualizarOrigens, onBack, onEdit, onDelete, acao, busy, version }) {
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
