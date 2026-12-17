import { background, initial, prefs, save } from './preferences'

function clamp(value: number) {
  return Math.max(0, Math.min(1, value))
}

for (const root of document.querySelectorAll<HTMLElement>('.picker')) {
  const trigger = root.querySelector('button')!
  const mode = trigger.id as 'light' | 'dark' | 'shortcut'
  const panel = root.querySelector<HTMLElement>('[popover]')!
  const [shade, spectrum] = root.querySelectorAll<HTMLElement>('[role=slider]')
  const hex = root.querySelector('input')!
  const code = root.querySelector('code')!
  const colors = root.querySelectorAll<HTMLButtonElement>('.palette button')
  const reset = root.querySelector<HTMLButtonElement>('.restore')!
  let hue = 0
  let saturation = 0
  let brightness = 0

  function fallback() {
    return mode === 'shortcut' ? trigger.dataset.default ?? '' : initial[mode]
  }

  // Keep the current hue on grays so the next drag restores color.
  function read(color: string) {
    const [red, green, blue] = color.slice(1).match(/../g)!.map(pair => parseInt(pair, 16))
    const high = Math.max(red, green, blue)
    const span = high - Math.min(red, green, blue)
    brightness = high / 255
    saturation = high ? span / high : 0
    if (!span) return
    const sector = high === red ? (green - blue) / span
      : high === green ? 2 + (blue - red) / span : 4 + (red - green) / span
    hue = (sector + 6) % 6 / 6
  }

  function show(color: string, sliding = false) {
    trigger.value = color
    code.textContent = color || 'Default'
    hex.value = color || '#aaaaaa'
    root.style.setProperty('--swatch', hex.value)
    reset.disabled = color === fallback()
    for (const button of colors) button.ariaPressed = String(button.value === color)
    if (!sliding) read(hex.value)
    panel.style.setProperty('--hue', 'hsl(' + hue * 360 + ' 100% 50%)')
    spectrum.style.setProperty('--left', hue * 100 + '%')
    shade.style.setProperty('--left', saturation * 100 + '%')
    shade.style.setProperty('--top', (1 - brightness) * 100 + '%')
    spectrum.ariaValueNow = String(Math.round(hue * 360))
    shade.ariaValueNow = String(Math.round(saturation * 100))
    shade.ariaValueText = shade.ariaValueNow + '% saturation, ' + Math.round(brightness * 100) + '% brightness'
  }

  function commit() {
    if (mode !== 'shortcut' && trigger.value !== prefs[mode]) save({ [mode]: trigger.value })
  }

  function choose(color: string, sliding = false) {
    show(color, sliding)
    if (mode === 'shortcut') trigger.dispatchEvent(new Event('input', { bubbles: true }))
    else if (sliding) background(mode, color)
    else commit()
  }

  // Red, green and blue peak two hue sectors apart.
  function channel(offset: number) {
    const sector = (hue * 6 + offset) % 6
    const level = 1 - saturation * clamp(Math.min(sector, 4 - sector))
    return Math.round(255 * brightness * level).toString(16).padStart(2, '0')
  }

  for (const slider of [shade, spectrum]) {
    function move(left: number, top: number) {
      if (slider === spectrum) hue = clamp(left)
      else {
        saturation = clamp(left)
        brightness = clamp(1 - top)
      }
      choose('#' + channel(5) + channel(3) + channel(1), true)
    }

    slider.onpointerdown = event => {
      if (event.button || !event.isPrimary) return
      const box = slider.getBoundingClientRect()
      slider.setPointerCapture(event.pointerId)
      const drag = (point: PointerEvent) => {
        if (point.pointerId !== event.pointerId) return
        move((point.clientX - box.left) / box.width, (point.clientY - box.top) / box.height)
      }
      slider.onpointermove = drag
      drag(event)
    }
    slider.onlostpointercapture = () => {
      slider.onpointermove = null
      commit()
    }
    slider.onkeydown = event => {
      const { key } = event
      const step = event.shiftKey ? .1 : .01
      const horizontal = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0
      const vertical = key === 'ArrowDown' ? -step : key === 'ArrowUp' ? step : 0
      let left = slider === spectrum ? hue + horizontal + vertical : saturation + horizontal
      if (key === 'Home') left = 0
      else if (key === 'End') left = 1
      else if (!horizontal && !vertical) return
      event.preventDefault()
      move(left, 1 - brightness - vertical)
    }
    slider.onkeyup = commit
  }
  panel.onbeforetoggle = event => {
    if (event.newState === 'closed') commit()
  }
  for (const button of colors) button.onclick = () => choose(button.value)
  reset.onclick = () => choose(fallback())
  hex.oninput = event => {
    event.stopPropagation()
    const color = hex.value.replace(/^#/, '').toLowerCase()
    if (/^[a-f0-9]{6}$/.test(color)) choose('#' + color)
  }
  hex.onfocus = () => hex.select()
  hex.onblur = () => hex.value = trigger.value || '#aaaaaa'
  hex.onkeydown = event => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    panel.hidePopover()
  }
  if (mode === 'shortcut') trigger.onchange = () => show(trigger.value)
  else {
    window.addEventListener('preferences', () => show(prefs[mode]))
    show(prefs[mode])
  }
}
