import type { Site } from './routes'

const icons = document.querySelector<HTMLTemplateElement>('#icons')!.content

// Count visible characters so joined emoji stay intact.
export function letters(text: string) {
  return Array.from(new Intl.Segmenter().segment(text.slice(0, 64).trim()), part => part.segment).slice(0, 2).join('').trimEnd()
}

// Check the SVG root and UTF-8 size for both uploads and backups.
export function isSvg(text: string) {
  if (!text.startsWith('<') || new TextEncoder().encode(text).length > 1024) return false
  return new DOMParser().parseFromString(text, 'image/svg+xml').documentElement instanceof SVGSVGElement
}

export function icon(site: Site) {
  if (site.icon?.startsWith('text:')) {
    const label = document.createElement('span')
    label.className = 'monogram'
    label.textContent = site.icon.slice(5)
    return label
  }
  // Render uploads as images, never as inline markup.
  if (site.icon?.startsWith('<')) {
    const image = new Image()
    image.alt = ''
    image.src = 'data:image/svg+xml,' + encodeURIComponent(site.icon)
    return image
  }
  return icons.getElementById(site.icon ?? '')?.firstElementChild?.cloneNode(true) ?? [...site.name][0].toUpperCase()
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
