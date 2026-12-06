import { esquecerAcessoOffline, recuperarAcessoOffline } from './acesso-offline.js'
import { API_BASE } from './config.js'
import { consultarDemo, sessaoDemo } from './demo.js'

const SESSION_KEY = 'sistid-m4-perfil-desenvolvimento'
const OFFLINE_SESSION = 'sistid-m4-sessao-campo'
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const defaults = { perfil: 'pesquisador', user: 'pesquisador-local-01', territorio: 'territorio-001', equipe: 'equipe-teste-01' }
const profiles = {
  pesquisador: 'pesquisador-local-01', tecnico: 'tecnico-local-01',
  lideranca: 'lideranca-local-01', gestor_funai: 'gestor-local-01', administrador: 'administrador-local-01',
}
let context = {}
let bearer = ''
let generation = 0
const read = key => {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null') } catch { return null }
}
export const getContext = () => ({ ...context })
export function iniciarDemo() {
  ++generation
  bearer = ''
  context = { ...sessaoDemo }; const papel = new URLSearchParams(location.search).get("role"); if (Object.hasOwn(profiles, papel) && papel !== context.perfil) { context = { ...context, perfil: papel, user: profiles[papel], nome: profiles[papel] }; if (papel === "administrador") context.territorios = null; }
}

export async function iniciarSessao(token) {
  const version = ++generation
  bearer = typeof token === 'string' ? token : ''
  context = local && !bearer ? { ...defaults, ...read(SESSION_KEY), modo: 'development' } : {}
  try {
    const session = await request('/api/v1/sessao')
    if (version !== generation) return
    context = { ...session, equipe: session.equipe || '', territorio: session.territorio || '' }
    if (context.perfil === 'tecnico') sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
    else sessionStorage.removeItem(OFFLINE_SESSION)
    return getContext()
  } catch (error) {
    const cached = read(OFFLINE_SESSION)
    if (version !== generation) return
    if (!error.status && cached?.perfil === 'tecnico' &&
        ((cached.modo === 'development' && local && !bearer) ||
          (cached.modo !== 'development' && Date.parse(cached.expira_em) > Date.now()))) {
      context = cached
      return getContext()
    }
    context = {}
    if (error.status === 401 || error.status === 403) {
      sessionStorage.removeItem(OFFLINE_SESSION)
      if (token) esquecerAcessoOffline()
    }
    throw error
  }
}
export async function entrarNoCaderno(senha) {
  const versao = ++generation
  const sessao = await recuperarAcessoOffline(senha)
  if (versao !== generation) throw new Error('A sessão mudou. Tente novamente.')
  if (sessao.modo === 'development' && !local) throw new Error('Sessão de teste inválida neste endereço.')
  context = sessao
  sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
  return getContext()
}
export function encerrarSessao() {
  ++generation
  esquecerAcessoOffline()
  context = {}
  bearer = ''
  sessionStorage.removeItem(OFFLINE_SESSION)
}
export function updateContext(changes) {
  if (context.modo !== 'development') return getContext()
  const novo = { ...context, ...changes }
  if (changes.perfil && changes.perfil !== context.perfil) novo.user = profiles[changes.perfil] || context.user
  if (novo.perfil === 'administrador') novo.territorios = null
  else if (novo.territorio) novo.territorios = [novo.territorio]
  else novo.territorios = ['lideranca', 'gestor_funai'].includes(novo.perfil) ? [] : null
  context = novo
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(context))
  if (context.perfil === 'tecnico') sessionStorage.setItem(OFFLINE_SESSION, JSON.stringify(context))
  else sessionStorage.removeItem(OFFLINE_SESSION)
  return getContext()
}

export async function request(path, { method = 'GET', body, responseType = 'json', signal } = {}) {
  if (context.modo === 'demo') return consultarDemo(path, { method, signal, body })
  if (path !== '/api/v1/sessao' && context.modo === 'external' && !bearer) {
    throw new Error('Abra o Módulo 4 pelo portal para sincronizar. Suas coletas continuam no aparelho.')
  }
  let response
  const binary = body instanceof Blob
  try {
    response = await fetch(API_BASE + path, {
      method,
      signal,
      headers: {
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : context.modo === 'development' && local ? {
          'X-Dev-User-Id': context.user,
          'X-Dev-Role': context.perfil,
          'X-Dev-Equipe-Id': context.equipe,
          'X-Dev-Territorio-Id': context.territorio,
        } : {}),
        ...(body === undefined ? {} : { 'Content-Type': binary ? 'application/octet-stream' : 'application/json' }),
      },
      cache: 'no-store',
      ...(body === undefined ? {} : { body: binary ? body : JSON.stringify(body) }),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Sem conexão com o servidor do Módulo 4.')
  }
  if (!response.ok) {
    let details
    try { details = (await response.json()).detail } catch { details = null }
    const message = Array.isArray(details)
      ? details.map(e => `${(e.loc || []).slice(-1).join('')}: ${e.msg}`).join('; ')
      : typeof details === 'string' ? details : response.status >= 500
      ? `Erro no servidor (HTTP ${response.status}); confira o terminal do FastAPI.`
      : `Erro HTTP ${response.status}`
    const error = new Error(message)
    error.status = response.status
    if (response.status === 401 && path !== '/api/v1/sessao' && bearer) {
      window.dispatchEvent(new Event('sistid-sessao-expirada'))
    }
    throw error
  }
  if (response.status === 204) return null
  if (responseType === 'blob') return response.blob()
  return response.json()
}

const p = '/api/v1'
const pathId = id => `${p}/pesquisas/${encodeURIComponent(id)}`
const caminhoResultados = (id, secao, filtros = {}) => {
  const qs = new URLSearchParams()
  for (const [nome, valor] of Object.entries(filtros)) {
    if (valor !== '' && valor != null) qs.set(nome, valor)
  }
  return `${pathId(id)}/resultados/${secao}${qs.size ? `?${qs}` : ''}`
}

export const resultadosAPI = {
  resumo: (id, filtros, signal) => request(caminhoResultados(id, 'resumo', filtros), { signal }),
  equipes: (id, signal) => request(caminhoResultados(id, 'equipes'), { signal }),
  respostas: (id, filtros, signal) => request(caminhoResultados(id, 'respostas', filtros), { signal }),
  variavel: (id, pergunta, filtros, signal) =>
    request(caminhoResultados(id, `variaveis/${encodeURIComponent(pergunta)}`, filtros), { signal }),
  catalogo: signal => request(`${p}/pesquisas/catalogo-resultados`, { signal }),
  exportar: (id, filtros) => request(caminhoResultados(id, 'respostas.csv', filtros), { responseType: 'blob' }),
}

export const pesquisasAPI = {
  listar: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.status && params.status !== 'TODAS') qs.set('status', params.status)
    if (params.busca) qs.set('busca', params.busca)
    if (params.territorio_id) qs.set('territorio_id', params.territorio_id)
    if (params.skip) qs.set('skip', params.skip)
    if (params.limit) qs.set('limit', params.limit)
    const queryStr = qs.toString() ? `?${qs.toString()}` : ''
    return request(`${p}/pesquisas${queryStr}`)
  },
  async listarTodas() {
    const pesquisas = []
    const limit = 100
    for (let skip = 0; ; skip += limit) {
      const pagina = await pesquisasAPI.listar({ skip, limit })
      pesquisas.push(...pagina)
      if (pagina.length < limit) return pesquisas
    }
  },
  obter: id => request(pathId(id)),
  criar: data => request(`${p}/pesquisas`, { method: 'POST', body: data }),
  editar: (id, data) => request(pathId(id), { method: 'PATCH', body: data }),
  duplicar: id => request(`${pathId(id)}/duplicar`, { method: 'POST' }),
  arquivar: id => request(`${pathId(id)}/arquivar`, { method: 'POST' }),
  publicar: id => request(`${pathId(id)}/publicar`, { method: 'POST' }),
  adicionarPergunta: (id, data) => request(`${pathId(id)}/perguntas`, { method: 'POST', body: data }),
  reutilizarPerguntas: (id, perguntas_origem) => request(`${pathId(id)}/perguntas/reutilizar`, {
    method: 'POST', body: { perguntas_origem },
  }),
  editarPergunta: (id, qid, data) => request(`${pathId(id)}/perguntas/${encodeURIComponent(qid)}`, { method: 'PUT', body: data }),
  removerPergunta: (id, qid) => request(`${pathId(id)}/perguntas/${encodeURIComponent(qid)}`, { method: 'DELETE' }),
  ordenarPerguntas: (id, ids) => request(`${pathId(id)}/ordenacao-perguntas`, { method: 'PUT', body: ids }),
  atribuirEquipe: (id, equipe_id) => request(`${pathId(id)}/equipes`, { method: 'POST', body: { equipe_id } }),
  retirarEquipe: (id, eid) => request(`${pathId(id)}/equipes/${encodeURIComponent(eid)}`, { method: 'DELETE' }),
  remover: id => request(pathId(id), { method: 'DELETE' }),
}

export const moduloAPI = {
  resumo: () => request(`${p}/painel/resumo`),
  indicadores: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.dimensao && params.dimensao !== 'TODOS') qs.set('dimensao', params.dimensao)
    if (params.busca) qs.set('busca', params.busca)
    const queryStr = qs.toString() ? `?${qs.toString()}` : ''
    return request(`${p}/indicadores${queryStr}`)
  },
  criarIndicador: d => request(`${p}/indicadores`, { method: 'POST', body: d }),
  editarIndicador: (id, d) => request(`${p}/indicadores/${id}`, { method: 'PATCH', body: d }),
  removerIndicador: id => request(`${p}/indicadores/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  valores: (id, territorio) => request(`${p}/indicadores/${id}/valores${territorio ? '?territorio_id=' + encodeURIComponent(territorio) : ''}`),
  novoValor: (id, d) => request(`${p}/indicadores/${id}/valores`, { method: 'POST', body: d }),
  removerValor: (id, vid) => request(`${p}/indicadores/${encodeURIComponent(id)}/valores/${encodeURIComponent(vid)}`, { method: 'DELETE' }),
  bases: (busca) => request(`${p}/bases${busca ? '?busca=' + encodeURIComponent(busca) : ''}`),
  criarBase: d => request(`${p}/bases`, { method: 'POST', body: d }),
  obterBase: id => request(`${p}/bases/${id}`),
  removerBase: id => request(`${p}/bases/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  versao: (id, n) => request(`${p}/bases/${id}/versoes/${n}`),
  novaVersao: (id, d) => request(`${p}/bases/${id}/versoes`, { method: 'POST', body: d }),
  restaurar: (id, n) => request(`${p}/bases/${id}/restaurar/${n}`, { method: 'POST' }),
  pesquisasCampo: () => request(`${p}/campo/pesquisas`),
  minhasColetas: () => request(`${p}/campo/coletas`),
  enviarColeta: d => request(`${p}/campo/coletas`, { method: 'POST', body: d }),
  comunitarios: (status) => request(`${p}/comunitarios${status && status !== 'TODOS' ? '?status=' + encodeURIComponent(status) : ''}`),
  validar: (id, d) => request(`${p}/comunitarios/${id}/validar`, { method: 'POST', body: d }),
  conflito: (id, d) => request(`${p}/comunitarios/${id}/conflito`, { method: 'POST', body: d }),
  resolver: (id, d) => request(`${p}/comunitarios/${id}/conflito/resolver`, { method: 'POST', body: d }),
  dadosIntegracao: () => request(`${p}/integracao/dados`),
  fontes: () => request(`${p}/fontes-oficiais`),
  criarFonte: d => request(`${p}/fontes-oficiais`, { method: 'POST', body: d }),
  editarFonte: (id, d) => request(`${p}/fontes-oficiais/${id}`, { method: 'PATCH', body: d }),
  removerFonte: id => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  carregarFontesPadrao: () => request(`${p}/fontes-oficiais/carregar-padrao`, { method: 'POST' }),
  testarFonte: id => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}/testar-conexao`, { method: 'POST' }),
  dadosAmostraFonte: (id, territorio) => request(`${p}/fontes-oficiais/${encodeURIComponent(id)}/dados-amostra${territorio ? '?territorio_id=' + encodeURIComponent(territorio) : ''}`),
  sincronizarFonteIndicador: (id, territorio, indicadorIdAlvo) =>
    request(
      `${p}/fontes-oficiais/${encodeURIComponent(id)}/sincronizar-indicador?territorio_id=${encodeURIComponent(territorio || 'TI-YANOMAMI')}${indicadorIdAlvo ? '&indicador_id_alvo=' + encodeURIComponent(indicadorIdAlvo) : ''}`,
      { method: 'POST' }
    ),
}
