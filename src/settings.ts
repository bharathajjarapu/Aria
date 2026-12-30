import './picker'
import { backup, book, initial, prefs, restore, save } from './preferences'

const dialog = document.querySelector<HTMLDialogElement>('#settings')!
const tabs = dialog.querySelectorAll<HTMLButtonElement>('nav button')
const sections = dialog.querySelectorAll('section')
const title = dialog.querySelector('h1')!
const article = dialog.querySelector('article')!
const clear = dialog.querySelector<HTMLButtonElement>('#clear')!
const file = dialog.querySelector<HTMLInputElement>('#file')!
const notice = dialog.querySelector('#notice')!
const shortcuts = dialog.querySelector<HTMLElement>('#shortcuts')!
const reset = dialog.querySelector<HTMLTemplateElement>('#reset')!.content
const fields = dialog.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.group select, [role=switch]')

const access = {
  origins: ['https://suggestqueries.google.com/*'],
  ...(location.protocol === 'moz-extension:' && { data_collection: ['searchTerms'] }),
}
declare const chrome: {
  permissions: {
    request(options: typeof access): Promise<boolean>
    getAll(): Promise<typeof access>
    contains(options: typeof access): Promise<boolean>
    remove(options: typeof access): Promise<boolean>
    onRemoved: { addListener(listener: () => void): void }
  }
}
const permissions = import.meta.env.MODE === 'extension' ? chrome.permissions : undefined

if (permissions) {
  // Keep suggestions and Google access in step after an import or a browser change.
  const check = async () => {
    const { origins, data_collection } = await permissions.getAll()
    const host = origins.includes(access.origins[0])
    const consent = data_collection?.includes('searchTerms')
    if (prefs.remote && host && (!access.data_collection || consent)) return
    if (prefs.remote) {
      save({ remote: false })
      update()
    }
    if (host || consent) await permissions.remove(access)
  }
  permissions.onRemoved.addListener(check)
  window.addEventListener('preferences', check)
  check()
}

// Refresh open settings without closing an unsaved shortcut.
function update() {
  if (dialog.open && (shortcuts.hidden || shortcuts.querySelector('form')!.hidden)) refresh()
}

function refresh() {
  if (!shortcuts.hidden) {
    import('./shortcuts').then(module => module.refresh())
    return
  }
  clear.disabled = !prefs.history.length
  dialog.querySelector('#count')!.textContent = 'Saved searches · ' + prefs.history.length
  for (const field of fields) {
    const name = field.name as keyof typeof prefs
    if (field instanceof HTMLInputElement) field.checked = !!prefs[name]
    else if (name === 'engine' || name === 'assistant') {
      const choices = name === 'engine' ? book.web : book.bots
      field.options.length = 0
      field.disabled = !choices.length
      if (field.disabled) field.add(new Option('None enabled', ''))
      else field.append(...choices.map(site => new Option(site.name, site.id)))
      field.value = book[name]?.id ?? ''
    } else field.value = String(prefs[name])
    const reset = field.parentElement!.querySelector<HTMLButtonElement>('.reset')!
    reset.hidden = prefs[name] === initial[name] ||
      (field instanceof HTMLSelectElement && !field.querySelector(`option[value="${initial[name]}"]`))
  }
}

for (const field of fields) {
  const name = field.name as keyof typeof prefs
  const button = reset.firstElementChild!.cloneNode(true) as HTMLButtonElement
  button.title = 'Reset ' + field.labels![0].textContent
  field.before(button)
  button.onclick = () => {
    change(initial[name])
    field.focus()
  }
  field.onchange = () => change(field instanceof HTMLInputElement ? field.checked : field.value)

  async function change(value: typeof initial[typeof name]) {
    if (permissions && name === 'remote') {
      if (value) value = await permissions.request(access).catch(() => false)
      else permissions.remove(access)
    }
    save({ [name]: value })
    refresh()
  }
}

dialog.querySelector<HTMLButtonElement>('#export')!.onclick = () => {
  notice.textContent = ''
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }))
  link.download = 'Aria-' + new Date().toLocaleDateString('sv-SE') + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
dialog.querySelector<HTMLButtonElement>('#import')!.onclick = () => file.click()
file.onchange = async () => {
  const selected = file.files?.[0]
  if (!selected) return
  file.value = ''
  notice.textContent = ''
  notice.classList.remove('error')
  try {
    if (!restore(await selected.text())) return
    const blocked = permissions && prefs.remote && !await permissions.contains(access)
    notice.textContent = 'Settings imported.' + (blocked ? ' Turn on Google suggestions again under Privacy.' : '')
  } catch (error) {
    notice.classList.add('error')
    notice.textContent = error instanceof DOMException
      ? 'Could not read or save the backup.'
      : 'Choose a valid Aria backup.'
  }
}
clear.onclick = () => {
  save({ history: [] })
  refresh()
  dialog.querySelector<HTMLInputElement>('#remember')!.focus()
}
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(button => button.removeAttribute('aria-current'))
  tab.setAttribute('aria-current', 'page')
  title.textContent = tab.dataset.heading ?? tab.textContent
  sections.forEach(section => section.hidden = section.id !== tab.getAttribute('aria-controls'))
  article.scrollTop = 0
  refresh()
}))
window.addEventListener('preferences', update)
document.querySelector<HTMLButtonElement>('#mode')!.onclick = () => {
  const dark = prefs.theme === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : prefs.theme === 'dark'
  save({ theme: dark ? 'light' : 'dark' })
  document.querySelector<HTMLElement>('#query')!.focus()
}
document.querySelector<HTMLButtonElement>('#gear')!.onclick = () => {
  notice.textContent = ''
  refresh()
  dialog.showModal()
  import('./shortcuts')
}
