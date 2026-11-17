/* Arquitetura de navegação independente de infraestrutura. Não é SSO real. */
const MOD_DIRS={1: "SISTID_Projeto_VSCode", 2: "Modulo_2_Etnozoneamento", 3: "Modulo_3_Formacao", 4: "Modulo_4_Pesquisa_e_Dados", 5: "Modulo_5_Monitoramento", 6: "Modulo_6_Comunicacao_Memoria", 7: "Modulo_7_Gestao_Documental", 8: "Modulo_8_Tecer"};
const MOD_NAMES={1: "Governança", 2: "Etnozoneamento", 3: "Formação", 4: "Pesquisa e Dados", 5: "Monitoramento", 6: "Comunicação", 7: "Gestão Documental", 8: "Laboratório Territorial"};
const MOD_ICONS={1: "account_balance", 2: "eco", 3: "school", 4: "science", 5: "monitoring", 6: "forum", 7: "folder_open", 8: "satellite_alt"};
const SUBVIEWS={"1": [["dashboard", "Visão geral"], ["institutions", "Instituições"], ["communities", "Comunidades"], ["users", "Usuários"], ["access", "Perfis e permissões"], ["audit", "Atividades"], ["modules", "Catálogo de módulos"], ["offline", "Dados offline"]], "2": [["m2-overview", "Visão geral"], ["m21", "Ecológico e Ambiental"], ["m22", "Econômico e Produção"], ["m23", "Socioterritorial"], ["m24", "Gestão Ambiental"], ["m25", "Governança Territorial"], ["m26", "Políticas Públicas"], ["m27", "Controle Social"]], "3": [["dashboard", "Visão geral"], ["courses", "Cursos"], ["trails", "Trilhas"], ["materials", "Materiais"], ["consents", "Consentimentos"], ["classes", "Turmas"], ["enrollments", "Inscrições"], ["attendance", "Frequência"], ["assessments", "Avaliações"], ["journeys", "Percursos"], ["certificates", "Certificados"], ["reports", "Relatórios"], ["notifications", "Notificações"]], "4": [["dashboard", "Visão geral"], ["list", "Pesquisas"], ["indicadores", "Indicadores"], ["bases", "Bases de dados"], ["fontes", "Fontes oficiais"], ["campo", "Coleta em campo"], ["comunitarios", "Dados comunitários"]], "5": [["visao-geral", "Visão geral"], ["indicadores", "Indicadores e metas"], ["relatorios", "Relatórios"]], "6": [["overview", "Visão geral"], ["communication", "Comunicação"], ["archive", "Acervo"], ["memory", "Memória territorial"], ["contributions", "Contribuições"], ["review", "Curadoria"]], "7": [["inicio", "Visão geral"], ["cadastro", "Cadastrar documento"], ["repositorio", "Repositório"], ["versoes", "Controle de versões"], ["pesquisa", "Pesquisa documental"]], "8": [["overview", "Visão geral"], ["gallery", "Acervo de imagens"], ["map", "Mapa e camadas"], ["compare", "Comparar períodos"], ["alerts", "Alertas e campo"], ["community", "Mapa participativo"], ["rules", "Regras comunitárias"], ["reports", "Relatórios"]]};
const KEY_MODULES={admin:1,gestor:1,comunidade:1,suporte:1,consulta:1};
const ROLE_NAME={admin:'Administrador(a)',gestor:'Gestor(a) do programa',comunidade:'Representante comunitário',suporte:'Suporte técnico',consulta:'Usuário(a) de consulta'};
const $=s=>document.querySelector(s);
const loginFrame=$('#loginFrame'),frame=$('#moduleFrame');
let profile=null,available=[],current=0,route='',selectedRole='',showSidebarSub=true;
const qp='?sistid=1';
function roleModule(key){if(key==='gestor')return 1;if(KEY_MODULES[key])return KEY_MODULES[key];const m=String(key||'').match(/^m(\d+)_/);return m?Number(m[1]):1}
function can(n){return available.includes(Number(n))||(n===5&&Array.isArray(profile?.roleKeys)&&profile.roleKeys.includes('gestor'))}
function subAllowed(m,view){if(m!==1)return true;const roleKeys=profile?.roleKeys||[];if(['users','access'].includes(view))return roleKeys.includes('admin');if(view==='audit')return roleKeys.includes('admin')||roleKeys.includes('suporte');if(['institutions','communities'].includes(view))return roleKeys.some(x=>['admin','gestor','comunidade','consulta'].includes(x));return true}
function lookup(n,view,role){const dir=MOD_DIRS[n];if(!dir)return null;
if(n===1)return dir+'/pages/'+(view||'dashboard')+'.html'+qp;
if(n===5)return dir+'/'+(view||'visao-geral')+'.html'+qp;
let hash='';if(n===2)hash='#'+(view||'m2-overview');
if(n===3){const r=({m3_gestor:'gestor',m3_facilitador:'facilitador',m3_participante:'participante',m3_lideranca:'lideranca',m3_certificador:'gestor'})[role]||'gestor';hash='#/'+r+'/'+(view||'dashboard');}
if([4,6,7,8].includes(n))hash='#'+(view||SUBVIEWS[n][0][0]);
return dir+'/index.html'+qp+hash;}
function toast(t){const el=$('#status');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3300)}
function clean(s){return String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));}
function chooseRole(n){const keys=profile?.roleKeys?.length?profile.roleKeys:[profile?.roleKey].filter(Boolean);const preferred=keys.find(k=>roleModule(k)===Number(n));return preferred||keys[0]||''}
function defaultModule(p,mods,selected){const wanted=Number(selected)||Number(p.preferredModule);const primary=roleModule(p.roleKey);if(wanted&&mods.includes(wanted))return wanted;if(mods.includes(primary))return primary;if(mods.length===1)return mods[0];return mods.includes(1)?1:(mods[0]||1)}
function openModule(n,view,addHistory=true){n=Number(n);if(!can(n)){toast('Este módulo não está liberado para o perfil da conta.');return}const allowed=SUBVIEWS[n]||[];view=view||allowed[0]?.[0];if(!allowed.some(x=>x[0]===view))view=allowed[0]?.[0];if(!subAllowed(n,view)){toast('Acesso não permitido a esta página.');return}
const nextRole=chooseRole(n);const next=lookup(n,view,nextRole);if(!next)return;
const changed=n!==current;current=n;route=view;selectedRole=nextRole;frame.src=next;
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
function loginSuccess(p,mods,preferred){profile=p;available=[...new Set((mods||[]).map(Number))].filter(x=>x>=1&&x<=8);if(p.roleKeys?.includes('gestor'))available.push(5);if(!available.length)available=[1];
$('#loginMode').hidden=true;$('#systemMode').hidden=false;$('#nameSide').textContent=p.name||'Usuário';$('#roleSide').textContent=p.role||'Perfil de acesso';$('#avatarSide').textContent=p.initials||'SI';$('#avatarHeader').textContent=p.initials||'SI';$('#headName').textContent=p.name||'Usuário';$('#headRole').textContent=p.role||'Perfil de acesso';
const desired=defaultModule(p,available,preferred);openModule(desired,null,false);history.replaceState({module:current,view:route},'', '#m='+current+'&v='+encodeURIComponent(route));}
function logout(){
  // Encerrar a sessão da demonstração, e não simplesmente mostrar uma tela de login.
  // O iframe do login elimina seus próprios marcadores antes de executar auth.js.
  profile=null;available=[];current=0;route='';selectedRole='';
  frame.removeAttribute('src');
  $('#systemMode').hidden=true;$('#loginMode').hidden=false;
  $('#profileMenu').hidden=true;
  $('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');
  try{sessionStorage.removeItem('sistidDemoAuthenticated');sessionStorage.removeItem('sistidDemoProfile');sessionStorage.removeItem('sistidQuickModule')}catch(e){}
  loginFrame.src=MOD_DIRS[1]+'/index.html?sistid=1&logout=1';
  history.replaceState({loggedOut:true},'',location.pathname);
}
window.addEventListener('message',event=>{const d=event.data;if(!d||typeof d!=='object')return;
if(d.sistidIntegration==='sidebar-markup'&&event.source===$('#sidebarSource').contentWindow){
  if(typeof d.html==='string'&&d.html.includes('sideNav')){
    $('#sidebar').innerHTML=d.html;$('#logoutSide').addEventListener('click',logout);$('#closeSidebar')?.addEventListener('click',closeDrawer);
    if(profile){$('#nameSide').textContent=profile.name||'Usuário';$('#roleSide').textContent=profile.role||'Perfil';$('#avatarSide').textContent=profile.initials||'SI';renderSide();}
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
$('#logoutSide').addEventListener('click',logout);$('#closeSidebar')?.addEventListener('click',closeDrawer);$('#menuButton').setAttribute('aria-expanded','false');$('#menuButton').onclick=()=>{$('#sidebar').classList.add('open');$('#sideMask').classList.add('show');$('#menuButton').setAttribute('aria-expanded','true')};$('#sideMask').onclick=closeDrawer;
$('#accountButton').onclick=()=>{$('#profileMenu').hidden=!$('#profileMenu').hidden;renderProfiles()};
function renderProfiles(){const list=$('#profileMenu');let h='<strong>'+clean(profile?.name||'Usuário')+'</strong><p>Perfis atribuídos à conta. A troca altera apenas o contexto da simulação.</p>';
for(const key of [...new Set(profile?.roleKeys||[profile?.roleKey])]){const mod=roleModule(key);const label=key===profile.roleKey?(profile.role||key):key.replace(/^m\d+_/,'').replaceAll('_',' ');h+='<button class="'+(key===selectedRole?'active':'')+'" data-role-key="'+clean(key)+'">'+clean(label)+' · Módulo '+mod+'</button>'}h+='<hr><button id="logoutTop">Sair da conta</button>';list.innerHTML=h;list.querySelectorAll('[data-role-key]').forEach(b=>b.onclick=()=>{const key=b.dataset.roleKey;const mod=roleModule(key);$('#profileMenu').hidden=true;if(can(mod)){openModule(mod);selectedRole=key;frame.contentWindow?.postMessage({sistidIntegration:'set-role',roleKey:key,profile},'*');}});$('#logoutTop').onclick=logout;}
window.addEventListener('popstate',e=>{if(!profile){history.replaceState({loggedOut:true},'',location.pathname);return;}const s=e.state;if(s&&s.module&&can(s.module))openModule(s.module,s.view,false)});
loginFrame.src=MOD_DIRS[1]+'/index.html'+qp;

window.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');$('#profileMenu').hidden=true;}});
window.addEventListener('resize',()=>{if(innerWidth>680){$('#sidebar').classList.remove('open');$('#sideMask').classList.remove('show');}});
