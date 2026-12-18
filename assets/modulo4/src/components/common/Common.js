import { html, view } from '../../view.js'
import { ArrowLeftIcon, CloseIcon, SymbolIcon } from './Icons.js'

export function Button({ children, icon, secondary = false, variant = secondary ? 'secondary' : 'primary', type = 'button', ...attributes }) {
  return html`<button type="${type}" class="${'btn ' + variant}" data-bind-button="${attributes}">
    ${icon && view(icon)}${children}
  </button>`
}

export function PageHeading({ title, description, action }) {
  return html`<header class="page-heading">
    <div><h1>${title}</h1><p>${description}</p></div>
    ${action && html`<div class="heading-actions">${action}</div>`}
  </header>`
}

export function focusCatalogDetail(id) {
  const heading = document.getElementById(id)
  if (heading && getComputedStyle(heading.closest('.mod-grid')).gridTemplateColumns.split(' ').length === 1) {
    heading.focus({ preventScroll: true })
    heading.closest('.mod-details').scrollIntoView({ block: 'start' })
  }
}

export function CatalogBack() {
  return html`<button type="button" class="btn ghost catalog-back" onClick="${event => {
    const grid = event.currentTarget.closest('.mod-grid')
    const destination = grid.querySelector('.mod-list-item.chosen') || grid.querySelector('.mod-list')
    destination.focus()
  }}">${view(ArrowLeftIcon)} Voltar à lista</button>`
}

let recordActionsCount = 0

export function RecordActions({ label, children }) {
  const [id] = this.state('id', () => `record-actions-${++recordActionsCount}`)
  const [placement, setPlacement] = this.state('placement', null)

  this.effect('viewport', () => {
    if (!placement) return
    const close = (event) => {
      if (event.target !== placement.menu) placement.menu.hidePopover()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [placement])

  return html`<div class="record-actions">
    <button type="button" class="sistid-icon-button record-actions-trigger"
      aria-label="${label}" aria-expanded="${Boolean(placement)}" popovertarget="${id}">
      ${view(SymbolIcon, { name: 'more_vert', size: 24 })}
    </button>
    <div id="${id}" class="record-actions-items" popover="auto" style="${placement?.style}"
      onToggle="${event => {
        if (event.newState === 'closed') {
          setPlacement(null)
          return
        }
        const menu = event.currentTarget
        const trigger = menu.previousElementSibling.getBoundingClientRect()
        const { width, height } = menu.getBoundingClientRect()
        const edge = 8
        const gap = 4
        const viewport = document.documentElement
        const below = trigger.bottom + gap
        const above = trigger.top - gap - height
        const top = below + height <= viewport.clientHeight - edge ? below : above
        setPlacement({ menu, style: {
          top: Math.max(edge, Math.min(top, viewport.clientHeight - height - edge)),
          left: Math.max(edge, Math.min(trigger.right - width, viewport.clientWidth - width - edge)),
        } })
      }}"
      onClick="${event => {
        const menu = event.currentTarget
        if (event.target.closest('button') && menu.matches(':popover-open')) {
          menu.hidePopover()
          menu.previousElementSibling.focus({ preventScroll: true })
        }
      }}">${children}</div>
  </div>`
}
export function Field({ label, required, hint, error, errorId, children }) {
  return html`<label class="field">
      <span class="field-label">
        ${label}
        ${required && html`<span class="required"> *</span>`}
      </span>
      ${children}
      ${hint && html`<small>${hint}</small>`}
      ${error && html`<small class="field-error" id="${errorId}">${error}</small>`}
    </label>`
}

export function IconButton({ children, title, onClick, disabled }) {
  return html`<button
      type="button"
      class="icon-button"
      title="${title}"
      aria-label="${title}"
      onClick="${onClick}"
      disabled="${disabled}"
    >
      ${children}
    </button>`
}

export function Toast({ toast, onClose }) {
  if (!toast) return null
  return html`<div class="toast" role="${toast.isError ? 'alert' : 'status'}">
    <div class="toast-header">
      <strong>${toast.isError ? 'Não foi possível concluir' : 'Mensagem do sistema'}</strong>
      <button class="sistid-icon-button" type="button" onClick="${onClose}" aria-label="Fechar mensagem">
        ${view(CloseIcon, { size: 20 })}
      </button>
    </div>
    <p>${toast.message}</p>
  </div>`
}

export function confirmarAcao(mensagem, { confirmar = 'Confirmar' } = {}) {
  const dialogo = document.getElementById('sistid-confirmation')
  if (dialogo.open) return Promise.resolve(false)
  dialogo.returnValue = 'cancel'
  document.getElementById('confirmation-message').textContent = mensagem
  dialogo.querySelector('[value="confirm"]').textContent = confirmar
  return new Promise(resolve => {
    dialogo.addEventListener('close', () => resolve(dialogo.returnValue === 'confirm'), { once: true })
    dialogo.showModal()
  })
}
