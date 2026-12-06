if(typeof ServiceWorkerGlobalScope!=="undefined" && self instanceof ServiceWorkerGlobalScope){
var VERSAO = "sistid-m5-v34-indicadores4";
var BASE = self.registration.scope;
var LOCAIS = ["modulo5.html","style.css","script.js","../assets/logoregular.png","../assets/logovermelha.png"].map(function (a) { return new URL(a, BASE).href; });
var CDN = [
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
];
var FONTE_CSS = "https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600&family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400,0,0&display=swap";
var HOSTS = ["cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

function chave(url) {
  var u = new URL(url);
  if (u.origin !== location.origin) return url;
  if (u.pathname.slice(-1) === "/") u.pathname += "modulo5.html";
  u.search = ""; u.hash = "";
  return u.href;
}
function guardavel(r) { return r && (r.ok || r.type === "opaque"); }

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (cache) {
    var tarefas = LOCAIS.map(function (u) { return fetch(u, { cache: "reload" }).then(function (r) { if (r.ok) return cache.put(u, r); }); });
    CDN.forEach(function (u) { tarefas.push(fetch(u, { mode: "cors" }).then(function (r) { if (r.ok) return cache.put(u, r); })); });
    tarefas.push(fetch(FONTE_CSS).then(function (r) {
      var copia = r.clone();
      return cache.put(FONTE_CSS, r).then(function () { return copia.text(); }).then(function (css) {
        var urls = (css.match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || []);
        return Promise.all(urls.map(function (f) { return fetch(f).then(function (x) { if (x.ok) return cache.put(f, x); }); }));
      });
    }));
    return Promise.allSettled(tarefas);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith("sistid-m5-") && k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  if (u.origin !== location.origin && HOSTS.indexOf(u.hostname) < 0) return;
  if (u.searchParams.has("ping")) { e.respondWith(fetch(req)); return; }

  e.respondWith(caches.open(VERSAO).then(function (cache) {
    var k = chave(req.url);
    return cache.match(k).then(function (guardado) {
      var rede = fetch(req).then(function (r) {
        if (guardavel(r)) cache.put(k, r.clone());
        return r;
      });
      if (guardado) { rede.catch(function () {}); return guardado; }   // offline-first
      return rede.catch(function () {
        if (req.mode === "navigate") return cache.match(new URL("modulo5.html", BASE).href);
        return new Response("", { status: 503, statusText: "Offline" });
      });
    });
  }));
});

self.addEventListener("message", function (e) {
  if (!e.data || e.data.tipo !== "atualizar") return;
  var porta = e.ports && e.ports[0];
  e.waitUntil(atualizar().then(function (n) { if (porta) porta.postMessage({ alterados: n }); },
                               function () { if (porta) porta.postMessage({ alterados: 0, erro: true }); }));
});
function atualizar() {
  return caches.open(VERSAO).then(function (cache) {
    return cache.keys().then(function (reqs) {
      var locais = reqs.filter(function (r) { return new URL(r.url).origin === location.origin; });
      return Promise.all(locais.map(function (r) {
        return fetch(r.url, { cache: "reload" }).then(function (nova) {
          if (!nova.ok) return 0;
          return cache.match(r).then(function (velha) {
            var cp = nova.clone();
            var cmp = velha ? Promise.all([velha.clone().arrayBuffer(), nova.clone().arrayBuffer()]).then(function (b) {
              return b[0].byteLength !== b[1].byteLength || new Uint8Array(b[0]).some(function (v, i) { return v !== new Uint8Array(b[1])[i]; });
            }) : Promise.resolve(true);
            return cmp.then(function (mudou) { return cache.put(r, cp).then(function () { return mudou ? 1 : 0; }); });
          });
        }).catch(function () { return 0; });
      })).then(function (rs) { return rs.reduce(function (a, b) { return a + b; }, 0); });
    });
  });
}

}else{

window.m5TerritorioDemo=()=>{let t=window.M5_TERRITORIO_SESSAO;try{t=t||localStorage.getItem("sistid-m5-territorio-demo");}catch{}return Object.hasOwn(window.TERRITORIOS,t)?t:Object.keys(window.TERRITORIOS)[0];};
window.m5DefinirTerritorioDemo=t=>{if(Object.hasOwn(window.TERRITORIOS,t)){try{localStorage.setItem("sistid-m5-territorio-demo",t);}catch{}window.M5_TERRITORIO_SESSAO=t;}};
window.m5MetaAlvo=()=>{try{return decodeURIComponent(location.hash.slice(1).split("/")[1]||"");}catch{return "";}};
window.m5PodeVerMeta=m=>{if(window.SISTID_PERFIS.atual().id!=="lideranca")return true;let loc=m.com?.length?m.com:window.LOCAIS_PACTUADAS[m.id]||[];return loc.some(c=>Object.hasOwn(window.TERRITORIOS[window.m5TerritorioDemo()].comunidades,c));};
window.m5Log=(acao,registro)=>{try{let x=JSON.parse(localStorage.getItem("sistid-m5-logs")||"[]");x.push({acao,registro,perfil:window.SISTID_PERFIS.atual().id,em:new Date().toISOString()});localStorage.setItem("sistid-m5-logs",JSON.stringify(x));}catch{}};
window.m5Toast=(title,msg)=>{let el=document.getElementById("m5-toast");if(!el){el=document.createElement("div");el.id="m5-toast";el.className="toast";el.setAttribute("role","status");el.innerHTML='<div style="flex:1"><strong></strong><div></div></div><button type="button" aria-label="Fechar">×</button>';el.querySelector("button").onclick=()=>el.hidden=true;document.body.append(el);}el.querySelector("strong").textContent=title;el.querySelector("strong+div").textContent=msg;el.hidden=false;clearTimeout(el.timer);el.timer=setTimeout(()=>el.hidden=true,4000);};
let routeAbort;
function routeListen(target,event,fn,options){target.addEventListener(event,fn,{...(typeof options==='object'?options:{}),capture:typeof options==='boolean'?options:!!options?.capture,signal:routeAbort.signal});}

window.TERRITORIOS = {
  "TI Rio Verde": {
    pop: 1280, demandas: [42, 50],
    comunidades: { "Aldeia Nova": 38, "Boa Esperança": 34, "Água Clara": 30, "São Miguel": 26 }
  },
  "Serra Amarela": {
    pop: 640, demandas: [24, 30],
    comunidades: { "Pedra Branca": 22, "Vale Dourado": 18, "Monte Alegre": 15 }
  },
  "Rio Azul": {
    pop: 910, demandas: [31, 36],
    comunidades: { "Cachoeira Azul": 31, "Porto Novo": 24, "Praia Alta": 19 }
  }
};

(function () {
  var T = window.TERRITORIOS;
  function todas() {                       // todas as comunidades dos territórios informados
    var l = [];
    Array.prototype.slice.call(arguments).forEach(function (t) { l = l.concat(Object.keys(T[t].comunidades)); });
    return l;
  }
  var RV = "TI Rio Verde", SA = "Serra Amarela", RA = "Rio Azul";
  window.LOCAIS_PACTUADAS = {
    cobertura:     todas(RV, SA, RA),
    agua:          todas(RV, RA),
    areas:         ["Aldeia Nova", "Boa Esperança", "Água Clara", "Pedra Branca", "Monte Alegre"],
    rondas:        todas(RV, SA),
    familias:      ["Aldeia Nova", "São Miguel", "Cachoeira Azul", "Porto Novo"],
    faturamento:   todas(RA).concat(["Vale Dourado"]),
    saneamento:    ["Boa Esperança", "Água Clara", "São Miguel"].concat(todas(SA)),
    alunos:        ["Aldeia Nova", "Boa Esperança", "Praia Alta"],
    cursos:        ["São Miguel", "Pedra Branca", "Vale Dourado"],
    reunioes:      todas(RV, SA, RA),
    investimento:  todas(RV, RA),
    beneficiarios: todas(RV).concat(["Pedra Branca", "Monte Alegre", "Praia Alta"])
  };
})();

window.DADOS_PERIODO = {
  "2026.1": {
    meses: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
    exec: [11, 16, 21, 23, 29, 31], meta: [15, 21, 26, 26, 31, 36], total: 128,
    fontes: [["IBGE", 24], ["INPE", 48], ["INMET", 24], ["MapBiomas", 48], ["FUNAI", 96]],
    dimensoes: [72, 68, 81, 75, 64, 78]
  },
  "2026.2": {
    meses: ["Jul", "Ago", "Set", "Out", "Nov", "Dez"],
    exec: [27, 30, 32, 35, 36, 38], meta: [32, 34, 36, 38, 40, 42], total: 198,
    fontes: [["IBGE", 20], ["INPE", 60], ["INMET", 30], ["MapBiomas", 50], ["FUNAI", 100]],
    dimensoes: [75, 71, 83, 77, 69, 80],
    comunidades: { "Aldeia Nova": 41, "Boa Esperança": 36, "Água Clara": 33, "São Miguel": 29, "Pedra Branca": 24, "Vale Dourado": 20, "Monte Alegre": 18, "Cachoeira Azul": 33, "Porto Novo": 27, "Praia Alta": 22 }
  }
};

(function () {
  function acoesDaComunidade(sem, nome) {
    var d = window.DADOS_PERIODO[sem];
    if (!d) return 0;
    if (d.comunidades) return d.comunidades[nome] || 0;
    var T = window.TERRITORIOS || {}, t;
    for (t in T) if (Object.prototype.hasOwnProperty.call(T[t].comunidades, nome)) return T[t].comunidades[nome];
    return 0;
  }
  function agregar(per) {
    var sems = per.sems.filter(function (s) { return window.DADOS_PERIODO[s]; }), r, fontes = {}, ordem = [], n = sems.length;
    if (!n) return null;
    r = { meses: [], exec: [], meta: [], total: 0, fontes: [], dimensoes: [0, 0, 0, 0, 0, 0] };
    sems.forEach(function (s) {
      var d = window.DADOS_PERIODO[s];
      r.meses = r.meses.concat(d.meses); r.exec = r.exec.concat(d.exec); r.meta = r.meta.concat(d.meta); r.total += d.total;
      d.fontes.forEach(function (f) { if (!(f[0] in fontes)) { fontes[f[0]] = 0; ordem.push(f[0]); } fontes[f[0]] += f[1]; });
      d.dimensoes.forEach(function (v, i) { r.dimensoes[i] += v; });
    });
    r.fontes = ordem.map(function (k) { return [k, fontes[k]]; });
    r.dimensoes = r.dimensoes.map(function (v) { return Math.round(v / n); });
    r.comunidade = function (nome) { return sems.reduce(function (t, s) { return t + acoesDaComunidade(s, nome); }, 0); };
    return r;
  }
  window.SISTID_DADOS = { agregar: agregar };
})();

function pronto(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }

(function () {
  var CH = "sistid-perfil", INICIAL = "gestor", TELAS = ["visao-geral.html", "indicadores.html", "relatorios.html"];
  var LISTA = [
    { id: "gestor", nome: "Gestor do Programa", sigla: "GE", usuario: "gestor.sistid", telas: null, justificaAtraso: true },
    { id: "lideranca", nome: "Liderança Indígena", sigla: "LI", usuario: "lideranca.sistid", telas: ["visao-geral.html"], justificaAtraso: false }
  ];
  function achar(id) { return LISTA.filter(function (p) { return p.id === id; })[0]; }
  function atual() { var id = null; try { id = localStorage.getItem(CH); } catch (e) {} return achar(id) || achar(INICIAL); }
  function nomeTela(url) { return String(url || "").split("#")[0].split("?")[0].split("/").pop(); }
  function pode(tela) { var p = atual(); return !p.telas || p.telas.indexOf(nomeTela(tela)) >= 0; }
  function trocar(id) {
    if (!achar(id) || atual().id === id) return;
    try { localStorage.setItem(CH, id); } catch (e) { return; }
    window.dispatchEvent(new CustomEvent("m5:perfil",{detail:{perfil:id}}));
  }
  function podeJustificar() { return atual().justificaAtraso === true; }
  window.SISTID_PERFIS = { lista: LISTA, atual: atual, pode: pode, podeJustificar: podeJustificar, trocar: trocar, chave: CH };

})();

(function () {
  var ANO0 = 2026;
  function anoAtual() { return Math.max(ANO0, new Date().getFullYear()); }
  function opc(ano, sem) {
    var o = { ano: ano, tudo: !sem };
    if (sem === 1) { o.sems = [ano + ".1"]; o.ini = ano + "-01-01"; o.fim = ano + "-06-30"; o.rotulo = ano + ".1 (jan a jun)"; o.longo = "Janeiro a junho de " + ano; o.curto = "Jan – jun " + ano; }
    else if (sem === 2) { o.sems = [ano + ".2"]; o.ini = ano + "-07-01"; o.fim = ano + "-12-31"; o.rotulo = ano + ".2 (jul a dez)"; o.longo = "Julho a dezembro de " + ano; o.curto = "Jul – dez " + ano; }
    else { o.sems = [ano + ".1", ano + ".2"]; o.ini = ano + "-01-01"; o.fim = ano + "-12-31"; o.rotulo = ano + ".1 e " + ano + ".2"; o.longo = "Janeiro a dezembro de " + ano; o.curto = "Jan – dez " + ano; }
    o.valor = sem ? ano + "." + sem : String(ano);
    return o;
  }
  function opcoes() { var l = [], a; for (a = anoAtual(); a >= ANO0; a--) l.push(opc(a, 0), opc(a, 1), opc(a, 2)); return l; }
  function padrao() { return opc(anoAtual(), 0); }
  function achar(valor) {
    var m = /^(\d{4})(?:\.([12]))?$/.exec(String(valor || ""));
    return m ? opc(+m[1], m[2] ? +m[2] : 0) : padrao();
  }
  function paraIso(d) {
    var s = String(d || ""), m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
    if (m) return m[3] + "-" + m[2] + "-" + m[1];
    m = /^(\d{4}-\d{2}-\d{2})/.exec(s);
    return m ? m[1] : "";
  }
  function contem(per, data) { var iso = paraIso(data); return !iso || (iso >= per.ini && iso <= per.fim); }
  function valorPara(data) {
    var iso = paraIso(data), v = iso && iso.slice(0, 4);
    return v && opcoes().some(function (o) { return o.valor === v; }) ? v : "";
  }
  function montar(sel) {
    sel.innerHTML = "";
    opcoes().forEach(function (o) { sel.appendChild(new Option(o.rotulo, o.valor)); });
    sel.value = padrao().valor;
    return {
      atual: function () { return achar(sel.value); },
      definir: function (v) { sel.value = v; sel.dispatchEvent(new Event("change")); },
      emPadrao: function () { return sel.value === padrao().valor; }
    };
  }
  window.SISTID_PERIODO = { opcoes: opcoes, padrao: padrao, achar: achar, contem: contem, valorPara: valorPara, paraIso: paraIso, montar: montar };
})();

(function () {
  var A4 = { w: 595.28, h: 841.89 }, ESCALA = 2, RODAPE = 30, TOPO_PAG = 20, FUNDO = "#FAF0E1";
  var TIPOS = { "resumo-visao-geral": { arquivo: "resumo-visao-geral", titulo: "Resumo · Visão geral" } };
  var timer;

  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function dataHora(d) { return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + " · " + p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function dataArq(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }

  function toast(texto) {
    var t = document.getElementById("toast-exportar");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast-exportar"; t.className = "toast"; t.hidden = true; t.setAttribute("role", "status"); t.setAttribute("data-sem-print", "");
      t.innerHTML = '<span></span><button type="button" aria-label="Fechar">✕</button>';
      t.querySelector("button").addEventListener("click", function () { t.hidden = true; });
      document.body.appendChild(t);
    }
    t.querySelector("span").textContent = texto; t.hidden = false;
    clearTimeout(timer); timer = setTimeout(function () { t.hidden = true; }, 4000);
  }

  function medir(raiz, geradoEm) {
    var cab = raiz.querySelector(".so-print"), ocultos = [].slice.call(raiz.querySelectorAll("[data-sem-print]")), antes = [];
    [].forEach.call(raiz.querySelectorAll("[data-gerado]"), function (e) { e.textContent = (window.SISTID_RESUMO_PERIODO ? window.SISTID_RESUMO_PERIODO + " · " : "") + "Gerado em " + geradoEm; });
    if (cab) cab.classList.add("on");
    ocultos.forEach(function (e) { antes.push(e.style.display); e.style.display = "none"; });
    var r0 = raiz.getBoundingClientRect(), blocos = [];
    [].forEach.call(raiz.querySelectorAll(".so-print, .cabeca, .card"), function (e) {
      var r = e.getBoundingClientRect();
      if (r.height > 0) blocos.push({ a: r.top - r0.top, b: r.bottom - r0.top });
    });
    if (cab) cab.classList.remove("on");
    ocultos.forEach(function (e, i) { e.style.display = antes[i]; });
    return { alt: r0.height, blocos: blocos };
  }

  function cortes(total, capPrimeira, capDemais, blocos) {
    var cs = [0], ini = 0, cap = capPrimeira;
    while (total - ini > cap + 1) {
      var lim = ini + cap, corte = lim, mexeu = true, voltas = 0;
      while (mexeu && voltas++ < 50) {
        mexeu = false;
        blocos.forEach(function (b) { if (b.a > ini && b.a < corte - 1 && b.b > corte + 1) { corte = b.a; mexeu = true; } });
      }
      if (corte - ini < cap * 0.3) corte = lim; // bloco maior que a página: corta no limite
      cs.push(corte); ini = corte; cap = capDemais;
    }
    cs.push(total);
    return cs;
  }

  function embutirTextosSvg(clone) {
    var vivos = document.querySelectorAll("svg text"), copias = clone.querySelectorAll("svg text");
    [].forEach.call(vivos, function (v, i) {
      var c = copias[i]; if (!c) return;
      var cs = getComputedStyle(v);
      ["font-family", "font-size", "font-weight", "fill", "text-anchor"].forEach(function (k) { c.style.setProperty(k, cs.getPropertyValue(k)); });
    });
  }

  function montarPdf(canvas, dados, titulo, geradoEm) {
    var d = new window.jspdf.jsPDF({ unit: "pt", format: "a4" }), W = A4.w, H = A4.h;
    var ptPx = W / canvas.width, f = canvas.height / dados.alt;
    var blocos = dados.blocos.map(function (b) { return { a: b.a * f, b: b.b * f }; });
    var cs = cortes(canvas.height, (H - RODAPE) / ptPx, (H - TOPO_PAG - RODAPE) / ptPx, blocos), N = cs.length - 1;
    d.setProperties({ title: titulo + " · SISTID", subject: "Monitoramento e Avaliação · Módulo 5" });
    for (var i = 0; i < N; i++) {
      var sy = Math.round(cs[i]), sh = Math.round(cs[i + 1]) - sy;
      if (sh < 1) continue;
      var fatia = document.createElement("canvas"); fatia.width = canvas.width; fatia.height = sh;
      fatia.getContext("2d").drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
      if (i > 0) d.addPage();
      d.setFillColor(FUNDO); d.rect(0, 0, W, H, "F");
      d.addImage(fatia.toDataURL("image/jpeg", 0.92), "JPEG", 0, i ? TOPO_PAG : 0, W, sh * ptPx, undefined, "FAST");
      d.setFont("helvetica", "normal"); d.setFontSize(8); d.setTextColor("#656565");
      d.text("SISTID · Monitoramento e Avaliação · " + titulo, 24, H - 14);
      d.text("Página " + (i + 1) + " de " + N, W - 24, H - 14, { align: "right" });
    }
    return d.output("blob");
  }

  function salvar(blob, nome) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function exportar(btn, tipo) {
    if (btn.disabled) return;
    if (!window.html2canvas || !window.jspdf) { toast("Não foi possível carregar o gerador de PDF. Verifique a conexão."); return; }
    var raiz = document.querySelector(".tela main"); if (!raiz) return;
    var rotulo = btn.textContent, y0 = window.pageYOffset, agora = new Date(), geradoEm = dataHora(agora), dados;
    btn.disabled = true; btn.textContent = "Gerando PDF…";
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      window.scrollTo(0, 0);
      [].forEach.call(raiz.querySelectorAll("svg[data-anim]"), function (s) { if (window.concluirGrafico) window.concluirGrafico(s); });
      dados = medir(raiz, geradoEm);
      return window.html2canvas(raiz, {
        scale: ESCALA, backgroundColor: FUNDO, useCORS: true, logging: false,
        ignoreElements: function (e) { return e.hasAttribute && e.hasAttribute("data-sem-print"); },
        onclone: function (c) {
          var cab = c.querySelector(".so-print"); if (cab) cab.classList.add("on");
          var st = c.createElement("style");
          st.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}"; // barras já no tamanho final
          c.head.appendChild(st);
          embutirTextosSvg(c);
        }
      });
    }).then(function (canvas) {
      salvar(montarPdf(canvas, dados, tipo.titulo, geradoEm), tipo.arquivo + "-" + dataArq(agora) + ".pdf");
      toast("Resumo exportado em PDF.");
    }).catch(function () {
      toast("Não foi possível gerar o PDF. Tente novamente.");
    }).then(function () {
      btn.disabled = false; btn.textContent = rotulo; window.scrollTo(0, y0);
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-exportar]");
    var tipo = b && TIPOS[b.getAttribute("data-exportar")];
    if (tipo) { e.preventDefault(); exportar(b, tipo); }
  });
})();

(function () {
  var BASE = 160; // y do eixo zero nos gráficos de linha

  function suave(t) { return 1 - Math.pow(1 - t, 3); }          // easeOutCubic
  function freio(t) { return 1 - Math.pow(1 - t, 4); }          // easeOutQuart: desacelera até parar

  function rodar(svg, dur, passo, soPreparar) {
    if (svg._anim) cancelAnimationFrame(svg._anim);
    svg._passo = passo;
    var ini = null;
    function quadro(agora) {
      if (ini === null) ini = agora;
      var t = Math.min((agora - ini) / dur, 1);
      passo(t);
      svg._anim = t < 1 ? requestAnimationFrame(quadro) : null;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { passo(1); return; }
    passo(0);
    if (soPreparar) return;
    svg._anim = requestAnimationFrame(quadro);
  }

  function linha(svg, pre) {
    var pls = [].map.call(svg.querySelectorAll("polyline"), function (p) {
      if (!p._pts) p._pts = p.getAttribute("points").trim().split(/\s+/).map(function (s) { var c = s.split(","); return [+c[0], +c[1]]; });
      return { el: p, pts: p._pts };
    });
    var cs = [].map.call(svg.querySelectorAll("circle"), function (c) { if (c._y === undefined) c._y = +c.getAttribute("cy"); return { el: c, y: c._y }; });
    var ms = [].map.call(svg.querySelectorAll("path[stroke-dasharray]"), function (p) {
      var m = /^M\s*[\d.]+\s+([\d.]+)/.exec(p.getAttribute("d") || ""); return m ? { el: p, y: +m[1] } : null;
    }).filter(Boolean);
    function passo(t) {
      var e = suave(t);
      pls.forEach(function (o) { o.el.setAttribute("points", o.pts.map(function (p) { return p[0] + "," + (BASE + (p[1] - BASE) * e).toFixed(1); }).join(" ")); });
      cs.forEach(function (o) { o.el.setAttribute("cy", (BASE + (o.y - BASE) * e).toFixed(1)); });
      ms.forEach(function (o) { o.el.setAttribute("transform", "translate(0 " + ((BASE - o.y) * (1 - e)).toFixed(1) + ")"); });
    }
    rodar(svg, 220, passo, pre);
  }

  function rosca(svg, pre) {
    var g = svg.querySelector("[data-rosca]"); if (!g) return;
    var cx = g.getAttribute("data-cx") || 60, cy = g.getAttribute("data-cy") || 60;
    var fim = -90, voltas = 0; // gira 2 voltas e para em -90° (posição original: começa no topo)
    rodar(svg, 220, function (t) {
      g.setAttribute("transform", "rotate(" + (fim - 360 * voltas * (1 - freio(t))).toFixed(2) + " " + cx + " " + cy + ")");
      g.style.opacity = Math.min(t * 5, 1);
    }, pre);
  }

  function radar(svg, pre) {
    var el = svg.querySelector("[data-radar]"); if (!el) return;
    var cx = +el.getAttribute("data-cx"), cy = +el.getAttribute("data-cy");
    rodar(svg, 220, function (t) {
      var s = Math.max(suave(t), 0.001);
      el.setAttribute("transform", "translate(" + cx + " " + cy + ") scale(" + s.toFixed(4) + ") translate(" + (-cx) + " " + (-cy) + ")");
    }, pre);
  }

  window.animarGrafico = function (svg, pre) {
    if (!svg) return;
    if (svg.querySelector("[data-rosca]")) rosca(svg, pre);
    else if (svg.querySelector("[data-radar]")) radar(svg, pre);
    else linha(svg, pre);
  };

  window.concluirGrafico = function (svg) {
    if (!svg) return;
    if (svg._anim) { cancelAnimationFrame(svg._anim); svg._anim = null; }
    if (svg._passo) svg._passo(1);
  };

  function iniciar() {
    var alvos = document.querySelectorAll("svg[data-anim]");
    if (!alvos.length) return;
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); window.animarGrafico(e.target); } });
    }, { threshold: 0.35 }) : null;
    [].forEach.call(alvos, function (s) {
      if (io) { window.animarGrafico(s, true); io.observe(s); } // estado inicial já zerado: não "pisca" completo
      else window.animarGrafico(s);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

pronto(function () {
  var CH = "sistid-resumo-metas", CH_N = "sistid-notificacoes", DIAS = 30, MAX = 100;
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var PADRAO = [
    { id: "cursos", titulo: "Quantidade de cursos oferecidos", cls: "alta", res: "7 cursos", meta: "12 cursos", alc: 58, cat: "Social, Saúde e Educação", atual: "29/06/2026" },
    { id: "rondas", titulo: "Rondas de vigilância territorial", cls: "alta", res: "16 rondas", meta: "24 rondas", alc: 67, cat: "Gestão Ambiental e Territorial", atual: "30/06/2026" }
  ];

  var alvo = document.getElementById("si-notifications");
  if (!alvo) return;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function parseData(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s)); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
  function dataCurta(d) { return (d.getDate() < 10 ? "0" : "") + d.getDate() + " " + MESES[d.getMonth()] + " " + d.getFullYear(); }

  var hist = [];
  function lerHist() { try { var v = JSON.parse(localStorage.getItem(CH_N)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravarHist() { try { localStorage.setItem(CH_N, JSON.stringify(hist)); } catch (e) {} }
  function ordenar(l) { l.sort(function (x, y) { return (parseData(y.recebido) || 0) - (parseData(x.recebido) || 0) || String(x.titulo).localeCompare(String(y.titulo), "pt-BR"); }); }

  function sincronizar() {
    var lista = PADRAO, agora = new Date(), tem = {}, novo = false;
    try { var r = JSON.parse(localStorage.getItem(CH)); if (r && Array.isArray(r.alertas)) lista = r.alertas; } catch (e) {}
    hist = lerHist();
    hist.forEach(function (n) { tem[n.key] = 1; });
    lista.forEach(function (a) {
      var d = a && a.cls === "alta" && typeof a.id === "string" ? (a.prazo ? new Date(a.prazo+"T00:00:00") : parseData(a.atual)) : null, key;
      if (!d || Math.floor((agora - d) / 86400000) < DIAS) return;
      key = a.id + "|" + (a.prazo || a.atual);
      if (tem[key]) return;
      hist.push({ key: key, id: a.id, titulo: a.titulo, res: a.res, meta: a.meta, alc: a.alc, cat: a.cat || "", recebido: agora.toLocaleDateString("pt-BR"), prazo:a.prazo||"", com:a.com||window.LOCAIS_PACTUADAS[a.id]||[], lida: false });
      tem[key] = 1; novo = true;
    });
    if (novo) { ordenar(hist); gravarHist(); }
  }

  var wrap=el("div","si-notif-wrap"),btn=alvo,pop=el("div","sino-pop");
  btn.parentNode.insertBefore(wrap,btn);wrap.appendChild(btn);wrap.appendChild(pop);
  btn.setAttribute("aria-haspopup","dialog");btn.setAttribute("aria-expanded","false");
  pop.id="sino-pop";pop.hidden=true;pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Notificações");btn.setAttribute("aria-controls",pop.id);
  function naoLidas() { return hist.filter(function (n) { return !n.lida && window.m5PodeVerMeta(n); }).length; }
  function marcador() {
    var n = naoLidas();
    btn.dataset.unread=String(n>0);
    btn.setAttribute("aria-label", n ? n + (n === 1 ? " notificação nova" : " notificações novas") : "Notificações");
  }

  function desenhar() {
    var n = hist.filter(window.m5PodeVerMeta).length, novas = naoLidas();
    pop.textContent = "";
    var cab = el("div", "sino-cab");
    cab.appendChild(el("b", "", "Notificações"));
    cab.appendChild(el("small", "", n ? n + (n === 1 ? " notificação" : " notificações") + (novas ? " · " + novas + (novas === 1 ? " nova" : " novas") : "") + " · metas atrasadas há " + DIAS + " dias ou mais" : "Metas atrasadas há " + DIAS + " dias ou mais"));
    pop.appendChild(cab);
    if (!n) { pop.appendChild(el("p", "sino-vazio", "Nenhuma notificação por enquanto.")); return; }
    var ul = el("ul", "sino-lista");
    var comLink = !window.SISTID_PERFIS || window.SISTID_PERFIS.pode("indicadores.html");
    hist.filter(window.m5PodeVerMeta).forEach(function (o) {
      var li = el("li", o.lida ? "lida" : "nova"), a = el(comLink ? "a" : "div", "sino-item"), t = el("b", "", o.titulo);
      if (comLink) a.href = "#indicadores/" + encodeURIComponent(o.id);
      if (!o.lida) t.appendChild(el("span", "sino-tag", "Nova"));
      a.appendChild(t);
      a.appendChild(el("span", "sino-det", o.res + " de " + o.meta + " (" + o.alc + "%)" + (o.cat ? " · " + o.cat : "") + (!comLink ? " · Resultado integral da meta" : "")));
      var rod = el("span", "sino-data"), d = parseData(o.recebido);
      rod.appendChild(document.createTextNode("Alerta recebido em "));
      rod.appendChild(el("b", "", d ? dataCurta(d) : String(o.recebido)));
      a.appendChild(rod);
      li.appendChild(a); ul.appendChild(li);
    });
    pop.appendChild(ul);
  }

  function abrir(sim) {
    if (sim) {
      sincronizar(); desenhar();
      if (naoLidas()) { hist.filter(window.m5PodeVerMeta).forEach(function (n) { n.lida = true; }); gravarHist(); }
      marcador();
    }
    pop.hidden = !sim; btn.setAttribute("aria-expanded", sim ? "true" : "false");
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); abrir(pop.hidden); });
  pop.addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("click", function () { if (!pop.hidden) abrir(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { abrir(false); btn.focus(); } });
  window.addEventListener("storage", function (e) { if (e.key === CH || e.key === CH_N) { if (pop.hidden) { sincronizar(); marcador(); } } });
  window.addEventListener("pageshow", function () { if (pop.hidden) { sincronizar(); marcador(); } });
  window.m5AtualizarSino=function(){sincronizar();marcador();};window.m5FecharSino=function(){abrir(false);};sincronizar(); marcador();
});

(function () {
  var CH = "sistid-sincronizacao", SES = "sistid-sessao", ouvintes = [];
  function p(n) { return n < 10 ? "0" + n : "" + n; }
  function fmt(d) {
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + " · " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function ler() { try { return localStorage.getItem(CH); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(CH, v); } catch (e) {} }
  function online() {
    try { if (typeof window.top.__sistidOnline === "boolean") return window.top.__sistidOnline; } catch (e) {}
    return navigator.onLine !== false;
  }

  var nova = true;
  try { nova = !sessionStorage.getItem(SES); sessionStorage.setItem(SES, "1"); } catch (e) {}
  var atual = ler();
  if ((nova || !atual) && online()) { atual = new Date().toISOString(); gravar(atual); }

  function mostrar() {
    var txt;
    if (!atual) txt = online() ? "" : "Offline · ainda não há dados sincronizados neste aparelho";
    else txt = (online() ? "Dados locais atualizados em " : "Offline · última atualização local em ") + fmt(new Date(atual));
    document.querySelectorAll("[data-sync]").forEach(function (e) { e.textContent = txt; });
  }
  window.sincronizar = function () {
    if (!online()) return;            // sem internet não há sincronização: mantém a data da última
    atual = new Date().toISOString(); gravar(atual); mostrar();
  };
  window.SISTID = {
    get online() { return online(); },
    aoAtualizar: function (fn) { if (typeof fn === "function") ouvintes.push(fn); }
  };

  window.addEventListener("message", function (e) {
    var m = e.data;
    if (e.origin !== location.origin || !m || m.sistid !== "conexao") return;
    atual = ler() || atual; mostrar();
    if (m.online && m.sync) ouvintes.forEach(function (fn) { try { fn(); } catch (x) {} });
  });
  window.addEventListener("storage", function (e) { if (e.key === CH) { atual = ler() || atual; mostrar(); } });
  window.addEventListener("online", mostrar); window.addEventListener("offline", mostrar);
  pronto(mostrar);
  window.m5MostrarSync=mostrar;
})();

function init_visao_geral(){

(function () {
  var sel = document.getElementById("f-periodo"), P = window.SISTID_PERIODO.montar(sel);
  window.PERIODO_VG = { atual: P.atual, aoMudar: function (fn) { sel.addEventListener("change", fn); } };
  function titulo() { window.SISTID_RESUMO_PERIODO = "Período: " + P.atual().longo; }
  titulo(); sel.addEventListener("change", titulo);
})();
  
;

(function () {
  var CH = "sistid-resumo-metas", MAX_ALERTAS = 5, MAX_EXTRA = 4, DIAS_PARADO = 30;
  var PADRAO_LISTA = [
    { id: "faturamento", titulo: "Faturamento anual", cls: "alta", cumprida: false, alc: 35, res: "R$ 168 mil", meta: "R$ 480 mil", falta: "", resp: "Rafael Nogueira · Associações e Cooperativas Produtivas", cat: "Econômico", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-12-31" },
    { id: "cursos", titulo: "Quantidade de cursos oferecidos", cls: "alta", cumprida: false, alc: 58, res: "7 cursos", meta: "12 cursos", falta: "", resp: "Marcos Teixeira · Equipe de Educação e Formação", cat: "Social, Saúde e Educação", atual: "29/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "rondas", titulo: "Rondas de vigilância territorial", cls: "alta", cumprida: false, alc: 67, res: "16 rondas", meta: "24 rondas", falta: "", resp: "Roberto Alves · Equipe de Proteção Territorial", cat: "Gestão Ambiental e Territorial", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "investimento", titulo: "Investimento anual", cls: "media", cumprida: false, alc: 45, res: "R$ 1,08 milhão", meta: "R$ 2,4 milhões", falta: "", resp: "André Cardoso · Articulação de Políticas Públicas", cat: "Políticas Públicas", atual: "26/06/2026", criada: "2026-01-01", prazo: "2026-12-31" },
    { id: "areas", titulo: "Áreas em recuperação", cls: "media", cumprida: false, alc: 70, res: "35 ha", meta: "50 ha", falta: "15 ha", resp: "Juliana Prado · Equipe Ambiental", cat: "Gestão Ambiental e Territorial", atual: "29/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "cobertura", titulo: "Cobertura territorial monitorada", cls: "media", cumprida: false, alc: 80, res: "72%", meta: "90%", falta: "18%", resp: "Mariana Tavares · Coordenação de Monitoramento Territorial", cat: "Gestão Ambiental e Territorial", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "familias", titulo: "Famílias produtoras", cls: "media", cumprida: false, alc: 80, res: "96 famílias", meta: "120 famílias", falta: "24 famílias", resp: "Patrícia Lima · Equipe de Desenvolvimento Econômico", cat: "Econômico", atual: "28/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "saneamento", titulo: "Saneamento básico", cls: "media", cumprida: false, alc: 92, res: "78%", meta: "85%", falta: "7%", resp: "Luciana Ferraz · Equipe de Saúde e Saneamento", cat: "Social, Saúde e Educação", atual: "27/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "agua", titulo: "Pontos de água monitorados", cls: "cumprida", cumprida: true, alc: 100, res: "12 pontos", meta: "12 pontos", falta: "", resp: "Carlos Mendes · Equipe de Recursos Hídricos", cat: "Gestão Ambiental e Territorial", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "alunos", titulo: "Alunos em formação", cls: "cumprida", cumprida: true, alc: 104, res: "312 alunos", meta: "300 alunos", falta: "", resp: "Helena Barros · Coordenação de Formação", cat: "Social, Saúde e Educação", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "reunioes", titulo: "Reuniões comunitárias realizadas", cls: "cumprida", cumprida: true, alc: 110, res: "22 reuniões", meta: "20 reuniões", falta: "", resp: "Sônia Oliveira · Equipe de Governança e Articulação", cat: "Governança Territorial", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" },
    { id: "beneficiarios", titulo: "Beneficiários", cls: "cumprida", cumprida: true, alc: 115, res: "1.150 pessoas", meta: "1.000 pessoas", falta: "", resp: "Beatriz Souza · Equipe de Acesso a Direitos", cat: "Políticas Públicas", atual: "30/06/2026", criada: "2026-01-01", prazo: "2026-06-30" }
  ];
  var PRAZOS = { faturamento: "2026-12-31", investimento: "2026-12-31" }, PRAZO_PADRAO = "2026-06-30";
  (function () {
    var d = new Date(), hoje = d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate();
    PADRAO_LISTA.forEach(function (m) {
      m.prazo = PRAZOS[m.id] || PRAZO_PADRAO;
      if (!m.cumprida) m.cls = m.prazo < hoje ? "alta" : "media";
    });
  })();
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var VER_METAS = !window.SISTID_PERFIS || window.SISTID_PERFIS.pode("indicadores.html");

  function ler() {
    try {
      var r = JSON.parse(localStorage.getItem(CH));
      if (r && Array.isArray(r.lista)) return r;
    } catch (e) {}
    return null;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function dataCurta(s) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s));
    return m && MESES[+m[2] - 1] ? m[1] + " " + MESES[+m[2] - 1] + " " + m[3] : String(s || "");
  }

  function mostrarCard(r) {
    var a = document.getElementById("k-metas-and"), t = document.getElementById("k-metas-tot");
    var cu = document.getElementById("k-cumpridas"), cut = document.getElementById("k-cumpridas-tot");
    if (!a || !t) return;
    if (cu && cut) {
      cu.textContent = r.total - r.andamento;
      cut.textContent = "de " + r.total + (r.total === 1 ? " meta criada" : " metas criadas");
    }
    a.textContent = r.andamento;
    var card = document.getElementById("k-metas-card");
    if (card && typeof r.media === "number") {
      var f = r.total === 0 ? "neutro" : r.andamento === 0 ? "ok" : r.atrasadas > 0 ? "atrasado" : "atencao";
      card.className = card.className.replace(/\s*faixa-\S+/g, "") + " faixa-" + f;
      card.title = "Alcance médio das metas: " + r.media + "%" + (r.atrasadas > 0 ? " · " + plural(r.atrasadas, "meta atrasada", "metas atrasadas") : "");
    }
    if (Number.isInteger(r.naoIniciadas) && r.naoIniciadas >= 0 && r.naoIniciadas <= r.andamento) {
      t.textContent = (r.andamento - r.naoIniciadas) + " em andamento · " + r.naoIniciadas + (r.naoIniciadas === 1 ? " não iniciada" : " não iniciadas");
    } else {
      t.textContent = "em andamento ou não iniciadas"; // resumo salvo antes de existir a contagem de não iniciadas
    }
  }

  function linhaAlerta(a) {
    var esq = el("div"), dir = el("div"), link = el("a", "", "Ver alerta →");
    esq.appendChild(el("b", "", a.titulo + (a.cls === "alta" ? " atrasada" : " em andamento")));
    esq.appendChild(el("small", "", a.res + " · meta de " + a.meta + " (" + a.alc + "%) · " + a.cat + " · Responsável: " + a.resp));
    dir.appendChild(document.createTextNode(dataCurta(a.atual)));
    dir.appendChild(el("span", "badge " + a.cls, a.cls === "alta" ? "● Atrasada" : "● Em andamento"));
    link.href = "#indicadores/" + encodeURIComponent(a.id);
    if (VER_METAS) dir.appendChild(link);
    var linha = el("div", "alerta");
    linha.appendChild(esq); linha.appendChild(dir);
    return linha;
  }

  function mostrarAlertas(r) {
    var box = document.getElementById("alertas-metas"), leg = document.getElementById("alertas-leg");
    if (!box || !leg || !Array.isArray(r.alertas)) return;
    var lista = r.alertas.filter(function (a) {
      return a && typeof a.id === "string" && typeof a.titulo === "string" && (a.cls === "alta" || a.cls === "media");
    });
    var FIXOS = 1; // "Consolidação dos registros de campo" não é uma meta e continua sempre na página
    var total = lista.length + FIXOS;
    leg.textContent = plural(total, "alerta aberto", "alertas abertos") + " · priorize os acompanhamentos do território";
    box.textContent = "";
    lista.slice(0, MAX_ALERTAS).forEach(function (a) { box.appendChild(linhaAlerta(a)); });
    var resto = lista.length - MAX_ALERTAS;
    if (resto > 0) {
      var linha = el("div", "alerta"), c = el("div"), s = el("small", "", "+ " + plural(resto, "alerta de meta", "alertas de metas") + (VER_METAS ? " · " : ""));
      var l = el("a", "", "ver em Indicadores e metas →"); l.href = "#indicadores";
      if (VER_METAS) s.appendChild(l); c.appendChild(s); linha.appendChild(c); box.appendChild(linha);
    }
  }

  function parseData(s) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s));
    return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
  }
  function linhaExtra(titulo, sub, dir, id) {
    var esq = el("div"), d = el("div"), link = el("a", "", "Ver →");
    esq.appendChild(el("b", "", titulo));
    esq.appendChild(el("small", "", sub));
    dir.forEach(function (n) { d.appendChild(n); });
    link.href = "#indicadores/" + encodeURIComponent(id);
    if (VER_METAS) d.appendChild(link);
    var linha = el("div", "alerta");
    linha.appendChild(esq); linha.appendChild(d);
    return linha;
  }
  function maisLinha(resto, singular, plural_) {
    var linha = el("div", "alerta"), c = el("div"), s = el("small", "", "+ " + plural(resto, singular, plural_) + (VER_METAS ? " · " : ""));
    var l = el("a", "", "ver em Indicadores e metas →"); l.href = "#indicadores";
    if (VER_METAS) s.appendChild(l); c.appendChild(s); linha.appendChild(c);
    return linha;
  }
  function vazio(txt) { var l = el("div", "alerta"), c = el("div"); c.appendChild(el("small", "", txt)); l.appendChild(c); return l; }

  function mostrarParados(alertas) {
    var box = document.getElementById("parados-lista"), leg = document.getElementById("parados-leg");
    if (!box || !leg) return;
    var hoje = new Date(), lista = [];
    (alertas || []).forEach(function (a) {
      var d = a && parseData(a.atual), dias = d ? Math.floor((hoje - d) / 86400000) : 0;
      if (a && typeof a.id === "string" && (a.cls === "alta" || a.cls === "media") && dias >= DIAS_PARADO) lista.push({ a: a, dias: dias });
    });
    lista.sort(function (x, y) { return y.dias - x.dias; });
    leg.textContent = lista.length
      ? plural(lista.length, "alerta aberto", "alertas abertos") + " há pelo menos " + DIAS_PARADO + " dias sem atualização"
      : "Alertas abertos há pelo menos " + DIAS_PARADO + " dias sem atualização";
    box.textContent = "";
    if (!lista.length) { box.appendChild(vazio("Nenhum alerta parado. Tudo foi atualizado nos últimos " + DIAS_PARADO + " dias.")); return; }
    lista.slice(0, MAX_EXTRA).forEach(function (o) {
      box.appendChild(linhaExtra(o.a.titulo, "Última atualização em " + dataCurta(o.a.atual) + " · " + o.a.resp,
        [el("span", "badge " + o.a.cls, "● " + o.dias + " dias")], o.a.id));
    });
    if (lista.length > MAX_EXTRA) box.appendChild(maisLinha(lista.length - MAX_EXTRA, "alerta parado", "alertas parados"));
  }

  function mostrarProximas(lista) {
    var box = document.getElementById("proximas-lista"), leg = document.getElementById("proximas-leg");
    if (!box || !leg) return;
    lista = (lista || []).filter(function (m) { return m && typeof m.id === "string" && m.alc >= 70 && m.alc < 100; });
    leg.textContent = lista.length
      ? plural(lista.length, "meta falta pouco", "metas faltam pouco") + " para chegar a 100%"
      : "Metas acima de 70% que ainda não chegaram a 100%";
    box.textContent = "";
    if (!lista.length) { box.appendChild(vazio("Nenhuma meta perto de bater no momento.")); return; }
    lista.slice(0, MAX_EXTRA).forEach(function (m) {
      var falta = String(m.falta).replace(/%$/, " p.p."), barra = el("div", "prog");
      var i = el("i"); i.style.setProperty("--p", m.alc + "%");
      barra.appendChild(i); barra.appendChild(document.createTextNode(m.alc + "%"));
      barra.style.display = "inline-flex"; barra.style.marginRight = "14px";
      box.appendChild(linhaExtra(m.titulo, "Falta" + (/^1(\s|$)/.test(falta) ? " " : "m ") + falta + " · " + m.res + " de " + m.meta, [barra], m.id));
    });
    if (lista.length > MAX_EXTRA) box.appendChild(maisLinha(lista.length - MAX_EXTRA, "meta próxima", "metas próximas"));
  }

  function metasDoPeriodo() {
    var r = ler(), per = window.PERIODO_VG.atual(), base = r ? r.lista : PADRAO_LISTA;
    return base.filter(function (m) { if(!m || typeof m.id!=="string" || !window.SISTID_PERIODO.contem(per,m.criada) || !window.m5PodeVerMeta(m)) return false; var t=document.getElementById("f-territorio").value,c=document.getElementById("f-comunidade").value,loc=m.com||window.LOCAIS_PACTUADAS[m.id]||[]; return c?loc.includes(c):t?loc.some(x=>Object.hasOwn(window.TERRITORIOS[t].comunidades,x)):true; });
  }
  function resumir(lista) {
    var total = lista.length, cumpridas = 0, nao = 0, atrasadas = 0, soma = 0, alertas = [], proximas = [];
    lista.forEach(function (m) {
      var pc = parseInt(m.alc, 10) || 0;
      soma += Math.min(pc, 100);
      if (m.cumprida) { cumpridas++; return; }
      if (m.naoIniciada) nao++;
      if (m.cls === "alta") atrasadas++;
      if (m.cls === "alta" || m.cls === "media") alertas.push(m);
      if (pc >= 70 && pc < 100 && m.falta) proximas.push(m);
    });
    alertas.sort(function (a, b) { return (a.cls === b.cls ? 0 : a.cls === "alta" ? -1 : 1) || a.alc - b.alc; });
    proximas.sort(function (a, b) { return b.alc - a.alc; });
    return { total: total, andamento: total - cumpridas, naoIniciadas: nao, atrasadas: atrasadas, media: total ? Math.round(soma / total) : 0, alertas: alertas, proximas: proximas };
  }
  function mostrar() {
    var lista=metasDoPeriodo(),r=resumir(lista);
    mostrarCard(r);
    mostrarParados(r.alertas);
    mostrarProximas(r.proximas);
    var recorte=document.getElementById("f-comunidade").value||document.getElementById("f-territorio").value;
    if(recorte){
      ["k-cumpridas-tot","k-metas-tot"].forEach(id=>{document.getElementById(id).textContent+=" · Metas que abrangem o recorte";});
      ["parados-leg","proximas-leg"].forEach(id=>{document.getElementById(id).textContent+=" · Resultados integrais das metas que abrangem o recorte";});
    }
  }
  mostrar();
  window.PERIODO_VG.aoMudar(mostrar); document.getElementById("f-territorio").addEventListener("change",()=>queueMicrotask(mostrar));document.getElementById("f-comunidade").addEventListener("change",mostrar);
  routeListen(window,"storage", function (e) { if (e.key === CH) mostrar(); }); // outra aba mudou as metas
  routeListen(window,"pageshow", mostrar); // voltar pelo histórico do navegador
})();
  
;

(function () {
  var NS = "http://www.w3.org/2000/svg", COR = ["#A0191E", "#EB5A23", "#FAAA28", "#656565", "#D9A3A5"];
  var DIMS = ["Gestão Ambiental e Territorial", "Econômico", "Social, Saúde e Educação", "Governança Territorial", "Políticas Públicas", "Territorial"];
  var primeira = true;
  function sv(tag, atr, txt) {
    var e = document.createElementNS(NS, tag), k;
    for (k in atr) e.setAttribute(k, atr[k]);
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function porId(id) { return document.getElementById(id); }
  function vazio(cardId, sim) {
    var c = porId(cardId);
    [].forEach.call(c.querySelectorAll("[data-corpo]"), function (e) { e.style.display = sim ? "none" : ""; });
    c.querySelector("[data-vazio]").style.display = sim ? "" : "none";
  }
  function animar(svg) { if (!primeira && window.animarGrafico) window.animarGrafico(svg); }

  function evolucao(d, per) {
    var svg = porId("evo-svg"), n = d.exec.length, max = Math.max.apply(null, d.exec.concat(d.meta)), topo = Math.max(20, Math.ceil(max / 20) * 20), i;
    var passo = n > 1 ? 500 / (n - 1) : 0;
    function x(k) { return n===1?290:40+k*passo; }
    function y(v) { return (160 - v / topo * 140).toFixed(1); }
    svg.textContent = "";
    var grade = sv("g", { stroke: "#DFD4C5" }), rot = sv("g", { "text-anchor": "end" }), eixo = sv("g", { "text-anchor": "middle" });
    for (i = 0; i <= 4; i++) {
      var yy = 20 + i * 35;
      grade.appendChild(sv("path", { d: "M40 " + yy + "H560" }));
      rot.appendChild(sv("text", { x: 30, y: yy + 4 }, String(topo * (4 - i) / 4)));
    }
    d.meses.forEach(function (m, k) { eixo.appendChild(sv("text", { x: x(k), y: 185 }, m)); });
    svg.appendChild(grade); svg.appendChild(rot); svg.appendChild(eixo);
    if(d.meta.length)svg.appendChild(sv("polyline", { points: d.meta.map(function (v, k) { return x(k) + "," + y(v); }).join(" "), fill: "none", stroke: "#FAAA28", "stroke-width": 2, "stroke-dasharray": "6 4" }));
    svg.appendChild(sv("polyline", { points: d.exec.map(function (v, k) { return x(k) + "," + y(v); }).join(" "), fill: "none", stroke: "#A0191E", "stroke-width": 2.5 }));
    var pts = sv("g", { fill: "#A0191E" });
    d.exec.forEach(function (v, k) { pts.appendChild(sv("circle", { cx: x(k), cy: y(v), r: 3 })); });
    svg.appendChild(pts);
    porId("evo-leg").textContent = per.longo + " · " + d.total + " ações executadas";
    animar(svg);
  }

  function fontes(d, per) {
    var tot = d.fontes.reduce(function (s, f) { return s + f[1]; }, 0), g = porId("rosca-g"), lista = porId("fontes-lista"), desloc = 0;
    g.textContent = ""; lista.textContent = "";
    var arred=d.fontes.map(f=>tot?f[1]/tot*100:0), inteiros=arred.map(Math.floor); if(tot){var resto=100-inteiros.reduce((a,b)=>a+b,0);arred.map((v,i)=>[v-inteiros[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,resto).forEach(x=>inteiros[x[1]]++);}
    d.fontes.forEach(function (f, i) {
      var pct = tot ? f[1] / tot * 100 : 0, p = el("p"), s = el("span"), b = el("b", "", inteiros[i] + "%");
      g.appendChild(sv("circle", { cx: 60, cy: 60, r: 45, pathLength: 100, stroke: COR[i % COR.length], "stroke-dasharray": pct + " " + (100 - pct), "stroke-dashoffset": -desloc }));
      desloc += pct;
      var pt = el("i", "pt"); pt.style.background = COR[i % COR.length];
      s.appendChild(pt); s.appendChild(document.createTextNode(f[0])); s.appendChild(el("small", "", f[1] + " registros"));
      p.appendChild(s); p.appendChild(b); lista.appendChild(p);
    });
    porId("rosca-n").textContent = tot;
    porId("rosca-svg").setAttribute("aria-label", tot + " registros validados por fonte");
    porId("fontes-leg").textContent = "Origem dos registros utilizados no monitoramento · " + per.curto;
    animar(porId("rosca-svg"));
  }

  function dimensoes(d, per) {
    var pts = d.dimensoes.map(function (v, k) {
      var a = (-90 + 60 * k) * Math.PI / 180, r = Math.min(Math.max(v, 0), 100) / 100 * 70;
      return (100 + r * Math.cos(a)).toFixed(1) + "," + (100 + r * Math.sin(a)).toFixed(1);
    }).join(" ");
    porId("radar-poly").setAttribute("points", pts);
    var lista = porId("dim-lista"); lista.textContent = "";
    DIMS.forEach(function (nome, k) { var p = el("p", "", nome + " "); p.appendChild(el("b", "", d.dimensoes[k] + "/100")); lista.appendChild(p); });
    porId("dim-leg").textContent = "Índice sintético de 0 a 100 · " + per.curto;
    animar(porId("radar-poly").ownerSVGElement);
  }

  function desenhar() {
    var per=window.PERIODO_VG.atual(),d=window.SISTID_DADOS.agregar(per),lider=window.SISTID_PERFIS.atual().id==="lideranca",t=porId("f-territorio").value,c=porId("f-comunidade").value;
    var restrito=!!t||!!c, legenda=porId("card-evolucao").querySelector(".legenda"), metaLegenda=legenda.lastElementChild;
    ["card-evolucao","card-fontes","card-dimensoes"].forEach(function(id){vazio(id,!d);porId(id).querySelector("[data-vazio]").textContent="Sem dados registrados neste período.";});
    if(!d){porId("evo-local").hidden=true;porId("evo-leg").textContent=per.longo;porId("fontes-leg").textContent=per.curto;porId("dim-leg").textContent=per.curto;return;}
    metaLegenda.hidden=false;
    porId("evo-svg").setAttribute("aria-label","Linha de ações executadas e meta mensal no período");
    evolucao(d,per);fontes(d,per);dimensoes(d,per);
    if(restrito||lider){["evo-leg","fontes-leg","dim-leg"].forEach(id=>{porId(id).textContent+=" · Consolidado do programa (dados de demonstração, sem recorte territorial)";});}
    var localNota=porId("evo-local");
    localNota.hidden=!lider;
    if(lider){
      t=t||window.m5TerritorioDemo();
      var comunidades=c&&Object.hasOwn(window.TERRITORIOS[t].comunidades,c)?[c]:Object.keys(window.TERRITORIOS[t].comunidades);
      var sems=per.sems.filter(s=>window.DADOS_PERIODO[s]);
      localNota.textContent="Ações no recorte selecionado: "+sems.map(s=>{var agregado=window.SISTID_DADOS.agregar({sems:[s]});return s.replace("."," / S")+": "+comunidades.reduce((n,x)=>n+agregado.comunidade(x),0);}).join(" · ");
    }
  }
  desenhar();
  primeira = false;
  window.PERIODO_VG.aoMudar(desenhar);document.getElementById("f-territorio").addEventListener("change",()=>queueMicrotask(desenhar));document.getElementById("f-comunidade").addEventListener("change",desenhar);
})();
  
;

(function () {
  var T = window.TERRITORIOS || {}, nomes = Object.keys(T), nCom = 0;
  nomes.forEach(function (n) { nCom += Object.keys(T[n].comunidades || {}).length; });
  var a = document.getElementById("k-territorios"), b = document.getElementById("k-comunidades");
  if (!a || !b) return;
  a.textContent = nomes.length;
  b.textContent = nCom + (nCom === 1 ? " comunidade acompanhada" : " comunidades acompanhadas");
})();
  
;

(function () {
  var DADOS = {}, semDados = false;
  function carregar() {
    var agg = window.SISTID_DADOS.agregar(window.PERIODO_VG.atual());
    semDados = !agg; DADOS = {};
    Object.keys(window.TERRITORIOS).forEach(function (t) {
      DADOS[t] = {};
      Object.keys(window.TERRITORIOS[t].comunidades).forEach(function (c) { DADOS[t][c] = agg ? agg.comunidade(c) : 0; });
    });
  }
  carregar();

  var selT = document.getElementById("f-territorio");
  var selC = document.getElementById("f-comunidade");
  var box = document.getElementById("comparacao");
  var leg = document.getElementById("comparacao-leg");
  var total = document.getElementById("comparacao-total");
  var tit = document.getElementById("comparacao-titulo");
  Object.keys(DADOS).forEach(function (t) { selT.appendChild(new Option(t, t)); });

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function soma(o) {
    return Object.keys(o).reduce(function (s, k) { return s + o[k]; }, 0);
  }
  function territorioDe(comunidade) {
    return Object.keys(DADOS).filter(function (t) { return comunidade in DADOS[t]; })[0];
  }

  function preencherComunidades() {
    var t = selT.value, atual = selC.value;
    selC.innerHTML = "";
    selC.appendChild(new Option("Todas as comunidades", ""));
    (t ? [t] : Object.keys(DADOS)).forEach(function (ter) {
      Object.keys(DADOS[ter]).forEach(function (c) { selC.appendChild(new Option(c, c)); });
    });
    selC.value = Array.prototype.some.call(selC.options, function (o) { return o.value === atual; }) ? atual : "";
  }

  function desenhar(itens, titulo, totalValor) {
    var max = Math.max.apply(null, itens.map(function (i) { return i.valor; }).concat([1]));
    box.textContent = "";
    itens.forEach(function (it) {
      var linha = el("div", "barra"), trilho = el("div"), barra = el("i");
      barra.style.width = (it.valor / max * 100) + "%";
      trilho.appendChild(barra);
      linha.appendChild(el("span", "", it.nome));
      linha.appendChild(trilho);
      linha.appendChild(el("b", "", String(it.valor)));
      box.appendChild(linha);
    });
    leg.textContent = titulo;
    if (totalValor === undefined) {
      totalValor = itens.reduce(function (s, i) { return s + i.valor; }, 0);
    }
    total.textContent = totalValor + " ações realizadas";
  }

  function atualizar() {
    var t = selT.value, c = selC.value, per = window.PERIODO_VG.atual().curto;
    if (semDados) {
      tit.textContent = !t && !c ? "Comparação entre territórios" : "Comparação entre comunidades";
      box.textContent = ""; box.appendChild(el("p", "leg", "Sem dados registrados neste período."));
      leg.textContent = "Ações executadas · " + per; total.textContent = "";
      return;
    }
    if (!t && !c) {
      tit.textContent = "Comparação entre territórios";
      desenhar(Object.keys(DADOS).map(function (ter) {
        return { nome: ter, valor: soma(DADOS[ter]) };
      }), "Ações executadas · " + per + " · territórios");
    } else if (!c) {
      tit.textContent = "Comparação entre comunidades";
      desenhar(Object.keys(DADOS[t]).map(function (k) {
        return { nome: k, valor: DADOS[t][k] };
      }), "Ações executadas · " + per + " · " + t);
    } else {
      tit.textContent = "Comparação entre comunidades";
      desenhar([{ nome: c, valor: DADOS[territorioDe(c)][c] }],
               "Ações executadas · " + per + " · " + c);
    }
  }

  selT.addEventListener("change", function () { preencherComunidades(); atualizar(); });
  selC.addEventListener("change", atualizar);
  window.PERIODO_VG.aoMudar(function () { carregar(); atualizar(); });

  if(window.SISTID_PERFIS.atual().id==="lideranca"){
    Array.from(selT.options).filter(o=>!o.value).forEach(o=>o.remove());
    selT.value=window.m5TerritorioDemo();
    selT.addEventListener("change",()=>{window.m5DefinirTerritorioDemo(selT.value);window.m5AtualizarSino?.();window.m5FecharSino?.();});
  }
  preencherComunidades();atualizar();
  function cardsLocal(){var t=selT.value,c=selC.value,ts=t?[t]:c?[territorioDe(c)]:Object.keys(window.TERRITORIOS);document.getElementById("k-territorios").textContent=ts.length;document.getElementById("k-comunidades").textContent=(c?1:ts.reduce((n,x)=>n+Object.keys(window.TERRITORIOS[x].comunidades).length,0))+" comunidades acompanhadas";document.getElementById("k-pop").textContent=c?"—":ts.reduce((n,x)=>n+window.TERRITORIOS[x].pop,0).toLocaleString("pt-BR");document.getElementById("k-pop").nextElementSibling.textContent=c?"População por comunidade indisponível":"Pessoas no recorte territorial";}
  cardsLocal();selT.addEventListener("change",cardsLocal);selC.addEventListener("change",cardsLocal);selT.dispatchEvent(new Event("change"));document.querySelector(".filtros button").addEventListener("click",()=>window.m5Toast("Filtros aplicados","O painel reflete o recorte selecionado."));

})();
  
}

function init_indicadores(){

(function () {
  var T = window.TERRITORIOS, selT = document.getElementById("f-territorio"), selC = document.getElementById("f-comunidade");
  selT.appendChild(new Option("Todos os territórios", ""));
  Object.keys(T).forEach(function (t) { selT.appendChild(new Option(t.replace(/^TI /, ""), t)); });
  function comunidades() {
    var atual = selC.value, lista = [];
    (selT.value ? [selT.value] : Object.keys(T)).forEach(function (t) { lista = lista.concat(Object.keys(T[t].comunidades)); });
    selC.innerHTML = "";
    selC.appendChild(new Option("Todas as comunidades (" + lista.length + ")", ""));
    lista.forEach(function (c) { selC.appendChild(new Option(c, c)); });
    selC.value = lista.indexOf(atual) >= 0 ? atual : "";
  }
  selT.addEventListener("change", comunidades);
  comunidades();
})();
  
;

    var fmtN = function (n) { return n.toLocaleString("pt-BR"); };

    var CATS = [
      { id: "gat", nome: "Gestão Ambiental e Territorial", ind: ["cobertura", "agua", "areas", "rondas"] },
      { id: "eco", nome: "Econômico", ind: ["familias", "faturamento"] },
      { id: "soc", nome: "Social, Saúde e Educação", ind: ["saneamento", "alunos", "cursos"] },
      { id: "gov", nome: "Governança Territorial", ind: ["reunioes"] },
      { id: "pol", nome: "Políticas Públicas", ind: ["investimento", "beneficiarios"] }
    ];

    var D = {
      cobertura: { titulo: "Cobertura territorial monitorada", sufixo: "%", min: 25, max: 100, passo: 25, metaVal: 90, serie: [64,66,68,70,71,72],
        desc: "Percentual da área do território com monitoramento atualizado. A apuração considera registros validados pelas equipes de campo e pelas comunidades.",
        meta: "90%", res: "72%", alc: "80%", cls: "media", st: "Em andamento", gt: "Evolução da cobertura territorial (%)", l1: "Cobertura (%)", l2: "Meta: 90%" },
      agua: { titulo: "Pontos de água monitorados", sufixo: "", min: 0, max: 15, passo: 5, metaVal: 12, serie: [8,9,10,11,12,12],
        desc: "Quantidade de pontos de água do território com coleta e verificação periódicas pelas equipes de campo.",
        meta: "12 pontos", res: "12 pontos", alc: "100%", cls: "cumprida", st: "Cumprida", gt: "Evolução dos pontos monitorados", l1: "Pontos monitorados", l2: "Meta: 12 pontos" },
      areas: { titulo: "Áreas em recuperação", sufixo: " ha", min: 0, max: 60, passo: 20, metaVal: 50, serie: [10,16,22,27,31,35],
        desc: "Área acumulada, em hectares, com ações de recuperação em andamento ou concluídas no território.",
        meta: "50 ha", res: "35 ha", alc: "70%", cls: "media", st: "Em andamento", gt: "Evolução da área em recuperação (ha)", l1: "Área recuperada (ha)", l2: "Meta: 50 ha" },
      rondas: { titulo: "Rondas de vigilância territorial", sufixo: "", min: 0, max: 30, passo: 10, metaVal: 24, serie: [2,5,8,11,14,16],
        desc: "Número acumulado de rondas de vigilância concluídas pelas equipes de proteção no semestre.",
        meta: "24 rondas", res: "16 rondas", alc: "67%", cls: "alta", st: "Atrasada", gt: "Evolução das rondas concluídas", l1: "Rondas concluídas", l2: "Meta: 24 rondas" },

      familias: { titulo: "Famílias produtoras", sufixo: "", min: 0, max: 150, passo: 50, metaVal: 120, serie: [70,76,82,88,93,96],
        desc: "Número de famílias do território envolvidas em atividades produtivas, como agricultura, extrativismo e artesanato, com acompanhamento técnico.",
        meta: "120 famílias", res: "96 famílias", alc: "80%", cls: "media", st: "Em andamento", gt: "Evolução das famílias produtoras", l1: "Famílias produtoras", l2: "Meta: 120 famílias" },
      faturamento: { titulo: "Faturamento anual", rotMeta: "Meta anual", prefixo: "R$ ", sufixo: " mil", min: 0, max: 500, passo: 100, metaVal: 480, serie: [12,34,62,96,130,168],
        desc: "Valor acumulado, em reais, da comercialização dos produtos das famílias e das associações do território ao longo do ano.",
        meta: "R$ 480 mil", res: "R$ 168 mil", alc: "35%", cls: "alta", st: "Atrasada", gt: "Evolução do faturamento acumulado (R$ mil)", l1: "Faturamento acumulado (R$ mil)", l2: "Meta: R$ 480 mil" },

      saneamento: { titulo: "Saneamento básico", sufixo: "%", min: 40, max: 100, passo: 20, metaVal: 85, serie: [62,66,70,73,76,78],
        desc: "Percentual de domicílios do território com acesso adequado a água tratada e a destino seguro do esgoto.",
        meta: "85%", res: "78%", alc: "92%", cls: "media", st: "Em andamento", gt: "Evolução do acesso a saneamento básico (%)", l1: "Domicílios atendidos (%)", l2: "Meta: 85%" },
      alunos: { titulo: "Alunos em formação", sufixo: "", min: 0, max: 400, passo: 100, metaVal: 300, serie: [180,215,250,280,300,312],
        desc: "Quantidade de alunos matriculados em cursos de formação oferecidos no território, incluindo educação escolar e formação técnica.",
        meta: "300 alunos", res: "312 alunos", alc: "104%", cls: "cumprida", st: "Cumprida", gt: "Evolução dos alunos em formação", l1: "Alunos em formação", l2: "Meta: 300 alunos" },
      cursos: { titulo: "Quantidade de cursos oferecidos", sufixo: "", min: 0, max: 15, passo: 5, metaVal: 12, serie: [1,2,4,5,6,7],
        desc: "Número de cursos de formação oferecidos às comunidades no semestre, nas áreas de saúde, educação e formação técnica.",
        meta: "12 cursos", res: "7 cursos", alc: "58%", cls: "alta", st: "Atrasada", gt: "Evolução dos cursos oferecidos", l1: "Cursos oferecidos", l2: "Meta: 12 cursos" },

      reunioes: { titulo: "Reuniões comunitárias realizadas", sufixo: "", min: 0, max: 30, passo: 10, metaVal: 20, serie: [3,7,11,15,19,22],
        desc: "Número de reuniões realizadas com as comunidades para discussão, planejamento e acompanhamento das ações do território.",
        meta: "20 reuniões", res: "22 reuniões", alc: "110%", cls: "cumprida", st: "Cumprida", gt: "Evolução das reuniões realizadas", l1: "Reuniões realizadas", l2: "Meta: 20 reuniões" },

      investimento: { titulo: "Investimento anual", rotMeta: "Meta anual", prefixo: "R$ ", sufixo: " mil", min: 0, max: 3000, passo: 1000, metaVal: 2400, serie: [120,260,480,700,890,1080],
        desc: "Valor acumulado de recursos públicos investidos no território ao longo do ano, em áreas como saúde, educação, infraestrutura e produção.",
        meta: "R$ 2,4 milhões", res: "R$ 1,08 milhão", alc: "45%", cls: "media", st: "Em andamento", gt: "Evolução do investimento acumulado (R$ mil)", l1: "Investimento acumulado (R$ mil)", l2: "Meta: R$ 2,4 milhões" },
      beneficiarios: { titulo: "Beneficiários", sufixo: "", min: 0, max: 1500, passo: 500, metaVal: 1000, serie: [520,700,850,960,1060,1150],
        desc: "Número de pessoas do território atendidas por programas e políticas públicas, como benefícios sociais, saúde e educação.",
        meta: "1.000 pessoas", res: "1.150 pessoas", alc: "115%", cls: "cumprida", st: "Cumprida", gt: "Evolução dos beneficiários", l1: "Beneficiários", l2: "Meta: 1.000 pessoas" }
    };

    var DET = {
      cobertura: { metaTxt: "Manter 90% da área do território com monitoramento atualizado.", atual: "30/06/2026", resp: "Mariana Tavares · Coordenação de Monitoramento Territorial", prazo: "30/06/2026", cumpridaEm: "" },
      agua: { metaTxt: "Monitorar os 12 pontos de água do território todos os meses.", atual: "30/06/2026", resp: "Carlos Mendes · Equipe de Recursos Hídricos", prazo: "30/06/2026", cumpridaEm: "30/06/2026" },
      areas: { metaTxt: "Alcançar 50 hectares de áreas em processo de recuperação.", atual: "29/06/2026", resp: "Juliana Prado · Equipe Ambiental", prazo: "30/06/2026", cumpridaEm: "" },
      rondas: { metaTxt: "Concluir 24 rondas de vigilância territorial no semestre.", atual: "30/06/2026", resp: "Roberto Alves · Equipe de Proteção Territorial", prazo: "30/06/2026", cumpridaEm: "" },
      familias: { metaTxt: "Alcançar 120 famílias produtoras acompanhadas no território.", atual: "28/06/2026", resp: "Patrícia Lima · Equipe de Desenvolvimento Econômico", prazo: "30/06/2026", cumpridaEm: "" },
      faturamento: { metaTxt: "Atingir R$ 480 mil em faturamento acumulado até o fim de 2026.", atual: "30/06/2026", resp: "Rafael Nogueira · Associações e Cooperativas Produtivas", prazo: "31/12/2026", cumpridaEm: "" },
      saneamento: { metaTxt: "Chegar a 85% dos domicílios com saneamento básico adequado.", atual: "27/06/2026", resp: "Luciana Ferraz · Equipe de Saúde e Saneamento", prazo: "30/06/2026", cumpridaEm: "" },
      alunos: { metaTxt: "Manter 300 alunos em formação no território.", atual: "30/06/2026", resp: "Helena Barros · Coordenação de Formação", prazo: "30/06/2026", cumpridaEm: "30/06/2026" },
      cursos: { metaTxt: "Oferecer 12 cursos de formação às comunidades no semestre.", atual: "29/06/2026", resp: "Marcos Teixeira · Equipe de Educação e Formação", prazo: "30/06/2026", cumpridaEm: "" },
      reunioes: { metaTxt: "Realizar 20 reuniões com as comunidades no semestre.", atual: "30/06/2026", resp: "Sônia Oliveira · Equipe de Governança e Articulação", prazo: "30/06/2026", cumpridaEm: "30/06/2026" },
      investimento: { metaTxt: "Alcançar R$ 2,4 milhões em investimentos públicos no território em 2026.", atual: "26/06/2026", resp: "André Cardoso · Articulação de Políticas Públicas", prazo: "31/12/2026", cumpridaEm: "" },
      beneficiarios: { metaTxt: "Atender 1.000 pessoas do território com programas e políticas públicas.", atual: "30/06/2026", resp: "Beatriz Souza · Equipe de Acesso a Direitos", prazo: "30/06/2026", cumpridaEm: "30/06/2026" }
    };

    var meses = ["Jan","Fev","Mar","Abr","Mai","Jun"];

    var CATS_FORM = ["gat", "eco", "soc", "gov", "pol"];
    var CH_METAS = "sistid-metas", CH_IND = "sistid-indicadores-novos", CH_PROG = "sistid-progresso", CH_EXC = "sistid-metas-excluidas", CH_INAT = "sistid-metas-inativas", CH_RESUMO = "sistid-resumo-metas", CH_CUMP = "sistid-datas-cumprimento", CH_JUST = "sistid-justificativas-atraso";
    var DIAS_ALERTA_ATRASO = 60;
    var PODE_JUSTIFICAR = !!(window.SISTID_PERFIS && window.SISTID_PERFIS.podeJustificar());
    var UNIDS = {
      "Número absoluto": { pre: "", suf: "" }, "Percentual (%)": { pre: "", suf: "%" },
      "Valor em reais (R$)": { pre: "R$ ", suf: "" }, "Hectares (ha)": { pre: "", suf: " ha" }
    };

    function lerLS(chave, padrao) {
      try { var v = JSON.parse(localStorage.getItem(chave)); return v && typeof v === "object" ? v : padrao; } catch (e) { return padrao; }
    }
    function gravarLS(chave, valor) {
      try { var txt = JSON.stringify(valor); localStorage.setItem(chave, txt); if(chave===CH_RESUMO)window.m5AtualizarSino?.();else if(!/indicadores-relatorio|datas-cumprimento/.test(chave))window.m5Log("Registro de metas atualizado",chave); return localStorage.getItem(chave) === txt; } catch (e) { return false; }
    }

    var TERR = window.TERRITORIOS || {};   // territórios e comunidades (territorios.js)
    var novosInd = lerLS(CH_IND, {});
    var metas = lerLS(CH_METAS, []);
    var excluidas = lerLS(CH_EXC, []);
    var prog = lerLS(CH_PROG, {});
    var datasCumprimento = lerLS(CH_CUMP, {});
    var justificativas = lerLS(CH_JUST, {});

    if (!novosInd || Array.isArray(novosInd)) novosInd = {};
    if (!prog || Array.isArray(prog)) prog = {};
    if (!datasCumprimento || Array.isArray(datasCumprimento)) datasCumprimento = {};
    if (!justificativas || Array.isArray(justificativas)) justificativas = {};
    if (!Array.isArray(metas)) metas = [];
    if (!Array.isArray(excluidas)) excluidas = [];
    CATS_FORM.forEach(function (c) { if (!Array.isArray(novosInd[c])) novosInd[c] = []; });

    metas = metas.filter(function (m) { return m && m.id && m.cat && typeof m.valor === "number" && m.criadaEm; });
    metas.forEach(function (m) {
      if (m.comunidades !== undefined) m.comunidades = comunidadesValidas(m.comunidades);
      if (typeof m.realizado !== "number") m.realizado = 0;
      if (!m.atualizadoEm) m.atualizadoEm = m.criadaEm;
      if (!Array.isArray(m.historico) || !m.historico.length) m.historico = [{ em: m.criadaEm, valor: m.realizado }];
      if (m.cumpridaEm === undefined) m.cumpridaEm = pctDe(m.realizado, m.valor) >= 100 ? m.atualizadoEm : null;
    });

    var inativas = lerLS(CH_INAT, []);
    if (!Array.isArray(inativas)) inativas = [];
    inativas = inativas.filter(function (r) { return r && r.chave && r.inativadaEm && r.meta && r.meta.cat && typeof r.meta.valor === "number" && r.meta.criadaEm; });
    inativas.forEach(function (r) {
      var m = r.meta;
      if (m.comunidades !== undefined) m.comunidades = comunidadesValidas(m.comunidades);
      if (typeof m.realizado !== "number") m.realizado = 0;
      if (!m.atualizadoEm) m.atualizadoEm = m.criadaEm;
      if (!Array.isArray(m.historico) || !m.historico.length) m.historico = [{ em: m.criadaEm, valor: m.realizado }];
    });
    var CRIADA_PACTUADA = new Date(2026, 0, 1, 12).toISOString();

    function p2(n) { return n < 10 ? "0" + n : "" + n; }
    function fmtData(d) { return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear(); }
    function fmtDM(d) { return p2(d.getDate()) + "/" + p2(d.getMonth() + 1); }
    function fmtPrazo(iso) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return p ? p[3] + "/" + p[2] + "/" + p[1] : ""; }
    function prazoIso(dmy) { var p = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dmy || ""); return p ? p[3] + "-" + p[2] + "-" + p[1] : ""; }
    function isoDeDMY(dmy) { var p = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dmy || ""); return p ? new Date(+p[3], +p[2] - 1, +p[1], 12).toISOString() : new Date().toISOString(); }
    function dataLocalIso(d) { d = new Date(d); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
    function hojeIso() { return dataLocalIso(new Date()); }
    function normalizarPrazoIso(prazo) {
      if (!prazo) return "";
      if (/^\d{4}-\d{2}-\d{2}$/.test(prazo)) return prazo;
      return prazoIso(prazo) || "";
    }
    function diasDeAtraso(prazoIsoVal) {
      var p = normalizarPrazoIso(prazoIsoVal);
      if (!p) return 0;
      var pp = p.split("-"), hp = hojeIso().split("-");
      var dtPrazo = Date.UTC(+pp[0], +pp[1] - 1, +pp[2]);
      var dtHoje = Date.UTC(+hp[0], +hp[1] - 1, +hp[2]);
      return Math.floor((dtHoje - dtPrazo) / 86400000);
    }
    function estaVencido(prazoIsoVal) {
      return diasDeAtraso(prazoIsoVal) > 0;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function t(id, txt) { document.getElementById(id).textContent = txt; }
    function catPorId(cid) { return CATS.filter(function (c) { return c.id === cid; })[0]; }
    function novoDaCat(cid, id) { return (novosInd[cid] || []).filter(function (n) { return n.id === id; })[0]; }
    function metaPorId(id) { return metas.filter(function (m) { return m.id === id; })[0]; }

    var selFiltroT = document.getElementById("f-territorio"), selFiltroC = document.getElementById("f-comunidade");
    var selPeriodo = document.getElementById("f-periodo"), SP = window.SISTID_PERIODO, PER = SP.montar(selPeriodo);
    function noPeriodo(prazo) { return SP.contem(PER.atual(), prazo); }
    function periodoAtivo() { return !PER.emPadrao(); }
    function criadaIsoDe(id) { var m = metaPorId(id); return dataLocalIso(m ? m.criadaEm : CRIADA_PACTUADA); }   // data de criação (AAAA-MM-DD)
    function mostrarPeriodoDe(prazo) { if (!noPeriodo(prazo)) PER.definir(SP.valorPara(prazo) || SP.padrao().valor); }
    function nomeTerr(t) { return t.replace(/^TI /, ""); }
    function terrDaComunidade(c) { return Object.keys(TERR).filter(function (t) { return Object.prototype.hasOwnProperty.call(TERR[t].comunidades, c); })[0]; }
    function comunidadesValidas(lista) {
      return (Array.isArray(lista) ? lista : []).filter(function (c, i, a) { return !!terrDaComunidade(c) && a.indexOf(c) === i; });
    }
    function comunidadesDaMeta(m) { var l = m && comunidadesValidas(m.comunidades); return l && l.length ? l : null; }   // null = todas
    function todasComunidades() { return Object.keys(TERR).reduce(function (l, t) { return l.concat(Object.keys(TERR[t].comunidades)); }, []); }
    function comunidadesDaPactuada(id) { return comunidadesDaMeta({ comunidades: (window.LOCAIS_PACTUADAS || {})[id] }); }
    function comunidadesDoId(id) { var m = metaPorId(id); return m ? comunidadesDaMeta(m) : comunidadesDaPactuada(id); }
    function localNoFiltro(lista) {
      var t = selFiltroT.value, c = selFiltroC.value;
      if (!t && !c) return true;
      if (!lista) return true;
      if (c) return lista.indexOf(c) >= 0;
      return lista.some(function (x) { return terrDaComunidade(x) === t; });
    }
    function filtroLocalAtivo() { return !!(selFiltroT.value || selFiltroC.value); }
    function agruparPorTerr(lista) {
      var g = {};
      lista.forEach(function (c) { var t = terrDaComunidade(c); (g[t] = g[t] || []).push(c); });
      return Object.keys(TERR).filter(function (t) { return g[t]; }).map(function (t) {
        return { terr: t, com: Object.keys(TERR[t].comunidades).filter(function (c) { return g[t].indexOf(c) >= 0; }) };
      });
    }
    function resumoLocal(lista) {
      var g, n;
      if (!lista) return "Todos os territórios";
      g = agruparPorTerr(lista); n = lista.length;
      return g.length === 1 ? nomeTerr(g[0].terr) + " · " + n + (n === 1 ? " comunidade" : " comunidades")
                            : g.length + " territórios · " + n + (n === 1 ? " comunidade" : " comunidades");
    }
    function fmtU(v, u) { return (u.pre || "") + fmtN(v) + (u.suf || ""); }
    function pctDe(v, meta) { return meta > 0 ? Math.round(v / meta * 100) : 0; }
    function lerNumero(txt) {
      var s = txt.trim().replace(/\s/g, "");
      if (!/^\d{1,3}(\.\d{3})*(,\d+)?$|^\d+(,\d+)?$/.test(s)) return NaN;
      return parseFloat(s.replace(/\./g, "").replace(",", "."));
    }
    function passoBom(x) {
      var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), r = x / p;
      return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p;
    }
    function unidDe(id) {
      var d = D[id], m;
      if (d.prefixo !== undefined) return { pre: d.prefixo, suf: d.sufixo || "" };
      m = d.res.match(/^[^\d]*[\d.,]+(.*)$/);
      return { pre: "", suf: m ? m[1] : (d.sufixo || "") };
    }

    function statusPor(pct, prazoIsoVal) {
      if (pct >= 100) return { cls: "cumprida", st: "Cumprida", cumprida: true, diasAtraso: 0 };
      var dias = diasDeAtraso(prazoIsoVal);
      if (dias > 0) return { cls: "alta", st: "Atrasada", cumprida: false, diasAtraso: dias };
      return { cls: "media", st: "Em andamento", cumprida: false, diasAtraso: 0 };
    }

    function registrarDataCumprimento(chave, atingiu100, isoData) {
      if (atingiu100) {
        if (!datasCumprimento[chave]) datasCumprimento[chave] = isoData || new Date().toISOString();
      } else {
        delete datasCumprimento[chave];
      }
      gravarLS(CH_CUMP, datasCumprimento);
    }

    function obterDataCumprimento(chave, metaObj, itemBase) {
      var pct = metaObj ? pctDe(metaObj.realizado, metaObj.valor) : (parseInt(itemBase.alc, 10) || 0);
      if (pct < 100) return "";
      if (metaObj && metaObj.cumpridaEm) return fmtData(new Date(metaObj.cumpridaEm));
      if (datasCumprimento[chave]) return fmtData(new Date(datasCumprimento[chave]));
      if (DET[chave] && DET[chave].cumpridaEm) return DET[chave].cumpridaEm;
      if (metaObj && metaObj.atualizadoEm) return fmtData(new Date(metaObj.atualizadoEm));
      if (itemBase && itemBase.atual) return itemBase.atual;
      return "";
    }

    function efExistente(id) {
      var d = D[id], pr = prog[id], u = unidDe(id), e = {}, k, pct, s, prazoDmy = DET[id] ? DET[id].prazo : "";
      for (k in d) e[k] = d[k];
      e.id = id; e.nova = false; e.un = u; e.serie = d.serie.slice();
      e.real = d.serie[d.serie.length - 1]; e.atual = DET[id].atual;
      e.prazoIso = prazoIso(prazoDmy); e.prazoFmt = prazoDmy || "";
      if (pr && typeof pr.valor === "number") {
        e.real = pr.valor; e.serie[e.serie.length - 1] = pr.valor;
        e.res = (u.suf === " mil" && pr.valor >= 1000)
          ? u.pre + fmtN(pr.valor / 1000) + (pr.valor < 2000 ? " milhão" : " milhões")
          : fmtU(pr.valor, u);
        e.atual = fmtData(new Date(pr.atualizadoEm));
        while (e.max < pr.valor) e.max += e.passo;
        while (e.min > pr.valor) e.min = Math.max(0, e.min - e.passo);
      }
      pct = pctDe(e.real, d.metaVal);
      s = statusPor(pct, e.prazoIso);if(!s.cumprida&&!s.diasAtraso&&e.real===0)s.st="Não iniciada";
      e.alc = pct + "%"; e.cls = s.cls; e.st = s.st; e.cumprida = s.cumprida; e.diasAtraso = s.diasAtraso;
      e.precisaJustificar = PODE_JUSTIFICAR && !e.cumprida && e.diasAtraso >= DIAS_ALERTA_ATRASO;
      e.justificativa = justificativas[id] || null;
      return e;
    }

    function descMeta(m) {
      var n;
      if (D[m.indId]) return D[m.indId].desc;
      n = novoDaCat(m.cat, m.indId);
      return (n && n.desc) || "Sem descrição informada.";
    }

    function efMeta(m) {
      var h = m.historico.slice(-6), vals = h.map(function (x) { return x.valor; }),
          top = Math.max(m.valor, Math.max.apply(null, vals)), passo = passoBom(top / 3), u = { pre: m.pre, suf: m.suf },
          pct = pctDe(m.realizado, m.valor), pIso = normalizarPrazoIso(m.prazo), s = statusPor(pct, pIso);
      return { id: m.id, nova: true, reativada: !!m.reativadaEm, titulo: m.indNome, desc: descMeta(m), prefixo: m.pre, sufixo: m.suf, un: u,
        min: 0, max: Math.ceil(top / passo) * passo, passo: passo, metaVal: m.valor, serie: vals,
        labels: h.map(function (x) { return fmtDM(new Date(x.em)); }),
        meta: fmtU(m.valor, u), res: fmtU(m.realizado, u), real: m.realizado, alc: pct + "%",
        cls: s.cls, st: !s.cumprida && !s.diasAtraso && m.realizado===0 ? "Não iniciada" : s.st, cumprida: s.cumprida, diasAtraso: s.diasAtraso,
        precisaJustificar: PODE_JUSTIFICAR && !s.cumprida && s.diasAtraso >= DIAS_ALERTA_ATRASO,
        justificativa: justificativas[m.id] || null,
        prazoIso: pIso, prazoFmt: fmtPrazo(pIso),
        gt: "Evolução do progresso da meta", l1: "Realizado", l2: "Meta: " + fmtU(m.valor, u), rotMeta: "Meta",
        atual: fmtData(new Date(m.atualizadoEm)) };
    }

    function E(id) { var m = metaPorId(id); return m ? efMeta(m) : efExistente(id); }

    function X(id) {
      var m = metaPorId(id), x, r = {}, k, pr;
      if (m) {
        return { metaTxt: "Atingir " + fmtU(m.valor, { pre: m.pre, suf: m.suf }) + " · meta cadastrada em " + fmtData(new Date(m.criadaEm)) + (m.reativadaEm ? " e reativada em " + fmtData(new Date(m.reativadaEm)) : "") + ".",
          atual: fmtData(new Date(m.atualizadoEm)), resp: m.resp, prazoRot: "Data limite", prazo: fmtPrazo(m.prazo) || "Não definida",
          manual: m.historico.length > 1 ? m.atualizadoEm : null };
      }
      x = DET[id]; pr = prog[id];
      for (k in x) r[k] = x[k];
      r.prazoRot = "Data limite"; r.manual = pr ? pr.atualizadoEm : null;
      if (pr) r.atual = fmtData(new Date(pr.atualizadoEm));
      return r;
    }

    var painel = document.getElementById("painel");
    var modal = document.getElementById("modal");
    var tbody = document.getElementById("linhas");
    var cat = null, linhas = [], atual = null, abertoId = null, jaPerguntouSessao = {};

    function pactuadaInativa(i) { return inativas.some(function (r) { return r.tipo === "pactuada" && r.origemId === i; }); }
    function idsDaCat(c) { return c.ind.filter(function (i) { return excluidas.indexOf(i) < 0 && !pactuadaInativa(i); }).concat(metas.filter(function (m) { return m.cat === c.id; }).map(function (m) { return m.id; })); }
    function idsAtivosDaCat(c) { return idsDaCat(c).filter(function (i) { return !E(i).cumprida && localNoFiltro(comunidadesDoId(i)) && noPeriodo(criadaIsoDe(i)); }); }
    function y(d, v) { return 160 - (v - d.min) / (d.max - d.min) * 140; }
    function serie(d) {
      var lb = d.labels || meses;
      return d.serie.map(function (n, k) { return lb[k] + " " + (d.prefixo || "") + fmtN(n) + (d.sufixo || ""); }).join(" · ");
    }

    function desenhar(d, alvo) {
      var lb = d.labels || meses, n = d.serie.length, passos = Math.round((d.max - d.min) / d.passo);
      var s = "<g stroke='#DFD4C5'>", tx = "<g text-anchor='end'>", i, v;
      for (i = 0; i <= passos; i++) {
        v = d.min + i * d.passo;
        s += "<path d='M40 " + y(d, v).toFixed(1) + "H560'/>";
        tx += "<text x='30' y='" + (y(d, v) + 4).toFixed(1) + "'>" + fmtN(v) + "</text>";
      }
      s += "</g>" + tx + "</g><g text-anchor='middle'>";
      for (i = 0; i < n; i++) s += "<text x='" + (40 + i * 100) + "' y='185'>" + lb[i] + "</text>";
      s += "</g><path d='M40 " + y(d, d.metaVal).toFixed(1) + "H540' stroke='#FAAA28' stroke-width='2' stroke-dasharray='6 4'/>";
      var pts = d.serie.map(function (v2, k) { return (40 + k * 100) + "," + y(d, v2).toFixed(1); });
      if (n > 1) s += "<polyline points='" + pts.join(" ") + "' fill='none' stroke='#A0191E' stroke-width='2.5'/>";
      s += "<g fill='#A0191E'>";
      pts.forEach(function (p) { var c = p.split(","); s += "<circle cx='" + c[0] + "' cy='" + c[1] + "' r='3'/>"; });
      var svg = document.getElementById(alvo || "p-svg");
      svg.innerHTML = s + "</g>";
      if (window.animarGrafico) window.animarGrafico(svg);
    }

    function mostrar(id) {
      var d = E(id), x = X(id);
      t("p-titulo", d.titulo);
      t("p-sub", "PAINEL DO INDICADOR SELECIONADO · " + cat.nome + " · " + resumoLocal(comunidadesDoId(id)));
      t("p-desc", d.desc);
      t("p-metarot", d.rotMeta || "Meta semestral");
      t("p-meta", d.meta); t("p-res", d.res); t("p-prazo", d.prazoFmt || x.prazo || "Não definida");
      var st = document.getElementById("p-status");
      st.className = "badge " + d.cls; st.textContent = "● " + d.st + (d.diasAtraso > 0 ? " (" + d.diasAtraso + "d)" : "");
      t("p-gtitulo", d.gt); t("p-leg1", d.l1); t("p-leg2", d.l2); t("p-serie", serie(d));
      desenhar(d);
    }

    function selecionar(id) {
      atual = id && atual === id ? null : id;
      linhas.forEach(function (tr) {
        var sel = tr.dataset.id === atual;
        tr.classList.toggle("sel", sel);
        tr.setAttribute("aria-selected", sel);
        tr.querySelector("small").textContent = (sel ? "Selecionado · " : "") + cat.nome + " · " + resumoLocal(comunidadesDoId(tr.dataset.id));
      });
      painel.hidden = !atual;
      if (atual) mostrar(atual);
    }

    function linhaHtml(id) {
      var d = E(id), a = parseInt(d.alc, 10);
      var tagAtraso60 = "";
      if (d.precisaJustificar) {
        tagAtraso60 = d.justificativa
          ? ' <span class="tag-nova" title="Motivo: ' + esc(d.justificativa.motivo) + '">Justificada (' + d.diasAtraso + 'd)</span>'
          : ' <button type="button" class="tag-inativa" data-justificar="' + id + '" style="cursor:pointer;border:0">+60d atrasada · Justificar</button>';
      }
      return '<tr data-id="' + id + '" data-cls="' + d.cls + '" tabindex="0">' +
        '<td><b>' + esc(d.titulo) + '</b>' + (d.nova ? ' <span class="tag-nova">' + (d.reativada ? 'Reativada' : 'Nova meta') + '</span>' : '') + tagAtraso60 + '<small></small></td>' +
        '<td>' + esc(d.meta) + '</td>' +
        '<td>' + esc(d.res) + '</td>' +
        '<td><div class="prog"><i style="--p:' + Math.min(Math.max(a, 0), 100) + '%"></i>' + d.alc + '</div></td>' +
        '<td><span class="badge ' + d.cls + '" style="margin:0">● ' + d.st + '</span></td>' +
        '<td>' + (d.prazoFmt ? esc(d.prazoFmt) : '<span class="vazio-inat">Não definida</span>') + '</td>' +
        '<td>' + d.atual + '</td>' +
        '<td><button type="button" class="lnk" data-detalhes>Detalhes →</button></td></tr>';
    }

    var filtroStatus = null, totalLinhas = 0;
    var chipsEl = document.getElementById("chips-status");
    function marcarChips() {
      chipsEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.status === filtroStatus ? "true" : "false"); });
      chipsEl.classList.toggle("filtrando", !!filtroStatus);
    }
    function aplicarBusca() {
      var termo = document.getElementById("busca").value.toLowerCase(), vis = 0;
      linhas.forEach(function (tr) {
        var ok = (!filtroStatus || tr.dataset.cls === filtroStatus) && tr.textContent.toLowerCase().indexOf(termo) !== -1;
        tr.hidden = !ok; if (ok) vis++;
      });
      document.getElementById("sem-resultado").hidden = vis > 0;
      t("r-tab", (vis ? "Exibindo 1–" + vis : "Exibindo 0") + " de " + totalLinhas + (totalLinhas === 1 ? " meta ativa" : " metas ativas") + " · Metas cumpridas ocultas da lista principal");
    }
    chipsEl.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-status]"); if (!b) return;
      filtroStatus = filtroStatus === b.dataset.status ? null : b.dataset.status;
      marcarChips(); aplicarBusca();
    });

    function publicarResumo() {
      var total = 0, andamento = 0, naoIniciadas = 0, soma = 0, alertas = [], proximas = [], lista = [];
      CATS.forEach(function (c) {
        idsDaCat(c).forEach(function (i) {
          var d = E(i), pc = parseInt(d.alc, 10) || 0, falta;
          total++;
          if (!d.cumprida) { andamento++; if (!(d.real > 0)) naoIniciadas++; } // não iniciada = ainda sem nenhum progresso
          if (!d.cumprida && pc >= 70 && pc < 100 && d.metaVal > d.real) {
            falta = Math.round((d.metaVal - d.real) * 100) / 100;
            proximas.push({ id: i, titulo: d.titulo, res: d.res, meta: d.meta, alc: pc, falta: fmtU(falta, d.un), cat: c.nome });
          }
          soma += Math.min(parseInt(d.alc, 10) || 0, 100);
          falta = d.metaVal > d.real ? Math.round((d.metaVal - d.real) * 100) / 100 : 0;
          lista.push({ id: i, titulo: d.titulo, cat: c.nome, cls: d.cls, cumprida: !!d.cumprida, alc: pc, res: d.res, meta: d.meta, falta: falta ? fmtU(falta, d.un) : "",
            resp: X(i).resp, atual: d.atual, prazo: d.prazoIso || "", criada: criadaIsoDe(i), com:comunidadesDoId(i), naoIniciada: !d.cumprida && !(d.real > 0) });
          if (!d.cumprida && (d.cls === "alta" || d.cls === "media"))
            alertas.push({ id: i, titulo: d.titulo, cls: d.cls, res: d.res, meta: d.meta, alc: parseInt(d.alc, 10) || 0, resp: X(i).resp, cat: c.nome, atual: d.atual, prazo:d.prazoIso||"", com:comunidadesDoId(i) });
        });
      });
      alertas.sort(function (a, b) { return (a.cls === b.cls ? 0 : a.cls === "alta" ? -1 : 1) || a.alc - b.alc; });
      proximas.sort(function (a, b) { return b.alc - a.alc; });
      gravarLS(CH_RESUMO, { total: total, andamento: andamento, naoIniciadas: naoIniciadas, cumpridas: total - andamento, media: total ? Math.round(soma / total) : 0, alertas: alertas, proximas: proximas, lista: lista, em: new Date().toISOString() });
    }

    var CH_REL = "sistid-indicadores-relatorio";
    function publicarIndicadoresRelatorio() {
      var lista = [], mapa = { cumprida: "cumprida", media: "andamento", alta: "atrasada" };
      CATS.forEach(function (c) {
        idsDaCat(c).forEach(function (i) {
          var d = E(i), falta = d.metaVal > d.real ? Math.round((d.metaVal - d.real) * 100) / 100 : 0;
          lista.push({ id: i, cat: c.id, nome: d.titulo, meta: d.meta, res: d.res, alc: d.alc, st: mapa[d.cls] || "andamento",
            up: d.atual, nova: !!d.nova, falta: falta ? fmtU(falta, d.un) : "", com: comunidadesDoId(i), prazo: d.prazoIso || "", criada: criadaIsoDe(i) });
        });
      });
      gravarLS(CH_REL, lista);
    }

    function prazoMaisProximo(ids) {
      var hoje = hojeIso();
      var comPrazo = ids.map(function (i) { return E(i); })
        .filter(function (d) { return !!d.prazoIso; });
      if (!comPrazo.length) return { rot: "Sem prazo", sub: "Nenhuma meta ativa com data limite" };
      var proximos = comPrazo
        .filter(function (d) { return d.prazoIso >= hoje; })
        .sort(function (a, b) { return a.prazoIso.localeCompare(b.prazoIso); });
      if (!proximos.length) return { rot: "Sem prazo futuro", sub: "Todos os prazos das metas ativas já venceram" };
      return { rot: proximos[0].prazoFmt, sub: proximos[0].titulo };
    }

    var dlgA60 = document.getElementById("modal-atraso60");
    var formA60 = document.getElementById("form-atraso60");
    var selA60 = document.getElementById("a60-motivo");
    var obsA60 = document.getElementById("a60-obs");
    var idA60Atual = null;

    function abrirQuestionamentoAtraso(id) {
      var d = E(id);
      if (!PODE_JUSTIFICAR || !d || d.cumprida) return;
      idA60Atual = id;
      jaPerguntouSessao[id] = true;
      t("a60-titulo", "Atraso de " + d.diasAtraso + " dias · " + d.titulo);
      t("a60-desc", "Esta meta venceu em " + (d.prazoFmt || "data anterior") + " e está atrasada há " + d.diasAtraso + " dias (progresso atual: " + d.alc + "). Selecione o motivo do atraso ou opte por inativar a meta.");
      selA60.value = d.justificativa ? d.justificativa.motivo : "";
      obsA60.value = d.justificativa && d.justificativa.obs ? d.justificativa.obs : "";
      selA60.setAttribute("aria-invalid", "false");
      document.getElementById("a60-motivo-erro").hidden = true;
      if (!dlgA60.open) dlgA60.showModal();
      selA60.focus();
    }

    function verificarAtraso60(ids) {
      if (modal.open || dlgA60.open || dlgCump.open || dlgInat.open || fm.dlg.open) return;
      var pendente = ids.map(function (id) { return E(id); }).filter(function (d) {
        return d.precisaJustificar && !d.justificativa && !jaPerguntouSessao[d.id];
      })[0];
      if (pendente) abrirQuestionamentoAtraso(pendente.id);
    }

    selA60.addEventListener("change", function () {
      selA60.setAttribute("aria-invalid", "false");
      document.getElementById("a60-motivo-erro").hidden = true;
    });

    formA60.addEventListener("submit", function (e) {
      e.preventDefault();
      var motivo = selA60.value;
      if (!motivo) {
        selA60.setAttribute("aria-invalid", "true");
        document.getElementById("a60-motivo-erro").hidden = false;
        selA60.focus();
        return;
      }
      var agora = new Date().toISOString();
      justificativas[idA60Atual] = {
        motivo: motivo,
        obs: obsA60.value.trim(),
        em: agora
      };
      gravarLS(CH_JUST, justificativas);
      dlgA60.close();
      renderCat(cat.id, true);
      if (modal.open && abertoId === idA60Atual) abrir(abertoId);
      aviso("Justificativa de atraso registrada (“" + motivo + "”).");
    });

    document.getElementById("a60-inativar").addEventListener("click", function () {
      var motivo = selA60.value;
      if (!motivo) {
        selA60.setAttribute("aria-invalid", "true");
        document.getElementById("a60-motivo-erro").hidden = false;
        selA60.focus();
        return;
      }
      var id = idA60Atual;
      dlgA60.close();
      executarInativacao(id, motivo);
    });

    dlgA60.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar-a60]")) dlgA60.close();
    });

    function renderCat(cid, manter) {
      var antes = atual;
      cat = catPorId(cid);
      document.querySelectorAll(".abas button").forEach(function (b) { b.classList.toggle("ativa", b.dataset.cat === cid); });
      var ids = idsAtivosDaCat(cat), n = ids.length, c = { media: 0, alta: 0 };
      ids.forEach(function (i) { var st = E(i).cls; if (c[st] !== undefined) c[st]++; });
      t("k-total", n); t("k-cat", cat.nome);
      t("k-andamento", c.media); t("k-andamento-p", (n ? Math.round(c.media / n * 100) : 0) + "% das metas ativas");
      t("k-atrasado", c.alta); t("k-atrasado-p", (n ? Math.round(c.alta / n * 100) : 0) + "% das metas ativas");
      var prx = prazoMaisProximo(ids);
      t("k-prazo", prx.rot); t("k-prazo-p", prx.sub);

      tbody.innerHTML = ids.map(function (i) { return linhaHtml(i); }).join("") +
        '<tr id="sem-resultado" hidden><td colspan="8" style="color:var(--cinza);text-align:center;padding:28px 16px">' + (n ? "Nenhuma meta encontrada com os filtros selecionados." : (filtroLocalAtivo() || periodoAtivo()) ? "Nenhuma meta em andamento ou atrasada nesta categoria para os filtros selecionados." : "Nenhuma meta em andamento ou atrasada nesta categoria.") + '</td></tr>';
      linhas = tbody.querySelectorAll("tr[data-id]");
      totalLinhas = n;
      if (!manter) { document.getElementById("busca").value = ""; filtroStatus = null; }
      marcarChips();
      atual = null;
      selecionar(manter && ids.indexOf(antes) >= 0 ? antes : ids[0]);
      aplicarBusca();
      publicarResumo();
      publicarIndicadoresRelatorio();
      atualizarBotaoInativas();
      atualizarBotaoCumpridas();
      verificarAtraso60(ids);
    }

    var dlgCump = document.getElementById("modal-cumpridas"), tbCump = document.getElementById("linhas-cumpridas"), btnCump = document.getElementById("btn-metas-cumpridas");

    function metasCumpridasDaCat() {
      if (!cat) return [];
      return idsDaCat(cat).map(function (id) {
        return { id: id, d: E(id), x: X(id), m: metaPorId(id) };
      }).filter(function (item) {
        return item.d.cumprida && localNoFiltro(comunidadesDaMeta(item.m));
      });
    }

    function atualizarBotaoCumpridas() {
      var n = metasCumpridasDaCat().length;
      btnCump.textContent = "Exibir metas cumpridas" + (n ? " (" + n + ")" : "");
    }

    function renderCumpridas() {
      var lista = metasCumpridasDaCat();
      t("cump-titulo", "Metas cumpridas" + (cat ? " · " + cat.nome : ""));
      if (!lista.length) {
        tbCump.innerHTML = '<tr><td colspan="5" style="color:var(--cinza);text-align:center;padding:28px 16px">Nenhuma meta cumprida' + (cat ? " em " + esc(cat.nome) : "") + ' no momento.</td></tr>';
        return;
      }
      tbCump.innerHTML = lista.map(function (item) {
        var dataCump = obterDataCumprimento(item.id, item.m, item.d);
        var prazoStr = item.d.prazoFmt || (item.x && item.x.prazo) || "";
        return '<tr>' +
          '<td><b>' + esc(item.d.titulo) + '</b><small>' + esc(item.d.res) + ' de ' + esc(item.d.meta) + '</small></td>' +
          '<td><div class="prog"><i style="--p:100%"></i>' + esc(item.d.alc) + '</div></td>' +
          '<td>' + (dataCump ? esc(dataCump) : '<span class="vazio-inat">Data de conclusão não registrada</span>') + '</td>' +
          '<td>' + (prazoStr ? esc(prazoStr) : '<span class="vazio-inat">Não definida</span>') + '</td>' +
          '<td>' + esc((item.x && item.x.resp) || "Não informado") + '</td>' +
          '</tr>';
      }).join("");
    }

    btnCump.addEventListener("click", function () { renderCumpridas(); dlgCump.showModal(); });
    dlgCump.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar-cump]")) dlgCump.close();
    });

    function erroProg(msg) { var e = document.getElementById("m-real-erro"); e.textContent = msg || ""; e.hidden = !msg; document.getElementById("m-real").setAttribute("aria-invalid", msg ? "true" : "false"); }
    function infoProg(x) { t("m-real-info", x && x.manual ? "Último ajuste manual em " + fmtData(new Date(x.manual)) + "." : ""); }

    function abrir(id, msgInfo) {
      var d = E(id), x = X(id);
      abertoId = id;
      t("m-titulo", d.titulo); t("m-desc", d.desc);
      t("m-meta", d.meta); t("m-metatxt", x.metaTxt);
      t("m-res", d.res); t("m-restxt", d.alc + " da meta · atualizado em " + x.atual);
      t("m-leg1", d.l1); t("m-leg2", d.l2); t("m-serie", serie(d));
      t("m-resp", x.resp); t("m-prazo-t", x.prazoRot || "Data limite"); t("m-prazo", d.prazoFmt || x.prazo || "Não definida");
      var st = document.getElementById("m-status");
      st.className = "badge " + d.cls; st.textContent = "● " + d.st + (d.diasAtraso > 0 ? " (" + d.diasAtraso + " dias)" : "");

      mostrarLocalNosDetalhes(id);

      var justSec = document.getElementById("m-just-sec");
      var justBtn = document.getElementById("m-justificar-btn");
      justBtn.hidden = !d.precisaJustificar;
      justBtn.textContent = d.justificativa ? "Editar justificativa de atraso" : "Justificar atraso (+60d)";
      if (PODE_JUSTIFICAR && d.justificativa) {
        justSec.hidden = false;
        t("m-just-txt", "Motivo: " + d.justificativa.motivo + (d.justificativa.obs ? " · " + d.justificativa.obs : "") + " (registrado em " + fmtData(new Date(d.justificativa.em)) + ").");
      } else {
        justSec.hidden = true;
      }

      document.getElementById("m-real").value = fmtN(d.real);
      t("m-real-un", (d.un.pre + d.un.suf).trim()); document.getElementById("m-real-un").hidden = !(d.un.pre + d.un.suf).trim();
      t("m-real-meta", d.meta); t("m-real-pct", d.alc);
      erroProg(""); infoProg(x); fecharConfirmacao();
      if (msgInfo) t("m-real-info", msgInfo);
      if (!modal.open) modal.showModal();
      desenhar(d, "m-svg");
    }

    function mostrarLocalNosDetalhes(id) {
      var box = document.getElementById("m-loc"), lista = comunidadesDoId(id), html = "";
      if (!lista) {
        box.innerHTML = '<p class="loc-todos">Todos os territórios e comunidades <small>(meta sem recorte territorial definido)</small></p>';
        return;
      }
      agruparPorTerr(lista).forEach(function (g) {
        var todas = g.com.length === Object.keys(TERR[g.terr].comunidades).length;
        html += '<div class="loc-det"><b>' + esc(g.terr) + '</b> <small>' + (todas ? "todas as comunidades (" + g.com.length + ")" : g.com.length + (g.com.length === 1 ? " comunidade" : " comunidades")) + '</small>' +
          '<ul>' + g.com.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul></div>';
      });
      box.innerHTML = html;
    }

    document.getElementById("m-justificar-btn").addEventListener("click", function () {
      var id = abertoId;
      if (modal.open) modal.close();
      abrirQuestionamentoAtraso(id);
    });

    document.getElementById("m-real").addEventListener("input", function (e) {
      var v = lerNumero(e.target.value), d = E(abertoId);
      erroProg("");
      t("m-real-pct", isNaN(v) ? "—" : pctDe(v, d.metaVal) + "%");
    });

    function salvarProgresso() {
      var id = abertoId, v = lerNumero(document.getElementById("m-real").value), m = metaPorId(id), ok, ant, agora = new Date().toISOString(), pctNovo;
      if (isNaN(v)) { erroProg("Informe um número válido (ex.: 50 ou 2,4)."); document.getElementById("m-real").focus(); return; }
      pctNovo = m ? pctDe(v, m.valor) : pctDe(v, D[id].metaVal);
      if (m) {
        ant = { r: m.realizado, a: m.atualizadoEm, n: m.historico.length, c: m.cumpridaEm };
        m.realizado = v; m.atualizadoEm = agora; m.historico.push({ em: agora, valor: v });
        m.cumpridaEm = pctNovo >= 100 ? (m.cumpridaEm || agora) : null;
        ok = gravarLS(CH_METAS, metas);
        if (!ok) { m.realizado = ant.r; m.atualizadoEm = ant.a; m.historico.length = ant.n; m.cumpridaEm = ant.c; }
      } else {
        ant = prog[id];
        prog[id] = { valor: v, atualizadoEm: agora, origem: "manual" };
        ok = gravarLS(CH_PROG, prog);
        if (!ok) { if (ant) prog[id] = ant; else delete prog[id]; }
      }
      if (!ok) { erroProg("Não foi possível salvar o progresso no navegador (armazenamento indisponível ou cheio)."); return; }
      registrarDataCumprimento(m ? m.id : id, pctNovo >= 100, agora);
      if (window.sincronizar) window.sincronizar();
      renderCat(cat.id, true);
      if (pctNovo >= 100) {
        modal.close();
        aviso("Meta concluída (100%) e movida para “Exibir metas cumpridas”.");
      } else {
        abrir(id, "Progresso salvo em " + fmtData(new Date(agora)) + ".");
      }
    }
    document.getElementById("m-salvar").addEventListener("click", salvarProgresso);
    document.getElementById("m-real").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); salvarProgresso(); } });

    function fecharConfirmacao() {
      document.getElementById("m-confirma").hidden = true;
      document.getElementById("m-rod").hidden = false;
      var er = document.getElementById("m-conf-erro"); er.textContent = ""; er.hidden = true;
      limparMotivo();
    }
    function limparMotivo() {
      var sel = document.getElementById("m-motivo"); sel.value = ""; sel.setAttribute("aria-invalid", "false");
      document.getElementById("m-motivo-erro").hidden = true;
    }
    function pedirInativacao() {
      var d = E(abertoId);
      t("m-conf-txt", "“" + d.titulo + "” sai da lista e de todas as contagens (inclusive da Visão geral) e perde o status. Você pode reativá-la depois em “Ver metas inativas”.");
      limparMotivo();
      if (d.justificativa) document.getElementById("m-motivo").value = d.justificativa.motivo;
      document.getElementById("m-rod").hidden = true;
      document.getElementById("m-confirma").hidden = false;
      document.getElementById("m-conf-nao").focus();
    }
    function copiaListas() { return { metas: metas.slice(), inativas: inativas.slice(), excl: excluidas.slice() }; }
    function restaurarListas(bk) {
      metas = bk.metas; inativas = bk.inativas; excluidas = bk.excl;
      gravarLS(CH_METAS, metas); gravarLS(CH_INAT, inativas); gravarLS(CH_EXC, excluidas);
    }
    function fotoPactuada(id) {
      var e = efExistente(id), x = DET[id], pr = prog[id], hist = [];
      e.serie.forEach(function (v, k) { hist.push({ em: new Date(2026, k + 1, 0, 12).toISOString(), valor: v }); });
      return { id: null, cat: CATS.filter(function (c) { return c.ind.indexOf(id) >= 0; })[0].id, indId: id, indNome: e.titulo,
        valor: e.metaVal, pre: e.un.pre, suf: e.un.suf, resp: x.resp, prazo: prazoIso(x.prazo), criadaEm: CRIADA_PACTUADA,
        realizado: e.real, atualizadoEm: pr && pr.atualizadoEm ? pr.atualizadoEm : isoDeDMY(x.atual), historico: hist,
        comunidades: comunidadesDaPactuada(id) || undefined };
    }
    function executarInativacao(id, motivo) {
      var m = metaPorId(id), titulo = E(id).titulo, agora = new Date().toISOString(), bk = copiaListas(), rec, ok;
      rec = { chave: "inat-" + Date.now() + "-" + id, tipo: m ? "cadastrada" : "pactuada", origemId: id, inativadaEm: agora, motivo: motivo,
        meta: m ? JSON.parse(JSON.stringify(m)) : fotoPactuada(id) };
      if (m) metas.splice(metas.indexOf(m), 1);
      inativas.push(rec);
      ok = gravarLS(CH_INAT, inativas) && (!m || gravarLS(CH_METAS, metas));
      if (!ok) {
        restaurarListas(bk);
        return false;
      }
      if (window.sincronizar) window.sincronizar();
      if (modal.open) modal.close();
      renderCat(cat.id, true);
      aviso("Meta “" + titulo + "” inativada (" + motivo + "). Para reativá-la, use “Ver metas inativas”.");
      return true;
    }
    function inativarMeta() {
      var id = abertoId, selMotivo = document.getElementById("m-motivo"), motivo = selMotivo.value;
      if (!motivo) {
        selMotivo.setAttribute("aria-invalid", "true");
        document.getElementById("m-motivo-erro").hidden = false;
        selMotivo.focus();
        return;
      }
      if (!executarInativacao(id, motivo)) {
        var er = document.getElementById("m-conf-erro");
        er.textContent = "Não foi possível inativar a meta (armazenamento do navegador indisponível ou cheio).";
        er.hidden = false;
      }
    }
    document.getElementById("m-inativar").addEventListener("click", pedirInativacao);
    document.getElementById("m-conf-nao").addEventListener("click", function () { fecharConfirmacao(); document.getElementById("m-inativar").focus(); });
    document.getElementById("m-conf-sim").addEventListener("click", inativarMeta);
    document.getElementById("m-motivo").addEventListener("change", function () {
      this.setAttribute("aria-invalid", "false"); document.getElementById("m-motivo-erro").hidden = true;
    });

    var dlgInat = document.getElementById("modal-inativas"), tbInat = document.getElementById("linhas-inat"), btnInat = document.getElementById("btn-inativas");
    function inativasDaCat() { return cat ? inativas.filter(function (r) { return r.meta.cat === cat.id && localNoFiltro(comunidadesDaMeta(r.meta)) && noPeriodo(dataLocalIso(r.meta.criadaEm)); }) : []; }
    function atualizarBotaoInativas() { var n = inativasDaCat().length; btnInat.textContent = "Ver metas inativas" + (n ? " (" + n + ")" : ""); }
    function renderInativas() {
      var lista = inativasDaCat().sort(function (a, b) { return new Date(b.inativadaEm) - new Date(a.inativadaEm); });
      t("inat-titulo", "Metas inativas" + (cat ? " · " + cat.nome : ""));
      tbInat.innerHTML = lista.length ? lista.map(function (r) {
        var m = r.meta, c = catPorId(m.cat), u = { pre: m.pre, suf: m.suf }, pct = pctDe(m.realizado, m.valor);
        return '<tr data-chave="' + esc(r.chave) + '"><td><b>' + esc(m.indNome) + '</b> <span class="tag-inativa">Inativa</span><small>' + esc(c ? c.nome : "") + " · meta de " + esc(fmtU(m.valor, u)) + '</small></td>' +
          '<td><div class="prog"><i style="--p:' + Math.min(pct, 100) + '%"></i>' + pct + '%</div><small class="prog-det">' + esc(fmtU(m.realizado, u)) + " de " + esc(fmtU(m.valor, u)) + "</small></td>" +
          "<td>" + fmtData(new Date(m.criadaEm)) + "</td><td>" + fmtData(new Date(r.inativadaEm)) + "</td><td>" + (r.motivo ? esc(r.motivo) : '<span class="vazio-inat">Não informado</span>') + "</td>" +
          "<td>" + (fmtPrazo(m.prazo) || '<span class="vazio-inat">Não definido</span>') + '</td><td><button type="button" class="lnk" data-reativar>Reativar meta →</button></td></tr>';
      }).join("") : '<tr><td colspan="7" style="color:var(--cinza);text-align:center;padding:28px 16px">Nenhuma meta inativa' + (cat ? " em " + esc(cat.nome) : "") + '.</td></tr>';
    }
    btnInat.addEventListener("click", function () { renderInativas(); dlgInat.showModal(); });
    dlgInat.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar-inat]")) dlgInat.close();
    });
    tbInat.addEventListener("click", function (e) {
      var b = e.target.closest("[data-reativar]"), tr = b && b.closest("tr"), rec;
      if (!tr) return;
      rec = inativas.filter(function (r) { return r.chave === tr.dataset.chave; })[0];
      if (rec) abrirMeta(rec);
    });

    modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar]")) modal.close();
    });

    tbody.addEventListener("click", function (e) {
      var btnJust = e.target.closest("[data-justificar]");
      if (btnJust) { abrirQuestionamentoAtraso(btnJust.dataset.justificar); return; }
      var tr = e.target.closest("tr"); if (!tr || !tr.dataset.id) return;
      var id = tr.dataset.id;
      if (e.target.closest("[data-detalhes]")) { if (atual !== id) selecionar(id); abrir(id); return; }
      selecionar(id);
    });
    tbody.addEventListener("keydown", function (e) {
      var tr = e.target.closest("tr");
      if (!tr || e.target !== tr) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selecionar(tr.dataset.id); }
    });
    document.querySelector(".abas").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-cat]");
      if (b) renderCat(b.dataset.cat);
    });
    document.getElementById("busca").addEventListener("input", aplicarBusca);

    var fm = {
      dlg: document.getElementById("modal-meta"), form: document.getElementById("form-meta"),
      cat: document.getElementById("f-cat"), grupo: document.getElementById("f-ind"), ajuda: document.getElementById("f-ind-ajuda"),
      exist: document.getElementById("f-bloco-exist"), novo: document.getElementById("f-bloco-novo"),
      sel: document.getElementById("f-sel"), desc: document.getElementById("f-desc"),
      nome: document.getElementById("f-nome"), unid: document.getElementById("f-unid"), descNovo: document.getElementById("f-descnovo"),
      valor: document.getElementById("f-valor"), unidRot: document.getElementById("f-unid-rot"),
      data: document.getElementById("f-data"), dataAj: document.getElementById("f-data-aj"), resp: document.getElementById("f-resp"),
      loc: document.getElementById("f-loc-lista"), locCont: document.getElementById("f-loc-cont"),
      prazo: document.getElementById("f-prazo"), etq: document.getElementById("f-etq"), enviar: document.getElementById("f-enviar"), reativarAj: document.getElementById("f-reativar-aj")
    };
    var reativando = null;
    var toastEl = document.getElementById("toast-meta"), toastTimer = null;
    function modo() { return fm.form.querySelector("input[name=f-modo]:checked").value; }

    function indicadoresDa(cid) {
      var lista = catPorId(cid).ind.map(function (i) { return { v: i, t: D[i].titulo }; });
      novosInd[cid].forEach(function (n) { lista.push({ v: n.id, t: n.nome }); });
      return lista;
    }

    function unidadeAtual() {
      var u = { pre: "", suf: "" }, v = fm.sel.value;
      if (modo() === "novo") u = UNIDS[fm.unid.value] || u;
      else if (v && D[v]) u = unidDe(v);
      else if (v && fm.cat.value) { var n = novoDaCat(fm.cat.value, v); if (n && UNIDS[n.unid]) u = UNIDS[n.unid]; }
      return u;
    }
    function atualizarUnidade() {
      var u = unidadeAtual(), r = (u.pre + u.suf).trim();
      fm.unidRot.textContent = r; fm.unidRot.hidden = !r;
    }

    var CAMPOS_ERRO = { cat: fm.cat, sel: fm.sel, nome: fm.nome, unid: fm.unid, valor: fm.valor, resp: fm.resp, prazo: fm.prazo, loc: fm.loc };
    function erro(id, msg) {
      var e = document.getElementById("e-" + id);
      e.textContent = msg || ""; e.hidden = !msg;
      CAMPOS_ERRO[id].setAttribute("aria-invalid", msg ? "true" : "false");
    }
    function limparErros() { Object.keys(CAMPOS_ERRO).forEach(function (k) { erro(k, ""); }); }

    fm.cat.innerHTML += CATS_FORM.map(function (cid) { return '<option value="' + cid + '">' + esc(catPorId(cid).nome) + "</option>"; }).join("");

    function atualizarIndicadores() {
      var cid = fm.cat.value;
      fm.grupo.disabled = !cid;
      fm.ajuda.hidden = !!cid;
      fm.desc.hidden = true;
      if (!cid) { fm.sel.innerHTML = ""; return; }
      fm.sel.innerHTML = '<option value="">Selecione um indicador</option>' +
        indicadoresDa(cid).map(function (o) { return '<option value="' + o.v + '">' + esc(o.t) + "</option>"; }).join("");
    }
    function atualizarModo() {
      var novo = modo() === "novo";
      fm.exist.hidden = novo; fm.novo.hidden = !novo;
      erro("sel", ""); erro("nome", ""); erro("unid", "");
      atualizarUnidade();
    }
    function mostrarDescricao() {
      var v = fm.sel.value, cid = fm.cat.value, txt = "", n;
      if (v && D[v]) txt = D[v].desc;
      else if (v && (n = novoDaCat(cid, v))) txt = n.desc;
      fm.desc.textContent = txt; fm.desc.hidden = !txt;
    }

    function montarLocalForm(marcadas) {
      marcadas = marcadas || [];
      fm.loc.innerHTML = Object.keys(TERR).map(function (t, i) {
        var nomes = Object.keys(TERR[t].comunidades);
        return '<div class="loc-terr"><label class="loc-chk loc-t"><input type="checkbox" data-terr="' + i + '"> <b>' + esc(t) + '</b> <small>' + nomes.length + ' comunidades</small></label>' +
          '<div class="loc-com">' + nomes.map(function (c) {
            return '<label class="loc-chk"><input type="checkbox" data-com="' + esc(c) + '" data-pai="' + i + '"' + (marcadas.indexOf(c) >= 0 ? " checked" : "") + '> ' + esc(c) + '</label>';
          }).join("") + '</div></div>';
      }).join("");
      sincronizarTerritorios();
    }
    function sincronizarTerritorios() {
      var total = 0, ntotal = fm.loc.querySelectorAll("input[data-com]").length;
      fm.loc.querySelectorAll("input[data-terr]").forEach(function (pai) {
        var filhos = fm.loc.querySelectorAll('input[data-pai="' + pai.dataset.terr + '"]'), on = 0;
        filhos.forEach(function (f) { if (f.checked) on++; });
        pai.checked = on === filhos.length; pai.indeterminate = on > 0 && on < filhos.length;
        total += on;
      });
      fm.locCont.textContent = total ? total + " de " + ntotal + " comunidades selecionadas" : "Nenhuma comunidade selecionada";
    }
    function comunidadesMarcadas() {
      return Array.prototype.map.call(fm.loc.querySelectorAll("input[data-com]:checked"), function (i) { return i.dataset.com; });
    }
    function marcarTodasLocais(on) {
      fm.loc.querySelectorAll("input[type=checkbox]").forEach(function (i) { i.checked = on; i.indeterminate = false; });
      sincronizarTerritorios(); erro("loc", "");
    }
    fm.loc.addEventListener("change", function (e) {
      var i = e.target;
      if (i.dataset.terr !== undefined) fm.loc.querySelectorAll('input[data-pai="' + i.dataset.terr + '"]').forEach(function (f) { f.checked = i.checked; });
      sincronizarTerritorios(); erro("loc", "");
    });
    document.getElementById("f-loc-todos").addEventListener("click", function () { marcarTodasLocais(true); });
    document.getElementById("f-loc-limpar").addEventListener("click", function () { marcarTodasLocais(false); });

    function abrirMeta(rec) {
      var m;
      reativando = rec && rec.meta ? rec : null;
      fm.form.reset(); limparErros();delete fm.dlg.dataset.dirty;
      fm.etq.textContent = reativando ? "REATIVAR META" : "NOVA META";
      t("f-titulo", reativando ? "Reativar meta" : "Adicionar meta");
      fm.enviar.textContent = reativando ? "Reativar meta" : "Adicionar meta";
      fm.reativarAj.hidden = !reativando;
      fm.data.value = fmtData(reativando ? new Date(reativando.meta.criadaEm) : new Date());
      fm.dataAj.textContent = reativando ? "Data de criação original, mantida na reativação." : "Preenchida automaticamente.";
      atualizarIndicadores(); atualizarModo();
      montarLocalForm(reativando ? (comunidadesDaMeta(reativando.meta) || todasComunidades()) : []);
      if (reativando) {
        m = reativando.meta;
        fm.cat.value = m.cat; atualizarIndicadores();
        fm.sel.value = m.indId; mostrarDescricao(); atualizarUnidade();
        fm.valor.value = fmtN(m.valor); fm.resp.value = m.resp; fm.prazo.value = normalizarPrazoIso(m.prazo) || "";
      }
      fm.dlg.showModal();
      (reativando ? fm.valor : fm.cat).focus();
    }

    function aviso(txt) {
      document.getElementById("toast-txt").textContent = txt;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 4000);
    }

    function enviarMeta(e) {
      e.preventDefault();
      limparErros();
      var cid = fm.cat.value, ok = true, primeiro = null, nome = "";
      function falha(id, msg) { erro(id, msg); ok = false; if (!primeiro) primeiro = CAMPOS_ERRO[id]; }

      if (!cid) falha("cat", "Selecione a categoria da meta.");
      else if (modo() === "existente") {
        if (!fm.sel.value) falha("sel", "Selecione um indicador.");
      } else {
        nome = fm.nome.value.trim().replace(/\s+/g, " ");
        if (nome.length < 3) falha("nome", "Informe o nome do indicador (mínimo de 3 caracteres).");
        else if (indicadoresDa(cid).some(function (o) { return o.t.toLowerCase() === nome.toLowerCase(); }))
          falha("nome", "Já existe um indicador com esse nome nesta categoria. Use a opção \"Selecionar indicador existente\".");
        if (!fm.unid.value) falha("unid", "Selecione a unidade de medida.");
      }
      var valor = lerNumero(fm.valor.value);
      if (!fm.valor.value.trim()) falha("valor", "Informe o valor da meta.");
      else if (isNaN(valor) || valor <= 0) falha("valor", "Informe um número maior que zero (ex.: 120 ou 2,4).");
      var resp = fm.resp.value.trim().replace(/\s+/g, " ");
      if (resp.length < 3) falha("resp", "Informe o responsável pela meta.");
      var prazo = fm.prazo.value, baseData = reativando ? dataLocalIso(reativando.meta.criadaEm) : hojeIso();
      if (!prazo) falha("prazo", "Informe a data limite da meta.");
      else if (!fmtPrazo(prazo)) falha("prazo", "Informe uma data limite válida.");
      else if (prazo < baseData) falha("prazo", "A data limite não pode ser anterior à data de criação (" + fmtPrazo(baseData) + ").");
      var locais = comunidadesMarcadas();
      if (!locais.length) falha("loc", "Selecione ao menos um território ou comunidade para aplicar a meta.");
      if (!ok) { primeiro.focus(); return; }

      var agora = new Date(), iso = agora.toISOString(), u = unidadeAtual(), indId, indNome, criado = null, rec = reativando, bk = copiaListas(), meta, base, mesmo;
      if (modo() === "novo") {
        criado = { id: "novo-" + agora.getTime(), nome: nome, unid: fm.unid.value, desc: fm.descNovo.value.trim() };
        indId = criado.id; indNome = nome;
        novosInd[cid].push(criado);
      } else { indId = fm.sel.value; indNome = fm.sel.options[fm.sel.selectedIndex].text; }
      if (rec) {
        base = rec.meta; mesmo = indId === base.indId;
        var realMantido = mesmo ? base.realizado : 0;
        var pctMantido = pctDe(realMantido, valor);
        meta = { id: base.id || "meta-" + agora.getTime(), cat: cid, indId: indId, indNome: indNome, valor: valor, pre: u.pre, suf: u.suf, resp: resp, prazo: prazo,
          criadaEm: base.criadaEm, realizado: realMantido, atualizadoEm: iso, historico: mesmo ? base.historico : [{ em: iso, valor: 0 }],
          reativadaEm: iso, cumpridaEm: pctMantido >= 100 ? (base.cumpridaEm || iso) : null, comunidades: locais };
        metas.push(meta);
        inativas = inativas.filter(function (r) { return r !== rec; });
        if (rec.tipo === "pactuada" && excluidas.indexOf(rec.origemId) < 0) excluidas.push(rec.origemId);
      } else {
        meta = { id: "meta-" + agora.getTime(), cat: cid, indId: indId, indNome: indNome, valor: valor, pre: u.pre, suf: u.suf, resp: resp, prazo: prazo,
          criadaEm: iso, realizado: 0, atualizadoEm: iso, historico: [{ em: iso, valor: 0 }], cumpridaEm: null, comunidades: locais };
        metas.push(meta);
      }

      if (!(gravarLS(CH_IND, novosInd) && gravarLS(CH_METAS, metas) && (!rec || (gravarLS(CH_INAT, inativas) && gravarLS(CH_EXC, excluidas))))) {
        restaurarListas(bk); if (criado) novosInd[cid].pop();
        gravarLS(CH_IND, novosInd);
        aviso(rec ? "Não foi possível reativar a meta no navegador (armazenamento indisponível ou cheio)." : "Não foi possível salvar a meta no navegador (armazenamento indisponível ou cheio).");
        return;
      }
      if (window.sincronizar) window.sincronizar();
      fm.dlg.close();
      if (rec && dlgInat.open) dlgInat.close();
      if (!localNoFiltro(locais)) { selFiltroT.value = ""; selFiltroT.dispatchEvent(new Event("change")); }
      mostrarPeriodoDe(dataLocalIso(meta.criadaEm));
      var foraDoFiltro = !noPeriodo(dataLocalIso(meta.criadaEm));
      renderCat(cid);
      var tr = tbody.querySelector('tr[data-id="' + meta.id + '"]');
      if (tr) {
        selecionar(meta.id);
        tr.classList.add("nova-linha");
        tr.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      aviso(rec ? "Meta “" + indNome + "” reativada (" + catPorId(cid).nome + ") com data limite em " + fmtPrazo(prazo) + "."
                : "Meta de " + fmtU(valor, u) + " adicionada ao indicador “" + indNome + "” (" + catPorId(cid).nome + "), com data limite em " + fmtPrazo(prazo) + "." + (foraDoFiltro ? " Ela foi criada num período que não está no filtro e aparece quando ele estiver disponível." : ""));
    }

    document.getElementById("btn-add-meta").addEventListener("click", function () { abrirMeta(null); });
    fm.cat.addEventListener("change", function () { erro("cat", ""); atualizarIndicadores(); atualizarUnidade(); });
    fm.sel.addEventListener("change", function () { erro("sel", ""); mostrarDescricao(); atualizarUnidade(); });
    fm.form.querySelectorAll("input[name=f-modo]").forEach(function (r) { r.addEventListener("change", atualizarModo); });
    fm.nome.addEventListener("input", function () { erro("nome", ""); });
    fm.unid.addEventListener("change", function () { erro("unid", ""); atualizarUnidade(); });
    fm.valor.addEventListener("input", function () { erro("valor", ""); });
    fm.resp.addEventListener("input", function () { erro("resp", ""); });
    fm.prazo.addEventListener("input", function () { erro("prazo", ""); });
    fm.form.addEventListener("submit", enviarMeta);fm.form.addEventListener("input",()=>fm.dlg.dataset.dirty="1");fm.form.addEventListener("change",()=>fm.dlg.dataset.dirty="1");fm.dlg.addEventListener("cancel",e=>{if(fm.dlg.dataset.dirty&&!confirm("Descartar as alterações não salvas?"))e.preventDefault();});
    fm.dlg.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar-meta]")) {if(!fm.dlg.dataset.dirty||confirm("Descartar as alterações não salvas?"))fm.dlg.close();}
    });
    document.getElementById("toast-x").addEventListener("click", function () { toastEl.hidden = true; });

    selFiltroT.addEventListener("change", function () { renderCat(cat.id, true); });
    selFiltroC.addEventListener("change", function () { renderCat(cat.id, true); });
    selPeriodo.addEventListener("change", function () { renderCat(cat.id, true); });

    renderCat("gat");

    function abrirPorHash() {
      var h = window.m5MetaAlvo(), c;
      if (!h) return;
      c = CATS.filter(function (x) { return idsDaCat(x).indexOf(h) >= 0; })[0];
      if (!c) return;
      if (!localNoFiltro(comunidadesDoId(h))) { selFiltroT.value = ""; selFiltroT.dispatchEvent(new Event("change")); selFiltroC.value = ""; }
      if (!E(h).cumprida) mostrarPeriodoDe(criadaIsoDe(h));
      renderCat(c.id);
      if (E(h).cumprida) {
        renderCumpridas();
        dlgCump.showModal();
        return;
      }
      if (atual !== h) selecionar(h);
      var tr = tbody.querySelector('tr[data-id="' + h + '"]');
      if (tr) tr.scrollIntoView({ block: "center" });
    }
    abrirPorHash();
    
  
}

function init_relatorios(){
(function () {
  var G = "#801419", V = "#A0191E", CZ = "#656565", OU = "#80530D", VM = "#A0191E", TX = "#1E1E1E", K = 0.75;
  var LOGO = "data:image/png;base64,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";
  var ST = { cumprida: ["Cumprida", V], andamento: ["Em andamento", OU], atrasada: ["Atrasada", VM] };   // mesmos status da tela Indicadores
  var SG = { cumprida: "tem a meta cumprida", andamento: "tem a meta em andamento", atrasada: "tem a meta atrasada" };
  var PL = { cumprida: "com meta cumprida", andamento: "com meta em andamento", atrasada: "com meta atrasada" };
  var NUM = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte"];
  var TERR = window.TERRITORIOS;            // territórios e comunidades (territorios.js)
  var TERR_PADRAO = Object.keys(TERR)[0];   // usado se um relatório antigo não tiver território
  function soma(o) { return Object.keys(o).reduce(function (s, k) { return s + o[k]; }, 0); }
  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  var FONTES = "IBGE, INPE, INMET, MapBiomas e FUNAI. Consolidação: Gestor.";

  var CATS = [
    { id: "gat", nome: "Gestão Ambiental e Territorial", frase: "A cobertura territorial alcançou 72%, frente à meta de 90%." },
    { id: "eco", nome: "Econômico", frase: "O faturamento anual chegou a R$ 168 mil, frente à meta de R$ 480 mil, e 96 famílias produtoras recebem acompanhamento técnico." },
    { id: "soc", nome: "Social, Saúde e Educação", frase: "O saneamento básico chegou a 78% dos domicílios, frente à meta de 85%, e 312 alunos estão em formação." },
    { id: "gov", nome: "Governança Territorial", frase: "Foram realizadas 22 reuniões comunitárias, frente à meta de 20." },
    { id: "pol", nome: "Políticas Públicas", frase: "O investimento público chegou a R$ 1,08 milhão, frente à meta de R$ 2,4 milhões, e 1.150 pessoas foram atendidas." }
  ];
  function catPorId(id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[0]; }

  var IND_BASE = [
    { id: "cobertura", cat: "gat", ord: 2, nome: "Cobertura territorial monitorada", meta: "90%", res: "72%", alc: "80%", st: "andamento", up: "30/06/2026" },
    { id: "agua", cat: "gat", ord: 4, nome: "Pontos de água monitorados", meta: "12 pontos", res: "12 pontos", alc: "100%", st: "cumprida", up: "30/06/2026" },
    { id: "areas", cat: "gat", ord: 3, nome: "Áreas em recuperação", meta: "50 ha", res: "35 ha", alc: "70%", st: "andamento", up: "29/06/2026" },
    { id: "rondas", cat: "gat", ord: 1, nome: "Rondas de vigilância territorial", meta: "24 rondas", res: "16 rondas", alc: "67%", st: "atrasada", up: "30/06/2026" },

    { id: "faturamento", cat: "eco", ord: 1, nome: "Faturamento anual", meta: "R$ 480 mil", res: "R$ 168 mil", alc: "35%", st: "atrasada", up: "30/06/2026" },
    { id: "familias", cat: "eco", ord: 2, nome: "Famílias produtoras", meta: "120 famílias", res: "96 famílias", alc: "80%", st: "andamento", up: "28/06/2026" },

    { id: "cursos", cat: "soc", ord: 1, nome: "Quantidade de cursos oferecidos", meta: "12 cursos", res: "7 cursos", alc: "58%", st: "atrasada", up: "29/06/2026" },
    { id: "saneamento", cat: "soc", ord: 2, nome: "Saneamento básico", meta: "85%", res: "78%", alc: "92%", st: "andamento", up: "27/06/2026" },
    { id: "alunos", cat: "soc", ord: 3, nome: "Alunos em formação", meta: "300 alunos", res: "312 alunos", alc: "104%", st: "cumprida", up: "30/06/2026" },

    { id: "reunioes", cat: "gov", ord: 1, nome: "Reuniões comunitárias realizadas", meta: "20 reuniões", res: "22 reuniões", alc: "110%", st: "cumprida", up: "30/06/2026" },

    { id: "investimento", cat: "pol", ord: 1, nome: "Investimento anual", meta: "R$ 2,4 milhões", res: "R$ 1,08 milhão", alc: "45%", st: "andamento", up: "26/06/2026" },
    { id: "beneficiarios", cat: "pol", ord: 2, nome: "Beneficiários", meta: "1.000 pessoas", res: "1.150 pessoas", alc: "115%", st: "cumprida", up: "30/06/2026" }
  ];
  IND_BASE.forEach(function (b) { b.criada = "2026-01-01"; });
  var PRAZOS_BASE = { cobertura: "2026-06-30", agua: "2026-06-30", areas: "2026-06-30", rondas: "2026-06-30", faturamento: "2026-12-31", familias: "2026-06-30",
    saneamento: "2026-06-30", alunos: "2026-06-30", cursos: "2026-06-30", reunioes: "2026-06-30", investimento: "2026-12-31", beneficiarios: "2026-06-30" };
  function hojeISO() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); }
  function statusPor(pct, prazoIso) { return pct >= 100 ? "cumprida" : (prazoIso && prazoIso < hojeISO() ? "atrasada" : "andamento"); }
  function normSt(s) { var m = { dia: "cumprida", atencao: "andamento", atrasado: "atrasada" }; s = m[s] || s; return ST[s] ? s : "andamento"; }
  IND_BASE.forEach(function (b) { b.st = statusPor(parseInt(b.alc, 10) || 0, PRAZOS_BASE[b.id]); });
  var CH_INDS = "sistid-indicadores-relatorio", LOCAIS = window.LOCAIS_PACTUADAS || {};
  var ORD_ST = { atrasada: 20, andamento: 30, cumprida: 40 };
  function montarInds() {
    var snap = null, base = {};
    try { snap = JSON.parse(localStorage.getItem(CH_INDS)); } catch (e) { snap = null; }
    IND_BASE.forEach(function (i) { base[i.id] = i; });
    if (!Array.isArray(snap) || !snap.length) {                      // ainda sem resumo: usa só os indicadores da base
      return IND_BASE.map(function (b) { var i = {}, k; for (k in b) i[k] = b[k]; i.com = LOCAIS[b.id] || null; return i; });
    }
    return snap.filter(function (x) { return x && x.id && x.cat && x.nome; }).map(function (x, n) {
      var b = base[x.id], i = {}, k;
      x.st = normSt(x.st);
      if (b) {
        for (k in b) i[k] = b[k];
      } else {
        i.ord = (ORD_ST[x.st] || 30) + n / 1000;
      }
      i.id = x.id; i.cat = x.cat; i.nome = x.nome; i.meta = x.meta; i.res = x.res; i.alc = x.alc; i.st = x.st; i.up = x.up || i.up || "";
      i.com = Array.isArray(x.com) && x.com.length ? x.com : null;       // null = todos os territórios e comunidades
      i.nova = !!x.nova;
      i.criada = x.criada || i.criada || "";
      return i;
    });
  }
  var IND = montarInds();

  var SP = window.SISTID_PERIODO, PER_SEL = SP.montar(document.getElementById("f-per"));
  function noRecorte(i) {
    var ft = document.getElementById("f-terr"), fc = document.getElementById("f-com"), t = ft && ft.value, c = fc && fc.value;
    if (!SP.contem(PER_SEL.atual(), i.criada)) return false;   // o indicador só aparece no período em que a meta foi criada (cumpridas também)
    if (!t || !TERR[t] || !i.com) return true;
    if (c && c !== "todas") return i.com.indexOf(c) > -1;
    return i.com.some(function (x) { return Object.prototype.hasOwnProperty.call(TERR[t].comunidades, x); });
  }
  function indsDaCat(cid) { return IND.filter(function (i) { return i.cat === cid && noRecorte(i); }); }
  var CH_HIST = "sistid-historico";
  var HIST = [];
  try { HIST = JSON.parse(localStorage.getItem(CH_HIST)) || []; } catch (e) { HIST = []; }
  function guardarHist() { try { localStorage.setItem(CH_HIST, JSON.stringify(HIST)); } catch (e) {} }
  function p2d(n) { return n < 10 ? "0" + n : "" + n; }
  function hoje() { var d = new Date(); return p2d(d.getDate()) + "/" + p2d(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function proxNum() { var n = HIST.length + 1; return "MON-" + new Date().getFullYear() + "-" + (n < 10 ? "00" : n < 100 ? "0" : "") + n; }
  var $ = function (s) { return document.querySelector(s); };
  var lista = function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " e " + a[a.length - 1] : a[0] || ""; };

  function modelo(cfg) {
    if(cfg.snapshot) return cfg.snapshot;
    var terr = TERR[cfg.terr] ? cfg.terr : TERR_PADRAO, T = TERR[terr], COM = T.comunidades, nomes = Object.keys(COM);
    var todas = cfg.com === "todas" || !(cfg.com in COM);
    var nCom = nomes.length, dem = T.demandas;
    var de = terr.indexOf("TI ") === 0 ? "da " + terr : "do território " + terr;
    var em = terr.indexOf("TI ") === 0 ? "na " + terr : "no território " + terr;
    var cat = catPorId(cfg.cat);
    var per = SP.achar(cfg.per || "2026.1"), dados = window.SISTID_DADOS.agregar(per);   // relatórios antigos não guardavam o período: eram do 1º semestre
    var acoes = function (c) { return dados ? dados.comunidade(c) : 0; };
    var totalAcoes = nomes.reduce(function (s, c) { return s + acoes(c); }, 0);
    var perTxt = per.longo.charAt(0).toLowerCase() + per.longo.slice(1);
    var sel = IND.filter(function (i) { return i.cat === cat.id && cfg.ids.indexOf(i.id) > -1; });
    var n = sel.length, c = { cumprida: 0, andamento: 0, atrasada: 0 };
    sel.forEach(function (i) { c[i.st]++; });
    var partes = [];
    ["cumprida", "andamento", "atrasada"].forEach(function (k) {
      if (c[k]) partes.push(n === 1 ? SG[k] : NUM[c[k]] + " " + (c[k] === 1 ? "indicador " : "indicadores ") + PL[k]);
    });
    var p2 = n ? (n > 1 ? "Entre os " + NUM[n] + " indicadores de " + cat.nome + " selecionados, " : "O indicador de " + cat.nome + " selecionado ") + lista(partes) + "." : "";
    return {
      per: per, cat: cat, sel: sel, n: n, c: c, num: cfg.num || proxNum(), emit: cfg.emit || hoje(), p2: p2, todas: todas, com: cfg.com,
      terr: terr,
      sub: terr + " · " + (todas ? "Todas as comunidades" : cfg.com) + " · " + per.curto,
      comLinha: (todas ? lista(nomes) : cfg.com) + ".",
      p1: todas
        ? "O monitoramento " + de + " abrangeu " + milhar(T.pop) + " pessoas em " + (NUM[nCom] || nCom) + " comunidades. No período de " + perTxt + ", foram executadas " + totalAcoes + " ações, com " + Math.round(dem[0] / dem[1] * 100) + "% das demandas atendidas (" + dem[0] + " de " + dem[1] + "). " + cat.frase
        : "O monitoramento da comunidade " + cfg.com + ", " + em + ", registrou " + acoes(cfg.com) + " ações executadas no período de " + perTxt + "."
    };
  }

  var LIMITE_PAG = 925;   // altura útil do conteúdo de cada página (a caixa "Fontes" fica abaixo disso, na última)
  function blocosRel(m) {
    var kp = [["Indicadores", m.n, ""], ["Cumprida", m.c.cumprida, "cumprida"], ["Em andamento", m.c.andamento, "andamento"], ["Atrasada", m.c.atrasada, "atrasada"]]
      .map(function (k) { return '<div class="r-k ' + k[2] + '"><b>' + k[1] + "</b><span>" + k[0] + "</span></div>"; }).join("");
    function linha(i) {
      var s = ST[i.st];
      return '<div class="r-l"><span>' + esc(i.nome) + "</span><span>" + esc(i.meta) + "</span><span>" + esc(i.res) + "</span><span>" + esc(i.alc) + '</span><span style="color:' + s[1] + '">' + s[0] + "</span></div>";
    }
    var B = [];
    B.push({ t: "topo", h: '<div class="r-top"><img src="../assets/logovermelha.png" width="6493" height="4094" alt="SISTID — Sistema de Inteligência Socioterritorial das Terras Indígenas Desintrusadas"><em>MONITORAMENTO E AVALIAÇÃO</em></div>' +
      '<p class="r-et">RELATÓRIO ' + (m.per.tudo ? "ANUAL" : "SEMESTRAL") + ' · ' + m.per.ano + '</p><h1>Monitoramento e avaliação territorial.</h1><p class="r-sub">' + esc(m.sub) + "</p>" +
      '<div class="r-met"><span>Emitido em: ' + m.emit + '</span></div><p class="r-com">Comunidades: ' + esc(m.comLinha) + "</p>" +
      "<h2>1. Síntese do período</h2><p>" + m.p1 + "</p>" + (m.p2 ? "<p>" + m.p2 + "</p>" : "") + '<div class="r-ks">' + kp + "</div>" });
    var cab = '<div class="r-l r-h"><span>Indicador</span><span>Meta</span><span>Resultado</span><span>Alcance¹</span><span>Status</span></div>';
    var tit = function (cont) { return "<h2>2. Resultados dos indicadores de " + esc(m.cat.nome) + (cont ? " (continuação)" : "") + "</h2>" + cab; };
    if (m.sel.length) m.sel.forEach(function (i, k) { B.push({ t: "linha", h: (k ? "" : tit(false)) + linha(i), tit: tit(true) }); });
    else B.push({ t: "linha", h: tit(false) + '<div class="r-l"><span style="color:' + CZ + '">Nenhum indicador selecionado.</span></div>', tit: tit(true) });
    B.push({ t: "nota", h: '<p class="r-nota">¹ Alcance = resultado ÷ meta × 100, arredondado. Atualização: 30/06/2026.</p>' });
    return B;
  }
  function elHtml(tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; }
  function montarPaginas(m) {
    var raiz = $("#rel"), pags = [], pg, dentro, B = blocosRel(m);
    raiz.innerHTML = "";
    function nova() { pg = elHtml("div", "rel-pg"); dentro = elHtml("div", "rel-in"); pg.appendChild(dentro); raiz.appendChild(pg); pags.push(pg); }
    nova();
    B.forEach(function (b) {
      var no = elHtml("div", "r-bloco", b.h);
      dentro.appendChild(no);
      if (dentro.offsetHeight > LIMITE_PAG && dentro.children.length > 1) {
        dentro.removeChild(no); nova();
        if (b.t === "linha" && b.h.indexOf("<h2>") !== 0) no.innerHTML = b.tit + b.h;   // tabela continua: repete o título e o cabeçalho
        dentro.appendChild(no);
      }
    });
    pags.forEach(function (g, k) {
      if (k === pags.length - 1) g.appendChild(elHtml("div", "r-fontes", "<b>Fontes e responsabilidade técnica</b><p>" + FONTES + "</p>"));
      g.appendChild(elHtml("div", "r-rod", "<span>SISTID · " + esc(m.terr) + " · Relatório nº " + m.num + "</span><span>Página " + (k + 1) + " de " + pags.length + "</span>"));
    });
    return pags.length;
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function tx(d, s, x, y, sz, cor, b, al) {
    d.setFont("helvetica", b ? "bold" : "normal"); d.setFontSize(sz * K); d.setTextColor(cor);
    d.text(s, x * K, y * K, { align: al || "left" });
  }
  function rc(d, x, y, w, h, f, l) {
    if (f) d.setFillColor(f);
    if (l) { d.setDrawColor(l); d.setLineWidth(K); }
    d.rect(x * K, y * K, w * K, h * K, f && l ? "FD" : f ? "F" : "S");
  }
  var LIM_PDF = 975;   // y máximo do conteúdo em cada página (o rodapé e a caixa "Fontes" ficam abaixo)
  function pdf(m) {
    var d = new window.jspdf.jsPDF({ unit: "pt", format: "a4" }), y;
    var logoWidth = 240, logoHeight = logoWidth * 4094 / 6493, deslocamento = logoHeight - 54;
    d.addImage(LOGO, "PNG", 48 * K, 50 * K, logoWidth * K, logoHeight * K);
    tx(d, "MONITORAMENTO E AVALIAÇÃO", 746, 50 + logoHeight / 2 + 4, 10, G, 1, "right");
    rc(d, 48, 134 + deslocamento, 698, 2, G);
    tx(d, "RELATÓRIO " + (m.per.tudo ? "ANUAL" : "SEMESTRAL") + " · " + m.per.ano, 48, 172 + deslocamento, 10, OU);
    tx(d, "Monitoramento e avaliação territorial.", 48, 214 + deslocamento, 30, G);
    tx(d, m.sub, 48, 252 + deslocamento, 14, CZ);
    tx(d, "Emitido em: " + m.emit, 48, 282 + deslocamento, 10, TX);
    tx(d, "Comunidades: " + m.comLinha, 48, 306 + deslocamento, 9.5, CZ);
    y = 350 + deslocamento; tx(d, "1. Síntese do período", 48, y, 17, G, 1); y += 30;
    [m.p1, m.p2].forEach(function (t) {
      if (!t) return;
      d.setFont("helvetica", "normal"); d.setFontSize(12.5 * K);
      d.splitTextToSize(t, 698 * K).forEach(function (l) { tx(d, l, 48, y, 12.5, TX); y += 20; });
      y += 8;
    });
    y += 4;
    [["Indicadores", m.n, "#FDF8F2"], ["Cumprida", m.c.cumprida, "#F1D5D6"], ["Em andamento", m.c.andamento, "#FCE6B8"], ["Atrasada", m.c.atrasada, "#F8D4C5"]].forEach(function (k, i) {
      var x = 48 + i * 177;
      rc(d, x, y, 166, 76, k[2], "#DFD4C5"); tx(d, String(k[1]), x + 12, y + 36, 24, G, 1); tx(d, k[0], x + 12, y + 58, 10, CZ);
    });
    y += 118;
    function novaPagina() { d.addPage(); y = 70; }
    function tituloTabela(cont) {
      tx(d, "2. Resultados dos indicadores de " + m.cat.nome + (cont ? " (continuação)" : ""), 48, y, 17, G, 1); y += 18;
      rc(d, 48, y, 698, 40, "#F1D5D6");
      [["Indicador", 58], ["Meta", 286], ["Resultado", 376], ["Alcance¹", 466], ["Status", 546]].forEach(function (h) { tx(d, h[0], h[1], y + 24, 9, G, 1); });
      y += 40;
    }
    function nomeEmLinhas(t) {
      d.setFont("helvetica", "normal"); d.setFontSize(9.5 * K);
      var ls = d.splitTextToSize(String(t), 212 * K);
      if (ls.length > 2) { ls = ls.slice(0, 2); ls[1] = ls[1].replace(/\s*\S{0,3}$/, "") + "…"; }
      return ls;
    }
    if (y + 18 + 40 + 41 > LIM_PDF) novaPagina();
    tituloTabela(false);
    m.sel.forEach(function (i) {
      var s = ST[i.st], ls;
      if (y + 41 > LIM_PDF) { novaPagina(); tituloTabela(true); }
      ls = nomeEmLinhas(i.nome);
      ls.forEach(function (l, k) { tx(d, l, 58, ls.length > 1 ? y + 19 + k * 12 : y + 25, 9.5, TX); });
      tx(d, i.meta, 286, y + 25, 9.5, TX); tx(d, i.res, 376, y + 25, 9.5, TX);
      tx(d, i.alc, 466, y + 25, 9.5, TX); tx(d, s[0], 546, y + 25, 9.5, s[1]);
      d.setDrawColor("#DFD4C5"); d.line(48 * K, (y + 41) * K, 746 * K, (y + 41) * K); y += 41;
    });
    if (!m.n) { tx(d, "Nenhum indicador selecionado.", 58, y + 25, 9.5, CZ); y += 41; }
    if (y + 62 + 28 + 22 > LIM_PDF) novaPagina();
    tx(d, "¹ Alcance = resultado ÷ meta × 100, arredondado. Atualização: 30/06/2026.", 48, y + 22, 9, CZ); y += 62;
    var total = d.getNumberOfPages();
    d.setPage(total);
    rc(d, 48, 1000, 698, 72, "#FDF8F2");
    tx(d, "Fontes e responsabilidade técnica", 60, 1022, 10, TX);
    d.setFont("helvetica", "normal"); d.setFontSize(9 * K);
    d.splitTextToSize(FONTES, 674 * K).forEach(function (l, i) { tx(d, l, 60, 1040 + i * 13, 9, CZ); });
    for (var pgn = 1; pgn <= total; pgn++) {
      d.setPage(pgn);
      d.setDrawColor("#DFD4C5"); d.line(48 * K, 1086 * K, 746 * K, 1086 * K);
      tx(d, "SISTID · " + m.terr + " · Relatório nº " + m.num, 48, 1104, 9, CZ);
      tx(d, "Página " + pgn + " de " + total, 746, 1104, 9, CZ, 0, "right");
    }
    return d;
  }

  function csv(m) {
    var L = [["Relatório", "Monitoramento e avaliação territorial"], ["Território", m.terr], ["Categoria", m.cat.nome], ["Comunidades", m.comLinha.replace(/\.$/, "")], ["Período", m.per.longo], [],
      ["Indicador", "Meta", "Resultado", "Alcance", "Status", "Última atualização"]];
    m.sel.forEach(function (i) { L.push([i.nome, i.meta, i.res, i.alc, ST[i.st][0], i.up]); });
    var txt = L.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
    return new Blob(["\ufeff" + txt], { type: "text/csv;charset=utf-8" });
  }

  function arquivo(cfg) { var m = modelo(cfg); return cfg.fmt === "csv" ? csv(m) : pdf(m).output("blob"); }
  function salvar(blob, nome) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function baixar(cfg) {
    try {
    if (cfg.fmt === "pdf" && !window.jspdf) { toast("Não foi possível carregar o gerador de PDF. Verifique a conexão."); return false; }
    salvar(arquivo(cfg), "relatorio-sistid-" + (cfg.num || "mon").toLowerCase() + "." + cfg.fmt); window.m5Log("Relatório exportado",cfg.num);return true; }catch(e){toast("Não foi possível gerar o arquivo.");return false;}
  }

  function lerCfg() {
    return {
      num: proxNum(), emit: hoje(),
      per: $("#f-per").value,
      terr: $("#f-terr").value,
      com: $("#f-com").value,
      cat: $("#f-cat").value,
      ids: indsDaCat($("#f-cat").value).filter(function (i) { return $("#i-" + i.id) && $("#i-" + i.id).checked; }).map(function (i) { return i.id; }),
      fmt: document.querySelector("input[name=fmt]:checked").value
    };
  }
  function escala() {
    var box = $("#prev-box"), s = box.clientWidth / 794;
    $("#rel").style.transform = "scale(" + s + ")"; box.style.height = $("#rel").offsetHeight * s + "px";
  }
  function atualizar() {
    var cfg = lerCfg(), m = modelo(cfg);
    var np = montarPaginas(m);
    $("#pag-info").textContent = "A4 · " + np + (np === 1 ? " página" : " páginas");
    $("#prev-periodo").textContent = "Recorte aplicado · " + m.per.longo;
    $("#cont").textContent = m.n + (m.n === 1 ? " selecionado" : " selecionados");
    var tot = indsDaCat(m.cat.id).length;
    $("#grupo-nome").textContent = m.cat.nome;
    $("#grupo").textContent = !tot ? "· nenhum indicador neste recorte" : m.n === tot ? "· " + (tot === 1 ? "selecionado" : "todos selecionados") : "· " + m.n + " de " + tot + " selecionados";
    $("#resumo").textContent = m.n + (m.n === 1 ? " indicador" : " indicadores") + " · " + np + (np === 1 ? " página" : " páginas");
    $("#rod-prev").textContent = cfg.fmt === "csv" ? "Prévia do relatório · o CSV leva só a tabela de dados" : "Visualização para impressão · PDF";
    document.querySelectorAll(".gerar").forEach(function (b) { b.disabled = !m.n; });
    escala();
  }
  function listarInds(manter) {
    var desmarcados = {}, lista = indsDaCat($("#f-cat").value);
    if (manter) document.querySelectorAll("#ck input").forEach(function (c) { if (!c.checked) desmarcados[c.id] = true; });
    $("#ck").innerHTML = lista.length ? lista.map(function (i) {
      return '<label><input type="checkbox" id="i-' + i.id + '"' + (desmarcados["i-" + i.id] ? "" : " checked") + "> " + esc(i.nome) + (i.nova ? ' <small style="color:var(--cinza)">· criado pelo usuário</small>' : "") + "</label>";
    }).join("") : '<p class="leg" style="margin:6px 0">Nenhum indicador desta categoria está aplicado ao território, à comunidade ou ao período selecionados.</p>';
  }
  function toast(t) {
    var e = $("#toast"); e.querySelector("span").textContent = t; e.hidden = false;
    clearTimeout(window._tt); window._tt = setTimeout(function () { e.hidden = true; }, 4000);
  }
  function hist() {
    $("#hist").innerHTML = HIST.length ? HIST.map(function (h, i) {
      return '<tr><td><span class="doc">▤</span><div style="display:inline-block;vertical-align:middle"><b style="font-weight:400">' + h.nome + "</b><small>" + h.sub + "</small></div></td><td>" + h.per + "</td><td>" + h.data +
        '</td><td><span class="fmt-tag">● ' + h.fmt.toUpperCase() + '</span></td><td><button class="lnk" data-i="' + i + '" data-a="ver">Visualizar</button><button class="lnk" data-i="' + i + '" data-a="baixar">⤓ Baixar</button></td></tr>';
    }).join("") : '<tr><td colspan="5" style="color:var(--cinza)">Nenhum relatório gerado ainda. Os relatórios que você gerar aparecem aqui.</td></tr>';
  }

  $("#f-terr").innerHTML = Object.keys(TERR).map(function (t) { return "<option>" + t + "</option>"; }).join("");
  function listarComunidades() {
    var nomes = Object.keys(TERR[$("#f-terr").value].comunidades);
    $("#f-com").innerHTML = '<option value="todas">Todas as comunidades (' + nomes.length + ")</option>" +
      nomes.map(function (c) { return "<option>" + c + "</option>"; }).join("");
  }
  listarComunidades();
  $("#f-cat").innerHTML = CATS.map(function (c) { return '<option value="' + c.id + '">' + c.nome + "</option>"; }).join("");
  $("#cfg").addEventListener("change", function (e) {
    if (e.target.id === "f-cat") listarInds();
    if (e.target.id === "f-terr") listarComunidades();
    if (e.target.id === "f-terr" || e.target.id === "f-com" || e.target.id === "f-per") listarInds(true);
    atualizar();
  });
  document.querySelectorAll(".gerar").forEach(function (b) {
    b.addEventListener("click", function () {
      var cfg = lerCfg();
      if(!cfg.ids.length){toast("Selecione ao menos um indicador.");return;}
      cfg.snapshot=JSON.parse(JSON.stringify(modelo(cfg)));
      if (!baixar(cfg)) return;
      HIST.unshift({ nome: (SP.achar(cfg.per).tudo ? "Relatório anual" : "Relatório semestral") + " · " + catPorId(cfg.cat).nome + (cfg.com === "todas" ? "" : " · " + cfg.com), sub: (TERR[cfg.terr] ? cfg.terr : TERR_PADRAO) + " · " + cfg.ids.length + (cfg.ids.length === 1 ? " indicador" : " indicadores") + " · Gestor", per: SP.achar(cfg.per).curto, data: cfg.emit, fmt: cfg.fmt, cfg: cfg });
      guardarHist(); window.m5Log("Relatório gerado",cfg.num); hist(); atualizar();
      if (window.sincronizar) window.sincronizar();
      toast("Relatório gerado e baixado.");
    });
  });
  $("#hist").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var h = HIST[b.dataset.i], c = h.cfg;
    if (b.dataset.a === "baixar") return baixar(c) && toast("Arquivo baixado.");
    if (c.fmt === "pdf" && window.jspdf) window.open(URL.createObjectURL(arquivo(c)), "_blank");
    else toast("A visualização está disponível apenas para PDF.");
  });
  $("#toast button").addEventListener("click", function () { $("#toast").hidden = true; });
  routeListen(window,"resize", escala);

  routeListen(window,"storage", function (e) {
    if (e.key !== CH_INDS) return;
    IND = montarInds(); listarInds(true); atualizar();
  });
  window.SISTID = Object.assign(window.SISTID || {}, { modelo: modelo, csv: csv });
  listarInds(); hist(); atualizar();
})();

}


window.SISTID_DADOS_GRAFICOS=window.SISTID_DADOS;
const m5Charts=window.SISTID_DADOS;
window.SISTID_DADOS={...m5Charts,modulo:"Monitoramento e avaliação",rodape:"Rodapé aqui",rotaInicial:"visao-geral",perfilInicial:"gestor",perfis:[{id:"gestor",rotulo:"Gestor do Programa",nome:"Gestor do Programa",funcao:"gestor.sistid",iniciais:"GE"},{id:"lideranca",rotulo:"Liderança Indígena",nome:"Liderança Indígena",funcao:"lideranca.sistid",iniciais:"LI"}],navegacao:[{id:"monitoramento",rotulo:"Monitoramento",icone:"monitoring",filhos:[{id:"visao-geral",rotulo:"Visão geral"},{id:"indicadores",rotulo:"Indicadores e metas",perfis:["gestor"]},{id:"relatorios",rotulo:"Relatórios",perfis:["gestor"]}]}]};
const routeFns={"visao-geral":init_visao_geral,indicadores:init_indicadores,relatorios:init_relatorios};
function m5Mount(rota){if(routeAbort)routeAbort.abort();routeAbort=new AbortController();const host=document.getElementById("sistid-content");host.replaceChildren(document.getElementById("page-"+rota).content.cloneNode(true));host.scrollTop=0;routeFns[rota]();window.m5MostrarSync?.();window.m5AtualizarSino?.();window.m5FecharSino?.();if(rota==='visao-geral'&&window.SISTID_PERFIS.atual().id==='lideranca'){document.getElementById('scope-note').textContent='Perfil demonstrativo: escolha um território. A comparação e as ações locais acompanham o recorte; os gráficos consolidados mantêm os dados originais do programa. As metas compartilhadas exibem o resultado integral da meta, não um resultado exclusivo do território. Em produção, o acesso dependerá da autorização do Módulo 1.';}if(rota==='visao-geral'){host.querySelectorAll('svg[data-anim]').forEach(s=>window.concluirGrafico?.(s));}m5Icons();}
window.addEventListener('sistid:rota',e=>{if(!document.getElementById('si-login').hidden)return;m5Mount(e.detail.rota);});
window.addEventListener('sistid:logout',()=>{routeAbort?.abort();document.getElementById('sistid-content').replaceChildren();document.getElementById('sistid-shell').hidden=true;document.getElementById('si-login').hidden=false;});
document.querySelectorAll('[data-login]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('sistid-perfil',b.dataset.login);}catch{}document.getElementById('si-login').hidden=true;document.getElementById('sistid-shell').hidden=false;history.replaceState(null,'','#visao-geral');window.m5RouteRefresh();});
window.addEventListener('offline',()=>{window.m5Toast('Sem conexão','Os dados locais continuam disponíveis.');window.m5MostrarSync?.();});window.addEventListener('online',()=>{window.m5Toast('Conexão restabelecida','Dados locais disponíveis; integração com outros módulos ainda não configurada.');window.m5MostrarSync?.();});
if(window.parent===window && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)){navigator.serviceWorker.register('script.js').catch(()=>{});}
const iconPaths={menu:'M4 6h16M4 12h16M4 18h16',close:'M6 6l12 12M18 6L6 18',arrow_back:'M19 12H5m7-7-7 7 7 7',expand_more:'m6 9 6 6 6-6',more_vert:'M12 4v.1M12 12v.1M12 20v.1',notifications:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9m7 12a2 2 0 0 0 4 0',logout:'M10 17l5-5-5-5m5 5H3m9-8h8v16h-8',monitoring:'M3 3v18h18M7 15l5-5 4 3 5-7',assignment:'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 3h6v4H9zM8 11h8M8 15h8',schedule:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',warning:'M12 3 2 20h20L12 3zM12 9v5m0 3v.1',calendar_month:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM7 3v4m10-4v4M3 10h18M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1'};
function m5Icons(){if(document.fonts.check('20px "Material Symbols Rounded"')&&Array.from(document.fonts).some(f=>f.family.includes('Material Symbols Rounded')&&f.status==='loaded'))return;document.querySelectorAll('.si-symbol').forEach(e=>{let p=iconPaths[e.textContent.trim()];if(p)e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>';});}
new MutationObserver(()=>m5Icons()).observe(document.getElementById('si-nav'),{childList:true,subtree:true});document.fonts.ready.then(m5Icons);

(() => {
  'use strict';
  const data = window.SISTID_DADOS;
  const $ = id => document.getElementById(id);
  const mobile = matchMedia('(max-width:800px)');
  const sidebar = $('sistid-sidebar'), header = $('sistid-header'), content = $('sistid-content');
  const toggle = $('si-menu-toggle'), scrim = $('si-scrim');
  const profileButton = $('si-profile-button'), profileMenu = $('si-profile-menu');
  let perfil = window.SISTID_PERFIS.atual().id, rota = data.rotaInicial;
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
        button.onclick=()=>{if(item.id!==rota)location.hash=encodeURIComponent(item.id);else setMobile(false);};
      }
    }}
    append(items,$('si-nav'));
  }
  function renderProfile(){
    const p=data.perfis.find(x=>x.id===perfil);
    for(const [id,value] of [['si-avatar',p.iniciais],['si-side-avatar',p.iniciais],['si-name',p.nome],['si-side-name',p.nome],['si-role',p.funcao],['si-side-role',p.funcao]])$(id).textContent=value;
    profileButton.setAttribute('aria-label','Alternar perfil. Perfil atual: '+p.rotulo);
    $('si-profile-options').replaceChildren();
    for(const opt of data.perfis){const b=document.createElement('button');b.type='button';b.dataset.role=opt.id;b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(opt.id===perfil));b.textContent=opt.rotulo;b.onclick=()=>{if(perfil!==opt.id){window.SISTID_PERFIS.trocar(opt.id);}closeProfile(true);};$('si-profile-options').append(b);}
  }
  function updateRoute(){
    let requested;try{requested=location.hash.slice(1).split("/")[0] || new URLSearchParams(location.search).get("tela")?.replace(".html","");}catch{requested='';}
    const items=tree(data.navegacao);
    rota=path(items,requested)?requested:path(items,data.rotaInicial)?data.rotaInicial:first(items);
    if(requested && requested!==rota){history.replaceState(null,"","#"+rota);}
    const active=path(items,rota)||[];for(const a of active.slice(0,-1))expanded.add(a.id);
    $('si-module').textContent=data.modulo;
    $('si-page').textContent=active.at(-1)?.rotulo||'';
    renderNav();window.dispatchEvent(new CustomEvent('sistid:rota',{detail:{rota}}));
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
  window.addEventListener('hashchange',()=>{updateRoute();if(mobile.matches)setMobile(false);});

  $('si-logout').onclick=()=>window.dispatchEvent(new CustomEvent('sistid:logout'));


  window.addEventListener('m5:perfil',()=>{perfil=window.SISTID_PERFIS.atual().id;renderProfile();updateRoute();window.m5AtualizarSino?.();window.m5FecharSino?.();});
  window.addEventListener('storage',e=>{if(e.key===window.SISTID_PERFIS.chave){perfil=window.SISTID_PERFIS.atual().id;renderProfile();updateRoute();}});
  window.m5RouteRefresh=()=>{perfil=window.SISTID_PERFIS.atual().id;renderProfile();updateRoute();};
  $('si-footer').textContent=data.rodape;renderProfile();updateRoute();setMobile(false,false);
})();

}