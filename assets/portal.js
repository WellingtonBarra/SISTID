/* Sessão e navegação comuns ao protótipo estático integrado. */
(() => {
  'use strict';
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const moduleId = Number(script.dataset.module);
  const names = ['Governança','Etnozoneamento','Formação','Pesquisa e Dados','Monitoramento','Comunicação','Gestão Documental','Laboratório Territorial'];
  const glyphs=['account_balance','eco','school','science','monitoring','forum','folder_open','satellite_alt'];
  const iconPaths={
 home:'M3 10 12 3l9 7v10h-6v-6H9v6H3z',map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',account_balance:'M3 9h18L12 3 3 9ZM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',layers:'m12 3 10 6-10 6L2 9 10-6Zm-10 9 10 6 10-6M2 15l10 6 10-6',school:'M2 10l10-6 10 6-10 6-10-6Zm4 3v5l6 3 6-3v-5m4-3v7',monitoring:'M3 3v18h18M6 15l5-5 4 4 6-7m-5 0h5v5',campaign:'M3 9h5l12-5v16L8 15H3zM7 15l2 6h3l-2-5',folder_open:'M3 6h7l2 2h9v3H7l-4 9h15l4-9M3 6v14',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM10 3h4l.7 2.4 2 .9 2.3-1.1 2 3.5-1.7 1.8v3l1.7 1.8-2 3.5-2.3-1.1-2 .9L14 21h-4l-.7-2.4-2-.9L5 18.8l-2-3.5 1.7-1.8v-3L3 8.7l2-3.5 2.3 1.1 2-.9L10 3Z',search:'M15.5 15.5 21 21M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z',expand_more:'m6 9 6 6 6-6',expand_less:'m6 15 6-6 6 6',menu:'M4 6h16M4 12h16M4 18h16',close:'m6 6 12 12M18 6 6 18',notifications:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3a2 2 0 0 0 4 0',logout:'M10 4H4v16h6m3-12 4 4-4 4m-5-4h13',add:'M12 5v14M5 12h14',arrow_back:'M19 12H5m7-7-7 7 7 7',arrow_forward:'M5 12h14m-7-7 7 7-7 7',chevron_left:'m15 6-6 6 6 6',chevron_right:'m9 6 6 6-6 6',open_in_new:'M14 3h7v7m0-7-10 10M21 14v7H3V3h7',edit:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',done:'m5 12 4 4L19 6',check_circle:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-5 9 3 3 7-7',cancel:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-4 5 8 8m0-8-8 8',block:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM6 6l12 12',calendar_month:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h1M7 17h2m3 0h2',event_available:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m4 6 3 3 6-6',event_busy:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m5 3 8 6m0-6-8 6',fact_check:'M4 4h16v16H4zM7 9l2 2 3-3m2 2h3m-10 5 2 2 3-3m2 2h3',groups:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 19v-2c0-3 12-3 12 0v2H2Zm14-5c3 0 6 1 6 3v2h-6',person:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-3c0-6 16-6 16 0v3Z',person_add:'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2 21v-3c0-5 14-5 14 0v3m3-14v8m-4-4h8',how_to_reg:'M8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2 21v-3c0-5 13-5 13 0m1-6 2 2 5-5',menu_book:'M3 5c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2ZM12 7v14',description:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h8',upload:'M12 17V4m-5 5 5-5 5 5M4 16v5h16v-5',download:'M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z',visibility:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01',sync:'M4 10a8 8 0 0 1 13-6l3 4m0-5v5h-5M20 14a8 8 0 0 1-13 6l-3-4m0 5v-5h5',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v6m0-10h.01',lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',shield:'m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6z',verified_user:'m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6zm-4 9 3 3 5-6',workspace_premium:'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM8 14l-2 8 6-3 6 3-2-8',dark_mode:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',contrast:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0v18',palette:'M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4c-1-1 0-3 2-3h2c4 0 3-11-7-11Zm-5 6h.1M12 6h.1M17 9h.1M6 14h.1',apps:'M5 5h2v2H5zM11 5h2v2h-2zM17 5h2v2h-2zM5 11h2v2H5zM11 11h2v2h-2zM17 11h2v2h-2zM5 17h2v2H5zM11 17h2v2h-2zM17 17h2v2h-2z',bar_chart:'M4 20h16M7 17V9m5 8V4m5 13v-5',timeline:'M3 17 9 11l5 3 7-9M3 17h.1M9 11h.1M14 14h.1M21 5h.1',explore:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4 5-2 6-6 2 2-6z',dns:'M3 4h18v7H3zM3 13h18v7H3zM6 7h.1M6 16h.1',more_vert:'M12 5h.01M12 12h.01M12 19h.01',schedule:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l4 2',event_seat:'M5 4h14v9H5zM3 13h18v5H3zM5 18v3m14-3v3',hourglass_top:'M5 3h14M5 21h14M7 3v4l5 5-5 5v4m10-18v4l-5 5 5 5v4',mail:'M3 5h18v14H3zM3 5l9 8 9-8',delete:'M5 6h14M9 3h6M7 6l1 15h8l1-15m-7 4v7m4-7v7',filter_list:'M3 5h18M6 12h12m-8 7h4',warning:'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',check:'m5 12 4 4L19 6',list:'M5 6h14M5 12h14M5 18h14',play_arrow:'m8 5 12 7-12 7z'
};
  Object.assign(iconPaths,{space_dashboard:'M3 3h8v11H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 16h8v5H3z',apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',eco:'M20 3C8 2 2 9 6 17c4 4 12 0 14-14ZM5 20 15 10',science:'M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3m-6 12h8',satellite_alt:'M5 4l4 4m6 8 4 4M8 5l11 11-3 3L5 8zM3 15l6 6m12-12-6-6'});
  const shellPath=name=>iconPaths[name]||iconPaths.folder_open;
  const shellIcon=name=>'<svg class="si-standard-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+shellPath(name)+'"/></svg>';
  const logoURL=new URL('assets/logoregular.png',root).href;
  document.documentElement.classList.add('sistid-ui');
  const paths = Object.fromEntries(names.map((_,i)=>[i+1,'modulo'+(i+1)+'.html']));
  const go = path => location.assign(new URL(path,root).href);
  let profile;
  try {profile = JSON.parse(sessionStorage.getItem('sistidDemoProfile')||'null');}catch{}
  if(sessionStorage.getItem('sistidDemoAuthenticated')!=='true'||!profile) {
    location.replace(new URL('index.html',root).href);
    return;
  }
  const keys = [...new Set([profile.roleKey,...(profile.roleKeys||[])].filter(Boolean))];
  const admin = keys.includes('sistid_admin_global');
  const coordinator=keys.some(k=>/^coord_modulo|^coord_geral$/.test(k));
  let allowed;
  try{allowed=JSON.parse(sessionStorage.getItem('sistidAllowedModules')||'null');}catch{}
  const mapping={
    2:{m2_analista:'demo-a03',m2_agente:'demo-a02',m2_membro:'demo-a01-1'},
    3:{m3_gestor:'gestor',m3_facilitador:'facilitador',m3_lideranca:'lideranca',m3_participante:'participante',m3_certificador:'gestor',m3_admin:'administrador'},
    4:{m4_pesquisador:'pesquisador',m4_gestor_funai:'gestor_funai',m4_lideranca:'lideranca',m4_tecnico:'tecnico',m4_admin:'administrador'},
    5:{gestor:'gestor',m5_lideranca:'lideranca'},
    6:{m6_gestor:'manager',m6_curador:'curator',m6_servidor:'funai',m6_comunidade:'community'},
    7:{m7_gestor:'gestor',m7_usuario:'usuario'},
    8:{m8_admin:'Gestor',m8_tecnica:'Equipe técnica',m8_pesquisador:'Pesquisador',m8_lideranca:'Usuário indígena autorizado'}
  };
  const defaults={2:'demo-a03',3:'gestor',4:'administrador',5:'gestor',6:'manager',7:'gestor',8:'Gestor'};
  const moreRoles={2:['demo-a03','demo-a02','demo-a01-1','demo-a01-2','demo-visitante']};
  const all=[1,2,3,4,5,6,7,8];
  if(admin||coordinator)allowed=all;
  if(!Array.isArray(allowed))allowed=[1,...all.filter(n=>n>1 && keys.some(k=>mapping[n]?.[k]))];
  const has=n=>allowed.includes(Number(n));
  if(!has(moduleId)){location.replace(new URL('assets/modulo1/pages/modules.html',root).href);return;}
  let nativeRoles=[...new Set(keys.map(k=>mapping[moduleId]?.[k]).filter(Boolean))];
  if(admin||coordinator)nativeRoles=moreRoles[moduleId]||[...new Set(Object.values(mapping[moduleId]||{}))];
  const localRole=admin||coordinator?defaults[moduleId]:nativeRoles[0]||({2:'demo-visitante',3:'participante',4:'lideranca',5:'lideranca',6:'community',7:'usuario',8:'Pesquisador'}[moduleId]);
  if(!nativeRoles.length && localRole)nativeRoles=[localRole];
  const open=n=>has(n)?go(paths[n]):alert('O seu perfil não tem acesso a este módulo.');
  const catalogue=()=>has(1)?go('assets/modulo1/pages/modules.html'):open(moduleId);
  const logout=()=>{sessionStorage.removeItem('sistidDemoAuthenticated');sessionStorage.removeItem('sistidDemoProfile');sessionStorage.removeItem('sistidAllowedModules');go('index.html');};
  const external=id=>{
    if(id==='external-0'||id==='painel'||id==='home'||id==='dashboard-principal')return catalogue();
    if(moduleId===3){
      const links={'territorial-external-0':'assets/modulo1/pages/communities.html','territorial-external-1':'assets/modulo1/pages/communities.html','governanca-external-0':'assets/modulo1/pages/institutions.html','governanca-external-1':'assets/modulo1/pages/institutions.html','admin-external':'assets/modulo1/pages/access.html'};
      if(links[id])return has(1)?go(links[id]):open(1);
      if(/^etnozoneamento-external-/.test(id)){
        let n=Number(id.split('-').pop());return has(2)?go('modulo2.html#'+(['m21','m22','m23','m24','m2-overview','m27'][n]||'m2-overview')):open(2);
      }
      const other={'external-5':4,'external-6':5,'external-7':6,'external-8':7};
      if(other[id])return open(other[id]);
    }
    const match=String(id).match(/(?:modulo|mod)[-_]?(\d)/i);
    if(match)return open(Number(match[1]));
    // In Formation, the external governance items belong to Module 1.
    if(moduleId===3&&/institu|governan|territ.r|usu.rio|instancia|permis|comunidade/i.test(id))return open(1);
    catalogue();
  };
  window.SISTID_PORTAL={root,moduleId,profile,admin,coordinator,localRole,has,logoURL,shellPath,modules:names.map((label,i)=>({id:i+1,label,icon:glyphs[i],allowed:has(i+1)})),canRole:r=>admin||coordinator||nativeRoles.includes(r),open,catalogue,logout,external,openPicker};
  if(moduleId===5)try{localStorage.setItem('sistid-perfil',localRole)}catch{}
  if(!(admin||coordinator)&&moduleId>1)document.documentElement.classList.add('portal-restricted-profile');
  const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/></svg>';
  function makeDialog(){
    const dialog=document.createElement('dialog');dialog.id='sistid-portal-dialog';dialog.setAttribute('aria-labelledby','portal-title');
    const title=document.createElement('div');title.className='portal-dialog-head';
    const h=document.createElement('h2');h.id='portal-title';h.textContent='Módulos do SISTID';title.append(h);
    const close=document.createElement('button');close.type='button';close.className='portal-close';close.textContent='×';close.setAttribute('aria-label','Fechar');close.onclick=()=>dialog.close();title.append(close);
    const account=document.createElement('div');account.className='portal-account';account.textContent=admin?'Adiminstrador do SISTD':profile.role;
    const list=document.createElement('div');list.className='portal-modules';
    names.forEach((name,i)=>{
      const n=i+1,b=document.createElement('button');b.className='portal-module';b.type='button';b.disabled=!has(n);b.dataset.module=n;
      if(n===moduleId)b.setAttribute('aria-current','page');
      const no=document.createElement('span');no.className='portal-number';no.textContent=n;
      const label=document.createElement('span');label.textContent=name;
      const status=document.createElement('small');status.textContent=n===moduleId?'Atual':has(n)?'Abrir':'Sem acesso';
      b.append(no,label,status);b.onclick=()=>open(n);list.append(b);
    });
    const bottom=document.createElement('div');bottom.className='portal-dialog-bottom';
    const cat=document.createElement('button');cat.type='button';cat.textContent='Catálogo de módulos';cat.onclick=catalogue;
    const sair=document.createElement('button');sair.type='button';sair.textContent='Sair da conta';sair.onclick=logout;
    bottom.append(cat,sair);dialog.append(title,account,list,bottom);document.body.append(dialog);
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    return dialog;
  }
  function openPicker(){
    const dialog=document.getElementById('sistid-portal-dialog')||makeDialog();
    if(!dialog.open)dialog.showModal();
  }
  // The native side menu remains the source of authorised local routes.  The
  // common menu proxies its controls instead of reimplementing routing.
  let menu=null, native=null, localList=null, signature='';
  const localGroups={1:['governanca'],2:['etnozoneamento'],3:['formacao','administracao'],5:['monitoramento'],6:['modulo-6']};
  function readLocal(){
    if(!native)return [];
    const selector=moduleId===8?'button[data-view]':'button[data-route]';
    return [...native.querySelectorAll(selector)].filter(b=>{
      if(b.disabled||b.hasAttribute('aria-controls')||b.hidden||b.getAttribute('aria-hidden')==='true')return false;
      const key=b.dataset.route||b.dataset.view;
      if(moduleId===1&&key==='modules')return false; // already exposed as Painel Principal
      if(moduleId===3 && !localGroups[3].some(id=>b.closest('#si-group-'+id)))return false;
      if(moduleId===6 && !b.closest('#si-group-modulo-6'))return false;
      return true;
    }).map(b=>{
      const label=(b.querySelector('.si-nav-label,.si-atalho-texto')?.textContent||b.textContent).trim();
      return {key:b.dataset.route||b.dataset.view,label,active:b.getAttribute('aria-current')==='page'||b.classList.contains('active'),ancestor:b.classList.contains('si-ancestor')||b.classList.contains('has-active')};
    });
  }
  function row(label,glyph,click,disabled=false){
    const b=document.createElement('button');b.type='button';b.className='si-nav-item si-standard-row';b.disabled=disabled;
    if(glyph)b.insertAdjacentHTML('beforeend',shellIcon(glyph));
    const l=document.createElement('span');l.className='si-nav-label';l.textContent=label;b.append(l);b.onclick=click;return b;
  }
  function initMenu(sidebar){
    native=sidebar.querySelector('#si-nav,nav.si-nav');
    if(!native)return;
    menu=document.createElement('nav');menu.id='sistid-standard-nav';menu.className='si-nav sistid-standard-nav';menu.setAttribute('aria-label','Menu principal do SISTID');
    const principal=row('Painel Principal','space_dashboard',catalogue,!has(1));
    if(moduleId===1&&document.body.dataset.page==='modules')principal.setAttribute('aria-current','page');
    menu.append(principal);
    names.forEach((name,i)=>{
      const n=i+1;
      if(n===moduleId){
        const details=document.createElement('details');details.className='si-standard-group';details.open=true;
        const summary=document.createElement('summary');summary.className='si-nav-item si-standard-row si-ancestor';summary.innerHTML=shellIcon(glyphs[i]);
        const label=document.createElement('span');label.className='si-nav-label';label.textContent=name;summary.append(label);
        const arrow=document.createElement('span');arrow.className='si-standard-chevron';arrow.innerHTML=shellIcon('expand_more');summary.append(arrow);
        localList=document.createElement('div');localList.className='si-standard-submenu';details.append(summary,localList);menu.append(details);
      }else menu.append(row(name,glyphs[i],()=>open(n),!has(n)));
    });
    native.before(menu);native.classList.add('si-native-menu');
  }
  function syncMenu(){
    if(!native||!localList)return;
    const items=readLocal();const next=JSON.stringify(items);
    if(signature===next)return;
    signature=next;
    const buttons=items.map(item=>{
      const b=row(item.label,null,()=>{
        // Re-query at activation time; the native framework may have rebuilt its menu.
        const target=[...native.querySelectorAll(moduleId===8?'button[data-view]':'button[data-route]')].find(x=>(x.dataset.route||x.dataset.view)===item.key);
        if(target&&!target.disabled)target.click();
      });
      b.dataset.localRoute=item.key;
      if(item.active)b.setAttribute('aria-current','page');
      else if(item.ancestor)b.classList.add('si-ancestor');
      return b;
    });
    const focused=document.activeElement?.dataset.localRoute;
    localList.replaceChildren(...buttons);
    if(focused)buttons.find(x=>x.dataset.localRoute===focused)?.focus();
  }
  function standardIcons(rootEl){
    if(!rootEl)return;
    const controls=[
      ['#si-menu-toggle,#navAbrir','menu'],['.si-close,#navFechar','close'],
      ['#si-logout,#btSair','logout'],['#si-notifications,#bellBtn','notifications'],
      ['#profileBtn','more_vert']
    ];
    const paint=(el,glyph)=>{
      if(!el||el.classList.contains('si-standard-painted'))return;
      el.classList.add('si-standard-painted');el.setAttribute('data-standard-glyph',glyph);
      el.innerHTML=shellIcon(glyph);
    };
    controls.forEach(([selector,glyph])=>{
      const button=rootEl.querySelector(selector);
      if(button)paint(button.querySelector('.si-symbol,.material-symbols-rounded'),glyph);
    });
    rootEl.querySelectorAll('.si-profile-button .si-more').forEach(el=>paint(el,'more_vert'));
  }
  function mount(){
    if(!document.body||moduleId===4)return; // M4 creates the shared shell with its own renderer.
    const sidebar=document.querySelector('#sistid-sidebar,#siMenu');
    const header=document.querySelector('#sistid-header,.si-cab');
    if(!sidebar||!header)return;
    const logo=sidebar.querySelector('.si-logo');
    if(logo&&logo.src!==logoURL)logo.src=logoURL;
    if(!menu||!menu.isConnected){signature='';initMenu(sidebar);}
    syncMenu();
    const footer=sidebar.querySelector('#si-footer,.si-standard-footer');
    const footerText='SISTID · '+names[moduleId-1];
    if(footer&&footer.textContent!==footerText)footer.textContent=footerText;
    if(!header.querySelector('#sistid-module-switch')){
      const button=document.createElement('button');button.type='button';button.className='si-icon-button';button.id='sistid-module-switch';button.title='Módulos do SISTID';button.setAttribute('aria-label','Módulos do SISTID');button.innerHTML=shellIcon('apps');button.onclick=openPicker;
      const actions=header.querySelector('.si-actions,.si-cab-acoes');
      if(actions)actions.prepend(button);else header.append(button);
    }
    if(!(admin||coordinator)&&moduleId>1)header.querySelectorAll('#si-profile-options button[data-role],#profileMenu button[data-p]').forEach(b=>{
      if(!window.SISTID_PORTAL.canRole(b.dataset.role||b.dataset.p))b.disabled=true;
    });
    standardIcons(sidebar.querySelector('.si-brand'));standardIcons(sidebar.querySelector('.si-bottom'));standardIcons(header);
  }
  function setup(){
    mount();
    if(moduleId!==4){
      let pending=false;
      const observer=new MutationObserver(()=>{
        if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;mount();});
      });
      observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','class','hidden']});
    }
    document.addEventListener('click',e=>{
      if(e.target.closest('#si-logout,#btSair')){e.preventDefault();e.stopImmediatePropagation();logout();}
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
