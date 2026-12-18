import { html, view } from '../view.js'

const perfis = {
  pesquisador: 'Pesquisador', tecnico: 'Técnico de campo', lideranca: 'Liderança comunitária',
  gestor_funai: 'Gestor FUNAI', administrador: 'Administrador',
}

// The same icon paths used by the shared institutional menu.
export function ShellIcon({ name }) {
  return html`<svg class="si-standard-icon" viewBox="0 0 24 24" width="20" height="20"
    fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false"><path d="${window.SISTID_PORTAL.shellPath(name)}"></path></svg>`
}

export function Identificacao({ contexto, compacta = false }) {
  const nome = contexto.nome || contexto.user
  const perfil = perfis[contexto.perfil]
  const iniciais = nome?.match(/[\p{L}\p{N}]+/gu)?.slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
  return html`<span class="${'sistid-profile ' + (compacta ? 'compactable' : 'si-mini-profile')}">
    <span class="${'sistid-avatar ' + (compacta ? 'si-avatar' : 'si-mini-avatar')}" aria-hidden="true">${iniciais}</span>
    <span class="${'sistid-profile-text ' + (compacta ? 'si-profile-identity' : 'si-mini-identity')}"><strong>${nome}</strong><small>${perfil}</small></span>
  </span>`
}

export function Topbar({ devCtx, setProfile, setScope, localizacao, menuAberto, abrirMenu }) {
  const portal=window.SISTID_PORTAL
  const teste = devCtx.modo === 'development' || (devCtx.modo === 'demo' && (portal.admin||portal.coordinator))
  const escape = event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false
      event.currentTarget.querySelector('summary').focus()
    }
  }
  return html`<header class="topbar">
    <button id="module-menu-open" class="sistid-icon-button mobile-menu si-icon-button si-hamburger" type="button"
      aria-label="Abrir menu" aria-controls="module-sidebar" aria-expanded="${menuAberto}"
      onClick="${abrirMenu}">${view(ShellIcon, { name: 'menu' })}</button>
    <div class="topbar-identity si-location" aria-label="Localização">
      ${localizacao.map((parte, index) => html`
        ${index > 0 && html`<span class="si-separator" aria-hidden="true">·</span>`}
        <span class="${index === localizacao.length - 1 ? 'topbar-current si-standard-current' : ''}">${parte}</span>`)}
    </div>
    <div class="topbar-right si-actions">
      <button type="button" id="sistid-module-switch" class="si-icon-button" title="Módulos do SISTID" aria-label="Módulos do SISTID"
        onClick="${portal.openPicker}">${view(ShellIcon,{name:'apps'})}</button>
      <details class="si-standard-notifications" onKeydown="${escape}">
        <summary class="si-icon-button si-bell" aria-label="Notificações">${view(ShellIcon,{name:'notifications'})}</summary>
        <div class="si-profile-menu"><div class="si-profile-heading">Notificações</div><p class="si-notification-empty">Não há notificações neste módulo.</p></div>
      </details>
      <details class="${'sistid-profile-options si-profile-switcher' + (teste ? ' test-session' : '')}" onKeydown="${escape}">
        <summary class="si-profile-button" aria-label="Alternar perfil">
          ${view(Identificacao, { contexto: devCtx, compacta: true })}
          <span class="si-more">${view(ShellIcon, { name: 'more_vert' })}</span>
        </summary>
        <div class="sistid-profile-popover si-profile-menu">
          ${teste ? html`<div class="si-profile-heading">Selecionar perfil</div>
            ${Object.entries(perfis).filter(([id])=>portal.canRole(id)).map(([id,label])=>html`
              <button type="button" data-role="${id}" role="menuitemradio" aria-checked="${devCtx.perfil===id}"
                onClick="${e=>{setProfile(id);e.currentTarget.closest('details').open=false}}">${label}</button>`)}
            <label>Território de teste<input value="${devCtx.territorio}"
              onBlur="${e => { if (e.target.value !== devCtx.territorio) setScope({ territorio: e.target.value }) }}"></label>
            <label>Equipe de teste<input value="${devCtx.equipe}"
              onBlur="${e => { if (e.target.value !== devCtx.equipe) setScope({ equipe: e.target.value }) }}"></label>
            <small>Use dados fictícios nesta sessão.</small>` : html`
              <div class="si-profile-heading">Perfil atual</div>
              ${view(Identificacao, { contexto: devCtx })}
              ${devCtx.territorio && html`<p>${devCtx.territorio}</p>`}`}
        </div>
      </details>
    </div>
  </header>`
}
