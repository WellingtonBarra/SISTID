/* Arquitetura de navegação independente de infraestrutura. Não é SSO real. */
const MOD_DIRS={1: "SISTID_Projeto_VSCode", 2: "Modulo_2_Etnozoneamento", 3: "Modulo_3_Formacao", 4: "Modulo_4_Pesquisa_e_Dados", 5: "Modulo_5_Monitoramento", 6: "Modulo_6_Comunicacao_Memoria", 7: "Modulo_7_Gestao_Documental", 8: "Modulo_8_Tecer"};
const MOD_NAMES={1: "Governança", 2: "Etnozoneamento", 3: "Formação", 4: "Pesquisa e Dados", 5: "Monitoramento", 6: "Comunicação", 7: "Gestão Documental", 8: "Laboratório Territorial"};
const MOD_ICONS={1: "account_balance", 2: "eco", 3: "school", 4: "science", 5: "monitoring", 6: "forum", 7: "folder_open", 8: "satellite_alt"};
const SUBVIEWS={"1": [["dashboard", "Visão geral"], ["institutions", "Instituições"], ["communities", "Comunidades"], ["users", "Usuários"], ["access", "Perfis e permissões"], ["audit", "Atividades"], ["modules", "Catálogo de módulos"], ["offline", "Dados offline"]], "2": [["m2-overview", "Visão geral"], ["m21", "Ecológico e Ambiental"], ["m22", "Econômico e Produção"], ["m23", "Socioterritorial"], ["m24", "Gestão Ambiental"], ["m25", "Governança Territorial"], ["m26", "Políticas Públicas"], ["m27", "Controle Social"]], "3": [["dashboard", "Visão geral"], ["courses", "Cursos"], ["trails", "Trilhas"], ["materials", "Materiais"], ["consents", "Consentimentos"], ["classes", "Turmas"], ["enrollments", "Inscrições"], ["attendance", "Frequência"], ["assessments", "Avaliações"], ["journeys", "Percursos"], ["certificates", "Certificados"], ["reports", "Relatórios"], ["notifications", "Notificações"]], "4": [["dashboard", "Visão geral"], ["list", "Pesquisas"], ["indicadores", "Indicadores"], ["bases", "Bases de dados"], ["fontes", "Fontes oficiais"], ["campo", "Coleta em campo"], ["comunitarios", "Dados comunitários"]], "5": [["visao-geral", "Visão geral"], ["indicadores", "Indicadores e metas"], ["relatorios", "Relatórios"]], "6": [["overview", "Visão geral"], ["communication", "Comunicação"], ["archive", "Acervo"], ["memory", "Memória territorial"], ["contributions", "Contribuições"], ["review", "Curadoria"]], "7": [["inicio", "Visão geral"], ["cadastro", "Cadastrar documento"], ["repositorio", "Repositório"], ["versoes", "Controle de versões"], ["pesquisa", "Pesquisa documental"]], "8": [["overview", "Visão geral"], ["gallery", "Acervo de imagens"], ["map", "Mapa e camadas"], ["compare", "Comparar períodos"], ["alerts", "Alertas e campo"], ["community", "Mapa participativo"], ["rules", "Regras comunitárias"], ["reports", "Relatórios"]]};
// Perfis conferidos nos arquivos originais de cada equipe. Exclusivo para demonstração local.
const MODULE_PROFILES={
  1:[['admin','Administrador(a) do sistema','AD'],['gestor','Gestor(a) do programa','GP'],['comunidade','Representante comunitário','RC'],['suporte','Suporte técnico','ST'],['consulta','Usuário(a) de consulta','CO']],
  2:[['m2_membro','Membro da comunidade','MC'],['m2_agente','Agente ambiental / campo','AC'],['m2_analista','Analista FUNAI','AF']],
  3:[['m3_gestor','Gestor pedagógico','GP'],['m3_facilitador','Facilitador / professor','FP'],['m3_participante','Participante indígena','PI'],['m3_lideranca','Liderança comunitária','LC'],['m3_admin','Administrador do SISTID — Formação','AS'],['m3_certificador','Validação de certificados (catálogo do Módulo 1)','VC']],
  4:[['m4_pesquisador','Pesquisador','PE'],['m4_tecnico','Técnico de campo','TC'],['m4_lideranca','Liderança comunitária','LC'],['m4_gestor_funai','Gestor FUNAI','GF'],['m4_admin','Administrador — Pesquisa e Dados','AD']],
  5:[['gestor','Gestor(a) do programa','GP']],
  6:[['m6_gestor','Gestor do módulo','GC'],['m6_curador','Curador','CU'],['m6_servidor','Servidor FUNAI contribuinte','SF'],['m6_comunidade','Membro da comunidade contribuinte','MC']],
  7:[['m7_gestor','Gestor documental','GD'],['m7_usuario','Usuário do repositório','UD']],
  8:[['m8_admin','Administrador territorial','AD'],['m8_tecnica','Técnica de geoprocessamento','TG'],['m8_agente','Agente ambiental indígena','AI'],['m8_lideranca','Liderança comunitária','LC']]
};
const KEY_MODULES={admin:1,gestor:1,comunidade:1,suporte:1,consulta:1};
const ROLE_NAME={admin:'Administrador(a)',gestor:'Gestor(a) do programa',comunidade:'Representante comunitário',suporte:'Suporte técnico',consulta:'Usuário(a) de consulta'};
const $=s=>document.querySelector(s);
const loginFrame=$('#loginFrame'),frame=$('#moduleFrame');
let profile=null,available=[],current=0,route='',selectedRole='',showSidebarSub=true;
const preferredRoleForModule={};
const qp='?sistid=1';
function roleModule(key){if(key==='gestor')return 1;if(KEY_MODULES[key])return KEY_MODULES[key];const m=String(key||'').match(/^m(\d+)_/);return m?Number(m[1]):1}
function can(n){return available.includes(Number(n))||(n===5&&Array.isArray(profile?.roleKeys)&&profile.roleKeys.includes('gestor'))}
function subAllowed(m,view){if(m!==1)return true;const roleKeys=profile?.roleKeys||[];if(['users','access'].includes(view))return roleKeys.includes('admin');if(view==='audit')return roleKeys.includes('admin')||roleKeys.includes('suporte');if(['institutions','communities'].includes(view))return roleKeys.some(x=>['admin','gestor','comunidade','consulta'].includes(x));return true}
function lookup(n,view,role){const dir=MOD_DIRS[n];if(!dir)return null;
if(n===1)return dir+'/pages/'+(view||'dashboard')+'.html'+qp;
if(n===5)return dir+'/'+(view||'visao-geral')+'.html'+qp;
let hash='';if(n===2)hash='#'+(view||'m2-overview');
if(n===3){const r=({m3_gestor:'gestor',m3_facilitador:'facilitador',m3_participante:'participante',m3_lideranca:'lideranca',m3_certificador:'gestor',m3_admin:'administrador'})[role]||'gestor';hash='#/'+r+'/'+(view||'dashboard');}
if([4,6,7,8].includes(n))hash='#'+(view||SUBVIEWS[n][0][0]);
return dir+'/index.html'+qp+hash;}
function toast(t){const el=$('#status');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3300)}
function clean(s){return String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));}
function chooseRole(n){n=Number(n);if(preferredRoleForModule[n]&&MODULE_PROFILES[n]?.some(p=>p[0]===preferredRoleForModule[n]))return preferredRoleForModule[n];const keys=profile?.roleKeys?.length?profile.roleKeys:[profile?.roleKey].filter(Boolean);const preferred=keys.find(k=>roleModule(k)===n);return preferred||MODULE_PROFILES[n]?.[0]?.[0]||keys[0]||''}
function defaultModule(p,mods,selected){const wanted=Number(selected)||Number(p.preferredModule);const primary=roleModule(p.roleKey);if(wanted&&mods.includes(wanted))return wanted;if(mods.includes(primary))return primary;if(mods.length===1)return mods[0];return mods.includes(1)?1:(mods[0]||1)}
function openModule(n,view,addHistory=true){n=Number(n);if(!can(n)){toast('Este módulo não está liberado para o perfil da conta.');return}const allowed=SUBVIEWS[n]||[];view=view||allowed[0]?.[0];if(!allowed.some(x=>x[0]===view))view=allowed[0]?.[0];if(!subAllowed(n,view)){toast('Acesso não permitido a esta página.');return}
const nextRole=chooseRole(n);const next=lookup(n,view,nextRole);if(!next)return;
const changed=n!==current;current=n;route=view;selectedRole=nextRole;frame.src=next;updateProfileLabel();closeProfilePickers();
$('#bread').innerHTML='<strong>SISTID</strong><span class="slash">/</span> Módulo '+n+' · '+MOD_NAMES[n];
renderSide();if(addHistory)history.pushState({module:n,view},'', '#m='+n+'&v='+encodeURIComponent(view));
if(window.innerWidth<680){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');}
}
function renderSide(){let content='';for(let i=1;i<=8;i++){let disabled=!can(i),active=i===current;let entries=(SUBVIEWS[i]||[]).filter(([id])=>subAllowed(i,id));
content+='<button type="button" class="nav-parent '+(active?'active ':'')+(disabled?'locked':'')+'" data-module="'+i+'" aria-expanded="'+(active?'true':'false')+'" title="'+(disabled?'Módulo não autorizado':'Abrir módulo')+'"><span class="symbol">'+MOD_ICONS[i]+'</span><span>'+MOD_NAMES[i]+'</span>'+(disabled?'<span class="symbol chevron">lock</span>':active?'<span class="symbol chevron">expand_less</span>':'')+'</button>';
if(active&&!disabled){content+='<div class="subnav">';for(const [id,label] of entries){content+='<button type="button" data-page="'+clean(id)+'" class="'+(route===id?'active':'')+'">'+clean(label)+'</button>'}content+='</div>';}}
$('#sideNav').innerHTML=content;
$('#sideNav').querySelectorAll('[data-module]').forEach(b=>b.addEventListener('click',()=>openModule(+b.dataset.module,null)));
$('#sideNav').querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>openModule(current,b.dataset.page)));
}
function loginSuccess(p,mods,preferred){for(const k of Object.keys(preferredRoleForModule))delete preferredRoleForModule[k];profile=p;available=[...new Set((mods||[]).map(Number))].filter(x=>x>=1&&x<=8);if(p.roleKeys?.includes('gestor'))available.push(5);if(!available.length)available=[1];
$('#loginMode').hidden=true;$('#systemMode').hidden=false;$('#nameSide').textContent=p.name||'Usuário';$('#roleSide').textContent=p.role||'Perfil de acesso';$('#avatarSide').textContent=p.initials||'SI';$('#avatarHeader').textContent=p.initials||'SI';$('#headName').textContent=p.name||'Usuário';$('#headRole').textContent=p.role||'Perfil de acesso';
const desired=defaultModule(p,available,preferred);openModule(desired,null,false);history.replaceState({module:current,view:route},'', '#m='+current+'&v='+encodeURIComponent(route));}
function logout(){
  // Encerrar a sessão da demonstração, e não simplesmente mostrar uma tela de login.
  // O iframe do login elimina seus próprios marcadores antes de executar auth.js.
  profile=null;available=[];current=0;route='';selectedRole='';for(const k of Object.keys(preferredRoleForModule))delete preferredRoleForModule[k];
  frame.removeAttribute('src');
  $('#systemMode').hidden=true;$('#loginMode').hidden=false;
  closeProfilePickers();
  $('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');
  try{sessionStorage.removeItem('sistidDemoAuthenticated');sessionStorage.removeItem('sistidDemoProfile');sessionStorage.removeItem('sistidQuickModule')}catch(e){}
  loginFrame.src=MOD_DIRS[1]+'/index.html?sistid=1&logout=1';
  history.replaceState({loggedOut:true},'',location.pathname);
}
window.addEventListener('message',event=>{const d=event.data;if(!d||typeof d!=='object')return;
if(d.sistidIntegration==='sidebar-markup'&&event.source===$('#sidebarSource').contentWindow){
  if(typeof d.html==='string'&&d.html.includes('sideNav')){
    $('#sidebar').innerHTML=d.html;$('#logoutSide').addEventListener('click',logout);$('#closeSidebar')?.addEventListener('click',closeDrawer);setupSidebarProfile();
    setupSidebarProfile();if(profile){$('#nameSide').textContent=profile.name||'Usuário';renderSide();updateProfileLabel();}
  }return;
}
if(d.sistidIntegration==='login'&&event.source===loginFrame.contentWindow){loginSuccess(d.profile,d.modules,d.selectedModule);return;}
if(d.sistidIntegration==='logout'){logout();return;}
if(d.sistidIntegration==='navigate'&&profile){openModule(d.moduleId);return;}
if(d.sistidIntegration==='route'&&event.source===frame.contentWindow){let m=current;let v='';const hash=d.hash||'';if(m===3){v=hash.split('/')[2]||'';}else if(m===2||m===4||m===6||m===7||m===8){v=hash.replace(/^#/,'');}else if(m===1||m===5){const last=String(d.path||'').split('/').pop()||'';v=last.replace(/\.html$/,'');}
if(SUBVIEWS[m].some(x=>x[0]===v)&&v!==route){route=v;renderSide();}
}});
frame.addEventListener('load',()=>{if(!current||!profile)return;frame.contentWindow?.postMessage({sistidIntegration:'set-role',roleKey:selectedRole,profile},'*')});
function closeDrawer(){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');$('#menuButton').setAttribute('aria-expanded','false');}
$('#logoutSide').addEventListener('click',logout);$('#closeSidebar')?.addEventListener('click',closeDrawer);setupSidebarProfile();$('#menuButton').setAttribute('aria-expanded','false');$('#menuButton').onclick=()=>{$('#sidebar').classList.add('open');$('#sideMask').classList.add('show');$('#menuButton').setAttribute('aria-expanded','true')};$('#sideMask').onclick=closeDrawer;
$('#accountButton').onclick=()=>toggleProfilePicker('header');
function updateProfileLabel(){if(!profile||!current)return;const info=MODULE_PROFILES[current]?.find(p=>p[0]===selectedRole);const label=info?.[1]||profile.role||'Perfil de acesso';const initials=info?.[2]||profile.initials||'SI';$('#roleSide').textContent=label;$('#headRole').textContent=label;$('#avatarSide').textContent=initials;$('#avatarHeader').textContent=initials;}
function closeProfilePickers(){const top=$('#profileMenu'),side=$('#sideProfileMenu');if(top)top.hidden=true;if(side)side.hidden=true;$('#userSide')?.setAttribute('aria-expanded','false');$('#accountButton')?.setAttribute('aria-expanded','false');}
function profileListHTML(){const roles=MODULE_PROFILES[current]||[];let h='<strong>Perfis · Módulo '+current+' — '+clean(MOD_NAMES[current])+'</strong><p>Alternar apenas o perfil nesta demonstração. A conta autenticada e o acesso aos demais módulos não mudam.</p>';
for(const [key,name,initials] of roles){const attached=(profile?.roleKeys||[profile?.roleKey]).includes(key);const blocked=current===1&&!attached;
h+='<button type="button" class="'+(key===selectedRole?'active':'')+'" data-role-key="'+clean(key)+'" '+(blocked?'disabled title="Perfil não atribuído à conta"':'')+'><span class="mini-role-avatar">'+clean(initials)+'</span><span>'+clean(name)+'</span>'+(key===selectedRole?'<span class="symbol" aria-hidden="true">check</span>':'')+'</button>';
}
if(current===1)h+='<p>Governança: apenas perfis já vinculados à conta podem ser ativados.</p>';
if(current===3)h+='<p>Validação de certificados: perfil previsto no catálogo central; na interface atual, suas telas usam a visão de gestão pedagógica.</p>';
return h+'<hr><button type="button" data-logout-profile>Sair da conta</button>';}
function renderProfiles(){for(const selector of ['#profileMenu','#sideProfileMenu']){const list=$(selector);if(!list)continue;list.innerHTML=profileListHTML();list.querySelectorAll('[data-role-key]').forEach(b=>b.onclick=()=>activateModuleRole(b.dataset.roleKey));list.querySelector('[data-logout-profile]').onclick=logout;}}
function activateModuleRole(key){if(!MODULE_PROFILES[current]?.some(p=>p[0]===key))return;
if(current===1&&!(profile?.roleKeys||[profile?.roleKey]).includes(key)){toast('Esse perfil não está atribuído à conta.');return;}
preferredRoleForModule[current]=key;selectedRole=key;updateProfileLabel();closeProfilePickers();
// Os módulos mantêm seus próprios controles e dados locais; apenas encaminhamos a troca.
if(current===3){const r=({m3_gestor:'gestor',m3_facilitador:'facilitador',m3_participante:'participante',m3_lideranca:'lideranca',m3_admin:'administrador',m3_certificador:'gestor'})[key]||'gestor';route='dashboard';frame.src=lookup(3,'dashboard',key).replace(/#.*$/,'#/'+r+'/dashboard');renderSide();history.pushState({module:3,view:'dashboard'},'', '#m=3&v=dashboard');}
else if(current===1){frame.contentWindow?.postMessage({sistidIntegration:'set-role',roleKey:key,profile},'*');}
else{frame.contentWindow?.postMessage({sistidIntegration:'set-role',roleKey:key,profile},'*');}
}
function toggleProfilePicker(where){if(!profile||!current)return;renderProfiles();const top=$('#profileMenu'),side=$('#sideProfileMenu');const target=where==='sidebar'?side:top;if(!target)return;const opening=target.hidden;closeProfilePickers();target.hidden=!opening;if(where==='sidebar')$('#userSide').setAttribute('aria-expanded',String(opening));else $('#accountButton').setAttribute('aria-expanded',String(opening));}
function setupSidebarProfile(){const user=$('#userSide');if(!user)return;user.setAttribute('role','button');user.setAttribute('tabindex','0');user.setAttribute('aria-label','Alternar perfil deste módulo');user.setAttribute('aria-expanded','false');if(!$('#sideProfileMenu')){const pop=document.createElement('div');pop.id='sideProfileMenu';pop.className='side-profile-menu profile-menu';pop.hidden=true;user.insertAdjacentElement('afterend',pop);}user.onclick=()=>toggleProfilePicker('sidebar');user.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleProfilePicker('sidebar')}};}
setupSidebarProfile();
window.addEventListener('popstate',e=>{if(!profile){history.replaceState({loggedOut:true},'',location.pathname);return;}const s=e.state;if(s&&s.module&&can(s.module))openModule(s.module,s.view,false)});
loginFrame.src=MOD_DIRS[1]+'/index.html'+qp;

window.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');closeProfilePickers();}});
window.addEventListener('resize',()=>{if(innerWidth>680){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');}});
