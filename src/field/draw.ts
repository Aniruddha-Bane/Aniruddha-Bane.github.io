import { CELL_RATIO, type Figure } from './layout.ts'

const MIST = '#EDF0F7'
const PALE = '#B8C2FA'
const MID = '#8593F2'
const INK = '#0A0F2C'
const PINK = '#FF8FB1'
export const YELLOW = '#FFD21F'

type Look = { skin: string; top: string; legs: string; hair: string; shape: 'coat' | 'shirt' | 'dress'; head: 'short' | 'bob' | 'bun' | 'cap' }

const LOOKS: Look[] = [
  { skin: MIST, top: MIST, legs: PALE, hair: INK, shape: 'shirt', head: 'short' },
  { skin: PALE, top: MIST, legs: MIST, hair: INK, shape: 'dress', head: 'bob' },
  { skin: MIST, top: PALE, legs: MIST, hair: INK, shape: 'coat', head: 'bun' },
  { skin: PALE, top: MID, legs: MIST, hair: INK, shape: 'shirt', head: 'cap' },
  { skin: MIST, top: MID, legs: PALE, hair: INK, shape: 'dress', head: 'bun' },
  { skin: PALE, top: MIST, legs: MID, hair: INK, shape: 'coat', head: 'short' },
]
export const LOOK_COUNT = LOOKS.length

/** Draws one person around the origin, in a box 1 unit wide and CELL_RATIO tall. */
function drawPerson(c: CanvasRenderingContext2D, look: Look, side: 1 | -1, bag: boolean, found: boolean): void {
  const top = found ? YELLOW : look.top
  const legs = found ? YELLOW : look.legs
  c.lineCap = 'round'
  c.lineJoin = 'round'

  // legs
  c.strokeStyle = legs
  c.lineWidth = 0.13
  c.beginPath()
  c.moveTo(-0.085, 0.2)
  c.lineTo(-0.1, 0.57)
  c.moveTo(0.085, 0.2)
  c.lineTo(0.1, 0.57)
  c.stroke()

  // arms: one hangs with the bag, or both are open and empty
  c.strokeStyle = top
  c.lineWidth = 0.1
  c.beginPath()
  c.moveTo(0.15 * side, -0.14)
  c.lineTo(0.31 * side, bag ? 0.1 : 0.02)
  c.moveTo(-0.15 * side, -0.14)
  c.lineTo(-0.25 * side, bag ? 0.14 : 0.02)
  c.stroke()

  // body
  c.fillStyle = top
  const hem = look.shape === 'dress' ? 0.27 : look.shape === 'coat' ? 0.22 : 0.16
  const low = look.shape === 'shirt' ? 0.22 : 0.34
  c.beginPath()
  c.moveTo(-0.1, -0.25)
  c.quadraticCurveTo(-0.2, -0.24, -0.2, -0.12)
  c.lineTo(-hem, low)
  c.lineTo(hem, low)
  c.lineTo(0.2, -0.12)
  c.quadraticCurveTo(0.2, -0.24, 0.1, -0.25)
  c.closePath()
  c.fill()

  // head and hair
  c.fillStyle = found ? YELLOW : look.skin
  c.beginPath()
  c.arc(0, -0.41, 0.145, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = look.hair
  c.beginPath()
  if (look.head === 'bob') {
    c.arc(0, -0.43, 0.17, Math.PI * 0.95, Math.PI * 2.05)
    c.lineTo(0.17, -0.3)
    c.lineTo(0.1, -0.42)
    c.lineTo(-0.1, -0.42)
    c.lineTo(-0.17, -0.3)
  } else {
    c.arc(0, -0.43, 0.158, Math.PI, Math.PI * 2)
    c.quadraticCurveTo(0, -0.5, -0.158, -0.43)
  }
  c.closePath()
  c.fill()
  if (look.head === 'bun') {
    c.beginPath()
    c.arc(0, -0.6, 0.065, 0, Math.PI * 2)
    c.fill()
  }
  if (look.head === 'cap') {
    c.fillRect(side === 1 ? 0 : -0.24, -0.47, 0.24, 0.05)
  }

  if (!bag) return
  c.strokeStyle = PINK
  c.lineWidth = 0.035
  c.beginPath()
  c.arc(0.32 * side, 0.14, 0.065, Math.PI, Math.PI * 2)
  c.stroke()
  c.fillStyle = PINK
  c.fillRect(0.32 * side - 0.13, 0.14, 0.26, 0.27)
}

export type Sprites = { width: number; height: number; get(figure: Figure, bag: boolean, found?: boolean): HTMLCanvasElement }

/** Pre-renders each kind of figure once, so a crowd is only image copies. */
export function makeSprites(cell: number, ratio: number): Sprites {
  const width = cell * 1.12
  const height = cell * CELL_RATIO * 1.06
  const cache = new Map<string, HTMLCanvasElement>()
  return {
    width,
    height,
    get(figure, bag, found = false) {
      const key = `${figure.look}${figure.bagSide}${bag}${found}`
      const known = cache.get(key)
      if (known) return known
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(width * ratio)
      canvas.height = Math.ceil(height * ratio)
      const context = canvas.getContext('2d')
      const look = LOOKS[figure.look]
      if (context && look) {
        context.scale(ratio, ratio)
        context.translate(width / 2, height / 2)
        context.scale(cell, cell)
        drawPerson(context, look, figure.bagSide, bag, found)
      }
      cache.set(key, canvas)
      return canvas
    },
  }
}
