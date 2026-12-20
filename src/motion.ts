import { prefs } from './preferences'

const main = document.querySelector('main')!
const target = document.querySelector<HTMLButtonElement>('#target')!
const surface = document.querySelector<HTMLElement>('#surface')!
const edge = document.querySelector('#edge')!
let points: number[] = []
let stroke = 0
let frame = 0
let state: 'idle' | 'active' | 'leaving' = 'idle'
let finish: (() => void) | undefined

export function leave(done: () => void, quick: boolean) {
  if (quick) done()
  else finish = done
  if (quick || !surface.hidden || state !== 'active') morph('leaving')
}

function complete() {
  const done = finish
  finish = undefined
  done?.()
}

function spring(progress: number) {
  if (progress === 1) return 1
  const phase = 15 * progress
  return 1 - Math.exp(-9 * progress) * (Math.cos(phase) + .6 * Math.sin(phase))
}

function sweep(progress: number) {
  return progress * progress * (3 - 2 * progress)
}

function draw(shape: number[], panel: boolean) {
  points = shape
  const [left, top, outer, rise, inner, bend, tip, label] = shape
  const height = innerHeight
  const path = `M${left},${top} C${outer},${rise} ${inner},${bend} ${tip},${height / 2}
    C${inner},${height - bend} ${outer},${height - rise} ${left},${height - top}`
  edge.setAttribute('d', path)
  if (surface.hidden === panel) surface.hidden = !panel
  if (panel) target.style.translate = `${label}px -50%`
}

export function morph(next: typeof state, resize = false) {
  if (next !== 'leaving') finish = undefined
  const weight = prefs.thin ? 6 : 15
  if (stroke !== weight) {
    stroke = weight
    main.style.setProperty('--stroke', stroke + 'px')
    resize = true
  }
  if (state === next && !resize) return
  const returning = state === 'leaving'
  state = next
  if (state === 'active') document.documentElement.classList.remove('intro')
  cancelAnimationFrame(frame)
  main.dataset.state = state
  target.disabled = state !== 'active'

  const height = innerHeight
  const center = innerWidth / 2
  const size = Math.min(height, innerWidth * 0.84) / 10
  const width = size * 5
  const middle = height / 2
  const base = -stroke / 2 - 1
  const far = innerWidth * 2
  const label = (width - stroke) / 2
  const duration = resize ? 0 : Number(getComputedStyle(main).getPropertyValue('--duration'))
  const line = [base, 0, base, 0, base, height * 0.3, base, 0]
  const flat = [base, 0, base, 0, base, 0, base, 0]
  const open = [base, 0, base, height * 0.4, width + base, height * 0.3, width + base, 0]
  const forward = [...open.slice(0, 6), far + base, center - label]
  const margin = base - height * .002
  const cover = [base, margin, far * 2 + base, margin, far + base, margin, far + base, center - label]
  const closed = [...flat.slice(0, 7), -label * 2]

  const top = middle - size
  const left = center - size / 2
  const idle = [left, top, left, top, left + size, middle, left + size, 0]
  const bent = [0, top, 0, top, size, middle - size * .2, size, 0]
  if (!duration) {
    draw(state === 'idle' ? idle : state === 'active' ? open : cover, state !== 'idle')
    if (state === 'leaving') complete()
    return
  }

  const start = points
  const panel = !surface.hidden
  let last = performance.now()
  let elapsed = 0

  function blend(from: number[], to: number[], progress: number) {
    return from.map((value, index) => value + (to[index] - value) * progress)
  }

  // Overlap the flight and flattening, then reverse both on clear.
  function fly(from: number[], progress: number) {
    const travel = sweep(Math.min(1, progress / .82))
    const stretch = sweep(Math.max(0, (progress - .58) / .42))
    draw(blend(blend(from, bent, travel), line, stretch), false)
  }

  function paint(now: number) {
    // Finish the chevron flight faster when Enter is already queued.
    const speed = finish && state === 'active' ? 2 : 1
    elapsed += Math.max(0, now - last) * speed / duration
    last = now
    if (state === 'leaving') {
      const source = panel ? start : flat
      const progress = Math.min(1, elapsed / .7)
      const travel = progress ** 3 * (10 - 15 * progress + 6 * progress ** 2)
      // Start expanding as the tip crosses the right edge.
      const expand = Math.min(1, Math.max(0, (elapsed - .3) / .75))
      draw(blend(blend(source, forward, travel), cover, expand ** 2), true)
      if (expand === 1) return complete()
    } else if (returning && state === 'active') {
      draw(blend(start, open, sweep(Math.min(1, elapsed))), true)
      if (elapsed >= 1) return
    } else if (state === 'active') {
      if (finish && elapsed >= 1) return morph('leaving')
      if (!panel && elapsed < 1) {
        fly(start, elapsed)
      } else {
        const progress = Math.min(1, (elapsed - (panel ? 0 : 1)) / 2.5)
        draw(blend(panel ? start : flat, open, spring(progress)), true)
        if (progress === 1) return
      }
    } else {
      const back = elapsed - (panel ? 1 : 0)
      if (back < 0) {
        draw(blend(start, closed, 2.70158 * elapsed ** 3 - 1.70158 * elapsed ** 2), true)
      } else {
        const progress = Math.min(1, back)
        if (panel) fly(idle, 1 - progress)
        else draw(blend(start, idle, sweep(progress)), false)
        if (progress === 1) return
      }
    }
    frame = requestAnimationFrame(paint)
  }
  paint(last)
}

window.addEventListener('resize', () => {
  if (!finish) morph(state, true)
})
morph('idle', true)
