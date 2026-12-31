import { address, catalog, defaults, sites, standard, type Binding } from './routes'
import { contrast, isSvg, letters } from './brand'

const version = 1
const hex = /^#[a-f0-9]{6}$/i
export const initial = {
  ...defaults,
  theme: 'dark',
  light: '#dfe3e8',
  dark: '#191b20',
  motion: 'smooth',
  pattern: true,
  thin: true,
  uppercase: true,
  tips: true,
  hints: true,
  hotkeys: true,
  tab: false,
  focus: false,
  remote: false,
  remember: false,
  copy: false,
  history: [] as string[],
}

function binding(value?: Binding) {
  const valid = (key: unknown) => typeof key === 'string' && /^[a-z0-9_-]{1,24}$/.test(key) && key !== 'ai'
  if (!value || !valid(value.key)) return
  const result: Binding = { key: value.key }
  if (Array.isArray(value.aliases)) result.aliases = value.aliases.filter(valid)
  if (typeof value.color === 'string' && hex.test(value.color)) result.color = value.color
  const icon = value.icon
  if (typeof icon === 'string') {
    const text = icon.slice(5)
    if (isSvg(icon) || (text && icon === 'text:' + letters(text))) result.icon = icon
  }
  if (value.tone === 'light' || value.tone === 'dark') result.tone = value.tone
  if (typeof value.pattern === 'boolean') result.pattern = value.pattern
  return result
}

function read(data: Partial<typeof initial>) {
  const prefs = { ...initial }
  for (const key of Object.keys(initial) as (keyof typeof initial)[]) {
    if (Array.isArray(initial[key]) ? Array.isArray(data[key]) : typeof data[key] === typeof initial[key]) {
      Object.assign(prefs, { [key]: data[key] })
    }
  }
  if (!['light', 'dark', 'auto'].includes(prefs.theme)) prefs.theme = initial.theme
  if (!hex.test(prefs.light)) prefs.light = initial.light
  if (!hex.test(prefs.dark)) prefs.dark = initial.dark
  if (!['smooth', 'fast', 'off'].includes(prefs.motion)) prefs.motion = initial.motion
  const bindings: typeof prefs.bindings = {}
  for (const site of sites) {
    const change = binding(prefs.bindings?.[site.id])
    if (change) bindings[site.id] = change
  }
  prefs.bindings = bindings
  prefs.history = prefs.history.filter((item) => typeof item === 'string')
  prefs.custom = prefs.custom.flatMap(site => {
    const change = binding(site)
    if (!change || typeof site.home !== 'string') return []
    const home = address(site.home)
    const search = typeof site.search === 'string' ? address(site.search)?.href : undefined
    if (!home) return []
    const name = typeof site.name === 'string' && site.name.trim() || home.hostname
    return [{ ...change, name, home: home.href, search, engine: !!search && site.engine === true, ai: !!search && site.ai === true }]
  })
  return prefs
}

export let prefs = { ...initial }
export let book = standard
let snapshot: string | null = null

export function background(mode: 'light' | 'dark', color: string) {
  const style = document.documentElement.style
  style.setProperty('--' + mode, color)
  const text = contrast(color) === 'dark' ? '#000' : '#fff'
  style.setProperty('--' + mode + '-text', color === initial[mode] ? '' : text)
}

function apply(changes: Partial<typeof initial>) {
  if (Object.keys(defaults).some(key => key in changes)) {
    book = catalog(prefs)
    if (!book.web.some(site => site.engine)) {
      prefs.disabled = prefs.disabled.filter(id => id !== initial.engine)
      prefs.deleted = prefs.deleted.filter(id => id !== initial.engine)
      book = catalog(prefs)
    }
    if (!prefs.disabled.includes(prefs.engine)) prefs.engine = book.engine.id
    if (!prefs.disabled.includes(prefs.assistant)) prefs.assistant = book.assistant?.id ?? ''
    prefs.pins = prefs.pins.filter(id => book.ids.has(id))
    prefs.disabled = prefs.disabled.filter(id => book.ids.has(id))
    prefs.deleted = prefs.deleted.filter(id => standard.ids.has(id))
    prefs.order = prefs.order.filter(id => book.ids.has(id))
  }
  const root = document.documentElement
  if (changes.light) background('light', prefs.light)
  if (changes.dark) background('dark', prefs.dark)
  if (root.dataset.theme !== prefs.theme) {
    const theme = () => { root.dataset.theme = prefs.theme }
    if (root.dataset.motion && prefs.motion !== 'off' && document.startViewTransition) {
      // A second theme change can interrupt the first transition.
      document.startViewTransition(theme).ready.catch(error => {
        if (error.name !== 'AbortError') throw error
      })
    } else theme()
  }
  root.dataset.motion = prefs.motion
  root.classList.toggle('plain', !prefs.pattern)
  root.classList.toggle('lower', !prefs.uppercase)
  root.classList.toggle('no-hints', !prefs.tips || !prefs.hints || !prefs.hotkeys)
}

// Another tab may have disabled history or remote suggestions.
export function sync() {
  try {
    const raw = localStorage.getItem('aria')
    if (raw === snapshot) return
    snapshot = raw
    prefs = read(JSON.parse(raw ?? '{}'))
  } catch {
    return
  }
  apply(prefs)
  window.dispatchEvent(new Event('preferences'))
  return true
}

export function backup() {
  sync()
  const { history, ...settings } = prefs
  return JSON.stringify({ app: 'aria', version, settings })
}

// Reject a backup if reading it would silently discard shortcut settings.
function intact(source: any, clean: any) {
  if (!clean) return false
  for (const name of ['key', 'aliases', 'color', 'icon', 'tone', 'pattern', 'name', 'search', 'engine', 'ai']) {
    const [before, after] = [source[name], clean[name]]
    // Text may be normalized, such as a trimmed name or a full address.
    if (typeof before === 'string' && typeof after === 'string') continue
    if (before !== undefined && JSON.stringify(before) !== JSON.stringify(after)) return false
  }
  return true
}

export function restore(raw: string) {
  const file = JSON.parse(raw)
  if (file?.app !== 'aria' || file.version !== version) throw new Error()
  const data = file.settings
  delete data.history
  const keys = Object.keys(initial).filter(key => Object.hasOwn(data, key))
  if (!keys.length) throw new Error()
  const next = read(data)
  for (const key of keys as (keyof typeof initial)[]) {
    const value = data[key]
    if (Array.isArray(value) !== Array.isArray(initial[key])) throw new Error()
    if (key === 'custom') {
      if (value.length !== next.custom.length || !next.custom.every((site, index) => intact(value[index], site))) throw new Error()
    } else if (key === 'bindings') {
      if (sites.some(({ id }) => id in value && !intact(value[id], next.bindings[id]))) throw new Error()
    } else if (Array.isArray(value) ? value.some(item => typeof item !== 'string') : next[key] !== value) throw new Error()
  }
  if (new Set(next.custom.map(site => site.key)).size !== next.custom.length) throw new Error()
  const entries = catalog(next)
  if (!entries.web.some(site => site.engine)) throw new Error()
  const names = [...entries.ids.values()].flatMap(site => site.names)
  if (new Set(names).size !== names.length) throw new Error()
  if (!confirm('Replace all settings, including shortcuts and privacy preferences? Your saved searches will stay on this device.')) return false
  sync()
  next.history = prefs.history
  localStorage.setItem('aria', JSON.stringify(next))
  sync()
  return true
}

function persist() {
  try {
    const raw = JSON.stringify(prefs)
    localStorage.setItem('aria', raw)
    snapshot = raw
  } catch {
    // Storage may be blocked. Keep the in-memory changes.
  }
}

export function save(changes: Partial<typeof initial>) {
  sync()
  Object.assign(prefs, changes)
  if (!changes.history) apply(changes)
  persist()
}

export function remember(term: string) {
  sync()
  if (!prefs.remember || term.length > 4096) return
  prefs.history = [term, ...prefs.history.filter(item => item !== term)].slice(0, 50)
  persist()
}

if (!sync()) apply({})
window.addEventListener('storage', sync)
window.addEventListener('pageshow', sync)
