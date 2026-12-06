let abertura
const versaoLida = Symbol('versaoLida')
function requisicao(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
function abrir() {
  if (!abertura) {
    const req = indexedDB.open('sistid-m4-campo', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('chaves')
      req.result.createObjectStore('registros', {keyPath: ['escopo', 'id']}).createIndex('escopo', 'escopo')
    }
    abertura = requisicao(req).catch(erro => { abertura = null; throw erro })
  }
  return abertura
}
function gravar(db, tabela, executar) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(tabela, 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('O armazenamento não confirmou a gravação.'))
    executar(tx.objectStore(tabela))
  })
}
async function chaveLocal(db, escopo) {
  const ler = () => requisicao(db.transaction('chaves').objectStore('chaves').get(escopo))
  const existente = await ler()
  if (existente) return existente
  const chave = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt','decrypt'])
  try {
    await gravar(db, 'chaves', store => store.add(chave, escopo))
    return chave
  } catch (erro) {
    const concorrente = await ler()
    if (concorrente) return concorrente
    throw erro
  }
}
export const escopoCampo = ctx => JSON.stringify([ctx.modo || 'development', ctx.user, ctx.equipe, ctx.territorio, ctx.perfil,
  [...(ctx.territorios || [])].sort(), [...(ctx.sensibilidades || [])].sort()])
export async function abrirCaderno(ctx) {
  const escopo = escopoCampo(ctx)
  const db = await abrir()
  const chave = await chaveLocal(db, escopo)
  const encoder = new TextEncoder()
  const algoritmo = (id, iv) => ({name:'AES-GCM', iv, additionalData:encoder.encode(JSON.stringify([escopo, id]))})
  const decifrar = async row => {
    const valor = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(algoritmo(row.id, row.iv), chave, row.conteudo)))
    if (valor && typeof valor === 'object') Object.defineProperty(valor, versaoLida, {value:row.iv.join('.')})
    return valor
  }
  const modificar = (id, original, executar) => gravar(db, 'registros', store => {
    if (!original) return executar(store)
    const leitura = store.get([escopo, id])
    leitura.onsuccess = () => {
      if (leitura.result?.iv.join('.') === original[versaoLida]) executar(store)
    }
  })
  const salvar = async (id, valor, original) => {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const conteudo = await crypto.subtle.encrypt(algoritmo(id, iv), chave, encoder.encode(JSON.stringify(valor)))
    await modificar(id, original, store => store.put({escopo, id, iv, conteudo}))
  }
  const ler = async id => {
    const row = await requisicao(db.transaction('registros').objectStore('registros').get([escopo,id]))
    return row && decifrar(row)
  }
  const listar = async prefixo => {
    const range = IDBKeyRange.bound([escopo, prefixo], [escopo, prefixo+'\uffff'])
    const rows = await requisicao(db.transaction('registros').objectStore('registros').getAll(range))
    return Promise.all(rows.map(decifrar))
  }
  const remover = (id, original) => modificar(id, original, store => store.delete([escopo, id]))
  if ((ctx.modo || 'development') === 'development') {
    const oldKey = 'sistid_m4_demo_pendentes_' + ctx.user
    const pendentes = JSON.parse(localStorage.getItem(oldKey) || '[]')
    // Uma fila antiga é por usuário. Migre apenas a equipe atribuída ao contexto atual.
    for (const item of pendentes.filter(item => item.equipe_id === ctx.equipe)) {
      const id = 'registro:' + item.client_uuid
      if (!await ler(id)) await salvar(id, {...item, etapa:'pendente', coletada_em:item.data_local})
    }
    if (pendentes.some(item => item.equipe_id === ctx.equipe)) {
      localStorage.setItem(oldKey, JSON.stringify(pendentes.filter(item => item.equipe_id !== ctx.equipe)))
    }
  }
  return {salvar, ler, listar, remover}
}
