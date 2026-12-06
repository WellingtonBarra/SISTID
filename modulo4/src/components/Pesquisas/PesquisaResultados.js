import { html, view } from '../../view.js'
import { resultadosAPI as api } from '../../api.js'
import { RecordActions } from '../common/Common.js'
import { Empty } from '../common/Empty.js'
import { DownloadIcon, RefreshIcon } from '../common/Icons.js'
import { nomeTipo } from './PerguntaEditor.js'

const PAGINA = 25
const secoes = [['resumo', 'Resumo'], ['respostas', 'Respostas individuais'], ['variaveis', 'Variáveis'], ['historico', 'Histórico']]
const statusNomes = {
  PENDENTE: 'Aguardando validação', APROVADO: 'Aprovado', CORRECAO: 'Correção solicitada', REJEITADO: 'Rejeitado',
}
const numeros = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 8 })
const datas = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Fortaleza',
})
const numero = (valor) => Number.isFinite(valor) ? numeros.format(valor) : '—'
const percentual = (parte, total) => total ? 100 * (parte / total) : null
const porcentagem = (valor) => valor == null ? '—' : `${numero(Math.round(valor * 10) / 10)}%`
const diferenca = (a, b, unidade = '') => {
  if (a == null || b == null) return '—'
  const delta = unidade ? Math.round((b - a) * 10) / 10 : b - a
  return Number.isFinite(delta) ? `${delta > 0 ? '+' : ''}${numero(delta)}${unidade}` : '—'
}
const enunciado = (q) => `${q.ordem}. ${q.enunciados['pt-BR']}`
const dataBR = (iso) => iso.split('-').reverse().join('/')
const mesBR = (mes) => mes.split('-').reverse().join('/')

function periodo({ de, ate }) {
  if (!de && !ate) return 'Todo o período'
  if (!de) return `Até ${dataBR(ate)}`
  if (!ate) return `Desde ${dataBR(de)}`
  return `${dataBR(de)} a ${dataBR(ate)}`
}

function usarDados(estado, nome, chave, ler) {
  const [resultado, setResultado] = estado.state(nome, null)
  estado.effect(nome, () => {
    if (chave == null) return
    const requisicao = new AbortController()
    ler(requisicao.signal).then(
      (dados) => { if (!requisicao.signal.aborted) setResultado({ chave, dados }) },
      (erro) => { if (!requisicao.signal.aborted) setResultado({ chave, erro: erro.message }) },
    )
    return () => requisicao.abort()
  }, [chave])
  return resultado?.chave === chave ? resultado : null
}

function estadoConsulta(consulta) {
  return consulta?.erro
    ? html`<div class="mod-message warning" role="alert">${consulta.erro}</div>`
    : html`<p class="muted" role="status">Carregando resultados…</p>`
}

function campo(rotulo, controle, erro) {
  return html`<label class="result-field"><span>${rotulo}</span>${controle}${erro}</label>`
}

function seletorPerguntas(perguntas, id, mudar, placeholder) {
  return html`<select value="${id}" required onChange="${(e) => mudar(e.target.value)}">
    ${placeholder && html`<option value="">${placeholder}</option>`}
    ${perguntas.map((p) => html`<option key="${p.id}" value="${p.id}">${enunciado(p)}</option>`)}
  </select>`
}

function Filtros({ equipes, aplicar }) {
  const [erroPeriodo, setErroPeriodo] = this.state('erroPeriodo', '')
  const enviar = (e) => {
    e.preventDefault()
    const formulario = e.currentTarget
    const dados = Object.fromEntries(new FormData(formulario))
    const fim = formulario.elements.ate
    if (dados.de && dados.ate && dados.de > dados.ate) {
      setErroPeriodo('Informe uma data final igual ou posterior à inicial.')
      fim.focus()
    } else {
      setErroPeriodo('')
      aplicar(dados)
      const painel = formulario.closest('details')
      painel.open = false
      painel.querySelector('summary').focus()
    }
  }

  return html`<form class="result-filters" onSubmit="${enviar}">
    <div class="result-filter-grid">
      ${campo('Data de referência', html`<select name="data_referencia"><option value="sincronizacao">Sincronização</option><option value="coleta">Coleta em campo</option></select>`)}
      ${campo('De', html`<input type="date" name="de" onInput="${() => setErroPeriodo('')}">`)}
      ${campo('Até', html`<input type="date" name="ate" aria-invalid="${erroPeriodo ? 'true' : null}"
        aria-describedby="${erroPeriodo ? 'resultados-erro-periodo' : null}" onInput="${() => setErroPeriodo('')}">`,
        erroPeriodo && html`<small class="field-error" role="alert" id="resultados-erro-periodo">${erroPeriodo}</small>`)}
      ${campo('Equipe', html`<select name="equipe">
        <option value="">Todas</option>
        ${equipes.map((id) => html`<option key="${id}" value="${id}">${id}</option>`)}
      </select>`)}
      ${campo('Validação', html`<select name="status">
        <option value="">Todas</option>
        ${Object.entries(statusNomes).map(([id, label]) => html`<option value="${id}">${label}</option>`)}
      </select>`)}
      ${campo('Uso das respostas', html`<select name="autorizacao">
        <option value="">Todos os registros</option>
        <option value="autorizadas">Com autorização</option>
        <option value="sem_autorizacao">Sem autorização</option>
      </select>`)}
    </div>
    <div class="result-actions">
      <button type="submit" class="btn primary small">Aplicar filtros</button>
      <button type="reset" class="btn secondary small" onClick="${() => {
        setErroPeriodo('')
        aplicar({})
      }}">Limpar</button>
    </div>
  </form>`
}

function indicadores(itens) {
  return html`<dl class="result-metrics">${itens.map(([rotulo, valor]) => html`
    <div key="${rotulo}"><dt>${rotulo}</dt><dd>${numero(valor)}</dd></div>
  `)}</dl>`
}

function barra(valor, escala, negativa = false) {
  const largura = escala > 0 ? Math.min(100, 100 * (Math.abs(valor) / escala)) : 0
  const estilo = { width: `${largura}%` }
  return html`<div class="result-bar" aria-hidden="true">
    <span class="${negativa ? 'negative' : ''}" style="${estilo}"></span>
  </div>`
}

function tabela(caption, colunas, linhas, { empilharNoCelular = false } = {}) {
  return html`<div class="table-wrap result-table" tabindex="0" role="region" aria-label="${caption}">
    <table class="${empilharNoCelular ? 'result-response-table' : null}" role="table">
      <caption class="result-sr">${caption}</caption>
      <thead role="rowgroup"><tr role="row">${colunas.map((coluna) => html`<th scope="col" role="columnheader">${coluna}</th>`)}</tr></thead>
      <tbody role="rowgroup">${linhas.map(([key, cabecalho, ...celulas]) => html`<tr key="${key}" role="row">
        <th scope="row" role="rowheader">${cabecalho}</th>${celulas.map((celula, i) => html`
          <td role="cell" data-label="${empilharNoCelular ? colunas[i + 1] : null}">${celula}</td>`)}
      </tr>`)}</tbody>
    </table>
  </div>`
}

function historicoMensal(periodos, rotulo, obterValor, formatar, contagens, escalaFixa) {
  if (!periodos.length) return html`<p class="muted">Nenhuma coleta para exibir no histórico mensal.</p>`
  const valores = periodos.map(obterValor)
  const escala = escalaFixa ?? valores.reduce((maximo, valor) => Math.max(maximo, Math.abs(valor ?? 0)), 0)
  return tabela('Histórico mensal', ['Mês', ...contagens.map(([nome]) => nome), rotulo], periodos.map((mes, i) => [
    mes.mes, html`<time datetime="${mes.mes}">${mesBR(mes.mes)}</time>`,
    ...contagens.map(([, chave]) => numero(mes[chave])),
    html`<div class="result-chart-value">
      ${barra(valores[i], escala, valores[i] < 0)}<strong>${formatar(valores[i])}</strong>
    </div>`,
  ]))
}

function Resumo({ pesquisa, consulta, abrirVariavel }) {
  const dados = consulta?.dados
  if (!dados) return estadoConsulta(consulta)
  return html`${indicadores([
    ['Coletas recebidas', dados.total], ['Com autorização', dados.autorizadas],
  ])}
  ${dados.total === 0
    ? view(Empty, {
        title: 'Nenhuma coleta neste recorte',
        icon: 'bar_chart',
        description: 'As respostas aparecem após a sincronização da coleta em campo. Você também pode ajustar os filtros.',
      })
    : html`<div class="result-block">
      <h3>Validação das coletas</h3>
      <ul class="result-status-list">${Object.entries(statusNomes).map(([status, rotulo]) => html`
        <li class="pill">${rotulo} <strong>${numero(dados.situacoes[status] || 0)}</strong></li>
      `)}</ul>
      <h3>Coletas por mês</h3>
      ${historicoMensal(dados.historico, 'Recebidas', (m) => m.total, numero, [['Com autorização', 'autorizadas']])}
    </div>`}
  ${pesquisa.perguntas.length > 0 && html`<div class="result-block">
    <h3>Preenchimento por variável</h3>
    <p class="muted">Contagem dentro das ${numero(dados.autorizadas)} coletas com autorização.</p>
    ${tabela('Preenchimento das variáveis', ['Variável', 'Válidas', 'Ausentes', 'Inválidas', 'Preenchimento válido'], pesquisa.perguntas.map((p) => {
      const q = dados.qualidade[p.id]
      return [p.id, html`<button type="button" class="table-link" onClick="${() => abrirVariavel(p.id)}">${enunciado(p)}</button>`,
        numero(q.validas), numero(q.ausentes), numero(q.invalidas), porcentagem(percentual(q.validas, dados.autorizadas))]
    }))}
  </div>`}`
}

function respostaFormatada(valor, tipo) {
  if (valor == null || valor === '' || (Array.isArray(valor) && !valor.length)) return 'Sem resposta'
  if (tipo === 'DATA' && typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return dataBR(valor)
  return typeof valor === 'object' ? JSON.stringify(valor) : String(valor)
}

function Respostas({ pesquisa, filtros, consulta, pagina, mudarPagina }) {
  const [selecionada, setSelecionada] = this.state('selecionada', null)
  const [exportando, setExportando] = this.state('exportando', false)
  const [erro, setErro] = this.state('erroExportacao', '')
  const dados = consulta?.dados
  const registro = dados?.itens.find((r) => r.id === selecionada)
  if (!dados) return estadoConsulta(consulta)
  if (!dados.total) return view(Empty, {
    title: 'Nenhuma resposta encontrada',
    icon: 'search',
    description: 'Ajuste os filtros ou aguarde a sincronização das coletas em campo.',
  })

  const mostrarResposta = (id) => {
    setSelecionada(id)
    queueMicrotask(() => document.getElementById('resultado-resposta-aberta')?.focus())
  }

  const exportar = async () => {
    setExportando(true)
    setErro('')
    try {
      const arquivo = await api.exportar(pesquisa.id, filtros)
      const url = URL.createObjectURL(arquivo)
      const link = document.createElement('a')
      link.href = url
      link.download = `respostas-${pesquisa.id}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      setErro(e.message)
    } finally {
      setExportando(false)
    }
  }

  return html`<div class="result-block">
    <div class="result-section-header">
      <div><h3>Registros de coleta</h3><p class="muted">${numero(dados.total)} ${dados.total === 1 ? 'registro' : 'registros'} no recorte</p></div>
      <button type="button" class="btn secondary small" disabled="${exportando}" onClick="${exportar}">
        ${view(DownloadIcon, { size: 14 })} ${exportando ? 'Preparando CSV…' : 'Exportar respostas em CSV'}
      </button>
    </div>
    ${erro && html`<div class="mod-message warning" role="alert">${erro}</div>`}
    ${registro && html`<article id="resultado-resposta-aberta" tabindex="-1" class="result-record" aria-label="Resposta selecionada">
      <div class="result-section-header">
        <h3>Resposta ${registro.id.slice(0, 8)}</h3>
        <button type="button" class="btn secondary small" onClick="${() => {
          setSelecionada(null)
          queueMicrotask(() => document.getElementById(`resultado-registro-${registro.id}`)
            ?.querySelector('.record-actions-trigger')?.focus())
        }}">Fechar resposta</button>
      </div>
      <dl class="result-response-meta">
        <div><dt>Coleta em campo</dt><dd>${registro.coletada_em ? datas.format(new Date(registro.coletada_em)) : 'Data indisponível'}</dd></div>
        <div><dt>Sincronização</dt><dd>${datas.format(new Date(registro.sincronizada_em))}</dd></div>
        <div><dt>Equipe</dt><dd>${registro.equipe}</dd></div>
        <div><dt>Validação</dt><dd>${statusNomes[registro.status] || registro.status}</dd></div>
      </dl>
      ${registro.autorizada ? html`<h4>Respostas registradas</h4><dl class="result-record-list">
        ${pesquisa.perguntas.map((p) => html`<div key="${p.id}"><dt>${enunciado(p)}</dt>
          <dd>${respostaFormatada(registro.respostas[p.id], p.tipo)}</dd></div>`)}
      </dl>` : html`<p class="muted">Conteúdo protegido. A coleta está sem autorização de uso documentada.</p>`}
    </article>`}
    ${tabela('Registros de coleta', ['Registro', filtros.data_referencia === 'coleta' ? 'Coleta em campo' : 'Sincronização', 'Equipe', 'Validação', 'Autorização'], dados.itens.map((r) => [
      r.id, html`<div class="result-record-cell" id="${`resultado-registro-${r.id}`}">
        <span>${r.id.slice(0, 8)}</span>
        ${view(RecordActions, {
          key: r.id,
          label: `Mais ações para a resposta ${r.id.slice(0, 8)}`,
          children: html`<button type="button" onClick="${() => mostrarResposta(r.id)}">Ver detalhes</button>`,
        })}
      </div>`,
      filtros.data_referencia === 'coleta' ? (r.coletada_em ? datas.format(new Date(r.coletada_em)) : 'Indisponível') : datas.format(new Date(r.sincronizada_em)),
      r.equipe, statusNomes[r.status] || r.status, r.autorizada ? 'Sim' : 'Não',
    ]), { empilharNoCelular: true })}
    ${dados.total > PAGINA && html`<div class="result-pagination">
      <button type="button" class="btn secondary small" disabled="${pagina === 0}" onClick="${() => mudarPagina(pagina - 1)}">Anterior</button>
      <span>Página ${numero(pagina + 1)} de ${numero(Math.ceil(dados.total / PAGINA))}</span>
      <button type="button" class="btn secondary small" disabled="${(pagina + 1) * PAGINA >= dados.total}" onClick="${() => mudarPagina(pagina + 1)}">Próxima</button>
    </div>`}
  </div>`
}

function distribuicao(dados, tipo) {
  const linhas = dados.distribuicao.map(({ valor, total }) => [valor, respostaFormatada(valor, tipo), total])
  if (dados.outras) linhas.push([null, 'Demais valores', dados.outras])
  if (!linhas.length) return html`<p class="muted">Nenhuma resposta válida para distribuir.</p>`
  return html`<div class="result-frequencies">
    ${tipo !== 'ESCOLHA' && html`<p class="muted">${numero(dados.distintas)} valores diferentes. Até 12 valores mais frequentes.</p>`}
    <ul aria-label="Distribuição das respostas válidas">
      ${linhas.map(([id, nome, total]) => html`<li key="${id}">
        <span>${nome}</span>${barra(total, dados.validas)}
        <strong>${numero(total)} · ${porcentagem(percentual(total, dados.validas))}</strong>
      </li>`)}
    </ul>
  </div>`
}

const estatisticas = [['media', 'Média'], ['mediana', 'Mediana'], ['minimo', 'Mínimo'], ['maximo', 'Máximo']]

function Variavel({ pergunta, consulta }) {
  const dados = consulta?.dados
  if (!dados) return estadoConsulta(consulta)
  return html`${indicadores([['Coletas autorizadas', dados.total], ['Válidas', dados.validas], ['Ausentes', dados.ausentes], ['Inválidas', dados.invalidas]])}
    <div class="result-block">
      <div class="result-section-header">
        <div><h3>${enunciado(pergunta)}</h3><p class="muted">${nomeTipo(pergunta.tipo)} · ${pergunta.obrigatoria ? 'Obrigatória' : 'Opcional'}</p></div>
      </div>
      ${!dados.total && html`<p class="muted">Nenhuma coleta com autorização neste recorte.</p>`}
      ${pergunta.tipo === 'NUMERO' && html`<h4>Estatísticas das respostas válidas</h4>
        ${indicadores(estatisticas.map(([chave, rotulo]) => [rotulo, dados.estatisticas?.[chave]]))}`}
      ${['ESCOLHA', 'DATA', 'TEXTO'].includes(pergunta.tipo) && html`<h4>Distribuição das respostas válidas</h4>${distribuicao(dados, pergunta.tipo)}`}
      ${['LOCALIZACAO', 'FOTO', 'AUDIO'].includes(pergunta.tipo) && html`<p class="muted">Os valores registrados podem ser consultados em Respostas individuais.</p>`}
    </div>`
}

function Comparacao({ pesquisa, pergunta, filtros, dadosA, recorteB, dadosB }) {
  const taxa = (d) => percentual(d.validas, d.total)
  const linhas = [
    ['total', 'Coletas autorizadas', numero(dadosA.total), numero(dadosB.total), diferenca(dadosA.total, dadosB.total)],
    ['validas', 'Respostas válidas', numero(dadosA.validas), numero(dadosB.validas), diferenca(dadosA.validas, dadosB.validas)],
    ['ausentes', 'Ausentes', numero(dadosA.ausentes), numero(dadosB.ausentes), diferenca(dadosA.ausentes, dadosB.ausentes)],
    ['invalidas', 'Inválidas', numero(dadosA.invalidas), numero(dadosB.invalidas), diferenca(dadosA.invalidas, dadosB.invalidas)],
    ['taxa', 'Preenchimento válido', porcentagem(taxa(dadosA)), porcentagem(taxa(dadosB)), diferenca(taxa(dadosA), taxa(dadosB), ' p.p.')],
  ]

  const unidadeA = pergunta.regras?.unidade || ''
  const unidadeB = recorteB.pergunta.regras?.unidade || ''
  const unidadesIguais = unidadeA === unidadeB
  if (pergunta.tipo === 'NUMERO' && unidadesIguais) {
    for (const [id, nome] of estatisticas) {
      const a = dadosA.estatisticas?.[id]
      const b = dadosB.estatisticas?.[id]
      linhas.push([id, nome, numero(a), numero(b), diferenca(a, b)])
    }
  }

  const opcoes = new Map(dadosA.distribuicao.map(({ valor, total }) => [valor, [total, null]]))
  if (pergunta.tipo === 'ESCOLHA') {
    for (const { valor, total } of dadosB.distribuicao) {
      opcoes.set(valor, [opcoes.get(valor)?.[0] ?? null, total])
    }
  }

  return html`<div class="result-block" aria-live="polite">
    <div class="result-comparison-labels">
      <div><strong>Recorte A · ${pesquisa.titulo}</strong><span>${enunciado(pergunta)} · ${periodo(filtros)}</span></div>
      <div><strong>Recorte B · ${recorteB.pesquisa.titulo}</strong><span>${enunciado(recorteB.pergunta)} · ${periodo(recorteB)}</span></div>
    </div>
    ${enunciado(pergunta) !== enunciado(recorteB.pergunta) && html`<p class="mod-message warning">O enunciado mudou entre os recortes. Confira o significado das respostas antes de comparar.</p>`}
    ${pergunta.tipo === 'NUMERO' && !unidadesIguais && html`<p class="mod-message warning">As unidades diferem entre os recortes (${unidadeA || 'não informada'} e ${unidadeB || 'não informada'}). A comparação mostra as contagens de respostas.</p>`}
    ${tabela('Comparação dos recortes', ['Medida', 'Recorte A', 'Recorte B', 'Diferença B − A'], linhas)}
    ${pergunta.tipo === 'ESCOLHA' && opcoes.size > 0 && html`
      <h4>Distribuição das alternativas</h4>
      <p class="muted">As alternativas são comparadas pelo texto idêntico. A participação é calculada sobre as respostas válidas de cada recorte.</p>
      ${tabela('Comparação das alternativas', ['Alternativa', 'Recorte A', 'Recorte B', 'Diferença B − A'], [...opcoes].map(([valor, [a, b]]) => {
        const pA = a == null ? null : percentual(a, dadosA.validas)
        const pB = b == null ? null : percentual(b, dadosB.validas)
        return [valor, valor,
          a == null ? 'Opção ausente' : `${numero(a)} · ${porcentagem(pA)}`,
          b == null ? 'Opção ausente' : `${numero(b)} · ${porcentagem(pB)}`,
          diferenca(pA, pB, ' p.p.')]
      }))}
    `}
    ${['DATA', 'TEXTO'].includes(pergunta.tipo) && html`<div class="result-comparison-labels">
      <div><h4>Valores mais frequentes em A</h4>${distribuicao(dadosA, pergunta.tipo)}</div>
      <div><h4>Valores mais frequentes em B</h4>${distribuicao(dadosB, pergunta.tipo)}</div>
    </div>`}
  </div>`
}

function Historico({ pesquisa, pergunta, filtros, consulta, versao, opcao, escolherOpcao }) {
  const [outraPesquisa, setOutraPesquisa] = this.state('outraPesquisa', pesquisa.id)
  const [outraPergunta, setOutraPergunta] = this.state('outraPergunta', pergunta.id)
  const [recorteB, setRecorteB] = this.state('recorteB', null)
  const catalogo = usarDados(this, 'catalogo', versao, (signal) => api.catalogo(signal))
  const alternativas = catalogo?.dados?.filter((p) => p.perguntas.some((q) => q.tipo === pergunta.tipo)) ?? []
  const fonte = alternativas.find((p) => p.id === outraPesquisa) || pesquisa
  const perguntasB = fonte.perguntas.filter((q) => q.tipo === pergunta.tipo)
  const idB = perguntasB.some((q) => q.id === outraPergunta) ? outraPergunta : ''
  const resultadoB = usarDados(this, 'comparacao', recorteB && JSON.stringify([versao, filtros, recorteB]), (signal) =>
    api.variavel(recorteB.pesquisa.id, recorteB.pergunta.id, { ...filtros, de: recorteB.de, ate: recorteB.ate }, signal),
  )
  const dados = consulta?.dados

  const enviar = (e) => {
    e.preventDefault()
    const formulario = e.currentTarget
    const { de, ate } = Object.fromEntries(new FormData(formulario))
    formulario.elements.ate.setCustomValidity(de && ate && de > ate ? 'Informe uma data final igual ou posterior à inicial.' : '')
    if (formulario.reportValidity() && idB) setRecorteB({ de, ate, pesquisa: fonte, pergunta: perguntasB.find((q) => q.id === idB) })
  }

  const ehNumero = pergunta.tipo === 'NUMERO'
  const ehEscolha = pergunta.tipo === 'ESCOLHA' && Boolean(opcao)
  const nomeMetrica = ehNumero ? 'Média' : ehEscolha ? 'Participação da alternativa' : 'Preenchimento válido'
  const metrica = (m) => ehNumero ? m.media : ehEscolha ? percentual(m.opcao, m.validas) : percentual(m.validas, m.total)

  return html`<div class="result-block">
    <div class="result-section-header">
      <div><h3>Evolução mensal</h3><p class="muted">Por mês de ${filtros.data_referencia === 'coleta' ? 'coleta em campo' : 'sincronização'} dos registros com autorização.</p></div>
      ${ehEscolha && campo('Alternativa no gráfico', html`<select value="${opcao}" onChange="${(e) => escolherOpcao(e.target.value)}">
        ${pergunta.opcoes.map((valor) => html`<option value="${valor}">${valor}</option>`)}
      </select>`)}
    </div>
    ${dados ? historicoMensal(dados.historico, nomeMetrica, metrica, ehNumero ? numero : porcentagem, [
      ['Coletas autorizadas', 'total'], ['Respostas válidas', 'validas'],
    ], ehNumero ? undefined : 100) : estadoConsulta(consulta)}
    <details class="result-compare" key="${'comparacao'}">
      <summary>Comparar períodos ou pesquisas</summary>
      <p class="muted">O recorte A usa a variável e o período acima. Escolha a variável e o período do recorte B. Os filtros de equipe, validação e autorização valem para ambos.</p>
      ${catalogo?.erro && html`<p class="mod-message warning" role="alert">${catalogo.erro}</p>`}
      <form onSubmit="${enviar}">
        <div class="result-compare-grid">
          ${campo('Pesquisa do recorte B', html`<select value="${fonte.id}" onChange="${(e) => {
            const alvo = alternativas.find((p) => p.id === e.target.value) || pesquisa
            const iguais = alvo.perguntas.filter((q) => q.tipo === pergunta.tipo && q.enunciados['pt-BR'] === pergunta.enunciados['pt-BR'])
            setOutraPesquisa(alvo.id)
            setOutraPergunta(alvo.id === pesquisa.id ? pergunta.id : iguais.length === 1 ? iguais[0].id : '')
          }}">
            <option value="${pesquisa.id}">Esta pesquisa</option>
            ${alternativas.filter((p) => p.id !== pesquisa.id).map((p) => html`<option key="${p.id}" value="${p.id}">
              ${p.titulo} · ${p.territorio_id} · ${dataBR(p.data_inicio)}
            </option>`)}
          </select>`)}
          ${campo('Variável do recorte B', seletorPerguntas(perguntasB, idB, setOutraPergunta, 'Selecione a variável'))}
          ${campo('Recorte B de', html`<input type="date" name="de" onInput="${(e) => e.target.form.elements.ate.setCustomValidity('')}">`)}
          ${campo('Recorte B até', html`<input type="date" name="ate" onInput="${(e) => e.target.setCustomValidity('')}">`)}
        </div>
        <button type="submit" class="btn primary small" disabled="${!idB}">Comparar recortes</button>
      </form>
    </details>
    ${recorteB && (dados && resultadoB?.dados
      ? view(Comparacao, { pesquisa, pergunta, filtros, dadosA: dados, recorteB, dadosB: resultadoB.dados })
      : estadoConsulta(resultadoB?.erro ? resultadoB : dados ? null : consulta))}
  </div>`
}

export function PesquisaResultados({ pesquisa, version }) {
  const [secao, setSecao] = this.state('secao', 'resumo')
  const [filtros, setFiltros] = this.state('filtros', {})
  const [pagina, setPagina] = this.state('pagina', 0)
  const [variavel, setVariavel] = this.state('variavel', '')
  const [opcao, setOpcao] = this.state('opcao', '')
  const [revisao, setRevisao] = this.state('revisao', 0)
  const pergunta = pesquisa.perguntas.find((q) => q.id === variavel) || pesquisa.perguntas[0]
  const alternativa = pergunta?.opcoes?.includes(opcao) ? opcao : pergunta?.opcoes?.[0]
  const versao = `${version}-${revisao}`
  const chave = JSON.stringify([versao, pesquisa.id, filtros])
  const carregarVariavel = pergunta && (secao === 'variaveis' || secao === 'historico')
  const equipes = usarDados(this, 'equipes', `${versao}/${pesquisa.id}`, (signal) => api.equipes(pesquisa.id, signal))
  const resumo = usarDados(this, 'resumo', secao === 'resumo' ? chave : null, (signal) => api.resumo(pesquisa.id, filtros, signal))
  const respostas = usarDados(this, 'respostas', secao === 'respostas' ? `${chave}/${pagina}` : null, (signal) =>
    api.respostas(pesquisa.id, { ...filtros, skip: pagina * PAGINA, limit: PAGINA }, signal),
  )
  const analise = usarDados(this, 'analise', carregarVariavel ? JSON.stringify([chave, pergunta.id, alternativa]) : null, (signal) =>
    api.variavel(pesquisa.id, pergunta.id, { ...filtros, opcao: alternativa }, signal),
  )

  const aplicar = (novosFiltros) => {
    setPagina(0)
    setFiltros(novosFiltros)
    setRevisao((n) => n + 1)
  }

  const escolherVariavel = (id) => {
    setVariavel(id)
    setOpcao('')
  }

  const filtrosAtivos = [
    filtros.data_referencia === 'coleta' && 'Data de coleta',
    (filtros.de || filtros.ate) && periodo(filtros),
    filtros.equipe && `Equipe ${filtros.equipe}`,
    statusNomes[filtros.status],
    filtros.autorizacao === 'autorizadas' && 'Com autorização',
    filtros.autorizacao === 'sem_autorizacao' && 'Sem autorização',
  ].filter(Boolean)

  return html`<section class="panel detail-section result-panel" aria-label="Resultados da pesquisa">
    <header class="panel-header research-section-heading">
      <h2>Resultados da pesquisa</h2>
      <button type="button" class="btn secondary small result-refresh" aria-label="Atualizar resultados"
        title="Atualizar resultados" onClick="${() => aplicar(filtros)}">
        ${view(RefreshIcon, { size: 14 })}<span class="result-refresh-label">Atualizar</span>
      </button>
    </header>
    <nav class="result-nav" aria-label="Visões dos resultados">
      ${secoes.map(([id, nome]) => html`<button type="button" key="${id}" aria-pressed="${secao === id}" onClick="${() => setSecao(id)}">${nome}</button>`)}
    </nav>
    <details class="result-filter-panel">
      <summary>Filtros dos resultados${filtrosAtivos.length > 0 ? ` (${filtrosAtivos.length})` : ''}</summary>
      ${view(Filtros, { equipes: equipes?.dados ?? pesquisa.equipes.map((e) => e.equipe_id), aplicar })}
    </details>
    ${filtrosAtivos.length ? html`<ul class="result-status-list" aria-label="Filtros aplicados">
      ${filtrosAtivos.map(rotulo => html`<li class="pill pill-wrap">${rotulo}</li>`)}
    </ul>` : html`<p class="result-scope">Todos os registros por data de sincronização</p>`}
    ${secao === 'resumo' && view(Resumo, { pesquisa, consulta: resumo, abrirVariavel: (id) => {
      escolherVariavel(id)
      setSecao('variaveis')
    } })}
    ${secao === 'respostas' && view(Respostas, { pesquisa, filtros, consulta: respostas, pagina, mudarPagina: setPagina })}
    ${(secao === 'variaveis' || secao === 'historico') && (pergunta ? html`
      <div class="result-variable">
        ${campo('Variável da pesquisa', seletorPerguntas(pesquisa.perguntas, pergunta.id, escolherVariavel))}
      </div>
      ${secao === 'variaveis' ? view(Variavel, { pergunta, consulta: analise }) : view(Historico, {
        key: pergunta.id, pesquisa, pergunta, filtros, consulta: analise, versao, opcao: alternativa, escolherOpcao: setOpcao,
      })}
    ` : view(Empty, {
      title: 'Nenhuma variável cadastrada',
      icon: 'bar_chart',
      description: 'Adicione perguntas ao formulário para começar a análise.',
    }))}
  </section>`
}
