import { request } from '../api.js'

export async function listarCatalogo(rota, filtros = '') {
  const itens = []
  const params = new URLSearchParams(filtros)
  const limite = 100
  params.set('limit', limite)
  for (let skip = 0; ; skip += limite) {
    params.set('skip', skip)
    const pagina = await request(rota + '?' + params)
    itens.push(...pagina)
    if (pagina.length < limite) return itens
  }
}
