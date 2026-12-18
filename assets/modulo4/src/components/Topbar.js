import { html, view } from '../view.js'
import { SymbolIcon } from './common/Icons.js'

const perfis = {
  pesquisador: 'Pesquisador', tecnico: 'Técnico de campo', lideranca: 'Liderança comunitária',
  gestor_funai: 'Gestor FUNAI', administrador: 'Administrador',
}

export function Identificacao({ contexto, compacta = false }) {
  const nome = contexto.nome || contexto.user
  const perfil = perfis[contexto.perfil]
  const iniciais = nome?.match(/[\p{L}\p{N}]+/gu)?.slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
  return html`<div class="${'sistid-profile' + (compacta ? ' compactable' : '')}">
    <span class="sistid-avatar" aria-hidden="true">${iniciais}</span>
    <div class="sistid-profile-text"><strong>${nome}</strong><small>${perfil}</small></div>
  </div>`
}

export function Topbar({ devCtx, setProfile, setScope, localizacao, menuAberto, abrirMenu }) {
  const teste = devCtx.modo === 'development' || (devCtx.modo === 'demo' && window.SISTID_PORTAL.admin)
  return html`<header class="topbar">
    <button id="module-menu-open" class="sistid-icon-button mobile-menu" type="button"
      aria-label="Abrir menu" aria-controls="module-sidebar" aria-expanded="${menuAberto}"
      onClick="${abrirMenu}">${view(SymbolIcon, { name: 'menu', size: 24 })}</button>
    <div class="topbar-identity" aria-label="Localização">
      ${localizacao.map((parte, index) => html`
        ${index > 0 && html`<span aria-hidden="true">·</span>`}
        <span class="${index === localizacao.length - 1 ? 'topbar-current' : ''}">${parte}</span>`)}
    </div>
    <div class="topbar-right">
      ${view(Identificacao, { contexto: devCtx, compacta: true })}
      <details class="${'sistid-profile-options' + (teste ? ' test-session' : '')}" onKeydown="${event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary').focus()
        }
      }}">
        <summary class="sistid-icon-button" aria-label="${teste ? 'Sessão de teste · Opções do perfil' : 'Opções do perfil'}">
          ${view(SymbolIcon, { name: 'more_vert', size: 24 })}
        </summary>
        <div class="sistid-profile-popover">
          ${teste ? html`<p>Sessão de teste</p>
            <label>Perfil de teste<select value="${devCtx.perfil}" onChange="${e => setProfile(e.target.value)}">
              ${Object.entries(perfis).map(([id, label]) => html`<option value="${id}">${label}</option>`)}
            </select></label>
            <label>Território de teste<input value="${devCtx.territorio}"
              onBlur="${e => { if (e.target.value !== devCtx.territorio) setScope({ territorio: e.target.value }) }}"></label>
            <label>Equipe de teste<input value="${devCtx.equipe}"
              onBlur="${e => { if (e.target.value !== devCtx.equipe) setScope({ equipe: e.target.value }) }}"></label>
            <small>Use dados fictícios nesta sessão.</small>` : html`
              ${view(Identificacao, { contexto: devCtx })}
              ${devCtx.territorio && html`<p>${devCtx.territorio}</p>`}`}
        </div>
      </details>
    </div>
  </header>`
}
