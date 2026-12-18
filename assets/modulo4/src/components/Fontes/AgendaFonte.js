import { html } from '../../view.js'
import { request } from '../../api.js'

const campos = [
  ['url', 'Endereço HTTPS do produto', 'url'],
  ['nome', 'Nome da medição'], ['unidade', 'Unidade'],
  ['campo_territorio', 'Coluna do território'], ['codigo_territorio', 'Código do território na fonte'],
  ['campo_periodo', 'Coluna do período'], ['periodo', 'Período (AAAA ou AAAA-MM)'],
  ['campo_valor', 'Coluna do valor'],
]
const dimensoes = ['AMBIENTAL','ECONOMICA','SOCIOTERRITORIAL','GESTAO_AMBIENTAL_TERRITORIAL',
  'GOVERNANCA_TERRITORIAL','POLITICAS_PUBLICAS','PARTICIPACAO_CONTROLE_SOCIAL']
const recortes = {INMET: 'estação', INPE: 'produto', MAPBIOMAS: 'coleção', FUNAI: 'camada'}

const data = (s) => s ? new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(s) ? s : s + 'Z').toLocaleString('pt-BR') : '—'

export function AgendaFonte({ fonte, territorio, administrador, atualizacao, notify }) {
  const [historico, salvarHistorico] = this.state('historico', null)
  const [erro, salvarErro] = this.state('erro', '')
  const [revisao, atualizar] = this.state('revisao', 0)
  const [ocupada, aguardar] = this.state('ocupada', false)
  const caminho = '/api/v1/fontes-oficiais/' + encodeURIComponent(fonte.id)
  const recorte = recortes[fonte.sigla.toUpperCase()] || 'série'
  const valor = (campo, inicial) => this.edicao?.[campo] ?? inicial ?? ''
  this.effect('historico', () => {
    let ativa = true
    request(caminho + '/execucoes').then(dados => {
      if (ativa) { salvarHistorico(dados); salvarErro('') }
    }).catch(e => { if (ativa) salvarErro(e.message) })
    return () => { ativa = false }
  }, [caminho, revisao, atualizacao])

  async function salvar(evento) {
    evento.preventDefault()
    const entradas = Object.fromEntries(new FormData(evento.currentTarget))
    const produto = fonte.sigla.toUpperCase() === 'IBGE' ? null :
      Object.fromEntries([...campos.map(([k]) => k), 'formato','dimensao','campo_recorte',
        'codigo_recorte','cobertura'].map(k => [k, entradas[k] || null]))
    aguardar(true)
    try {
      await request(caminho + '/agenda', { method: 'PUT', body: {
        intervalo_horas: Number(entradas.intervalo_horas), indicador: entradas.indicador,
        territorio_id: territorio, produto,
      } })
      this.edicao = null
      atualizar(n => n + 1)
      notify('Configuração da fonte salva.')
    } catch (e) { notify(e.message, true) } finally { aguardar(false) }
  }

  async function executar() {
    aguardar(true)
    try {
      const res = await request(caminho + '/sincronizar-indicador', {method:'POST', body:{
        territorio_id: historico.agenda.territorio_id, indicador_id_alvo: historico.agenda.indicador,
      }})
      notify(res.mensagem)
    } catch (e) { notify(e.message, true) } finally {
      atualizar(n => n + 1); aguardar(false)
    }
  }

  const agenda = historico?.agenda
  const edicao = agenda?.territorio_id === territorio ? agenda : null
  const ultima = historico?.execucoes[0]
  const medicao = historico?.medicao
  return html`<section class="panel source-details">
    <h2>Atualizações da fonte</h2>
    ${erro && html`<p role="alert" class="mod-message error">${erro}</p>`}
    ${historico && html`
      ${ultima?.resultado === 'FALHA' && html`<p role="alert" class="mod-message error">
        A carga de ${data(ultima.fim)} falhou. ${ultima.mensagem}
      </p>`}
      <dl class="source-metadata">
        <div><dt>Última carga válida</dt><dd>${data(historico.ultima_valida)}</dd></div>
        <div><dt>Próxima tentativa</dt><dd>${data(agenda?.proxima)}</dd></div>
        <div><dt>Território da agenda</dt><dd>${agenda?.territorio_id || 'Sem agenda'}</dd></div>
      </dl>
      ${medicao && html`<article class="source-indicator">
        <h3>${medicao.nome}</h3>
        <p class="source-value"><strong>${medicao.valor.toLocaleString('pt-BR')}</strong> ${medicao.unidade}</p>
        <p class="source-method">${medicao.territorio_id} · ${medicao.periodo} · Versão ${medicao.versao}</p>
        ${medicao.proveniencia?.codigo_recorte && html`<p>${medicao.proveniencia.tipo_recorte} · ${medicao.proveniencia.codigo_recorte}</p>`}
        ${medicao.proveniencia?.cobertura && html`<p>${medicao.proveniencia.cobertura}</p>`}
      </article>`}
      ${administrador && html`<details>
        <summary>Configurar carga para ${territorio}</summary>
        <form onSubmit="${salvar}" key="${territorio + ':' + revisao}"
          onInput="${e => { this.edicao = Object.fromEntries(new FormData(e.currentTarget)) }}">
          <div class="source-filters">
            <label class="field"><span class="field-label">Intervalo em horas (0 para pausar)</span>
              <input name="intervalo_horas" type="number" min="0" max="8760" required value="${valor('intervalo_horas', edicao?.intervalo_horas ?? 24)}">
            </label>
            <label class="field"><span class="field-label">Indicador</span>
            ${fonte.sigla.toUpperCase() === 'IBGE' ? html`
              <select name="indicador" value="${valor('indicador', edicao?.indicador || 'ibge_pop_residente')}">
                <option value="ibge_pop_residente">População indígena residente</option>
                <option value="ibge_pop_total">População residente total</option>
              </select>` : html`<input name="indicador" maxlength="100" required value="${valor('indicador', edicao?.indicador)}">`}
            </label>
          </div>
          ${fonte.sigla.toUpperCase() !== 'IBGE' && html`<fieldset class="form-grid">
            <legend>Produto oficial por território e período</legend>
            <label class="field"><span class="field-label">Formato</span><select name="formato" value="${valor('formato', edicao?.produto?.formato || 'JSON')}">
              <option>JSON</option><option>CSV</option><option>GEOJSON</option></select></label>
            <label class="field"><span class="field-label">Dimensão</span><select name="dimensao" value="${valor('dimensao', edicao?.produto?.dimensao || 'AMBIENTAL')}">
              ${dimensoes.map(k => html`<option value="${k}">${k.toLowerCase().replaceAll('_',' ')}</option>`)}</select></label>
            ${campos.map(([nome, rotulo, tipo]) => html`<label class="field" key="${nome}">
              <span class="field-label">${rotulo}</span><input required type="${tipo || 'text'}" name="${nome}" value="${valor(nome, edicao?.produto?.[nome])}">
            </label>`)}
            <label class="field"><span class="field-label">Coluna de ${recorte} (se houver)</span>
              <input name="campo_recorte" maxlength="100" value="${valor('campo_recorte',edicao?.produto?.campo_recorte)}"></label>
            <label class="field"><span class="field-label">Código de ${recorte}</span>
              <input name="codigo_recorte" maxlength="180" value="${valor('codigo_recorte',edicao?.produto?.codigo_recorte)}"></label>
            <label class="field"><span class="field-label">Cobertura da observação</span>
              <textarea name="cobertura" maxlength="500" value="${valor('cobertura',edicao?.produto?.cobertura)}"></textarea></label>
          </fieldset>`}
          <button type="submit" disabled="${ocupada}" class="btn primary">Salvar configuração</button>
        </form>
      </details>`}
      ${agenda && administrador && html`<button type="button" class="btn secondary small" disabled="${ocupada}"
        onClick="${executar}">Executar carga agora</button>`}
      ${historico.execucoes.length > 0 && html`<details><summary>Histórico de cargas</summary>
        <ul>${historico.execucoes.map(e => html`<li key="${e.id}"><strong>${data(e.fim)}</strong> · ${e.territorio_id} · ${e.mensagem}</li>`)}</ul>
      </details>`}
    `}
  </section>`
}
