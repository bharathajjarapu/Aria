export type Binding = {
  key: string
  aliases?: string[]
  color?: string
  icon?: string
  tone?: string
  pattern?: boolean
}

export type Site = Binding & {
  id?: string
  name: string
  home: string
  search?: string
  path?: string
  engine?: boolean
  ai?: boolean
}

const engines: Site[] = [
  { name: 'Google', key: 'g', home: 'https://www.google.com', search: '/search?q=' },
  { name: 'DuckDuckGo', key: 'ddg', aliases: ['dd', 'duck'], home: 'https://duckduckgo.com', search: '/?q=', color: '#ff9865' },
  { name: 'Brave', key: 'brave', home: 'https://search.brave.com', search: '/search?q=', color: '#ff8053' },
  { name: 'Bing', key: 'bing', home: 'https://www.bing.com', search: '/search?q=', color: '#5ed4d5' },
  { name: 'Startpage', key: 'st', home: 'https://www.startpage.com', search: '/do/search?q=', color: '#a7a5fc' },
  { name: 'Qwant', key: 'qw', home: 'https://www.qwant.com', search: '/?q=', color: '#81c8ff' },
  { name: 'Yandex', key: 'ya', home: 'https://ya.ru', search: '/search/?text=', color: '#ffcb55' },
].map(site => ({ ...site, engine: true }))

const assistants: Site[] = [
  { name: 'ChatGPT', key: 'gpt', aliases: ['cgpt', 'chat'], home: 'https://chatgpt.com', search: '/?q=', color: '#75d6b9' },
  { name: 'Claude', id: 'claude', key: 'cd', home: 'https://claude.ai', search: '/new?q=', color: '#ea9775' },
  { name: 'Perplexity', id: 'p', key: 'pplx', home: 'https://www.perplexity.ai', search: '/search?q=', color: '#7acdd0' },
  { name: 'Gemini', id: 'gemini', key: 'gem', home: 'https://gemini.google.com/app', color: '#9ebeff' },
  { name: 'Grok', key: 'grok', home: 'https://grok.com', search: '/?q=', color: '#b6bdc8' },
].map(site => ({ ...site, ai: true }))

export const sites = [
  { name: 'YouTube', key: 'yt', aliases: ['y'], home: 'https://www.youtube.com', search: '/results?search_query=', path: 'https://youtu.be/', color: '#ff2929' },
  { name: 'WhatsApp', key: 'wa', aliases: ['wapp'], home: 'https://web.whatsapp.com', color: '#54dc89' },
  { name: 'GitHub', key: 'gh', aliases: ['git'], home: 'https://github.com', search: '/search?q=', path: '/', color: '#b9b5e6' },
  { name: 'Reddit', key: 'r', aliases: ['rd'], home: 'https://www.reddit.com', search: '/search/?q=', path: '/r/', color: '#ff7745' },
  { name: 'Wikipedia', key: 'w', aliases: ['wiki'], home: 'https://en.wikipedia.org', search: '/wiki/Special:Search?search=', path: '/wiki/' },
  { name: 'Spotify', key: 'sp', home: 'https://open.spotify.com', search: '/search/', path: '/track/', color: '#50dc7d' },
  { name: 'Maps', key: 'maps', home: 'https://www.google.com/maps', search: '/maps/search/?api=1&query=', color: '#80d6ae' },
  { name: 'Images', key: 'img', home: 'https://images.google.com', search: '/search?udm=2&q=', color: '#94baff' },
  { name: 'Gmail', key: 'gm', aliases: ['mail'], home: 'https://mail.google.com', search: '/mail/u/0/#search/', color: '#ff8576' },
  { name: 'Drive', key: 'gd', aliases: ['gdrive'], home: 'https://drive.google.com', search: '/drive/search?q=', color: '#ffda73' },
  { name: 'Instagram', key: 'ig', home: 'https://www.instagram.com', path: '/', color: '#ff88af' },
  { name: 'X', key: 'x', aliases: ['twitter'], home: 'https://x.com', search: '/search?q=', path: '/' },
  { name: 'Telegram', key: 'tg', home: 'https://web.telegram.org', path: 'https://t.me/', color: '#70c7ff' },
  { name: 'Discord', key: 'dc', home: 'https://discord.com/app', color: '#a1a7ff' },
  { name: 'Translate', key: 'tr', home: 'https://translate.google.com', search: '/?text=', color: '#9cc6ff' },
  { name: 'Netflix', key: 'nf', home: 'https://www.netflix.com', search: '/search?q=', color: '#ff4848' },
  { name: 'Twitch', key: 'tw', home: 'https://www.twitch.tv', search: '/search?term=', path: '/', color: '#bd94ff' },
  { name: 'LinkedIn', key: 'li', home: 'https://www.linkedin.com', search: '/search/results/all/?keywords=', color: '#70bdff' },
  { name: 'Amazon', key: 'amz', home: 'https://www.amazon.com', search: '/s?k=', color: '#ffbd54' },
  { name: 'Slack', key: 'sl', home: 'https://app.slack.com', color: '#e694c4' },
  { name: 'VK', key: 'vk', home: 'https://vk.com', path: '/', color: '#80bfff' },
  ...assistants, ...engines,
].map((site: Site) => ({ ...site, id: site.id ?? site.key }))

export const defaults = {
  engine: 'g', assistant: 'gpt', custom: [] as Site[],
  bindings: {} as Record<string, Binding | undefined>,
  disabled: ['qw', 'ya', 'bing'], deleted: [] as string[],
  order: ['g', 'yt', 'gpt', 'claude', 'gemini', 'gh', 'sp', 'gm', 'gd', 'x', 'tr', 'nf', 'amz'],
  pins: ['yt', 'wa', 'gm', 'gpt'],
}

export function catalog(prefs: typeof defaults) {
  const custom = prefs.custom.map(site => ({ ...site, id: 'custom:' + site.key, names: [site.key, ...site.aliases ?? []] }))
  // Pins and defaults use the original ID even after a shortcut changes.
  const builtins = sites.filter(site => !prefs.deleted.includes(site.id)).map(site => {
    const change = prefs.bindings[site.id]
    const key = change?.key ?? site.key
    const aliases = change?.aliases ?? [site.name.toLowerCase(), ...site.aliases ?? []].filter(alias => alias !== site.key)
    return { ...site, icon: site.id, ...change, names: [...new Set([key, ...aliases])] }
  })
  const library = [...custom, ...builtins]
  const ids = new Map(library.map(site => [site.id, site]))
  const enabled = (site: { id: string }) => !prefs.disabled.includes(site.id)
  const all = library.filter(enabled)
  const pins = [...new Set(prefs.pins)].flatMap(id => all.find(site => site.id === id) ?? [])
  const lookup = new Map(all.flatMap(site => site.names.map(name => [name, site] as const)))
  const web = [...builtins.filter(site => site.engine), ...custom.filter(site => site.search && !site.ai)].filter(enabled)
  const bots = [...builtins, ...custom].filter(site => site.ai && enabled(site))
  const engine = web.find(site => site.id === prefs.engine) ?? web[0]
  const assistant = bots.find(site => site.id === prefs.assistant) ?? bots[0]
  const order = [...new Set([engine?.id, ...prefs.order])].filter(id => ids.get(id)?.search || ids.get(id)?.ai)
  const cycle = order.map(id => ids.get(id)!).filter(enabled)
  return { all, ids, lookup, web, bots, engine, assistant, pins, order, cycle }
}

export type Entry = ReturnType<typeof catalog>['all'][number]
export const standard = catalog(defaults)

// Treat these bare filenames as searches.
const files = /^[\w.-]+\.([cm]?[jt]sx?|json|ya?ml|toml|xml|csv|txt|log|sql|pdf|docx?|xlsx?|pptx?|html?|s?css|svg|png|jpe?g|gif|webp|php|go)$/i

export function address(text: string) {
  if (/\s/.test(text)) return
  const explicit = /^https?:\/\//i.test(text)
  const local = /^(localhost|\[::1\]|(?:\d+\.){3}\d+)(?=[:/?#]|$)/i.test(text)
  if (!explicit && !local) {
    if (!/^(?:[\w-]+\.)+[a-z]{2,}(?=[:/?#]|$)/i.test(text)) return
    if (files.test(text)) return
  }
  try {
    const url = new URL(explicit ? text : (local ? 'http://' : 'https://') + text)
    if (!url.username && !url.password) return url
  } catch {
    return
  }
}

type Route = {
  site: Site
  action: 'Search' | 'Ask' | 'Open' | 'Choose' | 'Blocked'
  term: string
  url?: string
  plain?: boolean
  phrase?: string
  error?: string
}

function search(site: Site, term: string) {
  if (!site.search) return
  const link = new URL(site.search, site.home).href
  const text = encodeURIComponent(term)
  return link.includes('%s') ? link.replace('%s', text) : link + text
}

const trailing = /\s!([\w-]*)$/

export function query(key: string, term: string) {
  const text = key + ' ' + term
  // An explicit prefix keeps a trailing bang in the search text.
  return trailing.test(text) ? '!' + text : text
}

// URL parsing can mistake prose after a valid address for a username.
function credentials(input: string, term: string) {
  if (!input.includes('@')) return false
  const text = input.replace(/(https?:\/\/[\w.-]+\.[a-z]+): (?=[^\s@]+ )/gi, '$1 ')
  if (/https?:[\\/]+[^/?#\s]*@|:\/\/[^/?#\s@:]*:(?!\d+[,;]?\s)[^/?#]*@/i.test(text)) return true
  const [first, second] = term.split(/\s+/, 2)
  if (second && !second.includes('@') && address(first)) return false
  try {
    const url = new URL(term)
    return /^https?:$/.test(url.protocol) && !!(url.username || url.password)
  } catch {
    return false
  }
}

export function resolve(input: string, book = standard): Route {
  const raw = input.trim().toWellFormed()
  const { engine, assistant, lookup } = book
  const suffix = !raw.startsWith('!') && raw.match(trailing)
  const [, name = '', mark = '', rest = ''] = raw.match(/^!?([\w-]*)([?/\s]|$)(.*)/s) ?? []
  const bang = !!suffix || raw.startsWith('!')
  const key = (suffix ? suffix[1] : name).toLowerCase()
  const site = bang && key === 'ai' ? assistant : lookup.get(key)
  const part = suffix ? raw.slice(0, suffix.index) : rest
  const term = part.trim().replace(/^"([^"]+)"$/, '$1')
  if (credentials(raw, site || bang ? term : raw)) {
    return { site: engine, action: 'Blocked', term: '', error: 'Remove the username and password from the URL.' }
  }
  if (site && !term) return { site, term, action: 'Open', url: site.home }
  const link = address(raw)
  if (link) {
    return { site: { name: link.hostname, home: link.href, key: '' }, action: 'Open', term: raw, url: link.href }
  }
  const path = !suffix && mark === '/'
  // A slash can also be part of a search, such as “g/cm3 to kg”.
  if (!bang && (!site || (path && (site.path ? /\s/.test(part) : site.search || site.ai)))) {
    return { site: engine, term: raw, action: 'Search', plain: true, url: search(engine, raw) }
  }
  if (!site) return { site: engine, action: 'Choose', term, error: 'Choose a shortcut.' }
  if (path && site.path) {
    return { site, action: 'Open', term, url: new URL(new URL(site.path, site.home) + term).href }
  }
  if (!path && (site.search || site.ai)) {
    // A full name like “Claude” can also be the subject of a web search.
    const named = !bang && mark !== '?' && key === site.name.toLowerCase() && site !== engine
    const url = search(site, term)
    // Servers reject very long links, so long prompts are copied instead.
    const long = site.ai && url && url.length > 8000
    return { site, action: site.ai ? 'Ask' : 'Search', term, url: long ? undefined : url, phrase: named ? raw : undefined }
  }
  return { site, action: 'Choose', term, error: 'This shortcut only opens a site.' }
}
