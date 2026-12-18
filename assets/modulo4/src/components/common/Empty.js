import { html, view } from '../../view.js'
import { SymbolIcon } from './Icons.js'

export function Empty({ title, description, action, icon = 'description' }) {
  return html`<div class="empty">
    <div class="empty-icon">${view(SymbolIcon, { name: icon, size: 28 })}</div>
    <strong>${title}</strong>
    ${description && html`<p>${description}</p>`}
    ${action}
  </div>`
}
