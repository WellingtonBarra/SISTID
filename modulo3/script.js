window.SISTID_DADOS = {
  "modulo": "Formação",
  "rodape": "Rodapé aqui",
  "rotaInicial": "dashboard",
  "perfilInicial": "gestor",
  "perfis": [
    {
      "id": "gestor",
      "rotulo": "Gestor pedagógico",
      "nome": "Gestor",
      "funcao": "Gestor pedagógico",
      "iniciais": "GP"
    },
    {
      "id": "facilitador",
      "rotulo": "Facilitador / professor",
      "nome": "Facilitador",
      "funcao": "Facilitador / professor",
      "iniciais": "FP"
    },
    {
      "id": "participante",
      "rotulo": "Participante indígena",
      "nome": "Participante",
      "funcao": "Participante indígena",
      "iniciais": "PI"
    },
    {
      "id": "lideranca",
      "rotulo": "Liderança comunitária",
      "nome": "Liderança",
      "funcao": "Liderança comunitária",
      "iniciais": "LC"
    },
    {
      "id": "administrador",
      "rotulo": "Administrador do SISTID",
      "nome": "Administração",
      "funcao": "Administrador do SISTID",
      "iniciais": "AS"
    }
  ],
  "navegacao": [
    {
      "id": "external-0",
      "rotulo": "Painel Principal",
      "icone": "home",
      "externo": true
    },
    {
      "id": "territorial",
      "rotulo": "Base Territorial",
      "icone": "map",
      "perfis": [
        "gestor",
        "facilitador",
        "administrador"
      ],
      "filhos": [
        {
          "id": "territorial-external-0",
          "rotulo": "Terras Indígenas",
          "externo": true
        },
        {
          "id": "territorial-external-1",
          "rotulo": "Comunidades",
          "externo": true
        }
      ]
    },
    {
      "id": "governanca",
      "rotulo": "Governança Institucional",
      "icone": "account_balance",
      "perfis": [
        "gestor",
        "facilitador",
        "administrador"
      ],
      "filhos": [
        {
          "id": "governanca-external-0",
          "rotulo": "Instituições",
          "externo": true
        },
        {
          "id": "governanca-external-1",
          "rotulo": "Instâncias de Governança",
          "externo": true
        }
      ]
    },
    {
      "id": "etnozoneamento",
      "rotulo": "Etnozoneamento",
      "icone": "layers",
      "perfis": [
        "gestor",
        "facilitador",
        "administrador"
      ],
      "filhos": [
        {
          "id": "etnozoneamento-external-0",
          "rotulo": "Ecológico e Ambiental",
          "externo": true
        },
        {
          "id": "etnozoneamento-external-1",
          "rotulo": "Econômico e Produção",
          "externo": true
        },
        {
          "id": "etnozoneamento-external-2",
          "rotulo": "Socioterritorial e Social",
          "externo": true
        },
        {
          "id": "etnozoneamento-external-3",
          "rotulo": "Gestão Ambiental e Territorial",
          "externo": true
        },
        {
          "id": "etnozoneamento-external-4",
          "rotulo": "Patrimônio Cultural",
          "externo": true
        },
        {
          "id": "etnozoneamento-external-5",
          "rotulo": "Controle Social Indígena",
          "externo": true
        }
      ]
    },
    {
      "id": "formacao",
      "rotulo": "Formação",
      "icone": "school",
      "filhos": [
        {
          "id": "dashboard",
          "rotulo": "Visão geral",
          "perfis": [
            "gestor",
            "facilitador",
            "participante",
            "lideranca",
            "administrador"
          ]
        },
        {
          "id": "courses",
          "rotulo": "Cursos",
          "perfis": [
            "gestor",
            "facilitador",
            "participante"
          ]
        },
        {
          "id": "trails",
          "rotulo": "Trilhas formativas",
          "perfis": [
            "gestor",
            "facilitador",
            "participante"
          ]
        },
        {
          "id": "materials",
          "rotulo": "Materiais didáticos",
          "perfis": [
            "gestor",
            "facilitador",
            "participante",
            "lideranca"
          ]
        },
        {
          "id": "consents",
          "rotulo": "Consentimento comunitário",
          "perfis": [
            "gestor",
            "lideranca"
          ]
        },
        {
          "id": "classes",
          "rotulo": "Turmas e encontros",
          "perfis": [
            "gestor",
            "facilitador"
          ]
        },
        {
          "id": "enrollments",
          "rotulo": "Inscrições",
          "perfis": [
            "gestor",
            "facilitador",
            "participante"
          ]
        },
        {
          "id": "attendance",
          "rotulo": "Frequência",
          "perfis": [
            "gestor",
            "facilitador"
          ]
        },
        {
          "id": "assessments",
          "rotulo": "Avaliações",
          "perfis": [
            "gestor",
            "facilitador"
          ]
        },
        {
          "id": "journeys",
          "rotulo": "Percursos formativos",
          "perfis": [
            "gestor",
            "facilitador",
            "participante"
          ]
        },
        {
          "id": "certificates",
          "rotulo": "Certificados",
          "perfis": [
            "gestor",
            "participante"
          ]
        },
        {
          "id": "reports",
          "rotulo": "Relatórios",
          "perfis": [
            "gestor"
          ]
        },
        {
          "id": "notifications",
          "rotulo": "Notificações",
          "perfis": [
            "gestor",
            "facilitador",
            "participante",
            "lideranca",
            "administrador"
          ]
        },
        {
          "id": "sync",
          "rotulo": "Sincronização offline",
          "perfis": [
            "gestor",
            "facilitador",
            "participante",
            "administrador"
          ]
        }
      ]
    },
    {
      "id": "external-5",
      "rotulo": "Pesquisa e Dados",
      "icone": "search",
      "externo": true
    },
    {
      "id": "external-6",
      "rotulo": "Monitoramento",
      "icone": "monitoring",
      "externo": true
    },
    {
      "id": "external-7",
      "rotulo": "Comunicação",
      "icone": "campaign",
      "externo": true
    },
    {
      "id": "external-8",
      "rotulo": "Gestão Documental",
      "icone": "folder_open",
      "externo": true
    },
    {
      "id": "admin-external",
      "rotulo": "Administração do Sistema",
      "icone": "settings",
      "externo": true,
      "perfis": [
        "gestor",
        "facilitador"
      ]
    },
    {
      "id": "administracao",
      "rotulo": "Administração do Sistema",
      "icone": "settings",
      "perfis": [
        "administrador"
      ],
      "filhos": [
        {
          "id": "personalization",
          "rotulo": "Personalização",
          "perfis": [
            "administrador"
          ]
        }
      ]
    }
  ]
};
;

(() => {
  'use strict';
  const data = window.SISTID_DADOS;
  const $ = id => document.getElementById(id);
  const mobile = matchMedia('(max-width:800px)');
  const sidebar = $('sistid-sidebar'), header = $('sistid-header'), content = $('sistid-content');
  const toggle = $('si-menu-toggle'), scrim = $('si-scrim');
  const profileButton = $('si-profile-button'), profileMenu = $('si-profile-menu');
  let perfil = data.perfilInicial, rota = data.rotaInicial, actions;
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
        button.onclick=()=>{if(item.externo){setMobile(false);actions.external(item.id);return;}setMobile(false);actions.navigate(item.id);};
      }
    }}
    append(items,$('si-nav'));
  }
  function renderProfile(){
    const p=data.perfis.find(x=>x.id===perfil);
    for(const [id,value] of [['si-avatar',p.iniciais],['si-side-avatar',p.iniciais],['si-name',p.nome],['si-side-name',p.nome],['si-role',p.funcao],['si-side-role',p.funcao]])$(id).textContent=value;
    profileButton.setAttribute('aria-label','Alternar perfil. Perfil atual: '+p.rotulo);
    $('si-profile-options').replaceChildren();
    for(const opt of data.perfis){const b=document.createElement('button');b.type='button';b.dataset.role=opt.id;b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(opt.id===perfil));b.textContent=opt.rotulo;b.onclick=()=>{closeProfile(true);actions.changeProfile(opt.id);};$('si-profile-options').append(b);}
  }
  function sync(newPerfil,newRota,pageLabel,unread){
    const selected=newRota==='course-detail'?'courses':newRota;
    const changed=perfil!==newPerfil||rota!==selected;perfil=newPerfil;rota=selected;
    const items=tree(data.navegacao),active=path(items,rota)||[];
    if(!active.length)return;
    $('si-module').textContent=data.modulo;
    $('si-page').textContent=pageLabel||active.at(-1).rotulo;
    $('si-notifications').dataset.unread=String(Boolean(unread));
    if(changed||!$('si-nav').childElementCount){for(const a of active.slice(0,-1))expanded.add(a.id);renderProfile();renderNav();}
    const terminal=$('si-nav').querySelector('[data-route="'+selected+'"]');
    if(terminal){if(newRota==='course-detail'){terminal.removeAttribute('aria-current');terminal.classList.add('si-ancestor');}else{terminal.classList.remove('si-ancestor');terminal.setAttribute('aria-current','page');}}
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
  window.addEventListener('hashchange',()=>{if(mobile.matches&&sidebar.classList.contains('si-open'))setMobile(false);});
  $('si-notifications').onclick=()=>actions.notifications();
  $('si-logout').onclick=()=>{setMobile(false);actions.logout();};
  window.SISTID_ESTRUTURA={init(handlers,initialPerfil,initialRota,pageLabel,unread){actions=handlers;$('si-footer').textContent=data.rodape;sync(initialPerfil,initialRota,pageLabel,unread);setMobile(false,false);},sync,closeMobile(){if(sidebar.classList.contains('si-open'))setMobile(false);},closeProfile};
})();
;

const modelos = [
  {
    "id": "002",
    "tipo": "fraction",
    "nome": "Fração de cobertura",
    "descricao": "Parcela atendida e universo de referência.",
    "familia": "Síntese numérica",
    "nivel": "simples",
    "campos": [
      {
        "nome": "Indicador",
        "tipo": "t"
      },
      {
        "nome": "Atual",
        "tipo": "n"
      },
      {
        "nome": "Meta",
        "tipo": "n"
      }
    ],
    "dados": [],
    "estrutura": "individual"
  },
  {
    "id": "026",
    "tipo": "donut",
    "nome": "Rosca de composição",
    "descricao": "Participações com total no centro.",
    "familia": "Participação circular",
    "nivel": "simples",
    "campos": [
      {
        "nome": "Categoria",
        "tipo": "t"
      },
      {
        "nome": "Quantidade",
        "tipo": "n"
      }
    ],
    "dados": [],
    "estrutura": "individual"
  }
];
const familias = [...new Set(modelos.map(m=>m.familia))];
;

const cssIndicador=`.si-indicador{box-sizing:border-box;display:grid;gap:14px;width:100%;max-width:760px;min-width:0;padding:20px;background:var(--bg);color:var(--fg);border:1px solid var(--border);border-radius:7px;font:400 14px/1.45 'Google Sans',Arial,sans-serif;text-align:left;overflow-wrap:anywhere}.si-indicador *{box-sizing:border-box}.si-indicador h3,.si-indicador p{margin:0;color:inherit}.si-indicador h3{font-size:17px;font-weight:500;line-height:1.3}.si-indicador .si-sub{font-size:12px;color:var(--muted)}.si-head{display:grid;gap:5px}.si-value{font-size:36px;font-weight:500;line-height:1.08;color:var(--a);font-variant-numeric:tabular-nums}.si-body{min-width:0;display:grid;gap:12px}.si-graphic{display:block;width:100%;height:auto;overflow:hidden}.si-graphic text{font-family:'Google Sans',Arial,sans-serif;font-weight:400}.si-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:7px 12px;font-size:12px}.si-legend div{display:flex;align-items:center;gap:6px;min-width:0}.si-legend i{width:10px;height:10px;border-radius:2px;flex:none}.si-legend b{margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums}.si-note{font-size:12px;color:var(--muted);border-top:1px solid var(--border);padding-top:9px}.si-detail{font-size:12px;color:var(--muted);border-top:1px solid var(--border);padding-top:8px}.si-detail summary{cursor:pointer}.si-data{overflow:auto;margin-top:8px}.si-data table{border-collapse:collapse;min-width:0;width:100%;font:inherit}.si-data td,.si-data th{text-align:left;padding:5px;border-bottom:1px solid var(--border);color:var(--fg);font:inherit}.si-compacto{max-width:360px}.si-medio{max-width:540px}.si-amplo{max-width:760px}.si-horizontal{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);align-items:start}.si-horizontal>.si-note,.si-horizontal>.si-detail{grid-column:1/-1}.si-detalhado{max-width:760px}.si-stat{display:grid;gap:4px}.si-stat small{font-size:12px;color:var(--muted)}.si-statgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(96px,100%),1fr));gap:12px}.si-statgrid>div{border:1px solid var(--border);border-radius:7px;padding:10px}.si-statgrid .si-value{font-size:24px}.si-empty{padding:16px;border:1px dashed var(--border);border-radius:7px;color:var(--muted)}.si-composicao{display:grid;gap:16px;min-width:0}.si-composicao .si-parte{display:grid;gap:9px;min-width:0;border-top:1px solid var(--border);padding-top:13px}.si-composicao .si-parte:first-child{padding-top:0;border-top:0}.si-parte-cab{display:grid;gap:3px}.si-parte-cab b{font-size:13px;font-weight:500;color:var(--fg)}.si-parte-cab small{font-size:11px;color:var(--muted)}.si-parte-corpo{min-width:0;display:grid;gap:9px}.si-parte-corpo .si-note{border-top:0;padding-top:0;font-size:11px}.si-composta{container-type:inline-size}.si-composicao.si-metrica .si-parte:first-child{border-top:0}.si-composicao .si-parte .si-legend{grid-template-columns:repeat(auto-fit,minmax(min(105px,100%),1fr));font-size:11px}@container(min-width:600px){.si-composicao.si-dupla{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:16px}.si-composicao.si-dupla .si-parte{border-top:0;padding-top:0}.si-composicao.si-dupla .si-parte:nth-child(2){border-left:1px solid var(--border);padding-left:16px}}@media(max-width:540px){.si-horizontal{grid-template-columns:1fr}.si-indicador{padding:16px}}`;
function renderIndicador(m,c){
 const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
 const themes={creme:['#FDF8F2','#1E1E1E','#62574D','#DFD4C5','#A0191E','#EB5A23','#FAAA28','#E9DDCF','#765552','#B57877'],vermelho:['#A0191E','#FDF8F2','#FAF0E1','#D79CA0','#FDF8F2','#FAAA28','#F5BCA1','#791419','#DDA5A7','#F4CE80'],amarelo:['#FAAA28','#1E1E1E','#44311A','#A36D21','#781316','#1E1E1E','#9A461E','#F8CC76','#603B26','#B87245'],laranja:['#EB5A23','#1E1E1E','#39271F','#9A3C1C','#481012','#FDF8F2','#FAAA28','#F6A37F','#633120','#9A3B1B'],escuro:['#1E1E1E','#FDF8F2','#D8C9B8','#62594F','#FAAA28','#EB5A23','#FDF8F2','#3B3631','#D89D9F','#B78A5D']};
 const [bg,fg,mut,border,a,b,g,track,e,f]=themes[c.tema]||themes.creme,colors=[a,b,g,e,f,fg],color=i=>colors[i%colors.length];
 const d=(c.dados||[]).slice(0,64).map(r=>m.campos.map((col,i)=>col.tipo==='t'?String(r[i]??'').trim():r[i]===null||r[i]===undefined||r[i]===''?null:Number.isFinite(Number(r[i]))?Math.max(col.tipo==='s'?-1e12:0,Math.min(1e12,col.tipo==='i'?Math.floor(Number(r[i])):Number(r[i]))):null));
 const ok=d.filter(r=>r.every((v,i)=>m.campos[i].tipo==='t'?v!=='':v!==null)), v=m.tipo==='forecast'?d.filter(r=>r[0]&& (r[1]!==null||r[2]!==null)):ok, N=v.length, labels=v.map(r=>String(r[0])), A=v.map(r=>Number(r[1])), B=v.map(r=>Number(r[2])), C=v.map(r=>Number(r[3]));
 const sum=x=>x.reduce((s,n)=>s+n,0), max=x=>Math.max(1,...x), min=x=>Math.min(...x), mean=x=>x.length?sum(x)/x.length:0, clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), div=(x,y)=>y?x/y:0, fmt=x=>Number.isFinite(x)?new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(x):'—', p=x=>fmt(x*100)+'%', val=x=>fmt(x)+(c.unidade?' '+esc(c.unidade):''), short=(s,n=12)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s), sorted=x=>[...x].sort((a,b)=>a-b), q=(x,t)=>{let z=sorted(x),i=(z.length-1)*t,j=Math.floor(i);return z[j]+(z[Math.min(j+1,z.length-1)]-z[j])*(i-j)}, u=(x,l,h)=>h>l?(x-l)/(h-l):.5;
 const W=360, L=43,R=338,T=15,D=150, P=R-L, H=D-T;
 const rr=(x,y,w,h,fill=a,rx=2,stroke='none')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`, ln=(x,y,X,Y,stroke=border,sw=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${stroke}" stroke-width="${sw}"${dash?' stroke-dasharray="'+dash+'"':''}/>`, dot=(x,y,r=4,fill=a,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${Math.max(0,r)}" fill="${fill}" stroke="${stroke}"/>`, tx=(x,y,s,anchor='start',size=11,fill=fg)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}">${esc(s)}</text>`, path=(s,stroke=a,fill='none',sw=2,dash='')=>`<path d="${s}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`, poly=(pts,stroke=a,fill='none',sw=2)=>path(pts.map((pt,i)=>(i?'L':'M')+pt.join(' ')).join(' '),stroke,fill,sw), svg=(s,h=182)=>`<svg class="si-graphic" viewBox="0 0 360 ${h}" role="img" aria-label="${esc(m.nome)}">${s}</svg>`, stat=(name,n)=>`<div class="si-stat"><small>${esc(name)}</small><div class="si-value">${n}</div></div>`, stats=items=>`<div class="si-statgrid">${items.map(([k,z])=>stat(k,z)).join('')}</div>`, legend=items=>`<div class="si-legend">${items.map(([name,n,col],i)=>`<div><i style="background:${col||color(i)}"></i><span>${esc(name)}</span>${n!==undefined?`<b>${esc(n)}</b>`:''}</div>`).join('')}</div>`, leg=()=>legend(v.map((r,i)=>[r[0],fmt(r[1]),color(i)])), xy=(i,n)=>L+P*i/Math.max(1,n-1), axis=(lo,hi,ls=labels)=>{let s='';for(let i=0;i<=4;i++){let y=D-H*i/4;s+=ln(L,y,R,y)+tx(L-6,y+4,fmt(lo+(hi-lo)*i/4),'end',10,mut)};let step=Math.ceil(ls.length/6);ls.forEach((l,i)=>{if(i%step===0||i===ls.length-1)s+=tx(xy(i,ls.length),D+17,short(l,7),'middle',10,mut)});return s}, graph=(series,opts={})=>{let all=series.flatMap(s=>s.v.filter(x=>x!==null)),lo=opts.lo??Math.min(0,...all),hi=opts.hi??max(all),y=z=>D-H*u(z,lo,hi),s=axis(lo,hi,opts.labels||labels);if(opts.band){let [low,high]=opts.band;s+=path(high.map((x,i)=>(i?'L':'M')+xy(i,high.length)+' '+y(x)).join(' ')+low.map((x,i)=>'L'+xy(low.length-1-i,low.length)+' '+y(low[low.length-1-i])).join(' ')+'Z','none',track,0)};series.forEach((ser,k)=>{let points=ser.v.map((z,i)=>z===null?null:[xy(i,ser.v.length),y(z)]),p0=points.filter(Boolean);if(ser.area&&p0.length)s+=path('M'+p0[0][0]+' '+y(0)+' '+p0.map(p=>'L'+p.join(' ')).join(' ')+' L'+p0.at(-1)[0]+' '+y(0)+' Z','none',track,0);let pp='';points.forEach((pt,i)=>{if(!pt)return;const prev=points[i-1];pp+=(i&&prev?ser.step?' H'+pt[0]+' V'+pt[1]:' L'+pt.join(' '):' M'+pt.join(' '))});s+=path(pp,color(k),'none',2.5,ser.dash?'6 4':'');if(!ser.nodot)points.forEach(pt=>{if(pt)s+=dot(...pt,3,color(k))})});return svg(s)};
 const bars=(rows,mode='h')=>{let M=max(rows.flatMap(r=>r.slice(1).filter(Number.isFinite))),n=rows.length;if(mode==='h'){let h=Math.max(65,n*28+12);return svg(rows.map((r,i)=>{let y=7+i*28;return tx(0,y+13,short(r[0],15),'start',11)+rr(111,y,204,14,track)+rr(111,y,204*r[1]/M,14,a)+tx(358,y+12,fmt(r[1]),'end',11)}).join(''),h)}let s='',w=P/n;for(let j=0;j<=4;j++){let y=D-H*j/4;s+=ln(L,y,R,y)+tx(L-6,y+4,fmt(M*j/4),'end',10,mut)}rows.forEach((r,i)=>{let x=L+w*(i+.5),zs=r.slice(1);zs.forEach((z,j)=>s+=rr(x-w*.38+j*w*.76/zs.length,D-H*z/M,w*.7/zs.length,H*z/M,color(j),1));if(n<=8||i%Math.ceil(n/6)===0)s+=tx(x,D+16,short(r[0],7),'middle',10,mut)});return svg(s)};
 const polar=(x,y,r,t)=>[x+r*Math.cos(t),y+r*Math.sin(t)], arc=(x,y,r,st,en,stroke=a,sw=12)=>{let p1=polar(x,y,r,st),p2=polar(x,y,r,en);if(en-st>=Math.PI*2-.0001)return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;return en>st?path(`M${p1.join(' ')} A${r} ${r} 0 ${en-st>Math.PI?1:0} 1 ${p2.join(' ')}`,stroke,'none',sw):''}, sector=(x,y,r1,r2,st,en,col)=>{if(en<=st||!r2)return '';if(en-st>=2*Math.PI-.0001)return r1?arc(x,y,(r1+r2)/2,st,en,col,r2-r1):dot(x,y,r2,col);let p1=polar(x,y,r2,st),p2=polar(x,y,r2,en),p3=polar(x,y,r1,en),p4=polar(x,y,r1,st),large=en-st>Math.PI?1:0;return path(`M${p1.join(' ')} A${r2} ${r2} 0 ${large} 1 ${p2.join(' ')} L${p3.join(' ')} ${r1?`A${r1} ${r1} 0 ${large} 0 ${p4.join(' ')}`:''} Z`,'none',col,0)};
 const circleComposition=(inner)=>{let total=sum(A),t=-Math.PI/2,s='';if(total<=0)return '<div class="si-empty">Total igual a zero; não há proporções.</div>';A.forEach((z,i)=>{let t2=t+2*Math.PI*z/total;s+=sector(180,84,inner,76,t,t2,color(i));t=t2});if(inner)s+=tx(180,82,fmt(total),'middle',24,a)+tx(180,100,'Total','middle',11,mut);return svg(s,168)+legend(v.map((r,i)=>[r[0],p(r[1]/total),color(i)]))};
 const ticks=(lo,hi,y)=>Array.from({length:5},(_,i)=>{let x=L+P*i/4;return ln(x,y-4,x,y+4)+tx(x,y+17,fmt(lo+(hi-lo)*i/4),'middle',10,mut)}).join('');
 const hist=(xs,k=5,lo=min(xs),hi=Math.max(...xs))=>{let h=(hi-lo)/k||1,counts=Array(k).fill(0);xs.forEach(z=>counts[Math.min(k-1,Math.max(0,Math.floor((z-lo)/h)))]++);return {counts,lo,hi,h}};
 const unique=x=>[...new Set(x)], group=(rows,k=0)=>unique(rows.map(r=>r[k])).map(key=>[key,rows.filter(r=>r[k]===key)]), mix=(t)=>{let x=clamp(t),hex=z=>z.match(/.{2}/g).map(v=>parseInt(v,16)),l=hex(track.slice(1)),h=hex(a.slice(1));return '#'+l.map((z,i)=>Math.round(z+(h[i]-z)*x).toString(16).padStart(2,'0')).join('')};
 let body='',note='',first=v[0]||[],total=sum(A),M=max([...A,...B,...C].filter(Number.isFinite));
 const invalid=msg=>`<div class="si-empty">${esc(msg)}</div>`;
 if(Array.isArray(m.partes)&&m.partes.length===2){
   const numeric=(x)=>typeof x==='number'&&Number.isFinite(x), validRow=r=>r.every(x=>typeof x==='string'?x.trim()!=='':numeric(x));
   function adaptar(parte){
     let selected=d.map(r=>parte.indices.map(i=>r[i])), complete=selected.filter(validRow), ad=parte.adaptador;
     if(ad==='direct')return selected;
     if(!complete.length)return [];
     const sumCol=(rows,i)=>sum(rows.map(r=>r[i])), grouped=(index,op)=>group(complete,index).map(([key,rs])=>[key,op(rs)]);
     if(ad==='sum')return [['Total',sumCol(complete,1)]];
     if(ad==='target'||ad==='balance')return [['Total',sumCol(complete,1),sumCol(complete,2)]];
     if(ad==='delta')return complete.map(r=>[r[0],r[1]-r[2]]);
     if(ad==='percent')return complete.filter(r=>r[2]>0).map(r=>[r[0],100*r[1]/r[2]]);
     if(ad==='components')return complete.map(r=>[r[0],Math.min(r[1],r[2]),Math.max(0,r[2]-r[1])]);
     if(ad==='cum_pair'){let x=0,y=0;return complete.map(r=>[r[0],x+=r[1],y+=r[2]])}
     if(ad==='remaining'){let max=sumCol(complete,2),x=0,y=0;return complete.map(r=>[r[0],Math.max(0,max-(x+=r[1])),Math.max(0,max-(y+=r[2]))])}
     if(ad==='group0'||ad==='group1')return grouped(ad==='group0'?0:1,rs=>sumCol(rs,2));
     if(ad==='linkvalues')return complete.map(r=>[r[0]+' / '+r[1],r[2]]);
     if(ad==='obsvalues')return complete.map((r,i)=>[r[0]+' '+(i+1),r[1]]);
     if(ad==='groupmean')return grouped(0,rs=>mean(rs.map(r=>r[1])));
     if(ad==='groupcount')return grouped(0,rs=>rs.length);
     if(ad==='eventcount'){let rs=complete.filter(r=>r[2]===0||r[2]===1);return rs.length?[['Eventos',rs.filter(r=>r[2]===1).length],['Censuras',rs.filter(r=>r[2]===0).length]]:[]}
     if(ad==='duration')return complete.filter(r=>r[2]>=r[1]).map(r=>[r[0],r[2]-r[1]]);
     throw new Error('Adaptador não implementado: '+ad);
   }
   const shortTypes=new Set(['number','fraction','balance','thermo','ring','gauge','battery','bullet','pie','donut','waffle','coxcomb','treemap','radar','box','bubblepack','squarearea','trianglebars','population','stack100','bridge','overlap','unitgrid','sunburst','chord','network','clock','polarclock','spiral','scatter','bubble','quadrant','symbolmap','route']);
   const duo=m.partes.every(p=>shortTypes.has(p.modelo.tipo));
   body=`<div class="si-composicao ${duo?'si-dupla':''}">${m.partes.map((parte,i)=>{let dados=adaptar(parte),child={...parte.modelo};if(parte.adaptador==='direct'){child.campos=child.campos.map((col,j)=>({...col,nome:m.campos[parte.indices[j]]?.nome||col.nome}))}if(parte.adaptador==='components')child.campos=child.campos.map((col,j)=>({...col,nome:['Categoria','Atingida','Restante'][j]||col.nome}));if(parte.adaptador==='percent')child.percentualDinamico=true;const embedded=renderIndicador(child,{...c,dados,_incorporado:true,titulo:child.nome,descricao:parte.legenda,layout:'vertical'});return `<div class="si-parte"><div class="si-parte-cab"><b>${esc(child.nome)}</b><small>${esc(parte.legenda)}</small></div><div class="si-parte-corpo">${embedded}</div></div>`}).join('')}</div>`;
   note='Leitura combinada de uma mesma fonte de dados. Cada representação utiliza os campos pertinentes; dados ausentes não são convertidos em zero.';
 }else if(!N){body=invalid('Sem dados completos para esta visualização.')}else switch(m.tipo){
 case 'number':body=stat(first[0],val(first[1]));break;
 case 'fraction':body=stat(first[0],`${fmt(first[1])} / ${fmt(first[2])}`)+`<p class="si-sub">${first[2]>0?p(first[1]/first[2])+' do universo':'Referência igual a zero'}</p>`;break;
 case 'balance':body=svg(tx(8,32,'Entradas', 'start',12,mut)+tx(8,65,fmt(first[1]),'start',28,a)+tx(124,60,'−','middle',25,mut)+tx(142,32,'Saídas','start',12,mut)+tx(142,65,fmt(first[2]),'start',28,b)+ln(0,86,360,86)+tx(8,111,'Saldo','start',12,mut)+tx(8,150,fmt(first[1]-first[2]),'start',34,a),160);break;
 case 'thermo':case 'ring':case 'gauge':case 'battery':case 'bullet':case 'unitgrid':{let actual=first[1],goal=first[2],r=clamp(div(actual,goal));if(!goal){body=invalid('Informe uma meta maior que zero.');break}let s='';if(m.tipo==='thermo'){s=rr(42,15,38,136,track,18)+rr(49,21+122*(1-r),24,122*r,a,12)+dot(61,150,23,track)+dot(61,150,15,a)+tx(109,64,p(actual/goal),'start',34,a)+tx(110,87,fmt(actual)+' de '+fmt(goal),'start',13)+tx(110,114,'Meta restante: '+fmt(Math.max(0,goal-actual)),'start',12,mut)}else if(m.tipo==='ring'){s=arc(180,82,64,0,Math.PI*2,track,18)+arc(180,82,64,-Math.PI/2,-Math.PI/2+Math.PI*2*r,a,18)+tx(180,86,p(actual/goal),'middle',30,a)+tx(180,106,fmt(actual)+' / '+fmt(goal),'middle',12,mut)}else if(m.tipo==='gauge'){let pt=polar(180,130,77,Math.PI+r*Math.PI);s=arc(180,130,98,Math.PI,2*Math.PI,track,18)+arc(180,130,98,Math.PI,Math.PI+r*Math.PI,a,18)+ln(180,130,...pt,fg,3)+dot(180,130,6,fg)+tx(72,151,'0%','middle',10,mut)+tx(288,151,'100%','middle',10,mut)+tx(180,173,p(actual/goal),'middle',24,a)}else if(m.tipo==='battery'){s=rr(22,43,310,82,track,7)+rr(333,66,10,36,border,3);for(let i=0;i<10;i++){let frac=clamp(r*10-i);s+=rr(29+i*30,51,26,66,bg,3)+rr(29+i*30,51,26*frac,66,a,3)}s+=tx(180,28,p(actual/goal),'middle',25,a)+tx(180,146,fmt(actual)+' / '+fmt(goal),'middle',12,mut)}else if(m.tipo==='unitgrid'){let n=Math.min(100,Math.max(1,Math.ceil(goal))),filled=Math.round(r*n),cols=10;for(let i=0;i<n;i++)s+=rr(41+i%cols*28,12+Math.floor(i/cols)*22,20,15,i<filled?a:track,3);body=stat('Ocupação',p(actual/goal))+svg(s,Math.ceil(n/cols)*22+12)+legend([['Ocupadas',fmt(actual),a],['Livres',fmt(Math.max(0,goal-actual)),track]]);note='Grade proporcional de até 100 células.';break}else{let mm=Math.max(actual,goal),w=300;s=rr(24,50,w,35,track,2)+rr(24,58,w*.65*goal/mm,19,border)+rr(24,62,w*actual/mm,11,a,1)+ln(24+w*goal/mm,41,24+w*goal/mm,94,fg,3)+tx(24,30,fmt(actual),'start',26,a)+tx(24+w*goal/mm,111,'Meta '+fmt(goal),'end',12,mut)+tx(24,137,'0','start',10,mut)+tx(324,137,fmt(mm),'end',10,mut)}body=svg(s,m.tipo==='gauge'?182:180);note=actual>goal?'O valor supera a meta; o preenchimento é limitado a 100%.':'Resultado em relação à meta informada.';break;}
 case 'steps':if(A.some(x=>x>100)){body=invalid('Conclusão deve estar entre 0 e 100%.');break}body=svg(v.map((r,i)=>{let y=14+i*31,pr=clamp(r[1]/100);return (i<N-1?ln(16,y+9,16,y+31,border,2):'')+dot(16,y+9,8,track)+sector(16,y+9,0,8,-Math.PI/2,-Math.PI/2+2*Math.PI*pr,a)+tx(33,y+13,short(r[0],25))+tx(355,y+13,p(pr),'end',11,mut)}).join(''),N*31+5);break;
 case 'hbar':body=bars(v);break;
 case 'lollipop':body=svg(v.map((r,i)=>{let y=16+i*28,x=118+200*r[1]/max(A);return tx(0,y+4,short(r[0],15))+ln(118,y,318,y)+ln(118,y,x,y,a,2)+dot(x,y,5,a)+tx(357,y+4,fmt(r[1]),'end')}).join(''),N*28+5);break;
 case 'barcode':case 'pictogram':case 'tally':{let unit=Math.max(1,Math.ceil(max(A)/24)),s='';v.forEach((r,i)=>{let y=20+i*37,n=Math.round(r[1]/unit);s+=tx(0,y+7,short(r[0],12))+tx(358,y+7,fmt(r[1]),'end');for(let j=0;j<n;j++){let x=92+j*9;if(m.tipo==='barcode')s+=rr(x,y-8,5,19,a,1);else if(m.tipo==='pictogram')s+=dot(x+3,y-7,2.5,a)+rr(x,y-3,6,9,a,2);else{let base=92+Math.floor(j/5)*37,k=j%5;s+=k===4?ln(base-1,y+8,base+24,y-9,b,2):ln(base+k*6,y-8,base+k*6,y+8,a,2)}}});body=svg(s,N*37+2);note='Cada marca representa '+fmt(unit)+' unidade(s); arredondamento visual.';break;}
 case 'column':body=bars(v,'v');break;
 case 'pairedcol':body=bars(v,'v')+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;
 case 'stackcol':{let top=max(v.map(r=>r[1]+r[2])),w=P/N,s=axis(0,top,[]);v.forEach((r,i)=>{let x=L+w*(i+.15),h1=H*r[1]/top,h2=H*r[2]/top;s+=rr(x,D-h1,w*.7,h1,a,0)+rr(x,D-h1-h2,w*.7,h2,b,0)+tx(x+w*.35,D+17,short(r[0],8),'middle',10,mut)});body=svg(s)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'dumbbell':case 'diverge':{let dif=v.map(r=>r[1]-r[2]),lo=m.tipo==='diverge'?-max(dif.map(Math.abs)):0,hi=m.tipo==='diverge'?-lo:max([...A,...B]),x=z=>105+225*u(z,lo,hi);let s=v.map((r,i)=>{let y=14+i*30;if(m.tipo==='diverge')return tx(0,y+4,short(r[0],14))+ln(x(0),y-12,x(0),y+12,border)+rr(Math.min(x(0),x(dif[i])),y-5,Math.abs(x(dif[i])-x(0)),10,dif[i]<0?b:a)+tx(358,y+4,fmt(dif[i]),'end',10);return tx(0,y+4,short(r[0],14))+ln(x(r[1]),y,x(r[2]),y,border,4)+dot(x(r[1]),y,5,a)+dot(x(r[2]),y,4,b)}).join('');body=svg(s+tx(105,N*30+12,fmt(lo),'start',10,mut)+tx(330,N*30+12,fmt(hi),'end',10,mut),N*30+20)+(m.tipo==='dumbbell'?legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]):'');break;}
 case 'slope':{let mm=max([...A,...B]),y=z=>20+128*(1-z/mm);body=svg(ln(87,20,87,148)+ln(275,20,275,148)+v.map((r,i)=>ln(87,y(r[2]),275,y(r[1]),color(i),2)+dot(87,y(r[2]),3,color(i))+dot(275,y(r[1]),3,color(i))).join('')+tx(87,169,'Referência','middle',11,mut)+tx(275,169,'Atual','middle',11,mut))+legend(v.map((r,i)=>[r[0],fmt(r[2])+' → '+fmt(r[1]),color(i)]));break;}
 case 'line':case 'area':case 'step':body=graph([{v:A,area:m.tipo==='area',step:m.tipo==='step'}]);break;
 case 'spark':body=stats([['Último valor',val(A.at(-1))],['Mudança',fmt(A.at(-1)-A[0])]])+graph([{v:A,nodot:true}]);break;
 case 'changebar':{if(N<2){body=invalid('Informe pelo menos dois períodos.');break}let dif=A.slice(1).map((x,i)=>x-A[i]),hi=max(dif.map(Math.abs)),s=axis(-hi,hi,labels.slice(1)),w=P/Math.max(1,dif.length),y0=T+H/2;dif.forEach((z,i)=>s+=rr(L+i*w+w*.2,Math.min(y0,y0-z/hi*H/2),w*.6,Math.abs(z)/hi*H/2,z<0?b:a));body=svg(s);break;}
 case 'rangeband':case 'scenario':{if(v.some(r=>r[2]>r[1]||r[1]>r[3])){body=invalid('O valor central deve estar entre o limite inferior e o superior.');break}body=graph(m.tipo==='scenario'?[{v:A},{v:B,dash:true},{v:C,dash:true}]:[{v:A}],{lo:0,hi:max(C),band:[B,C]})+legend(m.tipo==='scenario'?[['Central',undefined,a],['Inferior',undefined,b],['Superior',undefined,g]]:[['Central',undefined,a],['Intervalo',undefined,track]]);break;}
 case 'pie':case 'donut':body=circleComposition(m.tipo==='donut'?48:0);break;
 case 'coxcomb':{let s='',n=N;A.forEach((z,i)=>{let st=-Math.PI/2+i*2*Math.PI/n,en=st+2*Math.PI/n-.035;s+=sector(180,85,0,76*Math.sqrt(z/max(A)),st,en,color(i))});body=svg(s,170)+leg();note='Área de cada setor proporcional ao valor; ângulos iguais.';break;}
 case 'stack100':{if(!total){body=invalid('Total igual a zero.');break}let x=0;body=svg(A.map((z,i)=>{let w=360*z/total,s=rr(x,20,w,30,color(i),0);if(w>42)s+=tx(x+w/2,65,p(z/total),'middle',10,mut);x+=w;return s}).join(''),76)+legend(v.map((r,i)=>[r[0],p(r[1]/total),color(i)]));break;}
 case 'population':{let mm=max([...A,...B]);body=svg(v.map((r,i)=>{let y=12+i*27;return rr(153-130*r[1]/mm,y,130*r[1]/mm,18,a)+rr(207,y,130*r[2]/mm,18,b)+tx(180,y+13,short(r[0],8),'middle',10)}).join(''),N*27+5)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'mosaic':{body=svg(v.map((r,i)=>{let z=r[1]+r[2],y=8+i*34,w=223*div(r[1],z);return tx(0,y+14,short(r[0],12))+rr(105,y,223,19,track)+rr(105,y,w,19,a,1)+rr(105+w,y,z?223-w:0,19,b,1)+tx(358,y+14,z?p(r[1]/z):'—','end',10)}).join(''),N*34+3)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'marimekko':{let ss=sum(A)+sum(B),x=0;if(!ss){body=invalid('Total igual a zero.');break}let s=v.map(r=>{let tot=r[1]+r[2],w=360*tot/ss,h=140*div(r[1],tot),t=rr(x,10,w,h,a,0,bg)+rr(x,10+h,w,140-h,b,0,bg)+tx(x+w/2,165,short(r[0],7),'middle',10,mut);x+=w;return t}).join('');body=svg(s,177)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'treemap':{let rows=v.map((r,i)=>({z:r[1],l:r[0],i})).filter(r=>r.z>0).sort((a,b)=>b.z-a.z);function split(rs,x,y,w,h){if(!rs.length)return '';if(rs.length===1){let r=rs[0];return rr(x,y,w,h,color(r.i),0,bg)+(w>25&&h>20?tx(x+w/2,y+h/2+4,String(r.i+1),'middle',12,bg):'')}let all=sum(rs.map(r=>r.z)),k=1,acc=rs[0].z;while(k<rs.length-1&&acc<all/2){acc+=rs[k++].z}let frac=acc/all;return w>=h?split(rs.slice(0,k),x,y,w*frac,h)+split(rs.slice(k),x+w*frac,y,w*(1-frac),h):split(rs.slice(0,k),x,y,w,h*frac)+split(rs.slice(k),x,y+h*frac,w,h*(1-frac))}body=svg(split(rows,0,0,360,160),160)+legend(v.map((r,i)=>[(i+1)+'. '+r[0],fmt(r[1]),color(i)]));break;}
 case 'bubblepack':case 'squarearea':case 'trianglebars':{let widths=A.map(z=>Math.sqrt(z)),scale=340/Math.max(1,sum(widths)+N*1.8),x=10,s='';let unit=Math.min(scale,100/Math.max(1,...widths));widths.forEach((z,i)=>{let w=z*unit,y=125;if(m.tipo==='bubblepack')s+=dot(x+w/2,y-w/2,w/2,color(i));else if(m.tipo==='squarearea')s+=rr(x,y-w,w,w,color(i),0);else s+=path(`M${x} ${y} L${x+w/2} ${y-w} L${x+w} ${y} Z`,'none',color(i),0);x+=w+unit*1.8});body=svg(s,130)+leg();note='Área proporcional ao valor.';break;}
 case 'waffle':{if(!total){body=invalid('Total igual a zero.');break}let raw=A.map(z=>100*z/total),ns=raw.map(Math.floor),rest=100-sum(ns);raw.map((z,i)=>[z-ns[i],i]).sort((x,y)=>y[0]-x[0]).slice(0,rest).forEach(z=>ns[z[1]]++);let cells=ns.flatMap((n,i)=>Array(n).fill(i));body=svg(cells.map((i,j)=>rr(80+j%10*20,3+Math.floor(j/10)*15,17,12,color(i),2)).join(''),155)+legend(v.map((r,i)=>[r[0],p(r[1]/total),color(i)]));note='Cada célula aproxima 1% do total.';break;}
 case 'rank':{let s=[...v].sort((x,y)=>y[1]-x[1]);body=svg(s.map((r,i)=>rr(0,i*32+2,28,25,track,4)+tx(14,i*32+19,i+1,'middle',12,a)+tx(40,i*32+19,short(r[0],24))+tx(359,i*32+19,fmt(r[1]),'end',14)).join(''),N*32);break;}
 case 'podium':{let s=[...v].sort((x,y)=>y[1]-x[1]).slice(0,3),order=s.length===3?[s[1],s[0],s[2]]:s;body=svg(order.map((r,i)=>{let x=25+i*110,h=105*r[1]/max(A);return rr(x,135-h,95,h,a,2)+tx(x+47,126-h,fmt(r[1]),'middle',15)+tx(x+47,151,short(r[0],12),'middle',11,mut)}).join(''),165);break;}
 case 'bumps':{let hi=max([...A,...B,...C]);body=svg(v.map((r,i)=>{let pts=r.slice(1).map((z,j)=>[65+j*110,15+(z-1)*125/Math.max(1,hi-1)]);return poly(pts,color(i),'none',3)+pts.map(p=>dot(...p,4,color(i))).join('')+tx(45,pts[0][1]+4,short(r[0],5),'end',11)}).join('')+['P1','P2','P3'].map((s,i)=>tx(65+i*110,168,s,'middle',11,mut)).join(''))+legend(v.map((r,i)=>[r[0],r.slice(1).join(' → '),color(i)]));break;}
 case 'hist':case 'ogive':case 'variability':{let h=hist(A),rs=h.counts.map((n,i)=>[fmt(h.lo+i*h.h),n]);if(m.tipo==='ogive'){let s=0;body=graph([{v:h.counts.map(z=>s+=z)}],{labels:rs.map(r=>r[0])});note='Limites inferiores das classes; frequência acumulada até o fim de cada classe.'}else{body=(m.tipo==='variability'?stats([['Média',fmt(mean(A))],['Desvio padrão',fmt(Math.sqrt(mean(A.map(z=>(z-mean(A))**2))))]]):'')+bars(rs,'v');note='Classes de igual largura; eixo horizontal indica início do intervalo.'}break;}
 case 'box':case 'lettervalue':case 'meanmedian':case 'strip':case 'beeswarm':case 'mad':case 'quantile':{let lo=min(A),hi=Math.max(...A),xx=z=>L+P*u(z,lo,hi),med=q(A,.5),s=ln(L,125,R,125)+ticks(lo,hi,125);if(m.tipo==='box'||m.tipo==='lettervalue'){s+=ln(xx(lo),60,xx(hi),60,mut,2)+ln(xx(lo),49,xx(lo),71,mut)+ln(xx(hi),49,xx(hi),71,mut);let levels=m.tipo==='lettervalue'?[.0625,.125,.25]:[.25];levels.forEach((t,i)=>s+=rr(xx(q(A,t)),32+i*9,xx(q(A,1-t))-xx(q(A,t)),56-i*18,mix(.25+i*.22),2,a));s+=ln(xx(med),25,xx(med),93,fg,3)+tx(xx(med),19,fmt(med),'middle',11,mut)}else if(m.tipo==='quantile'){s='';[0,.1,.25,.5,.75,.9,1].forEach((t,i)=>{let y=14+i*22,x=xx(q(A,t));s+=tx(0,y+4,p(t))+ln(L,y,x,y,border,2)+dot(x,y,5,a)+tx(359,y+4,fmt(q(A,t)),'end',10)});body=svg(s,164);break}else if(m.tipo==='mad'){body=stat('Mediana',fmt(med))+bars(v.map(r=>[r[0],Math.abs(r[1]-med)]));break}else{let placed=[];A.forEach((z,i)=>{let x=xx(z),y=76;if(m.tipo==='beeswarm'){let k=0;while(placed.some(pt=>Math.hypot(pt[0]-x,pt[1]-y)<10)&&k<30){k++;y=clamp(76+(k%2?1:-1)*Math.ceil(k/2)*10,12,116)}placed.push([x,y])}else if(m.tipo==='strip')y=76;else y=90;s+=dot(x,y,4,a)});if(m.tipo==='meanmedian'){s+=ln(xx(mean(A)),15,xx(mean(A)),115,b,3)+ln(xx(med),15,xx(med),115,a,3)+tx(xx(mean(A)),10,'Média','middle',10,b)+tx(xx(med),25,'Mediana','middle',10,a)}}body=svg(s,155);break;}
 case 'ecdf':case 'lorenz':{let z=sorted(A),s=0;if(m.tipo==='lorenz'){if(total<=0){body=invalid('Total igual a zero.');break}let pts=[[L,D],...z.map((x,i)=>[L+P*(i+1)/N,D-H*(s+=x)/total])];body=svg(axis(0,100,['0%','100%'])+ln(L,D,R,T,mut,1,'5 4')+poly(pts,a,'none',3));note='Diagonal = igualdade perfeita; curva = participação acumulada.'}else{let lo=min(z),hi=Math.max(...z),pts=[[L,D],...z.flatMap((x,i)=>[[L+P*u(x,lo,hi),D-H*i/N],[L+P*u(x,lo,hi),D-H*(i+1)/N]])];body=svg(axis(0,100,[])+poly(pts,a,'none',3)+tx(L,D+17,fmt(lo),'start',10)+tx(R,D+17,fmt(hi),'end',10));note='Eixo vertical: percentual acumulado.'}break;}
 case 'scatter':case 'bubble':case 'quadrant':case 'priority':case 'symbolmap':case 'route':{let mx=m.tipo==='priority'?100:max(A),my=m.tipo==='priority'?100:max(B),x=z=>L+P*clamp(z/mx),y=z=>D-H*clamp(z/my),s=axis(0,my,[]);if(m.tipo==='symbolmap'||m.tipo==='route')s=rr(L,T,P,H,track,3,border)+ln(L,T+H/2,R,T+H/2,border)+ln(L+P/2,T,L+P/2,D,border);if(m.tipo==='quadrant'||m.tipo==='priority'){let k=m.tipo==='priority'?.5:null,xx=x(k===null?q(A,.5):mx*k),yy=y(k===null?q(B,.5):my*k);s+=ln(xx,T,xx,D,mut,1,'4 3')+ln(L,yy,R,yy,mut,1,'4 3')}if(m.tipo==='route')s+=poly(v.map(r=>[x(r[1]),y(r[2])]),a,'none',2.5);v.forEach((r,i)=>{let rad=['bubble','symbolmap'].includes(m.tipo)?10*Math.sqrt(div(r[3],max(C))):4;s+=dot(x(r[1]),y(r[2]),rad,color(i),bg)+tx(x(r[1])-4,Math.max(12,y(r[2])-rad-3),short(r[0],5),'end',9,mut)});body=svg(s+tx(L,D+18,'0','start',10,mut)+tx(R,D+18,fmt(mx),'end',10,mut));note=(m.tipo==='route'||m.tipo==='symbolmap')?'Coordenadas locais ilustrativas, não um mapa geográfico.':`${m.campos[1].nome} no eixo X · ${m.campos[2].nome} no eixo Y${m.tipo==='bubble'?' · área = peso':''}.`;break;}
 case 'radar':{if(!m.percentualDinamico&&A.some(x=>x>100)){body=invalid('Notas devem estar entre 0 e 100%.');break}if(N<3){body=invalid('Informe pelo menos três dimensões.');break}let s='',r=65,radarMax=m.percentualDinamico?Math.max(100,Math.ceil(max(A)/25)*25):100,pt=(i,t)=>polar(180,96,r*t,-Math.PI/2+2*Math.PI*i/N);[.25,.5,.75,1].forEach(t=>s+=poly([...Array.from({length:N},(_,i)=>pt(i,t)),pt(0,t)],border));v.forEach((r,i)=>{s+=ln(180,91,...pt(i,1))+tx(...pt(i,1.20),short(r[0],9),'middle',10,mut)});let pts=A.map((z,i)=>pt(i,clamp(z/radarMax)));s+=poly([...pts,pts[0]],a,mix(.18),2.5);body=svg(s,182);note='Escala de 0 a '+fmt(radarMax)+'% em todos os eixos.';break;}
 case 'parallel':case 'ternary':{let s='',maxs=[max(A),max(B),max(C)];if(m.tipo==='parallel'){[65,180,295].forEach((x,i)=>s+=ln(x,16,x,150)+tx(x,165,['A','B','C'][i],'middle',11,mut));v.forEach((r,i)=>s+=poly(r.slice(1).map((z,j)=>[65+j*115,150-134*z/maxs[j]]),color(i),'none',2))}else{let pts=[[180,12],[62,148],[298,148]];s+=poly([...pts,pts[0]],mut);v.forEach((r,i)=>{let tot=sum(r.slice(1));if(tot>0){let x=sum(pts.map((p,j)=>p[0]*r[j+1]/tot)),y=sum(pts.map((p,j)=>p[1]*r[j+1]/tot));s+=dot(x,y,5,color(i))}});s+=tx(180,9,'A','middle',10)+tx(55,160,'B','middle',10)+tx(305,160,'C','middle',10)}body=svg(s)+legend(v.map((r,i)=>[r[0],r.slice(1).map(fmt).join(' / '),color(i)]));break;}
 case 'sunburst':case 'icicle':case 'tree':{let groups=group(v),tot=sum(v.map(r=>r[2]));if(!tot&&m.tipo!=='tree'){body=invalid('Total igual a zero.');break}let st=-Math.PI/2,x=0,s='';groups.forEach(([k,rows],i)=>{let z=sum(rows.map(r=>r[2])),en=st+2*Math.PI*div(z,tot),w=360*div(z,tot);if(m.tipo==='sunburst')s+=sector(180,84,30,54,st,en,color(i));if(m.tipo==='icicle')s+=rr(x,5,w,32,color(i),0,bg);let t=st,xx=x;rows.forEach((r,j)=>{let end=t+2*Math.PI*div(r[2],tot),ww=360*div(r[2],tot);if(m.tipo==='sunburst')s+=sector(180,84,55,79,t,end,mix(.3+.55*(j+1)/rows.length));if(m.tipo==='icicle')s+=rr(xx,39,ww,46,mix(.3+.55*(j+1)/rows.length),0,bg);if(m.tipo==='tree'){let offset=v.findIndex(z=>z===r),yy=18+offset*25;s+=ln(95,18+(v.findIndex(z=>z===rows[0])+(rows.length-1)/2)*25,181,yy,border,1.5)+dot(181,yy,3,a)+tx(190,yy+4,short(r[1],18))}t=end;xx+=ww});if(m.tipo==='tree'){let y=18+(v.findIndex(z=>z===rows[0])+(rows.length-1)/2)*25;s+=dot(95,y,5,color(i))+tx(85,y+4,short(k,10),'end',10)}st=en;x+=w});body=svg(s,m.tipo==='tree'?N*25+8:m.tipo==='icicle'?90:170)+legend(groups.map(([k,rs],i)=>[k,fmt(sum(rs.map(r=>r[2]))),color(i)]));break;}
 case 'funnel':{let mm=max(A),s='';v.forEach((r,i)=>{let w=270*r[1]/mm,y=8+i*34;s+=rr(180-w/2,y,w,25,color(i),3)+tx(180,y+17,fmt(r[1]),'middle',11,bg)+tx(358,y+17,short(r[0],12),'end',10,mut)});body=svg(s,N*34+3)+leg();note='Larguras representam valores absolutos, não áreas.';break;}
 case 'alluvial':{let stages=[0,1,2].map(k=>group(v,k)),tot=sum(C);if(!tot){body=invalid('Fluxos com volume total zero.');break}let sc=115/tot,positions=[],ss='',xs=[65,180,295];stages.forEach((gs,k)=>{let y=12,mp=new Map();gs.forEach(([label,rs],i)=>{let h=sum(rs.map(r=>r[3]))*sc;mp.set(label,{start:y,usedL:y,usedR:y});ss+=rr(xs[k]-5,y,10,h,color(i),0)+tx(xs[k],y-3,short(label,7),'middle',10);y+=h+15});positions.push(mp)});let flows='';for(let k=0;k<2;k++)v.forEach((r,i)=>{let w=r[3]*sc,from=positions[k].get(r[k]),to=positions[k+1].get(r[k+1]),y=from.usedR+w/2,Y=to.usedL+w/2,x=xs[k]+5,X=xs[k+1]-5;flows+=path(`M${x} ${y} C${x+45} ${y} ${X-45} ${Y} ${X} ${Y}`,color(stages[0].findIndex(z=>z[0]===r[0])),'none',w);from.usedR+=w;to.usedL+=w});body=svg(flows+ss,Math.max(175,130+15*Math.max(...stages.map(x=>x.length))));note='Três etapas; espessura proporcional ao volume.';break;}
 case 'sankey':{let src=group(v,0),dst=group(v,1),tot=sum(v.map(r=>r[2])),s='',k=0;if(!tot){body=invalid('Fluxos com volume total zero.');break}let scale=110/tot,source={},dest={},y=10;src.forEach(([l,rows],i)=>{let h=sum(rows.map(r=>r[2]))*scale;source[l]={y,base:y};s+=rr(80,y,9,h,color(i),0)+tx(74,y+h/2+4,short(l,8),'end',10);y+=h+8});y=10;dst.forEach(([l,rows],i)=>{let h=sum(rows.map(r=>r[2]))*scale;dest[l]={y,base:y};s+=rr(272,y,9,h,color(i),0)+tx(287,y+h/2+4,short(l,8),'start',10);y+=h+8});v.forEach(r=>{let w=r[2]*scale,y=source[r[0]].y+w/2,Y=dest[r[1]].y+w/2;s+=path(`M89 ${y} C155 ${y} 205 ${Y} 272 ${Y}`,color(src.findIndex(z=>z[0]===r[0])),'none',w);source[r[0]].y+=w;dest[r[1]].y+=w});body=svg(s,Math.max(155,120+8*Math.max(src.length,dst.length)));break;}
 case 'network':case 'chord':case 'arcnet':case 'depend':{let nodes=unique(v.flatMap(r=>[r[0],r[1]])),pts=nodes.map((z,i)=>m.tipo==='arcnet'?[20+i*320/Math.max(1,nodes.length-1),145]:m.tipo==='depend'?[25+i*310/Math.max(1,nodes.length-1),i%2?102:48]:polar(180,88,65,-Math.PI/2+i*2*Math.PI/nodes.length)),s='';v.forEach(r=>{let i=nodes.indexOf(r[0]),j=nodes.indexOf(r[1]),p=pts[i],q=pts[j],w=1+4*r[2]/max(v.map(r=>r[2]));s+=m.tipo==='arcnet'?path(`M${p.join(' ')} Q${(p[0]+q[0])/2} ${145-Math.abs(q[0]-p[0])*.55} ${q.join(' ')}`,color(i),'none',w):m.tipo==='chord'?path(`M${p.join(' ')} Q180 88 ${q.join(' ')}`,color(i),'none',w):ln(...p,...q,border,w)});nodes.forEach((z,i)=>{let [x,y]=pts[i];if(m.tipo==='chord')s+=arc(180,88,71,-Math.PI/2+i*2*Math.PI/nodes.length-.13,-Math.PI/2+i*2*Math.PI/nodes.length+.13,color(i),8);else s+=dot(x,y,7,color(i),bg);s+=tx(x,y+(m.tipo==='arcnet'?16:-11),short(z,6),'middle',10)});body=svg(s,180);note='Ligações definidas pelos pares de origem e destino.';break;}
 case 'adjacency':case 'heatmap':case 'matrixdot':case 'matrixlabel':case 'association':{let rs=unique(v.map(r=>r[0])),cs=unique(v.map(r=>r[1]));if(m.tipo==='adjacency')rs=cs=unique([...rs,...cs]);let cell=Math.min(46,260/Math.max(1,cs.length)),s='',hh=Math.min(30,cell),total=sum(v.map(r=>r[2])),maxC=max(v.map(r=>r[2]));rs.forEach((r,i)=>{s+=tx(75,30+i*hh+hh*.65,short(r,9),'end',10,mut);cs.forEach((col,j)=>{let entries=v.filter(z=>z[0]===r&&z[1]===col),z=entries.length?sum(entries.map(r=>r[2])):null,x=82+j*cell,y=30+i*hh;if(m.tipo==='association'&&z!==null){let expected=div(sum(v.filter(x=>x[0]===r).map(x=>x[2]))*sum(v.filter(x=>x[1]===col).map(x=>x[2])),total),delta=z-expected;s+=rr(x,y,cell-3,hh-3,track)+dot(x+cell/2,y+hh/2,Math.min(cell,hh)*.4*Math.sqrt(Math.min(1,Math.abs(delta)/maxC)),delta<0?b:a)}else if(m.tipo==='matrixdot')s+=rr(x,y,cell-3,hh-3,z===null?bg:track,2,border)+(z===null?tx(x+cell/2,y+hh*.65,'—','middle',10,mut):dot(x+cell/2,y+hh/2,Math.min(cell,hh)*.42*Math.sqrt(div(z,maxC)),a));else{s+=rr(x,y,cell-3,hh-3,z===null?bg:mix(z/maxC),2,border);if(m.tipo==='matrixlabel'||z===null)s+=tx(x+cell/2,y+hh*.65,z===null?'—':fmt(z),'middle',10,z/maxC>.6?bg:fg)}})});cs.forEach((z,j)=>s+=tx(82+j*cell+cell/2,20,short(z,5),'middle',10,mut));body=svg(s,38+rs.length*hh);note=m.tipo==='association'?'Cor indica sinal do desvio entre observado e esperado.':'— = ausência de registro; zero é uma observação válida.';break;}
 case 'calendar':case 'clock':case 'polarclock':case 'spiral':{let s='',maxB=max(A);if(m.tipo==='calendar'){v.forEach(r=>{let day=Math.max(1,Math.min(64,r[0])),i=day-1,x=55+(i%7)*36,y=8+Math.floor(i/7)*30;s+=rr(x,y,30,25,mix(r[1]/maxB),3,border)+tx(x+15,y+16,day,'middle',10,r[1]/maxB>.65?bg:fg)});body=svg(s,Math.max(38,Math.ceil(Math.min(64,max(v.map(r=>Number(r[0]))))/7)*30+8));break}if(m.tipo==='spiral'){let pts=v.map((r,i)=>polar(180,95,12+68*i/Math.max(1,N-1),-Math.PI/2+i*4*Math.PI/Math.max(1,N-1)));s=poly(pts,border);pts.forEach((pt,i)=>s+=dot(...pt,2+6*Math.sqrt(A[i]/maxB),a,bg));body=svg(s,190);note='Ordem temporal ao longo da espiral; área do ponto representa intensidade aproximada.';break}v.forEach((r,i)=>{let ang=-Math.PI/2+Number(r[0])/24*2*Math.PI;if(m.tipo==='clock')s+=arc(180,83,57,ang-.11,ang+.11,mix(r[1]/maxB),20);else{let p=polar(180,83,12+59*r[1]/maxB,ang);s+=ln(180,83,...p,a,5)}});[0,6,12,18].forEach(h=>{let pt=polar(180,88,73,-Math.PI/2+h/24*2*Math.PI);s+=tx(...pt,h+'h','middle',10,mut)});body=svg(s,172);break;}
 case 'schedule':{if(v.some(r=>r[0]<1||r[0]>7||r[1]>24||r[2]>24||r[2]<r[1])){body=invalid('Dias 1–7 e horários de 0 a 24, com fim após o início.');break}let s='',names=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];names.forEach((n,i)=>{let y=18+i*22;s+=tx(38,y+10,n,'end',10)+rr(44,y,300,17,track,2);for(let h=0;h<24;h+=4)s+=ln(44+h*12.5,y,44+h*12.5,y+17,border)});v.forEach((r,i)=>s+=rr(44+r[1]*12.5,18+(r[0]-1)*22,(r[2]-r[1])*12.5,17,a,2));[0,6,12,18,24].forEach(h=>s+=tx(44+h*12.5,181,h+'h','middle',10));body=svg(s,190);break;}
 case 'gantt':{if(v.some(r=>r[2]<r[1])){body=invalid('O fim deve ser igual ou posterior ao início.');break}let lo=min(A),hi=Math.max(...B),x=z=>110+238*u(z,lo,hi),s='';v.forEach((r,i)=>{let y=15+i*27;s+=tx(0,y+11,short(r[0],14))+ln(110,y+8,348,y+8)+rr(x(r[1]),y,Math.max(2,x(r[2])-x(r[1])),16,color(i),m.tipo==='gantt'?1:7)});body=svg(s+tx(110,N*27+17,fmt(lo),'start',10,mut)+tx(348,N*27+17,fmt(hi),'end',10,mut),N*27+24);break;}
 case 'milestones':{let lo=min(A),hi=Math.max(...A),s=ln(22,74,338,74,mut,2);v.forEach((r,i)=>{let x=42+276*u(r[1],lo,hi),y=i%2?120:28;s+=ln(x,74,x,y,border,2)+dot(x,74,5,a)+tx(x,y+(i%2?11:-4),short(r[0],9),'middle',10)+tx(x,y+(i%2?24:9),fmt(r[1]),'middle',10,mut)});body=svg(s,153);break;}
 case 'range':case 'errorbar':case 'floating':{if(v.some(r=>r[2]>r[1]||r[1]>r[3])){body=invalid('O centro precisa estar dentro do intervalo.');break}let lo=min(B),hi=Math.max(...C),x=z=>105+238*u(z,lo,hi),s='';if(m.tipo==='floating'){let w=P/N,y=z=>D-H*u(z,lo,hi);s=axis(lo,hi,[]);v.forEach((r,i)=>s+=rr(L+i*w+w*.2,y(r[3]),w*.6,y(r[2])-y(r[3]),mix(.45),2)+ln(L+i*w+w*.2,y(r[1]),L+i*w+w*.8,y(r[1]),a,2)+tx(L+(i+.5)*w,D+17,short(r[0],7),'middle',10));body=svg(s);break}v.forEach((r,i)=>{let y=14+i*30;s+=tx(0,y+4,short(r[0],13))+ln(x(r[2]),y,x(r[3]),y,a,m.tipo==='range'?6:2)+dot(x(r[1]),y,4,b);if(m.tipo==='errorbar')s+=ln(x(r[2]),y-5,x(r[2]),y+5,a)+ln(x(r[3]),y-5,x(r[3]),y+5,a)});body=svg(s+tx(105,N*30+12,fmt(lo),'start',10)+tx(343,N*30+12,fmt(hi),'end',10),N*30+22);break;}
 case 'bridge':{let pos=A.filter(z=>z>0),neg=A.filter(z=>z<0),up=sum(pos),down=-sum(neg),mm=Math.max(up,down,1),s=ln(30,150,330,150);let yy=150;pos.forEach((z,i)=>{let h=120*z/mm;yy-=h;s+=rr(62,yy,85,h,color(i),0,bg)});yy=150;neg.forEach((z,i)=>{let h=-120*z/mm;yy-=h;s+=rr(212,yy,85,h,color(i+1),0,bg)});s+=tx(104,18,fmt(up),'middle',15,a)+tx(254,18,fmt(down),'middle',15,b)+tx(104,167,'Entradas','middle',11,mut)+tx(254,167,'Saídas','middle',11,mut);body=stat('Saldo líquido',val(up-down))+svg(s,174);break;}
 case 'waterfall':{let acc=0,rows=A.map(z=>{let p=acc;acc+=z;return [p,acc]}),lo=Math.min(0,...rows.flat()),hi=Math.max(1,...rows.flat()),y=z=>D-H*u(z,lo,hi),w=P/(N+1),s=axis(lo,hi,[]);rows.forEach(([p,z],i)=>{let x=L+i*w+w*.13;s+=rr(x,Math.min(y(p),y(z)),w*.74,Math.abs(y(p)-y(z)),z<p?b:a,0)+ln(x+w*.74,y(z),x+w*1.13,y(z),mut,1,'3 3')+tx(x+w*.37,D+16,short(labels[i],6),'middle',9)});s+=rr(L+N*w+w*.13,Math.min(y(0),y(acc)),w*.74,Math.abs(y(0)-y(acc)),fg,0)+tx(L+(N+.5)*w,D+16,'Saldo','middle',9);body=stat('Saldo final',val(acc))+svg(s);break;}
 case 'pareto':case 'concentration':{let rs=[...v].sort((x,y)=>y[1]-x[1]),n=rs.length,w=P/n,acc=0,mm=max(A),s=axis(0,mm,[]),pts=[];if(!total){body=invalid('Total igual a zero.');break}rs.forEach((r,i)=>{let x=L+w*(i+.5);acc+=r[1];if(m.tipo==='pareto')s+=rr(x-w*.32,D-H*r[1]/mm,w*.64,H*r[1]/mm,a,1);pts.push([x,D-H*acc/total]);s+=tx(x,D+16,short(r[0],6),'middle',10)});s+=poly(pts,b,'none',2.5)+pts.map(pt=>dot(...pt,3,b)).join('')+tx(R,T+10,'100%','end',10,b);body=(m.tipo==='concentration'?stat('Maior participação',p(rs[0][1]/total)):'')+svg(s);note='Linha: participação acumulada, de 0 a 100%.';break;}
 case 'control':case 'run':case 'cusum':{let avg=mean(A),sd=Math.sqrt(mean(A.map(z=>(z-avg)**2)));if(m.tipo==='cusum'){let z=0;body=graph([{v:A.map((x,i)=>z+=x-B[i])}]);break}let ref=m.tipo==='run'?q(A,.5):avg,series=[{v:A},{v:A.map(()=>ref),dash:true,nodot:true}];if(m.tipo==='control')series.push({v:A.map(()=>ref+3*sd),dash:true,nodot:true},{v:A.map(()=>ref-3*sd),dash:true,nodot:true});body=graph(series);note=m.tipo==='control'?'Limites descritivos: média ± 3 desvios padrão; não equivalem a limites de especificação.':'Linha tracejada: mediana do período.';break;}
 case 'risk':{if(v.some(r=>r[1]<1||r[1]>5||r[2]<1||r[2]>5)){body=invalid('Probabilidade e impacto devem estar entre 1 e 5.');break}let s='';for(let i=0;i<5;i++)for(let j=0;j<5;j++)s+=rr(75+j*40,6+(4-i)*30,38,28,mix((i+1)*(j+1)/25),2);v.forEach(r=>{let x=clamp(r[1],1,5),y=clamp(r[2],1,5);s+=dot(75+(x-.5)*40,6+(5-y+.5)*30,7,bg,a)+tx(75+(x-.5)*40,6+(5-y+.5)*30+3,short(r[0],3),'middle',8,fg)});s+=tx(175,170,'Probabilidade 1–5','middle',11,mut)+tx(65,15,'5','end',10)+tx(65,150,'1','end',10);body=svg(s,177);note='Eixo vertical: impacto (1–5).';break;}
 case 'severity':body=svg(v.map((r,i)=>{let y=14+i*32;return rr(0,y,9,24,mix((i+1)/N),2)+tx(20,y+16,short(r[0],18))+rr(125,y+5,175*r[1]/max(A),14,mix((i+1)/N),2)+tx(355,y+16,fmt(r[1]),'end')}).join(''),N*32+12);break;
 case 'capacity':case 'coveragepanel':case 'scorecard':case 'traffic':case 'balanceboard':{if(m.tipo==='balanceboard'){let s='';v.forEach((r,i)=>{let delta=r[1]-r[2],y=15+i*28;s+=tx(180,y+4,short(r[0],12),'middle',10)+tx(102,y+4,delta<0?fmt(delta):'—','end',12,b)+tx(258,y+4,delta>0?'+'+fmt(delta):'—','start',12,a)});body=svg(tx(100,10,'Déficit','end',10,mut)+tx(258,10,'Excedente','start',10,mut)+`<g transform="translate(0 12)">${s}</g>`,N*28+22);break}if(m.tipo==='coveragepanel')body=stat('Cobertura global',sum(B)>0?p(total/sum(B)):'—');if(m.tipo==='traffic'||m.tipo==='scorecard'){body+=svg(v.map((r,i)=>{let z=r[2]>0?r[1]/r[2]:null,y=9+i*30,label=z===null?'Sem meta':z>=1?'Atingida':z>=.7?'Em avanço':'Atenção';return tx(0,y+14,short(r[0],13))+ (m.tipo==='traffic'?dot(132,y+10,7,z===null?track:z>=1?a:z>=.7?g:b):rr(112,y+3,100,12,track)+rr(112,y+3,100*clamp(z||0),12,a))+tx(228,y+14,label,'start',10)+tx(359,y+14,z===null?'—':p(z),'end',11,mut)}).join(''),N*30+9);note='Faixas: abaixo de 70%, 70–99%, 100% ou mais.';break}body+=svg(v.map((r,i)=>{let y=12+i*30,top=Math.max(r[1],r[2],1);return tx(0,y+12,short(r[0],14))+rr(110,y,185*r[2]/top,15,track)+rr(110,y,185*Math.min(r[1],r[2])/top,15,a)+rr(110+185*r[2]/top,y,185*Math.max(0,r[1]-r[2])/top,15,b)+tx(358,y+12,fmt(r[1])+'/'+fmt(r[2]),'end',10)}).join(''),N*30+3);note='Cada faixa usa sua própria capacidade como referência.';break;}
 case 'overlap':{let [x,y,z]=A;if(N!==3){body=invalid('Informe três regiões: somente A, interseção e somente B.');break}body=svg(dot(134,78,67,mix(.25),a)+dot(226,78,67,'none',b)+path('M180 29 A67 67 0 0 1 180 127 A67 67 0 0 1 180 29 Z','none',mix(.6),0)+tx(109,83,fmt(x),'middle',23)+tx(180,83,fmt(y),'middle',23)+tx(251,83,fmt(z),'middle',23)+tx(108,158,'Somente A','middle',11)+tx(180,158,'Ambos','middle',11)+tx(251,158,'Somente B','middle',11),171);note='Diagrama esquemático; áreas não representam proporções.';break;}
 case 'radialbar':{if(N>10){body=invalid('Informe até dez categorias para manter os anéis legíveis.');break}let n=N,s='';v.slice(0,n).forEach((r,i)=>{let rad=76-i*6.5;s+=arc(180,83,rad,0,2*Math.PI,track,5)+arc(180,83,rad,-Math.PI/2,-Math.PI/2+2*Math.PI*r[1]/max(A),color(i),5)});body=svg(s,169)+leg();note='Cada anel usa a mesma escala de comprimento angular.';break;}
 case 'forecast':body=graph([{v:v.map(r=>r[1])},{v:v.map(r=>r[2]),dash:true}])+legend([['Realizado',undefined,a],['Projeção',undefined,b]]);break;
 case 'sensitivity':{let mm=max([...A,...B].map(Math.abs)),x=z=>216+130*z/mm;body=svg(v.map((r,i)=>{let y=13+i*31,lo=Math.min(r[1],r[2]),hi=Math.max(r[1],r[2]);return tx(0,y+10,short(r[0],13))+ln(216,y-6,216,y+20,border)+rr(x(lo),y,Math.max(0,x(Math.min(hi,0))-x(lo)),14,b)+rr(x(Math.max(lo,0)),y,Math.max(0,x(hi)-x(Math.max(lo,0))),14,a)}).join(''),N*31+8)+legend([['Efeito negativo',undefined,b],['Efeito positivo',undefined,a]]);break;}
 case 'pairedpoints':{let mm=max([...A,...B]),s=axis(0,mm,[]),w=P/N;v.forEach((r,i)=>{let x=L+w*(i+.5),y=z=>D-H*z/mm;s+=ln(x,y(r[1]),x,y(r[2]),border,2)+dot(x,y(r[1]),5,a)+dot(x,y(r[2]),4,b)+tx(x,D+17,short(r[0],7),'middle',10)});body=svg(s)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'horizon':{let mm=max(A.map(Math.abs)),s='',w=360/N;v.forEach((r,i)=>{let z=r[1],level=Math.abs(z)/mm;for(let k=0;k<3;k++){let h=28*clamp(level*3-k);s+=rr(i*w,32-h,w-1,h,z<0?b:mix((k+1)/3),0)}s+=tx(i*w+w/2,48,short(r[0],5),'middle',9)});body=svg(s,55);note='Amplitude em três bandas de intensidade; sinal distinguido na tabela.';break;}
 case 'stream':{let mm=max(v.map(r=>r[1]+r[2])),x=i=>xy(i,N),y=z=>85-z*120/mm,upper=v.map(r=>(r[1]+r[2])/2),low=upper.map(z=>-z),mid=v.map((r,i)=>low[i]+r[1]),area=(u,l,col)=>path(u.map((z,i)=>(i?'L':'M')+x(i)+' '+y(z)).join(' ')+l.map((z,i)=>'L'+x(N-i-1)+' '+y(l[N-i-1])).join(' ')+'Z','none',col,0);body=svg(area(mid,low,a)+area(upper,mid,b)+labels.map((z,i)=>tx(x(i),160,short(z,5),'middle',10)).join(''),170)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'burnup':{if(v.some(r=>r[1]>r[2])){body=invalid('O escopo deve ser igual ou superior ao entregue.');break}body=graph([{v:A},{v:B,dash:true}],{lo:0,hi:max(B),band:[A,B]})+legend([['Entregue',undefined,a],['Escopo',undefined,b],['Lacuna',undefined,track]]);break;}
 case 'burndown':body=graph([{v:A,area:true},{v:B,dash:true}],{lo:0,hi:max([...A,...B])})+legend([['Saldo restante',undefined,a],['Referência',undefined,b]]);break;
 case 'cumulative':{let z=0,seq=m.tipo==='cumulative'?A.map(x=>z+=x):A;body=graph(m.tipo==='cumulative'?[{v:seq}]:[{v:seq},{v:B,dash:true}]);note=m.tipo==='cumulative'?'Soma progressiva dos valores.':m.tipo==='burnup'?'Entregue e escopo total informados.':'Saldo restante e trajetória de referência informados.';break;}
 case 'violin':case 'ridgeline':{let groups=group(v),lo=min(A),hi=Math.max(...A),s='',hh=100/Math.max(1,groups.length);groups.forEach(([name,rs],i)=>{let h=hist(rs.map(r=>r[1]),6,lo,hi),mm=max(h.counts),y0=30+i*hh,pts=h.counts.map((z,j)=>[L+j*P/5,y0-z/mm*hh*.42]);if(m.tipo==='violin')s+=path(pts.map((pt,i)=>(i?'L':'M')+pt.join(' ')).join(' ')+pts.slice().reverse().map(pt=>'L'+pt[0]+' '+(2*y0-pt[1])).join(' ')+'Z',color(i),mix(.25),1.5);else s+=path('M'+L+' '+y0+' '+pts.map(pt=>'L'+pt.join(' ')).join(' ')+' L'+R+' '+y0+'Z',color(i),mix(.25),2);s+=tx(L-5,y0+3,short(name,6),'end',10)});body=svg(s+ticks(lo,hi,142),165);note='Frequências por classes de largura igual, normalizadas por grupo.';break;}
 case 'seasonal':{let mm=max([...A,...B]),n=N,pt=(z,i)=>polar(180,90,66*z/mm,-Math.PI/2+2*Math.PI*i/n),ss='';[.25,.5,.75,1].forEach(t=>ss+=arc(180,90,66*t,0,2*Math.PI,border,1));labels.forEach((z,i)=>{let p=polar(180,94,77,-Math.PI/2+2*Math.PI*i/n);ss+=tx(...p,short(z,6),'middle',10,mut)});[A,B].forEach((series,k)=>{let points=series.map(pt);ss+=poly([...points,points[0]],color(k),'none',2)+points.map(p=>dot(...p,3,color(k))).join('')});body=svg(ss,182)+legend([[m.campos[1].nome,undefined,a],[m.campos[2].nome,undefined,b]]);break;}
 case 'cartogram':{let mm=max(C),cols=Math.max(...A),rows=Math.max(...B),size=Math.min(55,300/(cols+1),150/(rows+1));body=svg(v.map((r,i)=>{let x=40+r[1]*size,y=8+r[2]*size;return rr(x,y,size-3,size-3,mix(r[3]/mm),3,border)+tx(x+(size-3)/2,y+size*.58,short(r[0],6),'middle',11,r[3]/mm>.6?bg:fg)}).join(''),(rows+1)*size+12)+legend(v.map((r,i)=>[r[0],fmt(r[3]),mix(r[3]/mm)]));note='Grade territorial esquemática, sem limites geográficos reais.';break;}
 case 'survival':case 'riskset':case 'eventstrip':{if(v.some(r=>r[2]!==0&&r[2]!==1)){body=invalid('Evento precisa ser 0 (censura) ou 1 (evento observado).');break}let ts=unique(sorted(A)),hi=max(A),x=z=>L+P*z/hi,ss='';if(m.tipo==='eventstrip'){let rows=[...v].sort((a,b)=>a[1]-b[1]);ss=rows.map((r,i)=>{let y=15+i*23;return tx(37,y+4,short(r[0],7),'end',10)+ln(L,y,x(r[1]),y,a,3)+(r[2]?dot(x(r[1]),y,4,a):ln(x(r[1]),y-5,x(r[1]),y+5,b,2))}).join('');body=svg(ss+tx(L,N*23+17,'0','start',10)+tx(R,N*23+17,fmt(hi),'end',10),N*23+25)+legend([['Evento',undefined,a],['Censura (traço)',undefined,b]]);break}if(m.tipo==='riskset'){let counts=ts.map(t=>v.filter(r=>r[1]>=t).length);body=bars(ts.map((t,i)=>[fmt(t),counts[i]]),'v');note='Contagem imediatamente antes de cada instante observado.';break}let survival=1,pts=[[L,T]],cens='';ts.forEach(t=>{let at=v.filter(r=>r[1]>=t).length,events=v.filter(r=>r[1]===t&&r[2]===1).length;pts.push([x(t),D-H*survival]);survival*=1-events/at;pts.push([x(t),D-H*survival]);if(v.some(r=>r[1]===t&&r[2]===0))cens+=ln(x(t),D-H*survival-4,x(t),D-H*survival+4,b,2)});body=svg(axis(0,100,[])+poly(pts,a,'none',2.5)+cens+tx(L,D+17,'0','start',10)+tx(R,D+17,fmt(hi),'end',10));note='Estimativa Kaplan–Meier; traços indicam censura. Eixo vertical em porcentagem.';break;}
 default:throw new Error('Tipo não implementado: '+m.tipo);
 }
 if(c._incorporado)return body+(note?`<div class="si-note">${esc(note)}</div>`:'');
 const style=`--bg:${bg};--fg:${fg};--muted:${mut};--border:${border};--a:${a};--b:${b};--track:${track}`;
 const data=`<details class="si-detail"${c.layout==='detalhado'?' open':''}><summary>Dados utilizados (${d.length})</summary><div class="si-data"><table><thead><tr>${m.campos.map(x=>`<th>${esc(x.nome)}</th>`).join('')}</tr></thead><tbody>${d.map(r=>`<tr>${r.map(x=>`<td>${x===null||x===''?'—':typeof x==='number'?fmt(x):esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
 return `<section class="si-indicador ${m.partes?'si-composta':''} si-${['vertical','horizontal','detalhado'].includes(c.layout)?c.layout:'vertical'} si-${['compacto','medio','amplo'].includes(c.largura)?c.largura:'medio'}" style="${style}"><div class="si-head"><h3>${esc(c.titulo||m.nome)}</h3><p class="si-sub">${esc(c.descricao??m.descricao)}${c.unidade?' · Unidade: '+esc(c.unidade):''}</p></div><div class="si-body">${body}</div>${note||(!m.partes&&d.length>v.length)?`<div class="si-note">${esc(note)}${!m.partes&&d.length>v.length?' Linhas incompletas não são exibidas.':''}</div>`:''}${data}</section>`;
}
;

(() => {
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const seed={
 courses:[
 {id:1,name:'Agricultura Sustentável e Saberes do Território',description:'Cultivo sustentável e valorização de conhecimentos locais.',objectives:'Compartilhar práticas de cultivo e manejo sustentável.',hours:40,modality:'Presencial',languages:'Português',territories:'Território demonstrativo',audience:'Comunidade',attendanceMin:75,autoEnrollment:false,evaluationCriterion:'Satisfatório',compositionRule:'Média aritmética',status:'Ativo',area:'Agricultura'},
 {id:2,name:'Inclusão Digital para a Comunidade',description:'Uso consciente de ferramentas digitais.',objectives:'Desenvolver habilidades digitais básicas.',hours:24,modality:'Híbrido',languages:'Português',territories:'Território demonstrativo',audience:'Jovens e adultos',attendanceMin:75,autoEnrollment:false,evaluationCriterion:'Nota',compositionRule:'Média aritmética',status:'Ativo',area:'Tecnologia'},
 {id:3,name:'Introdução à Gestão Comunitária',description:'Organização e participação comunitária.',objectives:'Apoiar a gestão de iniciativas locais.',hours:20,modality:'Presencial',languages:'Português',territories:'Território demonstrativo',audience:'Comunidade',attendanceMin:75,status:'Em revisão',area:'Gestão'}],
 trails:[{id:1,name:'Saberes e autonomia comunitária',description:'Percurso demonstrativo de formação.',required:[1,2],optional:[3],prerequisites:{'2':[1]}}],
 classes:[{id:1,courseId:1,name:'Turma 01 · Agricultura',location:'Espaço comunitário',start:'2026-08-12',end:'2026-11-30',capacity:25,facilitator:'Facilitador demonstrativo',meetings:[{id:1,date:'2026-08-12',topic:'Encontro inicial'},{id:2,date:'2026-08-19',topic:'Práticas de cultivo'}]},{id:2,courseId:2,name:'Turma 02 · Inclusão Digital',location:'Polo de formação',start:'2026-09-05',end:'2026-12-18',capacity:30,facilitator:'Facilitador demonstrativo',meetings:[{id:3,date:'2026-09-05',topic:'Primeiros passos'}]}],
 people:[{id:1,name:'Ana Cláudia Ferreira'},{id:2,name:'João Batista da Silva'},{id:3,name:'Maria de Nazaré Costa'},{id:4,name:'Raimundo Pereira'}],
 enrollments:[{id:1,personId:1,classId:1,status:'Inscrito'},{id:2,personId:2,classId:2,status:'Inscrito'},{id:3,personId:3,classId:1,status:'Inscrito'},{id:4,personId:4,classId:2,status:'Inscrito'}],
 attendance:[{id:1,personId:1,meetingId:1,present:true,source:'Servidor',revisions:[]},{id:2,personId:3,meetingId:1,present:true,source:'Servidor',revisions:[]},{id:3,personId:2,meetingId:3,present:true,source:'Servidor',revisions:[]}],
 assessments:[{id:1,personId:1,classId:1,type:'Prática',title:'Atividade de cultivo',result:'Satisfatório',status:'Validada'},{id:2,personId:2,classId:2,type:'Prova',title:'Conhecimentos digitais',result:'8',status:'Validada'}],
 materials:[{id:1,title:'Guia de cultivo sustentável',courseId:1,type:'PDF',origin:'Institucional',description:'Guia introdutório.',status:'Aprovado',consentId:null,version:1},{id:2,title:'Registro de saberes tradicionais',courseId:1,type:'MP3',origin:'Tradicional',community:'Comunidade demonstrativa',description:'Exemplo de conteúdo sujeito a consentimento.',status:'Pendente',consentId:null,version:1}],
 consents:[],notifications:[{id:1,title:'Material aguardando análise',body:'Há material didático pendente de aprovação.',read:false}],syncQueue:[],audit:[],certificates:[]
};
const clone=x=>JSON.parse(JSON.stringify(x));
let db=clone(seed), role='gestor', view='dashboard',filter='todos',query='',online=true,modalHandler=null,modalReturnFocus=null;
const page=$('#sistid-content');
let darkMode=false;try{darkMode=localStorage.getItem('sistid-dark-mode')==='true';}catch(_){}
function applyTheme(){document.documentElement.classList.toggle('dark-theme',darkMode);const themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta)themeMeta.content='#A0191E';syncSidebar();}

const roles={gestor:{name:'Gestor pedagógico',short:'Gestor',initials:'GP'},facilitador:{name:'Facilitador / professor',short:'Facilitador',initials:'FP'},participante:{name:'Participante indígena',short:'Participante',initials:'PI'},lideranca:{name:'Liderança comunitária',short:'Liderança',initials:'LC'},administrador:{name:'Administrador do SISTID',short:'Administração',initials:'AS'}};
const permittedViews={gestor:['dashboard','courses','trails','materials','consents','classes','enrollments','attendance','assessments','journeys','certificates','reports','notifications','sync','course-detail'],facilitador:['dashboard','courses','trails','materials','classes','enrollments','attendance','assessments','journeys','notifications','sync','course-detail'],participante:['dashboard','courses','trails','materials','enrollments','journeys','certificates','notifications','sync','course-detail'],lideranca:['dashboard','materials','consents','notifications'],administrador:['dashboard','notifications','sync','personalization']};
const permittedActions={gestor:['dismiss-notice','new-course','edit-course','go-courses','go-materials','course-detail','set-course-status','new-trail','new-material','new-class','new-meeting','new-enrollment','cancel-enrollment','review-material','show-certificate','read-notification','toggle-connection','sync-now','preview-report','export-csv','print-report'],facilitador:['dismiss-notice','go-courses','go-materials','course-detail','new-material','new-enrollment','new-attendance','edit-attendance','new-assessment','edit-assessment','download-material','read-notification','toggle-connection','sync-now'],participante:['dismiss-notice','go-courses','go-materials','course-detail','self-enroll','download-material','show-certificate','read-notification','toggle-connection','sync-now'],lideranca:['dismiss-notice','go-consents','new-consent','revoke-consent','read-notification'],administrador:['dismiss-notice','read-notification','toggle-connection','sync-now']};

const canAction=(a)=>permittedActions[role].includes(a);
const demoPersonId=1;const demoLeadershipCommunity='Comunidade demonstrativa';
const facilitatorClasses=()=>db.classes.filter(c=>String(c.facilitator||'').toLowerCase().includes('facilitador'));
const facilitatorClassIds=()=>new Set(facilitatorClasses().map(c=>c.id));
const facilitatorEnrollments=()=>db.enrollments.filter(e=>facilitatorClassIds().has(e.classId));
const communityMaterials=()=>db.materials.filter(m=>m.origin==='Tradicional'&&m.community===demoLeadershipCommunity);
const communityConsents=()=>db.consents.filter(c=>communityMaterials().some(m=>m.id===c.materialId));
function visibleCourses(){return role==='participante'?db.courses.filter(c=>c.status==='Ativo'):db.courses;}
function visibleMaterials(){return role==='participante'?db.materials.filter(m=>m.status==='Aprovado'&&db.enrollments.some(e=>e.personId===demoPersonId&&e.status==='Inscrito'&&classroom(e.classId)?.courseId===m.courseId)&&(m.origin!=='Tradicional'||db.consents.some(c=>c.id===m.consentId&&c.status==='Vigente'))):db.materials;}
function visibleEnrollments(){return role==='participante'?db.enrollments.filter(e=>e.personId===demoPersonId):db.enrollments;}
function visibleAssessments(){return role==='participante'?db.assessments.filter(a=>a.personId===demoPersonId):db.assessments;}
function visibleNotifications(){return role==='participante'?db.notifications.filter(n=>!n.title.includes('Material aguardando')):db.notifications;}

const symbol=(name)=>`<span class="material-symbols-rounded" aria-hidden="true">${name}</span>`;
function metric(label,value,icon,note=''){
 return `<article class="insight-metric ${['Cursos ativos','Minhas turmas','Minhas inscrições','Materiais tradicionais','Conectividade'].includes(label)?'metric-black':['Materiais pendentes','Encontros previstos','Em andamento','Sem consentimento vigente','Registros pendentes'].includes(label)?'metric-yellow':''}"><div class="insight-metric-top">${symbol(icon)}<span>${escapeHTML(label)}</span></div><strong>${escapeHTML(value)}</strong><small>${escapeHTML(note)}</small></article>`;
}
function dashboardLink(label,to,icon,description=''){
 return `<button type="button" class="insight-shortcut" data-view="${to}">${symbol(icon)}<span><strong>${escapeHTML(label)}</strong>${description?`<small>${escapeHTML(description)}</small>`:''}</span>${symbol('arrow_forward')}</button>`;
}
function dashboardShell(kicker,title,description,hero,content){return heading(kicker,title,description)+hero+content;}
function progressBar(label,value,max,sub=''){
 const n=Number(value)||0,m=Number(max)||0;if(m<=0)return `<div class="progress-item"><div class="progress-info"><strong>${escapeHTML(label)}</strong><span>Sem registros</span></div>${sub?`<small>${escapeHTML(sub)}</small>`:''}</div>`;const ratio=Math.max(0,Math.min(100,Math.round(n/m*100)));
 return `<div class="progress-item"><div class="progress-info"><strong>${escapeHTML(label)}</strong><span>${n} / ${m}</span></div><div class="progress-track"><div style="width:${ratio}%" class="progress-fill"></div></div>${sub?`<small>${escapeHTML(sub)}</small>`:''}</div>`;
}
function catalogIndicator(id,title,description,rows,theme='creme'){
 const m=modelos.find(m=>m.id===id);
 return renderIndicador(m,{titulo:title,descricao:description,dados:rows,tema:darkMode?'preto':theme,layout:'vertical',largura:'amplo'});
}
function gestorDashboard(){
 const active=db.courses.filter(c=>c.status==='Ativo').length,pending=db.materials.filter(m=>m.status==='Pendente').length;
 const current=db.enrollments.filter(e=>e.status==='Inscrito'),completed=current.filter(e=>completion(e.personId,e.classId)).length;
 const byStatus=[['Ativos',active],['Em revisão',db.courses.filter(c=>c.status==='Em revisão').length],['Rascunhos',db.courses.filter(c=>c.status==='Rascunho').length],['Encerrados',db.courses.filter(c=>c.status==='Encerrado').length]];
 return dashboardShell('GESTÃO PEDAGÓGICA','Visão geral','Uma leitura dos cursos, das turmas, das inscrições e das decisões que exigem acompanhamento.',
 `<div class="insight-metrics">${metric('Cursos ativos',active,'menu_book','Disponíveis para novas turmas')}${metric('Turmas',db.classes.length,'groups','Ofertas registradas')}${metric('Inscrições ativas',current.length,'how_to_reg','Participantes nas turmas')}${metric('Materiais pendentes',pending,'pending_actions','Aguardam avaliação')}</div>`,
 `<div class="insight-grid">${catalogIndicator('026','Situação dos cursos','Cursos cadastrados por situação.',byStatus)}<section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">RESULTADOS</p><h2>Panorama formativo</h2></div>${symbol('monitoring')}</div>${progressBar('Conclusões confirmadas',completed,current.length,'Apenas turmas encerradas com critérios atendidos')}${catalogIndicator('002','Ocupação das turmas','Inscrições ativas em relação às vagas registradas.',[['Inscrições / vagas',current.length,db.classes.reduce((t,c)=>t+Number(c.capacity||0),0)]])}<div class="mini-summary"><strong>${db.trails.length}</strong><span>trilha(s) formativa(s) organizadas</span></div></section></div>`+
 `<div class="insight-grid"><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">ATENÇÃO</p><h2>Pendências pedagógicas</h2></div>${symbol('task_alt')}</div><div class="activity-list"><div><span class="activity-dot"></span><div><strong>${pending} material(is) para análise</strong><small>A aprovação é responsabilidade do gestor</small></div></div><div><span class="activity-dot"></span><div><strong>${db.courses.filter(c=>c.status==='Em revisão').length} curso(s) em revisão</strong><small>Verifique as informações antes da ativação</small></div></div><div><span class="activity-dot"></span><div><strong>${db.syncQueue.filter(q=>q.status!=='Sincronizado (simulado)').length} registro(s) offline pendentes</strong><small>Fila ilustrativa da sincronização</small></div></div></div></section><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">ACESSO DIRETO</p><h2>Ferramentas de gestão</h2></div>${symbol('apps')}</div><div class="insight-links">${dashboardLink('Cursos e trilhas','courses','menu_book','Planejamento e acompanhamento')}${dashboardLink('Materiais didáticos','materials','folder_open','Analisar solicitações')}${dashboardLink('Relatórios','reports','analytics','Consultar indicadores')}</div></section></div>`);
}
function facilitatorDashboard(){
 const mine=db.classes.filter(c=>String(c.facilitator||'').toLowerCase().includes('facilitador'));
 const ids=new Set(mine.map(c=>c.id)),enrollments=db.enrollments.filter(e=>ids.has(e.classId)&&e.status==='Inscrito');
 const myMeetings=mine.flatMap(c=>(c.meetings||[]).map(m=>({...m,classId:c.id,className:c.name}))).sort((a,b)=>a.date.localeCompare(b.date));
 const totalPresences=db.attendance.filter(a=>a.present&&myMeetings.some(m=>m.id===a.meetingId)).length;
 return dashboardShell('TRABALHO EM CAMPO','Suas turmas e atividades','Acompanhe os encontros, as chamadas e os registros pedagógicos das turmas sob sua responsabilidade.',
 `<div class="insight-metrics">${metric('Minhas turmas',mine.length,'groups','Turmas vinculadas ao facilitador')}${metric('Participações',enrollments.length,'group','Inscrições nas suas turmas')}${metric('Encontros previstos',myMeetings.length,'event','Cronogramas cadastrados')}${metric('Presenças registradas',totalPresences,'fact_check','Registros individuais')}</div>`,
 `<div class="insight-grid"><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">CRONOGRAMA</p><h2>Encontros das minhas turmas</h2></div>${symbol('calendar_month')}</div><div class="activity-list">${myMeetings.slice(0,5).map(m=>`<div>${symbol('event_available')}<div><strong>${escapeHTML(m.topic)}</strong><small>${escapeHTML(m.className)} · ${date(m.date)}</small></div></div>`).join('')||empty('Nenhum encontro registrado para suas turmas.')}</div></section><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">ROTINA PEDAGÓGICA</p><h2>Organize os registros</h2></div>${symbol('edit_calendar')}</div><p class="section-description">A frequência é feita por encontro, e a avaliação é vinculada ao participante e à turma.</p><div class="insight-links">${dashboardLink('Fazer chamada','attendance','fact_check','Registrar presença e justificativa')}${dashboardLink('Registrar avaliação','assessments','assignment','Acompanhar aproveitamento')}${dashboardLink('Sincronização offline','sync','sync','Consultar a fila demonstrativa')}${dashboardLink('Materiais didáticos','materials','folder_open','Preparar recursos para as aulas')}</div></section></div>`+
 `<section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">MINHAS TURMAS</p><h2>Ofertas acompanhadas</h2></div>${symbol('school')}</div><div class="dashboard-course-list">${mine.map(c=>`<div><div><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(cname(c.courseId))} · ${escapeHTML(c.location)} · ${date(c.start)} a ${date(c.end)}</small></div>${status(countEnrolled(c.id)+' inscrito(s)')}</div>`).join('')||empty('Nenhuma turma vinculada.')}</div></section>`);
}
function participantDashboard(){
 const enrolledCourses=visibleEnrollments().filter(e=>e.status==='Inscrito');
 const active=enrolledCourses.filter(e=>!completion(e.personId,e.classId));
 const done=enrolledCourses.filter(e=>completion(e.personId,e.classId));
 const available=visibleCourses().filter(c=>!enrolledCourses.some(e=>classroom(e.classId)?.courseId===c.id));
 return dashboardShell('MINHA FORMAÇÃO','Seu caminho de aprendizagem','Consulte suas formações, acompanhe o que já realizou e descubra os próximos passos.',
 `<section class="learning-hero"><div class="learning-hero-copy"><p class="eyebrow">CONTINUE APRENDENDO</p><h2>O conhecimento cresce com cada encontro.</h2><p>Suas atividades e seus materiais em um lugar simples de acompanhar.</p>${dashboardLink('Ver meu percurso','journeys','arrow_forward','Acompanhar frequência e avaliações')}</div><div class="learning-art learning-photo-wrap" aria-hidden="true"><img src="../assets/foto.png" alt="" class="learning-photo"></div></section>`+
 `<div class="insight-metrics three">${metric('Minhas inscrições',enrolledCourses.length,'menu_book','Cursos em que estou inscrito')}${metric('Em andamento',active.length,'hourglass_top','Formações em progresso')}${metric('Concluídos',done.length,'workspace_premium','Critérios atendidos')}</div>`+
 `<div class="insight-grid"><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">MINHAS ATIVIDADES</p><h2>Onde você está aprendendo</h2></div>${symbol('timeline')}</div><div class="learning-courses">${enrolledCourses.map(e=>`<article><div class="learning-course-icon">${symbol('menu_book')}</div><div><strong>${escapeHTML(cname(classroom(e.classId)?.courseId))}</strong><small>${escapeHTML(classroom(e.classId)?.name||'Turma')} · Frequência registrada: ${attendancePct(e.personId,e.classId)}%</small><div class="progress-track"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,attendancePct(e.personId,e.classId)))}%"></div></div></div>${status(completion(e.personId,e.classId)?'Concluído':'Em andamento')}</article>`).join('')||empty('Você ainda não está inscrito em uma turma.')}</div></section><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">PARA VOCÊ</p><h2>Próximos passos</h2></div>${symbol('explore')}</div><p class="section-description">Encontre cursos ativos e consulte materiais liberados para suas turmas.</p><div class="insight-links">${dashboardLink('Explorar cursos','courses','search','Formações disponíveis')}${dashboardLink('Materiais de estudo','materials','folder_open','Consultar o que foi aprovado')}${dashboardLink('Meus certificados','certificates','workspace_premium','Verificar conclusões')}</div></section></div>`+
 (available.length?`<section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">EXPLORE</p><h2>Outras formações disponíveis</h2></div>${symbol('local_library')}</div><div class="dashboard-course-list">${available.slice(0,3).map(c=>`<div><div><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.modality)} · ${c.hours} horas · ${escapeHTML(c.languages)}</small></div>${dashboardLink('Conhecer','course-detail','arrow_forward').replace('data-view="course-detail"',`data-action="course-detail" data-id="${c.id}"`)}</div>`).join('')}</div></section>`:'') );
}
function leadershipDashboard(){
 const materials=db.materials.filter(m=>m.origin==='Tradicional'&&m.community===demoLeadershipCommunity);
 const related=db.consents.filter(c=>materials.some(m=>m.id===c.materialId));
 const pending=materials.filter(m=>!related.some(c=>c.materialId===m.id&&c.status==='Vigente'));
 return dashboardShell('REPRESENTAÇÃO COMUNITÁRIA','Saberes e consentimentos','Acompanhe as decisões sobre os materiais de saber tradicional vinculados à comunidade representada.',
 `<section class="community-hero">${symbol('diversity_3')}<div><p class="eyebrow">COMUNIDADE REPRESENTADA</p><h2>${escapeHTML(demoLeadershipCommunity)}</h2><p>A publicação de saberes tradicionais depende de autorização comunitária.</p></div></section><div class="insight-metrics three">${metric('Materiais tradicionais',materials.length,'auto_stories','Desta comunidade')}${metric('Consentimentos vigentes',related.filter(c=>c.status==='Vigente').length,'verified_user','Autorizações em vigor')}${metric('Sem consentimento vigente',pending.length,'gpp_maybe','Exigem atenção')}</div>`,
 `<div class="insight-grid"><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">PROTEÇÃO COMUNITÁRIA</p><h2>Materiais da comunidade</h2></div>${symbol('shield')}</div><div class="activity-list">${materials.map(m=>`<div>${symbol('description')}<div><strong>${escapeHTML(m.title)}</strong><small>${escapeHTML(cname(m.courseId))} · ${escapeHTML(db.consents.find(c=>c.id===m.consentId)?.status||'Sem consentimento vigente')}</small></div></div>`).join('')||empty('Ainda não há materiais tradicionais desta comunidade.')}</div></section><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">DECISÕES DA COMUNIDADE</p><h2>Consentimento</h2></div>${symbol('verified_user')}</div><p class="section-description">Registre uma autorização após a deliberação comunitária ou revogue um consentimento existente.</p><div class="insight-links">${dashboardLink('Gerenciar consentimentos','consents','verified_user','Registrar ou revogar decisões')}${dashboardLink('Consultar materiais','materials','folder_open','Ver situações e autorizações')}</div><p class="dashboard-note">A revogação bloqueia novos acessos no servidor. Dispositivos offline recebem a atualização na sincronização.</p></section></div>`);
}
function administratorDashboard(){
 const pending=db.syncQueue.filter(q=>q.status!=='Sincronizado (simulado)').length;
 return dashboardShell('ADMINISTRAÇÃO DO SISTID','Visão técnica do módulo','Consulte o estado desta simulação e configure a sua aparência. Contas e permissões são administradas pelo Módulo 1.',
 `<div class="insight-metrics three">${metric('Módulo', '03','settings_suggest','Formação')}${metric('Conectividade',online?'Conectado':'Offline','wifi','Estado simulado')}${metric('Registros pendentes',pending,'sync_problem','Fila offline local')}</div>`,
 `<div class="insight-grid"><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">ESTADO DO AMBIENTE</p><h2>Serviços da simulação</h2></div>${symbol('dns')}</div><div class="system-status"><div><span>Interface do Módulo 3</span>${status('Disponível')}</div><div><span>Fila de sincronização</span><strong>${pending} pendente(s)</strong></div><div><span>Autenticação e usuários</span><strong>Módulo 1 (não integrado)</strong></div><div><span>Serviços externos</span><strong>Não conectados</strong></div></div></section><section class="panel insight-panel"><div class="insight-title"><div><p class="eyebrow">APARÊNCIA</p><h2>Seu espaço de trabalho</h2></div>${symbol('palette')}</div><p class="section-description">Alterne entre os temas claro e noturno na área de Personalização.</p><div class="insight-links">${dashboardLink('Abrir Personalização','personalization','dark_mode','Tema da interface')}${dashboardLink('Sincronização offline','sync','sync','Ver registros locais')}</div></section></div>`);
}
function personalizationPage(){return heading('ADMINISTRAÇÃO DO SISTEMA','Personalização','Configure a aparência da interface nesta simulação.')+`<section class="panel insight-panel personalization-panel"><div class="insight-title"><div><p class="eyebrow">APARÊNCIA</p><h2>Modo noturno</h2></div>${symbol('dark_mode')}</div><label for="themeSwitch" class="theme-option"><span class="theme-option-icon">${symbol('contrast')}</span><span class="theme-option-copy"><strong>Ativar modo noturno</strong><small>Usar cores escuras na área de conteúdo, mantendo a estrutura institucional.</small></span><input type="checkbox" id="themeSwitch" role="switch" ${darkMode?'checked':''}><span class="theme-switch-track" aria-hidden="true"></span></label></section>`;}
function roleDashboard(){return role==='gestor'?gestorDashboard():role==='facilitador'?facilitatorDashboard():role==='participante'?participantDashboard():role==='lideranca'?leadershipDashboard():administratorDashboard();}
const viewIcons={dashboard:'dashboard',courses:'menu_book',trails:'route',materials:'folder_open',consents:'verified_user',classes:'groups',enrollments:'how_to_reg',attendance:'fact_check',assessments:'assignment',journeys:'timeline',certificates:'workspace_premium',reports:'bar_chart',notifications:'notifications',sync:'sync',personalization:'palette'};
function participantJourney(){return table(['Curso','Frequência','Avaliação','Situação'],visibleEnrollments().filter(e=>e.status==='Inscrito').map(e=>row(escapeHTML(cname(classroom(e.classId)?.courseId)),attendancePct(e.personId,e.classId)+'%',escapeHTML(evaluationStatus(e.personId,e.classId)),status(completion(e.personId,e.classId)?'Concluído':'Em andamento'))));}
function participantPage(){switch(view){case 'dashboard':return roleDashboard();case 'courses':return heading('CATÁLOGO','Cursos disponíveis','Apenas formações ativas e demonstrativamente acessíveis.')+`<div class="courses-grid">${visibleCourses().map(courseCard).join('')||empty('Nenhum curso disponível.')}</div>`;case 'course-detail':{const c=course(render.detailId);if(!c||c.status!=='Ativo')return empty('Curso indisponível para este perfil.');const my=db.enrollments.find(e=>e.personId===demoPersonId&&classroom(e.classId)?.courseId===c.id&&e.status==='Inscrito');const t=db.classes.find(t=>t.courseId===c.id&&countEnrolled(t.id)<t.capacity);return heading('FORMAÇÃO',c.name,c.description)+panel('Informações',`<p>${escapeHTML(c.objectives)}</p><p><strong>Carga horária:</strong> ${c.hours}h · <strong>Idioma:</strong> ${escapeHTML(c.languages)}</p><p><strong>Território:</strong> ${escapeHTML(c.territories)}</p><p><strong>Inscrição:</strong> ${my?'Inscrito':t?'Turma com vagas':'Sem vagas no momento'}</p>${!my&&t&&c.autoEnrollment===true?btn('self-enroll','Inscrever-me nesta turma','primary-button',`data-id="${t.id}"`):''}`);}case 'trails':return m3TrailsPage();case 'materials':return heading('REPOSITÓRIO','Materiais didáticos','Somente materiais aprovados e com consentimento vigente, quando necessário.')+panel('Disponíveis',table(['Material','Curso','Tipo','Ação'],visibleMaterials().map(m=>row(escapeHTML(m.title),escapeHTML(cname(m.courseId)),escapeHTML(m.type),btn('download-material','Uso offline','table-action',`data-id="${m.id}"`)))));case 'enrollments':return heading('MINHAS TURMAS','Inscrições','Consulte seu histórico de inscrições.')+panel('Meus registros',table(['Curso','Turma','Situação','Ação'],visibleEnrollments().map(e=>row(escapeHTML(cname(classroom(e.classId)?.courseId)),escapeHTML(classroom(e.classId)?.name),status(e.status),e.status==='Inscrito'?btn('cancel-enrollment','Cancelar','table-action',`data-id="${e.id}"`):'—'))));case 'journeys':return heading('ACOMPANHAMENTO','Meu percurso formativo','Frequência, avaliações e conclusão das suas formações.')+panel('Meu progresso',participantJourney());case 'certificates':{const ready=visibleEnrollments().filter(e=>e.status==='Inscrito'&&completion(e.personId,e.classId));return heading('CONCLUSÃO','Meus certificados','Prévia demonstrativa sem validade institucional.')+panel('Elegíveis',table(['Curso','Carga horária','Ação'],ready.map(e=>row(escapeHTML(cname(classroom(e.classId)?.courseId)),course(classroom(e.classId)?.courseId)?.hours+'h',btn('show-certificate','Visualizar','table-action',`data-id="${e.id}"`)))));}case 'notifications':return roleNotificationPage();case 'sync':return syncPage();default:return roleDashboard();}}
function roleNotificationPage(){return heading('COMUNICAÇÃO','Notificações','Avisos do ambiente demonstrativo.')+panel('Notificações',visibleNotifications().map(n=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.body)}</p></div>${n.read?'Lida':btn('read-notification','Marcar como lida','secondary-button',`data-id="${n.id}"`)}</article>`).join('')||empty('Nenhum aviso.'));}
function leaderPage(){if(view==='dashboard')return roleDashboard();if(view==='notifications')return roleNotificationPage();if(view==='materials')return heading('SABER TRADICIONAL','Materiais comunitários','Acompanhe pedidos e o estado do consentimento.')+panel('Materiais tradicionais',table(['Material','Curso','Situação','Consentimento'],communityMaterials().map(m=>row(escapeHTML(m.title),escapeHTML(cname(m.courseId)),status(m.status),status(db.consents.find(c=>c.id===m.consentId)?.status||'Pendente')))));if(view==='consents')return consentsPage();return roleDashboard();}
function adminPage(){if(view==='dashboard')return roleDashboard();if(view==='notifications')return roleNotificationPage();if(view==='sync')return syncPage();if(view==='personalization')return personalizationPage();return roleDashboard();}
function filterActions(){document.querySelectorAll('#sistid-content [data-action]').forEach(b=>{if(!canAction(b.dataset.action)){b.remove();}});}
function syncSidebar(){window.SISTID_ESTRUTURA.sync(role,view,labels[view]||'Detalhes do curso',visibleNotifications().some(n=>!n.read));}
function updateProfile(){syncSidebar();}
function setRole(next){if(!roles[next])return;const changed=role!==next||view!=='dashboard';role=next;view='dashboard';render.detailId=null;filter='todos';query='';if(changed)rememberNavigation();render();closeSidebar();toast('Perfil de '+roles[role].name+' selecionado.');}
function closeSidebar(){window.SISTID_ESTRUTURA.closeMobile();}

const labels={dashboard:'Visão geral',courses:'Cursos',trails:'Trilhas formativas',materials:'Materiais didáticos',consents:'Consentimento comunitário',classes:'Turmas e encontros',enrollments:'Inscrições',attendance:'Frequência',assessments:'Avaliações',journeys:'Percursos formativos',certificates:'Certificados',reports:'Relatórios',notifications:'Notificações',sync:'Sincronização offline',personalization:'Personalização'};
const get=(key,id)=>db[key].find(x=>x.id===Number(id));
const course=id=>get('courses',id),person=id=>get('people',id),classroom=id=>get('classes',id);
const fullName=id=>person(id)?.name||'Participante';
const cname=id=>course(id)?.name||'Curso não identificado';
const date=v=>v?new Date(`${v}T12:00:00`).toLocaleDateString('pt-BR'):'—';
const nextId=key=>Math.max(0,...db[key].map(x=>Number(x.id)||0))+1;
const countEnrolled=id=>db.enrollments.filter(e=>e.classId===id&&e.status==='Inscrito').length;
const enrolled=(personId,classId)=>db.enrollments.some(e=>e.personId===personId&&e.classId===classId&&e.status==='Inscrito');
const status=(text)=>`<span class="status ${/aprovad|ativo|inscrito|validada|conclu/i.test(text)?'live':/revisão|pendente|rascunho/i.test(text)?'review':/revogad|rejeitad|cancelad/i.test(text)?'rejected':'closed'}">${escapeHTML(text)}</span>`;
const actionIcons={'new-course':'add','new-trail':'add','new-material':'add','new-class':'add','new-meeting':'add','new-enrollment':'person_add','new-attendance':'playlist_add_check','new-assessment':'edit_note','new-consent':'verified_user','go-courses':'arrow_forward','go-materials':'arrow_forward','go-consents':'arrow_forward','course-detail':'open_in_new','edit-course':'edit','set-course-status':'published_with_changes','review-material':'rate_review','download-material':'download_for_offline','show-certificate':'workspace_premium','cancel-enrollment':'cancel','revoke-consent':'block','edit-attendance':'edit','edit-assessment':'edit','read-notification':'done','toggle-connection':'wifi','sync-now':'sync','preview-report':'visibility','export-csv':'download','print-report':'print','self-enroll':'how_to_reg'};
const btn=(action,label,kind='primary-button',data='')=>`<button type="button" class="${kind}" data-action="${action}" ${data}>${actionIcons[action]?`<span class="material-symbols-rounded btn-symbol" aria-hidden="true">${actionIcons[action]}</span>`:''}${String(label).replace(/^[＋+↗→←]\s*/, '')}</button>`;
const heading=(eyebrow,title,desc,action='')=>`<div class="welcome-row"><div><p class="eyebrow">${eyebrow}</p><h1>${escapeHTML(title)}</h1><p class="subheading">${desc}</p></div>${action}</div>`;
const panel=(title,content,extra='')=>`<section class="panel"><div class="panel-heading"><h2>${title}</h2>${extra}</div>${content}</section>`;
const empty=text=>`<div class="empty-state">${text}</div>`;
const table=(heads,rows)=>`<div class="table-wrap"><table class="data-table"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${heads.length}">Nenhum registro encontrado.</td></tr>`}</tbody></table></div>`;
const row=(...cells)=>`<tr>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`;
function toast(text){const t=$('#toast');t.replaceChildren();const head=document.createElement('div');head.className='toast-heading';const title=document.createElement('strong');title.textContent='Informação';const close=document.createElement('button');close.type='button';close.setAttribute('aria-label','Fechar notificação');close.className='material-symbols-rounded';close.textContent='close';close.onclick=()=>{clearTimeout(toast.timer);t.classList.remove('show');};head.append(title,close);const body=document.createElement('div');body.textContent=text;t.append(head,body);t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),4000);}
function log(action,detail){db.audit.unshift({date:new Date().toLocaleString('pt-BR'),action,detail});}
function notify(title,body,context={}){db.notifications.unshift({id:nextId('notifications'),title,body,read:false,...context,createdAt:today()});}
function record(action,detail,offlineAllowed=false){log(action,detail);if(!online&&offlineAllowed){db.syncQueue.push({id:nextId('syncQueue'),action,detail,time:new Date().toLocaleString('pt-BR'),status:'Pendente'});toast('Registro salvo nesta sessão, aguardando sincronização demonstrativa.');}else toast(detail);}
function options(items,selected='',placeholder='Selecione') {return `<option value="">${placeholder}</option>`+items.map(x=>`<option value="${escapeHTML(x.value)}" ${String(x.value)===String(selected)?'selected':''}>${escapeHTML(x.label)}</option>`).join('');}
const courseOpts=(onlyActive=false)=>options(db.courses.filter(c=>!onlyActive||c.status==='Ativo').map(c=>({value:c.id,label:c.name})));
const classOpts=()=>options(db.classes.map(c=>({value:c.id,label:`${c.name} · ${cname(c.courseId)}`})));
const personOpts=()=>options(db.people.map(p=>({value:p.id,label:p.name})));
function input(name,label,type='text',value='',required=false,extra=''){const ph=type==='text'?`placeholder="${escapeHTML(label.replace(/\s*\(.*\)/,''))}"`:'';return `<label for="field-${name}">${label}${required?' *':''}</label><input id="field-${name}" name="${name}" type="${type}" value="${escapeHTML(value)}" ${ph} ${required?'required':''} ${extra}>`;}
function select(name,label,items,selected='',required=true){return `<label for="field-${name}">${label}</label><select id="field-${name}" name="${name}" ${required?'required':''}>${options(items.map(x=>typeof x==='string'?{value:x,label:x}:x),selected)}</select>`;}
function area(name,label,value=''){return `<label for="field-${name}">${label}</label><textarea id="field-${name}" name="${name}" rows="3" placeholder="Descreva ${escapeHTML(label.toLowerCase())} de forma clara">${escapeHTML(value)}</textarea>`;}

const hint=text=>`<p class="field-help">${text}</p>`;
const section=(title,subtitle,fields)=>`<section class="form-section"><div class="form-section-head"><h3>${title}</h3><p>${subtitle}</p></div>${fields}</section>`;
const dual=(a,b)=>`<div class="form-two-cols"><div>${a}</div><div>${b}</div></div>`;
const trailSelect=(name,label,selected=[])=>`<fieldset class="choice-group"><legend>${label}</legend>${db.courses.map(c=>`<label class="choice-item"><input type="checkbox" name="${name}" value="${c.id}" ${selected.includes(c.id)?'checked':''}><span>${escapeHTML(c.name)}</span></label>`).join('')}</fieldset>`;
const fileDrop=(label='Arquivo',name='materialFile',required=true,accept='.pdf,.mp4,.mp3,.ogg,.jpg,.jpeg,.png')=>`<div class="upload-block"><label class="upload-label" for="field-${name}">${label}${required?' *':''}</label><div class="file-drop" data-filedrop="${name}" tabindex="0" role="button" aria-label="Selecionar arquivo do computador"><span class="material-symbols-rounded upload-symbol" aria-hidden="true">upload_file</span><strong>Arraste o documento aqui</strong><span>ou <u>selecione do computador</u></span><small>PDF, MP4, MP3, OGG, JPG ou PNG · arquivo utilizado somente nesta sessão demonstrativa</small><span class="file-selected" data-selected="${name}" aria-live="polite">Nenhum arquivo selecionado</span></div><input class="file-native" id="field-${name}" name="${name}" type="file" accept="${accept}"></div>`;
const enrollmentPeople=(classId)=>db.enrollments.filter(e=>e.classId===Number(classId)&&e.status==='Inscrito').map(e=>person(e.personId)).filter(Boolean);
function attachModalInteractions(){
 const root=$('#modalFields');
 root.querySelectorAll('[data-filedrop]').forEach(drop=>{
  const file=root.querySelector(`[name="${drop.dataset.filedrop}"]`);
  if(!file)return;
  const update=()=>{const target=root.querySelector(`[data-selected="${drop.dataset.filedrop}"]`);if(target)target.textContent=file.files?.[0]?`${file.files[0].name} · ${(file.files[0].size/1024).toFixed(1)} KB`:'Nenhum arquivo selecionado';};
  drop.addEventListener('click',()=>file.click());drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click();}});
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragging');});drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');if(e.dataTransfer.files.length){file.files=e.dataTransfer.files;update();}});file.addEventListener('change',update);
 });
 root.querySelectorAll('[data-conditional]').forEach(el=>el.addEventListener('change',()=>refreshConditional(el.dataset.conditional)));
 if(root.querySelector('#attendanceCourse')){for(const id of ['attendanceTrail','attendanceCourse','attendanceClass','attendanceMeeting'])root.querySelector('#'+id)?.addEventListener('change',()=>refreshAttendanceForm(id));refreshAttendanceForm();}
 if(root.querySelector('#assessmentClass')){root.querySelector('#assessmentClass').addEventListener('change',refreshAssessmentPeople);refreshAssessmentPeople();}
 if(root.querySelector('#enrollCourse')){root.querySelector('#field-trailId')?.addEventListener('change',refreshEnrollmentCourses);root.querySelector('#enrollCourse').addEventListener('change',refreshEnrollmentClasses);refreshEnrollmentClasses();}
 if(root.querySelector('#field-origin')){root.querySelector('#field-origin').addEventListener('change',()=>refreshConditional('origin'));refreshConditional('origin');}
 if(root.querySelector('#trailDependencies'))root.querySelector('#trailDependencies').addEventListener('change',()=>{});
}
function refreshConditional(name){const el=$(`#field-${name}`);if(!el)return;$$(`[data-show-if="${name}"]`,$('#modalFields')).forEach(target=>{target.hidden=el.value!==target.dataset.equals;});}
function refreshAttendanceForm(changed=''){
 const trail=$('#attendanceTrail'),courseSel=$('#attendanceCourse'),classSel=$('#attendanceClass'),meetingSel=$('#attendanceMeeting'),list=$('#attendanceRoster');
 if(!courseSel||!classSel||!meetingSel||!list)return;
 const oldCourse=courseSel.value,oldClass=classSel.value,oldMeeting=meetingSel.value;
 const t=trail?.value?db.trails.find(x=>x.id===Number(trail.value)):null;
 const valid=t?[...t.required,...t.optional]:null;
 const scopedClasses=role==='facilitador'?facilitatorClasses():db.classes;const scopedCourseIds=new Set(scopedClasses.map(c=>c.courseId));const courses=db.courses.filter(c=>(role!=='facilitador'||scopedCourseIds.has(c.id))&&(!valid||valid.includes(c.id)));
 if(changed===''||changed==='attendanceTrail'){
  courseSel.innerHTML=options(courses.map(c=>({value:c.id,label:c.name})),'','Selecione primeiro um curso');
 }else if(!courses.some(c=>String(c.id)===oldCourse)){
  courseSel.innerHTML=options(courses.map(c=>({value:c.id,label:c.name})),'','Selecione primeiro um curso');
 }
 const selectedCourse=Number(courseSel.value);
 if(changed===''||['attendanceTrail','attendanceCourse'].includes(changed)){
  classSel.innerHTML=options(scopedClasses.filter(c=>selectedCourse&&c.courseId===selectedCourse).map(c=>({value:c.id,label:c.name})),'','Selecione a turma');
  meetingSel.innerHTML=options([],'','Selecione o encontro');
 }else if(!selectedCourse||!scopedClasses.some(c=>c.id===Number(classSel.value)&&c.courseId===selectedCourse)){
  classSel.innerHTML=options([],'','Selecione a turma');meetingSel.innerHTML=options([],'','Selecione o encontro');
 }
 const selectedClass=classroom(classSel.value);
 if(changed==='attendanceClass')meetingSel.innerHTML=options((selectedClass?.meetings||[]).map(m=>({value:m.id,label:`${date(m.date)} · ${m.topic}`})),'','Selecione o encontro');
 const meetingId=Number(meetingSel.value);
 const complete=selectedCourse&&selectedClass?.courseId===selectedCourse&&selectedClass.meetings.some(m=>m.id===meetingId);
 const attendees=complete?enrollmentPeople(selectedClass.id):[];
 if(!complete){list.innerHTML='<div class="empty-roster">Selecione o curso, a turma e o encontro para exibir a lista de participantes.</div>';return;}
 if(!attendees.length){list.innerHTML='<div class="empty-roster">Não há participantes inscritos nesta turma.</div>';return;}
 list.innerHTML=`<div class="roster-top"><strong>${attendees.length} participante(s) inscrito(s)</strong><span>Lista do encontro selecionado</span></div><div class="roster-list">${attendees.map((p,i)=>{
  const previous=db.attendance.find(a=>a.meetingId===meetingId&&a.personId===p.id);
  return `<div class="roster-row" data-person="${p.id}"><div class="roster-identity"><span class="roster-number">${i+1}</span><strong>${escapeHTML(p.name)}</strong><small>${previous?'Registro existente · correção exige justificativa':'Registro pendente'}</small></div><select class="roster-status" name="presence_${p.id}" aria-label="Presença de ${escapeHTML(p.name)}" required><option value="">Selecione a situação</option><option value="true" ${previous?.present===true?'selected':''}>Presente</option><option value="false" ${previous?.present===false?'selected':''}>Ausente</option></select><input name="reason_${p.id}" aria-label="Justificativa de ${escapeHTML(p.name)}" placeholder="Justificativa ou observação" value="${escapeHTML(previous?.reason||'')}"></div>`;
 }).join('')}</div>`;
}

function refreshAssessmentPeople(){const sel=$('#assessmentClass'),people=$('#assessmentPerson');if(!sel||!people)return;const prev=people.value;people.innerHTML=options(enrollmentPeople(sel.value).map(p=>({value:p.id,label:p.name})),prev,'Selecione um participante inscrito');}
function refreshEnrollmentCourses(){const trailId=Number($('#field-trailId')?.value),t=db.trails.find(x=>x.id===trailId),ids=t?[...t.required,...t.optional]:null;const active=db.courses.filter(c=>c.status==='Ativo'&&(!ids||ids.includes(c.id)));$('#enrollCourse').innerHTML=options(active.map(c=>({value:c.id,label:c.name})),'','Selecione um curso');refreshEnrollmentClasses();}
function refreshEnrollmentClasses(){const sel=$('#enrollCourse'),classes=$('#enrollClass');if(!sel||!classes)return;const available=role==='facilitador'?facilitatorClasses():db.classes;classes.innerHTML=options(available.filter(c=>c.courseId===Number(sel.value)&&course(c.courseId)?.status==='Ativo').map(c=>({value:c.id,label:`${c.name} · ${countEnrolled(c.id)}/${c.capacity} inscrições`})),'','Selecione uma turma');}

function openModal(title,intro,fields,handler,button='Salvar',eyebrow='REGISTRO'){$('.modal').classList.toggle('modal-wide',title.includes('frequência')||title.includes('trilha'));$('#modalTitle').textContent=title;$('#modalIntro').textContent=intro;$('#modalEyebrow').textContent=eyebrow;$('#modalFields').innerHTML=fields;$('#modalSubmit').textContent=button;modalHandler=handler;modalReturnFocus=document.activeElement;$('#dynamicForm').reset();attachModalInteractions();modalDirty=false;$('#sistid-shell').inert=true;$('#modalBackdrop').hidden=false;$('#modalBackdrop').classList.add('open');($('#modalFields input, #modalFields select, #modalFields textarea')||$('#modalClose')).focus();}
let modalDirty=false;function requestModalClose(){if(!modalDirty||confirm('Descartar as alterações? As informações não salvas serão perdidas.'))closeModal();}function closeModal(){modalDirty=false;$('#sistid-shell').inert=false;$('#modalBackdrop').classList.remove('open');$('#modalBackdrop').hidden=true;modalHandler=null;modalReturnFocus?.focus();}
function selectCourse(id){return `<option value="${id}">${escapeHTML(cname(id))}</option>`;}
function courseCard(c){const classes=db.classes.filter(t=>t.courseId===c.id);const total=role==='participante'?visibleEnrollments().filter(e=>e.status==='Inscrito'&&classes.some(t=>t.id===e.classId)).length:classes.reduce((n,t)=>n+countEnrolled(t.id),0);return `<article class="course-card"><div class="course-cover ${c.id%3===2?'gold':c.id%3===0?'cream':''}"><div class="cover-pattern"></div><span class="cover-label">FORMAÇÃO · ${escapeHTML(c.modality)}</span></div><div class="course-body"><div class="course-meta"><span class="course-area">${escapeHTML(c.area||'Formação')}</span>${status(c.status)}</div><h3>${escapeHTML(c.name)}</h3><p class="course-description">${escapeHTML(c.description)}</p><div class="course-details"><div><div class="detail-label">Carga horária</div><div class="detail-value">${c.hours} h</div></div><div><div class="detail-label">${role==='participante'?'Turmas / minhas inscrições':'Turmas / inscritos'}</div><div class="detail-value">${classes.length} / ${total}</div></div></div><div class="course-footer"><span class="course-date">${escapeHTML(c.languages)}</span>${btn('course-detail','Ver curso →','course-open',`data-id="${c.id}"`)}</div></div></article>`;}
function attendancePct(personId,classId){const c=classroom(classId);if(!c||!c.meetings.length)return 0;const present=c.meetings.filter(m=>db.attendance.some(a=>a.personId===personId&&a.meetingId===m.id&&a.present)).length;return Math.round(present/c.meetings.length*100);}
function evaluationStatus(personId,classId){const c=classroom(classId),co=course(c?.courseId);const a=db.assessments.filter(x=>x.personId===personId&&x.classId===classId&&x.status==='Validada');if(!a.length)return 'Pendente';const criterion=co?.evaluationCriterion||'Satisfatório';if(a.length>1&&!co?.compositionRule)return 'Regra de composição pendente';if(criterion==='Nota'){const numbers=a.map(x=>Number(String(x.result).replace(',','.')));if(numbers.some((n,i)=>!Number.isFinite(n)||String(a[i].result)==='Satisfatório'||String(a[i].result)==='Não satisfatório'))return 'Critério incompatível';const final=co.compositionRule==='Última avaliação'?numbers.at(-1):numbers.reduce((x,y)=>x+y,0)/numbers.length;return final>=6?'Satisfatório':'Não satisfatório';}if(a.some(x=>!['Satisfatório','Não satisfatório'].includes(x.result)))return 'Critério incompatível';return a.every(x=>x.result==='Satisfatório')?'Satisfatório':'Não satisfatório';}
function completion(personId,classId){const c=classroom(classId);return Boolean(c&&c.end<today()&&db.enrollments.some(e=>e.personId===personId&&e.classId===c.id&&e.status==='Inscrito')&&attendancePct(personId,classId)>=Number(course(c.courseId)?.attendanceMin??75)&&evaluationStatus(personId,classId)==='Satisfatório');}
function prerequisitesMet(personId,courseId,trailId=null){const trail=trailId?db.trails.find(t=>t.id===Number(trailId)):null;if(trailId&&(!trail||![...trail.required,...trail.optional].includes(Number(courseId))))return false;const required=trail?.prerequisites?.[String(courseId)]||[];return required.every(cid=>db.enrollments.some(e=>e.personId===personId&&classroom(e.classId)?.courseId===cid&&completion(personId,e.classId)));}
function dashboard(){return gestorDashboard();}
function courseCards(){const list=db.courses.filter(c=>(filter==='todos'||c.status===filter)&&`${c.name} ${c.description}`.toLowerCase().includes(query.toLowerCase()));return list.length?list.map(courseCard).join(''):empty('Nenhum curso encontrado.');}
function coursesPage(){return heading('GESTÃO DE CURSOS','Cursos','Cadastre cursos, revise informações e controle o ciclo de vida.',btn('new-course','＋ Cadastrar curso'))+`<div class="courses-grid">${db.courses.map(courseCard).join('')}</div>`;}
function detailPage(id){const c=course(id);if(!c)return empty('Curso não encontrado.');const possible=c.status==='Rascunho'?['Em revisão']:c.status==='Em revisão'?['Rascunho','Ativo']:c.status==='Ativo'?['Encerrado']:[];return heading('CURSO',c.name,c.description,btn('go-courses','← Voltar','secondary-button'))+panel('Dados do curso',`<div class="rule-grid"><div><strong>Objetivos</strong><p>${escapeHTML(c.objectives)}</p></div><div><strong>Carga horária / modalidade</strong><p>${c.hours} h · ${escapeHTML(c.modality)}</p></div><div><strong>Idiomas e territórios</strong><p>${escapeHTML(c.languages)} · ${escapeHTML(c.territories)}</p></div><div><strong>Público-alvo</strong><p>${escapeHTML(c.audience)}</p></div><div><strong>Frequência mínima</strong><p>${c.attendanceMin}%</p></div><div><strong>Situação</strong><p>${status(c.status)}</p></div></div><div class="inline-actions">${btn('edit-course','Editar curso','secondary-button',`data-id="${id}"`)}${possible.map(s=>btn('set-course-status',`Alterar para ${s}`,'secondary-button',`data-id="${id}" data-status="${s}"`)).join('')}</div>`);}
function trailsPage(){return m3TrailsPage();}
function materialsPage(){return heading('REPOSITÓRIO PEDAGÓGICO','Materiais didáticos','Cadastre materiais, registre sua origem e acompanhe a aprovação.',btn('new-material','＋ Cadastrar material'))+panel('Materiais cadastrados',table(['Material','Curso','Origem','Tipo','Situação','Ações'],db.materials.map(m=>row(`<strong>${escapeHTML(m.title)}</strong><div class="table-sub">${escapeHTML(m.description)}</div>${m.fileName?`<div class="table-sub">Arquivo selecionado: ${escapeHTML(m.fileName)}</div>`:''}`,escapeHTML(cname(m.courseId)),escapeHTML(m.origin),escapeHTML(m.type),status(m.status),`${m.status==='Pendente'?btn('review-material','Analisar','table-action',`data-id="${m.id}"`):''} ${m.status==='Aprovado'?btn('download-material','Uso offline','table-action',`data-id="${m.id}"`):''}`))))+`<p class="table-note">Uploads, downloads, aprovação institucional e remoção de cópias externas não são realizados por este protótipo.</p>`;}
function consentsPage(){const records=role==='lideranca'?communityConsents():db.consents;return heading('PROTEÇÃO DOS SABERES','Consentimento comunitário','Registre autorizações e revogações para materiais de origem tradicional.',role==='lideranca'?btn('new-consent','＋ Registrar consentimento'):'')+panel('Registros de consentimento',table(['Material','Representante','Data','Forma','Situação','Ação'],records.map(c=>row(escapeHTML(get('materials',c.materialId)?.title),escapeHTML(c.leader),date(c.date),escapeHTML(c.method),status(c.status),c.status==='Vigente'?btn('revoke-consent','Revogar','table-action',`data-id="${c.id}"`):'—'))))+`<p class="table-note">A revogação impede novas disponibilizações nesta sessão. Dispositivos externos só poderiam receber a restrição após uma sincronização real.</p>`;}
function classesPage(){const records=role==='facilitador'?facilitatorClasses():db.classes;return heading('OFERTA FORMATIVA','Turmas e encontros','Cadastre turmas de cursos ativos e organize encontros.',role==='gestor'?btn('new-class','＋ Cadastrar turma'):'')+`<div class="record-list">${records.map(c=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(c.name)}</h3><p>${escapeHTML(cname(c.courseId))}</p><p>${escapeHTML(c.location)} · ${date(c.start)} a ${date(c.end)}</p><p>Facilitador: ${escapeHTML(c.facilitator)} · Vagas: ${countEnrolled(c.id)}/${c.capacity}</p><p>Encontros: ${c.meetings.map(m=>`${date(m.date)} — ${escapeHTML(m.topic)}`).join(' · ')||'Nenhum'}</p></div>${btn('new-meeting','＋ Encontro','secondary-button',`data-id="${c.id}"`)}</article>`).join('')||empty('Nenhuma turma.')}</div>`;}
function enrollmentsPage(){const records=role==='facilitador'?facilitatorEnrollments():db.enrollments;return heading('PARTICIPAÇÃO','Inscrições','Inscreva participantes respeitando vagas e pré-requisitos.',btn('new-enrollment','＋ Inscrever participante'))+panel('Inscrições registradas',table(['Participante','Turma','Curso','Situação','Ação'],records.map(e=>row(escapeHTML(fullName(e.personId)),escapeHTML(classroom(e.classId)?.name),escapeHTML(cname(classroom(e.classId)?.courseId)),status(e.status),e.status==='Inscrito'?btn('cancel-enrollment','Cancelar inscrição','table-action',`data-id="${e.id}"`):'Histórico preservado'))));}
function attendancePage(){const allowed=role==='facilitador'?facilitatorClassIds():null;const meetings=db.classes.filter(c=>!allowed||allowed.has(c.id)).flatMap(c=>c.meetings.map(m=>({...m,classId:c.id})));const records=db.attendance.filter(a=>meetings.some(m=>m.id===a.meetingId));return heading('REGISTRO PEDAGÓGICO','Frequência','Registre presença ou ausência por encontro e preserve correções.',btn('new-attendance','＋ Registrar frequência'))+panel('Registros de presença',table(['Participante','Turma / encontro','Situação','Justificativa','Origem','Ação'],records.map(a=>{const m=meetings.find(m=>m.id===a.meetingId);return row(escapeHTML(fullName(a.personId)),escapeHTML(`${classroom(m?.classId)?.name||'Turma'} · ${m?.topic||'Encontro'}`),status(a.present?'Presente':'Ausente'),escapeHTML(a.reason||'—'),escapeHTML(a.source),btn('edit-attendance','Corrigir','table-action',`data-id="${a.id}"`));})))+`<p class="table-note">Correções anteriores são preservadas no histórico demonstrativo do registro.</p>`;}
function assessmentsPage(){const records=db.assessments.filter(a=>role!=='facilitador'||facilitatorClassIds().has(a.classId));return heading('APRENDIZAGEM','Avaliações','Registre avaliações orais, práticas, provas, coletivas e autoavaliações.',btn('new-assessment','＋ Registrar avaliação'))+panel('Avaliações registradas',table(['Participante','Turma','Avaliação','Resultado','Situação','Ação'],records.map(a=>row(escapeHTML(fullName(a.personId)),escapeHTML(classroom(a.classId)?.name),escapeHTML(`${a.title} · ${a.type}`),escapeHTML(a.result),status(a.status),btn('edit-assessment','Corrigir','table-action',`data-id="${a.id}"`)))))+`<p class="table-note">No protótipo, cada avaliação validada deve atender ao critério de resultado satisfatório ou nota mínima 6,0 para conclusão. Critérios mais específicos dependem da configuração pedagógica do curso.</p>`;}
function journeysPage(){const records=db.enrollments.filter(e=>e.status==='Inscrito'&&(role!=='facilitador'||facilitatorClassIds().has(e.classId)));const peopleInScope=role==='facilitador'?new Set(records.map(e=>e.personId)):new Set(db.people.map(p=>p.id));return heading('ACOMPANHAMENTO','Percursos formativos','Consulte frequência, avaliação e situação dos participantes.')+panel('Percursos por turma',table(['Participante','Curso / turma','Frequência','Avaliação','Situação'],records.map(e=>{const c=classroom(e.classId),pct=attendancePct(e.personId,e.classId);return row(escapeHTML(fullName(e.personId)),escapeHTML(cname(c.courseId)),`${pct}%`,escapeHTML(evaluationStatus(e.personId,e.classId)),status(completion(e.personId,e.classId)?'Concluído':'Em andamento'));})))+panel('Trilhas',table(['Trilha','Participante','Progresso'],db.trails.flatMap(t=>db.people.filter(p=>peopleInScope.has(p.id)).map(p=>{const completed=t.required.filter(cid=>db.enrollments.some(e=>e.personId===p.id&&classroom(e.classId)?.courseId===cid&&completion(p.id,e.classId))).length;return row(escapeHTML(t.name),escapeHTML(p.name),`${completed}/${t.required.length} cursos obrigatórios`);})))) ;}
function certificateCode(personId,classId){return `SISTID-M3-${String(personId).padStart(3,'0')}-${String(classId).padStart(3,'0')}`;}
function certificatesPage(){const ready=db.enrollments.filter(e=>e.status==='Inscrito'&&completion(e.personId,e.classId));return heading('CONCLUSÃO','Certificados','Consulte elegibilidade e gere comprovantes demonstrativos.')+panel('Participantes elegíveis',table(['Participante','Curso','Carga horária','Código','Ação'],ready.map(e=>row(escapeHTML(fullName(e.personId)),escapeHTML(cname(classroom(e.classId).courseId)),`${course(classroom(e.classId).courseId).hours} h`,certificateCode(e.personId,e.classId),btn('show-certificate','Visualizar certificado','table-action',`data-id="${e.id}"`)))))+`<p class="table-note">Os comprovantes desta página não têm validade institucional. QR Code, validação pública e envio ao Módulo 7 dependem de serviços reais.</p>`;}
function reportsPage(){const active=db.enrollments.filter(e=>e.status==='Inscrito');return heading('INDICADORES','Relatórios','Visualize inscrições, conclusão, frequência e materiais por origem.')+`<div class="stats-grid">${[['Inscrições ativas',active.length],['Conclusões',active.filter(e=>completion(e.personId,e.classId)).length],['Certificados elegíveis',active.filter(e=>completion(e.personId,e.classId)).length],['Materiais tradicionais',db.materials.filter(m=>m.origin==='Tradicional').length]].map(([k,v])=>`<article class="stat-card"><div class="stat-top">${k}</div><div class="stat-number">${v}</div></article>`).join('')}</div>`+panel('Exportação demonstrativa',`<p class="section-description">Selecione um curso para preparar os dados de acompanhamento.</p><label class="form-label" for="reportCourse">Curso</label><select class="field-select" id="reportCourse">${courseOpts()}</select><div class="inline-actions">${btn('preview-report','Gerar prévia')}${btn('export-csv','Exportar CSV','secondary-button')}${btn('print-report','Imprimir / salvar PDF','secondary-button')}</div><div id="reportPreview" class="report-preview">Selecione um curso para visualizar a prévia.</div><p class="table-note">A exportação não transmite dados aos Módulos 5 ou 7.</p>`);}
function notificationsPage(){return heading('COMUNICAÇÃO','Notificações','Acompanhe avisos sobre cursos, inscrições e materiais.')+panel('Avisos do módulo',db.notifications.map(n=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(n.title)} ${n.read?'':'· Não lida'}</h3><p>${escapeHTML(n.body)}</p></div>${btn('read-notification','Marcar como lida','secondary-button',`data-id="${n.id}"`)}</article>`).join('')||empty('Nenhuma notificação.'))+`<p class="table-note">E-mails e notificações externas não são enviados nesta demonstração.</p>`;}
function syncPage(){return heading('OPERAÇÃO EM CAMPO','Sincronização offline','Demonstração de registros pendentes e resolução de conflitos.')+panel('Estado da conexão',`<p>Modo atual: <strong>${online?'Conectado (simulado)':'Offline (simulado)'}</strong></p><div class="inline-actions">${btn('toggle-connection',online?'Simular modo offline':'Simular conexão')}${btn('sync-now','Sincronizar registros','secondary-button')}</div><p class="table-note">Os dados ficam apenas na memória desta aba. Recarregar a página reinicia a demonstração; não há sincronização com servidor.</p>`)+panel('Fila de registros',table(['Operação','Detalhe','Data','Situação'],db.syncQueue.map(q=>row(escapeHTML(q.action),escapeHTML(q.detail),escapeHTML(q.time),status(q.status)))))+panel('Histórico de operações',table(['Data','Operação','Detalhe'],db.audit.slice(0,15).map(a=>row(escapeHTML(a.date),escapeHTML(a.action),escapeHTML(a.detail)))));}
function m3ScopedClasses(){return role==='facilitador'?facilitatorClasses():db.classes;}
function m3ScopedEnrollments(){return role==='participante'?visibleEnrollments():role==='facilitador'?facilitatorEnrollments():db.enrollments;}
function m3Active(){return m3ScopedEnrollments().filter(e=>e.status==='Inscrito');}
function m3Unique(arr){return [...new Set(arr)];}
function m3CourseEnrollments(id){return m3Active().filter(e=>classroom(e.classId)?.courseId===id);}
function m3Metrics(items){return `<section class="m3-metrics" aria-label="Indicadores da página">${items.map(([label,value,ico,note],i)=>`<article class="insight-metric ${i===0?'metric-black':i===1?'metric-yellow':''}"><div class="insight-metric-top">${symbol(ico)}<span>${escapeHTML(label)}</span></div><strong>${escapeHTML(value)}</strong><small>${escapeHTML(note||'')}</small></article>`).join('')}</section>`;}
function m3EnrollmentState(e){if(completion(e.personId,e.classId))return 'Concluído';const c=classroom(e.classId);return c?.end<today()?'Período encerrado · critérios pendentes':c?.start>today()?'Aguardando início':'Em andamento';}
function m3CourseUpdates(c,classes){const entries=classes.flatMap(t=>t.meetings.map(m=>({...m,className:t.name}))).sort((a,b)=>b.date.localeCompare(a.date));const last=entries.find(m=>m.date<=today()),next=entries.filter(m=>m.date>today()).at(-1);const mats=(role==='participante'?visibleMaterials():db.materials.filter(m=>m.status==='Aprovado')).filter(m=>m.courseId===c.id);const notices=visibleNotifications().filter(n=>n.courseId===c.id&&(role==='participante'?(n.personId===demoPersonId||(!n.personId&&mats.some(m=>m.id===n.materialId)&&n.title==='Decisão sobre material')):role==='facilitador'?classes.length>0&&(!n.classId||classes.some(t=>t.id===n.classId)):true)).slice(0,3);return `<div class="m3-updates"><h4>${symbol('notifications')} Atualizações e agenda</h4>${last?`<p><strong>Último encontro previsto no calendário:</strong> ${date(last.date)} · ${escapeHTML(last.topic)} · ${escapeHTML(last.className)}</p>`:''}${next?`<p><strong>Próximo encontro previsto:</strong> ${date(next.date)} · ${escapeHTML(next.topic)} · ${escapeHTML(next.className)}</p>`:''}${mats.length?`<p><strong>Materiais aprovados disponíveis:</strong> ${mats.map(m=>escapeHTML(m.title)).join('; ')}</p>`:''}${notices.length?`<div class="m3-course-news"><strong>Avisos recentes do curso</strong>${notices.map(n=>`<p>${n.createdAt?date(n.createdAt)+' · ':''}${escapeHTML(n.title)} — ${escapeHTML(n.body)}</p>`).join('')}</div>`:'<p class="m3-muted">Nenhum aviso específico vinculado a este curso.</p>'}${!last&&!next&&!mats.length?'<p>Não há encontros ou materiais disponíveis neste contexto.</p>':''}<small>Atualizado a partir dos registros existentes; avisos anteriores sem vínculo com o curso não são exibidos aqui.</small></div>`;}
function m3PersonalEnrollment(e){const t=classroom(e.classId),c=course(t?.courseId);if(!t||!c)return '';const n=t.meetings.length,recorded=t.meetings.filter(m=>db.attendance.some(a=>a.personId===e.personId&&a.meetingId===m.id)).length,present=t.meetings.filter(m=>db.attendance.some(a=>a.personId===e.personId&&a.meetingId===m.id&&a.present)).length;return `<div class="m3-enrollment"><div class="m3-step-head"><strong>${escapeHTML(t.name)}</strong>${status(m3EnrollmentState(e))}</div><div class="m3-facts"><div><small>Participante</small><strong>${escapeHTML(fullName(e.personId))}</strong></div><div><small>Facilitador responsável</small><strong>${escapeHTML(t.facilitator||'Não informado')}</strong></div><div><small>Período</small><strong>${date(t.start)} a ${date(t.end)}</strong></div><div><small>Avaliação</small><strong>${escapeHTML(evaluationStatus(e.personId,e.classId))}</strong></div></div>${progressBar('Frequência registrada',present,n,`${attendancePct(e.personId,e.classId)}% de frequência conforme o cálculo original · ${recorded} de ${n} encontros com registro · mínimo exigido: ${c.attendanceMin}%`)}${n&&!recorded?'<p class="m3-muted">Nenhuma presença ou ausência foi registrada até o momento.</p>':''}<p class="m3-muted">${escapeHTML(t.location||'Local não informado')}</p></div>`;}
function m3TrailCourses(t){const ids=m3Unique([...t.required,...t.optional]);return t.order?ids.sort((a,b)=>(t.order[a]??999)-(t.order[b]??999)):ids;}
function m3TrailPeople(t){const ids=m3TrailCourses(t);return m3Unique(m3Active().filter(e=>ids.includes(classroom(e.classId)?.courseId)).map(e=>e.personId));}
function m3TrailProgress(t,personId){const required=t.required;return required.filter(cid=>m3Active().some(e=>e.personId===personId&&classroom(e.classId)?.courseId===cid&&completion(e.personId,e.classId))).length;}
function m3TrailStep(t,id,i){const c=course(id),optional=!t.required.includes(id),req=t.prerequisites?.[String(id)]||[],own=m3CourseEnrollments(id),classes=m3ScopedClasses().filter(k=>k.courseId===id),participant=role==='participante';const available=c&&(participant?c.status==='Ativo':true);const detailsAllowed=available||!participant;const scoped=participant?classes.filter(k=>own.some(e=>e.classId===k.id)):classes;const done=own.filter(e=>completion(e.personId,e.classId));const stepState=participant?(done.length?'Concluído':own.length?m3EnrollmentState(own[0]):!available?'Indisponível':req.length&&!prerequisitesMet(demoPersonId,id,t.id)?'Pré-requisito pendente':'Não inscrito'):c?.status||'Não localizado';return `<li class="m3-step"><div class="m3-step-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</div><div class="m3-step-body"><div class="m3-step-head"><div><small class="m3-muted">${optional?'Curso opcional':'Curso obrigatório'}</small><h3>${escapeHTML(cname(id))}</h3></div>${status(stepState)}</div>${req.length?`<p class="m3-prereq">${symbol('lock')} Pré-requisito: ${req.map(cname).map(escapeHTML).join('; ')}</p>`:''}${c&&detailsAllowed?`<p>${escapeHTML(c.description)}</p><div class="m3-facts"><div><small>Carga horária</small><strong>${c.hours} h</strong></div><div><small>Modalidade</small><strong>${escapeHTML(c.modality)}</strong></div>${participant?`<div><small>Turmas com oferta</small><strong>${classes.length}</strong></div>`:`<div><small>Turmas ${role==='facilitador'?'sob sua responsabilidade':''}</small><strong>${classes.length}</strong></div><div><small>Inscrições ativas / concluídas</small><strong>${own.length} / ${done.length}</strong></div>`}</div>${participant?own.map(m3PersonalEnrollment).join(''):classes.map(k=>`<div class="m3-enrollment"><div class="m3-step-head"><strong>${escapeHTML(k.name)}</strong><span>${countEnrolled(k.id)} / ${k.capacity} vagas ocupadas</span></div><p>Responsável: ${escapeHTML(k.facilitator||'Não informado')} · ${date(k.start)} a ${date(k.end)}</p><p>Participantes inscritos: ${own.filter(e=>e.classId===k.id).map(e=>escapeHTML(fullName(e.personId))).join(', ')||'Nenhum'}</p></div>`).join('')}${m3CourseUpdates(c,participant?scoped:classes)}${canAction('course-detail')?`<div class="m3-step-actions">${btn('course-detail','Ver curso','secondary-button',`data-id="${id}"`)}</div>`:''}`:'<p class="m3-muted">Este curso não está disponível no catálogo atual do participante.</p>'}</div></li>`;}
function m3TrailCard(t){const people=m3TrailPeople(t),participant=role==='participante',completed=m3TrailProgress(t,demoPersonId),n=t.required.length,ids=m3TrailCourses(t),active=m3Active().filter(e=>ids.includes(classroom(e.classId)?.courseId));return `<article class="panel m3-trail"><div class="m3-trail-header"><div><p class="eyebrow">PERCURSO FORMATIVO</p><h2>${escapeHTML(t.name)}</h2><p>${escapeHTML(t.description)}</p>${t.objective?`<p><strong>Objetivo:</strong> ${escapeHTML(t.objective)}</p>`:''}</div>${status(participant?(n&&completed===n?'Concluído':active.length?'Com inscrições':'Sem inscrição'):'Trilha cadastrada')}</div><div class="m3-facts m3-trail-facts"><div><small>Obrigatórios</small><strong>${n} cursos</strong></div><div><small>Opcionais</small><strong>${t.optional.length} cursos</strong></div>${participant?`<div><small>Participante</small><strong>${escapeHTML(fullName(demoPersonId))}</strong></div>`:`<div><small>Participantes em cursos da trilha</small><strong>${people.length}</strong></div>`}</div>${participant?progressBar('Cursos obrigatórios concluídos',completed,n,`${n?Math.round(completed/n*100)+'% concluído · ':''}Conclusão conforme os critérios existentes de frequência, avaliação e término da turma.`):''}<p class="m3-muted">${participant?'O acompanhamento considera suas inscrições nos cursos desta trilha.':'Acompanhamento das inscrições nos cursos da trilha, dentro do escopo deste perfil.'} Cursos opcionais não entram no cálculo da conclusão obrigatória.</p><ol class="m3-timeline">${ids.map((id,i)=>m3TrailStep(t,id,i)).join('')||'<li>Nenhum curso cadastrado.</li>'}</ol>${!participant?`<details class="m3-person-progress"><summary>Progresso individual nos cursos da trilha (${people.length} participantes)</summary>${people.map(id=>progressBar(fullName(id),m3TrailProgress(t,id),n,'Cursos obrigatórios concluídos no escopo deste perfil')).join('')||'<p>Nenhum participante inscrito nos cursos desta trilha.</p>'}</details>`:''}</article>`;}
function m3TrailsPage(){return heading(role==='participante'?'PERCURSOS':'ORGANIZAÇÃO PEDAGÓGICA','Trilhas formativas',role==='participante'?'Acompanhe os cursos, os pré-requisitos e os registros de sua aprendizagem.':'Organize cursos obrigatórios, opcionais e pré-requisitos.',role==='gestor'?btn('new-trail','＋ Cadastrar trilha'):'')+`<div class="m3-trails">${db.trails.map(m3TrailCard).join('')||empty('Nenhuma trilha cadastrada.')}</div>`;}
function m3PageMetrics(){const active=m3Active(),classes=m3ScopedClasses(),completed=active.filter(e=>completion(e.personId,e.classId)),isParticipant=role==='participante',scope=role==='facilitador'?'Nas turmas sob sua responsabilidade':isParticipant?'Seus registros':'Registros do módulo';const m=(l,v,i,n=scope)=>[l,v,i,n];let items=[];switch(view){
case 'trails':items=[m('Trilhas cadastradas',db.trails.length,'route','Percursos disponíveis para consulta'),m('Cursos obrigatórios',m3Unique(db.trails.flatMap(t=>t.required)).length,'menu_book','Cursos distintos nas trilhas'),m('Conclusões de cursos em trilhas',completed.filter(e=>db.trails.some(t=>m3TrailCourses(t).includes(classroom(e.classId)?.courseId))).length,'workspace_premium')];break;
case 'courses':{const c=visibleCourses();items=[m('Cursos disponíveis para consulta',c.length,'menu_book'),m('Cursos ativos',c.filter(x=>x.status==='Ativo').length,'school'),m(isParticipant?'Minhas inscrições ativas':'Turmas cadastradas',isParticipant?active.length:classes.length,'groups')];break;}
case 'course-detail':{const c=course(render.detailId);if(!c||(isParticipant&&c.status!=='Ativo'))return '';const e=m3CourseEnrollments(c.id);items=[m('Carga horária',`${c.hours} h`,'schedule','Carga prevista do curso'),m(isParticipant?'Minhas inscrições':'Inscrições ativas',e.length,'how_to_reg'),m('Frequência mínima',`${c.attendanceMin}%`,'fact_check','Critério de conclusão')];break;}
case 'materials':{const a=role==='lideranca'?communityMaterials():visibleMaterials();items=[m('Materiais para consulta',a.length,'folder'),m('Aprovados',a.filter(x=>x.status==='Aprovado').length,'check_circle'),m(isParticipant?'Cursos com materiais':'Materiais pendentes',isParticipant?m3Unique(a.map(x=>x.courseId)).length:a.filter(x=>x.status==='Pendente').length,'description')];break;}
case 'classes':{const meetings=classes.flatMap(c=>c.meetings);items=[m('Turmas',classes.length,'groups'),m('Encontros cadastrados',meetings.length,'event'),m('Vagas disponíveis',classes.reduce((n,c)=>n+Math.max(0,c.capacity-countEnrolled(c.id)),0),'event_seat')];break;}
case 'enrollments':items=[m('Inscrições ativas',active.length,'how_to_reg'),m('Canceladas',m3ScopedEnrollments().filter(e=>e.status==='Cancelado').length,'person_off'),m('Cursos concluídos',completed.length,'workspace_premium')];break;
case 'attendance':{const meetings=classes.flatMap(c=>c.meetings),a=db.attendance.filter(x=>meetings.some(k=>k.id===x.meetingId));items=[m('Presenças registradas',a.filter(x=>x.present).length,'check_circle'),m('Ausências registradas',a.filter(x=>!x.present).length,'event_busy'),m('Encontros com registro',m3Unique(a.map(x=>x.meetingId)).length,'event','Encontros com pelo menos uma chamada registrada')];break;}
case 'assessments':{const a=db.assessments.filter(x=>classes.some(c=>c.id===x.classId));items=[m('Avaliações registradas',a.length,'assignment'),m('Validadas',a.filter(x=>x.status==='Validada').length,'verified'),m('Outras situações',a.filter(x=>x.status!=='Validada').length,'pending_actions')];break;}
case 'journeys':case 'certificates':items=[m('Inscrições ativas',active.length,'menu_book'),m(view==='certificates'?'Certificados elegíveis':'Conclusões confirmadas',completed.length,'workspace_premium','Critérios originais de conclusão atendidos'),m('Sem conclusão confirmada',active.length-completed.length,'pending_actions')];break;
case 'consents':{const a=role==='lideranca'?communityConsents():db.consents;items=[m('Consentimentos registrados',a.length,'assignment'),m('Vigentes',a.filter(x=>x.status==='Vigente').length,'verified'),m('Revogados',a.filter(x=>x.status==='Revogado').length,'block')];break;}
case 'notifications':{const a=visibleNotifications();items=[m('Avisos para consulta',a.length,'notifications'),m('Não lidos',a.filter(x=>!x.read).length,'mark_email_unread'),m('Lidos',a.filter(x=>x.read).length,'drafts')];break;}
case 'sync':items=[m('Conectividade',online?'Online':'Offline','sync','Modo demonstrativo'),m('Registros pendentes',db.syncQueue.filter(x=>x.status==='Pendente').length,'pending_actions','Fila demonstrativa')];break;
case 'reports':items=[m('Turmas cadastradas',classes.length,'groups'),m('Participantes inscritos',m3Unique(active.map(e=>e.personId)).length,'group','Pessoas distintas com inscrição ativa')];break;
}return items.length?m3Metrics(items):'';}
function m3CourseContext(c){if(!c||(role==='participante'&&c.status!=='Ativo'))return '';const mine=m3CourseEnrollments(c.id),classes=m3ScopedClasses().filter(t=>t.courseId===c.id);return panel('Acompanhamento do curso',role==='participante'?(mine.map(m3PersonalEnrollment).join('')||'<p>Você ainda não possui inscrição ativa neste curso.</p>')+m3CourseUpdates(c,classes.filter(t=>mine.some(e=>e.classId===t.id))):classes.map(t=>`<div class="m3-enrollment"><div class="m3-step-head"><strong>${escapeHTML(t.name)}</strong><span>${countEnrolled(t.id)}/${t.capacity} vagas ocupadas</span></div><p>Facilitador: ${escapeHTML(t.facilitator)} · ${date(t.start)} a ${date(t.end)}</p>${progressBar('Conclusões confirmadas',mine.filter(e=>e.classId===t.id&&completion(e.personId,e.classId)).length,mine.filter(e=>e.classId===t.id).length)}</div>`).join('')+m3CourseUpdates(c,classes));}
function m3EnhancePage(){const metrics=m3PageMetrics();if(metrics)page.querySelector('.welcome-row')?.insertAdjacentHTML('afterend',metrics);if(view==='course-detail')page.insertAdjacentHTML('beforeend',m3CourseContext(course(render.detailId)));if(view==='journeys'&&role==='participante'){page.insertAdjacentHTML('beforeend',panel('Acompanhamento das minhas turmas',m3Active().map(m3PersonalEnrollment).join('')||empty('Nenhuma inscrição ativa.'))+panel('Minhas trilhas formativas',db.trails.filter(t=>m3TrailPeople(t).includes(demoPersonId)).map(t=>`<div class="m3-enrollment"><h3>${escapeHTML(t.name)}</h3>${progressBar('Cursos obrigatórios concluídos',m3TrailProgress(t,demoPersonId),t.required.length)}</div>`).join('')||empty('Nenhuma inscrição em cursos das trilhas cadastradas.'),dashboardLink('Ver trilhas','trails','route')));}}
function render(){const views={dashboard,courses:coursesPage,trails:trailsPage,materials:materialsPage,consents:consentsPage,classes:classesPage,enrollments:enrollmentsPage,attendance:attendancePage,assessments:assessmentsPage,journeys:journeysPage,certificates:certificatesPage,reports:reportsPage,notifications:notificationsPage,sync:syncPage};page.innerHTML=role==='participante'?participantPage():role==='lideranca'?leaderPage():role==='administrador'?adminPage():view==='dashboard'&&role==='facilitador'?roleDashboard():view==='course-detail'?detailPage(render.detailId):(views[view]||dashboard)();m3EnhancePage();filterActions();updateProfile();if(view==='dashboard'){$('#courseSearch')?.addEventListener('input',e=>{query=e.target.value;$('#coursesGrid').innerHTML=courseCards();});}}


function currentRoute(){return {role,view,detailId:view==='course-detail'?Number(render.detailId)||null:null};}
function routeHash(route){return '#/'+[route.role,route.view,...(route.view==='course-detail'&&route.detailId?[route.detailId]:[])].map(encodeURIComponent).join('/');}
function parseRoute(){const match=location.hash.match(/^#\/([^/]+)\/([^/]+)(?:\/([^/]+))?$/);if(!match)return null;let candidateRole,candidateView;try{candidateRole=decodeURIComponent(match[1]);candidateView=decodeURIComponent(match[2]);}catch{return null;}if(!roles[candidateRole]||!permittedViews[candidateRole].includes(candidateView))return null;const detailId=candidateView==='course-detail'?Number(match[3]):null;if(candidateView==='course-detail'&&(!Number.isSafeInteger(detailId)||detailId<=0||!course(detailId)))return null;return {role:candidateRole,view:candidateView,detailId};}
function rememberNavigation(){const route=currentRoute();const url=location.pathname+location.search+routeHash(route);if(location.hash!==routeHash(route))history.pushState({sistidRoute:route},'',url);}
function restoreNavigation(){const route=parseRoute();if(!route)return;role=route.role;view=route.view;render.detailId=route.detailId;filter='todos';query='';if(!$('#modalBackdrop').hidden)closeModal();window.SISTID_ESTRUTURA.closeProfile();render();closeSidebar();page.scrollTo({top:0,behavior:'instant'});}
function navigate(to,id){if(!permittedViews[role].includes(to)){toast('Esta página não está disponível para o perfil selecionado.');return;}if(to==='course-detail'&&(!Number.isSafeInteger(Number(id))||!course(Number(id))))return toast('Curso não encontrado.');const previous=routeHash(currentRoute());view=to;render.detailId=to==='course-detail'?Number(id):null;if(routeHash(currentRoute())!==previous)rememberNavigation();render();closeSidebar();page.scrollTo({top:0,behavior:'smooth'});}
function formCourse(id){const old=id?course(id):null;openModal(old?'Editar curso':'Cadastrar curso','Organize as informações do curso. Um novo cadastro ficará como Rascunho.',section('Identificação da formação','Informações que aparecem no catálogo de cursos.',input('name','Título do curso','text',old?.name,true)+area('description','Descrição',old?.description)+area('objectives','Objetivos de aprendizagem',old?.objectives)+input('area','Área temática','text',old?.area||''))+section('Oferta e duração','Defina como e para quem a formação será oferecida.',dual(input('hours','Carga horária (horas)','number',old?.hours||20,true,'min="1"'),select('modality','Modalidade',['Presencial','A distância','Híbrido'],old?.modality))+input('languages','Idioma(s) de oferta','text',old?.languages||'Português',true)+input('territories','Terras Indígenas / comunidades atendidas','text',old?.territories||'')+hint('Os territórios e comunidades devem ser fornecidos pelo Módulo 1 no sistema oficial.')+input('audience','Público-alvo','text',old?.audience||'')+select('autoEnrollment','Autoinscrição pelo participante',[{value:'true',label:'Permitida'},{value:'false',label:'Não permitida'}],String(old?.autoEnrollment??false))+select('evaluationCriterion','Critério de aproveitamento',['Satisfatório','Nota'],old?.evaluationCriterion||'Satisfatório')+select('compositionRule','Composição de múltiplas avaliações',['Média aritmética','Última avaliação'],old?.compositionRule||'Média aritmética')+hint('Defina o critério e a regra de composição antes de avaliar. Para notas, o mínimo é 6,0.')+input('attendanceMin','Frequência mínima (%)','number',old?.attendanceMin??75,false,'min="0" max="100"')+hint('O valor inicial é 75% e pode ser definido pelo gestor antes do início da turma.')),f=>{const hours=Number(f.hours),attendanceMin=f.attendanceMin===''?75:Number(f.attendanceMin);if(hours<1||attendanceMin<0||attendanceMin>100)throw Error('Verifique a carga horária e a frequência mínima.');if(old){if(db.classes.some(t=>t.courseId===old.id)&&Number(old.attendanceMin)!==attendanceMin)throw Error('A frequência mínima não pode mudar após o início da oferta.');if(old.status==='Encerrado')throw Error('Cursos encerrados não podem ser editados.');if(db.certificates.some(x=>x.courseId===old.id)&&hours!==old.hours)throw Error('A carga horária está bloqueada após a emissão de certificados.');Object.assign(old,{...f,hours,attendanceMin,autoEnrollment:f.autoEnrollment==='true'});}else db.courses.push({id:nextId('courses'),...f,hours,attendanceMin,autoEnrollment:f.autoEnrollment==='true',status:'Rascunho'});record('Curso',old?'Curso atualizado.':'Curso cadastrado como Rascunho.');navigate('courses');});}
function formTrail(){const depFields=`<div class="dependency-list">${db.courses.map(c=>`<div class="dependency-item"><strong>${escapeHTML(c.name)}</strong><label for="order-${c.id}">Ordem do curso nesta trilha (se incluído)</label><input type="number" id="order-${c.id}" name="order_${c.id}" min="1" placeholder="Ordem"><label for="prereq-${c.id}">Curso anterior exigido (opcional)</label><select id="prereq-${c.id}" name="prereq_${c.id}">${options(db.courses.filter(x=>x.id!==c.id).map(x=>({value:x.id,label:x.name})),'','Sem pré-requisito')}</select></div>`).join('')}</div>`;openModal('Cadastrar trilha formativa','Escolha cursos pelo nome e defina os pré-requisitos para construir o percurso.',section('Identificação','Informações gerais da trilha.',input('name','Nome da trilha','text','',true)+area('description','Descrição')+area('objective','Objetivo do percurso'))+section('Cursos que compõem a trilha','Marque pelo menos um curso obrigatório. Cursos opcionais ampliam a formação.',trailSelect('required','Cursos obrigatórios')+trailSelect('optional','Cursos opcionais'))+section('Ordem e pré-requisitos','Escolha qual curso precisa ser concluído antes de outro.',depFields),f=>{const fd=new FormData($('#dynamicForm')),required=fd.getAll('required').map(Number),optional=fd.getAll('optional').map(Number),prerequisites={};if(!required.length)throw Error('Selecione ao menos um curso obrigatório.');if(required.some(id=>optional.includes(id)))throw Error('Um curso não pode ser obrigatório e opcional ao mesmo tempo.');for(const c of db.courses){const pre=Number(f[`prereq_${c.id}`]);if(pre){if(![...required,...optional].includes(c.id)||![...required,...optional].includes(pre))throw Error('O pré-requisito deve estar dentro da trilha.');prerequisites[c.id]=[pre];}}const order={};for(const id of [...required,...optional]){const value=Number(f[`order_${id}`]);if(!Number.isInteger(value)||value<1)throw Error('Informe a ordem de cada curso selecionado.');order[id]=value;}if(new Set(Object.values(order)).size!==Object.keys(order).length)throw Error('A ordem dos cursos deve ter posições distintas.');const visiting=new Set(),done=new Set();const visit=id=>{if(visiting.has(id))throw Error('Há uma dependência circular entre os cursos.');if(done.has(id))return;visiting.add(id);(prerequisites[id]||[]).forEach(visit);visiting.delete(id);done.add(id);};Object.keys(prerequisites).forEach(visit);db.trails.push({id:nextId('trails'),name:f.name,description:f.description,objective:f.objective,required,optional,prerequisites,order});record('Trilha','Trilha cadastrada.');navigate('trails');});}
function formMaterial(){openModal('Cadastrar material didático','Escolha o documento e informe seu vínculo pedagógico. Um material novo ficará pendente de aprovação.',section('Documento','Selecione um arquivo compatível; nesta simulação somente seus metadados são registrados.',fileDrop('Documento didático','materialFile',true))+section('Dados do material','Identifique o material para que possa ser analisado e encontrado.',input('title','Título do material','text','',true)+select('courseId','Curso relacionado',db.courses.map(c=>({value:c.id,label:c.name})))+dual(select('origin','Origem do material',['Institucional','Tradicional']),input('author','Autoria / responsável','text',''))+input('language','Idioma do material','text','Português')+area('description','Descrição / orientações de uso')+hint('Saber tradicional: informe a comunidade de origem. A publicação dependerá do consentimento da liderança e da aprovação do gestor.')+`<div data-show-if="origin" data-equals="Tradicional" hidden>${input('community','Comunidade de origem','text')}</div>`),f=>{const file=$('#field-materialFile')?.files?.[0],allowed=['pdf','mp4','mp3','ogg','jpg','jpeg','png'];if(!file)throw Error('Selecione um documento antes de cadastrar.');const ext=file.name.split('.').pop().toLowerCase();if(!allowed.includes(ext))throw Error('Formato não aceito. Use PDF, MP4, MP3, OGG, JPG ou PNG.');if(f.origin==='Tradicional'&&!f.community.trim())throw Error('Informe a comunidade de origem do saber tradicional.');db.materials.push({id:nextId('materials'),title:f.title,courseId:Number(f.courseId),type:ext==='jpeg'?'JPG':ext.toUpperCase(),fileName:file.name,fileSize:file.size,origin:f.origin,community:f.community||'',author:f.author,language:f.language,description:f.description,status:'Pendente',consentId:null,version:1});record('Material','Referência do arquivo cadastrada; envio ao servidor não é realizado.');notify('Material pendente',f.title,{courseId:Number(f.courseId)});navigate('materials');});}
function formConsent(){const eligible=db.materials.filter(m=>m.origin==='Tradicional'&&m.community===demoLeadershipCommunity&&!db.consents.some(c=>c.materialId===m.id&&c.status==='Vigente'));if(!eligible.length)return toast('Cadastre um material de origem tradicional primeiro.');openModal('Registrar consentimento comunitário','Registre a decisão da liderança vinculada à comunidade de origem. O arquivo de ata é opcional.',section('Material e comunidade','O consentimento só pode ser registrado para saber tradicional da comunidade representada.',select('materialId','Material tradicional',eligible.map(m=>({value:m.id,label:`${m.title}${m.community?' · '+m.community:''}`})))+input('leader','Nome da liderança comunitária','text','',true))+section('Deliberação comunitária','Informe quando e como a comunidade tomou a decisão.',dual(input('date','Data da consulta','date',today(),true),select('method','Forma de deliberação',['Assembleia','Reunião','Outra']))+fileDrop('Ata ou registro audiovisual (opcional)','consentFile',false,'.pdf,.mp4,.mp3,.ogg,.jpg,.jpeg,.png')+input('attachment','Referência complementar do registro (opcional)')),f=>{const file=$('#field-consentFile')?.files?.[0],m=get('materials',f.materialId);if(!m||m.origin!=='Tradicional'||m.community!==demoLeadershipCommunity)throw Error('A liderança só pode autorizar materiais vinculados à sua comunidade.');const c={id:nextId('consents'),materialId:m.id,leader:f.leader,date:f.date,method:f.method,attachment:file?.name||f.attachment,status:'Vigente'};db.consents.push(c);m.consentId=c.id;record('Consentimento','Consentimento registrado nesta simulação; anexos não são enviados ao Módulo 7.');navigate('consents');});}
function formClass(){const active=db.courses.filter(c=>c.status==='Ativo');if(!active.length)return toast('Ative um curso antes de cadastrar a turma.');openModal('Cadastrar turma','Turmas são ofertas concretas de cursos ativos. Indique datas, local, vagas e facilitador.',section('Formação e identificação','Selecione o curso ativo e dê um nome reconhecível à turma.',select('courseId','Curso ativo',active.map(c=>({value:c.id,label:c.name})))+input('name','Nome da turma','text','',true))+section('Organização dos encontros','O período e o local orientarão os encontros cadastrados para esta turma.',input('location','Local de realização','text','',true)+dual(input('start','Data de início','date',today(),true),input('end','Data de término','date',today(),true))+dual(input('capacity','Quantidade de vagas','number',20,true,'min="1"'),input('facilitator','Facilitador responsável','text','Facilitador demonstrativo',true))+area('schedule','Cronograma de encontros (data | tema)')+hint('Uma linha por encontro, por exemplo: 2026-12-10 | Aula introdutória. Os encontros serão gerados no cadastro.')),f=>{if(f.end<=f.start)throw Error('A data final deve ser posterior à data inicial.');if(!course(f.courseId)||course(f.courseId).status!=='Ativo')throw Error('Selecione um curso ativo.');const lines=f.schedule.split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.length)throw Error('Informe pelo menos um encontro no cronograma.');const meetings=lines.map(line=>{const pieces=line.split('|').map(x=>x.trim());if(pieces.length!==2||!/^\d{4}-\d{2}-\d{2}$/.test(pieces[0])||!pieces[1]||pieces[0]<f.start||pieces[0]>f.end)throw Error('Use uma linha por encontro: AAAA-MM-DD | Tema, dentro do período da turma.');return {date:pieces[0],topic:pieces[1]};});let nextMeeting=Math.max(0,...db.classes.flatMap(c=>c.meetings.map(m=>m.id)))+1;db.classes.push({id:nextId('classes'),...f,courseId:Number(f.courseId),capacity:Number(f.capacity),meetings:meetings.map(m=>({...m,id:nextMeeting++}))});record('Turma','Turma e encontros do cronograma cadastrados.');navigate('classes');});}
function formMeeting(id){const c=classroom(id);if(!c)return toast('Turma não encontrada.');openModal('Cadastrar encontro',`${c.name} · ${cname(c.courseId)}`,section('Encontro da turma','Informe a data e o assunto que será trabalhado com os participantes.',input('date','Data do encontro','date',c.start,true)+input('topic','Tema / atividade prevista','text','',true)+hint('Após cadastrar, este encontro estará disponível na chamada de frequência.')),f=>{if(f.date<c.start||f.date>c.end)throw Error('A data do encontro deve estar dentro do período da turma.');const id=Math.max(0,...db.classes.flatMap(c=>c.meetings.map(m=>m.id)))+1;c.meetings.push({id,...f});record('Encontro','Encontro cadastrado.');navigate('classes');});}
function formEnrollment(){const active=db.courses.filter(c=>c.status==='Ativo');openModal('Inscrever participante','Primeiro escolha a formação e a turma; depois selecione a pessoa a ser inscrita.',section('Oferta formativa','Selecione uma trilha se a inscrição fizer parte de um percurso específico; fora da trilha não se aplicam seus pré-requisitos.',select('trailId','Trilha formativa (opcional)',db.trails.map(t=>({value:t.id,label:t.name})),'',false)+select('enrollCourse','Curso',active.map(c=>({value:c.id,label:c.name})))+`<label for="enrollClass">Turma e disponibilidade de vagas</label><select id="enrollClass" name="classId" required></select>`)+section('Participante','Selecione uma pessoa do cadastro fictício fornecido pelo Módulo 1.',select('personId','Participante existente',db.people.map(p=>({value:p.id,label:p.name})),'',false)+hint('Pessoas e seus cadastros são fornecidos pelo Módulo 1. Este formulário não cria usuários.')),f=>{const personId=Number(f.personId);if(!personId||!person(personId))throw Error('Selecione uma pessoa cadastrada no Módulo 1.');const c=classroom(f.classId);if(!c||(role==='facilitador'&&!facilitatorClassIds().has(c.id))||course(c.courseId)?.status!=='Ativo'||Number(f.enrollCourse)!==c.courseId)throw Error('Selecione uma turma autorizada e um curso correspondente e ativo.');if(countEnrolled(c.id)>=c.capacity)throw Error('Turma sem vagas.');if(enrolled(personId,c.id))throw Error('Este participante já está inscrito nesta turma.');if(!prerequisitesMet(personId,c.courseId,f.trailId||null))throw Error('Curso não pertence à trilha ou o participante não cumpriu seus pré-requisitos.');db.enrollments.push({id:nextId('enrollments'),personId,classId:c.id,trailId:f.trailId?Number(f.trailId):null,status:'Inscrito'});record('Inscrição','Inscrição realizada.');notify('Nova inscrição',`${fullName(personId)} · ${c.name}`,{courseId:c.courseId,classId:c.id,personId});navigate('enrollments');});}
function meetingOptions(){return db.classes.flatMap(c=>c.meetings.map(m=>({value:m.id,label:`${c.name} · ${date(m.date)} · ${m.topic}`})));}
function formAttendance(id){const old=id?get('attendance',id):null;const previousClass=old?db.classes.find(c=>c.meetings.some(m=>m.id===old.meetingId)):null;const trails=db.trails.map(t=>({value:t.id,label:t.name}));const fields=section('Selecione o encontro','A trilha é um filtro opcional. Curso, turma e encontro determinam qual lista será exibida.',`<label for="attendanceTrail">Trilha formativa (opcional)</label><select id="attendanceTrail" name="trailFilter">${options(trails,'','Todos os cursos')}</select>`+`<label for="attendanceCourse">Curso</label><select id="attendanceCourse" name="courseFilter" required></select>`+`<label for="attendanceClass">Turma</label><select id="attendanceClass" name="classFilter" required></select>`+`<label for="attendanceMeeting">Encontro / data</label><select id="attendanceMeeting" name="meetingId" required></select>`)+section('Lista de frequência','Marque Presente ou Ausente ao lado de cada participante. Registros já salvos só podem ser alterados com justificativa.',`<div id="attendanceRoster" class="attendance-roster" aria-live="polite"></div>`);openModal('Registrar frequência da turma','Faça uma chamada coletiva: todos os participantes inscritos no encontro serão apresentados juntos.',fields,f=>{const classId=Number($('#attendanceClass').value),meetingId=Number(f.meetingId),c=classroom(classId);if(!c||(role==='facilitador'&&!facilitatorClassIds().has(c.id))||Number($('#attendanceCourse').value)!==c.courseId||!c.meetings.some(m=>m.id===meetingId))throw Error('Selecione uma turma vinculada a você, um curso e um encontro válidos.');if(role!=='facilitador')throw Error('A presença é registrada pelo facilitador vinculado à turma.');const people=enrollmentPeople(classId);if(!people.length)throw Error('Não existem participantes inscritos nesta turma.');const changes=[];for(const p of people){const state=f[`presence_${p.id}`],reason=String(f[`reason_${p.id}`]||'').trim();if(!['true','false'].includes(state))throw Error(`Defina a presença de ${p.name}.`);const prior=db.attendance.find(a=>a.meetingId===meetingId&&a.personId===p.id),present=state==='true';if(prior&&prior.present!==present&&!reason)throw Error(`Informe a justificativa para corrigir a presença de ${p.name}.`);changes.push({p,prior,present,reason});}let saved=0;for(const {p,prior,present,reason} of changes){if(prior){if(prior.present!==present){prior.revisions??=[];prior.revisions.push({present:prior.present,reason,date:new Date().toISOString()});prior.present=present;prior.reason=reason;prior.source=online?'Servidor simulado':'Offline simulado';saved++;}}else{db.attendance.push({id:nextId('attendance'),personId:p.id,meetingId,present,reason,createdAt:new Date().toISOString(),gps:'Não disponível',source:online?'Servidor simulado':'Offline simulado',revisions:[]});saved++;}}record('Frequência',`${saved} registro(s) de frequência salvos para ${c.name}.`,true);navigate('attendance');},'Salvar chamada','FREQUÊNCIA');if(previousClass){$('#attendanceCourse').value=String(previousClass.courseId);refreshAttendanceForm('attendanceCourse');$('#attendanceClass').value=String(previousClass.id);refreshAttendanceForm('attendanceClass');$('#attendanceMeeting').value=String(old.meetingId);refreshAttendanceForm('attendanceMeeting');}}
function formAssessment(id){const old=id?get('assessments',id):null;const fields=section('Turma e participante','A lista de participantes mostra somente quem está inscrito na turma selecionada.',`<label for="assessmentClass">Turma</label><select id="assessmentClass" name="classId" required>${options((role==='facilitador'?facilitatorClasses():db.classes).map(c=>({value:c.id,label:`${c.name} · ${cname(c.courseId)}`})),old?.classId)}</select>`+`<label for="assessmentPerson">Participante inscrito</label><select id="assessmentPerson" name="personId" required></select>`)+section('Atividade avaliativa','Descreva como o aprendizado foi verificado e registre o resultado.',input('title','Nome / descrição da atividade','text',old?.title||'',true)+select('type','Tipo de avaliação',['Oral','Prática','Prova','Coletiva','Autoavaliação'],old?.type)+input('result','Resultado (nota 0–10 ou Satisfatório / Não satisfatório)','text',old?.result||'',true)+hint('A nota de referência da simulação é 6,0; os critérios oficiais dependem da configuração pedagógica.')+area('observations','Observações pedagógicas',old?.observations||'')+fileDrop('Evidência (áudio, vídeo ou imagem; opcional)','evaluationFile',false,'.mp4,.mp3,.ogg,.jpg,.jpeg,.png'));openModal(old?'Corrigir avaliação':'Registrar avaliação','Selecione uma turma, um participante e o instrumento avaliativo utilizado.',fields,f=>{if(role==='facilitador'&&!facilitatorClassIds().has(Number(f.classId)))throw Error('Você só pode avaliar participantes das suas turmas.');if(!enrolled(Number(f.personId),Number(f.classId)))throw Error('Participante não inscrito na turma.');const configured=course(classroom(f.classId)?.courseId)?.evaluationCriterion||'Satisfatório';const r=f.result.trim(),n=Number(r.replace(',','.'));if(!['Satisfatório','Não satisfatório'].includes(r)&&(!r||!Number.isFinite(n)||n<0||n>10))throw Error('Use nota de 0 a 10 ou conceito Satisfatório / Não satisfatório.');if(configured==='Nota'&&['Satisfatório','Não satisfatório'].includes(r))throw Error('Este curso utiliza nota de 0 a 10.');if(configured==='Satisfatório'&&!['Satisfatório','Não satisfatório'].includes(r))throw Error('Este curso utiliza conceito Satisfatório ou Não satisfatório.');const value=['Satisfatório','Não satisfatório'].includes(r)?r:String(n),file=$('#field-evaluationFile')?.files?.[0];if(old){old.revisions??=[];old.revisions.push({result:old.result,title:old.title,observations:old.observations,date:new Date().toISOString()});Object.assign(old,{title:f.title,type:f.type,personId:Number(f.personId),classId:Number(f.classId),result:value,observations:f.observations,evidence:file?.name||old.evidence||''});}else db.assessments.push({id:nextId('assessments'),title:f.title,type:f.type,personId:Number(f.personId),classId:Number(f.classId),result:value,observations:f.observations,evidence:file?.name||'',status:'Validada',revisions:[]});record('Avaliação','Avaliação registrada.',true);navigate('assessments');});if(old){$('#assessmentClass').value=String(old.classId);refreshAssessmentPeople();$('#assessmentPerson').value=String(old.personId);}}
function reportData(id){const c=course(id),classes=db.classes.filter(t=>t.courseId===c.id),enrollments=db.enrollments.filter(e=>classes.some(t=>t.id===e.classId)),active=enrollments.filter(e=>e.status==='Inscrito');return {curso:c.name,turmas:classes.length,inscricoes:active.length,canceladas:enrollments.length-active.length,conclusoes:active.filter(e=>completion(e.personId,e.classId)).length,materiaisInstitucionais:db.materials.filter(m=>m.courseId===c.id&&m.origin==='Institucional'&&m.status==='Aprovado').length,materiaisTradicionais:db.materials.filter(m=>m.courseId===c.id&&m.origin==='Tradicional'&&m.status==='Aprovado').length};}
function download(text,name,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
function handle(action,el){if(action==='go-consents'){navigate('consents');return;}if(!canAction(action)){toast('Ação não permitida para o perfil demonstrativo.');return;}const id=Number(el.dataset.id);switch(action){case 'self-enroll':{const c=classroom(id);if(role!=='participante'||!c||course(c.courseId)?.status!=='Ativo')return toast('Turma indisponível.');if(course(c.courseId)?.autoEnrollment===false)return toast('Esta formação não permite autoinscrição.');if(countEnrolled(id)>=c.capacity)return toast('Sem vagas.');if(enrolled(demoPersonId,id))return toast('Inscrição já existente.');if(!prerequisitesMet(demoPersonId,c.courseId))return toast('Pré-requisitos ainda não concluídos.');db.enrollments.push({id:nextId('enrollments'),personId:demoPersonId,classId:id,status:'Inscrito'});record('Autoinscrição','Inscrição demonstrativa realizada.');notify('Nova inscrição','Inscrição de participante registrada.',{courseId:c.courseId,classId:c.id,personId:demoPersonId});navigate('enrollments');break;}case 'new-course':formCourse();break;case 'edit-course':formCourse(id);break;case 'go-courses':navigate('courses');break;case 'go-materials':navigate('materials');break;case 'course-detail':navigate('course-detail',id);break;case 'set-course-status':{const c=course(id),s=el.dataset.status;if(!c||!({'Rascunho':['Em revisão'],'Em revisão':['Rascunho','Ativo'],'Ativo':['Encerrado'],'Encerrado':[]}[c.status]||[]).includes(s))return toast('Transição de curso não permitida.');if(c.status==='Em revisão'&&s==='Ativo'&&!confirm('Confirmar aprovação e ativação deste curso na demonstração?'))break;c.status=s;record('Curso',`Situação alterada para ${s}.`);navigate('course-detail',id);break;}case 'new-trail':formTrail();break;case 'new-material':formMaterial();break;case 'new-consent':formConsent();break;case 'new-class':formClass();break;case 'new-meeting':formMeeting(id);break;case 'new-enrollment':formEnrollment();break;case 'new-attendance':formAttendance();break;case 'edit-attendance':formAttendance(id);break;case 'new-assessment':formAssessment();break;case 'edit-assessment':formAssessment(id);break;case 'cancel-enrollment':{const e=get('enrollments',id);if(!e||role!=='gestor')return toast('O cancelamento efetivo é responsabilidade do Gestor pedagógico.');if(confirm('Cancelar inscrição? O histórico será mantido.')){e.status='Cancelado';record('Inscrição','Inscrição cancelada; vaga liberada.');navigate('enrollments');}break;}case 'review-material':{const m=get('materials',id);openModal('Analisar material','Aprovação exige consentimento vigente para conteúdos tradicionais.',select('decision','Decisão',['Aprovado','Devolvido ao autor'])+area('reason','Justificativa'),f=>{if(m.origin==='Tradicional'&&!db.consents.some(c=>c.id===m.consentId&&c.status==='Vigente')&&f.decision==='Aprovado')throw Error('É necessário consentimento comunitário vigente.');if(f.decision==='Devolvido ao autor'&&!f.reason.trim())throw Error('Informe a justificativa obrigatória para devolução.');m.status=f.decision;m.reason=f.reason;record('Material',`Material ${f.decision.toLowerCase()}.`);notify('Decisão sobre material',`${m.title}: ${f.decision}`,{courseId:m.courseId,materialId:m.id});navigate('materials');});break;}case 'revoke-consent':{const c=get('consents',id);if(!c||get('materials',c.materialId)?.community!==demoLeadershipCommunity)return toast('Consentimento fora da comunidade representada.');if(confirm('Revogar este consentimento?')){c.status='Revogado';const m=get('materials',c.materialId);if(m){m.status='Revogado';m.version++;}record('Consentimento','Consentimento revogado. Acesso demonstrativo ao material bloqueado.');navigate('consents');}break;}case 'download-material':{const m=get('materials',id);if(!m||m.status!=='Aprovado'||(m.origin==='Tradicional'&&!db.consents.some(c=>c.id===m.consentId&&c.status==='Vigente')))return toast('Material não disponível ou sem consentimento vigente.');toast('Download ilustrativo: nenhum arquivo foi armazenado no dispositivo.');break;}case 'show-certificate':{const e=get('enrollments',id);if(!e||(role==='participante'&&e.personId!==demoPersonId)||!completion(e.personId,e.classId))return toast('Certificado indisponível para este perfil.');const c=classroom(e.classId),courseObj=course(c.courseId);openModal('Certificado demonstrativo','Prévia sem validade institucional.',`<div class="info-box"><h3>${escapeHTML(fullName(e.personId))}</h3><p>Concluiu ${escapeHTML(courseObj.name)} · ${courseObj.hours} horas</p><p>Território: ${escapeHTML(courseObj.territories)}</p><p>Código demonstrativo: ${certificateCode(e.personId,e.classId)}</p></div>`,()=>{},'Fechar','CERTIFICADO');$('#modalSubmit').type='button';$('#modalSubmit').onclick=closeModal;break;}case 'read-notification':get('notifications',id).read=true;render();break;case 'toggle-connection':online=!online;render();break;case 'sync-now':if(!online)toast('Sem conexão simulada. Ative a conexão para sincronizar.');else{db.syncQueue.forEach(q=>q.status='Sincronizado (simulado)');toast('Fila marcada como sincronizada nesta sessão.');render();}break;case 'preview-report':case 'export-csv':case 'print-report':{const selected=Number($('#reportCourse')?.value);if(!selected)return toast('Selecione um curso.');const data=reportData(selected);$('#reportPreview').innerHTML=Object.entries(data).map(([k,v])=>`<p><strong>${escapeHTML(k)}:</strong> ${escapeHTML(v)}</p>`).join('');if(action==='export-csv')download('\ufeff'+Object.entries(data).map(([k,v])=>`"${String(k).replace(/"/g,'""')}";"${String(v).replace(/"/g,'""')}"`).join('\r\n'),'relatorio-sistid-demo.csv','text/csv;charset=utf-8');if(action==='print-report')window.print();break;}default:toast('Esta ação não está disponível nesta demonstração.');}}
document.addEventListener('click',e=>{if(e.target.closest('#sistid-sidebar,#sistid-header'))return;const nav=e.target.closest('[data-view]');if(nav){navigate(nav.dataset.view);return;}const action=e.target.closest('[data-action]');if(action){handle(action.dataset.action,action);return;}if(e.target.closest('[data-filter]')){filter=e.target.closest('[data-filter]').dataset.filter;$$('[data-filter]').forEach(b=>b.classList.toggle('selected',b.dataset.filter===filter));$('#coursesGrid').innerHTML=courseCards();}});
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||$('#modalBackdrop').hidden)return;const f=$$('button,input,select,textarea,a[href]', $('.modal')).filter(x=>!x.disabled&&x.getClientRects().length&&x.tabIndex>=0);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}});
$('#dynamicForm').addEventListener('submit',e=>{e.preventDefault();if(!modalHandler)return;const f=Object.fromEntries(new FormData(e.currentTarget));try{modalHandler(f);closeModal();$('#modalSubmit').type='submit';$('#modalSubmit').onclick=null;}catch(err){toast(err.message||'Não foi possível concluir a operação.');}});
$('#dynamicForm').addEventListener('input',()=>{modalDirty=true;});$('#modalClose').addEventListener('click',requestModalClose);$('#cancelModal').addEventListener('click',requestModalClose);document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modalBackdrop').hidden)requestModalClose();}});document.addEventListener('change',e=>{if(e.target.id==='themeSwitch'&&role==='administrador'){darkMode=e.target.checked;try{localStorage.setItem('sistid-dark-mode',String(darkMode));}catch(_){}applyTheme();}});
const initialRoute=parseRoute();
if(initialRoute){role=initialRoute.role;view=initialRoute.view;render.detailId=initialRoute.detailId;}
else{history.replaceState({sistidRoute:currentRoute()},'',location.pathname+location.search+routeHash(currentRoute()));}
window.addEventListener('popstate',restoreNavigation);
window.addEventListener('hashchange',restoreNavigation);
window.SISTID_ESTRUTURA.init({navigate,changeProfile:setRole,notifications:()=>navigate('notifications'),external:()=>toast('Este módulo externo não está implementado no protótipo de Formação.'),logout:()=>toast('O encerramento da sessão depende da integração com a autenticação do Módulo 1.')},role,view,labels[view]||'Detalhes do curso',visibleNotifications().some(n=>!n.read));
applyTheme();
const indicatorStyle=document.createElement('style');indicatorStyle.textContent=cssIndicador;document.head.append(indicatorStyle);
render();
})();
