(() => {
const S=window.SISTID, profile=S.getCurrentProfile();
if(!profile)return;
const pages=[['dashboard','Visão geral','dashboard','dashboard:view'],['institutions','Instituições','account_balance','institutions:read'],['communities','Comunidades indígenas','groups','communities:read'],['users',S.hasPermission('users:read')?'Usuários':'Solicitações de acesso','person','users:read'],['access','Perfis e permissões','admin_panel_settings','access:manage'],['audit','Registro de atividades','history','audit:read'],['modules','Módulos do SISTID','apps'],['offline','Dados offline','cloud_off'],['help','Ajuda e documentação','help']];
const roles=S.getRoleKeys(profile).map(key=>S.findRole(key)).filter(Boolean);
const active=roles.find(r=>r.key===profile.roleKey)||roles[0];
window.SISTID_DADOS={modulo:'Governança',rodape:'SISTID · Módulo 1 — Governança Institucional e Intercultural · Protótipo acadêmico',rotaInicial:document.body.dataset.page,perfilInicial:active?.key||'current',perfis:roles.length?roles.map(r=>({id:r.key,rotulo:r.label,nome:profile.name,funcao:r.label,iniciais:profile.initials||S.initials(profile.name)})):[{id:'current',rotulo:profile.role,nome:profile.name,funcao:profile.role,iniciais:profile.initials||S.initials(profile.name)}],navegacao:[{id:'governanca',rotulo:'Governança',icone:'account_balance',filhos:pages.filter(x=>!x[3]||S.hasPermission(x[3])||(x[0]==='users'&&S.canReviewUsers())).map(([id,rotulo,icone])=>({id,rotulo,icone}))}]};
})();
