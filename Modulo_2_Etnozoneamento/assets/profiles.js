/* Simulação local de atores do Módulo 2. Integração futura com o login do Módulo 1. */
(function(){
 const roles={
  A01:{name:'Membro da Comunidade',role:'Participação comunitária',initials:'MC',id:'demo-membro'},
  A02:{name:'Agente de Campo',role:'Agente Ambiental / Campo',initials:'AC',id:'demo-agente'},
  A03:{name:'Analista FUNAI',role:'Analista da FUNAI',initials:'AF',id:'demo-analista'}
 };
 window.SISTIDPodeCadastrar=function(sub){const papel=window.SISTIDPerfilAtual;return ({'2.1':['A01'],'2.2':['A02'],'2.3':['A02'],'2.4':['A02'],'2.5':['A01'],'2.6':['A03'],'2.7':['A01'],area:['A02'],consulta:['A01']})[sub]?.includes(papel)||false};
 const saved=localStorage.getItem('sistid_demo_role_m2');
 window.SISTIDPerfilAtual=roles[saved]?saved:'A02';
 window.SISTIDUsuarioAtual=roles[window.SISTIDPerfilAtual].id;
 const trigger=document.getElementById('profile-trigger'),pop=document.getElementById('profile-popover'),opts=document.getElementById('profile-options');
 function refresh(){const p=roles[window.SISTIDPerfilAtual];window.SISTIDUsuarioAtual=p.id;localStorage.setItem('sistid_demo_role_m2',window.SISTIDPerfilAtual);document.getElementById('sim-avatar').textContent=p.initials;trigger.querySelector('h4').textContent=p.name;trigger.querySelector('.user-info span').textContent=p.role;opts.innerHTML=Object.entries(roles).map(([code,r])=>`<button type="button" data-role="${code}" aria-selected="${code===window.SISTIDPerfilAtual}"><span class="sim-avatar" aria-hidden="true">${r.initials}</span><span><strong>${r.name}</strong><small>${r.role}</small></span></button>`).join('');document.querySelectorAll('#profile-options [data-role]').forEach(el=>el.addEventListener('click',e=>{e.stopPropagation();window.SISTIDPerfilAtual=el.dataset.role;refresh();pop.classList.remove('open');trigger.setAttribute('aria-expanded','false');if(typeof renderAllTables==='function')renderAllTables();if(typeof renderAreasAmbientais==='function')renderAreasAmbientais();if(typeof renderConsultasParticipacao==='function')renderConsultasParticipacao();if(typeof showToast==='function')showToast('Perfil ativo: '+roles[window.SISTIDPerfilAtual].name)}));
 document.querySelectorAll('button[onclick]').forEach(b=>{const act=b.getAttribute('onclick')||'';const matches=act.match(/openCustomModal\(['"](2\.[1-7])['"]\)/);const key=matches?.[1]||(/openAreaAmbientalModal/.test(act)?'area':/openConsultaModal/.test(act)?'consulta':null);if(key){const allowed=window.SISTIDPodeCadastrar(key);b.classList.toggle('sim-disabled',!allowed);b.title=allowed?'':'Ação disponível para outro perfil';}if(/openIndicatorsModal/.test(act)){b.classList.toggle('sim-disabled',window.SISTIDPerfilAtual!=='A03');b.title=window.SISTIDPerfilAtual==='A03'?'':'Apenas Analista da FUNAI';}});
 const slot=document.getElementById('sidebar-slot');if(slot?.contentWindow)slot.contentWindow.postMessage({source:'sistid-demo',type:'profile',...p},'*');
 }
 trigger.addEventListener('click',e=>{if(e.target.closest('#profile-popover'))return;const open=pop.classList.toggle('open');trigger.setAttribute('aria-expanded',String(open))});trigger.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trigger.click()}if(e.key==='Escape'){pop.classList.remove('open');trigger.setAttribute('aria-expanded','false')}});document.addEventListener('click',e=>{if(!trigger.contains(e.target)){pop.classList.remove('open');trigger.setAttribute('aria-expanded','false')}});document.getElementById('sidebar-slot')?.addEventListener('load',refresh);
 refresh();
})();