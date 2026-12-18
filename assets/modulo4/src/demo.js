import { abrirCaderno } from './components/Campo/armazenamento.js'
import { analisarArquivo, calcularIndicador, rotaBase, rotaImportacao } from './demoBases.js'
import { rotaCampo, rotaComunitarios } from './demoCampo.js'
import { agora, csv, excluir, idNovo, localizar, paginar } from './demoUtils.js'

export const sessaoDemo = {
  modo: 'demo',
  perfil: 'administrador',
  user: 'pesquisador-demo',
  nome: 'Conta de demonstração',
  territorio: 'Território fictício',
  equipe: 'Equipe de exemplo',
}

const pesquisa = {
  id: 'demo-001',
  titulo: 'Levantamento ambiental de exemplo',
  objetivo: 'Demonstrar como uma pesquisa territorial aparece no Módulo 4.',
  descricao: 'Registro fictício para testar o formulário e os resultados vazios.',
  territorio_id: sessaoDemo.territorio,
  territorios: [],
  responsavel_id: sessaoDemo.user,
  status: 'CONCLUIDA',
  data_inicio: '2026-03-01',
  data_fim: '2026-03-31',
  perguntas: [],
  equipes: [{ id: 'demo-equipe', equipe_id: 'Equipe de exemplo' }],
}

const chave = 'sistid-m4-demonstracao-v1'
let memoria

function dadosIniciais() {
  return { pesquisas: [
    pesquisa,
    { ...pesquisa, id: 'demo-campo', status: 'EM_CAMPO', titulo: 'Visita de campo de exemplo',
      descricao: 'Use esta pesquisa para simular uma coleta e aprová-la em Dados comunitários.',
      perguntas: [{ id: 'demo-pergunta', ordem: 1, tipo: 'TEXTO', obrigatoria: true,
        enunciados: { 'pt-BR': 'O que foi observado na visita?' }, opcoes: [], regras: {} }] },
  ], indicadores: [], bases: [], fontes: [], coletas: [], importacoes: [], anexos: {} }
}

function carregar() {
  try {
    const salvo = localStorage.getItem(chave)
    if (salvo) {
      const dados = JSON.parse(salvo)
      dados.importacoes ??= []
      dados.anexos ??= {}
      for (const coleta of dados.coletas) {
        if (coleta.client_uuid) continue
        Object.assign(coleta, { client_uuid: coleta.id, equipe_id: coleta.equipe, tecnico_id: sessaoDemo.user,
          territorio_id: sessaoDemo.territorio, sensibilidade: 'RESTRITO', criada_em: coleta.sincronizada_em,
          autorizado_uso: coleta.autorizada, consentimento_referencia: coleta.autorizada ? 'Protocolo fictício' : null,
          conflitos: [], historico: [] })
      }
      return dados
    }
  } catch {}
  return structuredClone(memoria ?? dadosIniciais())
}

function salvar(dados) {
  try { localStorage.setItem(chave, JSON.stringify(dados)) } catch (erro) {
    if (erro.name === 'QuotaExceededError') throw new Error('O armazenamento da demonstração está cheio.')
  }
  memoria = dados
}

export async function reiniciarDemo() {
  const caderno = await abrirCaderno(sessaoDemo)
  for (const registro of await caderno.listar('registro:')) await caderno.remover('registro:' + registro.client_uuid, registro)
  await caderno.remover('formularios')
  await caderno.remover('ultima')
  salvar(dadosIniciais())
}

function analisarVariavel(pergunta, coletas, data, opcao) {
  const medir = registros => {
    const presentes = registros.map(item => item.respostas[pergunta.id]).filter(valor => valor != null)
    const frequencias = new Map()
    for (const valor of presentes.flat()) frequencias.set(valor, (frequencias.get(valor) || 0) + 1)
    const numeros = presentes.filter(valor => typeof valor === 'number').sort((a, b) => a - b)
    const centro = Math.floor(numeros.length / 2)
    const estatisticas = numeros.length ? {
      media: numeros.reduce((total, valor) => total + valor, 0) / numeros.length,
      mediana: numeros.length % 2 ? numeros[centro] : (numeros[centro - 1] + numeros[centro]) / 2,
      minimo: numeros[0], maximo: numeros.at(-1),
    } : {}
    return { total: registros.length, validas: presentes.length, ausentes: registros.length - presentes.length,
      invalidas: 0, distintas: frequencias.size, opcao: frequencias.get(opcao) || 0, estatisticas,
      distribuicao: Array.from(frequencias, ([valor, total]) => ({ valor, total })).sort((a, b) => b.total - a.total) }
  }
  const meses = new Map()
  for (const item of coletas) {
    const mes = item[data].slice(0, 7)
    if (!meses.has(mes)) meses.set(mes, [])
    meses.get(mes).push(item)
  }
  const historico = [...meses.keys()].sort().map(mes => {
    const { total, validas, opcao, estatisticas } = medir(meses.get(mes))
    return { mes, total, validas, opcao, media: estatisticas.media }
  })
  return { ...medir(coletas), historico }
}

function lerResultados(dados, registro, secao, item, params) {
  const equipe = params.get('equipe')
  const status = params.get('status')
  const autorizacao = params.get('autorizacao')
  const de = params.get('de')
  const ate = params.get('ate')
  const data = params.get('data_referencia') === 'coleta' ? 'coletada_em' : 'sincronizada_em'
  const coletas = dados.coletas.filter(item => item.pesquisa_id === registro.id &&
    (!equipe || item.equipe === equipe) && (!status || item.status === status) &&
    (!autorizacao || item.autorizada === (autorizacao === 'autorizadas')) &&
    (!de || item[data].slice(0, 10) >= de) && (!ate || item[data].slice(0, 10) <= ate))
  if (secao === 'equipes') return registro.equipes.map(item => item.equipe_id)
  if (secao === 'respostas') return { total: coletas.length, itens: paginar(coletas, params).map(item =>
    ({ ...item, respostas: item.autorizada ? item.respostas : {} })) }
  if (secao === 'respostas.csv') return csv([['Registro', 'Equipe', 'Situação'],
    ...coletas.map(item => [item.id, item.equipe, item.status])])
  const autorizadas = coletas.filter(item => item.autorizada)
  if (secao === 'variaveis') return analisarVariavel(localizar(registro.perguntas, item), autorizadas, data, params.get('opcao'))
  if (secao !== 'resumo') throw new Error('Resultado indisponível na demonstração.')
  const qualidade = Object.fromEntries(registro.perguntas.map(pergunta => {
    const validas = autorizadas.filter(item => item.respostas[pergunta.id] != null).length
    return [pergunta.id, { validas, ausentes: autorizadas.length - validas, invalidas: 0 }]
  }))
  const historico = new Map()
  const situacoes = {}
  for (const item of coletas) {
    situacoes[item.status] = (situacoes[item.status] || 0) + 1
    const mes = item[data].slice(0, 7)
    const linha = historico.get(mes) || { mes, total: 0, autorizadas: 0 }
    linha.total++
    if (item.autorizada) linha.autorizadas++
    historico.set(mes, linha)
  }
  return { total: coletas.length, autorizadas: autorizadas.length, qualidade, situacoes,
    historico: [...historico.values()].sort((a, b) => a.mes.localeCompare(b.mes)) }
}

function rotaPesquisa(dados, [id, secao, item, variavel], method, body, params) {
  const lista = dados.pesquisas
  if (!id && method === 'GET') return paginar(lista, params)
  if (!id && method === 'POST') {
    const nova = { ...body, id: idNovo(), criado_em: agora(), status: 'RASCUNHO', perguntas: [], equipes: [] }
    lista.push(nova)
    return nova
  }
  if (id === 'catalogo-resultados' && method === 'GET') return lista
  const registro = localizar(lista, id)
  if (!secao) {
    if (method === 'GET') return registro
    if (method === 'PATCH') return Object.assign(registro, body, { atualizado_em: agora() })
    if (method === 'DELETE') { excluir(lista, id); dados.coletas = dados.coletas.filter(c => c.pesquisa_id !== id); return null }
  }
  if (secao === 'resultados' && method === 'GET') return lerResultados(dados, registro, item, variavel, params)
  if (secao === 'duplicar' && method === 'POST') {
    const copia = { ...structuredClone(registro), id: idNovo(), titulo: registro.titulo + ' (cópia)',
      criado_em: agora(), atualizado_em: null, status: 'RASCUNHO', equipes: [] }
    copia.perguntas = copia.perguntas.map(pergunta => ({ ...pergunta, id: idNovo() }))
    lista.push(copia)
    return copia
  }
  const estados = { publicar: 'EM_CAMPO', encerrar: 'EM_VALIDACAO', reabrir: 'EM_CAMPO', arquivar: 'ARQUIVADA' }
  if (method === 'POST' && Object.hasOwn(estados, secao)) {
    registro.status = estados[secao]
    return registro
  }
  if (secao === 'equipes') {
    if (method === 'POST' && !registro.equipes.some(equipe => equipe.equipe_id === body.equipe_id)) {
      registro.equipes.push({ id: idNovo(), equipe_id: body.equipe_id })
    }
    if (method === 'DELETE') registro.equipes = registro.equipes.filter(equipe => equipe.equipe_id !== item)
    return registro
  }
  if (secao === 'perguntas' && method === 'POST') {
    const novas = item === 'reutilizar'
      ? body.perguntas_origem.map(origem => localizar(lista.flatMap(p => p.perguntas), origem))
      : [body]
    registro.perguntas.push(...novas.map(pergunta => ({ ...pergunta, id: idNovo() })))
  } else if (secao === 'perguntas' && method === 'PUT') {
    Object.assign(localizar(registro.perguntas, item), body)
  } else if (secao === 'perguntas' && method === 'DELETE') {
    excluir(registro.perguntas, item)
  } else if (secao === 'ordenacao-perguntas' && method === 'PUT') {
    registro.perguntas = body.map(pergunta => localizar(registro.perguntas, pergunta))
  } else {
    throw new Error('Ação de pesquisa indisponível na demonstração.')
  }
  registro.perguntas.forEach((pergunta, index) => { pergunta.ordem = index + 1 })
  return registro
}

function rotaIndicador(dados, [id, secao, item], method, body, params) {
  const { bases, indicadores: lista } = dados
  const territorio = params.get('territorio_id')
  const inicio = params.get('inicio')
  const fim = params.get('fim')
  const medir = indicador => indicador.valores.filter(valor => (!territorio || valor.territorio_id === territorio)
    && (!inicio || valor.periodo >= inicio) && (!fim || valor.periodo <= (fim.length === 4 ? fim + '-12' : fim)))
  if (!id && method === 'GET') return paginar(lista, params).map(indicador => {
    const valores = medir(indicador)
    return { ...indicador, total_medicoes: valores.length, ultimo_valor: valores.at(-1)?.valor }
  })
  if (!id && method === 'POST') {
    const indicador = { ...body, id: idNovo(), ativo: true, definicao_versao: 1, valores: [] }
    if (indicador.base_id) indicador.valores = calcularIndicador(bases, indicador).valores
    lista.push(indicador)
    return indicador
  }
  if (id === 'testar-formula' && method === 'POST') {
    const { base, versao, quantidade, amostra } = calcularIndicador(bases, body)
    return { base, versao, quantidade, amostra }
  }
  const indicador = localizar(lista, id)
  if (!secao && method === 'PATCH') {
    Object.assign(indicador, body)
    if (indicador.base_id && ('formula' in body || 'base_id' in body)) {
      indicador.valores = calcularIndicador(bases, indicador).valores
    }
    return indicador
  }
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  if (secao === 'definicoes' && method === 'GET') {
    const { nome, unidade, fonte, formula } = indicador
    return [{ numero: 1, nome, unidade, fonte, formula }]
  }
  if (secao === 'valores' && method === 'GET') return medir(indicador)
  if (secao === 'valores' && method === 'DELETE') { excluir(indicador.valores, item); return null }
  if (secao === 'valores' && method === 'POST') {
    const valor = { ...body, id: idNovo(), definicao_versao: 1, criado_em: agora() }
    indicador.valores.push(valor)
    return valor
  }
  throw new Error('Ação de indicador indisponível na demonstração.')
}

function rotaFonte(dados, [id, secao], method, body, params) {
  const lista = dados.fontes
  if (!id && method === 'GET') return lista
  if (!id && method === 'POST') {
    const fonte = { ...body, id: idNovo(), ativa: true, situacao: 'CONFIGURADA' }
    lista.push(fonte)
    return fonte
  }
  if (id === 'carregar-padrao' && method === 'POST') {
    if (lista.some(fonte => fonte.id === 'fonte-demo')) return { criadas: 0 }
    lista.push({ id: 'fonte-demo', sigla: 'DEMO', nome: 'Observatório fictício', ativa: true,
      descricao: 'Fonte de exemplo para simular consultas sem serviços externos.',
      tipo_dado: 'Amostra ambiental', tipo_acesso: 'ARQUIVO', situacao: 'CONFIGURADA' })
    return { criadas: 1 }
  }
  const fonte = localizar(lista, id)
  if (!secao && method === 'PATCH') return Object.assign(fonte, body)
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  if (secao === 'testar-conexao' && method === 'POST') {
    Object.assign(fonte, { ultima_verificacao: agora(), situacao: 'ATIVA' })
    return { sucesso: true, mensagem: 'Conexão simulada.', fonte }
  }
  const exemplo = { id: 'amostras-demo', nome: 'Amostras em visita fictícia', unidade: 'amostras',
    valor: 12, observacao: 'Valor fictício para a apresentação.', formula: 'CONTAGEM()', periodo: '2026',
    origem_medicao: 'oficial', escopo: 'territorial' }
  if (secao === 'dados-amostra' && method === 'GET') return { fonte_id: id, sigla: fonte.sigla, dados: {
    territorio_selecionado: { nome: 'Território fictício' }, indicadores_territoriais: [exemplo],
  } }
  if (secao === 'execucoes' && method === 'GET') return { agenda: fonte.agenda, execucoes: fonte.execucoes || [],
    ultima_valida: fonte.ultima_valida, medicao: fonte.medicao }
  if (secao === 'agenda' && method === 'PUT') {
    fonte.agenda = { ...body, proxima: body.intervalo_horas ? new Date(Date.now() + body.intervalo_horas * 3600000).toISOString() : null }
    return fonte.agenda
  }
  if (secao === 'sincronizar-indicador' && method === 'POST') {
    const territorio_id = body?.territorio_id || params.get('territorio_id') || sessaoDemo.territorio
    const nome = fonte.agenda?.produto?.nome || exemplo.nome
    const indicadorId = 'indicador-fonte-' + id
    let indicador = dados.indicadores.find(item => item.id === indicadorId)
    if (!indicador) {
      indicador = { id: indicadorId, nome, unidade: exemplo.unidade, fonte: fonte.sigla, dimensao: 'AMBIENTAL',
        descricao: exemplo.observacao, responsavel_id: sessaoDemo.user, periodicidade: 'ANUAL',
        ativo: true, definicao_versao: 1, valores: [] }
      dados.indicadores.push(indicador)
    }
    const valor = { id: idNovo(), territorio_id, periodo: exemplo.periodo, valor: exemplo.valor,
      fonte: fonte.sigla, definicao_versao: 1 }
    indicador.valores = [...indicador.valores.filter(item => item.territorio_id !== territorio_id || item.periodo !== valor.periodo), valor]
    fonte.ultima_valida = agora()
    fonte.medicao = { ...valor, nome, unidade: indicador.unidade, versao: 1 }
    fonte.execucoes = [{ id: idNovo(), resultado: 'SUCESSO', territorio_id, fim: fonte.ultima_valida,
      mensagem: 'Carga fictícia concluída.' }, ...(fonte.execucoes || [])]
    return { mensagem: 'Carga fictícia concluída.' }
  }
  throw new Error('Consulta de fonte indisponível na demonstração.')
}

export async function consultarDemo(path, { method, signal, body }) {
  signal?.throwIfAborted()
  const url = new URL(path, 'https://demo.invalid')
  const [recurso, ...partes] = url.pathname.split('/').slice(3).map(decodeURIComponent)
  const params = url.searchParams
  if (recurso === 'importacoes' && !partes.length && method === 'POST') {
    const lote = await analisarArquivo(body, params.get('nome') || '')
    signal?.throwIfAborted()
    const dados = carregar()
    dados.importacoes.push(lote)
    salvar(dados)
    return { id: lote.id, status: 'PROCESSANDO' }
  }
  const dados = carregar()
  const rotas = {
    pesquisas: () => rotaPesquisa(dados, partes, method, body, params),
    indicadores: () => rotaIndicador(dados, partes, method, body, params),
    bases: () => rotaBase(dados.bases, partes, method, params, sessaoDemo.user),
    importacoes: () => rotaImportacao(dados, partes, method, body, sessaoDemo.user),
    'fontes-oficiais': () => rotaFonte(dados, partes, method, body, params),
    painel: () => ({ indicadores: dados.indicadores.length, bases: dados.bases.length }),
    avisos: () => [],
    campo: () => rotaCampo(dados, partes, method, body, sessaoDemo.user),
    comunitarios: () => rotaComunitarios(dados, partes, method, body, params, sessaoDemo.user),
  }
  if (!Object.hasOwn(rotas, recurso)) throw new Error('Consulta indisponível na demonstração.')
  const resposta = rotas[recurso]()
  if (method !== 'GET') salvar(dados)
  return structuredClone(resposta)
}
