import { html, view } from '../view.js'
import { Identificacao, ShellIcon } from './Topbar.js'
import { confirmarAcao } from './common/Common.js'

export function Sidebar({ mode, navigate, goList, isResearch, canField, canIndicators, canCommunity, navPesquisaAtiva,
  devCtx, menuAberto, fecharMenu, onLogout }) {
  const portal=window.SISTID_PORTAL
  const links = [
    ['dashboard', 'Painel geral', isResearch],
    ['list', 'Pesquisas', isResearch],
    ['campo', 'Coleta em campo', canField],
    ['comunitarios', 'Dados comunitários', canCommunity],
    ['indicadores', 'Indicadores', canIndicators],
    ['bases', 'Bases de dados', isResearch],
    ['fontes', 'Fontes oficiais', canIndicators],
  ]
  return html`<aside id="module-sidebar" class="${'sidebar' + (menuAberto ? ' is-open' : '')}" aria-label="Navegação institucional">
    <div class="sidebar-brand si-brand">
      <button id="module-menu-close" type="button" class="sistid-icon-button mobile-menu si-close" aria-label="Fechar menu"
        onClick="${fecharMenu}">${view(ShellIcon, { name: 'close' })}</button>
      <img src="${portal.logoURL}" class="brand-logo si-logo" alt="SISTID — Sistema de Inteligência Socioterritorial das Terras Indígenas Desintrusadas">
    </div>
    ${view(Identificacao, { contexto: devCtx })}
    <nav class="sidebar-section si-nav sistid-standard-nav" aria-label="Menu principal do SISTID">
      <button type="button" class="si-nav-item si-standard-row" disabled="${!portal.has(1)}" onClick="${portal.catalogue}">${view(ShellIcon,{name:'space_dashboard'})}<span class="si-nav-label">Painel Principal</span></button>
      ${portal.modules.map(item=>item.id===4?html`
        <details class="si-standard-group" open key="m4">
          <summary class="si-nav-item si-standard-row si-ancestor">${view(ShellIcon,{name:item.icon})}<span class="si-nav-label">${item.label}</span><span class="si-standard-chevron">${view(ShellIcon,{name:'expand_more'})}</span></summary>
          <div class="si-standard-submenu">
            ${links.filter(link=>link[2]).map(([id,name])=>{
              const current=mode===id
              const ancestor=id==='list'&&navPesquisaAtiva&&!current
              return html`<a href="${'#'+id}" key="${id}" class="${'nav-button si-nav-item si-standard-row'+(ancestor?' si-ancestor':'')}" aria-current="${current?'page':null}"
                onClick="${event=>{
                  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
                  event.preventDefault();fecharMenu();if(id==='list')goList();else navigate(id)
                }}"><span class="si-nav-label">${name}</span></a>`
            })}
          </div>
        </details>`:html`<button type="button" key="${item.id}" class="si-nav-item si-standard-row" disabled="${!item.allowed}" onClick="${()=>portal.open(item.id)}">${view(ShellIcon,{name:item.icon})}<span class="si-nav-label">${item.label}</span></button>`)}
    </nav>
    ${onLogout && html`<footer class="sidebar-bottom si-bottom">
      <button type="button" class="nav-button si-nav-item" onClick="${async () => {
        if (await confirmarAcao('Sair da conta? Salve qualquer edição em andamento. O acesso offline precisará ser preparado novamente.')) onLogout()
      }}">${view(ShellIcon, { name: 'logout' })}<span class="si-nav-label">Sair da conta</span></button>
      <p class="si-standard-footer">SISTID · Pesquisa e Dados</p>
    </footer>`}
  </aside>`
}
