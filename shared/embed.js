/* Ponte de apresentação: comunica rotas sem fundir os JS de equipes diferentes. */
(function(){'use strict';
const q=new URLSearchParams(location.search);if(q.get('sistid')!=='1')return;
const parts=location.pathname.replaceAll('\\','/').split('/');
function announce(){try{parent.postMessage({sistidIntegration:'route',path:location.pathname,hash:location.hash},'*')}catch(e){}}
window.addEventListener('hashchange',announce);window.addEventListener('popstate',announce);
window.addEventListener('load',()=>{announce();
if(location.pathname.includes('SISTID_Projeto_VSCode') || location.pathname.includes('Modulo_5_Monitoramento')){
 document.querySelectorAll('a[href]').forEach(a=>{const v=a.getAttribute('href');if(v && /\.html(?:#.*)?$/.test(v) && !v.includes('sistid=')){a.setAttribute('href',v.includes('#')?v.replace('#','?sistid=1#'):v+'?sistid=1')}});
 document.querySelectorAll('[data-href]').forEach(b=>{const v=b.dataset.href;if(v && /\.html$/.test(v) && !v.includes('sistid='))b.dataset.href=v+'?sistid=1';});
}
window.addEventListener('message',e=>{const d=e.data;if(d?.sistidIntegration!=='set-role')return;
const role=d.roleKey||'';let id='';
if(location.pathname.includes('Modulo_2_'))id=({'m2_membro':'A01','m2_agente':'A02','m2_analista':'A03'})[role];
if(location.pathname.includes('Modulo_3_'))id=({'m3_gestor':'gestor','m3_facilitador':'facilitador','m3_lideranca':'lideranca','m3_participante':'participante','m3_certificador':'gestor'})[role];
if(location.pathname.includes('Modulo_4_'))id=({'m4_pesquisador':'pesquisador','m4_gestor_funai':'gestor_funai','m4_lideranca':'lideranca','m4_tecnico':'tecnico','m4_admin':'administrador'})[role];
if(location.pathname.includes('Modulo_6_'))id=({'m6_gestor':'manager','m6_curador':'curator','m6_servidor':'funai','m6_comunidade':'community'})[role];
if(location.pathname.includes('Modulo_7_'))id=({'m7_gestor':'gestor','m7_usuario':'usuario'})[role];
if(location.pathname.includes('Modulo_8_'))id=({'m8_tecnica':'tecnico','m8_lideranca':'lideranca','m8_agente':'agente','m8_admin':'admin'})[role];
if(!id)return;
if(location.pathname.includes('Modulo_2_')){const profile=document.querySelector('#profile-options [data-role="'+id+'"]');if(profile)profile.click();}
else if(location.pathname.includes('Modulo_3_')){const profile=document.querySelector('#profileMenu [data-role="'+id+'"]');if(profile)profile.click();else{const b=document.querySelector('[data-role="'+id+'"]');b?.click();}}
else if(location.pathname.includes('Modulo_4_')){document.querySelector('#profileMenu [data-profile="'+id+'"]')?.click();}
else if(location.pathname.includes('Modulo_6_')){document.querySelector('[data-profile="'+id+'"]')?.click();}
else if(location.pathname.includes('Modulo_7_')){localStorage.setItem('sistid_m7_profile',id);document.querySelector('#profilePopup [data-profile="'+id+'"]')?.click();}
else if(location.pathname.includes('Modulo_8_')){document.querySelector('[data-profile="'+id+'"]')?.click();}
});});
})();