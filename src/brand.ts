import type { Site } from './routes'

const icons = document.querySelector<HTMLTemplateElement>('#icons')!.content

export function icon(site: Site) {
  const mark = site.icon && icons.getElementById(site.icon)?.firstElementChild
  return mark ? mark.cloneNode(true) : [...site.name][0].toUpperCase()
}

export function paint(element: HTMLElement, site: Site) {
  const style = element.style
  const color = site.color
  const [red, green, blue] = color?.slice(1).match(/../g)?.map(pair => parseInt(pair, 16)) ?? [0, 0, 0]
  const light = site.tone ? site.tone === 'light' : red * .299 + green * .587 + blue * .114 < 100
  style.setProperty('--brand', color ?? 'var(--neutral)')
  style.setProperty('--label', light ? '#fff' : '#18181b')
  style.setProperty('--texture', site.pattern == null ? '' : site.pattern ? 'block' : 'none')
}
