// Os valores interpolados são aplicados pelo DOM. Somente o texto literal do
// template é interpretado como HTML.
const templates = new WeakMap()
const bindings = new WeakMap()
const token = (index) => '__sistid_slot_' + index + '__'
const slots = /__sistid_slot_(\d+)__/g

export const html = (strings, ...values) => ({ strings, values })
export const view = (render, props = {}) => ({ render, props })

function bind(element, name, value) {
  const data = bindings.get(element)
  if (name.startsWith('data-bind-')) {
    for (const [attr, item] of Object.entries(value)) bind(element, attr.toLowerCase(), item)
  } else if (name.startsWith('on')) {
    if (typeof value === 'function') {
      const event =
        name === 'onchange' &&
        element.matches('textarea, input:not([type=file]):not([type=checkbox]):not([type=radio])')
          ? 'input'
          : name.slice(2)
      data.events.set(event, value)
      element.addEventListener(event, value)
    }
  } else if (name === 'key') {
    data.key = value
  } else if (name === 'value' && element.matches('input, select, textarea')) {
    data.value = value == null ? '' : String(value)
  } else if (name === 'checked') {
    element.checked = Boolean(value)
  } else if (name === 'style' && value && typeof value === 'object') {
    for (const [property, item] of Object.entries(value)) {
      const cssName = property.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())
      const unitless = [
        'flex',
        'flex-grow',
        'flex-shrink',
        'font-weight',
        'line-height',
        'opacity',
        'order',
        'z-index',
      ]
      element.style.setProperty(
        cssName,
        typeof item === 'number' && item !== 0 && !unitless.includes(cssName) ? item + 'px' : item,
      )
    }
  } else if (value != null && (typeof value !== 'boolean' || name.startsWith('aria-') || value)) {
    if (
      name === 'href' &&
      /^\s*(javascript|data|vbscript):/i.test(String(value).replace(/[\t\n\r]/g, ''))
    )
      return
    element.setAttribute(name, typeof value === 'boolean' && !name.startsWith('aria-') ? '' : value)
  }
}

function templateFor(strings) {
  if (!templates.has(strings)) {
    const template = document.createElement('template')
    let markup = ''
    let inTag = false
    let quote = ''
    for (const [index, part] of strings.entries()) {
      markup += part
      for (const [character] of part.matchAll(/<\/?[a-zA-Z]|['">]/g)) {
        if (quote) {
          if (character === quote) quote = ''
        } else if (character.startsWith('<')) {
          inTag = true
        } else if (character === '>') {
          inTag = false
        } else if (inTag) {
          quote = character
        }
      }
      if (index < strings.length - 1) {
        // Comentários conservam a posição do marcador dentro de tabelas.
        markup += inTag ? token(index) : '<!--' + token(index) + '-->'
      }
    }
    template.innerHTML = markup
    templates.set(strings, template)
  }
  return templates.get(strings)
}

function build(value, mount, path) {
  if (value == null || typeof value === 'boolean') return ''
  if (Array.isArray(value))
    return value.map((item, index) => build(item, mount, path + '/' + index))
  if (value.render) {
    const name = value.render.name
    const id = path + '/' + JSON.stringify([name, value.props.key])
    const instance = mount.instances.get(id) ?? new ViewState(mount.schedule)
    mount.instances.set(id, instance)
    mount.active.add(id)
    return build(value.render.call(instance, value.props), mount, id)
  }
  if (!value.strings) return String(value)

  const content = templateFor(value.strings).content.cloneNode(true)
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  for (const [index, node] of nodes.entries()) {
    if (node.nodeType === Node.COMMENT_NODE) {
      const [, slot] = node.data.split(slots)
      if (slot !== undefined) {
        const child = build(value.values[Number(slot)], mount, path + '/' + slot)
        node.replaceWith(...[child].flat(Infinity))
      }
      continue
    }
    const data = { template: value.strings, index, events: new Map() }
    bindings.set(node, data)
    for (const attr of [...node.attributes]) {
      const parts = attr.value.split(slots)
      if (parts.length === 1) continue
      node.removeAttributeNode(attr)
      bind(node, attr.name, value.values[Number(parts[1])])
    }
  }
  for (const node of nodes.reverse()) {
    const data = bindings.get(node)
    if (data?.value !== undefined) node.value = data.value
  }
  return content
}

function sameNode(current, next) {
  if (!current || current.nodeType !== next.nodeType) return false
  if (current.nodeType !== Node.ELEMENT_NODE) return true
  const before = bindings.get(current)
  const after = bindings.get(next)
  return (
    before?.template === after?.template &&
    before?.index === after?.index &&
    before?.key === after?.key &&
    current.localName === next.localName
  )
}

function patchNode(current, next) {
  if (current.nodeType !== Node.ELEMENT_NODE) {
    if (current.data !== next.data) current.data = next.data
    return
  }
  const before = bindings.get(current)
  const after = bindings.get(next)
  for (const [event, handler] of before.events) current.removeEventListener(event, handler)
  for (const [event, handler] of after.events) current.addEventListener(event, handler)
  bindings.set(current, after)

  for (const attr of [...current.attributes]) {
    // Preserva a abertura de detalhes controlados pelo próprio navegador.
    if (
      !next.hasAttribute(attr.name) &&
      !(current.localName === 'details' && attr.name === 'open')
    ) {
      current.removeAttributeNode(attr)
    }
  }
  for (const attr of next.attributes) {
    if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value)
  }

  patchChildren(current, next)
  if (after.value !== undefined && current.value !== after.value) current.value = after.value
  if (current.localName === 'input' && current.checked !== next.checked)
    current.checked = next.checked
}

function patchChildren(parent, incoming) {
  let current = parent.firstChild
  for (const next of [...incoming.childNodes]) {
    const key = bindings.get(next)?.key
    if (key != null && !sameNode(current, next)) {
      let match = current
      while (match && !sameNode(match, next)) match = match.nextSibling
      if (match) {
        parent.insertBefore(match, current)
        current = match
      }
    }
    if (sameNode(current, next)) {
      patchNode(current, next)
      current = current.nextSibling
    } else {
      parent.insertBefore(next, current)
    }
  }
  while (current) {
    const obsolete = current
    current = current.nextSibling
    obsolete.remove()
  }
}

const changed = (previous, next) =>
  !previous ||
  previous.length !== next.length ||
  next.some((item, index) => !Object.is(item, previous[index]))

class ViewState {
  values = new Map()
  effects = new Map()
  cache = new Map()
  active = true

  constructor(schedule) {
    this.schedule = schedule
  }

  state(name, initial) {
    if (!this.values.has(name)) {
      this.values.set(name, typeof initial === 'function' ? initial() : initial)
    }
    return [
      this.values.get(name),
      (update) => {
        if (!this.active) return
        const current = this.values.get(name)
        const next = typeof update === 'function' ? update(current) : update
        if (Object.is(current, next)) return
        this.values.set(name, next)
        this.schedule()
      },
    ]
  }

  memo(name, create, inputs) {
    if (changed(this.cache.get(name)?.inputs, inputs)) {
      this.cache.set(name, { inputs, value: create() })
    }
    return this.cache.get(name).value
  }

  effect(name, run, inputs = []) {
    const previous = this.effects.get(name)
    if (changed(previous?.inputs, inputs)) {
      this.effects.set(name, { inputs, run, cleanup: previous?.cleanup })
    }
  }

  commit() {
    for (const effect of this.effects.values()) {
      if (!effect.run) continue
      effect.cleanup?.()
      effect.cleanup = effect.run()
      effect.run = null
    }
  }

  dispose() {
    this.active = false
    for (const effect of this.effects.values()) effect.cleanup?.()
  }
}

export function mount(root, render) {
  let scheduled = false
  const context = {
    instances: new Map(),
    active: new Set(),
    schedule() {
      if (scheduled) return
      scheduled = true
      queueMicrotask(update)
    },
  }
  function update() {
    scheduled = false
    context.active.clear()
    patchChildren(root, build(view(render), context, ''))
    for (const [key, instance] of context.instances) {
      if (context.active.has(key)) instance.commit()
      else {
        instance.dispose()
        context.instances.delete(key)
      }
    }
  }
  update()
}
