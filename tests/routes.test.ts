import assert from 'node:assert/strict'
import test from 'node:test'
import { address, catalog, defaults, resolve } from '../src/routes.ts'

test('every built-in shortcut opens its own website', () => {
  for (const site of catalog(defaults).all) {
    for (const key of site.names) {
      assert.equal(resolve(key).url, site.home, key)
      assert.equal(resolve('!' + key).url, site.home, '!' + key)
    }
  }
})

test('inactive shortcuts stay out of routes, pins, defaults and the Tab cycle', () => {
  const book = catalog({ ...defaults, disabled: ['yt', 'g', 'gpt'], deleted: ['wa'],
    order: ['yt', 'wa', 'claude', 'claude', 'dc', 'missing', 'gh'] })
  assert.equal(book.engine.key, 'ddg')
  assert.equal(book.assistant.key, 'cd')
  assert.deepEqual(book.pins.map(site => site.key), ['gm'])
  assert.deepEqual(book.cycle.map(site => site.key), ['ddg', 'cd', 'gh'])
  assert.ok(book.ids.has('yt'))
  assert.ok(!book.ids.has('wa'))
  for (const key of ['so', 'stackoverflow', 'yt', 'youtube', 'wa', 'gpt']) {
    assert.ok(resolve('!' + key, book).error)
  }
})

test('quotes, legacy syntax and both bang positions agree', () => {
  for (const input of ['YT "jazz & pop"', ' yt  jazz & pop ', 'yt?jazz & pop', '!yt jazz & pop', 'jazz & pop   !yt']) {
    assert.equal(resolve(input).url, 'https://www.youtube.com/results?search_query=jazz%20%26%20pop')
  }
})

test('preserves paths and encodes special characters once', () => {
  assert.equal(resolve('g "jazz" OR "blues"').term, '"jazz" OR "blues"')
  assert.equal(resolve('gh/withastro/astro').url, 'https://github.com/withastro/astro')
  assert.equal(resolve('r/technology').url, 'https://www.reddit.com/r/technology')
  assert.equal(resolve('gh café #2').url, 'https://github.com/search?q=caf%C3%A9%20%232')
  assert.equal(resolve('maps Mumbai').url, 'https://www.google.com/maps/search/?api=1&query=Mumbai')
  assert.equal(resolve('github.com/user/Repo?tab=readme').url, 'https://github.com/user/Repo?tab=readme')
})

test('normal queries stay on the default engine', () => {
  const prefs = { ...defaults, engine: 'ddg' }
  for (const input of ['ai tools', 'githubs', 'what is ai', 'hello!', 'two + two']) {
    assert.equal(resolve(input, catalog(prefs)).url, 'https://duckduckgo.com/?q=' + encodeURIComponent(input))
    assert.ok(resolve(input, catalog(prefs)).plain)
  }
})

test('unknown bangs and unsupported actions keep user input local', () => {
  assert.equal(resolve('! hello').term, 'hello')
  for (const input of ['!nope secret', 'wa private message', 'wa/private message', '!', 'hello !zz', 'hello !']) {
    assert.equal(resolve(input).url, undefined)
    assert.ok(resolve(input).error)
  }
})

test('AI requests have their own routing and clipboard fallback', () => {
  const prefs = { ...defaults, assistant: 'claude' }
  assert.equal(resolve('!ai Say Hello', catalog(prefs)).url, 'https://claude.ai/new?q=Say%20Hello')
  assert.equal(resolve('gpt A+B').url, 'https://chatgpt.com/?q=A%2BB')
  assert.equal(resolve('hello !pplx').url, 'https://www.perplexity.ai/search?q=hello')
  assert.equal(resolve('gemini Explain').url, undefined)
  for (const input of ['gem Explain', 'chat Hello', 'ask this !claude', 'pplx sources']) {
    assert.equal(resolve(input).action, 'Ask')
    assert.ok(!resolve(input).plain)
  }
})

test('direct links reject invalid addresses and use HTTP for local hosts by default', () => {
  for (const text of [
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///etc',
    'https://',
    'https://user:secret@host',
    'https://[invalid',
  ]) {
    assert.equal(address(text), undefined)
    assert.notEqual(resolve(text).action, 'Open')
  }
  assert.equal(address('localhost:4321')?.href, 'http://localhost:4321/')
  assert.equal(address('192.168.1.1/admin')?.href, 'http://192.168.1.1/admin')
  assert.equal(address('https://localhost:8443')?.href, 'https://localhost:8443/')
  assert.equal(address('example.com')?.href, 'https://example.com/')
})

test('remaps update bangs and direct opens while preserving engine and AI choices', () => {
  const book = catalog({ ...defaults, bindings: { g: { key: 'web' }, gh: { key: 'g' }, yt: { key: 'video' }, gpt: { key: 'ask' } } })
  assert.equal(resolve('g/owner/project', book).url, 'https://github.com/owner/project')
  assert.equal(resolve('!web news', book).url, resolve('news', book).url)
  assert.equal(resolve('jazz !video', book).url, resolve('youtube jazz', book).url)
  assert.equal(resolve('!ai hello', book).url, resolve('ask hello', book).url)
  assert.ok(resolve('yt jazz', book).plain)
  assert.equal(book.cycle[1].key, 'video')
})

test('custom engines use their search origin and fall back after removal', () => {
  const site = { key: 'docs', name: 'docs.test', home: 'https://docs.test/', search: 'https://find.test/?q=' }
  const shortcuts = catalog({ ...defaults, custom: [site] })
  assert.equal(resolve('docs', shortcuts).url, site.home)
  assert.equal(resolve('!docs A & B', shortcuts).url, 'https://find.test/?q=A%20%26%20B')

  const prefs = { ...defaults, engine: 'custom:docs' }
  const book = catalog({ ...prefs, custom: [site] })
  assert.equal(resolve('c++ api', book).url, 'https://find.test/?q=c%2B%2B%20api')
  assert.equal(resolve('docs', book).url, site.home)
  assert.equal(resolve('c++ api', catalog(prefs)).url, resolve('c++ api').url)
})

test('custom search links can place the query', () => {
  const site = { key: 'docs', name: 'Docs', home: 'https://docs.test/', search: 'https://docs.test/?q=%s&lang=en' }
  const book = catalog({ ...defaults, custom: [site] })
  assert.equal(resolve('docs a&b $&', book).url, 'https://docs.test/?q=a%26b%20%24%26&lang=en')
})

test('credentials never become searches or shortcuts', () => {
  for (const input of [
    'https://user:pass@example.com/', 'http://user@localhost', 'https://a:b@example.org !g',
    'postgres://user:pass@db.test/app', 'https://user:two words@example.org/', 'g http://user:pa\nss@host',
    'g https://user:two words@example.org/', 'https://first last@example.org !g',
    'g https://user @example.org/', 'https://user @example.org/',
    'gpt review https://user:two words@example.org/', 'https://user:123 words@example.org/',
    'gpt review https://user: two words@example.org/', 'https://example.org: password@example.org/',
  ]) {
    const route = resolve(input)
    assert.ok(route.error)
    assert.equal(route.url, undefined)
    assert.ok(!route.plain)
  }
  assert.equal(resolve('https://example.com/@user').action, 'Open')
  assert.equal(resolve('gpt compare https://example.com with @Aria').action, 'Ask')
  assert.equal(resolve('gpt https://example.org for @Aria').action, 'Ask')
  assert.equal(resolve('gpt http://localhost:3000 fails for me@example.org').action, 'Ask')
  assert.equal(resolve('gpt Rewrite https://example.org Contact: support@example.org').action, 'Ask')
  assert.equal(resolve('gpt Rewrite https://example.org: contact support@example.org').action, 'Ask')
  assert.equal(resolve('gpt why does http://localhost:3000 return 401 for test@example.com').action, 'Ask')
  assert.equal(resolve('gpt Summarise https://example.com\n@sam asked for it').action, 'Ask')
  assert.equal(resolve('gpt compose: redis://cache:6379, notify ops@example.com').action, 'Ask')
})

test('technical queries stay searchable and local links preserve their paths', () => {
  for (const input of ['node.js', 'next.js', 'package.json', 'index.ts', 'config.yml', 'report.pdf', '1.2.3.4foo', '4.18.0.305.el8', 'x/y chromosome', 'w/o sugar', 'g/cm3 to kg', 'g/cm3', 'claude/code', 'maps/reduce tutorial', 'npm error ssh://git@github.com/a/b']) {
    assert.ok(resolve(input).plain, input)
  }
  assert.equal(resolve('localhost').url, 'http://localhost/')
  const local = { key: 'localhost', name: 'Dev', home: 'http://localhost:4321/' }
  assert.equal(resolve('localhost', catalog({ ...defaults, custom: [local] })).url, local.home)
  assert.equal(resolve('localhost/admin').url, 'http://localhost/admin')
  assert.equal(resolve('[::1]:8080').url, 'http://[::1]:8080/')
  assert.equal(resolve('gh/a/b?tab=issues#top').url, 'https://github.com/a/b?tab=issues#top')
  assert.equal(resolve('https://node.js').action, 'Open')
  assert.equal(resolve('obsidian.md').action, 'Open')
  assert.equal(resolve('example.org/main.js').url, 'https://example.org/main.js')
})
