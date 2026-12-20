import './settings'
import { letters, query, resolve } from './routes'
import { book, prefs, remember, sync } from './preferences'
import { icon, paint } from './brand'
import { leave, morph } from './motion'

const limit = 4
const main = document.querySelector('main')!
const dialog = document.querySelector<HTMLDialogElement>('#settings')!
const input = document.querySelector<HTMLTextAreaElement>('#query')!
const autosize = CSS.supports('field-sizing: content')
const form = document.querySelector<HTMLFormElement>('#search')!
const target = document.querySelector<HTMLButtonElement>('#target')!
const copy = document.querySelector<HTMLButtonElement>('#copy')!
const cancel = document.querySelector<HTMLButtonElement>('#cancel')!
const gear = document.querySelector<HTMLButtonElement>('#gear')!
const results = document.querySelector<HTMLElement>('#results')!
const message = document.querySelector('#message')!
const enter = document.querySelector<HTMLButtonElement>('#open')!
const label = enter.querySelector('span')!
const logo = document.querySelector('#logo')!
const word = document.querySelector('#word')!
let route = resolve('', book)
let selected = -1
let timer = 0
let reveal = 0
let manual = false
let sandbox: HTMLIFrameElement | undefined
let request: AbortController | undefined

function fit() {
  input.style.height = 'auto'
  input.style.height = input.scrollHeight + 'px'
}

if (!autosize) window.addEventListener('resize', fit)

// Match the Enter hint to what Enter will do.
function hint() {
  const kind = selection()?.dataset.kind
  enter.disabled = !kind && (!!route.error || !input.value.trim())
  if (kind === 'destination' || kind === 'shortcut') label.textContent = 'Use'
  else if (kind === 'open' || manual) label.textContent = 'Open'
  else if (route.action === 'Ask' && (prefs.copy || !route.url)) label.textContent = copy.textContent
  else label.textContent = route.action
}

function preview() {
  const { site, action, error } = route
  copy.hidden = action !== 'Ask' || !prefs.tips
  message.textContent = error ?? ''
  if (!copy.hidden) {
    copy.textContent = navigator.clipboard ? 'Copy & open' : 'Select prompt'
    if (!route.url || prefs.copy) {
      message.textContent = navigator.clipboard
        ? 'Enter copies the prompt. Paste it in ' + site.name + '.'
        : 'Press Enter to select the prompt for copying.'
    }
  }
  hint()
  target.setAttribute('aria-label', action + ' ' + (error ? 'Shortcut' : site.name))
  paint(main, site)
  logo.replaceChildren(icon(site))
  document.querySelector('#action')!.textContent = action
  word.textContent = error ? 'ARIA' : site.name.toUpperCase().slice(0, 14)
  word.setAttribute('font-size', String(Math.min(38, 300 / site.name.length)))
}

function value(row: HTMLButtonElement) {
  return row.dataset.kind === 'destination' && !route.error ? query(row.value, route.term) : row.value
}

function option(label: string, text = label, hint = '', kind = 'completion') {
  const button = document.createElement('button')
  button.type = 'button'
  button.tabIndex = -1
  button.setAttribute('role', 'option')
  button.value = text
  button.dataset.kind = kind
  button.textContent = label
  if (hint) {
    const detail = document.createElement('small')
    detail.textContent = hint
    button.append(detail)
  }
  button.onclick = () => {
    edit(value(button))
    if (kind === 'open') go()
  }
  return button
}

// Extensions can fetch JSON directly after the user grants access.
async function autocomplete(text: string) {
  if (sync() || !prefs.remote || selected >= 0 || dialog.open || input.value.trim() !== text || form.inert) return
  const url = 'https://suggestqueries.google.com/complete/search?client=chrome&q=' + encodeURIComponent(text)
  if (import.meta.env.MODE === 'extension') {
    request = new AbortController()
    const { signal } = request
    try {
      const response = await fetch(url, { signal, credentials: 'omit' })
      const data = await response.json()
      if (response.ok && !signal.aborted) suggest(data[1])
    } catch {
      // Keep local results when offline or cancelled.
    }
    return
  }
  // The provider's JSONP must run outside Aria's origin.
  sandbox = document.createElement('iframe')
  sandbox.hidden = true
  sandbox.sandbox.add('allow-scripts')
  sandbox.srcdoc = `<meta name="referrer" content="no-referrer"><script>function suggest(data){parent.postMessage(data[1],"*")}</script><script src="${url}&callback=suggest"></script>`
  document.body.append(sandbox)
}

if (import.meta.env.MODE !== 'extension') {
  window.addEventListener('message', event => {
    if (!sandbox || event.source !== sandbox.contentWindow) return
    sandbox.remove()
    sandbox = undefined
    suggest(event.data)
  })
}

// Fill unused slots with unique, plain search suggestions.
function suggest(items: unknown) {
  if (!Array.isArray(items) || selected >= 0 || dialog.open) return
  const seen = new Set([input.value, ...Array.from(results.children, (item) => item.textContent)])
  for (const text of items.slice(0, 6)) {
    if (typeof text !== 'string' || text.length > 120 || seen.has(text) || !resolve(text, book).plain) continue
    if (results.firstElementChild?.matches('[data-kind=destination]')) results.replaceChildren()
    if (results.childElementCount >= limit) break
    seen.add(text)
    results.append(option(text))
  }
}

function stop() {
  dialog.onclose = null
  clearTimeout(timer)
  request?.abort()
  request = undefined
  sandbox?.remove()
  sandbox = undefined
}

function matches(raw: string) {
  const rows: HTMLButtonElement[] = []
  const text = raw.toLowerCase()
  if (route.error || !/\s/.test(text)) {
    const prefix = route.error
      ? text.slice(text.lastIndexOf('!') + 1).split(/\s/, 1)[0]
      : text.replace(/^!/, '')
    for (const site of book.all) {
      if (!site.names.some(key => key.startsWith(prefix))) continue
      if (!route.error && site === route.site) continue
      if (route.error && route.term && !site.search && !site.ai) continue
      const command = query(site.key, route.error ? route.term : '')
      rows.push(option(site.name, command, '!' + site.key, 'shortcut'))
      if (raw !== '!' && rows.length === limit) return rows
    }
  }
  if (route.error && !rows.length) {
    rows.push(option('Search the web', '!' + book.engine.key + ' ' + raw, '', 'destination'))
  }
  if (route.plain && prefs.remember) {
    for (const item of prefs.history) {
      if (!item.toLowerCase().startsWith(text) || item === raw || !resolve(item, book).plain) continue
      rows.push(option(item))
      if (rows.length === limit) break
    }
  }
  return rows
}

function alternatives() {
  const { cycle } = book
  const current = cycle.findIndex(site => site === route.site)
  const count = Math.min(limit, current < 0 ? cycle.length : cycle.length - 1)
  return Array.from({ length: count }, (_, index) => cycle[(current + 1 + index) % cycle.length])
}

function update({ browse = false, live = false } = {}) {
  stop()
  deselect()
  const raw = input.value.trim()
  const previous = route
  morph(raw || browse ? 'active' : 'idle')
  route = resolve(raw, book)
  const changed = !live || manual || !previous.term ||
    previous.site !== route.site || previous.action !== route.action ||
    previous.plain !== route.plain || previous.error !== route.error
  manual = false
  if ((!raw && !browse) || dialog.open) {
    copy.hidden = true
    message.textContent = ''
    results.replaceChildren()
    return
  }

  form.style.setProperty('--size', Math.min(6.2, 88 / Math.max(1, input.value.length)) + 'vw')
  if (!autosize) fit()
  if (changed) preview()

  if (browse) {
    results.replaceChildren(...book.pins.map(id => {
      const site = book.ids.get(id)!
      return option(site.name, site.key + ' ', '!' + site.key, 'open')
    }))
    return
  }

  const rows = matches(raw)
  if (live && route.plain && prefs.remote && rows.length < limit &&
      raw.length >= 3 && raw.length <= 160 && !/[!@:/]/.test(raw) && !/\S\.\S/.test(raw)) {
    timer = window.setTimeout(() => autocomplete(raw), 250)
  }
  if (!rows.length && route.term && (route.action === 'Ask' || route.action === 'Search')) {
    // Destination buttons read the current prompt when selected.
    if (!changed && results.firstElementChild?.matches('[data-kind=destination]')) return
    for (const site of alternatives()) rows.push(option(site.name, site.key, '!' + site.key, 'destination'))
  }
  results.replaceChildren(...rows)
}

function selection() {
  return results.children[selected] as HTMLButtonElement | undefined
}

function deselect() {
  if (selected < 0) return
  selection()?.removeAttribute('aria-selected')
  input.removeAttribute('aria-activedescendant')
  selected = -1
  hint()
}

function edit(text: string) {
  input.value = text
  cancel.hidden = true
  update()
  input.focus()
  input.setSelectionRange(text.length, text.length)
  if (text) input.scrollTop = input.scrollHeight
}

function select(direction: number) {
  input.focus()
  const rows = results.children
  if (!rows.length) return
  selection()?.removeAttribute('aria-selected')
  selected = selected < 0 ? (direction > 0 ? 0 : rows.length - 1) : (selected + direction + rows.length) % rows.length
  const row = rows[selected]
  row.id = 'option-' + selected
  row.setAttribute('aria-selected', 'true')
  row.scrollIntoView({ block: 'nearest' })
  input.setAttribute('aria-activedescendant', row.id)
  hint()
}

async function go({ tab = false, clipboard = false } = {}) {
  const row = selection()
  if (row && !clipboard) {
    edit(value(row))
    if (row.dataset.kind !== 'completion' && row.dataset.kind !== 'open') return
  }
  if (!input.value.trim() || route.error || form.inert) return
  stop()
  const current = route
  const { site, action, term, plain } = current
  let url = current.url
  if (action === 'Ask' && (clipboard || manual || prefs.copy || !url)) {
    try {
      if (!manual) {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable')
        await navigator.clipboard.writeText(term)
      }
      if (route !== current || dialog.open || form.inert) return
      url = site.home
    } catch {
      if (route !== current || dialog.open) return
      manual = true
      input.focus()
      const start = input.value.indexOf(term)
      input.setSelectionRange(start, start + term.length)
      message.textContent = 'Copy the selection, then press Enter to open ' + site.name + '.'
      copy.hidden = false
      copy.textContent = 'Open ' + site.name
      hint()
      return
    }
  }
  if (!url) return
  if (tab || prefs.tab) {
    if (plain) remember(term)
    window.open(url, '_blank', 'noopener,noreferrer')
    edit('')
  } else {
    form.inert = true
    leave(() => {
      if (plain) remember(term)
      reveal = window.setTimeout(() => (cancel.hidden = false), 2000)
      location.assign(url)
    }, prefs.motion === 'fast')
  }
}

form.onsubmit = (event) => {
  event.preventDefault()
  go()
}
copy.onclick = () => go({ clipboard: true })
target.onclick = () => (route.error ? edit('!') : go())
document.querySelector<HTMLButtonElement>('#cycle')!.onclick = cycle
document.querySelector<HTMLButtonElement>('#navigate')!.onclick = () => select(1)
document.querySelector<HTMLButtonElement>('#erase')!.onclick = () => edit('')
cancel.onclick = () => {
  if (reveal) window.stop()
  clearTimeout(reveal)
  reveal = 0
  form.inert = false
  edit(input.value)
}
input.oninput = () => update({ live: true })
main.onclick = event => {
  if (form.inert || (event.target !== main && event.target !== input)) return
  input.focus()
  if (input.value) deselect()
  else update({ browse: true })
}
gear.addEventListener('click', () => {
  stop()
  dialog.onclose = () => edit(input.value)
})
window.addEventListener('preferences', () => {
  if (pins.open) pins.close()
  if (!form.inert && !dialog.open) update()
})
window.addEventListener('pageshow', event => {
  if (!event.persisted) return
  clearTimeout(reveal)
  reveal = 0
  form.inert = false
  morph('idle', true)
  edit('')
})

const pins = document.querySelector<HTMLDialogElement>('#pins')!
const grid = pins.querySelector<HTMLElement>('#grid')!
const footer = pins.querySelector('footer')!
const [previous, next] = footer.querySelectorAll('button')
const size = 12
let page = 0
let hold = 0
let wheel = 0

function launch(id: string) {
  pins.close()
  const site = book.ids.get(id)
  if (!site) return
  edit(site.key)
  go()
}

function show(index: number) {
  const pages = Math.ceil(book.pins.length / size)
  if (!pages) return
  page = Math.max(0, Math.min(index, pages - 1))
  grid.replaceChildren()
  for (const id of book.pins.slice(page * size, (page + 1) * size)) {
    const site = book.ids.get(id)!
    const tile = document.createElement('button')
    const label = document.createElement('span')
    label.textContent = site.name
    paint(tile, site)
    tile.append(icon(site), label)
    if (prefs.tips && prefs.hotkeys && letters[id]) {
      const key = document.createElement('kbd')
      key.textContent = letters[id]
      tile.append(key)
    }
    tile.onclick = () => launch(id)
    grid.append(tile)
  }
  footer.hidden = pages < 2
  previous.disabled = page === 0
  next.disabled = page === pages - 1
  footer.querySelector('span')!.textContent = (page + 1) + ' / ' + pages
  if (!pins.open) pins.showModal()
  else grid.focus()
}

function move(direction: number) {
  const tiles = grid.querySelectorAll('button')
  const current = Array.from(tiles).findIndex(tile => tile === document.activeElement)
  const offset = current < 0 ? (direction > 0 ? 0 : tiles.length - 1) : current + direction
  const count = book.pins.length
  const index = (page * size + offset + count) % count
  const destination = Math.floor(index / size)
  if (destination !== page) show(destination)
  const tile = grid.children[index % size] as HTMLButtonElement
  tile.focus()
}

previous.onclick = () => show(page - 1)
next.onclick = () => show(page + 1)
pins.onwheel = event => {
  if (event.timeStamp < wheel || !event.deltaY) return
  wheel = event.timeStamp + 300
  show(page + Math.sign(event.deltaY))
}
document.addEventListener('contextmenu', event => {
  if (dialog.open || form.inert || input.value || !book.pins.length) return
  event.preventDefault()
  if (pins.open) pins.close()
  else show(0)
})
window.addEventListener('blur', () => {
  clearTimeout(hold)
  main.classList.add('paused')
})
window.addEventListener('focus', () => main.classList.remove('paused'))
document.addEventListener('keyup', event => {
  if (event.key !== 'Shift') return
  clearTimeout(hold)
  if (hold && pins.open) pins.close()
  hold = 0
})

document.addEventListener('keydown', (event) => {
  if (dialog.open || event.isComposing) return
  const key = event.key
  if (!prefs.hotkeys && key !== 'Enter' && key !== 'Escape') return
  const modified = event.ctrlKey || event.metaKey || event.altKey
  const sideways = key === 'ArrowLeft' || key === 'ArrowRight'
  if (pins.open) {
    if (sideways && !modified) {
      event.preventDefault()
      move(key === 'ArrowLeft' ? -1 : 1)
    } else if (key === 'PageUp' || key === 'PageDown') {
      event.preventDefault()
      show(page + (key === 'PageUp' ? -1 : 1))
    } else if (key.length === 1 && !modified) {
      const id = book.pins.find(pin => letters[pin] === key.toUpperCase())
      if (id) {
        event.preventDefault()
        launch(id)
      } else if (hold) {
        event.preventDefault()
        pins.close()
        edit(key)
      }
    }
    return
  }
  clearTimeout(hold)
  hold = 0
  if (key === 'Shift' && !event.repeat && !form.inert && !input.value && !event.ctrlKey && !event.metaKey) {
    hold = window.setTimeout(() => {
      if (!dialog.open && !input.value && !form.inert) show(0)
    }, 180)
    return
  }
  if (!form.inert && (event.metaKey || event.ctrlKey) && key === ',') {
    event.preventDefault()
    gear.click()
    return
  }
  if (key === 'Escape') {
    if (form.inert) cancel.click()
    else if (selected >= 0 && input.value) deselect()
    else edit('')
    return
  }
  if (form.inert) return
  if (document.activeElement !== input) {
    if (key.length === 1 && !modified && key !== ' ') input.focus()
    return
  }
  if (key === 'Enter') {
    event.preventDefault()
    go({ tab: prefs.hotkeys && event.shiftKey })
  } else if (key === 'Home' || key === 'End') {
    deselect()
  } else if (key.startsWith('Arrow') && results.childElementCount) {
    if (modified || event.shiftKey) return deselect()
    const forward = (key === 'ArrowRight' || key === 'ArrowDown') && input.selectionStart === input.value.length
    if (selected < 0 && input.value && !forward) {
      if (sideways || input.clientHeight > parseFloat(getComputedStyle(input).lineHeight) + 1) return
    }
    event.preventDefault()
    select(key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1)
  } else if (key === 'Tab' && (input.value || selected >= 0) && !event.shiftKey && !modified) {
    cycle(event)
  }
})

function cycle(event: Event) {
  const row = selection()
  if (row) edit(value(row))
  else if (route.error) select(1)
  else {
    const next = alternatives()[0]
    if (!next) return
    edit(query(next.key, route.site.key ? route.term : input.value.trim()))
  }
  event.preventDefault()
}

if (input.value) update()
