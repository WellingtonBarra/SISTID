import { html, view } from '../../view.js'
import { getContext, request } from '../../api.js'
import { Button, confirmarAcao } from '../common/Common.js'
import { CloseIcon } from '../common/Icons.js'

const rota = '/api/v1/importacoes'
const formatos = '.csv,.xlsx,.geojson,.json'
const metadadosIniciais = () => ({
  nome: '', descricao: '', origem: '', territorio_id: getContext().territorio || '',
  precisao: '', sensibilidade: 'RESTRITO', licencia: '',
})

export function ImportacaoForm({ base, concluida, notify, onClose }) {
  const chave = 'sistid-importacao:' + JSON.stringify([getContext().user, getContext().territorio, base?.id || null])
  const [meta, setMeta] = this.state('meta', metadadosIniciais)
  const [job, setJob] = this.state('job', () => {
    const id = sessionStorage.getItem(chave)
    return id ? { id, status: 'PROCESSANDO' } : null
  })
  const [mapa, setMapa] = this.state('mapa', {})
  const [unidades, setUnidades] = this.state('unidades', {})
  const [erro, setErro] = this.state('erro', '')
  const [operacao, setOperacao] = this.state('operacao', '')
  const [arquivoLocal, setArquivoLocal] = this.state('arquivoLocal', null)
  const ocupado = Boolean(operacao)

  this.effect('acompanharArquivo', () => {
    if (!job || job.status !== 'PROCESSANDO') return
    let ativo = true
    let timer
    const acompanhar = async () => {
      try {
        const proximo = await request(rota + '/' + job.id)
        if (!ativo) return
        setErro('')
        if (proximo.status === 'PUBLICADA') {
          sessionStorage.removeItem(chave)
          setJob(null)
          await concluida(proximo.base_id)
          return
        }
        setJob(proximo)
        if (proximo.status === 'PROCESSANDO') timer = setTimeout(acompanhar, 1000)
      } catch (e) {
        if (ativo) {
          setErro(e.message)
          if ([403, 404].includes(e.status)) {
            sessionStorage.removeItem(chave)
            setJob(null)
          } else timer = setTimeout(acompanhar, 3000)
        }
      }
    }
    acompanhar()
    return () => { ativo = false; clearTimeout(timer) }
  }, [job?.id, job?.status])

  const enviar = async (arquivo) => {
    if (!arquivo) return
    if (arquivo.size > 100 * 1024 * 1024) { setErro('O limite por arquivo é de 100 MB.'); return }
    setArquivoLocal({ nome: arquivo.name, tamanho: arquivo.size })
    setOperacao('Enviando o arquivo…')
    setErro('')
    try {
      const novo = await request(rota + '?nome=' + encodeURIComponent(arquivo.name), { method: 'POST', body: arquivo })
      sessionStorage.setItem(chave, novo.id)
      setMapa({})
      setUnidades({})
      setJob(novo)
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const cancelar = async () => {
    if (!(await confirmarAcao('Descartar este arquivo e a prévia da importação?', { confirmar: 'Descartar arquivo' }))) return
    setOperacao('Descartando o arquivo e a prévia…')
    try {
      await request(rota + '/' + job.id, { method: 'DELETE' })
      sessionStorage.removeItem(chave)
      setJob(null)
      setArquivoLocal(null)
      setErro('')
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const confirmar = async (e) => {
    e.preventDefault()
    if (job?.status !== 'PRONTA') return
    setErro('')
    setOperacao('Publicando nova versão…')
    try {
      const body = base ? { base_id: base.id } : { base: { ...meta, territorio_id: meta.territorio_id.trim() || null } }
      const resultado = await request(rota + '/' + job.id + '/confirmar', { method: 'POST', body: { ...body, mapeamento: mapa, unidades } })
      sessionStorage.removeItem(chave)
      setJob(null)
      setArquivoLocal(null)
      setMapa({})
      setMeta(metadadosIniciais())
      notify('Versão ' + resultado.numero + ' publicada no catálogo.')
      await concluida(resultado.base_id)
    } catch (e) {
      setErro(e.message)
    } finally {
      setOperacao('')
    }
  }

  const campo = (chave, titulo, obrigatorio = false) => html`<label class="mod-field">
    <span>${titulo}${obrigatorio ? ' *' : ''}</span>
    <input value="${meta[chave]}" required="${obrigatorio}" onChange="${e => setMeta({ ...meta, [chave]: e.target.value })}">
  </label>`
  const r = job?.relatorio
  const nomeArquivo = job?.nome || arquivoLocal?.nome
  const formato = nomeArquivo?.match(/\.([^.]+)$/)?.[1].toUpperCase()
  const tamanho = arquivoLocal && Math.ceil(arquivoLocal.tamanho / 1024).toLocaleString('pt-BR') + ' KB'
  return html`<form class="${base ? 'mod-nested-form import-form' : 'import-form'}" onSubmit="${confirmar}">
    ${base ? html`<h3>Importar nova versão</h3>` : html`
      <div class="panel-header editor-heading">
        <h2 id="base-import-title" tabindex="-1">Importar uma base</h2>
        ${view(Button, { variant: 'ghost', icon: CloseIcon, disabled: ocupado, onClick: onClose, children: 'Fechar importação' })}
      </div>`}
    ${!base && html`<div class="mod-form-grid">
      ${campo('nome','Nome da base',true)} ${campo('origem','Origem dos dados',true)}
      ${campo('descricao','Descrição',true)} ${campo('territorio_id','Território')}
      ${campo('precisao','Precisão ou escala')} ${campo('licencia','Licença de uso')}
      <label class="mod-field"><span>Classificação</span><select value="${meta.sensibilidade}"
        onChange="${e => setMeta({ ...meta, sensibilidade: e.target.value })}">
        <option value="PUBLICO">Público</option><option value="RESTRITO">Restrito</option><option value="SIGILOSO">Sigiloso</option>
      </select></label>
    </div>`}
    ${!job && html`<label class="mod-field upload-field"><span>Arquivo de dados</span>
      <input type="file" accept="${formatos}" disabled="${ocupado}" onChange="${e => enviar(e.target.files[0])}">
      <small>CSV em UTF-8, planilha Excel (.xlsx), GeoJSON ou JSON. Até 100 MB.</small></label>`}
    ${(operacao || job?.status === 'PROCESSANDO') && html`<p class="mod-message" role="status">
      ${operacao || 'Verificando o arquivo recebido…'} ${[nomeArquivo, formato, tamanho].filter(Boolean).join(' · ')}
    </p>`}
    ${(erro || job?.erro) && html`<p role="alert" class="mod-message error">${erro || job.erro}</p>`}
    ${job?.status === 'PRONTA' && html`<section class="mod-preview">
      <div class="mod-preview-head"><strong>${job.nome}</strong><span>
        ${[formato, tamanho, r.quantidade.toLocaleString('pt-BR') + ' registros', 'Aguardando confirmação'].filter(Boolean).join(' · ')}
      </span></div>
      <div class="mod-scroll"><table><caption>Prévia e nomes das colunas no catálogo</caption>
        <thead><tr>${r.colunas.map(k => html`<th key="${k}"><label class="mod-field"><span>${k}</span>
          <input aria-label="${'Nome de destino de ' + k}" required value="${mapa[k] ?? k}"
            onChange="${e => setMapa({ ...mapa, [k]: e.target.value })}"></label>
          <label class="mod-field">Unidade (opcional)<input maxlength="32" value="${unidades[k] || ''}"
            onChange="${e => setUnidades({ ...unidades, [k]: e.target.value })}"></label></th>`)}</tr></thead>
        <tbody>${r.amostra.slice(0,5).map((item,n) => html`<tr key="${n}">${r.colunas.map(k => html`<td key="${k}">
          ${typeof item[k] === 'object' ? JSON.stringify(item[k]) : String(item[k] ?? '')}</td>`)}</tr>`)}</tbody>
      </table></div>
      <p class="mod-note">${r.totais.duplicadas} linhas duplicadas · ${r.totais.vazias} com campos vazios · ${r.totais.fora_do_padrao} valores fora do padrão</p>
      ${r.avisos.length > 0 && html`<details><summary>Ver ocorrências de qualidade</summary>
        <ul>${r.avisos.map(a => html`<li key="${a.linha}">Registro ${a.linha} · ${a.problemas.join(', ')}</li>`)}</ul></details>`}
    </section>`}
    <div class="mod-actions">
      ${['PRONTA','FALHA'].includes(job?.status) && html`<button class="btn secondary" disabled="${ocupado}" type="button" onClick="${cancelar}">Descartar arquivo</button>`}
      ${job?.status === 'PRONTA' && html`<button class="btn primary" type="submit" disabled="${ocupado}">Confirmar importação</button>`}
    </div>
  </form>`
}
