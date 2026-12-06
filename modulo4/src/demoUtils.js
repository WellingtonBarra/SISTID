export const agora = () => new Date().toISOString()
export const idNovo = () => crypto.randomUUID()

export function localizar(lista, id) {
  const item = lista.find(entrada => entrada.id === id)
  if (!item) throw Object.assign(new Error('Registro fictício não encontrado.'), { status: 404 })
  return item
}

export function excluir(lista, id) {
  lista.splice(lista.indexOf(localizar(lista, id)), 1)
}

export function paginar(lista, params) {
  const inicio = Number(params.get('skip') || 0)
  return lista.slice(inicio, inicio + Number(params.get('limit') || lista.length))
}

export function csv(linhas) {
  return new Blob([linhas.map(linha => linha.map(valor => {
    const texto = typeof valor === 'object' && valor !== null ? JSON.stringify(valor) : String(valor ?? '')
    return '"' + texto.replaceAll('"', '""') + '"'
  }).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
}
