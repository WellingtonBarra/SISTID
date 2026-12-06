(()=>{
  const ns='http://www.w3.org/2000/svg';
  const paths={
    account_balance:'M3 9h18L12 3 3 9ZM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',
    eco:'M20 4c-9 0-15 4-15 10a5 5 0 0 0 5 5c6 0 10-6 10-15ZM4 21l10-10',
    school:'M2 10l10-6 10 6-10 6-10-6Zm4 3v5l6 3 6-3v-5m4-3v7',
    science:'M9 3h6m-5 0v7l-6 9a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2l-6-9V3M8 15h8',
    monitoring:'M3 3v18h18M6 15l5-5 4 4 6-7m-5 0h5v5',
    forum:'M3 3h13v10H7l-4 4V3Zm15 5h3v13l-4-4h-6v-2',
    folder_open:'M3 6h7l2 2h9v3H7l-4 9h15l4-9M3 6v14',
    satellite_alt:'M9 9l6 6-4 4-6-6 4-4Zm-3 1L2 6l4-4 4 4m4 12 4 4 4-4-4-4M15 3a6 6 0 0 1 6 6m-6-2a2 2 0 0 1 2 2',
    settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM10 3h4l.7 2.4 2 .9 2.3-1.1 2 3.5-1.7 1.8v3l1.7 1.8-2 3.5-2.3-1.1-2 .9L14 21h-4l-.7-2.4-2-.9L5 18.8l-2-3.5 1.7-1.8v-3L3 8.7l2-3.5 2.3 1.1 2-.9L10 3Z',
    expand_more:'m6 9 6 6 6-6',
    menu:'M4 6h16M4 12h16M4 18h16',
    close:'m6 6 12 12M18 6 6 18',
    notifications:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3a2 2 0 0 0 4 0',
    logout:'M10 4H4v16h6m3-12 4 4-4 4m-5-4h13',
    map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
    photo_library:'M7 3h14v14H7zM3 7v14h14M8 15l4-5 3 3 2-2 3 4',
    compare:'M3 5h18v14H3zM12 3v18m-7-9 5 4V8Zm14 0-5 4V8Z',
    layers:'m12 3 10 6-10 6L2 9 10-6Zm-10 9 10 6 10-6M2 15l10 6 10-6',
    fact_check:'M4 4h16v16H4zM7 9l2 2 3-3m2 2h3m-10 5 2 2 3-3m2 2h3',
    cloud_off:'M3 3l18 18M6 17H5a4 4 0 0 1 0-8l2-1m3-3a6 6 0 0 1 9 5 4 4 0 0 1 2 7',
    landscape:'M2 20 9 8l4 6 3-4 6 10H2Z',
    terrain:'M2 20 10 5l4 8 3-4 5 11H2Z',
    groups:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 19v-2c0-3 12-3 12 0v2H2Zm14-5c3 0 6 1 6 3v2h-6',
    warning:'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1'
  };
  const selector='.si-symbol,.material-symbols-rounded';
  const shell=document.querySelector('.si-shell');
  if(!shell)return;
  function decorate(el){
    if(el.dataset.siIcon)return;
    const name=el.textContent.trim();
    if(!name)return;
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('class','si-icon-fallback');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    if(name==='more_vert'){
      for(const y of [5,12,19]){const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx','12');dot.setAttribute('cy',y);dot.setAttribute('r','1.8');dot.setAttribute('fill','currentColor');svg.append(dot);}
    }else{
      const p=document.createElementNS(ns,'path');p.setAttribute('d',paths[name]||'M5 5h14v14H5z');p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','2');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');svg.append(p);
    }
    el.dataset.siIcon=name;
    el.append(svg);
  }
  const regions=shell.querySelectorAll('.si-menu,.si-cab');
  for(const region of regions){
    region.querySelectorAll(selector).forEach(decorate);
    new MutationObserver(records=>{
      for(const rec of records)for(const node of rec.addedNodes){
        if(node.nodeType!==1)continue;
        if(node.matches(selector))decorate(node);
        node.querySelectorAll(selector).forEach(decorate);
      }
    }).observe(region,{childList:true,subtree:true});
  }
  if(document.fonts){
    document.fonts.load('24px "Material Symbols Rounded"','notifications forum folder_open satellite_alt').then(faces=>{
      if(!faces.some(face=>face.family.replace(/["']/g,'')==='Material Symbols Rounded'&&face.status==='loaded'))return;
      document.documentElement.classList.add('si-shell-google-icons');
    }).catch(()=>{});
  }
})();
