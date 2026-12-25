import { LOOK_COUNT, makeSprites, YELLOW, type Sprites } from './draw.ts'
import { clearest, layoutField, nearest, type FieldLayout, type Figure, type Rect } from './layout.ts'

const COUNT = 984
const COBALT = '#1D35E0'
const ENTRANCE = 900
const STRIPS = 48

type Parts = {
  hero: HTMLElement
  canvas: HTMLCanvasElement
  glass: HTMLCanvasElement
  show: HTMLButtonElement
  status: HTMLElement
  bubble: HTMLElement
}

const easeOut = (t: number) => 1 - (1 - t) ** 4
const spring = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

/** The areas the crowd must keep clear, following each line of the headline rather than its box. */
function textAreas(hero: HTMLElement, box: DOMRect): Rect[] {
  const bar: Rect = { x: 0, y: 0, width: box.width, height: 80 }
  const areas = [...hero.querySelectorAll<HTMLElement>('[data-avoid]')].flatMap((element): Rect[] => {
    const pad = Number(element.dataset['avoid']) || 0
    if (!element.matches('h1')) {
      const r = element.getBoundingClientRect()
      // Text sits against the left margin, so nobody is squeezed in beside it.
      const soft = element.matches('[data-inset]')
      const left = soft ? r.left - box.left - pad : 0
      return [{ x: left, y: r.top - box.top - pad, width: r.right - box.left + pad - left, height: r.height + pad * 2, soft }]
    }
    const range = document.createRange()
    range.selectNodeContents(element)
    const line = Number.parseFloat(getComputedStyle(element).lineHeight)
    return [...range.getClientRects()].map((r) => ({
      x: 0,
      y: r.top - box.top + r.height / 2 - line / 2 - pad,
      width: r.right - box.left + pad,
      height: line + pad * 2,
    }))
  })
  return [bar, ...areas]
}

export function startHunt({ hero, canvas, glass, show, status, bubble }: Parts): void {
  const context = canvas.getContext('2d')
  const glassContext = glass.getContext('2d')
  if (!context || !glassContext) return
  const question = status.textContent
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let seed = Number(new URLSearchParams(location.search).get('seed')) || Math.floor(Math.random() * 1e9)

  let field: FieldLayout
  let sprites: Sprites
  let close: Sprites
  let crowd = document.createElement('canvas')
  let avoid: Rect[] = []
  let width = 0
  let height = 0
  let ratio = 1
  let radius = 96
  let zoom = 2.2
  let lens: { x: number; y: number } | null = null
  let foundAt = 0
  let wrong: { index: number; at: number } | null = null
  let began = 0
  let frame = 0
  let visible = true
  let tries = 0

  const ask = () => {
    if (!frame && visible) frame = requestAnimationFrame(paint)
  }

  function stamp(c: CanvasRenderingContext2D, set: Sprites, index: number, x: number, y: number, found = false) {
    const figure = field.figures[index]
    if (figure) c.drawImage(set.get(figure, index !== field.odd, found), x - set.width / 2, y - set.height / 2, set.width, set.height)
  }

  function measure() {
    const box = hero.getBoundingClientRect()
    width = Math.round(box.width)
    height = Math.round(box.height)
    ratio = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    avoid = textAreas(hero, box)
    const closed = bubble.hidden
    bubble.hidden = false
    const size = { width: bubble.offsetWidth, height: bubble.offsetHeight }
    bubble.hidden = closed
    // The odd one only hides where their speech bubble will not cover the text.
    const canHide = (figure: Figure, cell: number) => bubbleSpot(figure, cell, size)?.cost === 0
    field = layoutField({ width, height, avoid, count: COUNT, looks: LOOK_COUNT, seed, canHide })
    radius = width < 700 ? 74 : 104
    zoom = width < 700 ? 3 : 2.1
    sprites = makeSprites(field.cell, ratio)
    close = makeSprites(field.cell * zoom, ratio)
    crowd = document.createElement('canvas')
    crowd.width = canvas.width
    crowd.height = canvas.height
    const still = crowd.getContext('2d')
    still?.scale(ratio, ratio)
    if (still) field.figures.forEach((f, i) => i !== field.odd && stamp(still, sprites, i, f.x, f.y))
    const odd = field.figures[field.odd]
    if (odd) {
      canvas.dataset['odd'] = `${Math.round(odd.x)},${Math.round(odd.y)}`
    }
    if (foundAt) placeBubble()
    glass.width = glass.height = Math.ceil((radius * 2 + 8) * ratio)
    glass.style.width = glass.style.height = `${radius * 2 + 8}px`
    ask()
  }

  function bubbleSpot(odd: Figure, cell: number, size: { width: number; height: number }) {
    const { width: w, height: h } = size
    const gap = cell * (width < 700 ? 3.4 : 2.4)
    const x = (share: number) => Math.min(Math.max(odd.x - w * share, 16), width - w - 16)
    const y = (share: number) => Math.min(Math.max(odd.y - h * share, 16), height - h - 16)
    const spots = [0.5, 0.15, 0.85].flatMap((share) => [
      { x: x(share), y: odd.y - gap - h, ...size },
      { x: x(share), y: odd.y + gap, ...size },
      { x: odd.x + gap, y: y(share), ...size },
      { x: odd.x - gap - w, y: y(share), ...size },
    ])
    return clearest(spots, avoid, width, height)
  }

  function placeBubble() {
    const odd = field.figures[field.odd]
    const spot = odd && bubbleSpot(odd, field.cell, { width: bubble.offsetWidth, height: bubble.offsetHeight })
    if (spot) bubble.style.translate = `${Math.round(spot.box.x)}px ${Math.round(spot.box.y)}px`
  }

  function paint(now: number) {
    frame = 0
    const c = context as CanvasRenderingContext2D
    const odd = field.figures[field.odd]
    if (!odd) return
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, width, height)
    let busy = false

    const entering = calm.matches ? 1 : (now - began) / ENTRANCE
    if (entering < 1) {
      // The crowd steps in from the right edge towards the headline.
      busy = true
      // It moves as narrow strips of the finished drawing, which is far lighter than 984 separate copies.
      const strip = canvas.width / STRIPS
      for (let i = 0; i < STRIPS; i++) {
        const wait = (1 - i / STRIPS) * 0.45
        const t = Math.min(Math.max((entering - wait) / 0.55, 0), 1)
        if (t > 0) c.drawImage(crowd, i * strip, 0, strip, canvas.height, (i * strip) / ratio, (1 - easeOut(t)) * 60, strip / ratio, height)
      }
    } else {
      const since = foundAt ? (calm.matches ? 1 : Math.min((now - foundAt) / 600, 1)) : 0
      c.globalAlpha = 1 - since * 0.72
      c.drawImage(crowd, 0, 0, width, height)
      c.globalAlpha = 1
      if (foundAt) {
        busy ||= since < 1
        const size = 1 + (width < 700 ? 3 : 1.9) * spring(since)
        c.save()
        c.translate(odd.x, odd.y)
        c.scale(size, size)
        c.drawImage(close.get(odd, false, true), -sprites.width / 2, -sprites.height / 2, sprites.width, sprites.height)
        c.restore()
      } else {
        stamp(c, sprites, field.odd, odd.x, odd.y)
        if (wrong) busy ||= now - wrong.at < 380
      }
    }
    glass.hidden = !lens
    if (lens) magnify(glassContext as CanvasRenderingContext2D, lens.x, lens.y, now)
    if (busy) ask()
  }

  /** Draws the lens on its own small canvas, so it can pass over the text. */
  function magnify(c: CanvasRenderingContext2D, x: number, y: number, now: number) {
    const middle = radius + 4
    glass.style.translate = `${x - middle}px ${y - middle}px`
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, middle * 2, middle * 2)
    c.save()
    c.beginPath()
    c.arc(middle, middle, radius, 0, Math.PI * 2)
    c.fillStyle = COBALT
    c.fill()
    c.clip()
    const reach = radius / zoom + field.cell * 1.5
    field.figures.forEach((f, i) => {
      if (Math.abs(f.x - x) > reach || Math.abs(f.y - y) > reach) return
      const shaking = wrong?.index === i && !calm.matches ? Math.max(0, 1 - (now - wrong.at) / 380) : 0
      stamp(c, close, i, middle + (f.x - x) * zoom + Math.sin(now / 22) * 6 * shaking, middle + (f.y - y) * zoom)
    })
    c.restore()
    c.beginPath()
    c.arc(middle, middle, radius, 0, Math.PI * 2)
    c.strokeStyle = YELLOW
    c.lineWidth = 7
    c.stroke()
  }

  function reveal() {
    if (foundAt) return
    foundAt = performance.now()
    lens = null
    bubble.hidden = false
    placeBubble()
    status.textContent = tries ? `Found, after ${tries} wrong ${tries === 1 ? 'guess' : 'guesses'}.` : 'Found.'
    show.textContent = 'Play again'
    ask()
  }

  function restart() {
    foundAt = 0
    tries = 0
    wrong = null
    bubble.hidden = true
    status.textContent = question
    show.textContent = 'Show me'
    seed = Math.floor(Math.random() * 1e9)
    began = performance.now()
    measure()
  }

  function guess(x: number, y: number) {
    const index = nearest(field.figures, x, y, field.cell)
    if (index === null) return
    if (index === field.odd) return reveal()
    tries++
    wrong = { index, at: performance.now() }
    status.textContent = 'That one has a bag. Keep looking.'
    ask()
  }

  const inField = (x: number, y: number) => nearest(field.figures, x, y, field.cell * 1.6) !== null
  const place = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || foundAt) return
    const at = place(event)
    lens = event.target === canvas && inField(at.x, at.y) ? at : null
    ask()
  })
  hero.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return
    lens = null
    ask()
  })
  canvas.addEventListener('click', (event) => {
    if (foundAt) return
    const at = place(event as PointerEvent)
    if ((event as PointerEvent).pointerType !== 'touch') return guess(at.x, at.y)
    // Touch: the first tap opens the lens, a tap inside it picks a person.
    if (lens && Math.hypot(at.x - lens.x, at.y - lens.y) < radius) {
      return guess(lens.x + (at.x - lens.x) / zoom, lens.y + (at.y - lens.y) / zoom)
    }
    if (inField(at.x, at.y)) {
      lens = at
      status.textContent = 'Now tap the person without a bag, or tap elsewhere to move the lens.'
      ask()
    }
  })
  show.addEventListener('click', () => {
    if (foundAt) return restart()
    reveal()
    bubble.querySelector('a')?.focus({ preventScroll: true })
  })

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
    ask()
  }).observe(hero)

  began = performance.now()
  measure()
  canvas.dataset['ready'] = 'true'
  let last = hero.clientWidth
  new ResizeObserver(() => {
    // Phone address bars change the height only; the crowd stays put.
    if (hero.clientWidth === last) return
    last = hero.clientWidth
    measure()
  }).observe(hero)
}
