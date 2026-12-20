import type { Site } from './routes'

const icons = document.querySelector<HTMLTemplateElement>('#icons')!.content

export function icon(site: Site) {
  const mark = site.icon && icons.getElementById(site.icon)?.firstElementChild
  return mark ? mark.cloneNode(true) : [...site.name][0].toUpperCase()
}

// Choose dark or light text for a background color.
export function contrast(color: string) {
  const [red, green, blue] = color.slice(1).match(/../g)!.map(pair => {
    const channel = parseInt(pair, 16) / 255
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
  })
  return .2126 * red + .7152 * green + .0722 * blue > .179 ? 'dark' : 'light'
}

export function paint(element: HTMLElement, site: Site) {
  const style = element.style
  const color = site.color
  const tone = site.tone ?? (color && contrast(color))
  const label = tone === 'light' ? '#fff' : '#18181b'
  style.setProperty('--brand', color ?? 'var(--neutral)')
  style.setProperty('--label', tone ? label : 'light-dark(#18181b, #fff)')
  style.setProperty('--texture', site.pattern == null ? '' : site.pattern ? 'block' : 'none')
}
