import { html, view } from '../../view.js'
import { Status } from '../common/Status.js'
import { Field } from '../common/Common.js'
import { getContext } from '../../api.js'

const pesquisaVazia = () => ({
  titulo: '',
  objetivo: '',
  descricao: '',
  territorio_id: getContext().territorio || '',
  responsavel_id: getContext().user || '',
  data_inicio: '',
  data_fim: '',
})

export function PesquisaForm({ pesquisa, onSave, onCancel, onDirty, busy, saveError }) {
  const [form, setForm] = this.state('form', pesquisa || pesquisaVazia())
  const [adicionais, setAdicionais] = this.state('adicionais', (pesquisa?.territorios || []).join('\n'))
  const [erros, setErros] = this.state('erros', {})
  const initial = pesquisa || pesquisaVazia()
  const dirty = Object.keys(pesquisaVazia()).some(key => form[key] !== initial[key]) ||
    adicionais !== (pesquisa?.territorios || []).join('\n')
  this.effect('formDirty', () => { onDirty(dirty); return () => onDirty(false) }, [dirty])
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }))
  const dateError = form.data_inicio && form.data_fim && form.data_fim < form.data_inicio
  const mensagem = (key) => key === 'data_fim' && dateError
    ? 'A data de término deve ser igual ou posterior à data de início.'
    : erros[key]
  const campo = (key) => ({ error: mensagem(key), errorId: 'pesquisa-erro-' + key })
  const controle = (key) => ({
    'aria-invalid': mensagem(key) ? 'true' : null,
    'aria-describedby': mensagem(key) ? campo(key).errorId : null,
    onInvalid: (event) => setErros(old => ({ ...old, [key]: event.currentTarget.validationMessage })),
    onChange: (event) => {
      set(key, event.target.value)
      if (erros[key]) setErros(old => ({ ...old, [key]: event.target.validationMessage }))
    },
  })

  const submit = (e) => {
    e.preventDefault()
    if (form.data_fim < form.data_inicio) return
    onSave({
      titulo: form.titulo.trim(),
      objetivo: form.objetivo.trim(),
      descricao: form.descricao?.trim() || null,
      territorio_id: form.territorio_id.trim(),
      territorios: [...new Set(adicionais.split(/[,\n]/).map(t => t.trim()).filter(t => t && t !== form.territorio_id.trim()))],
      responsavel_id: form.responsavel_id.trim(),
      data_inicio: form.data_inicio,
      data_fim: form.data_fim,
    })
  }

  return html`<section class="panel form-panel">
      <div class="panel-header">
        <div>
          <h2>Dados da pesquisa</h2>
          <p>
            ${
              pesquisa
                ? 'Atualize os dados desta pesquisa em rascunho.'
                : 'Preencha os dados gerais. A pesquisa será salva como rascunho.'
            }
          </p>
        </div>
        ${view(Status, { status: pesquisa?.status || 'RASCUNHO' })}
      </div>
      <form onSubmit="${submit}" class="form-fields">
        <fieldset class="form-grid sistid-fieldset">
          <legend>Identificação e abrangência</legend>
          ${view(Field, {
            label: 'Título da pesquisa',
            ...campo('titulo'),
            required: true,
            children: html`
            <input
              required
              maxlength="${180}"
              minlength="${3}"
              value="${form.titulo}"
              data-bind-validacao="${controle('titulo')}"
              placeholder="Ex.: Diagnóstico socioambiental"
            >
          `,
          })}
          ${view(Field, {
            label: 'Pesquisador responsável',
            ...campo('responsavel_id'),
            required: true,
            hint: 'Identificador do responsável no SISTID.',
            children: html`
            <input
              required
              value="${form.responsavel_id}"
              data-bind-validacao="${controle('responsavel_id')}"
              maxlength="${100}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Território relacionado',
            ...campo('territorio_id'),
            required: true,
            hint: 'Informe o identificador do território principal.',
            children: html`
            <input
              required
              value="${form.territorio_id}"
              data-bind-validacao="${controle('territorio_id')}"
              placeholder="Ex.: territorio-001"
              maxlength="${100}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Outros territórios',
            hint: 'Um identificador por linha, se a pesquisa abranger outros territórios.',
            children: html`<textarea rows="2" value="${adicionais}" onChange="${e => setAdicionais(e.target.value)}"></textarea>`,
          })}
        </fieldset>
        <fieldset class="form-grid sistid-fieldset">
          <legend>Período e situação</legend>
          ${view(Field, {
            label: 'Data de início',
            ...campo('data_inicio'),
            required: true,
            children: html`
            <input
              required
              type="date"
              value="${form.data_inicio}"
              data-bind-validacao="${controle('data_inicio')}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Data de término',
            ...campo('data_fim'),
            required: true,
            children: html`
            <input
              required
              type="date"
              min="${form.data_inicio || undefined}"
              value="${form.data_fim}"
              data-bind-validacao="${controle('data_fim')}"
            >
          `,
          })}
          ${view(Field, {
            label: 'Situação',
            children: html`<input value="Rascunho" readonly aria-label="Situação inicial da pesquisa" class="readonly-input">`,
          })}
        </fieldset>
        <fieldset class="sistid-fieldset form-fields">
          <legend>Objetivo e observações</legend>
        ${view(Field, {
          label: 'Descrição / objetivo',
          ...campo('objetivo'),
          required: true,
          children: html`
          <textarea
            required
            rows="${3}"
            minlength="${5}"
            maxlength="${5000}"
            value="${form.objetivo}"
            data-bind-validacao="${controle('objetivo')}"
            placeholder="Descreva a finalidade da pesquisa"
          ></textarea>
        `,
        })}
        ${view(Field, {
          label: 'Observações complementares',
          hint: 'Opcional',
          children: html`
          <textarea
            rows="${3}"
            maxlength="${5000}"
            value="${form.descricao || ''}"
            onChange="${(e) => set('descricao', e.target.value)}"
            placeholder="Informações adicionais sobre a pesquisa"
          ></textarea>
        `,
        })}
        </fieldset>
        ${saveError && html`<p class="input-error" role="alert">${saveError}</p>`}
        <div class="form-actions">
          <button type="button" class="btn secondary" onClick="${onCancel}">
            Cancelar
          </button>
          <button class="btn primary" disabled="${busy || Boolean(dateError)}">
            ${busy ? 'Salvando...' : 'Salvar pesquisa'}
          </button>
        </div>
      </form>
    </section>`
}
