import { html, view } from '../view.js'
import { Identificacao } from './Topbar.js'
import { confirmarAcao } from './common/Common.js'
import {
  BarChartIcon, ClipboardListIcon, DatabaseIcon, HomeIcon, LandmarkIcon, MapPinIcon, SymbolIcon, UsersIcon,
} from './common/Icons.js'

const logo = new URL('../../../assets/logoregular.png', import.meta.url).href

export function Sidebar({ mode, navigate, goList, isResearch, canField, canIndicators, canCommunity, navPesquisaAtiva,
  devCtx, menuAberto, fecharMenu, onLogout }) {
  const links = [
    ['dashboard', 'Painel geral', HomeIcon, isResearch],
    ['list', 'Pesquisas', ClipboardListIcon, isResearch],
    ['campo', 'Coleta em campo', MapPinIcon, canField],
    ['comunitarios', 'Dados comunitários', UsersIcon, canCommunity],
    ['indicadores', 'Indicadores', BarChartIcon, canIndicators],
    ['bases', 'Bases de dados', DatabaseIcon, isResearch],
    ['fontes', 'Fontes oficiais', LandmarkIcon, canIndicators],
  ]
  return html`<aside id="module-sidebar" class="${'sidebar' + (menuAberto ? ' is-open' : '')}" aria-label="Módulo 4">
    <div class="sidebar-brand">
      <img src="${logo}" class="brand-logo" alt="SISTID">
      <button id="module-menu-close" type="button" class="sistid-icon-button mobile-menu" aria-label="Fechar menu"
        onClick="${fecharMenu}">${view(SymbolIcon, { name: 'close', size: 24 })}</button>
    </div>
    ${view(Identificacao, { contexto: devCtx })}
    <nav class="sidebar-section" aria-label="Pesquisa e dados">
      ${links.filter(link => link[3]).map(([id, name, icon]) => {
        const current = mode === id
        const ancestor = id === 'list' && navPesquisaAtiva && !current
        return html`<a href="${'#' + id}" key="${id}" class="${'nav-button' + (current ? ' active' : ancestor ? ' ancestor' : '')}"
          aria-current="${current ? 'page' : null}"
          onClick="${event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            fecharMenu()
            if (id === 'list') goList()
            else navigate(id)
          }}">
          ${view(icon, { size: 20 })}${name}
        </a>`
      })}
    </nav>
    ${onLogout && html`<footer class="sidebar-bottom">
      <button type="button" class="nav-button" onClick="${async () => {
        if (await confirmarAcao('Sair da conta? Salve qualquer edição em andamento. O acesso offline precisará ser preparado novamente.')) onLogout()
      }}">
        ${view(SymbolIcon, { name: 'logout' })} Sair da conta
      </button>
    </footer>`}
  </aside>`
}
