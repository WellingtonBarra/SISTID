/* Sessão e navegação comuns ao protótipo estático integrado. */
(() => {
  'use strict';
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const moduleId = Number(script.dataset.module);
  const names = ['Governança','Etnoconhecimento','Formação','Pesquisa e dados','Monitoramento','Comunicação','Gestão documental','Laboratório de imagens'];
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
  const catalogue=()=>go('assets/modulo1/pages/modules.html');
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
  window.SISTID_PORTAL={root,moduleId,profile,admin,coordinator,localRole,canRole:r=>admin||coordinator||nativeRoles.includes(r),open,catalogue,logout,external};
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
  function mount(){
    if(!document.body)return;
    const header=document.querySelector('#sistid-header,.si-cab,.sistid-topbar,header.topbar');
    if(!header||header.querySelector('#sistid-module-switch'))return;
    const button=document.createElement('button');button.type='button';button.id='sistid-module-switch';button.title='Navegar entre os módulos';button.setAttribute('aria-label','Módulos do SISTID');button.innerHTML=icon+'<span>Módulos</span>';
    button.onclick=()=>{const dialog=document.getElementById('sistid-portal-dialog')||makeDialog();dialog.showModal();};
    const actions=header.querySelector('.si-actions,.topbar-right,.si-acoes,.si-cab-acoes,.si-acoes-cab');
    if(actions)actions.prepend(button);else header.append(button);
  }
  function setup(){
    mount();
    const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true});
    document.addEventListener('click',e=>{
      if(e.target.closest('#si-logout,#btSair')){e.preventDefault();e.stopImmediatePropagation();logout();}
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
