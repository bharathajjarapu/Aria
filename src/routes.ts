export type Binding = {
  key: string
  aliases?: string[]
  color?: string
  icon?: string
  tone?: string
  pattern?: boolean
}

export type Site = Binding & {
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
  { name: 'ChatGPT', key: 'gpt', aliases: ['cgpt'], home: 'https://chatgpt.com', search: '/?q=', color: '#75d6b9' },
  { name: 'Claude', key: 'claude', home: 'https://claude.ai', search: '/new?q=', color: '#ea9775' },
  { name: 'Perplexity', key: 'p', aliases: ['pplx'], home: 'https://www.perplexity.ai', search: '/search?q=', color: '#7acdd0' },
  { name: 'Gemini', key: 'gemini', home: 'https://gemini.google.com/app', color: '#9ebeff' },
  { name: 'Grok', key: 'grok', home: 'https://grok.com', search: '/?q=', color: '#b6bdc8' },
].map(site => ({ ...site, ai: true }))

export const sites: Site[] = [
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
]

type Preferences = {
  engine: string
  assistant: string
  custom: Site[]
  bindings: Record<string, string | Binding>
  disabled: string[]
  deleted: string[]
  order: string[]
  pins: string[]
}

export const defaults: Preferences = {
  engine: 'g', assistant: 'gpt', custom: [],
  bindings: {
    gpt: { key: 'gpt', aliases: ['chatgpt', 'cgpt', 'chat'], color: '#75d6b9' },
    claude: { key: 'cd', aliases: ['claude'], color: '#ea9775' },
    p: { key: 'pplx', aliases: ['perplexity'], color: '#7acdd0' },
    gemini: { key: 'gem', aliases: ['gemini'], color: '#9ebeff' },
  },
  disabled: ['qw', 'ya', 'bing'], deleted: [],
  order: ['g', 'yt', 'gpt', 'claude', 'gemini', 'gh', 'sp', 'gm', 'gd', 'x', 'tr', 'nf', 'amz'],
  pins: ['yt', 'wa', 'gm', 'gpt'],
}

export function catalog(prefs: Preferences) {
  // Pins and defaults use the original ID even after a shortcut changes.
  const builtins = sites.filter(site => !prefs.deleted.includes(site.key)).map(site => {
    const value = prefs.bindings[site.key]
    const change = typeof value === 'string' ? { key: value } : value
    const key = change?.key ?? site.key
    const name = site.name.toLowerCase().replaceAll(' ', '')
    const aliases = change?.aliases ?? [name, ...site.aliases ?? []].filter(alias => alias !== site.key)
    return { ...site, icon: site.key, ...change, id: site.key, key, names: [...new Set([key, ...aliases])] }
  })
  const custom = prefs.custom.map(site => ({ ...site, id: 'custom:' + site.key, names: [site.key, ...site.aliases ?? []] }))
  const library = [...custom, ...builtins]
  const ids = new Map(library.map(site => [site.id, site]))
  const enabled = (site: { id: string }) => !prefs.disabled.includes(site.id)
  const all = library.filter(enabled)
  const pins = [...new Set(prefs.pins.filter(id => ids.has(id) && !prefs.disabled.includes(id)))]
  const lookup = new Map<string, typeof all[number]>()
  for (const site of all) {
    for (const name of site.names) lookup.set(name, site)
  }
  const web = [...builtins.filter(site => site.engine), ...custom.filter(site => site.search && !site.ai)].filter(enabled)
  const bots = [...builtins, ...custom].filter(site => site.ai && enabled(site))
  const engine = web.find(site => site.id === prefs.engine) ?? web[0]
  const assistant = bots.find(site => site.id === prefs.assistant) ?? bots[0]
  const destinations = new Set(library.filter(site => site.search || site.ai).map(site => site.id))
  const first = prefs.order.length ? prefs.order : ['yt', 'gpt', 'claude', 'p', 'gh', ...destinations]
  const order = [...new Set([engine?.id, ...first])].filter(id => destinations.has(id))
  const cycle = order.map(id => ids.get(id)!).filter(enabled)
  return { all, ids, lookup, web, bots, engine, assistant, pins, order, cycle }
}

export type Entry = ReturnType<typeof catalog>['all'][number]
export const standard = catalog(defaults)

export function address(text: string) {
  if (/\s/.test(text)) return
  const explicit = /^https?:\/\//i.test(text)
  const local = /^(localhost|\[::1\]|(?:\d+\.){3}\d+)(?=[:/?#]|$)/i.test(text)
  if (!explicit && !local) {
    if (!/^(?:[\w-]+\.)+[a-z]{2,}(?=[:/?#]|$)/i.test(text)) return
    if (/^[\w.-]+\.(js|jsx|tsx|json|txt|html|css)$/i.test(text)) return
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
  if (site.search) return new URL(site.search, site.home).href + encodeURIComponent(term)
}

const trailing = /\s!([\w-]*)$/

export function query(key: string, term: string) {
  const text = key + ' ' + term
  // An explicit prefix keeps a trailing bang in the search text.
  return trailing.test(text) ? '!' + text : text
}

export function resolve(input: string, book = standard): Route {
  const raw = input.trim().toWellFormed()
  const { engine, assistant, lookup } = book
  // Never fall back to a web search for a URL containing credentials.
  if (/https?:[\\/]+[^/?#\s]*@/i.test(raw)) {
    return { site: engine, action: 'Blocked', term: '', error: 'Remove the username and password from the URL.' }
  }
  const link = address(raw)
  if (link) {
    const site = { name: link.hostname, home: link.href, key: '' }
    return { site, action: 'Open', term: '', url: site.home }
  }

  const suffix = !raw.startsWith('!') && raw.match(trailing)
  const match = raw.match(/^!?([\w-]+)([?/]|\s+|$)(.*)$/s)
  const bang = !!suffix || raw.startsWith('!')
  const key = (suffix ? suffix[1] : match?.[1] ?? '').toLowerCase()
  const site = bang && key === 'ai' ? assistant : lookup.get(key)
  const part = suffix ? raw.slice(0, suffix.index) : match?.[3] ?? ''
  const term = part.trim().replace(/^"([^"]+)"$/, '$1')
  const path = !suffix && match?.[2] === '/'
  if (!bang && path && (site?.path || site?.engine) && /\s/.test(part)) {
    return { site: engine, term: raw, action: 'Search', plain: true, url: search(engine, raw) }
  }
  if (site && !term) return { site, term, action: 'Open', url: site.home }
  if (site && path && site.path) {
    const base = site.path.startsWith('https:') ? site.path : site.home + site.path
    return { site, action: 'Open', term, url: new URL(base + term).href }
  }
  if (site && !path && (site.search || site.ai)) {
    // A full name like “Claude” can also be the subject of a web search.
    const named = !bang && match?.[2] !== '?' && key === site.name.toLowerCase() && site !== engine
    return { site, action: site.ai ? 'Ask' : 'Search', term, url: search(site, term), phrase: named ? raw : undefined }
  }
  if (bang || site) {
    return { site: site ?? engine, action: 'Choose', term, error: site ? 'This shortcut only opens a site' : 'Choose a shortcut' }
  }
  return { site: engine, term: raw, action: 'Search', plain: true, url: search(engine, raw) }
}
