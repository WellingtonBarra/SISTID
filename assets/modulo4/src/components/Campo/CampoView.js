import { html, view } from '../../view.js'
import { moduloAPI, getContext, request } from '../../api.js'
import { abrirCaderno, escopoCampo } from './armazenamento.js'

const rotulo = { PENDENTE: 'Aguardando validação', CORRECAO: 'Correção solicitada', APROVADO: 'Validada', REJEITADO: 'Rejeitada' }
const quando = data => data ? new Date(data).toLocaleString('pt-BR') : '—'
const nivel = {PUBLICO:'Público', RESTRITO:'Restrito', SIGILOSO:'Sigiloso'}
const chave = item => 'registro:' + item.client_uuid
const vazia = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)

function erroResposta(q, v) {
  if (vazia(v)) return q.obrigatoria ? 'Responda a esta pergunta para continuar.' : ''
  const r = q.regras || {}
  if (q.tipo === 'NUMERO' && (!Number.isFinite(Number(v)) || r.minimo != null && v < r.minimo || r.maximo != null && v > r.maximo)) return 'Confira o valor e a faixa permitida.'
  if (q.tipo === 'TEXTO' && (!v.trim() || v.length > (r.tamanho_maximo || 20000))) return 'Confira o tamanho do texto.'
  if (q.tipo === 'LOCALIZACAO' && (v.latitude == null || v.longitude == null || r.precisao_metros && v.precisao > r.precisao_metros)) return 'Capture novamente a posição para atingir a precisão solicitada.'
  return ''
}

function respostaWidget(q, v, atualizar, alertar) {
  if (q.tipo === 'ESCOLHA') return html`<div class="campo-opcoes">${q.opcoes.map(opt => html`<label>
    <input type="${q.regras?.multipla ? 'checkbox' : 'radio'}" name="${q.id}"
      checked="${q.regras?.multipla ? (v || []).includes(opt) : v === opt}"
      onChange="${e => atualizar(q.regras?.multipla ? (e.target.checked ? [...(v||[]),opt] : v.filter(x=>x!==opt)) : opt)}">${opt}</label>`)}</div>`
  if (q.tipo === 'LOCALIZACAO') return html`<div>
    ${v && html`<dl class="mod-meta">
      <div><dt>Latitude</dt><dd>${v.latitude.toFixed(5)}°</dd></div>
      <div><dt>Longitude</dt><dd>${v.longitude.toFixed(5)}°</dd></div>
      <div><dt>Precisão do GPS</dt><dd>${Math.round(v.precisao)} m</dd></div>
    </dl>`}
    <button class="btn secondary" type="button" onClick="${() => {
      if (!navigator.geolocation) return alertar('Localização indisponível neste aparelho.')
      navigator.geolocation.getCurrentPosition(pos => atualizar({latitude:pos.coords.latitude, longitude:pos.coords.longitude, precisao:pos.coords.accuracy}),
        () => alertar('A localização não foi obtida. Confira a permissão de GPS e tente novamente.'), {enableHighAccuracy:true, timeout:30000})
    }}">${v ? 'Atualizar posição pelo GPS' : 'Obter posição pelo GPS'}</button></div>`
  if (q.tipo === 'FOTO' || q.tipo === 'AUDIO') return html`<div><label class="campo-arquivo upload-field">
    ${q.tipo === 'FOTO' ? 'Tirar ou selecionar foto' : 'Gravar ou selecionar áudio'}
    <input type="file" accept="${q.tipo === 'FOTO' ? 'image/jpeg,image/png,image/webp' : 'audio/*'}" capture="${q.tipo === 'FOTO' ? 'environment' : 'user'}"
      onChange="${e => {
        const f = e.target.files?.[0]
        if (!f) return
        if (f.size > 10 * 1024 * 1024) return alertar('Escolha um arquivo de até 10 MB.')
        const reader = new FileReader()
        reader.onload = () => atualizar({tipo_mime:f.type.split(';')[0], conteudo:String(reader.result).split(',')[1], tamanho:f.size})
        reader.onerror = () => alertar('Não foi possível ler o arquivo. Escolha-o novamente.')
        reader.readAsDataURL(f)
      }}"></label>${v && html`<p class="mod-message" role="status">Anexado no aparelho · ${v.tipo_mime || 'Formato não informado'} · ${Math.ceil(v.tamanho / 1024)} KB</p>`}</div>`
  if (q.tipo === 'TEXTO') return html`<textarea aria-label="Resposta" rows="4" maxlength="${q.regras?.tamanho_maximo || 20000}" value="${v || ''}" onChange="${e=>atualizar(e.target.value)}"></textarea>`
  return html`<input aria-label="Resposta" type="${q.tipo === 'DATA' ? 'date' : 'number'}" step="any"
    min="${q.regras?.minimo}" max="${q.regras?.maximo}" value="${v ?? ''}" onChange="${e=>atualizar(e.target.value)}">`
}

export function CampoView(props) {
  return view(CadernoCampo, {...props, key:escopoCampo(getContext())})
}

function CadernoCampo({notify, version}) {
  const ctx = getContext()
  const escopo = escopoCampo(ctx)
  const [online, setOnline] = this.state('online', navigator.onLine)
  const [pronto, setPronto] = this.state('pronto', false)
  const [pesquisas, setPesquisas] = this.state('pesquisas', [])
  const [remotas, setRemotas] = this.state('remotas', [])
  const [locais, setLocais] = this.state('locais', [])
  const [draft, setDraft] = this.state('draft', null)
  const [erro, setErro] = this.state('erro', '')
  const [erroCampo, setErroCampo] = this.state('erroCampo', null)
  this.effect('erroCampo', () => {
    if (erroCampo) document.querySelector('[data-campo-invalido]')?.focus()
  }, [erroCampo])
  const [enviando, setEnviando] = this.state('enviando', false)
  const [ultima, setUltima] = this.state('ultima', null)
  const [gravacao, setGravacao] = this.state('gravacao', '')
  const ativo = () => this.vivo && escopo === escopoCampo(getContext()) && (!ctx.expira_em || Date.parse(ctx.expira_em) > Date.now())
  const pendentes = locais.filter(x => x.etapa === 'pendente')
  const falha = msg => { if (ativo()) setErro(msg) }
  const recarregar = async () => {
    const dados = await this.caderno.listar('registro:')
    if (ativo()) setLocais(dados)
  }
  const atualizarCache = async () => {
    const [ps, cs] = await Promise.all([moduloAPI.pesquisasCampo(), moduloAPI.minhasColetas()])
    if (!ativo()) return
    await this.caderno.salvar('formularios', ps)
    if (ativo()) { setPesquisas(ps); setRemotas(cs) }
  }
  const sincronizar = async () => {
    if (!this.caderno || this.enviando || !ativo() || !navigator.onLine) return
    this.enviando = true
    setEnviando(true)
    let aceitos = 0
    let falhou = false
    try {
      const fila = (await this.caderno.listar('registro:')).filter(x => x.etapa === 'pendente')
      const confirmar = async item => { await this.caderno.remover(chave(item), item); aceitos++ }
      const enviarLote = async lote => {
        if (!ativo()) throw new Error('Sessão alterada. A fila permanece no aparelho.')
        const res = await request('/api/v1/campo/coletas/lote', {method:'POST', body:lote.map(item => item.envio || item)})
        for (const rec of res.confirmados) {
          const item = lote.find(x=>x.client_uuid === rec.client_uuid)
          if (item) await confirmar(item)
        }
        for (const f of res.falhas) {
          const item = lote.find(x=>x.client_uuid === f.client_uuid)
          if (item) await this.caderno.salvar(chave(item), {...item, falha:f.detalhe}, item)
          falhou = true
        }
      }
      let lote = []
      let bytes = 0
      for (const item of fila) {
        if (!ativo()) return
        if (item.correcao_id) {
          try {
            await request('/api/v1/campo/coletas/' + item.correcao_id + '/corrigir', {method:'POST',body:item.envio})
            await confirmar(item)
          } catch (e) {
            await this.caderno.salvar(chave(item), {...item, falha:e.message}, item)
            falhou = true
          }
          continue
        }
        const tamanho = JSON.stringify(item.envio || item).length
        if (lote.length && (lote.length >= 100 || bytes + tamanho > 1024 * 1024)) {
          await enviarLote(lote)
          lote = []; bytes = 0
        }
        lote.push(item); bytes += tamanho
      }
      if (lote.length) await enviarLote(lote)
      if (aceitos && ativo()) {
        const data = new Date().toISOString()
        await this.caderno.salvar('ultima', data)
        setUltima(data)
        notify(aceitos + ' coleta(s) recebida(s) pelo servidor.')
      }
      if (falhou) falha('Confira as pendências da fila. Os registros continuam no aparelho.')
      await atualizarCache()
    } catch (e) { falha(e.message) }
    finally {
      this.enviando = false
      if (ativo()) { setEnviando(false); await recarregar() }
    }
  }

  this.effect('abrir', () => {
    this.vivo = true
    const on = () => { setOnline(true); sincronizar() }
    const off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    const preparar = async () => {
      this.caderno = await abrirCaderno(ctx)
      if (!ativo()) return
      setPesquisas(await this.caderno.ler('formularios') || [])
      setUltima(await this.caderno.ler('ultima'))
      await recarregar()
      if (!ativo()) return
      setPronto(true)
      if (navigator.onLine) await sincronizar()
    }
    preparar().catch(e => falha('O caderno não pôde ser aberto: ' + e.message))
    return () => { this.vivo = false; window.removeEventListener('online', on); window.removeEventListener('offline',off) }
  }, [escopo])
  this.effect('atualizar', () => {
    if (this.caderno && navigator.onLine) atualizarCache().catch(e=>falha(e.message))
  }, [version])

  const exibir = item => { this.editando = item; setDraft(item); setErro(''); setErroCampo(null) }
  const salvarLocal = (item) => {
    this.serial = (this.serial || Promise.resolve()).catch(()=>{}).then(() => this.caderno.salvar(chave(item), item))
    return this.serial
  }
  const guardar = (mudanca) => {
    const item = {...this.editando, ...mudanca}
    exibir(item); setGravacao('Salvando no aparelho…')
    return salvarLocal(item).then(() => {
      if (this.editando === item && ativo()) setGravacao('Rascunho salvo neste aparelho')
    }).catch(e => {
      if (ativo()) { setGravacao('Falha ao salvar'); falha('Não feche a tela. Libere espaço e tente salvar novamente. ' + e.message) }
      throw e
    })
  }
  const editar = mudanca => guardar(mudanca).catch(()=>{})
  const abrir = async (p, original) => {
    const item = {client_uuid:original?.client_uuid || crypto.randomUUID(), pesquisa:p,
      correcao_id:original?.id, indice:0, idioma:'pt-BR', etapa:'rascunho', coletada_em:original?.coletada_em || new Date().toISOString(),
      territorio_id:original?.territorio_id || p.territorio_id, sensibilidade:original?.sensibilidade || 'RESTRITO',
      equipe_id:original?.equipe_id || ctx.equipe || p.equipes?.[0]?.equipe_id, respostas:original?.respostas || {},
      autorizado_uso:original?.autorizado_uso || false, consentimento_referencia:original?.consentimento_referencia || '',
      finalidade:original?.finalidade || '', permite_compartilhar:original?.permite_compartilhar || false}
    if (locais.some(x=>x.client_uuid === item.client_uuid)) return falha('Esta correção já está no caderno deste aparelho.')
    try { await guardar(item); await recarregar() } catch {}
  }
  const fechar = async () => {
    try { await guardar({}); await recarregar(); exibir(null) } catch {}
  }
  const q = draft?.pesquisa.perguntas[draft.indice]
  const fim = draft && !q
  const valor = q && draft.respostas[q.id]
  const enunciado = q?.enunciados[draft?.idioma] || q?.enunciados['pt-BR']
  const validacao = campo => {
    const mensagem = erroCampo?.campo === campo ? erroCampo.mensagem : ''
    return {
      atributos: {
        'aria-invalid': mensagem ? 'true' : null,
        'aria-describedby': mensagem ? 'campo-erro-' + campo : null,
        'data-campo-invalido': Boolean(mensagem),
      },
      aviso: mensagem && html`<small class="field-error" role="alert" id="${'campo-erro-' + campo}">${mensagem}</small>`,
    }
  }
  const proxima = () => {
    const aviso = erroResposta(q, valor)
    if (aviso) return setErroCampo({ campo: 'resposta', mensagem: aviso })
    editar({indice:draft.indice + 1})
  }
  const finalizar = async () => {
    const respostas = {}
    for (const pergunta of draft.pesquisa.perguntas) {
      const v = draft.respostas[pergunta.id]
      const aviso = erroResposta(pergunta, v)
      if (aviso) {
        editar({indice:draft.pesquisa.perguntas.indexOf(pergunta)})
        return setErroCampo({ campo: 'resposta', mensagem: aviso })
      }
      if (!vazia(v)) respostas[pergunta.id] = pergunta.tipo === 'NUMERO' ? Number(v) : v
    }
    if (draft.autorizado_uso && !draft.consentimento_referencia.trim()) {
      return setErroCampo({ campo: 'referencia', mensagem: 'Informe a referência do protocolo de consentimento.' })
    }
    if (draft.autorizado_uso && draft.finalidade.trim().length < 3) {
      return setErroCampo({ campo: 'finalidade', mensagem: 'Informe a finalidade autorizada.' })
    }
    const envio = {client_uuid:draft.client_uuid, pesquisa_id:draft.pesquisa.id, territorio_id:draft.territorio_id,
      equipe_id:draft.equipe_id, coletada_em:draft.coletada_em, sensibilidade:draft.sensibilidade, respostas,
      autorizado_uso:draft.autorizado_uso, consentimento_referencia:draft.autorizado_uso ? draft.consentimento_referencia.trim() : null,
      finalidade:draft.autorizado_uso ? draft.finalidade.trim() : null, permite_compartilhar:draft.autorizado_uso && draft.permite_compartilhar}
    try {
      await salvarLocal({...draft, etapa:'pendente', envio})
      await recarregar()
      exibir(null)
      notify('Coleta salva no aparelho.')
      if (navigator.onLine) await sincronizar()
    } catch (e) { falha('Não foi possível confirmar a gravação. ' + e.message) }
  }
  return html`<div class="campo-caderno">
    <header class="page-heading campo-cabecalho"><div><h1>${draft ? draft.pesquisa.titulo : 'Caderno de campo'}</h1>
      <p>${draft ? draft.territorio_id : ctx.equipe || 'Coleta em campo'}</p></div></header>
    <p class="campo-conexao pill pill-wrap" role="status">
      ${online ? 'Com conexão' : 'Sem conexão'} · ${pendentes.length} pendente(s)
    </p>
    ${erro && html`<p class="mod-message error" role="alert">${erro}</p>`}
    ${!pronto ? html`<p role="status">Abrindo o caderno deste aparelho…</p>` : draft ? html`
      <section class="campo-ficha campo-percurso">
        <div class="campo-andamento"><span>${fim ? 'Revisão e consentimento' : 'Pergunta '+(draft.indice+1)+' de '+draft.pesquisa.perguntas.length}</span>
          <button class="text-btn" onClick="${fechar}">Salvar e sair</button></div>
        <progress aria-label="Progresso da coleta" max="${draft.pesquisa.perguntas.length+1}" value="${draft.indice+1}"></progress>
        ${q ? html`<label class="campo-idioma">Idioma do enunciado
          <select value="${draft.idioma}" onChange="${e=>editar({idioma:e.target.value})}">
            ${[...new Set(draft.pesquisa.perguntas.flatMap(x=>Object.keys(x.enunciados)))].map(id=>html`<option value="${id}">${id === 'pt-BR' ? 'Português' : id}</option>`)}
          </select></label>
          <h2 id="campo-enunciado" lang="${q.enunciados[draft.idioma] ? draft.idioma : 'pt-BR'}">${enunciado}</h2>
          <p>${q.obrigatoria ? 'Resposta obrigatória' : 'Resposta opcional'}${!q.enunciados[draft.idioma] ? ' · Tradução ainda indisponível' : ''}</p>
          <button class="text-btn" onClick="${()=> {
            const idioma = q.enunciados[draft.idioma] ? draft.idioma : 'pt-BR'
            const audio = q.regras?.audios?.[idioma]
            if (audio) return new Audio(audio).play().catch(()=>falha('Não foi possível reproduzir o áudio.'))
            const voz = window.speechSynthesis?.getVoices().find(v=>v.lang.toLowerCase() === idioma.toLowerCase() && v.localService)
            if (!voz) return falha('Áudio indisponível para este idioma no aparelho.')
            const fala = new SpeechSynthesisUtterance(enunciado); fala.voice = voz; speechSynthesis.speak(fala)
          }}">Ouvir pergunta</button>
          <div role="group" aria-labelledby="campo-enunciado" tabindex="-1" data-bind-validacao="${validacao('resposta').atributos}">
            ${respostaWidget(q, valor, v=>editar({respostas:{...this.editando.respostas,[q.id]:v}}),
              mensagem => setErroCampo({ campo: 'resposta', mensagem }))}
            ${validacao('resposta').aviso}
          </div>
        ` : html`
          <h2>Uso das respostas</h2>
          <label>Território<select value="${draft.territorio_id}" onChange="${e=>editar({territorio_id:e.target.value})}">
          ${[...new Set([draft.pesquisa.territorio_id, ...draft.pesquisa.territorios||[]])].map(t=>html`<option value="${t}">${t}</option>`)}</select></label>
          <label>Classificação<select value="${draft.sensibilidade}" onChange="${e=>editar({sensibilidade:e.target.value})}">
          ${Object.entries(nivel).map(([id,n])=>html`<option value="${id}">${n}</option>`)}</select></label>
          <label class="campo-check"><input type="checkbox" checked="${draft.autorizado_uso}" onChange="${e=>editar({autorizado_uso:e.target.checked})}"> A comunidade autorizou o uso destas respostas</label>
          ${draft.autorizado_uso && html`<label>Referência do protocolo<input value="${draft.consentimento_referencia}" maxlength="180"
            data-bind-validacao="${validacao('referencia').atributos}" onChange="${e=>editar({consentimento_referencia:e.target.value})}">${validacao('referencia').aviso}</label>
          <label>Finalidade autorizada<input value="${draft.finalidade}" maxlength="250"
            data-bind-validacao="${validacao('finalidade').atributos}" onChange="${e=>editar({finalidade:e.target.value})}">${validacao('finalidade').aviso}</label>
          <label class="campo-check"><input type="checkbox" checked="${draft.permite_compartilhar}" onChange="${e=>editar({permite_compartilhar:e.target.checked})}"> O protocolo permite compartilhar os resultados para essa finalidade</label>`}`}
        <p class="campo-gravacao" role="status">${gravacao}</p>
        <div class="campo-acoes"><button class="btn secondary" disabled="${draft.indice === 0}" onClick="${()=>editar({indice:draft.indice-1})}">Anterior</button>
        <button class="btn primary" onClick="${q ? proxima : finalizar}">${q ? 'Continuar' : 'Finalizar coleta'}</button></div>
      </section>` : html`
      <div class="campo-colunas"><section class="campo-ficha"><h2>Pesquisas no aparelho</h2>
        ${pesquisas.map(p=>html`<div class="campo-linha"><div><strong>${p.titulo}</strong><small>${p.territorio_id} · ${p.perguntas.length} perguntas</small></div>
          <button class="btn secondary" onClick="${()=>abrir(p)}">Iniciar coleta</button></div>`)}
        ${!pesquisas.length && html`<p>Conecte-se para baixar as pesquisas atribuídas à sua equipe.</p>`}
        <button class="text-btn" disabled="${!online || enviando}" onClick="${sincronizar}">Atualizar formulários</button>
      </section><section class="campo-ficha"><h2>Trabalho neste aparelho</h2>
        ${locais.map(x=>html`<div class="campo-linha"><div><strong>${x.pesquisa?.titulo || x.pesquisa_titulo}</strong>
          <small>${x.etapa === 'rascunho' ? 'Rascunho' : 'Pendente de envio'} · ${quando(x.coletada_em)}</small>
          ${x.falha && html`<p class="input-error">${x.falha}</p>`}</div>
          ${(x.etapa === 'rascunho' || x.falha) && x.pesquisa && html`<button class="btn secondary" disabled="${enviando}" onClick="${()=>{ exibir(x); editar({etapa:'rascunho', falha:null}) }}">Revisar</button>`}</div>`)}
        ${!locais.length && html`<p>Nenhuma coleta pendente neste aparelho.</p>`}
        <button class="btn primary" disabled="${!online || enviando || !pendentes.length}" onClick="${sincronizar}">${enviando ? 'Sincronizando…' : 'Enviar pendentes'}</button>
        <small>Último envio confirmado · ${quando(ultima)}</small>
      </section></div>
      ${remotas.length > 0 && html`<section class="campo-ficha"><h2>Coletas recebidas</h2>
        ${remotas.map(x=>html`<div class="campo-linha"><div><strong>${x.pesquisa_titulo}</strong><small>${rotulo[x.status]} · ${quando(x.criada_em)}</small>
          ${x.observacao_validacao && html`<p>${x.observacao_validacao}</p>`}</div>
          ${x.status === 'CORRECAO' && pesquisas.some(p=>p.id===x.pesquisa_id) && html`<button class="btn secondary" onClick="${()=>abrir(pesquisas.find(p=>p.id===x.pesquisa_id), x)}">Corrigir coleta</button>`}
        </div>`)}</section>`}`}
  </div>`
}
