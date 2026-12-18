import { publicarVersao } from './demoBases.js'
import { agora, csv, idNovo, localizar, paginar } from './demoUtils.js'

function detalhe(dados, coleta, propria = false) {
  const pesquisa = localizar(dados.pesquisas, coleta.pesquisa_id)
  const autorizado = propria || coleta.autorizado_uso
  const respostas = autorizado ? coleta.respostas : {}
  return { ...coleta, pesquisa_titulo: pesquisa.titulo, respostas,
    conflitos: autorizado ? coleta.conflitos : [],
    perguntas_respostas: autorizado ? pesquisa.perguntas.map(pergunta => ({
      pergunta_id: pergunta.id, pergunta: pergunta.enunciados['pt-BR'], valor: respostas[pergunta.id], tipo: pergunta.tipo,
    })) : [] }
}

function receber(dados, envio, usuario, anterior) {
  const pesquisa = localizar(dados.pesquisas, envio.pesquisa_id)
  if (!['EM_CAMPO', 'EM_VALIDACAO'].includes(pesquisa.status)) throw new Error('A pesquisa não está recebendo coletas.')
  if (!envio.client_uuid || !envio.equipe_id) throw new Error('Confira a identificação da coleta e da equipe.')
  if (envio.autorizado_uso && !envio.consentimento_referencia) throw new Error('Informe a referência de consentimento.')
  const existentes = dados.coletas.find(item => item.client_uuid === envio.client_uuid)
  if (existentes && !anterior) return existentes
  const respostas = Object.fromEntries(Object.entries(envio.respostas || {}).map(([id, valor]) => {
    if (!valor?.conteudo) return [id, valor]
    const anexo_id = idNovo()
    dados.anexos[anexo_id] = { conteudo: valor.conteudo, tipo_mime: valor.tipo_mime }
    return [id, { anexo_id, tipo_mime: valor.tipo_mime }]
  }))
  const data = agora()
  const gravacao = { ...envio, respostas, equipe: envio.equipe_id, autorizada: Boolean(envio.autorizado_uso),
    status: 'PENDENTE', criada_em: data, sincronizada_em: data, tecnico_id: usuario }
  if (anterior) {
    Object.assign(anterior, gravacao, { observacao_validacao: null })
    for (const conflito of anterior.conflitos) conflito.situacao = 'SUPERADO'
    anterior.historico.push({ data, autor: usuario, decisao: 'PENDENTE', comentario: 'Coleta corrigida.' })
    return anterior
  }
  const coleta = { ...gravacao, id: idNovo(), conflitos: [], historico: [] }
  dados.coletas.unshift(coleta)
  return coleta
}

export function rotaCampo(dados, [recurso, id, acao], method, body, usuario) {
  if (recurso === 'pesquisas' && method === 'GET') {
    return dados.pesquisas.filter(pesquisa => pesquisa.status === 'EM_CAMPO' ||
      dados.coletas.some(coleta => coleta.pesquisa_id === pesquisa.id && coleta.status === 'CORRECAO'))
  }
  if (recurso === 'anexos' && method === 'GET' && Object.hasOwn(dados.anexos, id)) {
    const anexo = dados.anexos[id]
    return new Blob([Uint8Array.from(atob(anexo.conteudo), letra => letra.charCodeAt(0))], { type: anexo.tipo_mime })
  }
  if (recurso !== 'coletas') throw new Error('Consulta de campo indisponível.')
  if (!id && method === 'GET') return dados.coletas.map(coleta => detalhe(dados, coleta, true))
  if (!id && method === 'POST') return detalhe(dados, receber(dados, body, usuario), true)
  if (id === 'lote' && method === 'POST') {
    const confirmados = []
    const falhas = []
    for (const envio of body) {
      try {
        const coleta = receber(dados, envio, usuario)
        confirmados.push({ client_uuid: coleta.client_uuid, id: coleta.id })
      } catch (erro) {
        falhas.push({ client_uuid: envio.client_uuid, detalhe: erro.message })
      }
    }
    return { confirmados, falhas }
  }
  if (acao === 'corrigir' && method === 'POST') {
    const anterior = localizar(dados.coletas, id)
    if (anterior.status !== 'CORRECAO' || anterior.pesquisa_id !== body.pesquisa_id || anterior.client_uuid !== body.client_uuid) {
      throw new Error('A coleta não está aguardando esta correção.')
    }
    return detalhe(dados, receber(dados, body, usuario, anterior), true)
  }
  throw new Error('Operação de campo indisponível.')
}

function consolidar(dados, pesquisa, coleta, usuario) {
  const id = 'comunitaria-' + pesquisa.id + '-' + coleta.territorio_id
  let base = dados.bases.find(item => item.id === id)
  if (!base) {
    base = { id, nome: pesquisa.titulo + ' · ' + coleta.territorio_id, descricao: 'Coletas fictícias aprovadas.',
      origem: 'Pesquisa comunitária', territorio_id: coleta.territorio_id, sensibilidade: coleta.sensibilidade, versoes: [] }
    dados.bases.push(base)
  }
  const registros = [...(base.versoes.at(-1)?.registros || []),
    { coleta: coleta.id, equipe_id: coleta.equipe_id, territorio_id: coleta.territorio_id, ...coleta.respostas }]
  const versao = publicarVersao(base, registros, {}, 'Validação de coleta fictícia', usuario)
  coleta.base_consolidada_id = base.id
  coleta.versao_consolidada = versao.numero
}

export function rotaComunitarios(dados, [id, acao, resolver], method, body, params, usuario) {
  if (method === 'GET') {
    const status = params.get('status')
    const lista = paginar(dados.coletas.filter(item => !status || status === 'TODOS' || item.status === status), params)
    if (id === 'exportacao') return csv([['Coleta', 'Pesquisa', 'Equipe', 'Situação'],
      ...lista.map(item => [item.id, localizar(dados.pesquisas, item.pesquisa_id).titulo, item.equipe_id, item.status])])
    return lista.map(item => detalhe(dados, item))
  }
  const coleta = localizar(dados.coletas, id)
  const pesquisa = localizar(dados.pesquisas, coleta.pesquisa_id)
  if (coleta.status !== 'PENDENTE' || pesquisa.status === 'ARQUIVADA') throw new Error('A coleta não está na fila de validação.')
  const registrar = (decisao, comentario) => coleta.historico.push({ data: agora(), autor: usuario, decisao, comentario })
  if (acao === 'validar' && method === 'POST') {
    if (!['APROVADO', 'CORRECAO', 'REJEITADO'].includes(body.decisao)) throw new Error('Decisão de validação inválida.')
    if (body.decisao === 'APROVADO') {
      if (!coleta.autorizado_uso || !coleta.consentimento_referencia) throw new Error('Falta consentimento documentado.')
      if (coleta.conflitos.some(item => item.situacao === 'PENDENTE')) throw new Error('Resolva as divergências antes de aprovar.')
      consolidar(dados, pesquisa, coleta, usuario)
    }
    if (body.decisao === 'CORRECAO' && pesquisa.status === 'EM_VALIDACAO') pesquisa.status = 'EM_CAMPO'
    Object.assign(coleta, { status: body.decisao, observacao_validacao: body.observacao,
      validado_por: usuario, validado_em: agora() })
    registrar(body.decisao, body.observacao)
    if (pesquisa.status === 'EM_VALIDACAO' && dados.coletas.filter(item => item.pesquisa_id === pesquisa.id).every(item => item.status === 'APROVADO')) {
      pesquisa.status = 'CONCLUIDA'
    }
  } else if (acao === 'conflito' && !resolver && method === 'POST') {
    if (!coleta.autorizado_uso || !Object.hasOwn(coleta.respostas, body.pergunta_id)) throw new Error('Selecione uma resposta autorizada.')
    if (coleta.conflitos.some(item => item.pergunta_id === body.pergunta_id && item.situacao !== 'SUPERADO')) {
      throw new Error('A resposta já possui uma divergência.')
    }
    coleta.conflitos.push({ ...body, id: idNovo(), situacao: 'PENDENTE', valor_comunitario: coleta.respostas[body.pergunta_id] })
  } else if (acao === 'conflito' && resolver === 'resolver' && method === 'POST') {
    const conflito = localizar(coleta.conflitos, body.conflito_id)
    if (conflito.situacao !== 'PENDENTE') throw new Error('A divergência já foi analisada.')
    Object.assign(conflito, { decisao: body.decisao, justificativa: body.justificativa,
      situacao: body.decisao === 'INCONCLUSIVO' ? 'PENDENTE' : 'RESOLVIDO' })
    registrar(body.decisao, body.justificativa)
  } else throw new Error('Operação de validação indisponível.')
  return detalhe(dados, coleta)
}
