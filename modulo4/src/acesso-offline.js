const key = 'sistid-m4-acesso-offline-v1'
const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))

async function chave(senha, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
export const temAcessoOffline = () => localStorage.getItem(key) !== null
export const esquecerAcessoOffline = () => localStorage.removeItem(key)

export async function prepararAcessoOffline(sessao, senha) {
  if (sessao.perfil !== 'tecnico' || !sessao.user || senha.length < 8) throw new Error('Use uma senha de pelo menos 8 caracteres.')
  if (sessao.modo !== 'development' && !(Date.parse(sessao.expira_em) > Date.now())) {
    throw new Error('O portal precisa autorizar o período de trabalho sem conexão.')
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const segredo = await chave(senha, salt)
  const cifra = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, segredo, new TextEncoder().encode(JSON.stringify(sessao)))
  localStorage.setItem(key, JSON.stringify({salt: encode(salt), iv: encode(iv), dados: encode(cifra)}))
}
export async function recuperarAcessoOffline(senha) {
  let sessao
  try {
    const passe = JSON.parse(localStorage.getItem(key))
    const segredo = await chave(senha, decode(passe.salt))
    const dados = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(passe.iv) }, segredo, decode(passe.dados))
    sessao = JSON.parse(new TextDecoder().decode(dados))
  } catch { throw new Error('Não foi possível abrir o caderno com essa senha.') }
  if (sessao.perfil !== 'tecnico' || (sessao.modo !== 'development' && !(Date.parse(sessao.expira_em) > Date.now()))) {
    esquecerAcessoOffline()
    throw new Error('O período de trabalho sem conexão terminou. Entre novamente pelo portal.')
  }
  return sessao
}
