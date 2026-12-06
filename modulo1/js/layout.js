(() => {
const root=document.getElementById('app-root');
root.innerHTML = `
<div id="sistid-shell">
  <aside id="sistid-sidebar" aria-label="Navegação institucional">
    <div class="si-brand">
      <button class="si-close" type="button" aria-label="Fechar menu"><span class="si-symbol" aria-hidden="true">close</span></button>
      <img class="si-logo" src="../../assets/logoregular.png" alt="SISTID — Sistema de Inteligência Socioterritorial das Terras Indígenas Desintrusadas">
    </div>
    <div class="si-mini-profile"><span class="si-mini-avatar" aria-hidden="true" id="si-side-avatar"></span><div class="si-mini-identity"><strong id="si-side-name"></strong><small id="si-side-role"></small></div></div>
    <nav class="si-nav" id="si-nav" aria-label="Menu principal"></nav>
    <div class="si-bottom">
      <button class="si-nav-item" id="si-logout" type="button"><span class="si-symbol si-nav-icon" aria-hidden="true">logout</span><span class="si-nav-label">Sair da conta</span></button>
      <p id="si-footer"></p>
    </div>
  </aside>
  <button id="si-scrim" type="button" aria-label="Fechar menu lateral" hidden></button>
  <div class="si-workspace">
    <header id="sistid-header">
      <button class="si-icon-button si-hamburger" id="si-menu-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="sistid-sidebar"><span class="si-symbol" aria-hidden="true">menu</span></button>
      <div class="si-location"><span id="si-module"></span><span class="si-separator" aria-hidden="true">·</span><strong id="si-page"></strong></div>
      <div class="si-actions">
        <button class="si-icon-button si-bell" id="si-notifications" type="button" aria-label="Notificações"><span class="si-symbol" aria-hidden="true">notifications</span></button>
        <div class="si-profile-switcher">
          <button class="si-profile-button" id="si-profile-button" type="button" aria-label="Alternar perfil" aria-haspopup="menu" aria-expanded="false" aria-controls="si-profile-menu">
            <span class="si-avatar" id="si-avatar" aria-hidden="true"></span><span class="si-profile-identity"><strong id="si-name"></strong><small id="si-role"></small></span><span class="si-symbol si-more" aria-hidden="true">more_vert</span>
          </button>
          <div class="si-profile-menu" id="si-profile-menu" role="menu" aria-label="Selecionar perfil" hidden><div class="si-profile-heading" aria-hidden="true">Selecionar perfil</div><div id="si-profile-options"></div></div>
        </div>
      </div>
    </header>
    <main id="sistid-content" aria-label="Área de conteúdo do módulo" tabindex="-1"><div class="content" id="contentMount"></div></main>
  </div>
</div>
        <div class="modal-backdrop" id="modalBackdrop" aria-hidden="true">
            <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
                <div class="modal-head"><h2 id="modalTitle">Novo registro</h2><button class="close" id="closeModal" type="button" aria-label="Voltar"><span class="si-symbol" aria-hidden="true">arrow_back</span> Voltar</button></div>
                <form class="modal-form" id="recordForm">
                    <div class="form-grid" id="formFields"></div>
                    <div class="modal-actions"><button class="btn" id="cancelModal" type="button">Cancelar</button><button class="btn btn-primary" type="submit">Salvar registro</button></div>
                </form>
            </div>
        </div>
        <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;
document.getElementById('contentMount').append(document.getElementById('page-template').content.cloneNode(true));
const footer=document.querySelector('.footer-note');
if(footer)footer.remove();
window.SISTID.currentPage=document.body.dataset.page;
})();
