/** `soft` areas keep the crowd out, but a speech bubble may overlap them if it must. */
export type Rect = { x: number; y: number; width: number; height: number; soft?: boolean }
export type Figure = { x: number; y: number; look: number; bagSide: 1 | -1 }
export type FieldLayout = { figures: Figure[]; cell: number; odd: number }

type Options = { width: number; height: number; avoid: Rect[]; count: number; looks: number; seed: number; canHide?: (figure: Figure, cell: number) => boolean }

/** Height of a figure's cell compared with its width. */
export const CELL_RATIO = 1.34

/** Small seeded generator (mulberry32), so one seed always gives one crowd. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y

const distanceTo = (r: Rect, p: { x: number; y: number }) =>
  Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.width), Math.max(r.y - p.y, 0, p.y - r.y - r.height))

/** Centres of every staggered grid cell that fits the box without touching an avoided area. */
function freeCells(width: number, height: number, avoid: Rect[], cell: number): { x: number; y: number }[] {
  const tall = cell * CELL_RATIO
  const cells: { x: number; y: number }[] = []
  for (let row = 0; (row + 1) * tall <= height; row++) {
    const shift = row % 2 ? cell / 2 : 0
    for (let col = 0; shift + (col + 1) * cell <= width; col++) {
      const box = { x: shift + col * cell, y: row * tall, width: cell, height: tall }
      if (!avoid.some((area) => overlaps(box, area))) cells.push({ x: box.x + cell / 2, y: box.y + tall / 2 })
    }
  }
  return cells
}

/** Places exactly `count` figures in the free space, as large as they can be, and picks the odd one out. */
export function layoutField({ width, height, avoid, count, looks, seed, canHide = () => true }: Options): FieldLayout {
  const random = seeded(seed)
  let small = 1
  let large = Math.sqrt((width * height) / (count * CELL_RATIO))
  for (let i = 0; i < 14; i++) {
    const middle = (small + large) / 2
    if (freeCells(width, height, avoid, middle).length >= count) small = middle
    else large = middle
  }
  const cells = freeCells(width, height, avoid, small)
  if (cells.length < count) throw new Error(`Only ${cells.length} of ${count} figures fit`)

  // Spare places are given up next to the text, where they read as breathing room and not as holes.
  const spare = cells
    .map((c, index) => ({ index, x: c.x, gap: Math.round(Math.min(...avoid.map((a) => distanceTo(a, c)), 9999) / small) }))
    .sort((a, b) => a.gap - b.gap || a.x - b.x)
    .slice(0, cells.length - count)
  const dropped = new Set(spare.map((s) => s.index))
  const kept = cells.filter((_, index) => !dropped.has(index))

  const figures = kept
    .map(({ x, y }): Figure => ({
      x: Math.min(Math.max(x + (random() - 0.5) * small * 0.36, small / 2), width - small / 2),
      y: Math.min(Math.max(y + (random() - 0.5) * small * 0.42, small * 0.67), height - small * 0.67),
      look: Math.floor(random() * looks),
      bagSide: random() < 0.5 ? -1 : 1,
    }))
    .sort((a, b) => a.y - b.y)

  const inner = figures.flatMap((f, i) =>
    f.x > width * 0.1 && f.x < width * 0.9 && f.y > height * 0.12 && f.y < height * 0.88 && canHide(f, small) ? [i] : [],
  )
  const pool = inner.length ? inner : figures.map((_, i) => i)
  return { figures, cell: small, odd: pool[Math.floor(random() * pool.length)] ?? 0 }
}

/** The figure whose centre is closest to a point, if it is within reach. */
export function nearest(figures: Figure[], x: number, y: number, reach: number): number | null {
  let best: number | null = null
  let distance = reach
  figures.forEach((f, i) => {
    const d = Math.hypot(f.x - x, f.y - y)
    if (d <= distance) {
      best = i
      distance = d
    }
  })
  return best
}

/** Picks the box that stays on screen and covers the least of the avoided areas. A cost of 0 means nothing important is hidden. */
export function clearest(boxes: Rect[], avoid: Rect[], width: number, height: number): { box: Rect; cost: number } | undefined {
  const cost = (b: Rect) => {
    const outside = Math.max(0, -b.x, b.x + b.width - width) + Math.max(0, -b.y, b.y + b.height - height)
    const covered = avoid.reduce((sum, a) => {
      const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
      const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
      return sum + (w > 0 && h > 0 && !a.soft ? w * h : 0)
    }, 0)
    return outside * 1000 + covered
  }
  return boxes.map((box) => ({ box, cost: cost(box) })).sort((a, b) => a.cost - b.cost)[0]
}
