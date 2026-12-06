import { html, view } from '../../view.js'
import { pesquisasAPI as api } from '../../api.js'
import { RecordActions, confirmarAcao } from '../common/Common.js'

export function PesquisaActions({ pesquisa, onOpen, acao, onDelete, busy }) {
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
