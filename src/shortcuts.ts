import { icon, isSvg, letters, paint } from './brand'
import { book, prefs, save } from './preferences'
import { address, defaults, standard, type Binding, type Entry, type Site } from './routes'

const root = document.querySelector<HTMLElement>('#shortcuts')!
const dialog = root.closest('dialog')!
const library = root.querySelector<HTMLElement>('.library')!
const order = root.querySelector<HTMLElement>('#order')!
const sequence = root.querySelector('#sequence')!
const position = root.querySelector<HTMLTemplateElement>('#position')!.content
const destination = root.querySelector<HTMLSelectElement>('#destination')!
const choice = root.querySelector<HTMLTemplateElement>('#choice')!.content
const count = root.querySelector('#orderCount')!
const resetOrder = root.querySelector<HTMLButtonElement>('#resetOrder')!
const restore = root.querySelector<HTMLSelectElement>('#restore')!
const add = root.querySelector<HTMLButtonElement>('#new')!
const filter = root.querySelector<HTMLInputElement>('#filter')!
const pinned = root.querySelector<HTMLButtonElement>('#pinned')!
const list = root.querySelector('#list')!
const empty = list.querySelector('span')!
const row = root.querySelector<HTMLTemplateElement>('#row')!.content
const form = root.querySelector('form')!
const pin = form.querySelector<HTMLButtonElement>('#pin')!
const remove = form.querySelector<HTMLButtonElement>('#remove')!
const toggle = form.querySelector<HTMLButtonElement>('#toggle')!
const resetSite = form.querySelector<HTMLButtonElement>('#resetSite')!
const status = form.querySelector('p')!
const preview = form.querySelector<HTMLElement>('#preview')!
const wave = preview.querySelector('.wave')!
const alias = form.querySelector<HTMLInputElement>('#alias')!
const group = form.querySelector('select')!
const key = form.querySelector<HTMLInputElement>('[name=key]')!
const title = form.querySelector<HTMLInputElement>('[name=title]')!
const url = form.querySelector<HTMLInputElement>('[name=url]')!
const search = form.querySelector<HTMLInputElement>('[name=search]')!
const tone = form.elements.namedItem('tone') as RadioNodeList
const pattern = form.elements.namedItem('pattern') as RadioNodeList
const color = form.querySelector<HTMLButtonElement>('#shortcut')!
const mark = form.querySelector<HTMLInputElement>('#mark')!
const file = form.querySelector<HTMLInputElement>('#image')!
const upload = form.querySelector<HTMLButtonElement>('#upload')!
const reset = form.querySelector<HTMLButtonElement>('#defaultIcon')!
let category = ''
let editing: Entry | undefined
let original = ''
let artwork = ''
let aliases: string[] = []

function type(site: Entry) {
  if (site.ai) return 'ai'
  if (site.engine) return 'engine'
  return site.search ? 'site' : 'app'
}

function describe(item: HTMLElement, site: Entry) {
  item.style.setProperty('--brand', site.color ?? 'var(--neutral)')
  item.querySelector('.badge')!.append(icon(site))
  item.querySelector('span + span')!.textContent = site.name
  item.querySelector('kbd')!.textContent = site.key
}

function conflict(name: string, id?: string) {
  return [...book.ids.values()].some(site => site.id !== id && site.names.includes(name))
}

function reorder(items: string[]) {
  save({ order: items })
  arrange()
}

// Move a destination and focus its button so it can move again.
function move(id: string, target: string) {
  const items = [...book.order]
  const from = items.indexOf(id)
  const to = items.indexOf(target)
  items.splice(from, 1)
  items.splice(to, 0, id)
  reorder(items)
  const [up, down] = sequence.querySelectorAll<HTMLButtonElement>('[data-id="' + id + '"] button')
  if (down.disabled || (to < from && !up.disabled)) up.focus()
  else down.focus()
}

function arrange() {
  const { cycle } = book
  const available = book.all.filter(site => (site.search || site.ai) && !book.order.includes(site.id))
  count.textContent = cycle.length === 1 ? '1 destination' : cycle.length + ' destinations'
  resetOrder.hidden = prefs.order.join() === defaults.order.filter(id => book.ids.has(id)).join()
  destination.length = 1
  for (const site of available) {
    const option = choice.firstElementChild!.cloneNode(true) as HTMLOptionElement
    option.value = site.id
    option.ariaLabel = site.name
    if (!CSS.supports('appearance: base-select')) option.label = site.name
    describe(option, site)
    destination.append(option)
  }
  destination.hidden = !available.length

  let dragging = ''
  sequence.replaceChildren()
  cycle.forEach((site, index) => {
    const item = position.firstElementChild!.cloneNode(true) as HTMLElement
    describe(item, site)
    sequence.append(item)
    if (site === book.engine) return
    item.dataset.id = site.id
    const [up, down, exclude] = item.querySelectorAll('button')
    up.ariaLabel = 'Move ' + site.name + ' up'
    down.ariaLabel = 'Move ' + site.name + ' down'
    exclude.ariaLabel = 'Exclude ' + site.name
    up.disabled = index === 1
    down.disabled = index === cycle.length - 1
    up.onclick = () => move(site.id, cycle[index - 1].id)
    down.onclick = () => move(site.id, cycle[index + 1].id)
    exclude.onclick = () => {
      reorder(book.order.filter(id => id !== site.id))
      destination.focus()
    }
    item.draggable = true
    item.ondragstart = () => { dragging = site.id }
    item.ondragend = () => { dragging = '' }
    item.ondragover = event => {
      if (!dragging || dragging === site.id) return
      event.preventDefault()
      item.classList.add('drop')
    }
    item.ondragleave = () => item.classList.remove('drop')
    item.ondrop = event => {
      event.preventDefault()
      if (dragging) move(dragging, site.id)
    }
  })
}

// Firefox picks an option on key presses while a menu is closed, so open it instead.
for (const menu of [destination, restore]) menu.onkeydown = event => {
  if (event.ctrlKey || event.metaKey || !/^(Arrow|Home|End|Page|.$)/.test(event.key) || menu.matches(':open')) return
  event.preventDefault()
  menu.showPicker()
}

resetOrder.onclick = () => reorder(defaults.order)
destination.onchange = () => {
  if (!destination.value) return
  reorder([...book.order, destination.value])
  sequence.lastElementChild!.querySelector<HTMLButtonElement>('button:enabled')!.focus()
}

export function refresh() {
  if (root.hidden) return
  const current = dialog.querySelector<HTMLButtonElement>('nav [aria-current]')!.dataset.group!
  const returning = library.hidden && current === category
  if (current !== category) {
    category = current
    filter.value = ''
    pinned.ariaPressed = 'false'
    list.scrollTop = 0
  }
  form.hidden = true
  order.hidden = current !== 'order'
  library.hidden = !order.hidden
  if (!order.hidden) return arrange()
  restore.replaceChildren(new Option('Restore…', ''))
  for (const id of prefs.deleted) {
    const site = standard.ids.get(id)!
    if (type(site) !== category) continue
    const taken = site.names.find(name => conflict(name))
    const option = new Option(taken ? site.name + ' · ' + taken + ' in use' : site.name, id)
    option.disabled = !!taken
    restore.add(option)
  }
  restore.hidden = restore.length === 1
  list.replaceChildren(empty)
  for (const site of book.ids.values()) {
    if (type(site) !== category) continue
    const button = row.firstElementChild!.cloneNode(true) as HTMLButtonElement
    button.dataset.id = site.id
    const off = prefs.disabled.includes(site.id)
    button.ariaLabel = 'Edit ' + site.name + (off ? ', disabled' : '')
    describe(button, site)
    if (off) {
      button.classList.add('off')
      button.querySelector('kbd')!.textContent = 'Disabled'
    }
    button.onclick = () => editor(site)
    list.append(button)
  }
  narrow()
  if (returning) (list.querySelector<HTMLButtonElement>('[data-id="' + editing?.id + '"]:not([hidden])') ?? add).focus()
  editing = undefined
}

function narrow() {
  const text = filter.value.trim().toLowerCase().replace(/^!/, '')
  const only = pinned.ariaPressed === 'true'
  for (const button of list.querySelectorAll('button')) {
    const site = book.ids.get(button.dataset.id!)!
    const matches = site.name.toLowerCase().includes(text) || site.names.some(name => name.includes(text))
    button.hidden = !matches || (only && !prefs.pins.includes(site.id))
  }
  empty.hidden = !!list.querySelector('button:not([hidden])')
}

function editor(site?: Entry) {
  editing = site
  const builtin = site && standard.ids.get(site.id)
  library.hidden = true
  form.reset()
  form.hidden = false
  form.querySelector<HTMLElement>('.detail')!.scrollTop = 0
  form.querySelector('.identity b')!.textContent = site?.name ?? 'New shortcut'
  pin.hidden = toggle.hidden = remove.hidden = !site
  if (site) {
    pin.ariaLabel = 'Pin ' + site.name
    showPin(prefs.pins.includes(site.id))
    toggle.textContent = prefs.disabled.includes(site.id) ? 'Enable' : 'Disable'
  }
  resetSite.hidden = !builtin || !prefs.bindings[builtin.id]
  form.querySelector<HTMLElement>('#custom')!.hidden = !!builtin
  group.value = category
  title.value = site?.name ?? ''
  url.value = site?.home ?? ''
  search.value = site?.search ?? ''
  key.value = site?.key ?? ''
  setIcon(site?.icon === builtin?.icon ? '' : site?.icon)
  if (site?.tone) tone.value = site.tone
  if (site?.pattern != null) pattern.value = site.pattern ? 'on' : 'off'
  color.dataset.default = builtin?.color ?? ''
  color.value = site?.color ?? ''
  color.dispatchEvent(new Event('change'))
  aliases = site?.names.slice(1) ?? []
  status.textContent = ''
  chips()
  draw()
  original = JSON.stringify(options())
  if (builtin) key.focus()
  else title.focus()
}

function chips() {
  alias.parentElement!.querySelectorAll('button').forEach(chip => chip.remove())
  for (const name of aliases) {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = name + ' ×'
    chip.ariaLabel = 'Remove ' + name
    chip.onclick = () => {
      aliases = aliases.filter(value => value !== name)
      chips()
      alias.focus()
    }
    alias.before(chip)
  }
}

function collect() {
  const values = alias.value.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const names = [key.value.toLowerCase(), ...aliases, ...values]
  for (const name of names) {
    if (name === 'ai' || conflict(name, editing?.id)) {
      status.textContent = '“' + name + '” is already in use.'
      return false
    }
    if (name && !/^[a-z0-9_-]{1,24}$/.test(name)) {
      status.textContent = 'Use up to 24 letters, numbers, underscores or hyphens.'
      return false
    }
  }
  aliases = [...new Set(names.slice(1))].filter(name => name !== names[0])
  alias.value = ''
  status.textContent = ''
  chips()
  return true
}

// Keep only one icon source active.
function setIcon(value = '') {
  file.value = ''
  mark.value = value.startsWith('text:') ? value.slice(5) : ''
  artwork = value
  upload.ariaPressed = String(!!value && !mark.value)
  reset.ariaPressed = String(!value)
}

reset.onclick = () => {
  setIcon()
  status.textContent = ''
  draw()
}
// Some keyboards finish composition without another input event.
function write() {
  const text = letters(mark.value)
  setIcon(text ? 'text:' + text : '')
  draw()
}
mark.addEventListener('compositionend', write)
upload.onclick = () => file.click()

file.onchange = async () => {
  const selected = file.files?.[0]
  if (!selected) return
  const valid = selected.size <= 1024 && selected.type === file.accept
  const svg = valid ? (await selected.text().catch(() => '')).trim() : ''
  if (file.files?.[0] !== selected) return
  file.value = ''
  if (!isSvg(svg)) {
    status.textContent = 'Choose a valid SVG up to 1 KB.'
    return
  }
  setIcon(svg)
  draw()
}

function options(): Binding {
  const values: Binding = { key: key.value.toLowerCase(), aliases }
  if (pattern.value) values.pattern = pattern.value === 'on'
  if (tone.value) values.tone = tone.value
  if (artwork) values.icon = artwork
  if (color.value) values.color = color.value
  return values
}

function draw(target?: EventTarget | null) {
  const builtin = standard.ids.get(editing?.id ?? '')
  const site = { ...builtin, home: url.value, name: title.value || 'Aria', ...options() }
  paint(preview, site)
  if (target === color) return

  const app = group.value === 'app'
  const bot = group.value === 'ai'
  search.disabled = app || !!builtin
  search.parentElement!.hidden = app
  preview.classList.toggle('open', app)
  const name = site.name.toUpperCase().slice(0, 14)
  wave.querySelector('text')!.textContent = name
  wave.querySelector('pattern')!.setAttribute('width', String(12 + name.length * 10))
  wave.querySelector('span')!.replaceChildren(icon(site))
  wave.querySelector('small')!.textContent = app ? 'Open' : bot ? 'Ask' : 'Search'
  preview.querySelector('b')!.textContent = bot ? 'Explain AI' : editing?.id === 'yt' ? 'Lofi beats' : 'Northern lights'
}

// Add or replace a custom shortcut and carry a new key over to other settings.
function change(next: Site) {
  if (!next.engine && lastEngine()) return
  const id = editing?.id
  const custom = [...prefs.custom]
  const index = custom.findIndex(site => site.key === editing?.key)
  if (index < 0) custom.unshift(next)
  else custom[index] = next
  const rename = (value: string) => value === id ? 'custom:' + next.key : value
  save({ custom, engine: rename(prefs.engine), assistant: rename(prefs.assistant),
    pins: prefs.pins.map(rename), disabled: prefs.disabled.map(rename), order: prefs.order.map(rename) })
  if (category !== group.value) {
    dialog.querySelector<HTMLButtonElement>('[data-group="' + group.value + '"]')!.click()
    return
  }
  pinned.ariaPressed = 'false'
  filter.value = ''
  refresh()
}

form.onsubmit = event => {
  event.preventDefault()
  if (file.value || !collect()) return
  if (editing && standard.ids.has(editing.id)) {
    const binding = options()
    if (JSON.stringify(binding) !== original) {
      save({ bindings: { ...prefs.bindings, [editing.id]: binding } })
    }
    refresh()
    return
  }
  const home = address(url.value.trim())
  const prefix = search.disabled ? undefined : address(search.value.trim())
  if (!home || (!search.disabled && !prefix)) {
    status.textContent = 'Enter a valid web address.'
    return
  }
  change({ ...options(), name: title.value.trim() || home.hostname, home: home.href, search: prefix?.href,
    engine: group.value === 'engine', ai: group.value === 'ai' })
}
function lastEngine() {
  if (!editing?.engine || prefs.disabled.includes(editing.id)) return false
  if (book.web.some(site => site.engine && site.id !== editing?.id)) return false
  status.textContent = 'Keep at least one search engine enabled.'
  return true
}

toggle.onclick = () => {
  if (!editing || lastEngine()) return
  const id = editing.id
  const disabled = prefs.disabled.includes(id)
  save({ disabled: disabled ? prefs.disabled.filter(value => value !== id) : [...prefs.disabled, id] })
  toggle.textContent = disabled ? 'Disable' : 'Enable'
}
remove.onclick = () => {
  if (!editing || lastEngine() || !confirm('Delete ' + editing.name + '?')) return
  const { id, key } = editing
  save(standard.ids.has(id)
    ? { deleted: [...new Set([...prefs.deleted, id])] }
    : { custom: prefs.custom.filter(site => site.key !== key), disabled: prefs.disabled.filter(value => value !== id) })
  refresh()
}
restore.onchange = () => {
  const id = restore.value
  save({ bindings: { ...prefs.bindings, [id]: undefined }, deleted: prefs.deleted.filter(value => value !== id) })
  refresh()
}
resetSite.onclick = () => {
  const site = standard.ids.get(editing!.id)!
  const taken = site.names.find(name => conflict(name, site.id))
  if (taken) {
    status.textContent = 'Free up “' + taken + '” before restoring.'
    return
  }
  save({ bindings: { ...prefs.bindings, [site.id]: undefined } })
  refresh()
}
alias.onkeydown = event => {
  if (!event.isComposing && ['Enter', ',', ' '].includes(event.key)) {
    event.preventDefault()
    collect()
  }
}
form.oninput = event => {
  status.textContent = ''
  if (event.target === mark) {
    if (!event.isComposing) write()
    return
  }
  if (event.target !== alias && event.target !== key && event.target !== search && event.target !== url) draw(event.target)
}

function showPin(active: boolean) {
  pin.ariaPressed = String(active)
  pin.querySelector('span')!.textContent = active ? 'Pinned' : 'Pin'
}

pin.onclick = () => {
  if (!editing) return
  const id = editing.id
  const active = !prefs.pins.includes(id)
  save({ pins: active ? [...prefs.pins, id] : prefs.pins.filter(pin => pin !== id) })
  showPin(active)
}
pinned.onclick = () => {
  pinned.ariaPressed = String(pinned.ariaPressed !== 'true')
  narrow()
}
filter.oninput = narrow
add.onclick = () => editor()
form.querySelector<HTMLButtonElement>('#back')!.onclick = refresh
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing || root.hidden || form.hidden || (CSS.supports('selector(:open)') && group.matches(':open')) || form.querySelector(':popover-open')) return
  event.preventDefault()
  refresh()
})
