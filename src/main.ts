import './settings'
import { query, resolve } from './routes'
import { book, prefs, remember, sync } from './preferences'
import { icon, paint } from './brand'
import { morph } from './motion'

const limit = 4
const main = document.querySelector('main')!
const dialog = document.querySelector<HTMLDialogElement>('#settings')!
const input = document.querySelector<HTMLTextAreaElement>('#query')!
const autosize = CSS.supports('field-sizing: content')
const form = document.querySelector<HTMLFormElement>('#search')!
const target = document.querySelector<HTMLButtonElement>('#target')!
const copy = document.querySelector<HTMLButtonElement>('#copy')!
const cancel = document.querySelector<HTMLButtonElement>('#cancel')!
const pins = document.querySelector<HTMLButtonElement>('#pins')!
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
  word.setAttribute('font-size', String(Math.min(38, 300 / word.textContent.length)))
}

function option(label: string, text = label, hint = '', kind = 'completion') {
  const button = document.createElement('button')
  button.type = 'button'
  button.tabIndex = -1
  button.setAttribute('role', 'option')
  button.dir = 'auto'
  button.value = text
  button.dataset.kind = kind
  button.textContent = label
  if (hint) {
    const detail = document.createElement('small')
    detail.textContent = hint
    button.append(detail)
  }
  button.onclick = () => {
    edit(text)
    if (kind === 'open') go()
  }
  return button
}

async function autocomplete(text: string) {
  if (sync() || !prefs.remote) return
  const url = 'https://suggestqueries.google.com/complete/search?client=chrome&q=' + encodeURIComponent(text.toWellFormed())
  if (import.meta.env.MODE === 'extension') {
    // Extensions can fetch JSON directly after the user grants access.
    request = new AbortController()
    const { signal } = request
    try {
      const response = await fetch(url, { signal, credentials: 'omit' })
      const data = await response.json()
      if (!signal.aborted) suggest(data[1])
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

window.addEventListener('message', event => {
  if (!sandbox || event.source !== sandbox.contentWindow) return
  stop()
  suggest(event.data)
})

function suggest(items: unknown) {
  if (!Array.isArray(items)) return
  const seen = new Set([input.value.trim(), ...Array.from(results.children, item => item.textContent)].map(text => text.toLowerCase()))
  for (const text of items.slice(0, 6)) {
    if (typeof text !== 'string' || text.length > 120 || seen.has(text.toLowerCase()) || !resolve(text, book).plain) continue
    if (results.firstElementChild?.matches('[data-kind=destination]')) results.replaceChildren()
    if (results.childElementCount >= limit) break
    seen.add(text.toLowerCase())
    results.append(option(text))
  }
}

function stop() {
  clearTimeout(timer)
  request?.abort()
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
  if (prefs.remember && rows.length < limit) {
    for (const item of prefs.history) {
      if (!item.toLowerCase().startsWith(text) || (item === raw && route.plain)) continue
      const saved = resolve(item, book)
      if (saved.action === 'Blocked') continue
      const value = saved.plain ? item : query(book.engine.key, item)
      rows.push(route.plain ? option(item, value) : option(item, value, '!' + book.engine.key, 'destination'))
      if (rows.length === limit) break
    }
  }
  return rows
}

function alternatives() {
  const { cycle } = book
  const start = route.phrase ? 0 : cycle.findIndex(site => site === route.site) + 1
  return [...cycle.slice(start), ...cycle.slice(0, start)].filter(site => site !== route.site).slice(0, limit)
}

function update({ browse = false, live = false } = {}) {
  stop()
  deselect()
  const raw = input.value.trim()
  const previous = route
  morph(raw || browse ? 'active' : 'idle')
  route = resolve(raw, book)
  // Keep a shortcut chosen with Tab explicit while the user types.
  const continuing = previous.site === route.site && previous.term && !previous.phrase &&
    route.site.key === route.site.name.toLowerCase()
  if (live ? continuing : raw !== previous.phrase) route.phrase = undefined
  const changed = !live || manual || !previous.term ||
    previous.site !== route.site || previous.action !== route.action || previous.error !== route.error ||
    !previous.url !== !route.url
  manual = false
  if (!raw && !browse) {
    copy.hidden = true
    message.textContent = ''
    results.replaceChildren()
    return
  }

  form.style.setProperty('--size', Math.min(6.2, 88 / input.value.length) + 'vw')
  if (!autosize) fit()
  if (changed) preview()

  if (browse) {
    results.replaceChildren(...book.pins.map(site => option(site.name, site.key + ' ', '!' + site.key, 'open')))
    return
  }

  const rows = route.action === 'Blocked' ? [] : matches(raw)
  if (live && route.plain && prefs.remote && rows.length < limit &&
      raw.length >= 3 && raw.length <= 160 && !/[!@:/]/.test(raw) && !/\S\.\S/.test(raw)) {
    timer = window.setTimeout(() => autocomplete(raw), 250)
  }
  if (!rows.length && (route.action === 'Ask' || route.action === 'Search')) {
    for (const site of alternatives()) {
      rows.push(option(site.name, query(site.key, route.phrase ?? route.term), '!' + site.key, 'destination'))
    }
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
  clearTimeout(reveal)
  form.inert = false
  cancel.hidden = true
  input.value = text
  update()
  input.focus()
  input.setSelectionRange(text.length, text.length)
  input.scrollTop = input.scrollHeight
}

function select(direction: number) {
  input.focus()
  const rows = results.children
  if (!rows.length) return
  stop()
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
    edit(row.value)
    if (row.dataset.kind !== 'completion' && row.dataset.kind !== 'open') return
  }
  if (!input.value.trim() || route.error || form.inert) return
  stop()
  const current = route
  const { site, action, term } = current
  let url = current.url
  if (action === 'Ask' && (clipboard || manual || prefs.copy || !url)) {
    const copied = manual || await navigator.clipboard?.writeText(term).then(() => true, () => false)
    if (route !== current || dialog.open || form.inert) return
    if (!copied) {
      deselect()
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
    url = site.home
  }
  if (!url) return
  if (action === 'Search' && (site.engine || site === book.engine)) remember(term)
  if (tab || prefs.tab) {
    window.open(url, '_blank', 'noreferrer')
    edit('')
  } else {
    form.inert = true
    reveal = window.setTimeout(() => (cancel.hidden = false), 2000)
    location.assign(url)
    morph('leaving')
  }
}

enter.onclick = () => go()
copy.onclick = () => go({ clipboard: true })
target.onclick = () => (route.action === 'Choose' ? edit('!') : go())
document.querySelector<HTMLButtonElement>('#cycle')!.onclick = cycle
document.querySelector<HTMLButtonElement>('#navigate')!.onclick = () => select(1)
document.querySelector<HTMLButtonElement>('#erase')!.onclick = () => edit('')
cancel.onclick = () => {
  window.stop()
  edit(input.value)
}
input.oninput = () => update({ live: true })
main.onclick = event => {
  if (event.target !== main && event.target !== input && event.target !== pins) return
  input.focus()
  if (input.value.trim()) deselect()
  else update({ browse: true })
}
gear.addEventListener('click', stop)
dialog.onclose = () => {
  if (!form.inert) edit(input.value)
}
window.addEventListener('preferences', () => {
  if (!form.inert && !dialog.open) update({ browse: !input.value && main.dataset.state === 'active' })
})
window.addEventListener('pageshow', event => {
  if (!event.persisted) return
  morph('idle', true)
  edit('')
})

// Handle backdrop clicks in browsers without closedBy.
if (!('closedBy' in HTMLDialogElement.prototype)) {
  dialog.addEventListener('pointerdown', event => {
    if (event.target === dialog && !event.button) dialog.close()
  })
}
window.addEventListener('blur', () => main.classList.add('paused'))
window.addEventListener('focus', () => main.classList.remove('paused'))

document.addEventListener('keydown', (event) => {
  if (dialog.open || event.isComposing) return
  const key = event.key
  if (!prefs.hotkeys && key !== 'Enter' && key !== 'Escape') return
  const modified = event.ctrlKey || event.metaKey || event.altKey
  const sideways = key === 'ArrowLeft' || key === 'ArrowRight'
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
    if (!event.repeat) go({ tab: prefs.hotkeys && event.shiftKey })
  } else if (key === 'Home' || key === 'End') {
    deselect()
  } else if (key.startsWith('Arrow') && results.childElementCount) {
    if (modified || event.shiftKey) return deselect()
    const onward = input.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight'
    const forward = (key === onward || key === 'ArrowDown') && input.selectionStart === input.value.length
    const tall = input.clientHeight > parseFloat(getComputedStyle(input).lineHeight) + 1
    if (selected < 0 && input.value && !forward && (sideways || tall)) return
    event.preventDefault()
    select(key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1)
  } else if (key === 'Tab' && (input.value || selected >= 0) && !event.shiftKey && !modified) {
    cycle(event)
  }
})

function cycle(event: Event) {
  const row = selection()
  const next = alternatives()[0]
  if (row) edit(row.value)
  else if (route.error) select(1)
  else if (next) edit(query(next.key, route.phrase ?? route.term))
  else return
  event.preventDefault()
}

if (input.value) update({ live: true })
