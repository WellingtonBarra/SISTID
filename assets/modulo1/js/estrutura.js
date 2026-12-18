(() => {
  'use strict';
  const data = window.SISTID_DADOS; if (!data) return;
  const $ = id => document.getElementById(id);
  const mobile = matchMedia('(max-width:800px)');
  const sidebar = $('sistid-sidebar'), header = $('sistid-header'), content = $('sistid-content');
  const toggle = $('si-menu-toggle'), scrim = $('si-scrim');
  const profileButton = $('si-profile-button'), profileMenu = $('si-profile-menu');
  let perfil = data.perfilInicial, rota = data.rotaInicial;
  const expanded = new Set();
  const allow = item => !item.perfis || item.perfis.includes(perfil);
  function tree(items) { return items.filter(allow).map(item => item.filhos ? {...item, filhos:tree(item.filhos)} : item).filter(item => !item.filhos || item.filhos.length); }
  function path(items,id) { for(const item of items){ if(!item.filhos && item.id === id) return [item]; if(item.filhos){const p=path(item.filhos,id);if(p)return [item,...p];}} return null; }
  function first(items){ for(const item of items){if(!item.filhos)return item.id; const id=first(item.filhos);if(id)return id;} return null; }
  function icon(name,cls=''){const span=document.createElement('span');span.className='si-symbol '+cls;span.setAttribute('aria-hidden','true');span.textContent=name;return span;}
  function renderNav(){
    const items=tree(data.navegacao), active=path(items,rota)||[];
    $('si-nav').replaceChildren();
    function append(items,host){for(const item of items){
      const button=document.createElement('button');button.type='button';button.className='si-nav-item';button.dataset.route=item.id;
      if(item.icone)button.append(icon(item.icone,'si-nav-icon'));
      const label=document.createElement('span');label.className='si-nav-label';label.textContent=item.rotulo;button.append(label);host.append(button);
      if(item.filhos){
        if(active.some(a=>a.id===item.id))button.classList.add('si-ancestor');
        const sub=document.createElement('div');sub.className='si-submenu';sub.id='si-group-'+item.id;sub.hidden=!expanded.has(item.id);
        button.setAttribute('aria-expanded',String(!sub.hidden));button.setAttribute('aria-controls',sub.id);button.append(icon('expand_more','si-chevron'));
        button.onclick=()=>{const open=sub.hidden;sub.hidden=!open;button.setAttribute('aria-expanded',String(open));if(open)expanded.add(item.id);else expanded.delete(item.id);};
        host.append(sub);append(item.filhos,sub);
      } else {
        if(item.id===rota)button.setAttribute('aria-current','page');
        button.onclick=()=>{if(item.id!==rota)location.href=item.id+'.html';else setMobile(false);};
      }
    }}
    append(items,$('si-nav'));
  }
  function renderProfile(){
    const p=data.perfis.find(x=>x.id===perfil);
    for(const [id,value] of [['si-avatar',p.iniciais],['si-side-avatar',p.iniciais],['si-name',p.nome],['si-side-name',p.nome],['si-role',p.funcao],['si-side-role',p.funcao]])$(id).textContent=value;
    profileButton.setAttribute('aria-label','Alternar perfil. Perfil atual: '+p.rotulo);
    $('si-profile-options').replaceChildren();
    for(const opt of data.perfis){const b=document.createElement('button');b.type='button';b.dataset.role=opt.id;b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(opt.id===perfil));b.textContent=opt.rotulo;b.onclick=()=>{if(opt.id===perfil){closeProfile(true);return;} const S=window.SISTID,p=S.getCurrentProfile(); if(!S.getRoleKeys(p).includes(opt.id)||!S.findRole(opt.id))return; p.roleKeys=S.getRoleKeys(p);p.roleKey=opt.id;p.role=S.findRole(opt.id).label;sessionStorage.setItem('sistidDemoProfile',JSON.stringify(p));location.reload();};$('si-profile-options').append(b);}
  }
  function updateRoute(){
    let requested=document.body.dataset.page;
    const items=tree(data.navegacao);
    rota=path(items,requested)?requested:path(items,data.rotaInicial)?data.rotaInicial:first(items);
    const active=path(items,rota)||[];for(const a of active.slice(0,-1))expanded.add(a.id);
    $('si-module').textContent=data.modulo;
    $('si-page').textContent=active.at(-1)?.rotulo||'';
    renderNav();window.dispatchEvent(new CustomEvent('sistid:rota',{detail:{rota}}));
  }
  function closeProfile(focus=false){profileMenu.hidden=true;profileButton.setAttribute('aria-expanded','false');if(focus)profileButton.focus();}
  function openProfile(){profileMenu.hidden=false;profileButton.setAttribute('aria-expanded','true');(profileMenu.querySelector('[aria-checked=true]')||profileMenu.querySelector('button'))?.focus();}
  function setMobile(open,restore=true){
    const show=mobile.matches&&open;sidebar.classList.toggle('si-open',show);scrim.hidden=!show;toggle.setAttribute('aria-expanded',String(show));
    sidebar.inert=mobile.matches&&!show;header.inert=show;content.inert=show;
    if(show){closeProfile();sidebar.querySelector('.si-close').focus();}else if(mobile.matches&&restore)toggle.focus();
  }
  profileButton.onclick=()=>profileMenu.hidden?openProfile():closeProfile(true);
  profileButton.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openProfile();}});
  profileMenu.addEventListener('keydown',e=>{const buttons=[...profileMenu.querySelectorAll('button')];const i=buttons.indexOf(document.activeElement);let j;if(e.key==='ArrowDown')j=(i+1)%buttons.length;else if(e.key==='ArrowUp')j=(i-1+buttons.length)%buttons.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=buttons.length-1;else if(e.key==='Tab'){closeProfile();return;}else return;e.preventDefault();buttons[j]?.focus();});
  document.addEventListener('click',e=>{if(!e.target.closest('.si-profile-switcher'))closeProfile();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!profileMenu.hidden)closeProfile(true);else if(sidebar.classList.contains('si-open'))setMobile(false);}if(e.key==='Tab'&&sidebar.classList.contains('si-open')){const controls=[...sidebar.querySelectorAll('button')].filter(b=>b.getClientRects().length);if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0]?.focus();}}});
  toggle.onclick=()=>setMobile(true);scrim.onclick=()=>setMobile(false);sidebar.querySelector('.si-close').onclick=()=>setMobile(false);mobile.addEventListener('change',()=>setMobile(false,false));
  window.addEventListener('hashchange',()=>{updateRoute();if(mobile.matches)setMobile(false);});
  $('si-notifications').onclick=()=>window.dispatchEvent(new CustomEvent('sistid:notificacoes'));
  $('si-logout').onclick=()=>window.dispatchEvent(new CustomEvent('sistid:logout'));
  window.addEventListener('sistid:notificacoes',()=>window.SISTID.toast('Este protótipo não possui serviço de notificações integrado.')); 
  window.addEventListener('sistid:logout',()=>{sessionStorage.removeItem('sistidDemoAuthenticated');sessionStorage.removeItem('sistidDemoProfile');sessionStorage.removeItem('sistidAllowedModules');if(new URLSearchParams(location.search).get('sistid')==='1')parent.postMessage({sistidIntegration:'logout'},'*');else location.href='../../../index.html';});
  $('si-footer').textContent=data.rodape;renderProfile();updateRoute();setMobile(false,false);
})();
