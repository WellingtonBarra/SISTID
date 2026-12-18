import { html } from './view.js'
import { esquecerAcessoOffline, prepararAcessoOffline, temAcessoOffline } from './acesso-offline.js'
import { getContext } from './api.js'

export function AcessoCampo() {
  const ctx = getContext()
  const [salvo, setSalvo] = this.state('salvo', temAcessoOffline)
  const [mensagem, informar] = this.state('mensagem', '')
  const [ocupado, aguardar] = this.state('ocupado', false)
  if (ctx.perfil !== 'tecnico' || (ctx.modo !== 'development' && !ctx.expira_em)) return null
  const salvar = async e => {
    e.preventDefault()
    const campo = e.currentTarget.elements.senha
    aguardar(true)
    try {
      if (!navigator.serviceWorker?.controller) {
        throw new Error('Aguarde o download do aplicativo com conexão. Se necessário, recarregue a página.')
      }
      await prepararAcessoOffline(ctx, campo.value)
      const persistente = await navigator.storage?.persist?.().catch(() => false)
      campo.value = ''
      setSalvo(true)
      informar('Acesso preparado. Use essa senha para reabrir o caderno sem rede neste aparelho.' +
        (persistente === false ? ' Este navegador pode apagar os dados locais quando faltar espaço.' : ''))
    } catch (err) { informar(err.message) }
    finally { aguardar(false) }
  }
  return html`<details class="offline-settings">
    <summary>Acesso ao caderno sem internet</summary>
    <p>Para reabrir o aplicativo depois de fechar o navegador, defina uma senha para este aparelho.</p>
    ${ctx.expira_em && html`<p>Autorização válida até ${new Date(ctx.expira_em).toLocaleString('pt-BR')}.</p>`}
    <form class="offline-unlock" onSubmit="${salvar}">
      <label>Senha do caderno (8 ou mais caracteres)<input name="senha" type="password" required minlength="8" autocomplete="new-password"></label>
      <button class="btn secondary" disabled="${ocupado}">${salvo ? 'Atualizar senha' : 'Preparar acesso offline'}</button>
      ${salvo && html`<button type="button" class="text-action" onClick="${() => { esquecerAcessoOffline(); setSalvo(false); informar('Acesso offline desativado para a próxima abertura do navegador.') }}">Desativar neste aparelho</button>`}
    </form>
    ${mensagem && html`<p role="status">${mensagem}</p>`}
  </details>`
}
