import { html, view } from '../../view.js'
import { moduloAPI, request } from '../../api.js'
import { Button, CatalogBack, PageHeading, focusCatalogDetail } from '../common/Common.js'
import { DownloadIcon } from '../common/Icons.js'

const situacoes = {PENDENTE:'Aguardando validação', APROVADO:'Validada', CORRECAO:'Correção solicitada', REJEITADO:'Rejeitada'}
const niveis = {PUBLICO:'Público', RESTRITO:'Restrito', SIGILOSO:'Sigiloso'}
const br = valor => valor ? new Date(valor).toLocaleString('pt-BR') : 'Sem registro'
const formatar = valor => {
  if (valor == null) return 'Sem resposta'
  if (Array.isArray(valor)) return valor.join(', ')
  if (valor.latitude != null) return `${valor.latitude}, ${valor.longitude} · precisão de ${valor.precisao} m`
  return typeof valor === 'object' ? JSON.stringify(valor) : String(valor)
}

function Midia({valor}) {
  const [url,setUrl] = this.state('url','')
  const [erro,setErro] = this.state('erro','')
  const [carregando,setCarregando] = this.state('carregando',false)
  this.effect('anexo', () => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const abrir = async () => {
    setCarregando(true); setErro('')
    try {
      const blob = await request('/api/v1/campo/anexos/' + encodeURIComponent(valor.anexo_id), {responseType:'blob'})
      if (this.active) setUrl(URL.createObjectURL(blob))
    } catch(e) { setErro(e.message) }
    finally { setCarregando(false) }
  }
  return html`<div>${url ? (valor.tipo_mime.startsWith('image/') ? html`<img class="comunidade-anexo" src="${url}" alt="Foto anexada à resposta">` :
    html`<audio class="comunidade-anexo" controls src="${url}"></audio>`) :
    html`<button class="btn secondary" disabled="${carregando}" onClick="${abrir}">${carregando ? 'Abrindo…' : 'Abrir anexo'}</button>`}
    ${erro && html`<p role="alert">${erro}</p>`}</div>`
}

function Divergencia({item, salvar, busy, pendente}) {
  const label = {COMUNITARIO:'Valor comunitário', REFERENCIA:'Valor de referência', INCONCLUSIVO:'Manter pendente'}
  return html`<article class="mod-decision-box"><h4>${item.descricao}</h4>
    <dl class="mod-meta"><div><dt>Registro comunitário</dt><dd>${formatar(item.valor_comunitario)}</dd></div>
    <div><dt>${item.referencia_externa}</dt><dd>${item.valor_referencia}</dd></div></dl>
    ${item.situacao === 'PENDENTE' && pendente ? html`<form class="mod-nested-form" onSubmit="${e => {
      e.preventDefault()
      const form = e.currentTarget
      const payload = Object.fromEntries(new FormData(form))
      salvar({...payload, conflito_id:item.id}).then(ok => { if (ok) form.reset() })
    }}">
      <label class="mod-field">Decisão<select name="decisao">${Object.entries(label).map(([id,l]) => html`<option value="${id}">${l}</option>`)}</select></label>
      <label class="mod-field">Justificativa<textarea name="justificativa" required minlength="8" maxlength="2000"></textarea></label>
      <button class="btn secondary" disabled="${busy}">Registrar decisão</button>
    </form>` : html`<p>${item.situacao === 'SUPERADO' ? 'Substituída após correção' : label[item.decisao]} · ${item.justificativa || ''}</p>`}</article>`
}

function Revisao({registro:r, executar, busy}) {
  const pendente = r.status === 'PENDENTE'
  const perguntas = (r.perguntas_respostas || []).filter(q => q.valor != null)
  const pDecisao = r.autorizado_uso && !r.conflitos.some(x => x.situacao === 'PENDENTE')
  return html`<section class="panel mod-details"><header class="panel-header"><div><h2 id="community-details-title" tabindex="-1">${r.pesquisa_titulo}</h2>
    <p>${r.territorio_id}</p></div><div class="mod-row-actions">
      <span class="pill">${niveis[r.sensibilidade]}</span><span class="pill pill-wrap">${situacoes[r.status]}</span>
    </div></header>
    ${view(CatalogBack)}
    <dl class="mod-meta"><div><dt>Equipe</dt><dd>${r.equipe_id}</dd></div><div><dt>Técnico</dt><dd>${r.tecnico_id}</dd></div>
      <div><dt>Coleta em campo</dt><dd>${br(r.coletada_em)}</dd></div><div><dt>Sincronização</dt><dd>${br(r.criada_em)}</dd></div>
      <div><dt>Consentimento</dt><dd>${r.consentimento_referencia || 'Sem autorização registrada'}</dd></div>
      <div><dt>Finalidade autorizada</dt><dd>${r.finalidade || 'Sem registro'}</dd></div></dl>
    <h3>Respostas</h3>
    ${!r.autorizado_uso && html`<p class="mod-message">Respostas protegidas. O protocolo de uso precisa ser documentado.</p>`}
    <dl class="mod-answer-list">${perguntas.map(q => html`<div><dt>${q.pergunta}</dt>
      <dd>${q.valor?.anexo_id ? view(Midia,{key:q.valor.anexo_id,valor:q.valor}) : formatar(q.valor)}</dd></div>`)}</dl>
    ${r.conflitos.length > 0 && html`<h3>Divergências</h3>`}
    ${r.conflitos.map(item => view(Divergencia,{key:item.id,item,busy,pendente,salvar: d => executar(() => moduloAPI.resolver(r.id,d),'Decisão registrada.')}))}
    ${pendente && r.autorizado_uso && perguntas.length > 0 && html`<details class="mod-decision-box"><summary>Registrar divergência</summary>
      <form class="mod-nested-form" onSubmit="${e => {
        e.preventDefault(); const form = e.currentTarget
        executar(() => moduloAPI.conflito(r.id,Object.fromEntries(new FormData(form))), 'Divergência registrada.').then(ok => { if (ok) form.reset() })
      }}">
      <label class="mod-field">Resposta<select name="pergunta_id" required>${perguntas.map(q=>html`<option value="${q.pergunta_id}">${q.pergunta}</option>`)}</select></label>
      <label class="mod-field">Descrição<input required name="descricao" minlength="8" maxlength="2000"></label>
      <label class="mod-field">Fonte da referência<input required name="referencia_externa" minlength="3" maxlength="200"></label>
      <label class="mod-field">Valor da referência<input required name="valor_referencia"></label>
      <button class="btn secondary" disabled="${busy}">Salvar divergência</button></form></details>`}
    ${pendente && html`<form class="mod-nested-form" onSubmit="${e => {
      e.preventDefault(); const dados = Object.fromEntries(new FormData(e.currentTarget))
      executar(() => moduloAPI.validar(r.id,dados),'Validação registrada.')
    }}"><h3>Decisão sobre a coleta</h3>
      <label class="mod-field">Decisão<select name="decisao"><option value="APROVADO" disabled="${!pDecisao}">Aprovar e consolidar</option>
        <option value="CORRECAO">Solicitar correção</option><option value="REJEITADO">Rejeitar</option></select></label>
      <label class="mod-field">Comentário para o técnico<textarea required name="observacao" minlength="3" maxlength="2000"></textarea></label>
      <button class="btn primary" disabled="${busy}">Registrar validação</button></form>`}
    ${r.versao_consolidada && html`<p class="mod-message">Registro consolidado na versão ${r.versao_consolidada} da base comunitária.</p>`}
    ${r.historico.length ? html`<h3>Histórico da revisão</h3><ol>${r.historico.map(item=>html`<li>${br(item.data)} · ${item.autor} · ${situacoes[item.decisao] || item.decisao}
      <p>${item.comentario}</p></li>`)}</ol>` : r.observacao_validacao && html`<p>${r.observacao_validacao}</p>`}
  </section>`
}

export function ComunitariosView({notify, version}) {
  const [lista,setLista] = this.state('lista',[])
  const [selecionado,selecionar] = this.state('selecionado',null)
  this.effect('selectedDetails', () => { if (selecionado) focusCatalogDetail('community-details-title') }, [selecionado?.id])
  const [status,setStatus] = this.state('status','PENDENTE')
  const [pagina,setPagina] = this.state('pagina',0)
  const [erro,setErro] = this.state('erro','')
  const [busy,setBusy] = this.state('busy',false)
  const [carregando,setCarregando] = this.state('carregando',true)
  const carregar = async () => {
    const versao = this.versao = (this.versao || 0)+1
    setCarregando(true)
    try {
      const dados = await request('/api/v1/comunitarios?' + new URLSearchParams({status,skip:pagina*50,limit:50}))
      if (versao !== this.versao) return
      setLista(dados); setErro('')
    } catch(e) { if (versao === this.versao) { setErro(e.message); setLista([]); selecionar(null) } }
    finally { if (versao === this.versao) setCarregando(false) }
  }
  this.effect('fila', () => { selecionar(null); carregar() }, [status,pagina,version])
  const executar = async (acao,msg) => {
    setBusy(true)
    try { const registro = await acao(); await carregar(); selecionar(registro); notify(msg); return true }
    catch(e) { setErro(e.message); return false }
    finally { setBusy(false) }
  }
  const exportar = async () => {
    try {
      const arquivo = await request('/api/v1/comunitarios/exportacao?' + new URLSearchParams({status,skip:pagina*50,limit:50}), {responseType:'blob'})
      const url = URL.createObjectURL(arquivo), link = document.createElement('a')
      link.href=url; link.download='fila-comunitaria.csv'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
    } catch(e) { setErro(e.message) }
  }
  return html`${view(PageHeading, {
    title: 'Dados comunitários',
    description: 'Consulte as coletas e acompanhe a validação dos registros.',
    action: view(Button, {
      secondary: true, icon: DownloadIcon, disabled: !lista.length || carregando,
      onClick: exportar, children: 'Exportar página em CSV',
    }),
  })}
    ${erro && html`<p role="alert" class="mod-message error">${erro}</p>`}
    <div class="mod-grid two"><section class="panel mod-list" tabindex="-1"><div class="panel-header"><h2>Fila de validação</h2><button class="btn secondary" disabled="${carregando || busy}" onClick="${carregar}">Atualizar</button></div>
    <label class="mod-field">Situação<select value="${status}" onChange="${e => { setPagina(0); setStatus(e.target.value) }}"><option value="TODOS">Todas</option>
      ${Object.entries(situacoes).map(([id,l]) => html`<option value="${id}">${l}</option>`)}</select></label>
    ${carregando ? html`<p role="status">Carregando registros…</p>` : lista.length ? lista.map(c => html`<button type="button" class="${'mod-list-item ' + (c.id===selecionado?.id?'chosen':'')}" disabled="${busy}"
      aria-pressed="${c.id === selecionado?.id}"
      onClick="${()=>selecionar(c)}"><div><strong>${c.pesquisa_titulo}</strong><span>${c.territorio_id} · ${br(c.coletada_em || c.criada_em)}</span></div><span class="pill pill-wrap">${situacoes[c.status]}</span></button>`) :
      html`<p>Nenhum registro disponível para esta situação.</p>`}
    <div class="mod-actions"><button class="btn secondary" disabled="${!pagina || busy || carregando}" onClick="${()=>setPagina(pagina-1)}">Anterior</button>
      <button class="btn secondary" disabled="${lista.length < 50 || busy || carregando}" onClick="${()=>setPagina(pagina+1)}">Próxima</button></div></section>
    ${selecionado ? view(Revisao,{key:selecionado.id,registro:selecionado,executar,busy}) : html`<section class="panel mod-details"><h2>Revisão da coleta</h2><p>Selecione um registro na fila para ver a origem, o consentimento e as respostas.</p></section>`}</div>`
}
