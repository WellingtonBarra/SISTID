import { html, view } from '../../view.js'
import { SymbolIcon } from './Icons.js'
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

export function Status({ status }) {
  const chave = String(status || '').toUpperCase()
  const icon = statusIcon[chave]
  return html`<span class="${`pill pill-${chave.toLowerCase()}`}">
      ${icon ? view(SymbolIcon, { name: icon, size: 14 }) : html`<span class="dot" aria-hidden="true"></span>`}
      ${statusNome[chave] || status}
    </span>`
}
