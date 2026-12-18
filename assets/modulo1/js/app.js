(() => {
const S=window.SISTID;
if(sessionStorage.getItem('sistidDemoAuthenticated')!=='true'||!S.getCurrentProfile()){location.replace('../../../index.html'+(parent!==window?'?sistid=1':''));return;}
const activeProfile=S.getCurrentProfile();
const restrictedProfile=Boolean(activeProfile?.isVisitor||(S.getRoleKeys(activeProfile).length===1&&S.getRoleKeys(activeProfile).includes('comunidade')));
if(restrictedProfile&&!['dashboard','communities','help'].includes(document.body.dataset.page)){location.replace('dashboard.html');return;}
const required={dashboard:'dashboard:view',institutions:'institutions:read',communities:'communities:read',users:'users:read',access:'access:manage',audit:'audit:read'}[document.body.dataset.page];
if(required&&!S.hasPermission(required)&&!(document.body.dataset.page==='users'&&S.canReviewUsers())&&!(document.body.dataset.page==='communities'&&S.hasPermission('communities:public'))){location.replace(S.hasPermission('dashboard:view')?'dashboard.html':'modules.html');return;}
const content=document.getElementById('contentMount');
const tools=document.createElement('section');tools.className='page-tools';tools.innerHTML=`<div class="connection" id="appOfflineStatus" role="status"><span class="status-dot"></span><span id="appOfflineText">Verificando conexão</span></div>`;const heading=content.querySelector('.page-head'); if(heading) heading.append(tools); else content.prepend(tools);
const backdrop=document.getElementById('modalBackdrop');let previous=null,dirty=false;
const form=document.getElementById('recordForm');form.addEventListener('input',()=>dirty=true);form.addEventListener('change',()=>dirty=true);
backdrop.addEventListener('click',e=>{if(e.target.closest('#closeModal,#cancelModal')&&dirty&&!confirm('Descartar as alterações não salvas? Escolha Cancelar para continuar editando.')){e.stopImmediatePropagation();e.preventDefault();}},true);
new MutationObserver(()=>{const opened=backdrop.classList.contains('show');if(opened&&!previous){dirty=false;previous=document.activeElement;document.getElementById('sistid-shell').inert=true;backdrop.querySelector('#closeModal')?.focus();}else if(!opened){document.getElementById('sistid-shell').inert=false;if(previous){previous.focus();previous=null;}}}).observe(backdrop,{attributes:true,attributeFilter:['class']});
backdrop.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('closeModal').click();if(e.key==='Tab'){const a=[...backdrop.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.getClientRects().length);if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus()}}});
})();
