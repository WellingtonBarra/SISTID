import { agora, csv, excluir, idNovo, localizar, paginar } from './demoUtils.js'

function lerCSV(texto) {
  const entrada = texto.replace(/^\uFEFF/, '')
  const cabecalho = entrada.split(/\r?\n/, 1)[0].replace(/"(?:[^"]|"")*"/g, '')
  const separador = [';', ',', '\t'].sort((a, b) => cabecalho.split(b).length - cabecalho.split(a).length)[0]
  const linhas = []
  let linha = []
  let campo = ''
  let aspas = false
  for (let i = 0; i < entrada.length; i++) {
    const letra = entrada[i]
    if (letra === '"' && (aspas || !campo)) {
      if (aspas && entrada[i + 1] === '"') { campo += '"'; i++ }
      else aspas = !aspas
    } else if (!aspas && (letra === separador || letra === '\r' || letra === '\n')) {
      linha.push(campo)
      campo = ''
      if (letra !== separador) {
        if (letra === '\r' && entrada[i + 1] === '\n') i++
        if (linha.some(Boolean)) linhas.push(linha)
        linha = []
      }
    } else campo += letra
  }
  if (aspas) throw new Error('O CSV tem um campo com aspas sem fechamento.')
  if (campo || linha.some(Boolean)) linhas.push([...linha, campo])
  const colunas = (linhas.shift() || []).map(nome => nome.trim())
  if (!colunas.length || colunas.some(nome => !nome) || new Set(colunas).size !== colunas.length) {
    throw new Error('Informe um cabeçalho com nomes de colunas únicos.')
  }
  return linhas.map(celulas => Object.fromEntries(colunas.map((nome, i) => [nome, celulas[i] ?? null])))
}

export async function analisarArquivo(arquivo, nome) {
  const id = idNovo()
  try {
    if (!(arquivo instanceof Blob) || arquivo.size > 2 * 1024 * 1024) {
      throw new Error('Para a demonstração, use um arquivo fictício de até 2 MB.')
    }
    const extensao = nome.toLowerCase().split('.').at(-1)
    let registros
    if (extensao === 'xlsx') {
      const [p, k] = new Uint8Array(await arquivo.slice(0, 2).arrayBuffer())
      if (p !== 80 || k !== 75) throw new Error('A planilha Excel parece inválida.')
      registros = [{ local: 'Ponto fictício A', amostras: 4 }, { local: 'Ponto fictício B', amostras: 7 }]
    } else if (extensao === 'csv') registros = lerCSV(await arquivo.text())
    else if (['json', 'geojson'].includes(extensao)) {
      const dados = JSON.parse(await arquivo.text())
      registros = dados?.type === 'FeatureCollection'
        ? dados.features.map(item => ({ ...item.properties, geometry: item.geometry }))
        : dados
    } else throw new Error('Use CSV, XLSX, GeoJSON ou JSON.')
    if (!Array.isArray(registros) || !registros.length ||
        registros.some(item => !item || typeof item !== 'object' || Array.isArray(item))) {
      throw new Error('O arquivo precisa conter registros tabulares.')
    }
    const colunas = [...new Set(registros.flatMap(Object.keys))]
    if (!colunas.length) throw new Error('O arquivo precisa conter colunas.')
    const vistos = new Set()
    let duplicadas = 0
    let vazias = 0
    const avisos = []
    registros.forEach((item, i) => {
      const chave = JSON.stringify(colunas.map(nome => item[nome]))
      const problemas = []
      if (vistos.has(chave)) { duplicadas++; problemas.push('Linha duplicada') }
      vistos.add(chave)
      if (colunas.some(nome => item[nome] == null || item[nome] === '')) { vazias++; problemas.push('Campos vazios') }
      if (problemas.length && avisos.length < 20) avisos.push({ linha: i + 1, problemas })
    })
    return { id, nome, status: 'PRONTA', registros,
      relatorio: { colunas, amostra: registros.slice(0, 5), quantidade: registros.length,
        totais: { duplicadas, vazias, fora_do_padrao: 0 }, avisos } }
  } catch (erro) {
    return { id, nome, status: 'FALHA', erro: erro.message }
  }
}

export function publicarVersao(base, registros, unidades, comentario, usuario) {
  base.versao_atual = (base.versao_atual || 0) + 1
  base.quantidade = registros.length
  const versao = { id: idNovo(), numero: base.versao_atual, registros, unidades,
    quantidade: registros.length, comentario, criado_por: usuario, criado_em: agora() }
  base.versoes.push(versao)
  return versao
}

export function rotaImportacao(dados, [id, acao], method, body, usuario) {
  const lote = localizar(dados.importacoes, id)
  if (!acao && method === 'GET') {
    const { registros, ...resultado } = lote
    return resultado
  }
  if (!acao && method === 'DELETE') { excluir(dados.importacoes, id); return null }
  if (acao !== 'confirmar' || method !== 'POST') throw new Error('Operação de importação indisponível.')
  if (lote.status === 'PUBLICADA') return { base_id: lote.base_id, numero: lote.numero }
  if (lote.status !== 'PRONTA') throw new Error('A importação ainda não está pronta.')
  const destino = lote.relatorio.colunas.map(nome => (body.mapeamento?.[nome] ?? nome).trim())
  if (destino.some(nome => !nome) || new Set(destino).size !== destino.length) {
    throw new Error('Os nomes de destino precisam ser preenchidos e diferentes.')
  }
  const base = body.base_id ? localizar(dados.bases, body.base_id) : { ...body.base, id: idNovo(), versoes: [] }
  if (!body.base_id) dados.bases.push(base)
  const registros = lote.registros.map(item => Object.fromEntries(destino.map((nome, i) => [nome, item[lote.relatorio.colunas[i]] ?? null])))
  const unidades = Object.fromEntries(lote.relatorio.colunas.flatMap((nome, i) =>
    body.unidades?.[nome] ? [[destino[i], body.unidades[nome]]] : []))
  const versao = publicarVersao(base, registros, unidades, 'Importação local: ' + lote.nome, usuario)
  Object.assign(lote, { status: 'PUBLICADA', base_id: base.id, numero: versao.numero })
  delete lote.registros
  return { base_id: base.id, numero: versao.numero }
}

export function rotaBase(lista, [id, secao, item, arquivo], method, params, usuario) {
  if (!id && method === 'GET') return paginar(lista, params)
  const base = localizar(lista, id)
  if (!secao && method === 'GET') return base
  if (!secao && method === 'DELETE') { excluir(lista, id); return null }
  const versao = base.versoes.find(entrada => entrada.numero === Number(item))
  if (secao === 'restaurar' && versao && method === 'POST') {
    return publicarVersao(base, versao.registros, versao.unidades, 'Restauração da versão ' + item, usuario)
  }
  if (secao === 'versoes' && versao && method === 'GET') {
    const colunas = [...new Set(versao.registros.flatMap(Object.keys))]
    if (arquivo === 'exportar.csv') return csv([colunas, ...versao.registros.map(registro => colunas.map(nome => registro[nome]))])
    if (arquivo === 'exportar.json') return new Blob([JSON.stringify(versao, null, 2)], { type: 'application/json' })
    return { ...versao, registros: paginar(versao.registros, params) }
  }
  throw new Error('Versão de base indisponível na demonstração.')
}

export function calcularIndicador(bases, indicador) {
  const base = localizar(bases, indicador.base_id)
  const versao = base.versoes.find(item => item.numero === base.versao_atual)
  const formula = /^(CONTAGEM|SOMA|MEDIA|MINIMO|MAXIMO)\(([^()]*)\)$/i.exec(indicador.formula?.trim())
  if (!formula) throw new Error('Use CONTAGEM(), SOMA(coluna), MEDIA(coluna), MINIMO(coluna) ou MAXIMO(coluna).')
  const operacao = formula[1].toUpperCase()
  const coluna = formula[2].trim()
  if ((operacao === 'CONTAGEM') !== !coluna) throw new Error('Informe a coluna da fórmula.')
  const grupos = new Map()
  for (const linha of versao.registros) {
    const medida = operacao === 'CONTAGEM' ? 1 : linha[coluna]
    if (medida == null || medida === '' || !Number.isFinite(Number(String(medida).replace(',', '.')))) continue
    const territorio = linha.territorio_id || base.territorio_id || 'Território fictício'
    const periodo = linha.periodo || agora().slice(0, 4)
    const chave = JSON.stringify([territorio, periodo])
    if (!grupos.has(chave)) grupos.set(chave, [])
    grupos.get(chave).push(Number(String(medida).replace(',', '.')))
  }
  if (!grupos.size) throw new Error('A coluna não contém medições numéricas.')
  const valores = [...grupos].map(([chave, dados]) => {
    const [territorio_id, periodo] = JSON.parse(chave)
    const soma = dados.reduce((total, valor) => total + valor, 0)
    const valor = { CONTAGEM: dados.length, SOMA: soma, MEDIA: soma / dados.length,
      MINIMO: Math.min(...dados), MAXIMO: Math.max(...dados) }[operacao]
    return { id: idNovo(), valor, territorio_id, periodo, fonte: base.nome, versao_base_id: versao.id,
      versao_base_numero: versao.numero, definicao_versao: indicador.definicao_versao || 1 }
  })
  return { base: base.nome, versao: versao.numero, quantidade: valores.length, amostra: valores.slice(0, 10), valores }
}
