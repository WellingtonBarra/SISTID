import { html, view } from '../../view.js'
import { Field } from '../common/Common.js'
import { moduloAPI } from '../../api.js'

export const tipos = [
  ['TEXTO', 'Texto'],
  ['NUMERO', 'Número'],
  ['ESCOLHA', 'Escolha'],
  ['DATA', 'Data'],
  ['LOCALIZACAO', 'Localização'],
  ['FOTO', 'Foto'],
  ['AUDIO', 'Áudio'],
]

export const nomeTipo = (tipo) => tipos.find((t) => t[0] === tipo)?.[1] || tipo

export function PerguntaEditor({ pergunta, busy, onSave, onCancel }) {
  const [tipo, setTipo] = this.state('tipo', pergunta?.tipo || 'TEXTO')
  const [regras, setRegras] = this.state('regras', pergunta?.regras || {})
  const [bases, setBases] = this.state('bases', [])
  const [aviso, setAviso] = this.state('aviso', '')
  const [lendoAudio, setLendoAudio] = this.state('lendoAudio', false)
  this.effect('bases', () => {
    moduloAPI.bases().then(lista => setBases(lista.filter(b => b.origem.toLowerCase().startsWith('oficial')))).catch(e => setAviso(e.message))
  }, [])
  const regra = (campo, valor) => setRegras(old => ({ ...old, [campo]: valor }))
  const limite = (campo, titulo, min, passo = 'any') => html`<label class="mod-field">${titulo}
    <input type="number" min="${min}" step="${passo}" value="${regras[campo] ?? ''}" onChange="${e => regra(campo, e.target.value === '' ? null : Number(e.target.value))}"></label>`
  const audioIdioma = (idioma) => html`<label class="mod-field">Áudio da pergunta em ${idioma} (até 1 MB)
    <input type="file" accept="audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/webm" onChange="${e => {
      const f = e.target.files[0]
      if (!f) return
      if (f.size > 1024 * 1024) return setAviso('Selecione uma gravação de até 1 MB.')
      const leitor = new FileReader()
      setLendoAudio(true)
      leitor.onload = () => {
        setRegras(old => ({...old, audios:{...old.audios, [idioma]:leitor.result}}))
        setLendoAudio(false); setAviso('')
      }
      leitor.onerror = () => { setLendoAudio(false); setAviso('Não foi possível ler a gravação.') }
      leitor.readAsDataURL(f)
    }}"></label>
    ${regras.audios?.[idioma] && html`<audio controls src="${regras.audios[idioma]}"></audio><button type="button" class="btn secondary small" onClick="${() => {
      const audios = {...regras.audios}; delete audios[idioma]; regra('audios', audios)
    }}">Remover gravação</button>`}`
  const [enunciado, setEnunciado] = this.state('enunciado', pergunta?.enunciados?.['pt-BR'] || '')
  const [obrigatoria, setObrigatoria] = this.state('obrigatoria', pergunta?.obrigatoria ?? true)
  const [opcoes, setOpcoes] = this.state('opcoes', (pergunta?.opcoes || []).join('\n'))
  const [traducoes, setTraducoes] = this.state(
    'traducoes',
    Object.entries(pergunta?.enunciados || {})
      .filter(([idioma]) => idioma !== 'pt-BR')
      .map(([idioma, texto]) => ({ idioma, texto })),
  )

  const traducoesInvalidas =
    traducoes.some((t) => !t.idioma.trim() || !t.texto.trim() || t.idioma.trim() === 'pt-BR') ||
    new Set(traducoes.map((t) => t.idioma.trim())).size !== traducoes.length

  const editarTraducao = (idx, key, value) =>
    setTraducoes((prev) => prev.map((t, i) => (i === idx ? { ...t, [key]: value } : t)))

  const salvar = (e) => {
    e.preventDefault()
    const alternativas =
      tipo === 'ESCOLHA'
        ? opcoes
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean)
        : []
    if ((tipo === 'ESCOLHA' && alternativas.length < 2) || traducoesInvalidas) return
    const enunciados = { 'pt-BR': enunciado.trim() }
    traducoes.forEach(({ idioma, texto }) => {
      enunciados[idioma.trim()] = texto.trim()
    })
    const audios = Object.fromEntries(Object.entries(regras.audios || {}).filter(([id]) => Object.hasOwn(enunciados, id)))
    const comuns = {audios, base_oficial_id:regras.base_oficial_id || null, coluna_oficial:regras.base_oficial_id ? regras.coluna_oficial : null}
    const campos = {NUMERO:['minimo','maximo','unidade'], TEXTO:['tamanho_maximo'], ESCOLHA:['multipla'], LOCALIZACAO:['precisao_metros']}
    for (const campo of campos[tipo] || []) if (regras[campo] != null) comuns[campo] = regras[campo]
    onSave({ tipo, enunciados, obrigatoria, opcoes: alternativas, regras:comuns })
  }

  const alternativesInvalid =
    tipo === 'ESCOLHA' && opcoes.split('\n').filter((x) => x.trim()).length < 2

  return html`<form onSubmit="${salvar}" class="question-editor">
      <h3>${pergunta ? 'Editar pergunta' : 'Nova pergunta'}</h3>
      <div class="form-grid">
        ${view(Field, {
          label: 'Tipo de resposta',
          required: true,
          children: html`
          <select value="${tipo}" onChange="${(e) => setTipo(e.target.value)}">
            ${tipos.map(
              ([value, label]) =>
                html`<option key="${value}" value="${value}">
                ${label}
              </option>`,
            )}
          </select>
        `,
        })}
        ${view(Field, {
          label: 'Obrigatória',
          children: html`
          <span class="checkbox-line">
            <input
              type="checkbox"
              checked="${obrigatoria}"
              onChange="${(e) => setObrigatoria(e.target.checked)}"
            >${' '}
            Exigir resposta
          </span>
        `,
        })}
      </div>
      ${view(Field, {
        label: 'Enunciado (português)',
        required: true,
        children: html`
        <textarea
          rows="${2}"
          required
          value="${enunciado}"
          onChange="${(e) => setEnunciado(e.target.value)}"
          placeholder="Digite a pergunta"
        ></textarea>
      `,
      })}
      <div class="translations-box">
        ${audioIdioma('pt-BR')}
        <div class="translations-heading">
          <div>
            <h4>Enunciados em outros idiomas (opcional)</h4>
            <p>
              Informe somente traduções revisadas. O código do idioma deve ser informado por quem
              conhece a língua da comunidade.
            </p>
          </div>
          <button
            type="button"
            class="btn secondary small"
            disabled="${busy || traducoes.length >= 5}"
            onClick="${() => setTraducoes((old) => [...old, { idioma: '', texto: '' }])}"
          >
            + Adicionar idioma
          </button>
        </div>
        ${traducoes.map(
          (t, idx) =>
            html`<div class="translation-row" key="${idx}">
            ${view(Field, {
              label: 'Código do idioma',
              children: html`
              <input
                value="${t.idioma}"
                maxlength="${20}"
                placeholder="Ex.: en"
                onChange="${(e) => editarTraducao(idx, 'idioma', e.target.value)}"
              >
            `,
            })}
            ${view(Field, {
              label: 'Tradução da pergunta',
              children: html`
              <textarea
                rows="${2}"
                value="${t.texto}"
                placeholder="Digite o enunciado traduzido"
                onChange="${(e) => editarTraducao(idx, 'texto', e.target.value)}"
              ></textarea>
            `,
            })}
            ${t.idioma.trim() && audioIdioma(t.idioma.trim())}
            <button
              type="button"
              aria-label="${`Remover idioma ${idx + 1}`}"
              title="Remover tradução"
              class="btn ghost small translation-remove"
              onClick="${() => setTraducoes((old) => old.filter((_, i) => i !== idx))}"
            >
              Remover
            </button>
          </div>`,
        )}
        ${
          traducoesInvalidas &&
          html`<p class="input-error">
            Preencha código e tradução, sem repetir idiomas ou utilizar pt-BR novamente.
          </p>`
        }
      </div>
      ${
        tipo === 'ESCOLHA' &&
        view(Field, {
          label: 'Alternativas',
          required: true,
          hint: 'Uma alternativa por linha; informe no mínimo duas.',
          children: html`
          <textarea
            rows="${4}"
            required
            value="${opcoes}"
            onChange="${(e) => setOpcoes(e.target.value)}"
            placeholder="${'Sim\nNão\nNão informado'}"
          ></textarea>
        `,
        })
      }
      ${
        alternativesInvalid &&
        html`<p class="input-error">Informe ao menos duas alternativas para este tipo.</p>`
      }
      <div class="form-actions">
        ${aviso && html`<p role="alert">${aviso}</p>`}
      </div>
      <div class="form-grid">
        ${tipo === 'NUMERO' && html`${limite('minimo','Valor mínimo')}${limite('maximo','Valor máximo')}
          <label class="mod-field">Unidade de medida<input maxlength="32" value="${regras.unidade || ''}" onChange="${e => regra('unidade', e.target.value.trim() || null)}"></label>`}
        ${tipo === 'TEXTO' && limite('tamanho_maximo', 'Limite de caracteres', 1, 1)}
        ${tipo === 'LOCALIZACAO' && limite('precisao_metros', 'Margem de erro máxima do GPS (metros)', 0.01)}
        ${tipo === 'ESCOLHA' && html`<label><input type="checkbox" checked="${regras.multipla}" onChange="${e => regra('multipla',e.target.checked)}"> Permitir várias alternativas</label>`}
        ${(bases.length > 0 || regras.base_oficial_id) && html`<label class="mod-field">Base oficial para comparação
          <select value="${regras.base_oficial_id || ''}" onChange="${e => regra('base_oficial_id',e.target.value || null)}">
            <option value="">Sem comparação</option>${bases.map(b => html`<option value="${b.id}">${b.nome}</option>`)}</select></label>`}
        ${regras.base_oficial_id && html`<label class="mod-field">Coluna do valor oficial<input required maxlength="120" value="${regras.coluna_oficial || ''}" onChange="${e => regra('coluna_oficial', e.target.value)}"></label>`}
      </div>
      <div class="form-actions">
        <button type="button" class="btn ghost" onClick="${onCancel}">
          Cancelar
        </button>
        <button
          disabled="${busy || lendoAudio || alternativesInvalid || traducoesInvalidas || !enunciado.trim()}"
          class="btn primary"
        >
          ${busy ? 'Salvando...' : 'Salvar pergunta'}
        </button>
      </div>
    </form>`
}
