/* SISTID · Módulo 8 · Laboratório de Imagens Territoriais Indígenas
   Protótipo acadêmico sem servidor. Todos os dados são fictícios. */
(() => {
'use strict';

/* ---------- Utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('pt-BR');
const dec=n=>String(n).replace('.',',');
const dt=v=>v?new Date(`${String(v).slice(0,10)}T12:00:00`).toLocaleDateString('pt-BR'):'-';
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const now=()=>new Date().toLocaleString('pt-BR');
const clone=x=>JSON.parse(JSON.stringify(x));
const norm=v=>v==null||v===''?null:v;

/* ---------- Listas e regras ---------- */
const ACCESS={'Público':'Pode ser divulgado após revisão institucional.','Uso interno':'Restrito à equipe e à gestão do sistema.','Restrito à comunidade':'Somente lideranças e representantes autorizados.','Local sensível':'Localização aproximada (cerca de 1 km). Sem rotas ou pontos exatos.'};
const ALL=Object.keys(ACCESS);
const SITUACOES=['Regularizada','Homologada','Declarada','Delimitada','Em estudo'];
const PHASES=['Em estudo','Delimitada','Declarada','Homologada','Regularizada'];
const MODALIDADES=['Tradicionalmente ocupada','Reserva indígena','Dominial'];
const STAGES=[['Em estudo','Estudos de identificação e delimitação','Funai'],['Delimitada','Contraditório (90 dias) e decisão sobre a declaração dos limites','Funai e Ministério da Justiça e Segurança Pública'],['Declarada','Demarcação física e decreto de homologação','Funai e Presidência da República'],['Homologada','Registro em cartório e na Secretaria do Patrimônio da União','Funai'],['Regularizada','Terra regularizada','Funai']];
const DESINT=['Não iniciada','Em andamento','Concluída','Pós-desintrusão (monitoramento)'];
const CONSENT=['Vigente','Pendente','Revogado'];
const TIPOS_COM=['Aldeia','Acampamento'];
const FORMAS=['Assembleia comunitária (ata)','Termo assinado pela liderança','Registro em áudio ou vídeo','Outra forma, descrita nas observações'];
const PROTOCOLOS=['Possui protocolo de consulta','Em construção','Não possui'];
const SOURCES=['Satélite Landsat','Satélite Sentinel','Satélite CBERS','Satélite (outro)','Drone / VANT','LiDAR','Sensor de campo','Outra'];
const PROCESSES=['Índice de vegetação (NDVI)','Composição colorida','Recorte pelo limite da terra'];
const PROFILES={
 'Equipe técnica':{edit:true,exact:true,levels:ALL,desc:'Cadastra, edita e processa imagens. Vê todos os níveis de acesso e as coordenadas exatas.'},
 'Gestor':{edit:true,exact:true,levels:ALL,desc:'Cadastra, edita e decide sobre alertas. Vê todos os níveis de acesso e as coordenadas exatas.'},
 'Pesquisador':{edit:false,exact:false,levels:['Público','Local sensível'],desc:'Consulta imagens públicas e de locais sensíveis, estas com localização aproximada. Não altera registros.'},
 'Usuário indígena autorizado':{edit:false,exact:false,levels:['Público','Restrito à comunidade','Local sensível'],desc:'Consulta imagens públicas e restritas à comunidade. Locais sensíveis aparecem com localização aproximada.'}
};
const LBL={title:'Título',scene:'ID da cena',territoryId:'Terra',source:'Fonte',platform:'Plataforma',date:'Data de obtenção',lat:'Latitude',lon:'Longitude',areaHa:'Área (ha)',resolution:'Resolução (m)',cloud:'Nuvens (%)',orbitPoint:'Órbita/ponto',level:'Nível',forestPct:'Cobertura florestal (%)',responsible:'Responsável',access:'Nível de acesso',description:'Descrição',file:'Arquivo'};

/* ---------- Dados de demonstração ---------- */
const seed={
 territories:[
  {id:1,name:'Terra Indígena Alfa',uf:'PA',municipio:'Município demonstrativo A',povo:'Povo demonstrativo 1',areaHa:152000,situacao:'Homologada',desintrusao:'Em andamento',access:'Restrito à comunidade',lat:-5.15,lon:-52.35,updated:'2026-10-20',desc:'Território com áreas degradadas em acompanhamento contínuo.',modalidade:'Tradicionalmente ocupada',processo:'08620.000101/2019-11',ato:'Decreto de homologação (fictício)',atoData:'2023-04-28',sobrep:[{tipo:'CAR (SICAR)',desc:'3 inscrições de imóveis rurais sobre a terra',ha:1250,sit:'Em análise'},{tipo:'Sigef (Incra)',desc:'1 parcela certificada sobreposta',ha:480,sit:'Cancelamento solicitado'}]},
  {id:2,name:'Terra Indígena Beta',uf:'MA',municipio:'Município demonstrativo B',povo:'Povo demonstrativo 2',areaHa:83400,situacao:'Declarada',desintrusao:'Pós-desintrusão (monitoramento)',access:'Uso interno',lat:-4.5,lon:-45.9,updated:'2026-09-14',desc:'Área com desintrusão concluída e monitoramento de recuperação.',modalidade:'Tradicionalmente ocupada',processo:'08620.000342/2016-70',ato:'Portaria declaratória (fictícia)',atoData:'2024-02-15',sobrep:[{tipo:'Unidade de conservação',desc:'Unidade estadual fictícia, dupla afetação',ha:5200,sit:'Em negociação'}]},
  {id:3,name:'Terra Indígena Gama',uf:'MT',municipio:'Município demonstrativo C',povo:'Povo demonstrativo 3',areaHa:47900,situacao:'Em estudo',desintrusao:'Não iniciada',access:'Local sensível',lat:-12.7,lon:-56.2,updated:'2026-08-02',desc:'Território em estudo de limites. Localização restrita por sensibilidade.',modalidade:'Tradicionalmente ocupada',processo:'08620.000555/2022-04',ato:'',atoData:'',sobrep:[]}
 ],
 communities:[
  {id:1,territoryId:1,name:'Aldeia demonstrativa 1',population:320,lideranca:'Liderança demonstrativa A',consent:'Vigente',tipo:'Aldeia',familias:74,cr:'Coordenação Regional demonstrativa 1',protocolo:'Possui protocolo de consulta',forma:'Assembleia comunitária (ata)',consentDate:'2025-03-12',consentLog:[{date:'2025-03-12',who:'Equipe técnica',status:'Vigente',forma:'Assembleia comunitária (ata)',obs:'Consentimento inicial para uso de imagens do território neste módulo.'}]},
  {id:2,territoryId:1,name:'Aldeia demonstrativa 2',population:140,lideranca:'Liderança demonstrativa B',consent:'Pendente',tipo:'Aldeia',familias:31,cr:'Coordenação Regional demonstrativa 1',protocolo:'Em construção',forma:'',consentDate:'',consentLog:[{date:'2026-02-10',who:'Gestor',status:'Pendente',forma:'',obs:'Aguardando reunião com a comunidade para apresentar o módulo.'}]},
  {id:3,territoryId:2,name:'Aldeia demonstrativa 3',population:210,lideranca:'Liderança demonstrativa C',consent:'Vigente',tipo:'Aldeia',familias:48,cr:'Coordenação Regional demonstrativa 2',protocolo:'Não possui',forma:'Termo assinado pela liderança',consentDate:'2025-06-20',consentLog:[{date:'2025-06-20',who:'Equipe técnica',status:'Vigente',forma:'Termo assinado pela liderança',obs:'Consentimento registrado após reunião na aldeia.'}]}
 ],
 alerts:[
  {id:1,territoryId:1,date:'2026-10-18',areaHa:42.5,status:'Novo',reason:'',lat:-5.08,lon:-52.28,codigo:'DETER-2026-0001',fonte:'Deter (INPE), simulado',classe:'Desmatamento com solo exposto',sensor:'Satélite de média resolução (simulado)',hist:[{date:'2026-10-19',who:'Sistema',acao:'Alerta recebido',obs:'Importado da fonte integrada.'}]},
  {id:2,territoryId:1,date:'2026-10-02',areaHa:12.1,status:'Em análise',reason:'',lat:-5.22,lon:-52.44,codigo:'DETER-2026-0002',fonte:'Deter (INPE), simulado',classe:'Desmatamento com vegetação',sensor:'Satélite de média resolução (simulado)',hist:[{date:'2026-10-03',who:'Sistema',acao:'Alerta recebido',obs:'Importado da fonte integrada.'},{date:'2026-10-05',who:'Equipe técnica',acao:'Análise iniciada',obs:''}]},
  {id:3,territoryId:2,date:'2026-09-21',areaHa:3.4,status:'Descartado',reason:'Corte de árvores isoladas, sem supressão de área.',motivo:'Outro motivo',lat:-4.56,lon:-45.84,codigo:'DETER-2026-0003',fonte:'Deter (INPE), simulado',classe:'Corte seletivo',sensor:'Satélite de média resolução (simulado)',hist:[{date:'2026-09-22',who:'Sistema',acao:'Alerta recebido',obs:'Importado da fonte integrada.'},{date:'2026-09-25',who:'Gestor',acao:'Descartado',obs:'Outro motivo. Corte de árvores isoladas, sem supressão de área.'}]}
 ],
 images:[
  {id:1,title:'Mosaico Landsat 5 · TI Alfa',scene:'LT05_L2SP_224063_19860801',territoryId:1,lat:-5.15,lon:-52.35,source:'Satélite Landsat',platform:'Landsat 5 TM',date:'1986-08-01',areaHa:152000,resolution:30,cloud:4,orbitPoint:'224/063',level:'L2',forestPct:94,responsible:'Equipe técnica demonstrativa',access:'Restrito à comunidade',description:'Imagem de referência do início da série.',file:'alfa_1986_landsat5.tif',offline:true,pending:false,version:1,history:[]},
  {id:2,title:'Mosaico Landsat 8 · TI Alfa',scene:'LC08_L2SP_224063_20190720',territoryId:1,lat:-5.17,lon:-52.31,source:'Satélite Landsat',platform:'Landsat 8 OLI',date:'2019-07-20',areaHa:152000,resolution:30,cloud:7,orbitPoint:'224/063',level:'L2',forestPct:71,responsible:'Equipe técnica demonstrativa',access:'Restrito à comunidade',description:'Mostra o avanço das áreas abertas ao longo das estradas.',file:'alfa_2019_landsat8.tif',offline:true,pending:false,version:1,history:[]},
  {id:3,title:'Cena Sentinel-2 · TI Alfa',scene:'S2B_MSIL2A_20261010_R081',territoryId:1,lat:-5.12,lon:-52.38,source:'Satélite Sentinel',platform:'Sentinel-2B MSI',date:'2026-10-10',areaHa:152000,resolution:10,cloud:12,orbitPoint:'R081',level:'L2A',forestPct:68,responsible:'Equipe técnica demonstrativa',access:'Restrito à comunidade',description:'Cena recente usada na triagem dos alertas de outubro.',file:'alfa_2026_sentinel2.tif',offline:false,pending:false,version:1,history:[]},
  {id:4,title:'Voo de drone · TI Alfa',scene:'VANT_ALFA_20260912_01',territoryId:1,lat:-5.06,lon:-52.27,source:'Drone / VANT',platform:'VANT demonstrativo',date:'2026-09-12',areaHa:120,resolution:0.05,cloud:null,orbitPoint:null,level:'Ortomosaico',forestPct:null,responsible:'Equipe de campo demonstrativa',access:'Restrito à comunidade',description:'Ortofoto de uma área pequena, feita com autorização da comunidade.',file:'alfa_2026_drone.tif',offline:true,pending:false,version:1,history:[]},
  {id:5,title:'Mosaico Landsat 5 · TI Beta',scene:'LT05_L2SP_221063_19860728',territoryId:2,lat:-4.5,lon:-45.9,source:'Satélite Landsat',platform:'Landsat 5 TM',date:'1986-07-28',areaHa:83400,resolution:30,cloud:2,orbitPoint:'221/063',level:'L2',forestPct:90,responsible:'Equipe técnica demonstrativa',access:'Uso interno',description:'Imagem de referência.',file:'beta_1986_landsat5.tif',offline:true,pending:false,version:1,history:[]},
  {id:6,title:'Mosaico Landsat 8 · TI Beta',scene:'LC08_L2SP_221063_20190805',territoryId:2,lat:-4.53,lon:-45.86,source:'Satélite Landsat',platform:'Landsat 8 OLI',date:'2019-08-05',areaHa:83400,resolution:30,cloud:9,orbitPoint:'221/063',level:'L2',forestPct:84,responsible:'Equipe técnica demonstrativa',access:'Uso interno',description:'Acompanha a recuperação depois da desintrusão.',file:'beta_2019_landsat8.tif',offline:true,pending:false,version:1,history:[]},
  {id:7,title:'Mosaico Landsat 5 · TI Gama',scene:'LT05_L2SP_226071_19860803',territoryId:3,lat:-12.7123,lon:-56.1987,source:'Satélite Landsat',platform:'Landsat 5 TM',date:'1986-08-03',areaHa:47900,resolution:30,cloud:0,orbitPoint:'226/071',level:'L2',forestPct:96,responsible:'Equipe técnica demonstrativa',access:'Local sensível',description:'Imagem de referência. Localização exata restrita.',file:'gama_1986_landsat5.tif',offline:true,pending:false,version:1,history:[]},
  {id:8,title:'Mosaico Landsat 8 · TI Gama',scene:'LC08_L2SP_226071_20190730',territoryId:3,lat:-12.7188,lon:-56.1912,source:'Satélite Landsat',platform:'Landsat 8 OLI',date:'2019-07-30',areaHa:47900,resolution:30,cloud:3,orbitPoint:'226/071',level:'L2',forestPct:93,responsible:'Equipe técnica demonstrativa',access:'Local sensível',description:'Imagem recente. Localização exata restrita.',file:'gama_2019_landsat8.tif',offline:true,pending:false,version:1,history:[]}
 ],
 jobs:[],audit:[],syncQueue:[]
};

/* ---------- Estado ---------- */
const KEY='sistid-m8-lab-v2';
let db,profile='Gestor',online=true;
let view='map',tId=1,imgId=1,noticeVisible=true,modalHandler=null,modalReturn=null,mapObj=null,mapView=null;
let fl={q:'',t:'',s:'',from:'',to:'',cloud:'',off:false},cmp={src:'cadastradas',t:'',a:'',b:'',x:50,mode:'swipe',view:'natural',next:'a'},mapF={t:'',s:'',base:'sat',terr:true,img:true,alert:true},mapSel=null,mapFitAll=false,theme='fundiaria',auditF={from:'',to:'',who:'',cat:'',res:'',q:'',view:'resumida'},auditCheck=null,terF={q:'',uf:'',fase:'',des:''},comF={q:'',t:'',c:''},cId=1;
function loadSaved(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null;}catch(e){return null;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({db,profile,online}));}catch(e){}}
const saved=loadSaved();
db=saved&&saved.db?saved.db:clone(seed);
db.audit=db.audit||[];sealAudit();
db.communities.forEach(c=>{const sd=seed.communities.find(x=>x.id===c.id);if(sd)['tipo','familias','cr','protocolo','forma','consentDate','consentLog'].forEach(k=>{if(c[k]===undefined)c[k]=clone(sd[k]);});if(!c.consentLog)c.consentLog=[];});
db.alerts.forEach(a=>{const sd=seed.alerts.find(x=>x.id===a.id);if(sd)['codigo','fonte','classe','sensor'].forEach(k=>{if(a[k]===undefined)a[k]=clone(sd[k]);});if(!Array.isArray(a.hist))a.hist=sd?clone(sd.hist):[{date:a.date,who:'Sistema',acao:'Alerta recebido',obs:''}];});
db.territories.forEach(t=>{const sd=seed.territories.find(x=>x.id===t.id);if(sd)['modalidade','processo','ato','atoData','sobrep'].forEach(k=>{if(t[k]===undefined)t[k]=clone(sd[k]);});});
if(saved&&PROFILES[saved.profile])profile=saved.profile;
const params=new URLSearchParams(location.search), integrated=parent!==window&&params.get('sistid')==='1';
const nativeProfiles={gestor:'Gestor',tecnica:'Equipe técnica',pesquisador:'Pesquisador',indigena:'Usuário indígena autorizado'};
if(integrated)profile=nativeProfiles[params.get('role')]||'Pesquisador';
if(saved&&typeof saved.online==='boolean')online=saved.online;
if(!db.offFix1){[2,5,7,8].forEach(id=>{const im=db.images.find(x=>x.id===id);if(im&&!im.photo)im.offline=true;});db.offFix1=true;}
db.jobs.forEach(j=>{if(j.status==='Em andamento')j.status='Interrompido';});
const page=$('#pageContent');

/* ---------- Apoio ---------- */
const pick=(id,key)=>db[key].find(x=>x.id===Number(id));
const terr=id=>pick(id,'territories'), image=id=>pick(id,'images');
const tname=id=>terr(id)?.name||'Terra não identificada';
const nid=key=>Math.max(0,...db[key].map(x=>Number(x.id)||0))+1;
const commsOf=id=>db.communities.filter(c=>c.territoryId===Number(id));
const alertsOf=id=>db.alerts.filter(a=>a.territoryId===Number(id));
const isOpen=a=>a.status==='Novo'||a.status==='Em análise';
const openAlerts=()=>db.alerts.filter(isOpen).length;
const can=()=>PROFILES[profile].edit;
const canSee=a=>PROFILES[profile].levels.includes(a);
const exactOk=()=>PROFILES[profile].exact;
const revoked=id=>commsOf(id).some(c=>c.consent==='Revogado');
const blocked=i=>revoked(i.territoryId);
const usable=i=>canSee(i.access)&&!blocked(i)&&(online||i.offline);
const isSat=s=>String(s).startsWith('Satélite');
const ifEdit=h=>can()?h:'';
function imgState(i){if(blocked(i))return 'Bloqueada (consentimento revogado)';if(!online&&!i.offline)return 'Indisponível offline';if(i.pending)return 'Alteração pendente';return 'Disponível';}
const imgSens=i=>i.access==='Local sensível'||terr(i.territoryId)?.access==='Local sensível';
function fmtCoords(lat,lon,sens){const ap=sens&&!exactOk();const f=n=>Number(n).toFixed(ap?2:4).replace('.',',');return `${f(lat)}, ${f(lon)}${ap?' (aproximada, cerca de 1 km)':''}`;}
function imgCoords(i){const ap=imgSens(i)&&!exactOk();return ap?{lat:Math.round(i.lat*100)/100,lon:Math.round(i.lon*100)/100}:{lat:i.lat,lon:i.lon};}
const tag=t=>{const s=String(t);const k=/^(homologad|regularizad|vigente|confirmad|conclu|dispon|sincronizad)/i.test(s)?'ok':/(revogad|descart|rejeit|bloquead|conflito|interromp|indispon)/i.test(s)?'bad':/(declarad|delimitad|andamento|análise|novo|pendente|monitoramento)/i.test(s)?'warn':'neutral';return `<span class="tag ${k}">${esc(s)}</span>`;};
const btn=(action,label,kind='b',data='')=>`<button type="button" class="${kind}" data-action="${action}" ${data}>${label}</button>`;
const title=(h,sub,actions='')=>`<div class="pg-title"><div><h1>${esc(h)}</h1>${sub?`<p>${sub}</p>`:''}</div><div class="row">${actions}</div></div>`;
const box=(h,content,extra='')=>`<section class="box"><div class="box-h"><h2>${h}</h2>${extra}</div><div class="box-b">${content}</div></section>`;
const kv=pairs=>`<dl class="kv">${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const msg=(kind,head,text)=>`<div class="msg ${kind}"><strong>${head}</strong>${text}</div>`;
const table=(heads,rows)=>`<div class="tw"><table class="t"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${heads.length}">Nenhum registro encontrado.</td></tr>`}</tbody></table></div>`;
const row=(...cells)=>`<tr>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`;
const notice=()=>noticeVisible?`<div class="proto"><span><strong>Protótipo acadêmico.</strong> Dados fictícios, sem servidor e sem login. Os registros ficam guardados só neste navegador. Mapas de fundo: Esri World Imagery e OpenStreetMap, carregados da internet.</span><button type="button" data-action="dismiss-notice" aria-label="Fechar aviso"><span class="material-symbols-rounded" aria-hidden="true">close</span></button></div>`:'';
function toast(text,desc){text=String(text||'');if(desc===undefined){const m=text.match(/^(.{6,80}?[.:])\s+(.+)$/);if(m){text=m[1].replace(/[.:]$/,'');desc=m[2];}}const t=$('#toast');t.innerHTML=`<div><p class="toast-t">${esc(text)}</p>${desc?`<p class="toast-d">${esc(desc)}</p>`:''}</div><button type="button" class="toast-x" aria-label="Fechar aviso"><span class="material-symbols-rounded" aria-hidden="true">close</span></button>`;t.querySelector('.toast-x').addEventListener('click',()=>t.classList.remove('show'));t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),4000);}
/* Registro de auditoria: cada entrada guarda data/hora, perfil, ação, alvo e resultado, e é encadeada à anterior por um selo (checksum). */
const fnv=str=>{let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');};
const CATS={Imagem:'Imagens',Processamento:'Imagens',Offline:'Uso offline',Sincronização:'Uso offline',Conexão:'Uso offline',Terra:'Base territorial',Alerta:'Alertas',Consentimento:'Comunidades',Comparação:'Consulta e exportação','Mapa temático':'Consulta e exportação',Consulta:'Consulta e exportação',Exportação:'Consulta e exportação',Perfil:'Acesso',Acesso:'Acesso'};
const KIND_OF=a=>a==='Consulta'?'leitura':(a==='Comparação'||a==='Mapa temático'||a==='Exportação')?'exportação':'alteração';
const auditSig=a=>[a.prev,a.seq,a.ts,a.who,a.action,a.detail,a.result].join('|');
function log(action,detail,o={}){
 const prev=db.audit[0],e={seq:(prev&&prev.seq||0)+1,date:now(),ts:new Date().toISOString(),who:profile,action,cat:CATS[action]||'Outros',kind:KIND_OF(action),detail,result:o.result||'Concluída',prev:prev?prev.hash:'00000000'};
 e.hash=fnv(auditSig(e));db.audit.unshift(e);db.audit=db.audit.slice(0,500);save();
}
function sealAudit(){
 let prev='00000000',seq=0;
 for(let k=db.audit.length-1;k>=0;k--){const e=db.audit[k];
  if(!e.hash){const m=String(e.date).match(/(\d+)\/(\d+)\/(\d+)[, ]+(\d+):(\d+):(\d+)/);e.ts=m?new Date(+m[3],+m[2]-1,+m[1],+m[4],+m[5],+m[6]).toISOString():new Date().toISOString();e.seq=seq+1;e.cat=CATS[e.action]||'Outros';e.kind=KIND_OF(e.action);e.result='Concluída';e.prev=prev;e.hash=fnv(auditSig(e));}
  prev=e.hash;seq=e.seq;}
}
function record(action,detail){log(action,detail);toast(detail);}
const deny=()=>{log('Acesso','Ação não permitida para o perfil.',{result:'Negada'});toast('O seu perfil não tem permissão para esta ação.');return true;};
function options(items,selected='',placeholder='Selecione'){return `<option value="">${placeholder}</option>`+items.map(x=>`<option value="${esc(x.value)}" ${String(x.value)===String(selected)?'selected':''}>${esc(x.label)}</option>`).join('');}
function input(name,label,type='text',value='',required=false,extra=''){return `<label for="field-${name}">${label}${required?'<span class="req"> *</span>':''}</label><input id="field-${name}" name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} ${extra}>`;}
function select(name,label,items,selected='',required=true){return `<label for="field-${name}">${label}</label><select id="field-${name}" name="${name}" ${required?'required':''}>${options(items.map(x=>typeof x==='string'?{value:x,label:x}:x),selected)}</select>`;}
function area(name,label,value=''){return `<label for="field-${name}">${label}</label><textarea id="field-${name}" name="${name}" rows="3">${esc(value)}</textarea>`;}
function openModal(titleText,intro,fields,handler,button='Salvar',eyebrow=''){modalDirty=false;$('#modalDescartar').hidden=true;$('#modalTitle').textContent=titleText;$('#modalIntro').textContent=intro;$('#modalEyebrow').textContent=eyebrow;$('#modalFields').innerHTML=fields;$('#modalSubmit').textContent=button;modalHandler=handler;modalReturn=document.activeElement;$('#dynamicForm').reset();$('#modalBackdrop').hidden=false;$('#modalBackdrop').classList.add('open');$('#modalFields input, #modalFields select, #modalFields textarea')?.focus();}
let modalDirty=false;
function closeModal(){$('#modalBackdrop').classList.remove('open');$('#modalBackdrop').hidden=true;modalHandler=null;modalDirty=false;$('#modalDescartar').hidden=true;modalReturn?.focus();}
function closeModalSafe(){if(modalDirty){$('#modalDescartar').hidden=false;$('#modalContinuar').focus();}else closeModal();}
function download(text,name,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}

/* ---------- Geometria (limites ilustrativos, não são os reais) ---------- */
function blob(lat,lon,r,seedN,n=16){
 let s=seedN*131+17;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280;};
 const pts=[];
 for(let k=0;k<n;k++){const a=(k/n)*Math.PI*2,rr=r*(0.72+rnd()*0.5);pts.push([lat+Math.sin(a)*rr,lon+Math.cos(a)*rr*1.05]);}
 return pts;
}
const radDeg=t=>Math.max(0.05,Math.sqrt(t.areaHa/100)/111*0.62);
const halfDeg=i=>Math.max(0.012,Math.sqrt((i.areaHa||100)/100)/111/2);
function footprint(i){const c=imgCoords(i),h=halfDeg(i);return [[c.lat-h,c.lon-h*1.05],[c.lat+h,c.lon+h*1.05]];}

/* ---------- Mapa interativo (Leaflet) ---------- */
function sidePanel(){
 if(mapSel&&mapSel.kind==='img'){const i=image(mapSel.id);if(i&&canSee(i.access))return `<div class="sel-box"><strong>${esc(i.title)}</strong><span class="mono">${esc(i.scene||'')}</span><br>${esc(i.source)} · ${dt(i.date)}<br>${tag(imgState(i))}<p class="note">Centro: ${fmtCoords(i.lat,i.lon,imgSens(i))}</p><div class="row">${blocked(i)?'':btn('open-image','Abrir imagem','b2',`data-id="${i.id}"`)}${btn('compare-image','Comparar','b2',`data-id="${i.id}"`)}</div></div>`;}
 if(mapSel&&mapSel.kind==='terr'){const t=terr(mapSel.id);if(t&&canSee(t.access)){const imgs=db.images.filter(i=>i.territoryId===t.id&&canSee(i.access));return `<div class="sel-box"><strong>${esc(t.name)}</strong>${esc(t.municipio)} · ${esc(t.uf)} · ${fmt(t.areaHa)} ha<br>${tag(t.situacao)} ${tag(t.desintrusao)}<p class="note">Centro: ${fmtCoords(t.lat,t.lon,t.access==='Local sensível')}</p><div class="row">${btn('territory-detail','Ver terra','b2',`data-id="${t.id}"`)}</div><ul class="list">${imgs.map(i=>`<li><span>${esc(i.scene||i.title)}<span class="sub">${dt(i.date)}</span></span>${btn('open-image','Abrir','bt',`data-id="${i.id}"`)}</li>`).join('')||'<li>Sem imagens liberadas.</li>'}</ul></div>`;}}
 if(mapSel&&mapSel.kind==='alert'){const a=pick(mapSel.id,'alerts');if(a)return `<div class="sel-box"><strong>Alerta de ${dt(a.date)}</strong>${esc(tname(a.territoryId))}<br>${String(a.areaHa).replace('.',',')} ha · ${tag(a.status)}<p class="note">Indício de alteração, ainda sem confirmação.</p>${btn('go-alerts','Ir para alertas','b2')}</div>`;}
 return '<p class="note">Clique em uma terra, em um recorte de imagem ou em um alerta para ver os detalhes.</p>';
}
function initMap(){
 const el=$('#map');if(!el)return;
 if(mapObj){try{mapView={c:mapObj.getCenter(),z:mapObj.getZoom()};mapObj.remove();}catch(e){}mapObj=null;}
 if(typeof L==='undefined'){el.innerHTML='<div class="map-fail">A biblioteca do mapa não foi carregada. Confira se a pasta "leaflet" está junto dos arquivos do protótipo.</div>';return;}
 const map=L.map(el,{zoomControl:true,worldCopyJump:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false});mapObj=map;
 if(mapF.base==='sat')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Imagens: Esri, Maxar, Earthstar Geographics'}).addTo(map);
 if(mapF.base==='osm')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Mapa de ruas: Esri, HERE, Garmin, © OpenStreetMap'}).addTo(map);
 L.control.scale({imperial:false}).addTo(map);
 const all=[],tids=[];const dark=mapF.base!=='osm';
 const onPick=(kind,id)=>()=>{mapSel={kind,id};$('#mapSelBox').innerHTML=sidePanel();};
 if(mapF.img)db.images.filter(i=>!i.derived&&canSee(i.access)&&(!mapF.t||i.territoryId===Number(mapF.t))&&(!mapF.s||i.source===mapF.s)).forEach(i=>{
  const col=blocked(i)?'#A0191E':(!online&&!i.offline)?'#656565':'#EB5A23';
  const r=L.rectangle(footprint(i),{color:col,weight:1.6,dashArray:'5 4',fillColor:col,fillOpacity:.07}).addTo(map);
  r.bindTooltip(`${esc(i.scene||i.title)}<br>${dt(i.date)}`,{sticky:true});r.on('click',onPick('img',i.id));all.push(r);tids.push(i.territoryId);
 });
 if(mapF.terr)db.territories.filter(t=>canSee(t.access)&&t.lat!=null&&t.lon!=null&&(!mapF.t||t.id===Number(mapF.t))).forEach(t=>{
  const sens=t.access==='Local sensível'&&!exactOk();let layer;
  if(sens){layer=L.circle([Math.round(t.lat*100)/100,Math.round(t.lon*100)/100],{radius:5000,color:'#C7B8A7',weight:2,dashArray:'2 6',fillColor:'#C7B8A7',fillOpacity:.15}).addTo(map);layer.bindTooltip(`${esc(t.name)}<br>localização aproximada`,{sticky:true});}
  else{layer=L.polygon(blob(t.lat,t.lon,radDeg(t),t.id),{color:dark?'#FAAA28':'#BC801E',weight:2.4,fillColor:'#FAAA28',fillOpacity:.14}).addTo(map);layer.bindTooltip(`${esc(t.name)}<br>${fmt(t.areaHa)} ha`,{sticky:true});}
  layer.on('click',onPick('terr',t.id));all.push(layer);tids.push(t.id);
 });
 if(mapF.alert)db.alerts.filter(a=>a.lat!=null&&canSee(terr(a.territoryId)?.access)&&!(terr(a.territoryId)?.access==='Local sensível'&&!exactOk())&&(!mapF.t||a.territoryId===Number(mapF.t))).forEach(a=>{
  const m=L.circleMarker([a.lat,a.lon],{radius:7,color:'#fff',weight:1.5,fillColor:isOpen(a)?'#EB5A23':'#656565',fillOpacity:.95}).addTo(map);
  m.bindTooltip(`Alerta · ${dt(a.date)} · ${String(a.areaHa).replace('.',',')} ha`,{sticky:true});m.on('click',onPick('alert',a.id));all.push(m);tids.push(a.territoryId);
 });
 const bar=$('#curLL');
 map.on('mousemove',e=>{bar.textContent=`Lat ${e.latlng.lat.toFixed(4)}  Lon ${e.latlng.lng.toFixed(4)}`;});
 map.on('zoomend',()=>{$('#curZ').textContent=`Zoom ${map.getZoom()}`;});
 if(mapView&&mapView.c){map.setView(mapView.c,mapView.z);}
 else if(all.length){const focus=mapFitAll?null:(Number(mapF.t)||(mapSel&&mapSel.kind==='terr'?mapSel.id:null)||tids[0]);const sub=focus?all.filter((_,k)=>tids[k]===focus):all;const g=L.featureGroup(sub.length?sub:all);map.fitBounds(g.getBounds().pad(0.35),{maxZoom:10});}
 else map.setView([-8,-52],5);
 $('#curZ').textContent=`Zoom ${map.getZoom()}`;
 setTimeout(()=>{try{if(map._loaded&&map._container.isConnected)map.invalidateSize();}catch(e){}},50);
}
function mapPage(){
 const vis=db.images.filter(i=>!i.derived&&canSee(i.access));
 const hiddenT=db.territories.filter(t=>!canSee(t.access)).length;
 const pend=db.syncQueue.filter(q=>q.status==='Pendente'||q.status==='Conflito').length;
 const side=`<h3>Plano de fundo</h3>
  <label class="ck"><input type="radio" name="base" value="sat" ${mapF.base==='sat'?'checked':''}> Imagem de satélite</label>
  <label class="ck"><input type="radio" name="base" value="osm" ${mapF.base==='osm'?'checked':''}> Mapa de ruas</label>
  <label class="ck"><input type="radio" name="base" value="none" ${mapF.base==='none'?'checked':''}> Sem fundo (uso offline)</label>
  <h3>Camadas</h3>
  <label class="ck"><input type="checkbox" data-layer="terr" ${mapF.terr?'checked':''}> Terras Indígenas</label>
  <label class="ck"><input type="checkbox" data-layer="img" ${mapF.img?'checked':''}> Recortes das imagens</label>
  <label class="ck"><input type="checkbox" data-layer="alert" ${mapF.alert?'checked':''}> Alertas territoriais</label>
  <h3>Filtros</h3>
  <div class="row" style="margin-bottom:6px">${btn('fit-all','Enquadrar todas as terras','bt')}</div>
  <select class="sel" id="mapTerr" aria-label="Filtrar por terra">${options(db.territories.filter(t=>canSee(t.access)).map(t=>({value:t.id,label:t.name})),mapF.t,'Todas as terras')}</select>
  <select class="sel" id="mapSrc" aria-label="Filtrar por fonte">${options(SOURCES.map(s=>({value:s,label:s})),mapF.s,'Todas as fontes')}</select>
  <h3>Legenda</h3>
  <div class="lg"><i style="border-color:#FAAA28;background:#FAAA2833"></i>Terra Indígena (limite ilustrativo)</div>
  <div class="lg"><i style="border-color:#EB5A23;border-style:dashed"></i>Recorte de imagem</div>
  <div class="lg"><i style="border-color:#A0191E;border-style:dashed"></i>Imagem bloqueada</div>
  <div class="lg"><i style="border-color:#656565;border-style:dashed"></i>Indisponível offline</div>
  <div class="lg"><i style="border-color:#fff;background:#EB5A23;width:12px;height:12px;border-radius:50%"></i>Alerta em aberto</div>
  <h3>Selecionado</h3><div id="mapSelBox">${sidePanel()}</div>
  <p class="note">${vis.length} imagens liberadas para o perfil "${esc(profile)}"${pend?` · ${pend} na fila de sincronização`:''}${hiddenT?` · ${hiddenT} terra(s) oculta(s)`:''}.</p>`;
 return title('Mapa','Terras, recortes de imagens e alertas sobre uma base cartográfica.',ifEdit(btn('new-image','Cadastrar imagem')))
 +notice()
 +`<div class="mapgrid"><aside class="mapside" aria-label="Camadas e filtros">${side}</aside><div class="mapmain"><div id="map" role="application" aria-label="Mapa interativo"></div><div class="curbar"><span id="curLL">Passe o mouse sobre o mapa</span><span id="curZ"></span></div></div></div>`
 +`<p class="note">Os limites das terras são desenhos ilustrativos, não os limites oficiais. Em locais sensíveis, perfis sem permissão veem só um círculo aproximado. O plano de fundo exige internet.</p>`;
}

/* ---------- Catálogo (RF01 a RF03) ---------- */
const SENSOR_COLOR=i=>/landsat/i.test(i.source)?'#A0191E':/sentinel/i.test(i.source)?'#1E1E1E':/cbers/i.test(i.source)?'#801419':/drone/i.test(i.source)?'#656565':'#656565';
const sensorShort=i=>/landsat/i.test(i.source)?'LANDSAT':/sentinel/i.test(i.source)?'SENTINEL':/cbers/i.test(i.source)?'CBERS':/drone/i.test(i.source)?'DRONE':i.derived?'CAPTURA':'OUTRA';
/* Terreno ilustrativo: o mesmo território gera sempre o mesmo relevo, e só o limiar de floresta muda entre datas.
   Assim a área aberta em uma data fica contida na área aberta da data seguinte, como no desmatamento real. */
const gridCache={};
const hsh=(x,y,t)=>{const v=Math.sin(x*12.9898+y*78.233+t*37.719)*43758.5453;return v-Math.floor(v);};
const CW=6,GC=54,GR=37;
function terrain(tid){
 if(gridCache[tid])return gridCache[tid];
 let sd=tid*977+31;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
 const LX=7,LY=5,lat=[];for(let y=0;y<=LY;y++){lat[y]=[];for(let x=0;x<=LX;x++)lat[y][x]=r();}
 const vals=[];
 for(let y=0;y<GR;y++)for(let x=0;x<GC;x++){const fx=x/GC*LX,fy=y/GR*LY,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,x1=Math.min(LX,x0+1),y1=Math.min(LY,y0+1);const a=lat[y0][x0]*(1-tx)+lat[y0][x1]*tx,b=lat[y1][x0]*(1-tx)+lat[y1][x1]*tx;vals.push(a*(1-ty)+b*ty+(hsh(x,y,tid)-.5)*.2);}
 const sorted=[...vals].sort((m,n)=>m-n);
 const ya=60+r()*90,rv=[r(),r()],br=[];
 for(let k=0;k<7;k++)br.push({x:30+r()*260,dy:(r()>.5?-1:1)*(30+r()*50),dx:(r()-.5)*14});
 return gridCache[tid]={vals,sorted,ya,rv,br};
}
const thrOf=(T,pct)=>T.sorted[Math.min(T.sorted.length-1,Math.floor(T.sorted.length*pct/100))];
const CLS={floresta:'#1f8d49',pastagem:'#edde8e',mosaico:'#ffefc3',agua:'#2532e4',naoobs:'#ffffff'};
/* Miniatura ilustrativa da cena. style: 'natural' (cor natural) ou 'classes' (paleta MapBiomas) */
function quicklook(i,style='natural'){
 if(i.derived)return compositeSvg(i.derived);
 if(i.photo)return `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Imagem importada ${esc(i.scene||i.title)}"><image href="${i.photo}" x="0" y="0" width="320" height="220" preserveAspectRatio="xMidYMid slice"/></svg>`;
 const W=320,H=220,uid=`q${i.id}${style}`,cls=style==='classes';
 let sd=i.id*977+7;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
 let g='';
 if(/drone/i.test(i.source)){
  const cols=cls?[[CLS.floresta,CLS.floresta],[CLS.pastagem,CLS.pastagem],[CLS.mosaico,CLS.mosaico]]:[['#6b8a45','#7a9a4f'],['#b8a46a','#c4b077'],['#4d7a3a','#3f6a30']];
  for(let y=0;y<4;y++)for(let x=0;x<5;x++){const c=cols[Math.floor(r()*cols.length)];g+=`<rect x="${x*64}" y="${y*55}" width="64" height="55" fill="${c[Math.floor(r()*2)]}"/>`;}
  if(!cls){for(let k=0;k<90;k++)g+=`<circle cx="${r()*W}" cy="${r()*H}" r="${3+r()*5}" fill="#2f5a2a" fill-opacity=".55"/>`;g+=`<path d="M0 ${60+r()*80} L${W} ${60+r()*80}" stroke="#d8c79a" stroke-width="6" fill="none"/>`;}
 }else{
  const pct=i.forestPct==null?72:i.forestPct,T=terrain(i.territoryId),thr=thrOf(T,pct);
  for(let y=0;y<GR;y++)for(let x=0;x<GC;x++){const forest=T.vals[y*GC+x]<thr,h=hsh(x,y,7);let f;
   if(cls)f=forest?CLS.floresta:(h<.72?CLS.pastagem:CLS.mosaico);
   else f=forest?['#2a5f43','#2f6849','#255a3e','#2c6446'][Math.floor(h*4)]:['#c8b786','#bba878','#d3c493'][Math.floor(h*3)];
   g+=`<rect x="${x*CW}" y="${y*CW}" width="${CW+.5}" height="${CW+.5}" fill="${f}"/>`;}
  if(!cls){
   g+=`<path d="M0 ${T.ya} Q${W*.3} ${T.ya-30} ${W*.55} ${T.ya+10} T${W} ${T.ya-20}" stroke="#d9c89b" stroke-width="3" fill="none"/>`;
   if(pct<88){const n=Math.min(7,Math.round((90-pct)/5));for(let k=0;k<n;k++){const b=T.br[k];g+=`<path d="M${b.x} ${T.ya+(b.x/W)*10-10} l${b.dx} ${b.dy}" stroke="#d9c89b" stroke-width="2" fill="none"/>`;}}
  }
  g+=`<path d="M${T.rv[0]*W*.4} 0 C${W*.3} ${H*.3} ${W*.7} ${H*.6} ${W*.5+T.rv[1]*80} ${H}" stroke="${cls?CLS.agua:'#35616b'}" stroke-width="4" fill="none" stroke-opacity="${cls?1:.85}"/>`;
 }
 let cl='';const nc=i.cloud==null?0:Math.round(i.cloud/3);for(let k=0;k<nc;k++)cl+=`<ellipse cx="${r()*W}" cy="${r()*H}" rx="${14+r()*26}" ry="${8+r()*16}" fill="#fff" fill-opacity="${cls?1:.88}"/>`;
 const blur=cls?'':`<defs><filter id="b${uid}"><feGaussianBlur stdDeviation="1.4"/></filter><filter id="c${uid}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="${W+120}" height="${H+120}"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
 return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Miniatura ilustrativa de ${esc(i.scene||i.title)}">${blur}<g${cls?'':` filter="url(#b${uid})"`}>${g}</g><g${cls?'':` filter="url(#c${uid})"`}>${cl}</g></svg>`;
}
let catView='cards',catSort='date-desc',selImgs=[];
function filteredImages(){
 const q=fl.q.toLowerCase();
 const list=db.images.filter(i=>canSee(i.access)&&(!fl.t||i.territoryId===Number(fl.t))&&(!fl.s||i.source===fl.s)&&(!fl.from||i.date>=fl.from)&&(!fl.to||i.date<=fl.to)&&(fl.cloud===''||i.cloud==null||i.cloud<=Number(fl.cloud))&&(!fl.off||i.offline)&&`${i.title} ${i.scene} ${i.file} ${i.responsible} ${tname(i.territoryId)}`.toLowerCase().includes(q));
 const cmpF={'date-desc':(a,b)=>b.date.localeCompare(a.date),'date-asc':(a,b)=>a.date.localeCompare(b.date),'cloud':(a,b)=>(a.cloud??101)-(b.cloud??101),'res':(a,b)=>(a.resolution??1e9)-(b.resolution??1e9)}[catSort];
 return list.sort(cmpF);
}
function sceneCard(i){
 const sel=selImgs.includes(i.id),st=imgState(i);
 const cloud=i.cloud!=null?`<div class="cl" title="Cobertura de nuvens"><span style="width:${i.cloud}%"></span></div><small>${i.cloud}% nuvens</small>`:'<small>Sem nuvens (voo)</small>';
 return `<article class="card${sel?' sel':''}${blocked(i)?' blk':''}"><div class="ql">${quicklook(i)}<span class="sens" style="background:${SENSOR_COLOR(i)}">${sensorShort(i)}</span><span class="dtl">${dt(i.date)}</span>${btn('toggle-sel',sel?'✓':'+','pick'+(sel?' on':''),`data-id="${i.id}" aria-label="${sel?'Remover da seleção':'Selecionar para comparar'}" title="Selecionar para comparar"`)}</div>
 <div class="cb"><div class="mono">${esc(i.scene||'-')}</div><div class="ct">${esc(tname(i.territoryId))}</div>${cloud}
 <div class="cm">${i.derived?`<span>${i.derived.ann.length} marcação(ões)</span><span>${esc(i.access)}</span><span>Derivada</span>`:`<span>${i.resolution!=null?dec(i.resolution)+' m':'-'}</span><span>${esc(i.orbitPoint||'sem órbita')}</span><span>${esc(i.level||'-')}</span>`}</div>
 <div class="cs">${tag(st)}${i.offline?'<span class="tag neutral">offline</span>':''}</div>
 <div class="row" style="margin-top:8px">${btn('open-image','Abrir','bt',`data-id="${i.id}"`)}${i.derived?'':btn('show-on-map','Mapa','bt',`data-id="${i.id}"`)}</div></div></article>`;
}
function imagesTable(){
 const list=filteredImages();
 return table(['','ID da cena','Terra','Sensor','Data','Órbita/ponto','Nuvens','Res.','Nível','Situação',''],list.map(i=>row(btn('toggle-sel',selImgs.includes(i.id)?'✓':'+','pick'+(selImgs.includes(i.id)?' on':''),`data-id="${i.id}"`),`<span class="mono">${esc(i.scene||'-')}</span>`,esc(tname(i.territoryId)),`<span class="sens-dot" style="background:${SENSOR_COLOR(i)}"></span>${esc(i.platform||i.source)}`,dt(i.date),esc(i.orbitPoint||'-'),i.cloud!=null?`${i.cloud}%`:'-',i.resolution!=null?`${dec(i.resolution)} m`:'-',esc(i.level||'-'),tag(imgState(i)),btn('open-image','Abrir','bt',`data-id="${i.id}"`))));
}
function catalogResults(){
 const list=filteredImages();
 const selBar=selImgs.length?`<div class="selbar"><span>${selImgs.length} cena(s) selecionada(s): ${selImgs.map(id=>`<span class="mono">${esc(image(id)?.scene||id)}</span>`).join(', ')}</span><span class="row">${btn('compare-selected','Comparar no tempo','b',selImgs.length===2?'':' disabled')}${btn('clear-sel','Limpar','bl')}</span></div>`:'';
 const body=list.length?(catView==='cards'?`<div class="cards">${list.map(sceneCard).join('')}</div>`:imagesTable()):`<div class="empty">Nenhuma cena encontrada com esses filtros. <button type="button" class="bl" data-action="clear-filters">Limpar filtros</button></div>`;
 return selBar+body;
}
function catalogPage(){
 const hidden=db.images.filter(i=>!canSee(i.access)).length;
 const total=filteredImages().length;
 const filters=`<aside class="catside" aria-label="Filtros do catálogo">
  <h3>Busca</h3><input type="search" id="imgSearch" aria-label="Buscar por ID, título ou responsável" class="sel" value="${esc(fl.q)}" placeholder="ID, título ou responsável">
  <h3>Terra</h3><select id="imgTerr" aria-label="Terra" class="sel">${options(db.territories.map(t=>({value:t.id,label:t.name})),fl.t,'Todas')}</select>
  <h3>Fonte</h3><select id="imgSrc" aria-label="Fonte" class="sel">${options(SOURCES.concat(['Registro de comparação']).map(s=>({value:s,label:s})),fl.s,'Todas')}</select>
  <h3>Período</h3><div class="two"><input type="date" id="imgFrom" class="sel" value="${esc(fl.from)}" aria-label="Data inicial"><input type="date" id="imgTo" class="sel" value="${esc(fl.to)}" aria-label="Data final"></div>
  <h3>Nuvens até <b id="cloudLbl">${fl.cloud===''?'qualquer':fl.cloud+'%'}</b></h3><input type="range" id="imgCloud" aria-label="Cobertura máxima de nuvens" min="0" max="100" step="5" value="${fl.cloud===''?100:fl.cloud}" style="width:100%;accent-color:var(--verde2)">
  <label class="ck" style="display:flex;gap:8px;margin-top:10px"><input type="checkbox" id="imgOff" aria-label="Só as imagens disponíveis offline" ${fl.off?'checked':''}> Só as disponíveis offline</label>
  <div class="row" style="margin-top:12px"><button type="button" class="bl" data-action="clear-filters">Limpar filtros</button></div>
  <p class="note">${hidden?`${hidden} imagem(ns) fora do seu perfil. `:''}Miniaturas são ilustrações geradas a partir dos dados cadastrados.</p></aside>`;
 const bar=`<div class="catbar"><span id="catCount">${total} cena(s)</span><span class="row"><label class="note" style="margin:0">Ordenar</label><select id="catSort" aria-label="Ordenar" class="sel" style="width:auto"><option value="date-desc" ${catSort==='date-desc'?'selected':''}>Mais recentes</option><option value="date-asc" ${catSort==='date-asc'?'selected':''}>Mais antigas</option><option value="cloud" ${catSort==='cloud'?'selected':''}>Menos nuvens</option><option value="res" ${catSort==='res'?'selected':''}>Melhor resolução</option></select><span class="seg"><button type="button" data-action="view-cards" class="${catView==='cards'?'on':''}">Cartões</button><button type="button" data-action="view-table" class="${catView==='table'?'on':''}">Tabela</button></span></span></div>`;
 return title('Catálogo de imagens','Cenas cadastradas, com miniatura, nuvens, resolução e situação de uso.',ifEdit(btn('new-image','Cadastrar imagem')))
 +`<div class="catgrid">${filters}<div>${bar}<div id="catResults">${catalogResults()}</div></div></div>`;
}

/* ---------- Detalhe da imagem (RF02, RF04, RF11, RF12) ---------- */
function imagePage(){
 const i=image(imgId);
 const back=btn('go-catalog','← Voltar ao catálogo','b2');
 if(!i||!canSee(i.access))return title('Imagem não encontrada','Esta imagem não existe ou o seu perfil não tem permissão para vê-la.',back);
 if(blocked(i))return title(i.title,'Uso bloqueado.',back)+msg('bad','Consentimento comunitário revogado','Uma comunidade desta terra revogou o consentimento. A imagem não pode ser aberta, comparada, mapeada nem processada enquanto o consentimento não for atualizado.');
 if(!online&&!i.offline)return title(i.title,'Sem conexão.',back)+msg('warn','Indisponível offline','Esta imagem não foi preparada para uso sem internet. Volte a ficar conectado e use "Disponibilizar offline".');
 if(i.derived)return capturePage(i,back);
 const t=terr(i.territoryId),jobs=db.jobs.filter(j=>j.imageId===i.id);
 const meta=kv([['ID da cena',`<span class="mono">${esc(i.scene||'-')}</span>`],['Terra Indígena',esc(t?.name||'-')],['Fonte',esc(i.source)],['Plataforma ou sensor',esc(i.platform||'-')],['Data de obtenção',dt(i.date)],['Órbita/ponto',esc(i.orbitPoint||'-')],['Nível de processamento',esc(i.level||'-')],['Cobertura de nuvens',i.cloud!=null?`${i.cloud}%`:'-'],['Resolução',i.resolution!=null?`${dec(i.resolution)} m`:'-'],['Área representada',i.areaHa!=null?`${fmt(i.areaHa)} ha`:'-'],['Cobertura florestal estimada',i.forestPct!=null?`${i.forestPct}%`:'Sem estimativa'],['Coordenadas do centro',fmtCoords(i.lat,i.lon,imgSens(i))],['Responsável',esc(i.responsible)],['Nível de acesso',esc(i.access)],['Arquivo',esc(i.file||'-')],['Versão do registro',i.version||1],['Uso offline',i.offline?'Disponível':'Não preparada']])+(i.description?`<p class="note">${esc(i.description)}</p>`:'');
 const actions=`<div class="row" style="margin-top:12px">${ifEdit(btn('edit-image','Editar metadados','b2',`data-id="${i.id}"`))}${ifEdit(isSat(i.source)?btn('process-image','Processar imagem','b2',`data-id="${i.id}"`):'')}${btn('toggle-offline',i.offline?'Remover do uso offline':'Disponibilizar offline','b2',`data-id="${i.id}"`)}${btn('compare-image','Comparar no tempo','b2',`data-id="${i.id}"`)}${btn('show-on-map','Ver no mapa','b2',`data-id="${i.id}"`)}</div>`;
 const jobRows=jobs.slice().reverse().map(j=>row(esc(j.type),tag(j.status),`<div class="prog" aria-label="Progresso ${j.progress}%"><span style="width:${j.progress}%"></span></div>`,esc(j.finished||j.started),esc(j.status==='Concluído'?j.result:'-')));
 const hist=i.history.length?`<div class="tl">${i.history.map(h=>`<div><strong>${esc(h.who)} · ${esc(h.date)}${h.offline?' · offline':''}</strong><small>${h.changes.map(c=>`${esc(c.field)}: ${esc(c.from)} → ${esc(c.to)}`).join('; ')}</small></div>`).join('')}</div>`:'<p class="note">Sem alterações registradas.</p>';
 return title(i.title,`${esc(i.source)} · ${dt(i.date)}`,back)+box('Metadados',`<div class="detgrid"><figure class="ql big">${quicklook(i)}<figcaption class="note">Miniatura ilustrativa</figcaption></figure><div>${meta}${actions}</div></div>`)+(isSat(i.source)?box('Processamentos',table(['Processamento','Situação','Progresso','Hora','Resultado'],jobRows)):'')+box('Histórico de alterações',hist);
}

/* ---------- Comparação temporal (RF05) ---------- */
const REAL_IMG={a:'https://svs.gsfc.nasa.gov/vis/a000000/a003100/a003113/rondonia.19860801.jpg',b:'https://svs.gsfc.nasa.gov/vis/a000000/a003100/a003113/rondonia.20010207.jpg'};
const compareList=t=>db.images.filter(i=>i.territoryId===Number(t)&&usable(i)&&i.forestPct!=null).sort((a,b)=>a.date.localeCompare(b.date));
const BIOMA={PA:'Amazônia',MA:'Amazônia',MT:'Cerrado'};
const biomaOf=t=>t.bioma||BIOMA[t.uf]||'-';
const CHG={loss:'#d4271e',gain:'#7dc975',sf:'#bfd8c7',sn:'#f0ecdc'};
function analyze(before,after,t){
 const T=terrain(t.id),tA=thrOf(T,before.forestPct),tB=thrOf(T,after.forestPct);
 const c={loss:0,gain:0,sf:0,sn:0,toPast:0,toMos:0};
 T.vals.forEach((v,k)=>{const fa=v<tA,fb=v<tB;if(fa&&!fb){c.loss++;if(hsh(k%GC,Math.floor(k/GC),7)<.72)c.toPast++;else c.toMos++;}else if(!fa&&fb)c.gain++;else if(fa)c.sf++;else c.sn++;});
 const n=T.vals.length,ha=x=>Math.round(t.areaHa*x/n);
 return {loss:ha(c.loss),gain:ha(c.gain),sf:ha(c.sf),sn:ha(c.sn),toPast:ha(c.toPast),toMos:ha(c.toMos)};
}
function changeSvg(before,after,t){
 const T=terrain(t.id),tA=thrOf(T,before.forestPct),tB=thrOf(T,after.forestPct);let g='';
 T.vals.forEach((v,k)=>{const x=k%GC,y=Math.floor(k/GC),fa=v<tA,fb=v<tB;const f=fa&&!fb?CHG.loss:(!fa&&fb)?CHG.gain:fa?CHG.sf:CHG.sn;g+=`<rect x="${x*CW}" y="${y*CW}" width="${CW+.5}" height="${CW+.5}" fill="${f}"/>`;});
 return `<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa de mudança entre as duas datas">${g}<path d="M${T.rv[0]*128} 0 C96 66 224 132 ${160+T.rv[1]*80} 220" stroke="#5b86c9" stroke-width="3" fill="none"/></svg>`;
}
function chartBox(list,a,b,als=[]){
 const W=900,H=190,L=48,R=20,Tp=14,Bt=30,pw=W-L-R,ph=H-Tp-Bt;
 const d0=new Date(list[0].date),d1=new Date(list[list.length-1].date),sp=Math.max(1,d1-d0),pad=sp*0.04;
 const X=d=>L+((new Date(d)-d0+pad)/(sp+2*pad))*pw,Y=v=>Tp+(1-v/100)*ph;
 let g='';
 for(let v=0;v<=100;v+=25)g+=`<line x1="${L}" y1="${Y(v)}" x2="${W-R}" y2="${Y(v)}" stroke="#DFD4C5"/><text x="${L-8}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="#656565">${v}%</text>`;
 const y0=d0.getFullYear(),y1=d1.getFullYear(),step=y1-y0>25?5:y1-y0>10?2:1;
 for(let y=Math.ceil(y0/step)*step;y<=y1;y+=step){const x=X(`${y}-01-01`);if(x<L||x>W-R)continue;g+=`<line x1="${x}" y1="${Tp}" x2="${x}" y2="${Tp+ph}" stroke="#DFD4C5"/><text x="${x}" y="${H-12}" font-size="11" text-anchor="middle" fill="#656565">${y}</text>`;}
 als.forEach(x=>{if(x.date<list[0].date||x.date>list[list.length-1].date)return;const ax=X(x.date);g+=`<line x1="${ax}" y1="${Tp}" x2="${ax}" y2="${Tp+ph}" stroke="#801419" stroke-width="1.4" stroke-dasharray="4 3"><title>${esc(x.codigo||'Alerta')} · detectado em ${dt(x.date)}</title></line><path d="M${ax-5} ${Tp-2} h10 l-5 8 z" fill="#801419"/>`;});
 g+=`<polyline points="${list.map(i=>`${X(i.date).toFixed(1)},${Y(i.forestPct).toFixed(1)}`).join(' ')}" fill="none" stroke="#1d5a45" stroke-width="2"/>`;
 list.forEach(i=>{const k=[a.id,b.id].indexOf(i.id),on=k>=0;g+=`<circle cx="${X(i.date)}" cy="${Y(i.forestPct)}" r="${on?10:6}" fill="${SENSOR_COLOR(i)}" stroke="${on?'#FAAA28':'#fff'}" stroke-width="${on?3:2}" style="cursor:pointer" tabindex="0" role="button" data-action="cmp-pick" data-id="${i.id}"><title>${esc(i.scene||i.title)} · ${dt(i.date)} · ${i.forestPct}% de floresta</title></circle>`;
  g+=on?`<text x="${X(i.date)}" y="${Y(i.forestPct)+4}" font-size="11" font-weight="600" text-anchor="middle" fill="#fff" pointer-events="none">${k===0?'A':'B'}</text>`:`<text x="${X(i.date)}" y="${Y(i.forestPct)-11}" font-size="11" text-anchor="middle" fill="#1E1E1E">${i.forestPct}%</text>`;});
 return `<div class="cw-chart"><h3 class="cm-h">Linha do tempo das imagens da terra</h3><p class="note" style="margin:0 0 4px">Cada ponto é uma imagem cadastrada, com a cobertura florestal estimada. Clique em um ponto para trocar a imagem A ou B.${als.length?' Os traços vermelhos marcam a data de detecção de alertas, que pode ser posterior à data real do desmatamento.':''}</p><svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Série da cobertura florestal estimada">${g}</svg><div class="lg-row">${['Landsat','Sentinel','CBERS','Drone'].map(n=>`<span><i style="background:${n==='Landsat'?'#A0191E':n==='Sentinel'?'#1E1E1E':n==='CBERS'?'#801419':'#656565'}"></i>${n}</span>`).join('')}</div></div>`;
}
function viewerHtml(before,after,t){
 const view=cmp.view,mode=cmp.mode,sv=i=>quicklook(i,view==='classes'?'classes':'natural');
 const tA=`<span class="cmp-tag left">A · ${dt(before.date)} · ${esc(before.platform||before.source)}</span>`,tB=`<span class="cmp-tag right">B · ${dt(after.date)} · ${esc(after.platform||after.source)}</span>`;
 let html,legend='';
 if(view==='change'){
  html=(before.photo||after.photo)?`<div class="empty">O mapa de mudança só existe para imagens do catálogo ilustrativo. Escolha outra visualização.</div>`:`<div class="cmp"><div class="cmp-layer">${changeSvg(before,after,t)}</div>${tA}${tB}${annLayer()}</div>`;
  legend=[['Perda de floresta',CHG.loss],['Ganho ou regeneração',CHG.gain],['Floresta estável',CHG.sf],['Sem floresta nas duas datas',CHG.sn]].map(([l,c])=>`<span><i class="sw" style="background:${c}"></i>${l}</span>`).join('');
 }else{
  if(view==='classes')legend=[['Floresta',CLS.floresta],['Pastagem',CLS.pastagem],['Mosaico de usos',CLS.mosaico],['Rio, lago',CLS.agua],['Não observado (nuvem)',CLS.naoobs]].map(([l,c])=>`<span><i class="sw" style="background:${c}"></i>${l}</span>`).join('');
  if(mode==='seq')html=seqHtml(t);
  else if(mode==='side')html=`<div class="cmp-side"><div class="cmp"><div class="cmp-layer" data-img="a" style="filter:${adjCss(cmp.adj.a)}">${sv(before)}</div>${tA}</div><div class="cmp"><div class="cmp-layer" data-img="b" style="filter:${adjCss(cmp.adj.b)}">${sv(after)}</div>${tB}</div></div>`;
  else{
   const swipe=mode==='swipe',top=swipe?before:after,bot=swipe?after:before;
   const st=swipe?`clip-path:inset(0 ${100-cmp.x}% 0 0)`:mode==='opacity'?`opacity:${cmp.x/100}`:`clip-path:circle(70px at 50% 50%)`;
   html=`<div class="cmp${mode==='spy'?' spy':''}"><div class="cmp-layer" data-img="${swipe?'b':'a'}" style="filter:${adjCss(cmp.adj[swipe?'b':'a'])}">${sv(bot)}</div><div class="cmp-layer" id="cmpTop" data-img="${swipe?'a':'b'}" style="${st};filter:${adjCss(cmp.adj[swipe?'a':'b'])}">${sv(top)}</div>${tA}${tB}${annLayer()}${swipe?`<div class="cmp-line" id="cmpLine" style="left:${cmp.x}%"></div>`:''}</div>`
    +(mode==='spy'?'<p class="note">Passe o mouse sobre a imagem: dentro do círculo aparece a imagem B.</p>':`<input type="range" min="0" max="100" value="${cmp.x}" id="cmpRange" class="cmp-range" aria-label="${swipe?'Deslizar a cortina entre A e B':'Transparência entre A e B'}"><div class="cmp-ends"><span>${swipe?'mais A':'só A'}</span><span>${swipe?'mais B':'só B'}</span></div>`);
  }
 }
 return html+(legend?`<div class="lg-row" style="flex-wrap:wrap">${legend}</div>`:'');
}
function comparePage(){
 const srcSel=`<div><label for="cmpSrc">Fonte da comparação</label><select id="cmpSrc"><option value="cadastradas" ${cmp.src==='cadastradas'?'selected':''}>Imagens cadastradas (ilustração)</option><option value="real" ${cmp.src==='real'?'selected':''}>Exemplo com imagens reais (Landsat, Rondônia)</option></select></div>`;
 const head=title('Comparação temporal','Duas datas da mesma terra, lado a lado, com o resultado da mudança.');
 if(cmp.src==='real')return head+box('Antes e depois',`<div class="filters">${srcSel}</div>`
  +`<div class="cmp"><img class="cmp-layer-img" src="${REAL_IMG.a}" alt="Imagem Landsat de Rondônia, 1 de agosto de 1986" loading="lazy" onerror="this.parentNode.classList.add('cmp-fail')"><img id="cmpTop" class="cmp-layer-img" src="${REAL_IMG.b}" alt="Imagem Landsat de Rondônia, 7 de fevereiro de 2001" style="clip-path:inset(0 ${100-cmp.x}% 0 0)" loading="lazy" onerror="this.parentNode.classList.add('cmp-fail')"><span class="cmp-tag left">A · 1986</span><span class="cmp-tag right">B · 2001</span><div class="cmp-line" id="cmpLine" style="left:${cmp.x}%"></div><div class="cmp-error">Não foi possível carregar as imagens. Verifique a conexão com a internet.</div></div><input type="range" min="0" max="100" value="${cmp.x}" id="cmpRange" class="cmp-range" aria-label="Deslizar a comparação entre 1986 e 2001"><p class="note">Fonte: NASA Goddard Space Flight Center, Scientific Visualization Studio (Landsat, domínio público). Mostra Rondônia e não uma terra do sistema. Serve de exemplo do desmatamento em espinha de peixe.</p>`);
 const terrs=db.territories.filter(t=>compareList(t.id).length>=2);
 if(!terrs.length)return head+box('Comparação',`<div class="filters">${srcSel}</div><div class="empty"><p><b>Não há duas imagens da mesma terra disponíveis para comparar agora.</b></p><p>Para comparar, a terra precisa ter duas imagens com cobertura florestal estimada, liberadas para o seu perfil${online?'':' e preparadas para uso offline'}.</p><ul class="why">${online?'':'<li>O sistema está <b>offline</b>: só aparecem imagens preparadas para uso offline.</li>'}${profile==='Gestor'||profile==='Equipe técnica'?'':`<li>O perfil <b>${esc(profile)}</b> não vê imagens de acesso restrito.</li>`}</ul><div class="row" style="justify-content:center">${online?'':btn('toggle-connection','Voltar para conectado','b')}${integrated||profile==='Gestor'?'':btn('set-profile','Usar o perfil Gestor','b2','data-p="Gestor"')}</div></div>`);
 const t=terrs.find(x=>x.id===Number(cmp.t))||terrs[0];cmp.t=t.id;
 const list=compareList(t.id);
 let a=list.find(i=>i.id===Number(cmp.a))||list[0],b=list.find(i=>i.id===Number(cmp.b))||list[list.length-1];
 cmp.a=a.id;cmp.b=b.id;
 const akey=`${t.id}-${Math.min(a.id,b.id)}-${Math.max(a.id,b.id)}`;if(cmp.annKey!==akey){cmp.annKey=akey;cmpResetWork();}
 const lab=i=>({value:i.id,label:`${i.scene||i.title} · ${dt(i.date)}`});
 const modes=[['swipe','Cortina'],['opacity','Opacidade'],['spy','Lupa'],['side','Lado a lado'],['seq','Sequência']];
 const controls=`<div class="filters">${srcSel}<div><label for="cmpT">Terra indígena</label><select id="cmpT">${options(terrs.map(x=>({value:x.id,label:x.name})),t.id,'Selecione')}</select></div><div><label for="cmpA">Primeira imagem</label><select id="cmpA">${options(list.map(lab),a.id,'Selecione')}</select></div><div><label for="cmpB">Segunda imagem</label><select id="cmpB">${options(list.map(lab),b.id,'Selecione')}</select></div></div>`;
 if(a.id===b.id)return head+box('Imagens a comparar',controls+msg('warn','Escolha duas imagens diferentes','Selecione datas diferentes para comparar.'))+box('Linha do tempo',chartBox(list,a,b));
 const before=a.date<=b.date?a:b,after=a.date<=b.date?b:a;
 cmp.sel={a:before.id,b:after.id};
 const hasPhoto=!!(before.photo||after.photo);if(hasPhoto&&cmp.view!=='natural')cmp.view='natural';
 const an=analyze(before,after,t),pts=before.forestPct-after.forestPct;
 const al=alertsOf(t.id).filter(x=>x.date>=before.date&&x.date<=after.date),alHa=al.reduce((n,x)=>n+Number(x.areaHa),0);
 const years=((new Date(after.date)-new Date(before.date))/(365.25*86400000)).toFixed(1).replace('.',',');
 const resNote=before.resolution!==after.resolution&&before.resolution!=null&&after.resolution!=null?`${dec(before.resolution)} m (A) e ${dec(after.resolution)} m (B). Resoluções diferentes, compare com cuidado.`:`${dec(before.resolution)} m nas duas imagens`;
 const pctT=v=>`${(v/t.areaHa*100).toFixed(1).replace('.',',')}%`;
 const sw=c=>`<i class="sw" style="background:${c}"></i>`;
 const selV=`<div class="cw-f"><label for="cmpView">Visualização</label><select id="cmpView"><option value="natural" ${cmp.view==='natural'?'selected':''}>Imagem de satélite</option><option value="classes" ${cmp.view==='classes'?'selected':''} ${hasPhoto?'disabled':''}>Classes de cobertura (paleta MapBiomas)</option><option value="change" ${cmp.view==='change'?'selected':''} ${hasPhoto?'disabled':''}>Mapa de mudança entre A e B</option></select></div>`;
 const selM=`<div class="cw-f"><span class="lbl">Modo de comparação</span><span class="seg cw-seg">${modes.map(([v,l])=>`<button type="button" data-action="cmp-mode" data-mode="${v}" class="${cmp.mode===v?'on':''}" ${cmp.view==='change'?'disabled':''}>${l}</button>`).join('')}</span></div>`;
 const laudo=kv([['Código da comparação',`<span class="mono">CMP-${t.id}-${before.id}-${after.id}</span>`],['Terra Indígena',esc(t.name)],['Município / UF',esc(`${t.municipio} / ${t.uf}`)],['Bioma',esc(biomaOf(t))],['Área da terra',`${fmt(t.areaHa)} ha`],['Intervalo entre as imagens',`${years} anos`],['Imagem A (antes)',`${dt(before.date)} (${esc(before.platform||before.source)} - <span class="mono">${esc(before.scene||'')}</span>)`],['Imagem B (depois)',`${dt(after.date)} (${esc(after.platform||after.source)} - <span class="mono">${esc(after.scene||'')}</span>)`],['Cobertura florestal A → B',`${before.forestPct}% → ${after.forestPct}% (${pts>0?'redução':'aumento'} de ${Math.abs(pts)} pontos)`],['Perda estimada de floresta',`${fmt(an.loss)} ha`],['Ganho ou regeneração estimada',`${fmt(an.gain)} ha`],['Resolução',esc(resNote)]]);
 const cross=table(['Território','Fonte','Nome/código','Cruzamento','Ação'],[
  row('Terra Indígena','FUNAI (simulado)',esc(t.name),`${fmt(t.areaHa)} ha`,btn('show-terr-map','Ver no mapa','bt',`data-id="${t.id}"`)),
  row('Alertas no período','INPE DETER (simulado)',`${al.length} alerta(s)`,`${String(alHa.toFixed(1)).replace('.',',')} ha`,btn('go-alerts','Ver alertas','bt')),
  row('Perda estimada nesta comparação','Imagens A e B',`CMP-${t.id}-${before.id}-${after.id}`,`${fmt(an.loss)} ha`,'-'),
  row('Comunidades','Base territorial',`${commsOf(t.id).length} comunidade(s)`,revoked(t.id)?'Consentimento revogado':'Sem bloqueio',btn('go-communities','Ver comunidades','bt'))]);
 const srcT=table(['Nome','Fonte','Atualização','Data da fonte'],[row('Terras Indígenas','FUNAI (simulado)',dt(t.updated),dt(t.updated)),row('Imagem A',esc(before.platform||before.source),dt(before.date),dt(before.date)),row('Imagem B',esc(after.platform||after.source),dt(after.date),dt(after.date)),row('Alertas territoriais','INPE DETER (simulado)',al.length?dt(al.map(x=>x.date).sort().pop()):'-','-')]);
 const trans=table(['De','Para','Área','% da terra'],[
  row(`${sw(CLS.floresta)}Floresta`,`${sw(CLS.pastagem)}Pastagem`,`${fmt(an.toPast)} ha`,pctT(an.toPast)),
  row(`${sw(CLS.floresta)}Floresta`,`${sw(CLS.mosaico)}Mosaico de usos`,`${fmt(an.toMos)} ha`,pctT(an.toMos)),
  row(`${sw(CLS.pastagem)}Sem floresta`,`${sw(CLS.floresta)}Floresta (regeneração)`,`${fmt(an.gain)} ha`,pctT(an.gain)),
  row(`${sw(CLS.floresta)}Floresta`,`${sw(CLS.floresta)}Floresta (sem mudança)`,`${fmt(an.sf)} ha`,pctT(an.sf)),
  row(`${sw(CLS.pastagem)}Sem floresta`,`${sw(CLS.pastagem)}Sem floresta (sem mudança)`,`${fmt(an.sn)} ha`,pctT(an.sn))]);
 const tab=cmp.tab||'laudo',tabs=[['laudo','Laudo'],['occ',`Ocorrências${occOf(cmp.ann).length?' ('+occOf(cmp.ann).length+')':''}`],['rel','Relatório'],['trans','Transições entre as classes'],['cruz','Cruzamentos'],['fontes','Fontes e como ler']];
 const pane=(k,h)=>`<div class="cw-pane ${tab===k?'on':''}" role="tabpanel" data-k="${k}">${h}</div>`;
 const side=`<aside class="cw-side"><h3 class="cm-h" style="margin-top:0">Imagens a comparar</h3>${srcSel.replace('<div>','<div class="cw-f">')}<div class="cw-f"><label for="cmpT">Terra indígena</label><select id="cmpT">${options(terrs.map(x=>({value:x.id,label:x.name})),t.id,'Selecione')}</select></div><div class="cw-f"><label for="cmpA">Primeira imagem (A)</label><select id="cmpA">${options(list.map(lab),a.id,'Selecione')}</select></div><div class="cw-f"><label for="cmpB">Segunda imagem (B)</label><select id="cmpB">${options(list.map(lab),b.id,'Selecione')}</select></div>${selV}${selM}
  <h3 class="cm-h">Resultado desta comparação</h3><dl class="cw-res"><div><dt>Cobertura florestal</dt><dd>${before.forestPct}% <span>→</span> ${after.forestPct}%</dd><small>${pts>0?'Redução':'Aumento'} de ${Math.abs(pts)} pontos em ${years} anos</small></div><div><dt>Perda estimada</dt><dd class="bad">${fmt(an.loss)} ha</dd><small>${pctT(an.loss)} da terra</small></div><div><dt>Ganho ou regeneração</dt><dd>${fmt(an.gain)} ha</dd></div><div><dt>Alertas no período</dt><dd>${al.length}</dd><small>${dec(alHa.toFixed(1))} ha, indícios a conferir</small></div></dl>
  ${qualityHtml(before,after)}</aside>`;
 return head+`<ol class="cw-steps"><li>Escolha as imagens</li><li>Ajuste e marque</li><li>Descreva as ocorrências</li><li>Gere o relatório</li></ol><div class="cw"><div class="cw-main">`+viewerHtml(before,after,t)+`<div id="annBar" class="ann">${annBar()}</div>${adjHtml()}<p class="note">Ilustração gerada a partir da cobertura florestal cadastrada. Não tem valor cartográfico e os dados são fictícios.</p>${chartBox(list,a,b,alertsOf(t.id))}${stripHtml(list,a,b)}</div>${side}</div>`
  +`<div class="cw-tabs" role="tablist" aria-label="Detalhes da comparação">${tabs.map(([k,l])=>`<button type="button" role="tab" aria-selected="${tab===k}" data-action="cmp-tab" data-tab="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}<span class="cw-tabs-r">${btn('print-laudo','Imprimir ou salvar em PDF','b2')}</span></div>`
  +pane('laudo',`<h2 class="cw-h">Laudo da comparação</h2>${laudo}`)
  +pane('occ',tab==='occ'?occPane(before,after,t):'')
  +pane('rel',tab==='rel'?relPane():'')
  +pane('trans',`<h2 class="cw-h">Transições entre as classes</h2>${trans}<p style="margin-top:8px">${btn('export-trans','Exportar CSV','b2',`data-a="${before.id}" data-b="${after.id}"`)}</p>`)
  +pane('cruz',`<h2 class="cw-h">Informações dos cruzamentos</h2>${cross}`)
  +pane('fontes',`<h2 class="cw-h">Fontes de dados usadas</h2>${srcT}<h2 class="cw-h" style="margin-top:16px">Como ler esta comparação</h2><ul class="plain"><li>A perda e o ganho são estimativas sobre uma classificação ilustrativa, na mesma lógica dos mapas anuais de cobertura e uso da terra.</li><li>Alertas são indícios e não confirmam desmatamento. Quem confirma é a equipe responsável, com imagem de antes e de depois, como nos laudos de validação de alertas.</li><li>A data de um alerta é a data em que o sistema detectou a mudança, e pode ser depois da data real do desmatamento, sobretudo quando há nuvens. Por isso os alertas aparecem na linha do tempo como indício, não como data exata.</li><li>Compare imagens da mesma época do ano e com poucas nuvens. A cobertura de nuvens de cada imagem aparece no catálogo.</li></ul>`);
}

/* ---------- Marcações, ocorrências, ajustes e relatório da comparação ---------- */
const ANN_W=320,ANN_H=220,ANN_COLORS=[['#d4271e','Vermelho'],['#e8c34d','Amarelo'],['#ffffff','Branco']],ANN_TOOLS=[['pt','Ponto'],['ln','Linha'],['pg','Área'],['tx','Texto']];
const OCC_TIPOS=['Desmatamento (corte raso)','Degradação da floresta','Queimada ou cicatriz de fogo','Estrada ou ramal novo','Garimpo ou lavra','Pasto ou roça','Regeneração da floresta','Uso tradicional (roça, caminho)','Nuvem ou sombra, sem mudança real','Outra ocorrência'];
const OCC_CONF=['Indício visual','Provável','Confirmada pela equipe','Descartada'];
const adj0=()=>({br:100,ct:100,sat:100,gray:false});
const adjCss=a=>a?`brightness(${a.br}%) contrast(${a.ct}%) saturate(${a.sat}%)${a.gray?' grayscale(1)':''}`:'none';
const rep0=()=>({objetivo:'',conclusao:'',enc:''});
Object.assign(cmp,{ann:[],cur:null,annOn:false,tool:'pt',color:'#d4271e',annKey:'',sel:null,annSeq:0,adj:{a:adj0(),b:adj0()},adjT:'ab',rep:rep0(),fromId:null});
function cmpResetWork(){Object.assign(cmp,{ann:[],cur:null,annOn:false,annSeq:0,adj:{a:adj0(),b:adj0()},adjT:'ab',rep:rep0(),fromId:null});}
const cmpDirty=()=>cmp.ann.length>0||cmp.rep.objetivo||cmp.rep.conclusao||cmp.rep.enc;
function cmpGuard(){return !cmpDirty()||confirm('Trocar as imagens apaga as marcações e o texto do relatório desta comparação. Continuar?');}
const occOf=list=>(list||[]).filter(a=>a.t!=='tx');
function annAdd(o){o.id=++cmp.annSeq;if(o.t!=='tx')o.occ={tipo:'',conf:'Indício visual',alerta:'',obs:''};cmp.ann.push(o);}
function annEls(list,cur){
 const X=p=>(p[0]*ANN_W).toFixed(1),Y=p=>(p[1]*ANN_H).toFixed(1),P=a=>a.pts.map(p=>`${X(p)},${Y(p)}`).join(' ');
 const halo='stroke="#1E1E1E" stroke-opacity=".6" stroke-width="4.6" fill="none" stroke-linejoin="round" stroke-linecap="round"';
 let n=0,g='';
 const badge=(a,x,y,k)=>{const c=a.c;return `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}" fill-opacity=".95" stroke="#1E1E1E" stroke-width="1.4"/><text x="${x}" y="${(+y+3.5).toFixed(1)}" font-size="9" font-weight="600" text-anchor="middle" fill="${c==='#ffffff'||c==='#FAAA28'?'#1E1E1E':'#fff'}">${k}</text>`;};
 const draw=(a,live)=>{
  const c=a.c,st=`stroke="${c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"${live?' stroke-dasharray="5 3"':''}`;
  if(a.t==='pt'){n++;g+=badge(a,X(a.p),Y(a.p),n);}
  else if(a.t==='tx')g+=`<text x="${X(a.p)}" y="${Y(a.p)}" font-size="11" font-weight="600" fill="${c}" stroke="#1E1E1E" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${esc(a.text)}</text>`;
  else if(a.pts&&a.pts.length){
   if(!live)n++;
   if(a.t==='pg'&&a.pts.length>=3)g+=`<polygon points="${P(a)}" ${halo}/><polygon points="${P(a)}" ${st} fill="${c}" fill-opacity=".18"/>`;
   else g+=`<polyline points="${P(a)}" ${halo}/><polyline points="${P(a)}" ${st} fill="none"/>`;
   if(live)a.pts.forEach(p=>{g+=`<circle cx="${X(p)}" cy="${Y(p)}" r="3" fill="#fff" stroke="${c}" stroke-width="1.6"/>`;});
   else{const cx=a.pts.reduce((s,p)=>s+p[0],0)/a.pts.length,cy=a.pts.reduce((s,p)=>s+p[1],0)/a.pts.length;g+=badge(a,(cx*ANN_W).toFixed(1),(cy*ANN_H).toFixed(1),n);}
  }
 };
 (list||[]).forEach(a=>draw(a,false));if(cur)draw(cur,true);
 return g;
}
function compositeSvg(d,full){
 const A=image(d.a),B=image(d.b),t=A&&terr(A.territoryId);
 const root=`<svg viewBox="0 0 ${ANN_W} ${ANN_H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Captura da comparação com marcações"${full?` xmlns="http://www.w3.org/2000/svg" width="1280" height="880"`:''}>`;
 if(!A||!B||!t)return root+`<rect width="${ANN_W}" height="${ANN_H}" fill="#EADFD1"/><text x="160" y="112" font-size="12" text-anchor="middle" fill="#656565">Imagens de origem indisponíveis</text></svg>`;
 const st=d.view==='classes'?'classes':'natural',fit=s=>s.replace('<svg viewBox',`<svg x="0" y="0" width="${ANN_W}" height="${ANN_H}" viewBox`),cid=`cp${d.a}x${d.b}`,ad=d.adj||{},fa=`<g style="filter:${adjCss(ad.a)}">`,fb=`<g style="filter:${adjCss(ad.b)}">`;
 let body='';
 if(d.view==='change'&&!A.photo&&!B.photo)body=fit(changeSvg(A,B,t));
 else if(d.mode==='opacity')body=fa+fit(quicklook(A,st))+`</g><g opacity="${d.x/100}"><g style="filter:${adjCss(ad.b)}">${fit(quicklook(B,st))}</g></g>`;
 else{const w=ANN_W*d.x/100;body=fb+fit(quicklook(B,st))+`</g><clipPath id="${cid}"><rect x="0" y="0" width="${w}" height="${ANN_H}"/></clipPath><g clip-path="url(#${cid})">${fa}${fit(quicklook(A,st))}</g></g><rect x="${w-1}" y="0" width="2" height="${ANN_H}" fill="#fff"/>`;}
 const tag=(x,anch,txt)=>`<rect x="${anch==='start'?x:x-104}" y="5" width="104" height="14" rx="2" fill="#000" fill-opacity=".62"/><text x="${anch==='start'?x+5:x-5}" y="15" font-size="8.5" fill="#fff" text-anchor="${anch}">${txt}</text>`;
 return root+body+tag(5,'start',`A · ${dt(A.date)}`)+tag(ANN_W-5,'end',`B · ${dt(B.date)}`)+annEls(d.ann,null)+`</svg>`;
}
function curCapture(){const s=cmp.sel;if(!s)return null;return {a:s.a,b:s.b,view:cmp.view,mode:cmp.mode==='opacity'?'opacity':'swipe',x:cmp.x,ann:clone(cmp.ann),adj:clone(cmp.adj),rep:clone(cmp.rep)};}
function annLayer(){return `<svg id="annSvg" class="ann-svg${cmp.annOn?' on':''}" viewBox="0 0 ${ANN_W} ${ANN_H}" preserveAspectRatio="none" aria-hidden="true">${annEls(cmp.ann,cmp.cur)}</svg>`;}
function annBar(){
 const on=cmp.annOn,n=cmp.ann.length,hint={pt:'Clique na imagem para pôr um ponto numerado.',ln:'Clique para pôr os vértices da linha e depois em Concluir.',pg:'Clique para pôr os vértices da área e depois em Concluir.',tx:'Clique onde o texto deve ficar.'}[cmp.tool];
 const left=on?`<button type="button" class="b" data-action="ann-toggle">Terminar marcação</button><span class="seg" role="group" aria-label="Ferramenta">${ANN_TOOLS.map(([v,l])=>`<button type="button" data-action="ann-tool" data-tool="${v}" class="${cmp.tool===v?'on':''}">${l}</button>`).join('')}</span><span class="ann-cols" role="group" aria-label="Cor">${ANN_COLORS.map(([c,l])=>`<button type="button" data-action="ann-color" data-c="${c}" class="ann-sw${cmp.color===c?' on':''}" style="background:${c}" aria-label="${l}" title="${l}"></button>`).join('')}</span>${cmp.cur?`<button type="button" class="b2" data-action="ann-finish">Concluir</button>`:''}<button type="button" class="bl" data-action="ann-undo">Desfazer</button><button type="button" class="bl" data-action="ann-clear">Limpar tudo</button>`
  :`<button type="button" class="b2" data-action="ann-toggle">Marcar a imagem</button><span class="note" style="margin:0">${n?`${n} marcação(ões). Descreva cada uma na aba Ocorrências.`:'Marque pontos, linhas, áreas e textos sobre a comparação.'}</span>`;
 return `<div class="ann-row"><div class="ann-l">${left}</div><div class="ann-r">${btn('ann-png','Baixar PNG','b2')}${ifEdit(btn('ann-save',cmp.fromId?'Salvar análise':'Salvar no catálogo','b'))}</div></div>${on?`<p class="note" style="margin:4px 0 0">${hint}</p>`:''}`;
}
function annRefresh(){const s=$('#annSvg');if(s)s.innerHTML=annEls(cmp.ann,cmp.cur);const b=$('#annBar');if(b)b.innerHTML=annBar();}
function annClick(e){
 if(!cmp.annOn)return;const r=e.currentTarget.getBoundingClientRect();
 const p=[Math.min(1,Math.max(0,(e.clientX-r.left)/(r.width||1))),Math.min(1,Math.max(0,(e.clientY-r.top)/(r.height||1)))],c=cmp.color,tl=cmp.tool;
 if(tl==='pt'){annAdd({t:'pt',p,c});annRefresh();}
 else if(tl==='tx')openModal('Texto da marcação','O texto aparece sobre a imagem.',input('text','Texto','text','',true,'maxlength="50"'),f=>{const v=f.text.trim();if(!v)throw Error('Escreva o texto.');annAdd({t:'tx',p,text:v,c});annRefresh();},'Adicionar','Marcação');
 else{if(!cmp.cur||cmp.cur.t!==tl)cmp.cur={t:tl,pts:[],c};cmp.cur.pts.push(p);annRefresh();}
}
function annFinish(){const c=cmp.cur;if(!c)return;if(c.pts.length<(c.t==='pg'?3:2))return toast(c.t==='pg'?'Uma área precisa de pelo menos 3 pontos.':'Uma linha precisa de pelo menos 2 pontos.');cmp.cur=null;annAdd(c);annRefresh();}
function annDims(A){const ha=A&&A.areaHa>0?A.areaHa:null;if(!ha)return null;const w=Math.sqrt(ha/100*(ANN_W/ANN_H));return {w,h:w*ANN_H/ANN_W};}
function annMeasure(a,A){
 if(a.t==='pt')return {txt:'-'};const d=annDims(A);if(!d)return {txt:'sem área da imagem'};
 if(a.t==='ln'){let L=0;for(let k=1;k<a.pts.length;k++)L+=Math.hypot((a.pts[k][0]-a.pts[k-1][0])*d.w,(a.pts[k][1]-a.pts[k-1][1])*d.h);return {km:L,txt:`${L.toFixed(2).replace('.',',')} km`};}
 let s=0;const p=a.pts;for(let k=0;k<p.length;k++){const q=p[(k+1)%p.length];s+=p[k][0]*q[1]-q[0]*p[k][1];}
 const ha=Math.abs(s)/2*d.w*d.h*100;return {ha,txt:`${ha.toFixed(1).replace('.',',')} ha`};
}
function downloadPng(d,name){
 const img=new Image();
 img.onload=()=>{const c=document.createElement('canvas');c.width=1280;c.height=880;c.getContext('2d').drawImage(img,0,0,1280,880);c.toBlob(b=>{const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500);},'image/png');};
 img.onerror=()=>toast('Não foi possível gerar o PNG neste navegador.');
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(compositeSvg(d,true));
}
/* ajustes da imagem */
function adjTargets(){return cmp.adjT==='a'?['a']:cmp.adjT==='b'?['b']:['a','b'];}
function adjHtml(){
 const v=cmp.adj[adjTargets()[0]];
 const sl=(id,l,min,max,val)=>`<div class="cw-f"><label for="${id}">${l} <output id="${id}O">${val}%</output></label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"></div>`;
 return `<details class="cw-adj"${cmp.adjOpen?' open':''}><summary>Ajustes da imagem</summary><div class="cw-adj-b"><div class="cw-f"><label for="adjT">Aplicar em</label><select id="adjT"><option value="ab" ${cmp.adjT==='ab'?'selected':''}>Imagens A e B</option><option value="a" ${cmp.adjT==='a'?'selected':''}>Só a imagem A</option><option value="b" ${cmp.adjT==='b'?'selected':''}>Só a imagem B</option></select></div>${sl('adjBr','Brilho',50,150,v.br)}${sl('adjCt','Contraste',50,200,v.ct)}${sl('adjSat','Saturação',0,200,v.sat)}<label class="cw-chk"><input type="checkbox" id="adjGray" ${v.gray?'checked':''}> Tons de cinza</label><div class="row">${btn('adj-veg','Realçar vegetação','bl')}${btn('adj-reset','Zerar ajustes','bl')}</div><p class="note" style="margin:6px 0 0">Muda só a exibição e o relatório. O arquivo original não é alterado.</p></div></details>`;
}
function adjApply(){$$('[data-img]').forEach(e=>{e.style.filter=adjCss(cmp.adj[e.dataset.img]);});}
function adjBind(){
 const set=(k,val)=>{adjTargets().forEach(x=>{cmp.adj[x][k]=val;});adjApply();};
 [['adjBr','br'],['adjCt','ct'],['adjSat','sat']].forEach(([id,k])=>$('#'+id)?.addEventListener('input',e=>{const n=Number(e.target.value);const o=$('#'+id+'O');if(o)o.textContent=n+'%';set(k,n);}));
 $('#adjGray')?.addEventListener('change',e=>set('gray',e.target.checked));
 $('#adjT')?.addEventListener('change',e=>{cmp.adjT=e.target.value;cmp.adjOpen=true;render();});
 $('.cw-adj')?.addEventListener('toggle',e=>{cmp.adjOpen=e.target.open;});
}
/* ocorrências */
function occPane(A,B,t){
 const oc=occOf(cmp.ann);let n=0,ha=0,km=0;
 const rows=oc.map(a=>{n++;const m=annMeasure(a,A);if(m.ha)ha+=m.ha;if(m.km)km+=m.km;const o=a.occ;const al=o.alerta?alertsOf(t.id).find(x=>String(x.id)===String(o.alerta)):null;
  return row(`<b>${n}</b>`,{pt:'Ponto',ln:'Linha',pg:'Área'}[a.t],o.tipo?esc(o.tipo):'<span class="tag warn">Sem descrição</span>',esc(o.conf),m.txt,al?esc(al.codigo||'Alerta '+al.id):'-',esc(o.obs||'-'),`${btn('occ-edit','Descrever','bt',`data-id="${a.id}"`)} ${btn('occ-del','Remover','bt',`data-id="${a.id}"`)}`);});
 const sum=oc.length?`<p class="note">${oc.length} marcação(ões)${ha?`, ${ha.toFixed(1).replace('.',',')} ha em áreas`:''}${km?`, ${km.toFixed(2).replace('.',',')} km em linhas`:''}. As medidas são aproximadas, calculadas sobre a área representada pela imagem A${annDims(A)?'':' (sem área informada)'}.</p>`:'';
 return `<h2 class="cw-h">Ocorrências nos locais marcados</h2><p class="note">Cada marcação feita sobre a imagem vira uma linha aqui. Diga o que foi visto, o grau de certeza e, se for o caso, o alerta relacionado. Ocorrência é leitura visual de quem analisa, não confirmação de campo.</p>${oc.length?table(['Nº','Marcação','Ocorrência','Certeza','Medida','Alerta','Observação',''],rows)+sum+`<div class="row" style="margin-top:8px">${btn('occ-csv','Exportar ocorrências (CSV)','b2')}</div>`:'<div class="empty">Nenhuma marcação ainda. Use "Marcar a imagem" acima da comparação para pôr pontos, linhas e áreas nos locais que quer descrever.</div>'}`;
}
function formOcc(id){
 const a=cmp.ann.find(x=>String(x.id)===String(id));if(!a||!a.occ)return;const t=terr(cmp.t),o=a.occ;
 openModal('Descrever a ocorrência','Registre o que a imagem mostra neste local.',
  select('tipo','O que foi observado',OCC_TIPOS,o.tipo)+select('conf','Grau de certeza',OCC_CONF,o.conf)
  +`<label for="field-alerta">Alerta relacionado (opcional)</label><select id="field-alerta" name="alerta">${options(alertsOf(t.id).map(x=>({value:x.id,label:`${x.codigo||'Alerta '+x.id} · ${dt(x.date)}`})),o.alerta||'','Nenhum')}</select>`
  +area('obs','Observação',o.obs),
  f=>{if(!f.tipo)throw Error('Escolha o que foi observado.');Object.assign(o,{tipo:f.tipo,conf:f.conf||OCC_CONF[0],alerta:f.alerta||'',obs:String(f.obs||'').trim()});record('Comparação','Ocorrência descrita na comparação temporal.');render();},'Salvar','Ocorrência');
}
/* relatório */
const nl=x=>esc(x).replace(/\n/g,'<br>');
function reportCtx(){
 const s=cmp.sel,A=s&&image(s.a),B=s&&image(s.b),t=A&&terr(A.territoryId);if(!t||!B)return null;
 const hasNum=A.forestPct!=null&&B.forestPct!=null;
 return {A,B,t,an:hasNum?analyze(A,B,t):null,al:alertsOf(t.id).filter(x=>x.date>=A.date&&x.date<=B.date),code:`CMP-${t.id}-${A.id}-${B.id}`};
}
function reportInner(d){
 const c=reportCtx();if(!c)return '<p class="note">Escolha duas imagens para montar o relatório.</p>';
 const {A,B,t,an,al,code}=c,rp=d?d.rep||rep0():cmp.rep,ann=d?d.ann:cmp.ann,ad=d?d.adj:cmp.adj;
 const dd=d||curCapture(),yrs=((new Date(B.date)-new Date(A.date))/(365.25*86400000)).toFixed(1).replace('.',',');
 const oc=occOf(ann),ex=['Sensor','Resolução','Nuvens'];
 const sec=(n,h,b)=>`<section class="rp-s"><h3>${n}. ${h}</h3>${b}</section>`;
 const secured=t.access!=='Público'?`<p class="rp-warn">Documento com acesso restrito (${esc(t.access)}). Não divulgar fora da equipe autorizada e das comunidades envolvidas.</p>`:'';
 const imgs=table(['','Cena','Data','Sensor','Resolução','Nuvens'],[A,B].map((i,k)=>row(k?'B (depois)':'A (antes)',`<span class="mono">${esc(i.scene||i.title)}</span>`,dt(i.date),esc(i.platform||i.source),i.resolution!=null?`${dec(i.resolution)} m`:'-',i.cloud!=null?`${i.cloud}%`:'-')));
 const res=an?`<p>Cobertura florestal estimada de ${A.forestPct}% (A) para ${B.forestPct}% (B), uma ${A.forestPct>=B.forestPct?'redução':'ampliação'} de ${Math.abs(A.forestPct-B.forestPct)} pontos em ${yrs} anos. Perda estimada de ${fmt(an.loss)} ha (${(an.loss/t.areaHa*100).toFixed(1).replace('.',',')}% da terra) e ganho ou regeneração de ${fmt(an.gain)} ha.</p>`+table(['De','Para','Área'],[row('Floresta','Pastagem',`${fmt(an.toPast)} ha`),row('Floresta','Mosaico de usos',`${fmt(an.toMos)} ha`),row('Sem floresta','Floresta (regeneração)',`${fmt(an.gain)} ha`)]):'<p>As imagens não têm estimativa de cobertura florestal. Não há números de perda ou ganho.</p>';
 let k=0;const occT=oc.length?table(['Nº','Ocorrência','Certeza','Medida','Alerta','Observação'],oc.map(a=>{k++;const m=annMeasure(a,A),o=a.occ,al1=o.alerta?alertsOf(t.id).find(x=>String(x.id)===String(o.alerta)):null;return row(String(k),`${esc(o.tipo||'Sem descrição')} (${{pt:'ponto',ln:'linha',pg:'área'}[a.t]})`,esc(o.conf),m.txt,al1?esc(al1.codigo||''):'-',esc(o.obs||'-'));})):'<p>Nenhuma ocorrência foi marcada nesta comparação.</p>';
 const alT=al.length?table(['Código','Data de detecção','Área','Situação'],al.map(x=>row(esc(x.codigo||'Alerta '+x.id),dt(x.date),`${String(x.areaHa).replace('.',',')} ha`,esc(x.status)))):'<p>Nenhum alerta cadastrado entre as datas das duas imagens.</p>';
 const cs=commsOf(t.id),lim=[];
 lim.push('As figuras são ilustrações montadas a partir de dados fictícios do protótipo. Não têm valor cartográfico.');
 if(A.source!==B.source)lim.push('As imagens vêm de sensores diferentes, o que pode afetar a comparação.');
 if(A.resolution!=null&&B.resolution!=null&&A.resolution!==B.resolution)lim.push(`As resoluções são diferentes (${dec(A.resolution)} m e ${dec(B.resolution)} m).`);
 if((A.cloud||0)>30||(B.cloud||0)>30)lim.push('Há muita nuvem em pelo menos uma das imagens.');
 lim.push('A data de um alerta é a de detecção, e pode ser posterior à data real da mudança.');
 lim.push('As ocorrências são leitura visual de quem fez a análise e não substituem a confirmação em campo.');
 const adjUsed=['a','b'].some(x=>JSON.stringify(ad[x])!==JSON.stringify(adj0()));
 if(adjUsed)lim.push('Foram aplicados ajustes de brilho, contraste ou cor na exibição das imagens.');
 return `<header class="rp-h"><p class="rp-org">SISTID · Laboratório de Imagens Territoriais Indígenas</p><h2>Relatório de comparação temporal</h2><p class="rp-sub">${esc(t.name)} · ${esc(t.municipio)} / ${esc(t.uf)}</p><p class="rp-code">${code} · gerado em ${dt(today())}</p></header>${secured}`
 +sec(1,'Identificação',kv([['Terra Indígena',esc(t.name)],['Município / UF',`${esc(t.municipio)} / ${esc(t.uf)}`],['Bioma',esc(biomaOf(t))],['Período comparado',`${dt(A.date)} a ${dt(B.date)} (${yrs} anos)`],['Elaborado por',`${esc(profile)}`],['Nível de acesso',esc(t.access)]]))
 +sec(2,'Objetivo',`<p>${rp.objetivo.trim()?nl(rp.objetivo):`Comparar duas datas da ${esc(t.name)} para identificar mudanças na cobertura da terra.`}</p>`)
 +sec(3,'Imagens utilizadas',imgs)
 +sec(4,'Resultado da comparação',res)
 +sec(5,'Ocorrências observadas',`<figure class="rp-fig">${compositeSvg(dd,false)}<figcaption>Figura 1. Imagem A à esquerda e imagem B à direita, com as marcações numeradas.</figcaption></figure>`+occT)
 +sec(6,'Alertas no período',alT)
 +sec(7,'Comunidades e consentimento',`<p>${cs.length} comunidade(s) cadastrada(s) nesta terra. ${revoked(t.id)?'Há consentimento revogado: o uso das imagens está bloqueado.':'Não há bloqueio por consentimento.'}</p>`)
 +sec(8,'Limitações',`<ul>${lim.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)
 +sec(9,'Conclusão e encaminhamentos',`<p>${rp.conclusao.trim()?nl(rp.conclusao):'<em>Conclusão ainda não escrita.</em>'}</p>${rp.enc.trim()?`<p><b>Encaminhamentos:</b><br>${nl(rp.enc)}</p>`:''}`)
 +`<footer class="rp-f"><div><span></span>${esc(profile)}<small>Elaboração · ${dt(today())}</small></div><div><span></span><small>Revisão e assinatura</small></div></footer>`;
}
function relPane(){
 return `<h2 class="cw-h">Relatório da análise</h2><p class="note">O relatório junta os dados da comparação, as ocorrências marcadas, os alertas do período e as limitações. Escreva abaixo o objetivo, a conclusão e os encaminhamentos. O resto é preenchido sozinho.</p>
 <div class="rp-form"><div class="cw-f"><label for="rpObj">Objetivo da análise</label><textarea id="rpObj" rows="2">${esc(cmp.rep.objetivo)}</textarea></div><div class="cw-f"><label for="rpCon">Conclusão</label><textarea id="rpCon" rows="4">${esc(cmp.rep.conclusao)}</textarea></div><div class="cw-f"><label for="rpEnc">Encaminhamentos (ex.: Funai, Ibama, Polícia Federal, MPF)</label><textarea id="rpEnc" rows="3">${esc(cmp.rep.enc)}</textarea></div></div>
 <div class="row rp-act">${btn('print-report','Imprimir ou salvar em PDF','b2')}${btn('rp-html','Baixar relatório (HTML)','b2')}${btn('ann-png','Baixar figura (PNG)','b2')}${ifEdit(btn('ann-save',cmp.fromId?'Salvar análise':'Salvar no catálogo','b'))}</div>
 <article class="rp-doc" id="rpDoc">${reportInner()}</article>`;
}
function rpBind(){
 [['rpObj','objetivo'],['rpCon','conclusao'],['rpEnc','enc']].forEach(([id,k])=>$('#'+id)?.addEventListener('input',e=>{cmp.rep[k]=e.target.value;const r=$('#rpDoc');if(r)r.innerHTML=reportInner();}));
}
const RP_CSS='body{font:14px/1.5 Google Sans,Arial,sans-serif;color:#1E1E1E;max-width:820px;margin:24px auto;padding:0 16px}h2{margin:.2em 0}h3{font-size:14px;border-bottom:1px solid #C7B8A7;padding-bottom:3px;margin:18px 0 6px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid #C7B8A7;padding:4px 6px;text-align:left;vertical-align:top}th{background:#FAF0E1}svg{width:100%;height:auto;display:block}.rp-org{margin:0;font-size:12px;color:#656565;text-transform:uppercase}.rp-sub{margin:0}.rp-code{font-size:12px;color:#656565}.rp-warn{border-left:4px solid #D58D1C;background:#FCE6B8;padding:6px 10px}figcaption{font-size:12px;color:#656565}dl{margin:0}dt{font-size:12px;color:#656565}dd{margin:0 0 6px}.rp-f{display:flex;gap:40px;margin-top:36px}.rp-f div{flex:1;text-align:center;font-size:14px}.rp-f span{display:block;border-bottom:1px solid #1E1E1E;height:30px;margin-bottom:4px}.tag{padding:0 4px}';

function formCapture(){
 if(!can())return deny();
 const d=curCapture(),A=d&&image(d.a),B=d&&image(d.b),t=A&&terr(A.territoryId);if(!t)return;
 openModal('Salvar no catálogo',`${t.name}: ${dt(A.date)} e ${dt(B.date)}, com ${cmp.ann.length} marcação(ões). A captura fica separada das cenas originais.`,
  (cmp.fromId&&image(cmp.fromId)?`<label for="field-modo">Como salvar</label><select id="field-modo" name="modo"><option value="update">Atualizar o registro aberto</option><option value="new">Criar um registro novo</option></select>`:'')+input('title','Título','text',cmp.fromId&&image(cmp.fromId)?image(cmp.fromId).title:`Registro de comparação · ${t.name} · ${A.date.slice(0,4)} e ${B.date.slice(0,4)}`,true)+area('obs','Observação (o que a análise mostra)',cmp.fromId&&image(cmp.fromId)?image(cmp.fromId).description:''),
  f=>{const ti=f.title.trim();if(!ti)throw Error('Informe o título.');
   const prev=f.modo==='update'&&cmp.fromId?image(cmp.fromId):null;
   if(prev&&prev.derived){if(blocked(prev))throw Error('Consentimento revogado: o registro não pode ser atualizado.');prev.title=ti;prev.description=f.obs.trim();prev.derived=d;prev.version=(prev.version||1)+1;prev.history.unshift({date:now(),who:profile,changes:[{field:'Análise',from:'-',to:'Marcações, ocorrências e relatório atualizados'}]});record('Imagem',`Registro de comparação "${ti}" atualizado.`);navigate('image',prev.id);return;}
   const acc=[A.access,B.access].sort((p,q)=>ALL.indexOf(q)-ALL.indexOf(p))[0],k=db.images.filter(i=>i.derived&&i.derived.a===A.id&&i.derived.b===B.id).length+1;
   const n={id:nid('images'),title:ti,scene:`CMP-${t.id}-${A.id}-${B.id}-${String(k).padStart(2,'0')}`,territoryId:t.id,lat:null,lon:null,source:'Registro de comparação',platform:'Captura com marcações',date:today(),areaHa:null,resolution:null,cloud:null,orbitPoint:null,level:'Derivada',forestPct:null,responsible:profile,access:acc,description:f.obs.trim(),file:'',offline:false,pending:false,version:1,history:[],derived:d};
   db.images.push(n);cmp.fromId=n.id;record('Imagem',`Registro de comparação "${ti}" salvo no catálogo, com ${d.ann.length} marcação(ões).`);navigate('image',n.id);},'Salvar','Catálogo');
}
const ANN_NOME={pt:'Ponto',ln:'Linha',pg:'Área',tx:'Texto'};
function capturePage(i,back){
 const d=i.derived,A=image(d.a),B=image(d.b),t=terr(i.territoryId);
 const meta=kv([['ID do registro',`<span class="mono">${esc(i.scene)}</span>`],['Terra Indígena',esc(t?.name||'-')],['Tipo','Registro de comparação (derivado)'],['Data do registro',dt(i.date)],['Feito por',esc(i.responsible)],['Nível de acesso',`${esc(i.access)}<span class="sub">O mais restrito entre as duas imagens de origem</span>`],['Imagem A (antes)',A?`<span class="mono">${esc(A.scene||A.title)}</span> · ${dt(A.date)} ${btn('open-image','Abrir','bl',`data-id="${A.id}"`)}`:'-'],['Imagem B (depois)',B?`<span class="mono">${esc(B.scene||B.title)}</span> · ${dt(B.date)} ${btn('open-image','Abrir','bl',`data-id="${B.id}"`)}`:'-'],['Visualização',{natural:'Imagem de satélite',classes:'Classes de cobertura',change:'Mapa de mudança'}[d.view]||'-']])+(i.description?`<p class="note">${esc(i.description)}</p>`:'');
 const act=`<div class="row" style="margin-top:12px">${btn('reopen-capture','Reabrir na comparação','b2',`data-id="${i.id}"`)}${btn('ann-png','Baixar PNG','b2',`data-id="${i.id}"`)}</div>`;
 let nn=0;
 return title(i.title,`Registro de comparação · ${dt(i.date)}`,back)+box('Captura',`<div class="detgrid"><div><figure class="ql big">${quicklook(i)}</figure><p class="note">Montada a partir das duas imagens e das marcações. É uma ilustração, sem valor cartográfico.</p></div><div>${meta}${act}</div></div>`)+box('Ocorrências',(()=>{const oc=occOf(d.ann);let q=0;return oc.length?table(['Nº','Marcação','Ocorrência','Certeza','Medida','Observação'],oc.map(a=>{q++;const m=annMeasure(a,A);return row(String(q),{pt:'Ponto',ln:'Linha',pg:'Área'}[a.t],esc(a.occ?.tipo||'Sem descrição'),esc(a.occ?.conf||'-'),m.txt,esc(a.occ?.obs||'-'));})):'<p class="note">Nenhuma ocorrência descrita.</p>';})())+box('Relatório',d.rep&&(d.rep.conclusao||d.rep.objetivo||d.rep.enc)?`${d.rep.objetivo?`<p><b>Objetivo:</b> ${nl(d.rep.objetivo)}</p>`:''}${d.rep.conclusao?`<p><b>Conclusão:</b> ${nl(d.rep.conclusao)}</p>`:''}${d.rep.enc?`<p><b>Encaminhamentos:</b> ${nl(d.rep.enc)}</p>`:''}<div class="row">${btn('reopen-capture','Abrir o relatório completo','b2',`data-id="${i.id}" data-tab="rel"`)}</div>`:'<p class="note">Sem texto de relatório. Reabra na comparação para escrever.</p>');
}

/* ---------- Sequência, atalhos e conferência da comparação ---------- */
let seqTimer=null;Object.assign(cmp,{seq:0,play:false});
function seqIdx(list){cmp.seq=Math.max(0,Math.min(list.length-1,Number(cmp.seq)||0));return cmp.seq;}
function seqFrameHtml(list){
 const i=list[seqIdx(list)],st=cmp.view==='classes'?'classes':'natural';
 const k=cmp.sel&&i.id===cmp.sel.a?'a':cmp.sel&&i.id===cmp.sel.b?'b':'';return `<div class="cmp-layer"${k?` data-img="${k}" style="filter:${adjCss(cmp.adj[k])}"`:''}>${quicklook(i,st)}</div><span class="cmp-tag left">${dt(i.date)} · ${esc(i.platform||i.source)}</span><span class="cmp-tag right">${cmp.seq+1} de ${list.length}</span>`;
}
function seqHtml(t){
 const list=compareList(t.id);
 return `<div class="cmp" id="seqFrame">${seqFrameHtml(list)}</div><div class="seq-ctl"><button type="button" class="bl" data-action="seq-step" data-dir="-1" aria-label="Imagem anterior">◀ Anterior</button><button type="button" class="b2" data-action="seq-play" id="seqPlay">${cmp.play?'Pausar':'Reproduzir'}</button><button type="button" class="bl" data-action="seq-step" data-dir="1" aria-label="Próxima imagem">Próxima ▶</button><input type="range" id="seqRange" min="0" max="${list.length-1}" value="${seqIdx(list)}" aria-label="Escolher a imagem da sequência"></div><p class="note">Mostra as imagens da terra em ordem de data, uma por vez. Para marcar a imagem, use outro modo.</p>`;
}
function seqUpdate(){
 const t=terr(cmp.t);if(!t)return;const list=compareList(t.id);if(!list.length)return;
 const f=$('#seqFrame');if(f)f.innerHTML=seqFrameHtml(list);const r=$('#seqRange');if(r)r.value=cmp.seq;const b=$('#seqPlay');if(b)b.textContent=cmp.play?'Pausar':'Reproduzir';
}
function seqStop(){clearInterval(seqTimer);seqTimer=null;cmp.play=false;}
function seqStep(n,wrap){const list=compareList(cmp.t);if(!list.length)return;let k=seqIdx(list)+n;if(k>=list.length)k=wrap?0:list.length-1;if(k<0)k=0;cmp.seq=k;seqUpdate();}
function seqPlay(){if(cmp.play){seqStop();seqUpdate();return;}cmp.play=true;seqTimer=setInterval(()=>{if(!$('#seqFrame')){seqStop();return;}seqStep(1,true);},1300);seqUpdate();}
function qualityHtml(A,B){
 const dm=(()=>{const d=Math.abs(new Date(A.date).getMonth()-new Date(B.date).getMonth());return Math.min(d,12-d);})();
 const yrs=(new Date(B.date)-new Date(A.date))/(365.25*86400000);
 const rows=[
  ['Sensor',A.source===B.source?['ok',`Mesmo sensor (${sensorShort(A)})`]:['warn',`Sensores diferentes: ${sensorShort(A)} e ${sensorShort(B)}`]],
  ['Resolução',A.resolution==null||B.resolution==null?['warn','Sem resolução informada']:A.resolution===B.resolution?['ok',`${dec(A.resolution)} m nas duas`]:['warn',`${dec(A.resolution)} m e ${dec(B.resolution)} m`]],
  ['Nuvens',(A.cloud||0)>30||(B.cloud||0)>30?['warn',`${A.cloud??0}% e ${B.cloud??0}%: pode esconder o terreno`]:['ok',`${A.cloud??0}% e ${B.cloud??0}%`]],
  ['Época do ano',dm>2?['warn',`${dm} meses de diferença: chuva e seca mudam a vegetação`]:['ok','Épocas parecidas']],
  ['Intervalo',yrs<0.5?['warn','Menos de 6 meses: pouca mudança para medir']:['ok',`${yrs.toFixed(1).replace('.',',')} anos`]]];
 const bad=rows.filter(r=>r[1][0]==='warn').length;
 return `<h3 class="cm-h">Confiança da comparação</h3><ul class="cw-q">${rows.map(([k,[st,tx]])=>`<li class="${st}"><b>${k}</b><span>${tx}</span></li>`).join('')}</ul><p class="note" style="margin:6px 0 0">${bad?`${bad} ponto(s) de atenção. Leia o resultado com cuidado.`:'Sem pontos de atenção.'}</p>`;
}
function stripHtml(list,a,b){
 return `<div class="cw-strip"><div class="cw-strip-h"><h3 class="cm-h" style="margin:0">Imagens da terra</h3><span class="row">${ifEdit(btn('cmp-add-image','Adicionar imagem','b2'))}${btn('cmp-preset','Mais antiga e mais recente','bl','data-p="full"')}${btn('cmp-preset','Duas mais recentes','bl','data-p="recent"')}</span></div><div class="cw-films">${list.map(i=>{const k=i.id===a.id?'A':i.id===b.id?'B':'';return `<button type="button" class="cw-film${k?' on':''}" data-action="cmp-pick" data-id="${i.id}" aria-label="${esc(i.scene||i.title)}, ${dt(i.date)}${k?', imagem '+k:''}"><span class="th">${quicklook(i)}${k?`<span class="ab">${k}</span>`:''}</span><span class="d">${dt(i.date)}</span><span class="s">${sensorShort(i)} · ${i.cloud!=null?i.cloud+'% nuvens':'sem nuvens'}</span></button>`;}).join('')}</div></div>`;
}

/* ---------- Mapas temáticos (RF07) ---------- */
/* Referências de organização: legenda com quantidade por classe e ficha técnica (cartogramas do IBGE), painel de estatísticas por classe (plataforma MapBiomas), legenda das camadas ativas e coordenadas do cursor (TerraBrasilis). */
let thObj=null,thBase='osm',thSel=null;
const NOD='#C7C7C7';
const TH_GROUPS=[['Base territorial',['fundiaria','desintrusao','acesso']],['Monitoramento',['cobertura','perda','alertas']]];
function firstCover(t){const l=compareList(t.id);return l.length?l[0].forestPct:null;}
function latestCover(t){const l=compareList(t.id);return l.length?l[l.length-1].forestPct:null;}
function themeDef(th){
 const L5=(labels,cols)=>labels.map((l,i)=>({label:l,color:cols[i]}));
 if(th==='fundiaria')return {id:th,title:'Situação fundiária',sub:'Fase do procedimento administrativo de demarcação',fonte:'FUNAI, situação fundiária (dados simulados)',legend:L5(SITUACOES,['#781317','#A0191E','#B85356','#FBBF5E','#C7C7C7']),cls:t=>SITUACOES.indexOf(t.situacao),val:t=>t.situacao};
 if(th==='desintrusao')return {id:th,title:'Situação da desintrusão',sub:'Etapa da retirada de ocupantes não indígenas',fonte:'Acompanhamento da desintrusão (dados simulados)',legend:L5(DESINT,['#C7C7C7','#FBBF5E','#A0191E','#1E1E1E']),cls:t=>DESINT.indexOf(t.desintrusao),val:t=>t.desintrusao};
 if(th==='acesso')return {id:th,title:'Nível de acesso aos dados',sub:'Regra de divulgação aplicada a cada terra',fonte:'Política de acesso do SISTID (dados simulados)',legend:L5(ALL,['#C7C7C7','#FBBF5E','#EB5A23','#A0191E']),cls:t=>ALL.indexOf(t.access),val:t=>t.access};
 if(th==='cobertura')return {id:th,title:'Cobertura florestal',sub:'Percentual estimado de floresta na imagem mais recente',fonte:'Imagens do catálogo do Módulo 8 (dados simulados)',legend:L5(['Acima de 80%','De 60% a 80%','De 40% a 60%','Abaixo de 40%','Sem estimativa'],['#E7C6C7','#D08C8F','#B85356','#781317',NOD]),cls:t=>{const c=latestCover(t);return c==null?4:c>80?0:c>=60?1:c>=40?2:3;},val:t=>{const c=latestCover(t);return c==null?'Sem estimativa':`${c}% de floresta`;}};
 if(th==='perda')return {id:th,title:'Perda de cobertura florestal',sub:'Redução do percentual de floresta entre a primeira e a última imagem',fonte:'Imagens do catálogo do Módulo 8 (dados simulados)',legend:L5(['Menos de 5 pontos','De 5 a 15 pontos','Mais de 15 pontos','Sem duas imagens comparáveis'],['#bfd8c7','#edde8e','#A0191E',NOD]),cls:t=>{const a=firstCover(t),b=latestCover(t),n=compareList(t.id).length;if(n<2)return 3;const d=a-b;return d<5?0:d<=15?1:2;},val:t=>{const l=compareList(t.id);return l.length<2?'Sem duas imagens':`${l[0].forestPct}% → ${l[l.length-1].forestPct}% (${l[0].forestPct-l[l.length-1].forestPct} pontos)`;}};
 const ab=t=>alertsOf(t.id).filter(isOpen).reduce((n,x)=>n+Number(x.areaHa),0);
 return {id:'alertas',title:'Alertas territoriais abertos',sub:'Área dos alertas novos ou em análise. Alerta é indício, não confirmação',fonte:'INPE DETER (dados simulados)',legend:L5(['Sem alerta aberto','Até 20 ha em aberto','Mais de 20 ha em aberto'],['#C7C7C7','#FBBF5E','#A0191E']),cls:t=>{const h=ab(t);return h===0?0:h<=20?1:2;},val:t=>{const n=alertsOf(t.id).filter(isOpen).length;return n?`${String(ab(t).toFixed(1)).replace('.',',')} ha em ${n} alerta(s)`:'Nenhum alerta aberto';}};
}
function themeRows(d){return db.territories.filter(t=>canSee(t.access)).map(t=>{const k=d.cls(t);return {t,k,label:d.legend[k].label,color:d.legend[k].color,val:d.val(t)};});}
function themeStats(d,rows){return d.legend.map((l,k)=>{const r=rows.filter(x=>x.k===k);return {...l,n:r.length,ha:r.reduce((n,x)=>n+x.t.areaHa,0)};});}
const isApprox=t=>t.access==='Local sensível'&&!exactOk();
const thPos=t=>isApprox(t)?{lat:Math.round(t.lat*100)/100,lon:Math.round(t.lon*100)/100}:{lat:t.lat,lon:t.lon};
function thSelHtml(d){
 const t=thSel&&terr(thSel);if(!t||!canSee(t.access))return '<p class="note">Clique em uma terra no mapa para ver o valor do tema e abrir os detalhes.</p>';
 const k=d.cls(t),l=d.legend[k];
 return `<div class="kv one"><div><span>Terra</span><b>${esc(t.name)}</b></div><div><span>Município / UF</span>${esc(t.municipio)} / ${esc(t.uf)}</div><div><span>${esc(d.title)}</span><i class="sw" style="background:${l.color}"></i>${esc(l.label)}</div><div><span>Valor</span>${esc(d.val(t))}</div><div><span>Área da terra</span>${fmt(t.areaHa)} ha</div></div><div class="row" style="margin-top:8px">${btn('territory-detail','Ver terra','b2',`data-id="${t.id}"`)}${btn('filter-images-terr','Ver imagens','bt',`data-id="${t.id}"`)}</div>`;
}
function initThemeMap(){
 const el=$('#thMap');if(!el)return;
 if(thObj){try{thObj.remove();}catch(e){}thObj=null;}
 if(typeof L==='undefined'){el.innerHTML='<div class="map-fail">A biblioteca do mapa não foi carregada. Confira se a pasta "leaflet" está junto dos arquivos do protótipo.</div>';return;}
 const d=themeDef(theme),map=L.map(el,{zoomControl:true,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false});thObj=map;
 if(thBase==='osm')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Mapa de ruas: Esri, HERE, Garmin, © OpenStreetMap'}).addTo(map);
 if(thBase==='sat')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Imagens: Esri, Maxar, Earthstar Geographics'}).addTo(map);
 L.control.scale({imperial:false}).addTo(map);
 const marks=[],polys=[],all=[];
 const pick=t=>()=>{thSel=t.id;$('#thSelBox').innerHTML=thSelHtml(d);$$('.th-row').forEach(r=>r.classList.toggle('on',Number(r.dataset.id)===t.id));};
 themeRows(d).forEach(r=>{const t=r.t,c=thPos(t),tip=`<strong>${esc(t.name)}</strong><br>${esc(r.label)}${r.val&&r.val!==r.label?'<br>'+esc(r.val):''}`;
  const st={color:'#1E1E1E',weight:1.6,fillColor:r.color,fillOpacity:.85};
  const shape=isApprox(t)?L.circle([c.lat,c.lon],{...st,radius:5000,dashArray:'4 4'}):L.polygon(blob(c.lat,c.lon,radDeg(t),t.id),st);
  shape.addTo(map).bindTooltip(tip,{sticky:true}).on('click',pick(t));polys.push(shape);
  const m=L.circleMarker([c.lat,c.lon],{radius:10,color:'#1E1E1E',weight:2,fillColor:r.color,fillOpacity:1}).addTo(map).bindTooltip(esc(t.name.replace('Terra Indígena ','TI ')),{permanent:true,direction:'bottom',offset:[0,9],className:'thlbl'}).on('click',pick(t));marks.push(m);all.push(m);});
 if(d.id==='alertas')db.alerts.filter(a=>a.lat!=null&&isOpen(a)&&canSee(terr(a.territoryId)?.access)&&!isApprox(terr(a.territoryId))).forEach(a=>{L.circleMarker([a.lat,a.lon],{radius:4,color:'#fff',weight:1,fillColor:'#7a1c10',fillOpacity:1}).addTo(map).bindTooltip(`Alerta de ${dt(a.date)} · ${String(a.areaHa).replace('.',',')} ha`);});
 const sync=()=>{const big=map.getZoom()>=8;marks.forEach(m=>m.setStyle({opacity:big?0:1,fillOpacity:big?0:1}));el.classList.toggle('th-big',big);$('#thZ').textContent=`Zoom ${map.getZoom()}`;};
 map.on('zoomend',sync);
 map.on('mousemove',e=>{$('#thLL').textContent=`Lat ${e.latlng.lat.toFixed(4)}  Lon ${e.latlng.lng.toFixed(4)}`;});
 if(all.length)map.fitBounds(L.featureGroup(all).getBounds().pad(0.25),{maxZoom:8,paddingBottomRight:[250,0]});else map.setView([-8,-52],5);
 sync();setTimeout(()=>{try{if(map._loaded&&map._container.isConnected)map.invalidateSize();}catch(e){}},50);
}
function themeSvg(){
 const d=themeDef(theme),rows=themeRows(d),st=themeStats(d,rows);
 const W=900,H=640,L0=40,T0=96,PW=560,PH=400;
 const lats=rows.map(r=>thPos(r.t).lat),lons=rows.map(r=>thPos(r.t).lon);
 let minLat=Math.min(...lats,-5)-2,maxLat=Math.max(...lats,-5)+2,minLon=Math.min(...lons,-50)-2,maxLon=Math.max(...lons,-50)+2;
 if(!rows.length){minLat=-16;maxLat=0;minLon=-62;maxLon=-42;}
 const sc=Math.min(PW/(maxLon-minLon),PH/(maxLat-minLat)),ox=L0+(PW-sc*(maxLon-minLon))/2,oy=T0+(PH-sc*(maxLat-minLat))/2;
 const X=lon=>ox+(lon-minLon)*sc,Y=lat=>oy+(maxLat-lat)*sc,mw=sc*(maxLon-minLon),mh=sc*(maxLat-minLat);
 let g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Google Sans, Arial, sans-serif" role="img" aria-label="${esc(d.title)}"><rect width="${W}" height="${H}" fill="#fff"/><rect x="8" y="8" width="${W-16}" height="${H-16}" fill="none" stroke="#222" stroke-width="1"/>`;
 g+=`<text x="${L0}" y="40" font-size="19" font-weight="600" fill="#111">${esc(d.title)}</text><text x="${L0}" y="60" font-size="12" fill="#333">${esc(d.sub)}</text><text x="${L0}" y="78" font-size="11" fill="#555">Terras Indígenas do protótipo SISTID · ${esc(dt(today()))}</text><line x1="${L0}" y1="86" x2="${W-L0}" y2="86" stroke="#222" stroke-width=".8"/>`;
 g+=`<rect x="${ox}" y="${oy}" width="${mw}" height="${mh}" fill="#FDF8F2" stroke="#444" stroke-width=".8"/>`;
 const stepLo=Math.max(1,Math.round((maxLon-minLon)/5)),stepLa=Math.max(1,Math.round((maxLat-minLat)/4));
 for(let lo=Math.ceil(minLon);lo<=maxLon;lo+=stepLo)g+=`<line x1="${X(lo)}" y1="${oy}" x2="${X(lo)}" y2="${oy+mh}" stroke="#C7B8A7" stroke-width=".6" stroke-dasharray="3 3"/><text x="${X(lo)}" y="${oy+mh+13}" font-size="9" text-anchor="middle" fill="#444">${Math.abs(lo)}°O</text>`;
 for(let la=Math.ceil(minLat);la<=maxLat;la+=stepLa)g+=`<line x1="${ox}" y1="${Y(la)}" x2="${ox+mw}" y2="${Y(la)}" stroke="#C7B8A7" stroke-width=".6" stroke-dasharray="3 3"/><text x="${ox-5}" y="${Y(la)+3}" font-size="9" text-anchor="end" fill="#444">${Math.abs(la)}°${la<0?'S':'N'}</text>`;
 rows.forEach(r=>{const c=thPos(r.t),cx=X(c.lon),cy=Y(c.lat);g+=`<circle cx="${cx}" cy="${cy}" r="11" fill="${r.color}" stroke="#111" stroke-width="1.6"/><text x="${cx}" y="${cy+25}" font-size="10.5" text-anchor="middle" fill="#111" font-weight="600">${esc(r.t.name.replace('Terra Indígena ','TI '))}</text>`;});
 const lx=640,ly=100;
 g+=`<text x="${lx}" y="${ly+4}" font-size="12" font-weight="600" fill="#111">${esc(d.title)}</text><text x="${lx+250-16}" y="${ly+4}" font-size="10" text-anchor="end" fill="#333">Quantidade</text><line x1="${lx}" y1="${ly+10}" x2="${lx+244}" y2="${ly+10}" stroke="#222" stroke-width=".8"/>`;
 st.forEach((l,i)=>{const y=ly+30+i*22;g+=`<rect x="${lx}" y="${y-11}" width="22" height="14" fill="${l.color}" stroke="#111" stroke-width=".7"/><text x="${lx+30}" y="${y}" font-size="11" fill="#111">${esc(l.label)}</text><text x="${lx+228}" y="${y}" font-size="11" text-anchor="end" fill="#111">${l.n}</text>`;});
 const ey=ly+30+st.length*22;g+=`<line x1="${lx}" y1="${ey-8}" x2="${lx+244}" y2="${ey-8}" stroke="#222" stroke-width=".8"/><text x="${lx}" y="${ey+8}" font-size="11" font-weight="600" fill="#111">Total de terras</text><text x="${lx+228}" y="${ey+8}" font-size="11" font-weight="600" text-anchor="end" fill="#111">${rows.length}</text>`;
 g+=`<circle cx="${lx+11}" cy="${ey+32}" r="6" fill="#fff" stroke="#111" stroke-width="1.4"/><text x="${lx+30}" y="${ey+36}" font-size="10" fill="#333">Terra não representável nesta escala</text>`;
 g+=`<g transform="translate(${lx+10},${ey+78})"><path d="M0 0 L8 -28 L16 0 L8 -7 Z" fill="#111"/><text x="8" y="-33" font-size="11" text-anchor="middle" font-weight="600" fill="#111">N</text></g>`;
 const kmDeg=111*sc,bar=kmDeg>0?Math.round((120/kmDeg)/50)*50||50:100,bw=bar/111*sc;
 g+=`<g transform="translate(${L0},${T0+PH+36})"><rect x="0" y="0" width="${bw/2}" height="6" fill="#111"/><rect x="${bw/2}" y="0" width="${bw/2}" height="6" fill="#fff" stroke="#111" stroke-width=".8"/><text x="0" y="18" font-size="9" fill="#111">0</text><text x="${bw}" y="18" font-size="9" text-anchor="middle" fill="#111">${bar} km</text></g>`;
 g+=`<line x1="${L0}" y1="${H-96}" x2="${W-L0}" y2="${H-96}" stroke="#222" stroke-width=".8"/>`;
 const fich=[`Fonte: ${d.fonte}.`,`Elaboração: SISTID, Módulo 8, perfil ${profile}. Referência: ${dt(today())}.`,`Coordenadas geográficas. Limites ilustrativos, sem valor cartográfico. Dados fictícios.`];
 fich.forEach((f,i)=>{g+=`<text x="${L0}" y="${H-76+i*16}" font-size="10" fill="#222">${esc(f)}</text>`;});
 return g+'</svg>';
}
function thematicPage(){
 const d=themeDef(theme),rows=themeRows(d),st=themeStats(d,rows),total=rows.reduce((n,r)=>n+r.t.areaHa,0),maxHa=Math.max(1,...st.map(x=>x.ha));
 const hidden=db.territories.filter(t=>!canSee(t.access)).length;
 const side=TH_GROUPS.map(([g,ids])=>`<h3>${g}</h3>`+ids.map(id=>{const x=themeDef(id);return `<button type="button" class="th-item${id===theme?' on':''}" data-action="th-theme" data-th="${id}"><span class="th-ramp">${x.legend.slice(0,5).map(l=>`<i style="background:${l.color}"></i>`).join('')}</span><span>${esc(x.title)}</span></button>`;}).join('')).join('')
  +`<h3>Plano de fundo</h3>${[['osm','Mapa de ruas'],['sat','Imagem de satélite'],['none','Sem fundo (uso offline)']].map(([v,l])=>`<label class="ck"><input type="radio" name="thbase" value="${v}" ${thBase===v?'checked':''}> ${l}</label>`).join('')}`
  +`<h3>Exportar</h3><div class="col">${btn('export-svg','Prancha em SVG','b2')}${btn('export-th-csv','Dados em CSV','b2')}${btn('print-map','Imprimir ou salvar em PDF','b2')}</div>`;
 const legend=`<div class="thleg"><div class="thleg-h"><b>${esc(d.title)}</b><span>Quantidade</span></div>${st.map(l=>`<div class="thleg-r"><i class="sw" style="background:${l.color}"></i><span>${esc(l.label)}</span><em>${l.n}</em></div>`).join('')}<div class="thleg-r tot"><span></span><span>Total de terras</span><em>${rows.length}</em></div><div class="thleg-n"><i class="dot"></i>Terra não representável nesta escala</div></div>`;
 const stats=st.map(l=>`<div class="bar-r"><div class="bar-l"><i class="sw" style="background:${l.color}"></i>${esc(l.label)}</div><div class="bar-t"><div style="width:${(l.ha/maxHa*100).toFixed(1)}%;background:${l.color}"></div></div><div class="bar-v">${fmt(l.ha)} ha<span>${total?(l.ha/total*100).toFixed(1).replace('.',','):'0,0'}%</span></div></div>`).join('');
 const data=table(['Terra','Município / UF','Área','Classe','Valor'],rows.map(r=>row(`<button type="button" class="lnk th-row${thSel===r.t.id?' on':''}" data-action="th-pick" data-id="${r.t.id}">${esc(r.t.name)}</button>`,esc(`${r.t.municipio} / ${r.t.uf}`),`${fmt(r.t.areaHa)} ha`,`<i class="sw" style="background:${r.color}"></i>${esc(r.label)}`,esc(r.val))));
 const ficha=kv([['Tema',esc(d.title)],['O que mostra',esc(d.sub)],['Fonte dos dados',esc(d.fonte)],['Data de referência',dt(today())],['Elaboração',`SISTID, Módulo 8 (perfil ${esc(profile)})`],['Sistema de coordenadas','Geográficas (lat/lon)'],['Terras incluídas',`${rows.length} de ${db.territories.length}${hidden?`. ${hidden} oculta(s) pelo nível de acesso do perfil`:''}`],['Observação','Limites ilustrativos, sem valor cartográfico. Dados fictícios.']]);
 return title('Mapas temáticos','Um tema por vez, com legenda, estatísticas por classe e ficha técnica da prancha.')
 +`<div class="thgrid"><aside class="thside">${side}</aside><div class="thmain"><div class="th-title"><b>${esc(d.title)}</b><span>${esc(d.sub)}</span></div><div class="thmapwrap"><div id="thMap"></div>${legend}<div class="curbar"><span id="thLL">Lat -, Lon -</span><span id="thZ"></span></div></div></div></div>`
 +`<div class="thcols">`+box('Estatísticas por classe',`<div class="bars">${stats}</div><p class="note">Soma da área das terras em cada classe. Área total das terras visíveis: ${fmt(total)} ha.</p>`)+box('Terra selecionada',`<div id="thSelBox">${thSelHtml(d)}</div>`)+`</div>`
 +box('Dados por terra',data)+box('Ficha técnica da prancha',ficha);
}

/* ---------- Auditoria (RF10) ---------- */
const ymd=ts=>{const d=new Date(ts);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function auditList(){const f=auditF,q=f.q.trim().toLowerCase();return db.audit.filter(a=>(f.view==='completa'||a.kind!=='leitura')&&(!f.who||a.who===f.who)&&(!f.cat||a.cat===f.cat)&&(!f.res||a.result===f.res)&&(!f.from||ymd(a.ts)>=f.from)&&(!f.to||ymd(a.ts)<=f.to)&&(!q||`${a.action} ${a.detail}`.toLowerCase().includes(q)));}
function verifyAudit(){const a=db.audit;for(let k=0;k<a.length;k++){const e=a[k];if(fnv(auditSig(e))!==e.hash||(k<a.length-1&&e.prev!==a[k+1].hash))return {ok:false,seq:e.seq,n:a.length};}return {ok:true,n:a.length};}
function auditBody(){
 const list=auditList(),c=k=>list.filter(a=>a.kind===k).length;
 const sum=[['Registros na consulta',list.length],['Alterações',c('alteração')],['Exportações',c('exportação')],['Consultas',c('leitura')],['Ações negadas',list.filter(a=>a.result==='Negada').length]];
 return `<div class="sumrow">${sum.map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`
  +table(['Nº','Data e hora','Perfil','Categoria','Operação','Detalhe','Resultado','Selo'],list.map(a=>row(`<span class="mono">${a.seq}</span>`,esc(a.date),esc(a.who),esc(a.cat),esc(a.action),esc(a.detail),`<span class="tag ${a.result==='Negada'?'bad':'ok'}">${esc(a.result)}</span>`,`<span class="mono">${esc(a.hash)}</span>`)));
}
function auditPage(){
 const f=auditF,cats=[...new Set(Object.values(CATS))];
 const chk=auditCheck?(auditCheck.ok?msg('ok','Cadeia íntegra',`${auditCheck.n} registros conferidos. Nenhum foi alterado ou removido do meio da sequência.`):msg('bad','Divergência encontrada',`O registro nº ${auditCheck.seq} não confere com o selo gravado. Ele pode ter sido alterado.`)):'';
 const ctl=`<div class="filters"><div><label for="auFrom">Período, de</label><input type="date" id="auFrom" value="${esc(f.from)}"></div><div><label for="auTo">até</label><input type="date" id="auTo" value="${esc(f.to)}"></div><div><label for="auWho">Perfil</label><select id="auWho">${options(Object.keys(PROFILES).map(x=>({value:x,label:x})),f.who,'Todos')}</select></div><div><label for="auCat">Categoria</label><select id="auCat">${options(cats.map(x=>({value:x,label:x})),f.cat,'Todas')}</select></div><div><label for="auRes">Resultado</label><select id="auRes">${options(['Concluída','Negada'].map(x=>({value:x,label:x})),f.res,'Todos')}</select></div><div><label for="auQ">Buscar no detalhe</label><input type="search" id="auQ" value="${esc(f.q)}" placeholder="Nome da imagem ou da terra"></div></div>`
  +`<div class="cmp-ctrl"><div><span class="lbl">Histórico</span><span class="seg"><button type="button" data-action="audit-view" data-v="resumida" class="${f.view==='resumida'?'on':''}">Resumido</button><button type="button" data-action="audit-view" data-v="completa" class="${f.view==='completa'?'on':''}">Completo</button></span></div><p class="note" style="margin:0;max-width:560px">O histórico resumido mostra alterações, exportações e ações negadas. O completo inclui também as consultas, como a abertura de imagens e de terras.</p></div>`;
 return title('Auditoria','Quem fez o quê, quando e com qual resultado neste módulo.',`${btn('audit-verify','Conferir integridade','b2')}${btn('export-audit','Exportar CSV','b2')}`)
  +(chk?`<div style="margin-bottom:14px">${chk}</div>`:'')
  +box('Consulta de registros',ctl+`<div id="auBody">${auditBody()}</div>`)
  +box('O que cada registro guarda',kv([['Quando','Data e hora da operação'],['Quem','Perfil em uso no momento'],['O quê','Operação, categoria e detalhe com o nome do alvo (imagem, terra, alerta)'],['Resultado','Concluída ou Negada (ação sem permissão ou imagem bloqueada por consentimento revogado)'],['Selo','Código calculado com o registro anterior. Se um registro for alterado, a conferência de integridade acusa']]))
  +box('Limites deste protótipo',`<ul class="plain"><li>Os registros ficam só neste navegador, até 500. Em um sistema real, ficariam no servidor, com hora sincronizada e acesso restrito a quem audita.</li><li>Dados de comunidades aparecem nos registros apenas pelo nome da aldeia. A categoria Comunidades reúne as operações sobre consentimento, para facilitar o registro das operações de tratamento de dados pessoais, como pede a LGPD.</li><li>A retenção dos registros (por quanto tempo guardar) deve ser definida pela política institucional.</li></ul>`);
}

/* ---------- Uso offline (RF11) ---------- */
const LIMIT_MB=1500;
const sizeMB=i=>/landsat/i.test(i.source)?85:/sentinel/i.test(i.source)?120:/cbers/i.test(i.source)?60:/drone/i.test(i.source)?380:50;
const usedMB=()=>db.images.filter(i=>i.offline).reduce((n,i)=>n+sizeMB(i),0);
const qState=x=>x.status==='Pendente'?'Aguardando envio':/^Sincronizado/.test(x.status)?'Enviado':x.status;
function syncPage(){
 const q=db.syncQueue.slice().reverse(),cnt=f=>db.syncQueue.filter(f).length;
 const sent=cnt(x=>/^Sincronizado/.test(x.status)),pend=cnt(x=>x.status==='Pendente'),conf=cnt(x=>x.status==='Conflito');
 const used=usedMB(),pct=Math.min(100,used/LIMIT_MB*100);
 const band=`<div class="cstat ${online?'on':'off'}"><div><b>${online?'Conectado':'Sem conexão'}</b><span>${online?'Pode preparar imagens para o campo e enviar as alterações.':'Só as imagens preparadas neste aparelho estão disponíveis. As alterações ficam na fila.'}</span></div><div class="row">${btn('toggle-connection',online?'Simular perda de conexão':'Simular volta da conexão','b2')}${btn('sync-now','Sincronizar tudo')}</div></div>`;
 const sem=`<div class="sem"><div class="g"><b>${sent}</b><span>Enviadas</span></div><div class="y"><b>${pend}</b><span>Aguardando envio</span></div><div class="r"><b>${conf}</b><span>Com conflito</span></div><div class="n"><b>${db.lastSync?esc(db.lastSync):'Nunca'}</b><span>Última sincronização</span></div></div>`;
 const imgs=db.images.filter(i=>!i.derived&&canSee(i.access));
 const prep=table(['ID da cena','Terra','Tamanho','Situação no aparelho',''],imgs.map(i=>row(`<span class="mono">${esc(i.scene||i.title)}</span>`,esc(tname(i.territoryId)),`${sizeMB(i)} MB`,blocked(i)?tag('Bloqueada (consentimento revogado)'):i.offline?(i.pending?'<span class="tag warn">Preparada, com alteração pendente</span>':'<span class="tag ok">Preparada</span>'):'<span class="tag neutral">Não preparada</span>',blocked(i)?'-':btn('toggle-offline',i.offline?'Remover do aparelho':'Preparar para o campo','bt',`data-id="${i.id}"`))));
 const stor=`<div class="stor"><div class="stor-t"><div style="width:${pct.toFixed(1)}%"></div></div><span>${used} MB usados de ${LIMIT_MB} MB reservados neste aparelho (simulado)</span></div>`;
 const confs=db.syncQueue.filter(x=>x.status==='Conflito').map(x=>{const i=image(x.imageId);if(!i)return '';const mine=x.patch.description!==undefined?x.patch.description:Object.values(x.patch).join(', '),theirs=i.server?.patch?.description||'';return `<div class="conf"><div class="conf-h">Conflito em <strong>${esc(i.title)}</strong>. A mesma imagem foi alterada no servidor depois que você ficou offline.</div><div class="conf-c"><div><span>Minha versão (feita offline)</span><p>${esc(mine||'-')}</p>${btn('keep-mine','Manter a minha','b2',`data-id="${x.id}"`)}</div><div><span>Versão do servidor</span><p>${esc(theirs||'-')}</p>${btn('keep-server','Usar a do servidor','b2',`data-id="${x.id}"`)}</div></div></div>`;}).join('');
 const qRows=q.map(x=>{const i=image(x.imageId);return row('Alteração de metadados',esc(i?i.title:'Imagem removida'),esc(Object.keys(x.patch).map(k=>LBL[k]||k).join(', ')),esc(x.time),tag(qState(x)));});
 const hist=db.audit.filter(a=>a.cat==='Uso offline').slice(0,8);
 return title('Uso offline','Trabalho em campo sem internet e envio das alterações depois.')
  +band+sem
  +box('Imagens neste aparelho',stor+prep)
  +(confs?box('Conflitos para decidir',confs):'')
  +box('Fila de envio',table(['Operação','Imagem','Campos alterados','Registrada em','Situação'],qRows))
  +box('Últimas ocorrências',table(['Data e hora','Operação','Detalhe'],hist.map(a=>row(esc(a.date),esc(a.action),esc(a.detail)))),`<span class="row">${btn('go-audit','Ver na auditoria','bt')}</span>`)
  +box('Como funciona no campo',`<ul class="plain"><li>Para preparar imagens e para sincronizar é preciso estar conectado. Em campo, só o que foi preparado antes fica disponível.</li><li>As alterações feitas offline ficam guardadas no aparelho com a situação "Aguardando envio" e seguem para o servidor na sincronização.</li><li>Se a mesma imagem mudou no servidor, a sincronização não escolhe sozinha. Você compara as duas versões e decide.</li><li>Ao reconectar, o sistema confere de novo os consentimentos. Imagens de terras com consentimento revogado saem do aparelho.</li></ul>`)
  +`<details class="demo"><summary>Ferramentas para testar o protótipo</summary><div><p>Simula uma alteração feita no servidor por outra pessoa. Se você também alterou a mesma imagem offline, a sincronização gera um conflito.</p><div class="filters"><div><label for="simImg">Imagem</label><select id="simImg">${options(db.images.filter(i=>canSee(i.access)).map(i=>({value:i.id,label:i.scene||i.title})),'','Selecione')}</select></div></div><div class="row">${btn('sim-server','Simular alteração no servidor','b2')}${btn('reset-demo','Restaurar dados de demonstração','b2')}</div></div></details>`;
}
function applyServer(i){
 if(!i.server)return;
 const before=i.description;Object.assign(i,i.server.patch);i.version=i.server.version;
 i.history.unshift({date:now(),who:'Servidor (simulado)',changes:[{field:'Descrição',from:before||'-',to:i.description}]});
 delete i.server;
}
function syncNow(){
 if(!online)return toast('Sem conexão simulada. Ative a conexão para sincronizar.');
 let ok=0,conf=0,rem=0;
 db.images.forEach(i=>{if(i.offline&&blocked(i)){i.offline=false;rem++;}});
 db.syncQueue.filter(q=>q.status==='Pendente').forEach(q=>{
  const i=image(q.imageId);
  if(!i||blocked(i)){q.status='Cancelado';return;}
  if(i.server&&i.server.version>q.baseVersion){q.status='Conflito';conf++;return;}
  i.version=(i.version||1)+1;q.status='Sincronizado';ok++;
 });
 db.images.forEach(i=>{if(i.server&&!db.syncQueue.some(q=>q.imageId===i.id&&(q.status==='Pendente'||q.status==='Conflito')))applyServer(i);});
 db.images.forEach(i=>{i.pending=db.syncQueue.some(q=>q.imageId===i.id&&(q.status==='Pendente'||q.status==='Conflito'));});
 db.lastSync=now();
 record('Sincronização',(conf?`${ok} registro(s) enviado(s). ${conf} conflito(s) precisam da sua decisão.`:`${ok} registro(s) sincronizado(s).`)+(rem?` ${rem} imagem(ns) removida(s) do aparelho por consentimento revogado.`:''));
 render();
}
function resolveConflict(id,mine){
 const q=pick(id,'syncQueue');if(!q||q.status!=='Conflito')return;
 const i=image(q.imageId);
 if(mine){i.version=i.server.version+1;delete i.server;q.status='Sincronizado (minha versão)';i.history.unshift({date:now(),who:profile,changes:[{field:'Conflito',from:'Versão do servidor',to:'Mantida a minha versão'}]});}
 else{Object.assign(i,q.before);Object.assign(i,i.server.patch);i.version=i.server.version;delete i.server;q.status='Sincronizado (versão do servidor)';i.history.unshift({date:now(),who:profile,changes:[{field:'Conflito',from:'Minha versão',to:'Usada a versão do servidor'}]});}
 i.pending=db.syncQueue.some(x=>x.imageId===i.id&&(x.status==='Pendente'||x.status==='Conflito'));
 record('Sincronização',`Conflito resolvido em "${i.title}".`);render();
}

/* ---------- Base territorial (apoio) ---------- */
function terList(){const f=terF,q=f.q.trim().toLowerCase();return db.territories.filter(t=>(!f.uf||t.uf===f.uf)&&(!f.fase||t.situacao===f.fase)&&(!f.des||t.desintrusao===f.des)&&(!q||`${t.name} ${t.povo} ${t.municipio}`.toLowerCase().includes(q)));}
const steps=t=>{const c=PHASES.indexOf(t.situacao);return `<span class="ph" title="${esc(t.situacao)}">${PHASES.map((x,i)=>`<i class="${i<c?'d':i===c?'c':''}"></i>`).join('')}</span>`;};
let tdObj=null,tdBase='osm',tdImg=true,tdAl=true;
function initTermMap(){
 const el=$('#tdMap');if(!el)return;
 if(tdObj){try{tdObj.remove();}catch(e){}tdObj=null;}
 if(typeof L==='undefined'){el.innerHTML='<div class="map-fail">A biblioteca do mapa não foi carregada. Confira se a pasta "leaflet" está junto dos arquivos do protótipo.</div>';return;}
 const t=terr(tId);if(!t||t.lat==null)return;
 const map=L.map(el,{zoomControl:true,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false});tdObj=map;
 if(tdBase==='osm')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Mapa de ruas: Esri, HERE, Garmin, © OpenStreetMap'}).addTo(map);
 if(tdBase==='sat')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Imagens: Esri, Maxar, Earthstar Geographics'}).addTo(map);
 L.control.scale({imperial:false}).addTo(map);
 const c=thPos(t),all=[],ap=isApprox(t),hasLim=PHASES.indexOf(t.situacao)>=1;
 map.setView([c.lat,c.lon],8);
 let main;
 if(ap){main=L.circle([c.lat,c.lon],{radius:5000,color:'#1E1E1E',weight:2,dashArray:'3 5',fillColor:'#1E1E1E',fillOpacity:.08}).bindTooltip('Localização aproximada (cerca de 1 km)',{sticky:true});}
 else if(hasLim){main=L.polygon(blob(c.lat,c.lon,radDeg(t),t.id),{color:'#1E1E1E',weight:2.6,fillColor:'#FBBF5E',fillOpacity:.2}).bindTooltip(`${esc(t.name)}<br>${fmt(t.areaHa)} ha<br>Limite ${esc(t.situacao.toLowerCase())}`,{sticky:true});}
 else{main=L.circle([c.lat,c.lon],{radius:Math.sqrt(t.areaHa*10000/Math.PI),color:'#BC801E',weight:2,dashArray:'6 6',fillColor:'#FAAA28',fillOpacity:.1}).bindTooltip('Área em estudo. O limite ainda não foi definido.',{sticky:true});}
 main.addTo(map);all.push(main);
 if(!ap){
  if(tdImg)db.images.filter(i=>i.territoryId===t.id&&canSee(i.access)&&!blocked(i)&&i.lat!=null).forEach(i=>{const r=L.rectangle(footprint(i),{color:'#656565',weight:1.4,dashArray:'5 4',fillColor:'#656565',fillOpacity:.06}).addTo(map).bindTooltip(`${esc(i.scene||i.title)}<br>${dt(i.date)}`,{sticky:true});r.on('click',()=>navigate('image',i.id));all.push(r);});
  if(tdAl)alertsOf(t.id).filter(a=>a.lat!=null).forEach(a=>{const m=L.circleMarker([a.lat,a.lon],{radius:7,color:'#fff',weight:1.5,fillColor:isOpen(a)?'#A0191E':'#656565',fillOpacity:.95}).addTo(map).bindTooltip(`Alerta · ${dt(a.date)} · ${dec(a.areaHa)} ha`,{sticky:true});all.push(m);});
 }
 map.fitBounds(L.featureGroup(all).getBounds().pad(0.2),{maxZoom:11});
 map.on('mousemove',e=>{const b=$('#tdLL');if(b)b.textContent=`Lat ${e.latlng.lat.toFixed(4)}  Lon ${e.latlng.lng.toFixed(4)}`;});
 setTimeout(()=>{try{if(map._loaded&&map._container.isConnected)map.invalidateSize();}catch(e){}},50);
}
function termMapBox(t){
 if(t.lat==null)return box('Mapa da terra','<p class="note">Esta terra ainda não tem coordenadas cadastradas.</p>');
 const ap=isApprox(t),hasLim=PHASES.indexOf(t.situacao)>=1;
 const msg2=ap?msg('warn','Localização aproximada','Esta terra é de local sensível. O seu perfil vê só a área aproximada, sem imagens nem alertas no mapa.'):!hasLim?msg('info','Limite ainda não definido','A terra está em estudo. O círculo tracejado mostra só a ordem de grandeza da área. O limite oficial entra no mapa depois da delimitação.'):'';
 const ctl=`<div class="cmp-ctrl"><div><span class="lbl">Plano de fundo</span><span class="seg">${[['osm','Mapa de ruas'],['sat','Satélite'],['none','Sem fundo']].map(([v,l])=>`<button type="button" data-action="td-base" data-v="${v}" class="${tdBase===v?'on':''}">${l}</button>`).join('')}</span></div>${ap?'':`<label class="ck"><input type="checkbox" id="tdImg" ${tdImg?'checked':''}> Imagens da terra</label><label class="ck"><input type="checkbox" id="tdAl" ${tdAl?'checked':''}> Alertas</label>`}</div>`;
 const leg=`<div class="tdleg"><span><i style="background:#FBBF5E;border:2px solid #1E1E1E"></i>Limite oficial</span><span><i style="border:2px dashed #656565"></i>Cobertura das imagens</span><span><i class="dot" style="background:#A0191E"></i>Alerta aberto</span><span><i class="dot" style="background:#656565"></i>Alerta encerrado</span></div>`;
 return box('Mapa da terra',(msg2?`<div style="margin-bottom:10px">${msg2}</div>`:'')+ctl+`<div class="tdwrap"><div id="tdMap"></div><div class="curbar"><span id="tdLL">Lat ---  Lon ---</span></div></div>`+leg,`<span class="sub">Limites simulados. O mapa de ruas e o satélite precisam de internet.</span>`);
}
function terBody(){
 const list=terList();
 return table(['Terra','Município / UF','Área','Fase do procedimento','Comunidades','Alertas'],list.map(t=>{const nc=commsOf(t.id).length,na=alertsOf(t.id).filter(isOpen).length;return row(`<button type="button" class="lnk tr-n" data-action="territory-detail" data-id="${t.id}">${esc(t.name)}</button><span class="sub">${esc(t.povo)} · ${esc((t.modalidade||'').toLowerCase())}</span>`,esc(`${t.municipio} · ${t.uf}`),`${fmt(t.areaHa)} ha`,`${steps(t)}${tag(t.situacao)}<span class="sub">Desintrusão: ${esc(t.desintrusao.toLowerCase())}</span>`,String(nc),na?`<b class="tr-al">${na}</b>`:'0');}))
  +`<p class="note" style="margin-top:8px">${list.length} de ${db.territories.length} terras. Área somada: ${fmt(list.reduce((n,t)=>n+t.areaHa,0))} ha.</p>`;
}
function territoriesPage(){
 const f=terF,ufs=[...new Set(db.territories.map(t=>t.uf))].sort();
 const fases=PHASES.slice().reverse().map(ph=>{const l=db.territories.filter(t=>t.situacao===ph);return `<button type="button" class="tr-ph ${f.fase===ph?'on':''}" data-action="ter-phase" data-v="${esc(ph)}" aria-pressed="${f.fase===ph}"><span>${esc(ph)}</span><b>${l.length}</b><small>${fmt(l.reduce((n,t)=>n+t.areaHa,0))} ha</small></button>`;}).join('');
 const side=`<aside class="tr-side"><div><label for="trQ">Buscar</label><input type="search" id="trQ" value="${esc(f.q)}" placeholder="Terra, povo ou município"></div><h3 class="cm-h">Fase do procedimento</h3><div class="tr-phs">${fases}</div><div style="margin-top:12px"><label for="trUf">UF</label><select id="trUf">${options(ufs.map(x=>({value:x,label:x})),f.uf,'Todas')}</select></div><div style="margin-top:10px"><label for="trDes">Desintrusão</label><select id="trDes">${options(DESINT.map(x=>({value:x,label:x})),f.des,'Todas')}</select></div></aside>`;
 return title('Terras Indígenas','Cadastro das terras, com a fase do procedimento de demarcação e a situação da desintrusão.',`${btn('export-terr-csv','Exportar CSV','b2')}${ifEdit(btn('new-territory','Cadastrar terra'))}`)
 +`<div class="tr-grid">${side}<div class="tr-res" id="terBody">${terBody()}</div></div>`
 +`<p class="note">As fases seguem o Decreto 1.775/1996 e as categorias da Funai: em estudo, delimitada, declarada, homologada e regularizada. Reservas indígenas e terras dominiais têm rito próprio. Nomes, povos, municípios, processos e atos são fictícios.</p>`;
}
function detailPage(){
 const t=terr(tId);if(!t)return `<div class="empty">Terra não encontrada.</div>`;
 const cs=commsOf(t.id),al=alertsOf(t.id),imgs=db.images.filter(i=>i.territoryId===t.id&&canSee(i.access));
 const cur=PHASES.indexOf(t.situacao),trad=(t.modalidade||MODALIDADES[0])===MODALIDADES[0];
 const stg=trad?table(['Etapa','Responsável','Situação'],STAGES.map(([ph,l,r],i)=>row(esc(l),esc(r),i<cur||(i===cur&&ph==='Regularizada')?'<span class="tag ok">Concluída</span>':i===cur?'<span class="tag warn">Em andamento</span>':'<span class="tag neutral">Não iniciada</span>'))):`<p class="note">Terras do tipo "${esc(t.modalidade)}" não passam pelo rito do Decreto 1.775/1996. A situação é tratada à parte pelo órgão indigenista.</p>`;
 const hist=db.audit.filter(a=>a.cat==='Base territorial'&&a.detail.includes(t.name)).slice(0,6);
 const sob=(t.sobrep||[]).length?table(['Base','Descrição','Área sobreposta','Situação'],t.sobrep.map(x=>row(esc(x.tipo),esc(x.desc),`${fmt(x.ha)} ha`,tag(x.sit)))):'<p class="note">Nenhuma sobreposição registrada.'+(t.situacao==='Em estudo'?' A terra ainda não tem limites definidos, então o cruzamento só será feito depois da delimitação.':'')+'</p>';
 return title(t.name,esc(t.desc),`${btn('go-territories','← Voltar','b2')}${ifEdit(btn('edit-territory','Editar terra','b2',`data-id="${t.id}"`))}`)
 +`<div class="fase"><span class="lbl">Fase do procedimento</span>${PHASES.map((x,i)=>`<div class="${i<cur?'d':i===cur?'c':''}"><i>${i+1}</i>${esc(x)}</div>`).join('')}</div>`

 +`<div class="cm-doc"><div class="cm-main">`+termMapBox(t)
 +box('Etapas do procedimento de demarcação',stg)
 +box('Sobreposições e restrições',sob,`<span class="sub">Cruzamento simulado com CAR, Sigef e unidades de conservação</span>`)
 +box('Comunidades',table(['Comunidade','População','Liderança','Consentimento',''],cs.map(c=>row(esc(c.name),fmt(c.population),lider(c),tag(c.consent),ifEdit(btn('edit-consent','Atualizar','bt',`data-id="${c.id}"`))||'-'))))
 +box('Imagens desta terra',imgs.length?table(['ID da cena','Fonte','Data','Resolução',''],imgs.map(i=>row(`<span class="mono">${esc(i.scene||i.title)}</span>`,esc(i.source),dt(i.date),`${dec(i.resolution)} m`,blocked(i)?tag('Bloqueada'):btn('open-image','Abrir','bt',`data-id="${i.id}"`)))):'<p class="note">Nenhuma imagem disponível para o seu perfil.</p>')
 +box('Alertas deste território',alertsTable(al))
 +box('Alterações no cadastro',hist.length?table(['Data e hora','Perfil','Detalhe'],hist.map(a=>row(esc(a.date),esc(a.who),esc(a.detail)))):'<p class="note">Sem alterações registradas nesta sessão.</p>')+`</div><aside class="cm-side"><h3>Dados da terra</h3><dl>${[['Município / UF',esc(`${t.municipio} · ${t.uf}`)],['Povo',esc(t.povo)],['Modalidade',esc(t.modalidade||'-')],['Superfície',`${fmt(t.areaHa)} ha`],['Fase',tag(t.situacao)],['Ato mais recente',t.ato?`${esc(t.ato)}<span class="sub">${dt(t.atoData)}</span>`:'Ainda não há ato publicado'],['Processo (SEI)',`<span class="mono">${esc(t.processo||'-')}</span>`],['Desintrusão',tag(t.desintrusao)],['Última atualização',dt(t.updated)],['Coordenadas do centro',t.lat!=null?fmtCoords(t.lat,t.lon,t.access==='Local sensível'):'-'],['Nível de acesso',`${esc(t.access)}<span class="sub">${esc(ACCESS[t.access]||'')}</span>`]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></aside></div>`;
}
const showLider=()=>profile!=='Pesquisador';
const lider=c=>showLider()?esc(c.lideranca):'<span class="sub">Restrito ao seu perfil</span>';
const imgsOf=tid=>db.images.filter(i=>i.territoryId===Number(tid));
function comList(){const f=comF,q=f.q.trim().toLowerCase();return db.communities.filter(c=>(!f.t||c.territoryId===Number(f.t))&&(!f.c||c.consent===f.c)&&(!q||c.name.toLowerCase().includes(q)||(showLider()&&c.lideranca.toLowerCase().includes(q))));}
const csKind=s=>s==='Vigente'?'ok':s==='Revogado'?'bad':'warn';
function comState(c){
 const when=c.consentDate?`${c.consent==='Revogado'?'revogado em':c.consent==='Vigente'?'desde':'anotado em'} ${dt(c.consentDate)}`:'sem decisão anotada';
 return `<span class="cs ${csKind(c.consent)}"><b>${esc(c.consent)}</b><small>${when}${c.forma?' · '+esc(c.forma):''}</small></span>`;
}
function comBody(){
 const list=comList();
 if(!list.length)return '<div class="empty">Nenhuma comunidade com esses filtros.</div>';
 const tids=[...new Set(list.map(c=>c.territoryId))];
 const head=`<div class="cm-row cm-th"><span>Comunidade</span><span>Pessoas</span><span>Liderança</span><span>Consentimento</span><span></span></div>`;
 return tids.map(tid=>{
  const t=terr(tid),cs=list.filter(c=>c.territoryId===tid),n=imgsOf(tid).length,rv=revoked(tid);
  const eff=!n?'Sem imagens cadastradas':rv?`<b class="cm-bad">${n} imagem(ns) bloqueada(s)</b> por revogação`:`${n} imagem(ns) da terra em uso`;
  return `<section class="cm-grp"><header><div><button type="button" class="lnk" data-action="territory-detail" data-id="${tid}">${esc(tname(tid))}</button> <span>${esc(t?`${t.povo} · ${t.municipio}/${t.uf}`:'')}</span></div><div class="cm-eff">${eff}</div></header>`
   +head+cs.map(c=>`<div class="cm-row ${csKind(c.consent)}"><span><button type="button" class="lnk" data-action="community-detail" data-id="${c.id}">${esc(c.name)}</button><small>${esc(c.tipo||'Aldeia')}${c.familias?` · ${fmt(c.familias)} famílias`:''}</small></span><span>${fmt(c.population)}</span><span>${lider(c)}</span><span>${comState(c)}</span><span class="cm-act">${ifEdit(btn('edit-consent','Atualizar','bl',`data-id="${c.id}"`))}</span></div>`).join('')+`</section>`;
 }).join('')+`<p class="note">${list.length} de ${db.communities.length} comunidades.</p>`;
}
function communitiesPage(){
 const f=comF,all=db.communities,cn=k=>all.filter(c=>c.consent===k).length;
 const nT=new Set(all.map(c=>c.territoryId)).size;
 const tabs=[['','Todas',all.length],...CONSENT.map(k=>[k,k,cn(k)])];
 const bar=`<div class="cm-bar"><div class="cm-tabs" role="group" aria-label="Filtrar pela situação do consentimento">${tabs.map(([v,l,n])=>`<button type="button" data-action="com-status" data-v="${v}" class="${f.c===v?'on':''}">${esc(l)} <i>${n}</i></button>`).join('')}</div><div class="cm-find"><input type="search" id="cmQ" value="${esc(f.q)}" placeholder="Buscar comunidade" aria-label="Buscar comunidade"><select id="cmT" aria-label="Terra">${options(db.territories.map(t=>({value:t.id,label:t.name})),f.t,'Todas as terras')}</select></div></div>`;
 return title('Comunidades',`${all.length} comunidades e ${fmt(all.reduce((n,c)=>n+c.population,0))} pessoas, em ${nT} terras. Cada comunidade tem o registro da sua decisão sobre o uso de imagens.`,`${btn('export-com-csv','Exportar CSV','b2')}${ifEdit(btn('new-community','Cadastrar comunidade'))}`)
  +bar+`<div id="comBody">${comBody()}</div>`
  +`<p class="note">Se o consentimento for revogado, as imagens da terra ficam bloqueadas neste módulo: não abrem, não entram em comparações nem nos mapas. ${showLider()?'':'O seu perfil não vê os nomes das lideranças. '}Nomes e números são fictícios.</p>`;
}
function communityPage(){
 const c=pick(cId,'communities');if(!c)return `<div class="empty">Comunidade não encontrada.</div>`;
 const t=terr(c.territoryId),imgs=imgsOf(c.territoryId),rv=revoked(c.territoryId),lg=(c.consentLog||[]),k=csKind(c.consent);
 const head=c.consent==='Vigente'?'Consentimento vigente':c.consent==='Pendente'?'Sem decisão anotada':'Consentimento revogado';
 const txt=c.consent==='Vigente'?`Anotado em ${dt(c.consentDate)}${c.forma?`, por ${esc(c.forma.toLowerCase())}`:''}. As imagens da terra podem ser usadas neste módulo.`
  :c.consent==='Pendente'?'A decisão da comunidade ainda não foi anotada. Neste protótipo, as imagens da terra seguem disponíveis até lá. Essa regra precisa ser validada com o grupo e com a comunidade.'
  :`A comunidade revogou em ${dt(c.consentDate)}. As imagens da terra estão bloqueadas neste módulo. A revogação vale daqui para frente e não desfaz o que foi feito antes.`;
 const state=`<div class="cm-state ${k}"><div><h2>${head}</h2><p>${txt}</p></div>${ifEdit(btn('edit-consent',c.consent==='Vigente'?'Registrar nova decisão':'Anotar decisão','b2',`data-id="${c.id}"`))}</div>`;
 const hist=lg.length?`<ol class="cm-tl">${lg.map(h=>`<li class="${csKind(h.status)}"><time>${dt(h.date)}</time><div><b>${esc(h.status)}</b>${h.forma?` · ${esc(h.forma)}`:''}<small>Anotado por ${esc(h.who)}</small>${h.obs?`<p>${esc(h.obs)}</p>`:''}</div></li>`).join('')}</ol>`:'<p class="note">Nenhuma decisão anotada ainda.</p>';
 const eff=imgs.length?`<details class="cm-det"><summary>${imgs.length} imagem(ns) da terra ${rv?'bloqueada(s)':'em uso'}</summary>${table(['ID da cena','Fonte','Data','Situação'],imgs.map(i=>row(`<span class="mono">${esc(i.scene||i.title)}</span>`,esc(i.source),dt(i.date),rv?'<span class="tag bad">Bloqueada</span>':'<span class="tag ok">Disponível</span>')))}</details>`:'<p class="note">Nenhuma imagem cadastrada para esta terra.</p>';
 const dl=[['Tipo',esc(c.tipo||'Aldeia')],['Terra',t?`<button type="button" class="lnk" data-action="territory-detail" data-id="${t.id}">${esc(t.name)}</button>`:'-'],['Pessoas',fmt(c.population)],['Famílias',fmt(c.familias||0)],['Liderança',lider(c)],['Coordenação regional',esc(c.cr||'-')],['Protocolo de consulta',esc(c.protocolo||'-')]];
 return title(c.name,`${esc(c.tipo||'Aldeia')} da ${esc(tname(c.territoryId))}`,`${btn('go-communities','← Voltar','b2')}`)
  +`<div class="cm-doc"><div class="cm-main">${state}<h3 class="cm-h">Decisões anotadas</h3>${hist}<h3 class="cm-h">Efeito sobre as imagens</h3>${eff}`
  +`<details class="cm-det cm-base"><summary>Em que se baseiam estas regras</summary><p>O consentimento pode ser revogado a qualquer momento, sem custo. A revogação vale daqui para frente. Quem trata os dados deve conseguir provar que o consentimento existe, por isso o registro guarda forma, data e quem anotou. Para dados sensíveis, o consentimento deve ser específico e destacado. Se mudar a finalidade, deve ser renovado. Se a comunidade tiver protocolo de consulta, ele deve ser seguido (LGPD, arts. 8 e 11; orientação do MPF e da Funai sobre consulta).</p></details></div>`
  +`<aside class="cm-side"><h3>Dados da comunidade</h3><dl>${dl.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></aside></div>`;
}
const AL_CONF=['Desmatamento','Mineração ilegal (garimpo)','Queimada','Corte seletivo de madeira','Invasão ou ocupação','Outra alteração'];
const AL_MOTIVOS=['Nuvem ou sombra na imagem','Área já aberta antes do alerta','Uso tradicional da comunidade (roça, caminhos)','Fora do limite da terra','Alerta repetido','Outro motivo'];
const AL_ORGAOS=['Funai (Coordenação Regional ou Frente de Proteção Etnoambiental)','Ibama','Polícia Federal','Ministério Público Federal','ICMBio'];
let alF={s:'abertos',t:''},alId=null,alObj=null,alBase='osm';
const alKind=s=>({'Novo':'warn','Em análise':'info','Confirmado':'bad','Encaminhado':'dark','Descartado':'neutral'}[s]||'neutral');
const alTag=s=>`<span class="tag ${alKind(s)}">${esc(s)}</span>`;
const alPrio=a=>a.areaHa>=25?'Alta':a.areaHa>=5?'Média':'Baixa';
const alVisible=()=>db.alerts.filter(a=>{const t=terr(a.territoryId);return t&&canSee(t.access);});
function alList(){const f=alF;return alVisible().filter(a=>(!f.t||a.territoryId===Number(f.t))&&(f.s==='todos'||(f.s==='abertos'?isOpen(a):f.s==='confirmados'?(a.status==='Confirmado'||a.status==='Encaminhado'):a.status==='Descartado'))).sort((x,y)=>y.date.localeCompare(x.date));}
function alStep(a,acao,obs,status){if(status)a.status=status;(a.hist=a.hist||[]).push({date:today(),who:profile,acao,obs:obs||''});}
function alertActions(a){return btn('alert-open','Abrir','bt',`data-id="${a.id}"`);}
function alertsTable(list){return table(['Data','Classe','Área afetada','Situação',''],list.map(a=>row(dt(a.date),esc(a.classe||'-'),`${dec(a.areaHa)} ha`,alTag(a.status),alertActions(a))));}
function alQueue(){
 const l=alList();
 if(!l.length)return '<div class="empty">Nenhum alerta com esses filtros.</div>';
 return l.map(a=>`<button type="button" class="al-it ${alKind(a.status)} ${a.id===alId?'on':''}" data-action="al-open" data-id="${a.id}"><span class="al-top"><b>${dec(a.areaHa)} ha</b>${alTag(a.status)}</span><span class="al-t">${esc(tname(a.territoryId))}</span><span class="al-s">${esc(a.classe)} · ${dt(a.date)}</span></button>`).join('');
}
function alDetail(){
 const a=pick(alId,'alerts'),t=a&&terr(a.territoryId);
 if(!a||!t||!canSee(t.access))return `<div class="empty">${alVisible().length?'Selecione um alerta na lista.':'Nenhum alerta liberado para o seu perfil.'}</div>`;
 const ap=isApprox(t),rv=revoked(t.id),d=`data-id="${a.id}"`;
 const heads={'Novo':['Alerta novo, ainda sem análise','Nenhuma pessoa da equipe olhou este alerta. Ele é só um indício enviado pela fonte.'],'Em análise':['Em análise','A equipe está conferindo o alerta com imagens da terra. Ainda não há decisão.'],'Confirmado':['Confirmado pela equipe',`Foi confirmado como: ${esc(a.classeFinal||a.classe)}. Falta encaminhar para quem faz a fiscalização.`],'Encaminhado':['Encaminhado para fiscalização',`Enviado para: ${esc(a.orgao||'-')}${a.processo?`. Processo: ${esc(a.processo)}`:''}.`],'Descartado':['Descartado',`${esc(a.motivo?a.motivo+'. ':'')}${esc(a.reason||'')}`]}[a.status];
 const act=!can()?'<span class="note">O seu perfil consulta os alertas, mas não decide sobre eles.</span>':a.status==='Novo'?btn('analyze-alert','Iniciar análise','b',d):a.status==='Em análise'?btn('confirm-alert','Confirmar alerta','b',d)+' '+btn('discard-alert','Descartar','b2',d):a.status==='Confirmado'?btn('al-send','Encaminhar para fiscalização','b',d)+' '+btn('al-reopen','Reabrir análise','b2',d):btn('al-reopen','Reabrir análise','b2',d);
 const head=`<div class="al-head ${alKind(a.status)}"><div><span class="al-cod">${esc(a.codigo||'Alerta '+a.id)}</span><h2>${heads[0]}</h2><p>${heads[1]}</p></div><div class="al-act">${act}</div></div>`;
 const ficha=kv([['Terra',`<button type="button" class="lnk" data-action="territory-detail" data-id="${t.id}">${esc(t.name)}</button>`],['Fonte',esc(a.fonte||'-')],['Classe indicada',esc(a.classe||'-')],['Sensor',esc(a.sensor||'-')],['Data de detecção',dt(a.date)],['Área do alerta',`${dec(a.areaHa)} ha`],['Prioridade',`${alPrio(a)}<span class="sub">Critério do protótipo, pela área</span>`],['Localização',a.lat!=null?fmtCoords(a.lat,a.lon,t.access==='Local sensível'):'-']]);
 const mapb=ap||a.lat==null?msg('warn','Localização aproximada','Terra de local sensível. O seu perfil não vê o ponto exato do alerta nem as imagens.'):`<div class="cmp-ctrl"><div><span class="seg">${[['osm','Mapa de ruas'],['sat','Satélite'],['none','Sem fundo']].map(([v,l])=>`<button type="button" data-action="al-base" data-v="${v}" class="${alBase===v?'on':''}">${l}</button>`).join('')}</span></div></div><div id="alMap"></div><p class="note">Contorno ilustrativo. O mapa de ruas e o satélite precisam de internet.</p>`;
 let ev='';
 if(!ap){
  const near=db.images.filter(i=>i.territoryId===t.id&&canSee(i.access)&&!blocked(i)).map(i=>({i,n:Math.round((new Date(i.date)-new Date(a.date))/864e5)})).sort((x,y)=>Math.abs(x.n)-Math.abs(y.n)).slice(0,4);
  const rel=n=>{const m=Math.abs(n),u=m>365?`${Math.round(m/365)} ano(s)`:`${m} dia(s)`;return n===0?'no mesmo dia':n<0?`${u} antes`:`${u} depois`;};
  ev=(rv?msg('bad','Imagens bloqueadas','A comunidade revogou o consentimento. As imagens desta terra não abrem neste módulo.'):near.length?(near.some(x=>x.n>0)?'':msg('info','Sem imagem posterior ao alerta','Ainda não há imagem da terra depois da detecção. Para confirmar, cadastre uma nova cena de satélite ou um voo de drone.'))+table(['ID da cena','Fonte','Data','Em relação ao alerta',''],near.map(x=>row(`<span class="mono">${esc(x.i.scene||x.i.title)}</span>`,esc(x.i.source),dt(x.i.date),rel(x.n),btn('open-image','Abrir','bt',`data-id="${x.i.id}"`))))+`<p style="margin-top:8px">${btn('al-compare','Abrir comparação temporal da terra','b2',`data-id="${t.id}"`)}</p>`:'<p class="note">Nenhuma imagem desta terra disponível para o seu perfil.</p>');
 }
 const hist=`<ol class="cm-tl">${(a.hist||[]).slice().reverse().map(h=>`<li class="${/Confirm/.test(h.acao)?'bad':/Encaminh|análise|Reabert/i.test(h.acao)?'warn':''}"><time>${dt(h.date)}</time><div><b>${esc(h.acao)}</b><small>${esc(h.who)}</small>${h.obs?`<p>${esc(h.obs)}</p>`:''}</div></li>`).join('')}</ol>`;
 return head+`<div class="al-cols"><div>${'<h3 class="cm-h" style="margin-top:14px">Onde fica</h3>'+mapb}</div><div><h3 class="cm-h" style="margin-top:14px">Dados do alerta</h3>${ficha}</div></div>`
  +(ap?'':`<h3 class="cm-h">Imagens para conferir</h3>${can()&&!rv?`<p class="row">${btn('al-image','Registrar imagem para este alerta','b2',d)}<span class="note">Abre o cadastro com a terra, o local e a data do alerta já preenchidos.</span></p>`:''}${ev}`)+`<h3 class="cm-h">Histórico deste alerta</h3>${hist}`
  +`<details class="cm-det cm-base"><summary>Como ler um alerta</summary><p>Alerta é indício de mudança na cobertura, detectado por satélite. Ele não mede o desmatamento nem prova invasão. Só passa a valer como confirmação depois que uma pessoa confere as imagens, como fazem o MapBiomas Alerta e a equipe do Deter. A data é a da detecção, e o fato pode ter acontecido antes. Roças e caminhos de uso tradicional da comunidade não são invasão: nesses casos o alerta deve ser descartado com o motivo registrado.</p></details>`;
}
function alertsPage(){
 const vis=alVisible(),hid=db.alerts.length-vis.length,ab=vis.filter(isOpen),abHa=ab.reduce((n,a)=>n+Number(a.areaHa),0);
 const list=alList();if(!alId||!vis.find(a=>a.id===alId))alId=(list[0]||vis[0]||{}).id||null;
 const cn=f=>vis.filter(a=>f==='abertos'?isOpen(a):f==='confirmados'?(a.status==='Confirmado'||a.status==='Encaminhado'):f==='descartados'?a.status==='Descartado':true).length;
 const ts=[...new Set(vis.map(a=>a.territoryId))].map(id=>({value:id,label:tname(id)}));
 return title('Alertas territoriais',`${ab.length} alerta(s) aberto(s), somando ${dec(abHa.toFixed(1))} ha. Cada alerta é um indício a ser conferido pela equipe.`,`${btn('export-alerts-csv','Exportar CSV','b2')}`)
  +`<div class="al-grid"><aside class="al-q"><div class="al-qf"><div><label for="alS">Situação</label><select id="alS">${[['abertos','Abertos'],['confirmados','Confirmados'],['descartados','Descartados'],['todos','Todos']].map(([v,l])=>`<option value="${v}" ${alF.s===v?'selected':''}>${l} (${cn(v)})</option>`).join('')}</select></div><div><label for="alT">Terra</label><select id="alT">${options(ts,alF.t,'Todas')}</select></div></div><div id="alQ">${alQueue()}</div></aside><div class="al-d" id="alDetail">${alDetail()}</div></div>`
  +`<p class="note">${hid?`${hid} alerta(s) de terras fora do seu nível de acesso não aparecem. `:''}Fontes: Deter/INPE (simulado). Códigos, áreas e datas são fictícios.</p>`;
}
function initAlMap(){
 const el=$('#alMap');if(alObj){try{alObj.remove();}catch(e){}alObj=null;}
 if(!el)return;
 if(typeof L==='undefined'){el.innerHTML='<div class="map-fail">A biblioteca do mapa não foi carregada. Confira se a pasta "leaflet" está junto dos arquivos do protótipo.</div>';return;}
 const a=pick(alId,'alerts'),t=a&&terr(a.territoryId);if(!a||!t||a.lat==null)return;
 const map=L.map(el,{zoomControl:true,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false});alObj=map;
 if(alBase==='osm')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Mapa de ruas: Esri, HERE, Garmin, © OpenStreetMap'}).addTo(map);
 if(alBase==='sat')L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,attribution:'Imagens: Esri, Maxar, Earthstar Geographics'}).addTo(map);
 L.control.scale({imperial:false}).addTo(map);
 map.setView([a.lat,a.lon],12);
 const c=thPos(t);
 if(PHASES.indexOf(t.situacao)>=1)L.polygon(blob(c.lat,c.lon,radDeg(t),t.id),{color:'#1E1E1E',weight:2,fillColor:'#FBBF5E',fillOpacity:.12}).addTo(map);
 const r=Math.max(120,Math.sqrt(a.areaHa*10000/Math.PI));
 const circ=L.circle([a.lat,a.lon],{radius:r,color:'#801419',weight:2,fillColor:'#A0191E',fillOpacity:.3}).addTo(map).bindTooltip(`${dec(a.areaHa)} ha · ${dt(a.date)}`,{sticky:true});
 L.circleMarker([a.lat,a.lon],{radius:4,color:'#fff',weight:1,fillColor:'#801419',fillOpacity:1}).addTo(map);
 map.fitBounds(circ.getBounds().pad(3),{maxZoom:14});
 setTimeout(()=>{try{if(map._loaded&&map._container.isConnected)map.invalidateSize();}catch(e){}},50);
}
function formAlertDecision(id,decision){
 const a=pick(id,'alerts'),nm=`${tname(a.territoryId)}, ${dt(a.date)}`;
 if(decision==='Confirmado')openModal('Confirmar alerta',`${nm} · ${dec(a.areaHa)} ha`,select('classe','O que foi confirmado',AL_CONF,a.classeFinal||'')+area('reason','O que foi visto nas imagens (obrigatório)',''),
  f=>{if(!f.classe)throw Error('Escolha o que foi confirmado.');const r=f.reason.trim();if(!r)throw Error('Descreva o que foi visto nas imagens.');a.classeFinal=f.classe;a.reason=r;a.motivo='';alStep(a,'Confirmado',`${f.classe}. ${r}`,'Confirmado');record('Alerta',`Alerta de ${nm} confirmado como ${f.classe.toLowerCase()}: ${r}`);render();},'Confirmar','Decisão');
 else openModal('Descartar alerta',`${nm} · ${dec(a.areaHa)} ha`,select('motivo','Motivo do descarte',AL_MOTIVOS,a.motivo||'')+area('reason','Observação (obrigatória)',''),
  f=>{if(!f.motivo)throw Error('Escolha o motivo do descarte.');const r=f.reason.trim();if(!r)throw Error('Escreva a observação.');a.motivo=f.motivo;a.reason=r;alStep(a,'Descartado',`${f.motivo}. ${r}`,'Descartado');record('Alerta',`Alerta de ${nm} descartado (${f.motivo.toLowerCase()}): ${r}`);render();},'Descartar','Decisão');
}
function formAlertSend(id){
 const a=pick(id,'alerts'),nm=`${tname(a.territoryId)}, ${dt(a.date)}`;
 openModal('Encaminhar para fiscalização',`${nm} · ${a.classeFinal||a.classe}`,select('orgao','Órgão que vai receber',AL_ORGAOS,'')+input('processo','Número do processo (SEI), se houver','text','')+area('obs','Observação',''),
  f=>{if(!f.orgao)throw Error('Escolha o órgão.');a.orgao=f.orgao;a.processo=f.processo.trim();alStep(a,'Encaminhado',`${f.orgao}${a.processo?'. Processo '+a.processo:''}${f.obs.trim()?'. '+f.obs.trim():''}`,'Encaminhado');record('Alerta',`Alerta de ${nm} encaminhado para ${f.orgao}.`);render();},'Encaminhar','Fiscalização');
}
function formAlertReopen(id){
 const a=pick(id,'alerts'),nm=`${tname(a.territoryId)}, ${dt(a.date)}`;
 openModal('Reabrir análise',`${nm}. O histórico anterior fica guardado.`,area('reason','Por que reabrir (obrigatório)',''),
  f=>{const r=f.reason.trim();if(!r)throw Error('Escreva por que o alerta será reaberto.');a.reason='';a.motivo='';alStep(a,'Análise reaberta',r,'Em análise');record('Alerta',`Análise do alerta de ${nm} reaberta: ${r}`);render();},'Reabrir','Decisão');
}
function imagePatch(f){
 const num=v=>norm(v)==null?null:Number(String(v).replace(',','.'));
 const p={title:String(f.title||'').trim(),scene:String(f.scene||'').trim(),territoryId:Number(f.territoryId),source:f.source,platform:String(f.platform||'').trim(),date:f.date,lat:num(f.lat),lon:num(f.lon),areaHa:num(f.areaHa),resolution:num(f.resolution),cloud:num(f.cloud),orbitPoint:String(f.orbitPoint||'').trim()||null,level:String(f.level||'').trim()||null,forestPct:num(f.forestPct),responsible:String(f.responsible||'').trim(),access:f.access,description:String(f.description||'').trim(),file:String(f.file||'').trim()};
 if(!p.title)throw Error('Informe o título da imagem.');
 if(!terr(p.territoryId))throw Error('Selecione a terra indígena.');
 if(!p.source)throw Error('Selecione a fonte da imagem.');
 if(!p.date||p.date>today())throw Error('A data de obtenção não pode estar no futuro.');
 if(p.lat==null||!Number.isFinite(p.lat)||p.lat<-90||p.lat>90)throw Error('Latitude inválida. Use um valor entre -90 e 90.');
 if(p.lon==null||!Number.isFinite(p.lon)||p.lon<-180||p.lon>180)throw Error('Longitude inválida. Use um valor entre -180 e 180.');
 if(p.areaHa!=null&&!(p.areaHa>0))throw Error('A área deve ser maior que zero.');
 if(p.resolution!=null&&!(p.resolution>0))throw Error('A resolução deve ser maior que zero.');
 if(p.cloud!=null&&(!(p.cloud>=0)||p.cloud>100))throw Error('A cobertura de nuvens deve ficar entre 0 e 100.');
 if(p.forestPct!=null&&(!(p.forestPct>=0)||p.forestPct>100))throw Error('A cobertura florestal deve ficar entre 0 e 100.');
 if(!p.responsible)throw Error('Informe o responsável pelo registro.');
 if(!ACCESS[p.access])throw Error('Selecione o nível de acesso.');
 return p;
}
function autoScene(p,id){const pre=/landsat/i.test(p.source)?'LC':/sentinel/i.test(p.source)?'S2':/cbers/i.test(p.source)?'CBERS':/drone/i.test(p.source)?'VANT':'IMG';return `${pre}_${p.date.replace(/-/g,'')}_${String(id).padStart(3,'0')}`;}
let pendingPhoto=null;
function readPhoto(file,done){
 if(!file)return done(null);
 if(!/^image\/(jpeg|png)$/.test(file.type)){toast('Use uma imagem JPG ou PNG.');return done(null,true);}
 if(file.size>6*1024*1024){toast('A imagem passa de 6 MB. Reduza e tente de novo.');return done(null,true);}
 const fr=new FileReader();
 fr.onerror=()=>{toast('Não foi possível ler o arquivo.');done(null,true);};
 fr.onload=()=>{
  const raw=String(fr.result);let cv=null,ctx=null;try{cv=document.createElement('canvas');ctx=cv.getContext&&cv.getContext('2d');}catch(e){ctx=null;}
  if(!ctx){if(raw.length>900000){toast('Esta imagem é grande demais para guardar neste protótipo.');return done(null,true);}return done(raw);}
  const im=new Image();
  im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height));cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);ctx.drawImage(im,0,0,cv.width,cv.height);let out=cv.toDataURL('image/jpeg',0.82);if(out.length>900000)out=cv.toDataURL('image/jpeg',0.6);if(out.length>900000){toast('Esta imagem é grande demais para guardar neste protótipo.');return done(null,true);}done(out);};
  im.onerror=()=>{toast('Não foi possível abrir a imagem.');done(null,true);};
  im.src=raw;
 };
 fr.readAsDataURL(file);
}
function formImage(id,forCmp,pre){
 const old=id?image(id):null;
 if(!old&&!online)return toast('Sem conexão. O cadastro de uma imagem nova exige conexão.');
 if(old&&(!canSee(old.access)||blocked(old)))return toast('Esta imagem não pode ser alterada agora.');
 if(old&&!online&&!old.offline)return toast('Imagem não disponível offline. Conecte-se para alterar.');
 const v=k=>old?old[k]??'':(pre&&pre[k]!=null?pre[k]:'');
 pendingPhoto=null;
 openModal(old?'Editar metadados da imagem':pre&&pre.alertId?'Registrar imagem para o alerta':forCmp?'Adicionar imagem à comparação':'Cadastrar imagem georreferenciada',pre&&pre.alertId?`Os dados do alerta ${esc(pre.alertCod)} já vieram preenchidos. Informe a fonte, a data da imagem e o que mais souber. Campos com * são obrigatórios.`:forCmp?'Envie a foto ou o recorte e informe a data e a cobertura florestal estimada pela equipe. Campos com * são obrigatórios.':'Preencha o que estiver disponível. Campos com * são obrigatórios.',
  input('title','Título','text',v('title'),true)
  +input('scene','ID da cena (se vazio, o sistema cria um)','text',v('scene'))
  +select('territoryId','Terra Indígena',db.territories.map(t=>({value:t.id,label:t.name})),old?.territoryId||pre?.territoryId||(forCmp?cmp.t:''))
  +select('source','Fonte da imagem',SOURCES,old?.source||'')
  +input('platform','Plataforma ou sensor (ex.: Landsat 8 OLI)','text',v('platform'))
  +input('date','Data de obtenção','date',v('date')||today(),true,`max="${today()}"`)
  +input('lat','Latitude do centro (graus decimais)','number',old?old.lat:(pre?.lat??''),true,'step="any" min="-90" max="90"')
  +input('lon','Longitude do centro (graus decimais)','number',old?old.lon:(pre?.lon??''),true,'step="any" min="-180" max="180"')
  +input('areaHa','Área representada (ha)','number',v('areaHa'),false,'step="any" min="0"')
  +input('resolution','Resolução ou precisão (m)','number',v('resolution'),false,'step="any" min="0"')
  +input('orbitPoint','Órbita/ponto ou trilha','text',v('orbitPoint'))
  +input('level','Nível de processamento (ex.: L2)','text',v('level'))
  +input('cloud','Cobertura de nuvens (%)','number',v('cloud'),false,'step="any" min="0" max="100"')
  +input('forestPct','Cobertura florestal estimada (%)'+(forCmp?' (obrigatória para comparar)':''),'number',v('forestPct'),!!forCmp,'step="any" min="0" max="100"')
  +input('responsible','Responsável pelo registro','text',v('responsible')||profile,true)
  +select('access','Nível de acesso',ALL,old?.access||pre?.access||'Uso interno')
  +input('photo','Foto ou recorte da imagem (JPG ou PNG, até 6 MB, opcional)','file','',false,'accept="image/jpeg,image/png"')
  +input('file','Nome do arquivo (opcional)','text',v('file'))
  +area('description','Descrição',v('description')),
  f=>{
   const p=imagePatch(f);
   if(!old){
    if(forCmp&&p.forestPct==null)throw Error('Informe a cobertura florestal estimada para poder comparar.');
    const idNew=nid('images');if(!p.scene)p.scene=autoScene(p,idNew);
    const n={id:idNew,...p,...(pre&&pre.alertId?{alertId:pre.alertId}:{}),...(pendingPhoto?{photo:pendingPhoto}:{}),offline:false,pending:false,version:1,history:[{date:now(),who:profile,changes:[{field:'Registro',from:'-',to:'Imagem cadastrada'}]}]};
    db.images.push(n);record('Imagem',`Imagem "${n.title}" cadastrada${n.photo?' com arquivo de imagem':''}.`);if(pre&&pre.alertId){const al=pick(pre.alertId,'alerts');if(al){al.hist=al.hist||[];al.hist.push({date:today(),who:profile,acao:'Imagem registrada',obs:`Imagem "${n.title}" cadastrada para conferir o alerta.`});}record('Alerta',`Imagem "${n.title}" registrada a partir do alerta ${pre.alertCod}.`);alId=pre.alertId;toast('Imagem registrada. Ela aparece em "Imagens para conferir".');navigate('bt-alerts');return;}if(forCmp){cmp={...cmp,src:'cadastradas',t:n.territoryId,b:n.id};cmpResetWork();cmp.annKey='';navigate('compare');return;}navigate('image',n.id);return;
   }
   if(!p.scene)p.scene=old.scene||autoScene(p,old.id);
   const keys=Object.keys(p).filter(k=>norm(old[k])!==norm(p[k]));
   if(!keys.length&&!pendingPhoto)throw Error('Nenhuma alteração para salvar.');
   if(pendingPhoto){old.photo=pendingPhoto;}
   const before={},patch={};keys.forEach(k=>{before[k]=old[k];patch[k]=p[k];});
   const entry={date:now(),who:profile,offline:!online,changes:keys.map(k=>({field:LBL[k]||k,from:showVal(k,before[k]),to:showVal(k,patch[k])}))};
   if(pendingPhoto)entry.changes.push({field:'Arquivo de imagem',from:'-',to:'Substituído'});
   Object.assign(old,patch);
   if(online)old.version=(old.version||1)+1;
   else{old.pending=true;db.syncQueue.push({id:nid('syncQueue'),imageId:old.id,baseVersion:old.version||1,patch,before,time:now(),status:'Pendente'});}
   old.history.unshift(entry);
   record('Imagem',`Metadados de "${old.title}" atualizados${online?'':' offline, pendente de sincronização'}.`);
   navigate('image',old.id);
  },'Salvar','Imagem');
 $('#field-photo')?.addEventListener('change',e=>{const fl=e.target.files&&e.target.files[0];readPhoto(fl,(data,err)=>{pendingPhoto=data;if(err)e.target.value='';});});
}
function formProcess(id){
 const i=image(id);if(!i)return;
 if(!online)return toast('O processamento exige conexão.');
 openModal('Processar imagem de satélite',`${i.title}. O processamento é simulado neste protótipo.`,select('type','Tipo de processamento',PROCESSES,''),f=>{
  const job={id:nid('jobs'),imageId:i.id,type:f.type,status:'Em andamento',progress:0,started:now(),finished:'',result:''};
  db.jobs.push(job);log('Processamento',`${job.type} iniciado em "${i.title}".`);toast('Processamento iniciado. Acompanhe o progresso na página da imagem.');runJob(job);navigate('image',i.id);
 },'Iniciar','Processamento');
}
function runJob(job){
 const timer=setInterval(()=>{
  job.progress=Math.min(100,job.progress+25);
  if(job.progress>=100){clearInterval(timer);job.status='Concluído';job.finished=now();job.result=`Produto derivado: ${job.type} de "${image(job.imageId)?.title||'imagem'}".`;log('Processamento',`${job.type} concluído.`);}
  save();
  if(view==='image'&&imgId===job.imageId)render();
 },700);
}
function formTerritory(id){
 const old=id?terr(id):null;
 openModal(old?'Editar terra':'Cadastrar terra','Os dados fundiários devem ser confirmados pela equipe responsável antes da publicação.',
  input('name','Nome da terra','text',old?.name||'',true)
  +input('uf','UF (2 letras)','text',old?.uf||'',true,'maxlength="2"')
  +input('municipio','Município','text',old?.municipio||'',true)
  +input('povo','Povo','text',old?.povo||'',true)
  +input('areaHa','Área (hectares)','number',old?.areaHa||'',true,'min="1"')
  +input('lat','Latitude do centro (opcional)','number',old?.lat??'',false,'step="any" min="-90" max="90"')
  +input('lon','Longitude do centro (opcional)','number',old?.lon??'',false,'step="any" min="-180" max="180"')
  +select('modalidade','Modalidade',MODALIDADES,old?.modalidade||MODALIDADES[0])
  +select('situacao','Fase do procedimento',PHASES,old?.situacao||'Em estudo')
  +input('processo','Processo (SEI)','text',old?.processo||'',false,'placeholder="00000.000000/0000-00"')
  +input('ato','Ato mais recente (opcional)','text',old?.ato||'')
  +input('atoData','Data do ato','date',old?.atoData||'')
  +select('desintrusao','Desintrusão',DESINT,old?.desintrusao||'Não iniciada')
  +select('access','Nível de acesso',ALL,old?.access||'Uso interno')
  +area('desc','Descrição',old?.desc||''),
  f=>{
   const ha=Number(f.areaHa),lat=norm(f.lat)==null?null:Number(f.lat),lon=norm(f.lon)==null?null:Number(f.lon);
   if(!(ha>0))throw Error('Informe uma área válida.');
   if(f.atoData&&f.atoData>today())throw Error('A data do ato não pode estar no futuro.');
   if(f.ato.trim()&&!f.atoData)throw Error('Informe a data do ato.');
   if(f.uf.trim().length!==2)throw Error('Use a sigla do estado com 2 letras.');
   if((lat==null)!==(lon==null))throw Error('Informe latitude e longitude juntas, ou deixe as duas em branco.');
   if(lat!=null&&(!(Math.abs(lat)<=90)||!(Math.abs(lon)<=180)))throw Error('Coordenadas inválidas.');
   const data={name:f.name.trim(),uf:f.uf.trim().toUpperCase(),municipio:f.municipio.trim(),povo:f.povo.trim(),areaHa:ha,lat,lon,modalidade:f.modalidade,situacao:f.situacao,processo:f.processo.trim(),ato:f.ato.trim(),atoData:f.atoData||'',desintrusao:f.desintrusao,access:f.access,desc:f.desc.trim()};
   if(old)Object.assign(old,data,{updated:today()});
   else{db.territories.push({id:nid('territories'),...data,updated:today()});tId=db.territories.at(-1).id;}
   record('Terra',old?'Dados da terra atualizados.':'Terra cadastrada.');
   navigate(old?'territory-detail':'territories',old?old.id:undefined);
  },'Salvar','Cadastro');
}
function formConsent(id){
 const c=pick(id,'communities');
 openModal('Atualizar consentimento',`${c.name} · ${tname(c.territoryId)}`,
  select('consent','Situação do consentimento',CONSENT,c.consent)
  +select('forma','Forma de registro',FORMAS,c.forma||FORMAS[0])
  +input('data','Data da decisão da comunidade','date',c.consentDate||today(),true,`max="${today()}"`)
  +input('lideranca','Liderança que comunicou a decisão','text',c.lideranca,true)
  +area('obs','Observações (obrigatória se for revogado)',''),
  f=>{
   if(!f.data||f.data>today())throw Error('Informe a data da decisão. Ela não pode estar no futuro.');
   if(f.consent==='Revogado'&&!f.obs.trim())throw Error('Para registrar a revogação, descreva o que a comunidade comunicou.');
   if(f.consent===c.consent&&f.forma===c.forma&&f.data===c.consentDate&&!f.obs.trim()&&f.lideranca.trim()===c.lideranca)throw Error('Nada mudou. Altere algum campo ou escreva uma observação.');
   const forma=f.consent==='Pendente'?'':f.forma;
   c.consentLog=c.consentLog||[];c.consentLog.unshift({date:f.data,who:profile,status:f.consent,forma,obs:f.obs.trim()});
   c.consent=f.consent;c.forma=forma;c.consentDate=f.consent==='Pendente'?'':f.data;c.lideranca=f.lideranca.trim()||c.lideranca;
   record('Consentimento',`${c.name}: consentimento ${f.consent.toLowerCase()}.${f.consent==='Revogado'?' Imagens da terra bloqueadas.':''}`);render();},'Salvar','Consentimento');
}
function formCommunity(){
 openModal('Cadastrar comunidade','A comunidade entra com consentimento pendente. O registro da decisão é feito depois, na ficha.',
  input('name','Nome da comunidade','text','',true)
  +select('territoryId','Terra indígena',db.territories.map(t=>({value:t.id,label:t.name})),db.territories[0]?.id)
  +select('tipo','Tipo',TIPOS_COM,'Aldeia')
  +input('population','Pessoas (aproximado)','number','',true,'min="1"')
  +input('familias','Famílias','number','',false,'min="0"')
  +input('lideranca','Liderança','text','',true)
  +select('protocolo','Protocolo de consulta',PROTOCOLOS,PROTOCOLOS[2]),
  f=>{
   const pop=Number(f.population);if(!(pop>0))throw Error('Informe a população da comunidade.');
   if(!terr(f.territoryId))throw Error('Selecione a terra indígena.');
   if(db.communities.some(x=>x.name.trim().toLowerCase()===f.name.trim().toLowerCase()&&x.territoryId===Number(f.territoryId)))throw Error('Já existe uma comunidade com este nome nesta terra.');
   const c={id:nid('communities'),territoryId:Number(f.territoryId),name:f.name.trim(),population:pop,lideranca:f.lideranca.trim(),consent:'Pendente',tipo:f.tipo,familias:Number(f.familias)||0,cr:'',protocolo:f.protocolo,forma:'',consentDate:'',consentLog:[{date:today(),who:profile,status:'Pendente',forma:'',obs:'Comunidade cadastrada. Aguardando registro da decisão.'}]};
   db.communities.push(c);cId=c.id;record('Consentimento',`Comunidade "${c.name}" cadastrada com consentimento pendente.`);navigate('bt-community',c.id);},'Cadastrar','Comunidade');
}

/* ---------- Navegação e ações ---------- */
const VIEWS={map:mapPage,catalog:catalogPage,image:imagePage,compare:comparePage,thematic:thematicPage,audit:auditPage,sync:syncPage,'bt-territories':territoriesPage,'bt-detail':detailPage,'bt-communities':communitiesPage,'bt-community':communityPage,'bt-alerts':alertsPage};
const ALIAS={home:'map',images:'catalog',territories:'bt-territories','territory-detail':'bt-detail',communities:'bt-communities','community-detail':'bt-community',alerts:'bt-alerts'};
const sectionFor=v=>({image:'catalog','bt-detail':'bt-territories','bt-community':'bt-communities'}[v]||v);
function navigate(to,id){
 const v=ALIAS[to]||to;
 if(v==='image'&&id!==undefined){imgId=Number(id);const im=image(id);if(im){if(blocked(im))log('Acesso','Abertura de "'+im.title+'" negada: consentimento revogado.',{result:'Negada'});else log('Consulta','Imagem "'+im.title+'" aberta.');}}
 if(v==='bt-community'&&id!==undefined){cId=Number(id);const cc=pick(id,'communities');if(cc)log('Consulta','Comunidade "'+cc.name+'" aberta.');}
 if(v==='bt-detail'&&id!==undefined){tId=Number(id);const tt=terr(id);if(tt)log('Consulta','Terra "'+tt.name+'" aberta.');}
 if(v!=='map'&&mapObj){try{mapObj.remove();}catch(e){}mapObj=null;}
 if(v!=='thematic'&&thObj){try{thObj.remove();}catch(e){}thObj=null;}
 if(v!=='bt-detail'&&tdObj){try{tdObj.remove();}catch(e){}tdObj=null;}
 if(v!=='bt-alerts'&&alObj){try{alObj.remove();}catch(e){}alObj=null;}
 view=v;render();if(integrated&&location.hash.slice(1)!==sectionFor(v))location.replace('#'+sectionFor(v));const sc=$('#pageScroll');if(sc&&sc.scrollTo)sc.scrollTo({top:0});
}
function render(){
 if(cmp.play&&view!=='compare')seqStop();
 if(view!=='map'&&mapObj){try{mapObj.remove();}catch(e){}mapObj=null;}
 if(view!=='thematic'&&thObj){try{thObj.remove();}catch(e){}thObj=null;}
 if(view!=='bt-detail'&&tdObj){try{tdObj.remove();}catch(e){}tdObj=null;}
 if(view!=='bt-alerts'&&alObj){try{alObj.remove();}catch(e){}alObj=null;}
 if(view==='map'&&mapObj){try{mapView={c:mapObj.getCenter(),z:mapObj.getZoom()};}catch(e){}}
 page.innerHTML=(VIEWS[view]||mapPage)();
 if(view.startsWith('bt-')){const bt=$('#btSub');if(bt&&bt.hidden){bt.hidden=false;$('#btToggle').setAttribute('aria-expanded','true');}}
 if(typeof setaSub==='function')setaSub();
 if(!online)page.insertAdjacentHTML('afterbegin',`<div class="off-banner"><span><strong>Modo offline simulado.</strong> Só aparecem as imagens preparadas para uso offline. As alterações ficam na fila de envio.</span><span class="row">${btn('toggle-connection','Voltar para conectado','b2')}</span></div>`);
 $('#btToggle')?.classList.toggle('has-active',view.startsWith('bt-'));
 const activeView=view==='image'?'catalog':view==='bt-detail'?'bt-territories':view==='bt-community'?'bt-communities':view;
 $$('.nav button[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===activeView));
 $('#connText').textContent=online?'Conectado (simulado)':'Offline (simulado)';
 const PL={map:'Mapa',catalog:'Catálogo de imagens',image:'Detalhe da imagem',compare:'Comparação temporal',thematic:'Mapas temáticos',audit:'Auditoria',sync:'Uso offline','bt-territories':'Base territorial · Terras','bt-detail':'Base territorial · Terra','bt-communities':'Base territorial · Comunidades','bt-community':'Base territorial · Comunidade','bt-alerts':'Base territorial · Alertas'};
 $('#locPag').textContent=PL[view]||'Mapa';
 $$('.nav button[data-view]').forEach(b=>{b.removeAttribute('aria-current');if(b.classList.contains('active'))b.setAttribute('aria-current','page');});
 const ini=n=>{const w=n.split(' ').filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:n.slice(0,2)).toUpperCase();};
 ['si-side-avatar','si-avatar'].forEach(id=>$('#'+id).textContent=ini(profile));
 ['si-side-name','si-name'].forEach(id=>$('#'+id).textContent=profile);
 $('#bellDot').hidden=!(db.alerts||[]).some(a=>isOpen(a)&&canSee(terr(a.territoryId)?.access));
 afterRender();
}
function afterRender(){
 if(view==='map')initMap();
 if(view==='thematic')initThemeMap();
 if(view==='bt-detail')initTermMap();
 if(view==='bt-alerts')initAlMap();
 $('#alS')?.addEventListener('change',e=>{alF.s=e.target.value;render();});
 $('#alT')?.addEventListener('change',e=>{alF.t=e.target.value;render();});
 $('#tdImg')?.addEventListener('change',e=>{tdImg=e.target.checked;initTermMap();});
 $('#tdAl')?.addEventListener('change',e=>{tdAl=e.target.checked;initTermMap();});
 const refresh=()=>{const el=$('#catResults');if(el){el.innerHTML=catalogResults();$('#catCount').textContent=`${filteredImages().length} cena(s)`;}};
 $('#imgSearch')?.addEventListener('input',e=>{fl.q=e.target.value;refresh();});
 const bind=(id,key)=>$('#'+id)?.addEventListener('change',e=>{fl[key]=e.target.value;refresh();});
 bind('imgTerr','t');bind('imgSrc','s');bind('imgFrom','from');bind('imgTo','to');
 $('#imgCloud')?.addEventListener('input',e=>{fl.cloud=Number(e.target.value)>=100?'':e.target.value;$('#cloudLbl').textContent=fl.cloud===''?'qualquer':fl.cloud+'%';refresh();});
 $('#imgOff')?.addEventListener('change',e=>{fl.off=e.target.checked;refresh();});
 $('#catSort')?.addEventListener('change',e=>{catSort=e.target.value;refresh();});
 $('#cmpSrc')?.addEventListener('change',e=>{cmp.src=e.target.value;render();});
 $('#cmpT')?.addEventListener('change',e=>{if(!cmpGuard()){render();return;}cmp.t=e.target.value;cmp.a='';cmp.b='';render();});
 $('#cmpA')?.addEventListener('change',e=>{if(!cmpGuard()){render();return;}cmp.a=e.target.value;render();});
 $('#cmpB')?.addEventListener('change',e=>{if(!cmpGuard()){render();return;}cmp.b=e.target.value;render();});
 adjBind();rpBind();
 $('#cmpView')?.addEventListener('change',e=>{cmp.view=e.target.value;render();});
 $('#annSvg')?.parentNode.addEventListener('click',annClick);
 $('#seqRange')?.addEventListener('input',e=>{seqStop();cmp.seq=Number(e.target.value);seqUpdate();});
 $('#cmpRange')?.addEventListener('input',e=>{cmp.x=Number(e.target.value);const top=$('#cmpTop'),line=$('#cmpLine'),m=cmp.src==='real'?'swipe':cmp.mode;if(!top)return;if(m==='swipe'){top.style.clipPath=`inset(0 ${100-cmp.x}% 0 0)`;if(line)line.style.left=`${cmp.x}%`;}else if(m==='opacity')top.style.opacity=cmp.x/100;});
 const spy=$('.cmp.spy');if(spy){const top=$('#cmpTop');spy.addEventListener('mousemove',e=>{const r=spy.getBoundingClientRect();top.style.clipPath=`circle(70px at ${e.clientX-r.left}px ${e.clientY-r.top}px)`;});}
 $('#mapTerr')?.addEventListener('change',e=>{mapF.t=e.target.value;mapView=null;render();});
 $('#mapSrc')?.addEventListener('change',e=>{mapF.s=e.target.value;render();});
 $$('input[name=base]').forEach(r=>r.addEventListener('change',e=>{mapF.base=e.target.value;render();}));
 $$('input[data-layer]').forEach(c=>c.addEventListener('change',e=>{mapF[e.target.dataset.layer]=e.target.checked;render();}));
 $$('input[name=thbase]').forEach(r=>r.addEventListener('change',e=>{thBase=e.target.value;initThemeMap();}));
 const cb=()=>{const b=$('#comBody');if(b)b.innerHTML=comBody();};
 $('#cmQ')?.addEventListener('input',e=>{comF.q=e.target.value;cb();});
 $('#cmT')?.addEventListener('change',e=>{comF.t=e.target.value;cb();});
 const tb=()=>{const b=$('#terBody');if(b)b.innerHTML=terBody();};
 $('#trQ')?.addEventListener('input',e=>{terF.q=e.target.value;tb();});
 $('#trUf')?.addEventListener('change',e=>{terF.uf=e.target.value;tb();});
 $('#trDes')?.addEventListener('change',e=>{terF.des=e.target.value;tb();});
 const au=()=>{const b=$('#auBody');if(b)b.innerHTML=auditBody();};
 [['auFrom','from'],['auTo','to'],['auWho','who'],['auCat','cat'],['auRes','res']].forEach(([id,k])=>$('#'+id)?.addEventListener('change',e=>{auditF[k]=e.target.value;au();}));
 $('#auQ')?.addEventListener('input',e=>{auditF.q=e.target.value;au();});
}
function handle(action,el){
 const id=el.dataset.id;
 switch(action){
  case 'dismiss-notice':noticeVisible=false;render();break;
  case 'new-image':if(!can())return deny();formImage();break;
  case 'edit-image':if(!can())return deny();formImage(id);break;
  case 'open-image':navigate('image',id);break;
  case 'toggle-sel':{const n=Number(id);selImgs=selImgs.includes(n)?selImgs.filter(x=>x!==n):[...selImgs,n].slice(-2);const el=$('#catResults');if(el)el.innerHTML=catalogResults();break;}
  case 'cmp-pick':{if(!cmpGuard())break;const n=Number(id);if(cmp.next==='b')cmp.b=n;else cmp.a=n;cmp.next=cmp.next==='b'?'a':'b';render();break;}
  case 'th-theme':theme=el.dataset.th;render();break;
  case 'th-pick':{thSel=Number(id);const t=terr(thSel);const d=themeDef(theme);$('#thSelBox').innerHTML=thSelHtml(d);$$('.th-row').forEach(r=>r.classList.toggle('on',Number(r.dataset.id)===thSel));if(thObj&&t&&t.lat!=null){const c=thPos(t);thObj.setView([c.lat,c.lon],Math.max(thObj.getZoom(),7));}break;}
  case 'export-th-csv':{const d=themeDef(theme),rows=[['Terra','UF','Município','Área (ha)','Classe','Valor'],...themeRows(d).map(r=>[r.t.name,r.t.uf,r.t.municipio,r.t.areaHa,r.label,r.val])];download('\ufeff'+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n'),`mapa-tematico-${theme}.csv`,'text/csv;charset=utf-8');record('Mapa temático',`Dados do tema "${d.title}" exportados em CSV.`);break;}
  case 'cmp-tab':cmp.tab=el.dataset.tab;render();break;
  case 'cmp-mode':seqStop();cmp.mode=el.dataset.mode;if(cmp.mode==='spy'||cmp.mode==='side'||cmp.mode==='seq'){cmp.annOn=false;cmp.cur=null;}render();break;
  case 'seq-step':seqStop();seqStep(Number(el.dataset.dir));break;
  case 'seq-play':seqPlay();break;
  case 'cmp-preset':{if(!cmpGuard())break;const l=compareList(cmp.t);if(l.length>=2){if(el.dataset.p==='full'){cmp.a=l[0].id;cmp.b=l[l.length-1].id;}else{cmp.a=l[l.length-2].id;cmp.b=l[l.length-1].id;}}render();break;}
  case 'ann-toggle':cmp.annOn=!cmp.annOn;cmp.cur=null;if(cmp.annOn&&(cmp.mode==='spy'||cmp.mode==='side'||cmp.mode==='seq'))cmp.mode='swipe';render();break;
  case 'ann-tool':cmp.tool=el.dataset.tool;cmp.cur=null;annRefresh();break;
  case 'ann-color':cmp.color=el.dataset.c;if(cmp.cur)cmp.cur.c=cmp.color;annRefresh();break;
  case 'ann-finish':annFinish();break;
  case 'ann-undo':if(cmp.cur){cmp.cur.pts.pop();if(!cmp.cur.pts.length)cmp.cur=null;}else cmp.ann.pop();annRefresh();break;
  case 'ann-clear':cmp.ann=[];cmp.cur=null;annRefresh();break;
  case 'ann-save':if(cmp.cur)annFinish();if(!cmp.ann.length)return toast('Faça pelo menos uma marcação antes de salvar.'),true;{const d=curCapture();if(d&&(blocked(image(d.a))||blocked(image(d.b))))return toast('Consentimento revogado: a captura não pode ser salva.'),true;}formCapture();break;
  case 'ann-png':{const d=id?image(id)?.derived:curCapture();if(!d)break;if(!id&&cmp.cur)annFinish();record('Comparação','Captura da comparação exportada em PNG.');downloadPng(id?image(id).derived:curCapture(),`captura-comparacao-${d.a}-${d.b}.png`);break;}
  case 'reopen-capture':{const i=image(id);if(i?.derived){const d=i.derived,A=image(d.a);if(!A||blocked(i)){toast('As imagens de origem não estão disponíveis.');break;}cmp={...cmp,src:'cadastradas',t:A.territoryId,a:d.a,b:d.b,x:d.x,mode:d.mode,view:d.view,tab:el.dataset.tab||'laudo',annKey:`${A.territoryId}-${Math.min(d.a,d.b)}-${Math.max(d.a,d.b)}`,ann:clone(d.ann),annSeq:d.ann.reduce((m,a)=>Math.max(m,a.id||0),0),cur:null,annOn:false,adj:clone(d.adj||{a:adj0(),b:adj0()}),adjT:'ab',rep:{...rep0(),...(d.rep||{})},fromId:i.id};}navigate('compare');break;}
  case 'cmp-add-image':if(!cmpGuard())break;formImage(null,true);break;
  case 'occ-edit':formOcc(id);break;
  case 'occ-del':{if(!confirm('Remover esta marcação e a descrição dela?'))break;cmp.ann=cmp.ann.filter(a=>String(a.id)!==String(id));render();break;}
  case 'occ-csv':{const c=reportCtx();if(!c)break;let q=0;const rows=[['Nº','Marcação','Ocorrência','Certeza','Medida','Alerta','Observação']].concat(occOf(cmp.ann).map(a=>{q++;const o=a.occ,al=o.alerta?alertsOf(c.t.id).find(x=>String(x.id)===String(o.alerta)):null;return [q,{pt:'Ponto',ln:'Linha',pg:'Área'}[a.t],o.tipo||'',o.conf,annMeasure(a,c.A).txt,al?al.codigo:'',o.obs||''];}));download('\ufeff'+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\r\n'),`ocorrencias-${c.code}.csv`,'text/csv;charset=utf-8');record('Comparação','Ocorrências da comparação exportadas em CSV.');toast('Arquivo CSV gerado.');break;}
  case 'print-report':{record('Comparação','Relatório da comparação enviado para impressão.');document.body.classList.add('pr-report');setTimeout(()=>{window.print();document.body.classList.remove('pr-report');},50);break;}
  case 'rp-html':{const c=reportCtx();if(!c)break;download(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório ${c.code}</title><style>${RP_CSS}</style></head><body>${reportInner()}</body></html>`,`relatorio-${c.code}.html`,'text/html;charset=utf-8');record('Comparação','Relatório da comparação baixado em HTML.');toast('Relatório baixado.');break;}
  case 'adj-veg':{adjTargets().forEach(x=>{Object.assign(cmp.adj[x],{br:105,ct:125,sat:150,gray:false});});render();break;}
  case 'adj-reset':{adjTargets().forEach(x=>{cmp.adj[x]=adj0();});render();break;}
  case 'show-terr-map':{const t=terr(id);if(t){mapSel={kind:'terr',id:t.id};mapF.t=String(t.id);mapView=null;}navigate('map');break;}
  case 'go-communities':navigate('communities');break;
  case 'print-laudo':log('Comparação','Laudo da comparação enviado para impressão.');window.print();break;
  case 'export-trans':{const A=image(el.dataset.a),B=image(el.dataset.b),t=terr(cmp.t);if(!A||!B||!t)break;const x=analyze(A,B,t),rows=[['De','Para','Área (ha)'],['Floresta','Pastagem',x.toPast],['Floresta','Mosaico de usos',x.toMos],['Sem floresta','Floresta (regeneração)',x.gain],['Floresta','Floresta (sem mudança)',x.sf],['Sem floresta','Sem floresta (sem mudança)',x.sn]];download('\ufeff'+rows.map(r=>r.join(';')).join('\r\n'),`transicoes-${t.id}-${A.id}-${B.id}.csv`,'text/csv;charset=utf-8');record('Comparação',`Transições de ${t.name} exportadas em CSV.`);break;}
  case 'clear-sel':selImgs=[];$('#catResults').innerHTML=catalogResults();break;
  case 'view-cards':catView='cards';render();break;
  case 'view-table':catView='table';render();break;
  case 'compare-selected':{const [x,y]=selImgs.map(image);if(!x||!y)return toast('Selecione duas cenas.'),true;if(x.territoryId!==y.territoryId)return toast('Escolha duas cenas da mesma terra.'),true;if(x.forestPct==null||y.forestPct==null)return toast('As duas cenas precisam ter cobertura florestal estimada.'),true;if(!usable(x)||!usable(y))return toast('Uma das cenas não está disponível agora.'),true;cmp={...cmp,src:'cadastradas',t:x.territoryId,a:x.id,b:y.id,x:50};navigate('compare');break;}
  case 'go-catalog':navigate('catalog');break;
  case 'go-territories':navigate('territories');break;
  case 'fit-all':mapFitAll=true;mapView=null;render();mapFitAll=false;break;
  case 'go-alerts':navigate('alerts');break;
  case 'clear-filters':fl={q:'',t:'',s:'',from:'',to:'',cloud:'',off:false};render();break;
  case 'filter-images-terr':fl={q:'',t:String(id),s:'',from:'',to:'',cloud:'',off:false};navigate('catalog');break;
  case 'compare-image':{const i=image(id);if(i){cmp={...cmp,src:'cadastradas',t:i.territoryId,a:i.id,b:'',x:50};}navigate('compare');break;}
  case 'show-on-map':{const i=image(id);if(i){mapSel={kind:'img',id:i.id};mapView=null;mapF.t='';mapF.s='';mapF.img=true;}navigate('map');break;}
  case 'toggle-offline':{const i=image(id);if(!i)break;if(!online)return toast('Conecte-se para preparar ou remover o uso offline.'),true;if(!i.offline&&usedMB()+sizeMB(i)>LIMIT_MB)return toast(`Sem espaço no aparelho: faltam ${usedMB()+sizeMB(i)-LIMIT_MB} MB. Remova outra imagem primeiro.`),true;i.offline=!i.offline;record('Offline',`"${i.title}" ${i.offline?'preparada para':'removida do'} uso offline.`);render();break;}
  case 'process-image':if(!can())return deny();formProcess(id);break;
  case 'export-svg':download(themeSvg(),`mapa-tematico-${theme}.svg`,'image/svg+xml');record('Mapa temático',`Mapa "${themeDef(theme).title}" exportado em SVG.`);break;
  case 'print-map':log('Mapa temático','Impressão do mapa temático solicitada.');window.print();break;
  case 'export-audit':{const h=['Nº','Data e hora','Perfil','Categoria','Operação','Detalhe','Resultado','Selo'];download('\ufeff'+[h.join(';')].concat(auditList().map(a=>[a.seq,a.date,a.who,a.cat,a.action,a.detail,a.result,a.hash].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(';'))).join('\r\n'),'auditoria-modulo8.csv','text/csv;charset=utf-8');toast('Registros da consulta exportados em CSV.');break;}
  case 'audit-view':auditF.view=el.dataset.v;render();break;
  case 'audit-verify':log('Consulta','Integridade do registro de auditoria conferida.');auditCheck=verifyAudit();render();break;
  case 'go-audit':navigate('audit');break;
  case 'set-profile':if(integrated)break;profile=el.dataset.p;$('#profileSelect').value=profile;log('Perfil',`Perfil de acesso alterado para ${profile}.`);render();break;
  case 'logout':menuToggle(false);toast('Sessão não encerrada','Este protótipo não tem login. A saída da conta será ligada ao SISTID quando os módulos forem integrados.');break;
  case 'toggle-connection':online=!online;log('Conexão',online?'Conexão simulada restabelecida.':'Modo offline simulado ativado.');render();break;
  case 'sync-now':syncNow();break;
  case 'sim-server':{const i=image($('#simImg')?.value);if(!i)return toast('Selecione uma imagem.'),true;if(i.server)return toast('Esta imagem já tem uma alteração do servidor aguardando.'),true;i.server={version:(i.version||1)+1,patch:{description:`${i.description?i.description+' ':''}[atualizado no servidor]`}};record('Sincronização',`Alteração simulada no servidor para "${i.title}".`);break;}
  case 'keep-mine':resolveConflict(id,true);break;
  case 'keep-server':resolveConflict(id,false);break;
  case 'reset-demo':if(confirm('Restaurar os dados de demonstração? As suas alterações neste navegador serão perdidas.')){db=clone(seed);fl={q:'',t:'',s:'',from:'',to:'',cloud:'',off:false};mapSel=null;save();toast('Dados de demonstração restaurados.');navigate('map');}break;
  case 'new-territory':if(!can())return deny();formTerritory();break;
  case 'edit-territory':if(!can())return deny();formTerritory(id);break;
  case 'td-base':tdBase=el.dataset.v;render();break;
  case 'com-status':comF.c=el.dataset.v;render();break;
  case 'ter-phase':terF.fase=terF.fase===el.dataset.v?'':el.dataset.v;render();break;
  case 'export-terr-csv':{const h=['Terra','Povo','Município','UF','Área (ha)','Modalidade','Fase','Processo','Ato','Data do ato','Desintrusão','Atualizada'];download('\ufeff'+[h.join(';')].concat(terList().map(t=>[t.name,t.povo,t.municipio,t.uf,t.areaHa,t.modalidade||'',t.situacao,t.processo||'',t.ato||'',t.atoData||'',t.desintrusao,t.updated].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(';'))).join('\r\n'),'terras-indigenas-modulo8.csv','text/csv;charset=utf-8');log('Exportação',`Lista de terras exportada em CSV (${terList().length} terras).`);toast('Lista de terras exportada em CSV.');break;}
  case 'territory-detail':navigate('territory-detail',id);break;
  case 'community-detail':navigate('community-detail',id);break;
  case 'go-communities':navigate('communities');break;
  case 'new-community':if(!can())return deny();formCommunity();break;
  case 'export-com-csv':{const h=['Comunidade','Tipo','Terra','Pessoas','Famílias','Consentimento','Data do registro','Forma de registro'].concat(showLider()?['Liderança']:[]);download('\ufeff'+[h.join(';')].concat(comList().map(c=>[c.name,c.tipo||'',tname(c.territoryId),c.population,c.familias||0,c.consent,c.consentDate||'',c.forma||''].concat(showLider()?[c.lideranca]:[]).map(x=>`"${String(x).replace(/"/g,'""')}"`).join(';'))).join('\r\n'),'comunidades-modulo8.csv','text/csv;charset=utf-8');log('Exportação',`Lista de comunidades exportada em CSV (${comList().length} registros).`);toast('Lista de comunidades exportada em CSV.');break;}
  case 'edit-consent':if(!can())return deny();formConsent(id);break;
  case 'analyze-alert':{if(!can())return deny();const a=pick(id,'alerts');alId=a.id;alStep(a,'Análise iniciada','','Em análise');record('Alerta',`Alerta de ${tname(a.territoryId)} (${dt(a.date)}) encaminhado para análise.`);render();break;}
  case 'al-send':if(!can())return deny();formAlertSend(id);break;
  case 'al-reopen':if(!can())return deny();formAlertReopen(id);break;
  case 'al-image':{if(!can())return deny();const a=pick(id,'alerts'),t=a&&terr(a.territoryId);if(!a||!t)break;if(revoked(t.id))return toast('Consentimento revogado. Não é possível registrar imagens desta terra.');formImage(null,false,{alertId:a.id,alertCod:a.codigo||('Alerta '+a.id),title:`Cena para conferir ${a.codigo||'alerta '+a.id}`,territoryId:t.id,lat:a.lat,lon:a.lon,access:t.access,description:`Imagem registrada para conferir o alerta ${a.codigo||a.id} (${a.classe||'sem classe'}), detectado em ${dt(a.date)}, com ${dec(a.areaHa)} ha.`});break;}
  case 'al-open':alId=Number(id);render();break;
  case 'alert-open':alId=Number(id);navigate('alerts');break;
  case 'al-base':alBase=el.dataset.v;initAlMap();$$('[data-action=al-base]').forEach(b=>b.classList.toggle('on',b.dataset.v===alBase));break;
  case 'al-compare':cmp.src='cadastradas';cmp.t=Number(id);cmp.a='';cmp.b='';navigate('compare');break;
  case 'export-alerts-csv':{const h=['Código','Data de detecção','Terra','Fonte','Classe','Área (ha)','Situação','Prioridade','Motivo ou observação','Órgão'];download('\ufeff'+[h.join(';')].concat(alList().map(a=>[a.codigo||'',a.date,tname(a.territoryId),a.fonte||'',a.classeFinal||a.classe||'',String(a.areaHa).replace('.',','),a.status,alPrio(a),[a.motivo,a.reason].filter(Boolean).join('. '),a.orgao||''].map(x=>`"${String(x).replace(/"/g,'""')}"`).join(';'))).join('\r\n'),'alertas-modulo8.csv','text/csv;charset=utf-8');log('Exportação','Fila de alertas exportada em CSV.');toast('Arquivo CSV gerado.');break;}
  case 'confirm-alert':if(!can())return deny();formAlertDecision(id,'Confirmado');break;
  case 'discard-alert':if(!can())return deny();formAlertDecision(id,'Descartado');break;
  default:return false;
 }
 return true;
}

/* ---------- Eventos gerais ---------- */
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');
 if(nav){navigate(nav.dataset.view);return;}
 const action=e.target.closest('[data-action]');
 if(action){if(!handle(action.dataset.action,action))toast('Esta ação não está disponível nesta demonstração.');save();}
});
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&!$('#modalBackdrop').hidden){const f=[...$('#modalBackdrop .modal').querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null);if(f.length){const i=f.indexOf(document.activeElement);if(e.shiftKey&&(i<=0)){f[f.length-1].focus();e.preventDefault();}else if(!e.shiftKey&&(i===f.length-1||i<0)){f[0].focus();e.preventDefault();}}return;}
 if(e.key!=='Escape')return;if(!$('#modalBackdrop').hidden)closeModalSafe();else if(!$('#si-profile-menu').hidden){setProfileMenu(false);$('#si-profile-button').focus();}else if(document.querySelector('.si-shell.menu-aberto'))menuToggle(false);});
function campoMsg(el){const v=el.validity;if(v.valueMissing)return 'Preencha este campo.';if(v.rangeUnderflow||v.rangeOverflow)return 'Informe um valor entre '+(el.min||'0')+' e '+(el.max||'o limite permitido')+'.';if(v.typeMismatch||v.badInput)return 'Informe um valor válido.';if(v.stepMismatch)return 'Informe um valor aceito pelo campo.';return '';}
function limpaErro(el){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');el.parentNode.querySelectorAll('.erro-campo[data-for="'+el.id+'"]').forEach(x=>x.remove());}
function marcaErro(el,msg){limpaErro(el);el.setAttribute('aria-invalid','true');const m=document.createElement('span');m.className='erro-campo';m.id='err-'+el.id;m.dataset.for=el.id;m.textContent=msg;el.setAttribute('aria-describedby',m.id);el.insertAdjacentElement('afterend',m);}
$('#dynamicForm').addEventListener('input',e=>{if(e.target.getAttribute&&e.target.getAttribute('aria-invalid')){if(!campoMsg(e.target))limpaErro(e.target);}});
$('#dynamicForm').addEventListener('change',e=>{if(e.target.getAttribute&&e.target.getAttribute('aria-invalid')){if(!campoMsg(e.target))limpaErro(e.target);}});
$('#dynamicForm').addEventListener('submit',e=>{
 e.preventDefault();if(!modalHandler)return;
 const campos=[...e.currentTarget.querySelectorAll('input,select,textarea')].filter(x=>x.type!=='hidden'&&x.id);
 let primeiro=null;campos.forEach(el=>{const m=campoMsg(el);if(m){marcaErro(el,m);if(!primeiro)primeiro=el;}else limpaErro(el);});
 if(primeiro){primeiro.focus();toast('Informações incompletas','Revise os campos destacados. As mensagens ficam ao lado de cada campo até a correção.');return;}
 const f=Object.fromEntries(new FormData(e.currentTarget));
 try{modalHandler(f);closeModal();save();}catch(err){toast(err.message||'Não foi possível concluir a operação.');}
});
$('#modalClose').addEventListener('click',closeModalSafe);
$('#cancelModal').addEventListener('click',closeModalSafe);
$('#dynamicForm').addEventListener('input',()=>{modalDirty=true;});
$('#dynamicForm').addEventListener('change',()=>{modalDirty=true;});
$('#modalContinuar').addEventListener('click',()=>{$('#modalDescartar').hidden=true;});
$('#modalDescartarBtn').addEventListener('click',closeModal);
function setaSub(){const t=$('#btSeta');if(t)t.textContent=$('#btSub').hidden?'expand_more':'expand_less';}
$('#btToggle')?.addEventListener('click',()=>{const b=$('#btSub'),o=b.hidden;b.hidden=!o;$('#btToggle').setAttribute('aria-expanded',String(o));setaSub();});
const sel=$('#profileSelect');
sel.innerHTML=Object.keys(PROFILES).map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('');
sel.value=profile;
sel.addEventListener('change',e=>{if(integrated){sel.value=profile;return;}profile=e.target.value;mapSel=null;log('Perfil',`Perfil de acesso alterado para ${profile}.`);render();});
const pBtn=$('#si-profile-button'),pMenu=$('#si-profile-menu');
function buildProfileMenu(){pMenu.innerHTML='<div class="si-lt" role="presentation">Selecionar perfil</div>'+Object.keys(PROFILES).map(p=>`<button type="button" role="menuitemradio" aria-checked="${p===profile}" data-p="${esc(p)}">${esc(p)}</button>`).join('');}
function setProfileMenu(open){pMenu.hidden=!open;pBtn.setAttribute('aria-expanded',String(open));if(open){if(!integrated)buildProfileMenu();(pMenu.querySelector('[aria-checked=true]')||pMenu.querySelector('button'))?.focus();}}
$('.si-perfil-cab').addEventListener('click',e=>{if(e.target.closest('#si-profile-menu'))return;setProfileMenu(pMenu.hidden);});
pMenu.addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(!b)return;sel.value=b.dataset.p;sel.dispatchEvent(new Event('change'));setProfileMenu(false);pBtn.focus();});
pMenu.addEventListener('keydown',e=>{const it=[...pMenu.querySelectorAll('button')],i=it.indexOf(document.activeElement);const go=n=>{it[n].focus();e.preventDefault();};if(e.key==='ArrowDown')go((i+1)%it.length);else if(e.key==='ArrowUp')go((i-1+it.length)%it.length);else if(e.key==='Home')go(0);else if(e.key==='End')go(it.length-1);});
document.addEventListener('click',e=>{if(!pMenu.hidden&&!e.target.closest('.si-perfil-cab'))setProfileMenu(false);});
$('#bellBtn').addEventListener('click',()=>navigate('bt-alerts'));
const shellEl=document.querySelector('.si-shell');
function menuToggle(o){shellEl.classList.toggle('menu-aberto',o);$('#navAbrir').setAttribute('aria-expanded',String(o));(o?$('#navFechar'):$('#navAbrir')).focus();}
$('#navAbrir').addEventListener('click',()=>menuToggle(true));
$('#navFechar').addEventListener('click',()=>menuToggle(false));
$('#si-scrim').addEventListener('click',()=>menuToggle(false));
$('#siMenu').addEventListener('click',e=>{if(e.target.closest('[data-view]')&&shellEl.classList.contains('menu-aberto'))shellEl.classList.remove('menu-aberto');});
const iconCheck=()=>{try{const t=document.createElement('span');t.className='material-symbols-rounded';t.textContent='menu';t.style.cssText='position:absolute;left:-999px;top:0;visibility:hidden;font-size:24px;width:auto;overflow:visible;white-space:nowrap';document.body.appendChild(t);const w=t.offsetWidth;t.remove();const carregou=w>0&&w<=40&&(!document.fonts||!document.fonts.check||document.fonts.check('24px "Material Symbols Rounded"'));document.documentElement.classList.toggle('si-icones-ok',carregou);}catch(e){}};
iconCheck();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(iconCheck);window.addEventListener('load',iconCheck);[800,2000,5000].forEach(ms=>setTimeout(iconCheck,ms));
if(integrated){
 const initial=location.hash.slice(1)||params.get('route');
 if(initial&&VIEWS[initial]&&sectionFor(initial)===initial)view=initial;
 window.addEventListener('hashchange',()=>{const route=location.hash.slice(1);if(VIEWS[route]&&sectionFor(view)!==route)navigate(route);});
 window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.sistd==='navigation')requestAnimationFrame(()=>[mapObj,thObj,tdObj,alObj].forEach(m=>m?.invalidateSize()));});
}
render();
})();
