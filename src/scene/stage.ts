import {
  BackSide,
  Box3,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Fog,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Ray,
  Raycaster,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GROUPS, makeBlocks, MONTHS, N, random, type Block } from './orders'

const STEP = 1.07 // block size plus the gap to the next block
const FOV = 30

type Layout = { x: Float32Array; y: Float32Array; z: Float32Array; s: Float32Array; c: Float32Array }
type View = { t: [number, number, number]; yaw: number; pitch: number; w: number; h: number; fw: number; fh: number; cx: number; cy: number; shade: number }
type Cam = { t: Vector3; yaw: number; pitch: number; dist: number; cx: number; cy: number; shade: number }
export type Anchor = { id: string; at: [number, number, number]; from: number; to?: number }
type State = { layout: Layout; wide: View; tall: View }

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const out = (t: number) => 1 - Math.pow(1 - t, 4)

const TEAL = [new Color('#0f9294'), new Color('#1aaca8'), new Color('#0b7c80')]
const ORANGE = new Color('#ff8336').multiplyScalar(1.45)
const PALE = new Color('#e7dfca')
const FLOOR = [new Color('#09474a'), new Color('#0b5355'), new Color('#073c3f')]

function blank(): Layout {
  return { x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), s: new Float32Array(N).fill(1), c: new Float32Array(N * 3) }
}
/** k darkens a block that sits low or deep inside a stack, the way real blocks shade each other. */
function paint(L: Layout, i: number, c: Color, k = 1) {
  L.c[i * 3] = c.r * k
  L.c[i * 3 + 1] = c.g * k
  L.c[i * 3 + 2] = c.b * k
}
const tone = (b: Block, set: Color[]) => set[Math.floor(b.r2 * set.length)]

/** Fill a solid of blocks from the floor up; returns the position of block k. */
function solid(k: number, nx: number, nz: number) {
  return [((k % nx) - (nx - 1) / 2) * STEP, (Math.floor(k / (nx * nz)) + 0.5) * STEP, ((Math.floor(k / nx) % nz) - (nz - 1) / 2) * STEP]
}

const COL = 3.05 // distance between months
export const monthX = (m: number) => (m - (MONTHS.length - 1) / 2) * COL
export const starY = (s: number) => 1.6 + ((s - 1.7) / (4.29 - 1.7)) * 8

function layouts(blocks: Block[]) {
  // 1. orders by month: a skyline, late orders on top
  const bars = blank()
  const heights = MONTHS.map(() => 0)
  // 2. on time or late
  const split = blank()
  // 3. later means fewer stars
  const cost = blank()
  // 4. one route
  const act = blank()
  const seen = [0, 0, 0, 0]
  let late = 0
  let ok = 0
  let route = 0
  const rand = random(5)
  const taken = new Set<string>()
  const COLS = [-11, 0.5, 8, 15.5]
  blocks.forEach((b, i) => {
    const [px, py, pz] = solid(b.slot, 2, 2)
    bars.x[i] = monthX(b.month) + px
    bars.y[i] = py
    bars.z[i] = pz
    heights[b.month] = Math.max(heights[b.month], py + 0.5)
    const c = b.late ? ORANGE : tone(b, TEAL)
    paint(bars, i, c, b.late ? 1 : 0.34 + 0.86 * (py / 19.5))

    const k = b.late ? late : ok
    const [sx, sy, sz] = b.late ? solid(k, 4, 4) : solid(k, 10, 10)
    split.x[i] = (b.late ? 10.5 : -5) + sx
    split.y[i] = sy
    split.z[i] = sz
    paint(split, i, c, b.late ? 0.92 : 0.62 + 0.5 * (sy / 9.6))

    const g = seen[b.group]++
    const [cx, cy, cz] = b.group ? solid(g, 3, 3) : solid(g, 10, 10)
    cost.x[i] = COLS[b.group] + cx
    cost.y[i] = starY(GROUPS[b.group].stars) + cy
    cost.z[i] = cz
    paint(cost, i, c, b.group ? 0.92 : 0.62 + 0.5 * (cy / 9.6))

    if (b.route) {
      // one tower
      act.x[i] = 0
      act.y[i] = (route++ + 1.5) * STEP
      act.z[i] = 0
      paint(act, i, ORANGE)
    } else if (b.late) {
      let gx = 0
      let gz = 0
      do {
        gx = Math.floor(rand() * 35) - 17
        gz = Math.floor(rand() * 21) - 10
      } while (taken.has(`${gx},${gz}`) || (Math.abs(gx) < 3 && Math.abs(gz) < 3))
      taken.add(`${gx},${gz}`)
      act.x[i] = gx * STEP
      act.y[i] = 1.5 * STEP
      act.z[i] = gz * STEP
      paint(act, i, PALE)
    } else {
      // the on-time orders become the ground
      act.x[i] = ((k % 39) - 19) * STEP
      act.y[i] = 0.5 * STEP
      act.z[i] = (Math.floor(k / 39) - 11) * STEP
      paint(act, i, tone(b, FLOOR))
    }
    if (b.late) late++
    else ok++
  })
  return { bars, split, cost, act, heights, COLS }
}

// Letters on a 5 x 7 grid
const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
}

/** The on-time orders spell the name; the late ones stay loose on the floor. */
function nameLayout(blocks: Block[], word: string) {
  const cells: [number, number][] = []
  let cursor = 0
  for (const ch of word) {
    const g = GLYPHS[ch]
    g.forEach((row, y) => [...row].forEach((p, x) => p === '#' && cells.push([cursor + x, 6 - y])))
    cursor += g[0].length + 1
  }
  const width = cursor - 1
  const deep = Math.ceil(897 / cells.length)
  const L = blank()
  const rand = random(23)
  let k = 0
  blocks.forEach((b, i) => {
    if (!b.late) {
      const cell = cells[k % cells.length]
      const d = Math.floor(k / cells.length)
      L.x[i] = (cell[0] - (width - 1) / 2) * STEP
      L.y[i] = (cell[1] + 0.5) * STEP
      L.z[i] = -d * STEP
      paint(L, i, d === 0 ? PALE : tone(b, TEAL), d === 0 ? 1.3 : 0.75 - d * 0.1)
      k++
    } else {
      L.x[i] = (rand() - 0.5) * width * 1.12
      L.y[i] = 0.5
      L.z[i] = 2.5 + rand() * 6.5
      paint(L, i, ORANGE)
    }
  })
  return { L, width: width * STEP, deep }
}

/** Soft boxes in a dark teal room: gives the blocks their highlights without loading an image. */
function studio(renderer: WebGLRenderer) {
  const s = new Scene()
  const room = new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: '#134a48', side: BackSide }))
  s.add(room)
  const lamp = (x: number, y: number, z: number, w: number, h: number, c: string, power: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(power) }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  lamp(0, 14, 3, 16, 10, '#fff6e8', 6)
  lamp(-13, 5, 8, 6, 12, '#bfe9e2', 3.2)
  lamp(14, 3, 4, 5, 12, '#e9f3ee', 3)
  const pmrem = new PMREMGenerator(renderer)
  const map = pmrem.fromScene(s, 0.03).texture
  pmrem.dispose()
  return map
}

export type StageOptions = {
  kind: 'story' | 'name'
  calm: boolean
  anchors?: Anchor[]
  /** Places a label; opacity 0 to 1. */
  label?: (id: string, x: number, y: number, opacity: number) => void
  /** Month under the pointer, or null. */
  onMonth?: (month: number | null, x: number, y: number) => void
  onReady?: () => void
}

export function createStage(canvas: HTMLCanvasElement, opt: StageOptions) {
  const phone = Math.min(innerWidth, screen.width) < 768
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false // only when blocks move

  const scene = new Scene()
  scene.environment = studio(renderer)
  scene.environmentIntensity = 0.7
  const fog = new Fog('#062f30', 1, 2)
  scene.fog = fog
  const camera = new PerspectiveCamera(FOV, 1, 1, 400)

  const blocks = makeBlocks()
  const material = new MeshStandardMaterial({ roughness: 0.26, metalness: 0.02 })
  const mesh = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, phone ? 1 : 2, 0.11), material, N)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  scene.add(mesh)

  // the floor is polished: the same blocks again, upside down, fading with depth
  const mirror = new MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.2, depthWrite: true })
  mirror.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <project_vertex>', '#include <project_vertex>\nvDeep = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;')
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(-9.0, 0.0, vDeep);')
  }
  const twin = new InstancedMesh(mesh.geometry, mirror, N)
  twin.scale.y = -1
  twin.frustumCulled = false
  twin.visible = !phone
  twin.renderOrder = -1
  scene.add(twin)

  const rim = new DirectionalLight('#cfeee9', 1.1)
  scene.add(rim, rim.target)
  const sun = new DirectionalLight('#fff9f0', 2.5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.radius = 4
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 30, bottom: -24, near: 1, far: 120 })
  scene.add(sun, sun.target)

  const ground = new Mesh(new PlaneGeometry(400, 400), new ShadowMaterial({ color: '#011d1e', opacity: 0.5 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  let states: State[]
  let heights: number[] = []
  if (opt.kind === 'story') {
    const l = layouts(blocks)
    heights = l.heights
    states = [
      {
        layout: l.bars,
        wide: { t: [17, 8, 0], yaw: 0.8, pitch: 0.1, w: 24, h: 20, fw: 0.45, fh: 0.64, cx: 0.79, cy: 0.71, shade: 0.6 },
        tall: { t: [16, 8, 0], yaw: 0.8, pitch: 0.1, w: 24, h: 20, fw: 1, fh: 0.33, cx: 0.62, cy: 0.84, shade: 0.6 },
      },
      {
        layout: l.bars,
        wide: { t: [0, 8.5, 0], yaw: 0, pitch: 0.1, w: 62, h: 21, fw: 0.94, fh: 0.6, cx: 0.5, cy: 0.6, shade: 0.6 },
        tall: { t: [0, 9, 0], yaw: -0.3, pitch: 0.16, w: 60, h: 21, fw: 0.96, fh: 0.4, cx: 0.49, cy: 0.68, shade: 0.55 },
      },
      {
        layout: l.split,
        wide: { t: [1, 4.6, 0], yaw: -0.46, pitch: 0.26, w: 29, h: 14, fw: 0.62, fh: 0.62, cx: 0.655, cy: 0.5, shade: 0.2 },
        tall: { t: [1.2, 4.6, 0], yaw: -0.42, pitch: 0.34, w: 27, h: 15, fw: 0.96, fh: 0.4, cx: 0.49, cy: 0.64, shade: 0.2 },
      },
      {
        layout: l.cost,
        wide: { t: [0.6, 10.4, 0], yaw: -0.2, pitch: 0.12, w: 37, h: 21, fw: 0.62, fh: 0.8, cx: 0.665, cy: 0.5, shade: 0 },
        tall: { t: [0.6, 10.4, 0], yaw: -0.12, pitch: 0.12, w: 39, h: 22, fw: 0.94, fh: 0.42, cx: 0.5, cy: 0.66, shade: 0 },
      },
      {
        layout: l.act,
        wide: { t: [0, 4.5, 0], yaw: -0.5, pitch: 0.4, w: 44, h: 24, fw: 0.86, fh: 0.8, cx: 0.66, cy: 0.56, shade: 0.55 },
        tall: { t: [0, 5, 0], yaw: -0.5, pitch: 0.46, w: 32, h: 24, fw: 1, fh: 0.46, cx: 0.5, cy: 0.68, shade: 0.55 },
      },
    ]
  } else {
    const { L, width } = nameLayout(blocks, 'ANIRUDDHA')
    const heap = blank()
    const rand = random(3)
    for (let i = 0; i < N; i++) {
      heap.x[i] = (rand() - 0.5) * width * 1.1
      heap.y[i] = 12 + rand() * 26
      heap.z[i] = 4 - rand() * 14
    }
    heap.c.set(L.c)
    const wide: View = { t: [0, 3.4, 0], yaw: -0.13, pitch: 0.17, w: width * 1.06, h: 13, fw: 0.94, fh: 0.8, cx: 0.5, cy: 0.52, shade: 0.5 }
    const tall: View = { ...wide, yaw: -0.08, pitch: 0.2, fw: 0.96, fh: 0.8, cy: 0.52 }
    states = [
      { layout: heap, wide, tall },
      { layout: L, wide, tall },
    ]
  }

  // Before the first picture, the blocks are loose in the air: complex data.
  const chaos = blank()
  const spin = new Float32Array(N * 3)
  {
    const rand = random(77)
    for (let i = 0; i < N; i++) {
      chaos.x[i] = (rand() - 0.42) * 74
      chaos.y[i] = rand() * 30 - 3
      chaos.z[i] = (rand() - 0.62) * 44
      spin[i * 3] = (rand() - 0.5) * 7
      spin[i * 3 + 1] = (rand() - 0.5) * 7
      spin[i * 3 + 2] = (rand() - 0.5) * 7
    }
  }

  let W = 1
  let H = 1
  let cams: Cam[] = []
  let progress = 0
  let intro = opt.calm || opt.kind === 'name' ? 1 : 0
  let introStart = 0
  let frame = 0
  let visible = true
  let ready = false
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: false }
  const lift = new Float32Array(MONTHS.length)
  let hot = -1
  let drawn = ''
  const push = new Float32Array(N * 3)
  const speed = new Float32Array(N * 3)
  let pushing = false

  const M = new Matrix4()
  const P = new Vector3()
  const S = new Vector3()
  const Q = new Quaternion()
  const E = new Euler()
  const C = new Color()
  const V = new Vector3()
  const cam = { t: new Vector3() }
  const caster = new Raycaster()
  const box = new Box3()
  const hit = new Vector3()

  const layoutCams = () => {
    const tall = W / H < 0.9
    const tan = Math.tan((FOV * Math.PI) / 360)
    cams = states.map((s) => {
      const v = tall ? s.tall : s.wide
      const dist = Math.max(v.h / 2 / tan / v.fh, v.w / 2 / (tan * (W / H)) / v.fw)
      return { t: new Vector3(...v.t), yaw: v.yaw, pitch: v.pitch, dist, cx: v.cx, cy: v.cy, shade: v.shade }
    })
  }

  const draw = (now: number) => {
    frame = 0
    if (!visible || W < 2) return
    let busy = false
    if (intro < 1) {
      if (!introStart) introStart = now
      intro = clamp((now - introStart) / 2600)
      busy = true
    }
    // where we are between two pictures, with a hold on each side
    const last = states.length - 1
    const pos = clamp(progress) * last
    const a = Math.min(last - 1, Math.floor(pos))
    let t = opt.kind === 'name' ? pos - a : clamp((pos - a - 0.26) / 0.5)
    if (opt.calm) t = t > 0.5 ? 1 : 0
    const A = states[a].layout
    const B = states[a + 1].layout

    // Between two pictures the blocks stand still, and only the camera needs another frame.
    let moved = intro < 1

    // months rise under the pointer
    for (let m = 0; m < lift.length; m++) {
      const goal = m === hot ? 1 : 0
      const d = goal - lift[m]
      if (Math.abs(d) > 0.002) {
        lift[m] += d * (opt.calm ? 1 : 0.16)
        busy = moved = true
      } else if (d) {
        lift[m] = goal
        moved = true
      }
    }

    // the pointer pushes loose blocks away; springs bring them back
    const pushOn = pointer.on && pushing && t > 0.96
    if (opt.kind === 'name' && !opt.calm) {
      caster.setFromCamera(V2.set(pointer.x, pointer.y), camera)
      const ray: Ray = caster.ray
      let moving = 0
      for (let i = 0; i < N; i++) {
        const j = i * 3
        let ax = -push[j] * 0.09
        let ay = -push[j + 1] * 0.09
        let az = -push[j + 2] * 0.09
        if (pushOn) {
          P.set(B.x[i] + push[j], B.y[i] + push[j + 1], B.z[i] + push[j + 2])
          ray.closestPointToPoint(P, hit)
          const d = P.distanceTo(hit)
          if (d < 3.4) {
            const f = ((3.4 - d) / 3.4) * 0.34
            const inv = f / Math.max(d, 0.25)
            ax += (P.x - hit.x) * inv
            ay += (P.y - hit.y) * inv
            az += f * 0.9 * (blocks[i].r - 0.25)
          }
        }
        speed[j] = (speed[j] + ax) * 0.84
        speed[j + 1] = (speed[j + 1] + ay) * 0.84
        speed[j + 2] = (speed[j + 2] + az) * 0.84
        push[j] += speed[j]
        push[j + 1] += speed[j + 1]
        push[j + 2] += speed[j + 2]
        moving = Math.max(moving, Math.abs(speed[j]) + Math.abs(speed[j + 1]) + Math.abs(speed[j + 2]))
      }
      if (moving > 0.0015) busy = moved = true
    }

    const key = `${a} ${t} ${intro}`
    if (key !== drawn) moved = true
    drawn = key
    for (let i = 0; moved && i < N; i++) {
      const b = blocks[i]
      const j = i * 3
      const k = smooth(clamp((t - b.r * 0.34) / 0.66))
      let x = A.x[i] + (B.x[i] - A.x[i]) * k
      let y = A.y[i] + (B.y[i] - A.y[i]) * k
      let z = A.z[i] + (B.z[i] - A.z[i]) * k
      const s = A.s[i] + (B.s[i] - A.s[i]) * k
      let turn = 0
      if (A !== B && k > 0 && k < 1) {
        const arc = Math.sin(Math.PI * k)
        const far = Math.min(1, (Math.abs(B.x[i] - A.x[i]) + Math.abs(B.y[i] - A.y[i])) / 8)
        if (opt.kind === 'story') {
          y += arc * (2 + b.r3 * 6) * far
          z += arc * (b.r2 - 0.3) * 12 * far
        }
        turn = arc * 0.55 * far
      }
      if (intro < 1) {
        const n = out(clamp((intro - 0.16 - (b.month / MONTHS.length) * 0.22 - b.r * 0.12) / 0.5))
        x = chaos.x[i] + (x - chaos.x[i]) * n
        y = chaos.y[i] + (y - chaos.y[i]) * n
        z = chaos.z[i] + (z - chaos.z[i]) * n
        turn = 1 - n
      }
      if (opt.kind === 'story' && a === 0) y += lift[b.month] * (0.7 + (b.slot >> 2) * 0.16) * (1 - k * (B === A ? 0 : 1))
      if (opt.kind === 'name') {
        x += push[j]
        y += Math.max(push[j + 1], 0.5 - y)
        z += push[j + 2]
        turn += Math.min(0.5, (Math.abs(push[j]) + Math.abs(push[j + 1])) * 0.1)
      }
      if (turn > 0.0001) Q.setFromEuler(E.set(spin[j] * turn, spin[j + 1] * turn, spin[j + 2] * turn))
      else Q.identity()
      M.compose(P.set(x, y, z), Q, S.setScalar(s))
      mesh.setMatrixAt(i, M)
      C.setRGB(A.c[j] + (B.c[j] - A.c[j]) * k, A.c[j + 1] + (B.c[j + 1] - A.c[j + 1]) * k, A.c[j + 2] + (B.c[j + 2] - A.c[j + 2]) * k)
      mesh.setColorAt(i, C)
    }
    if (moved) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
      renderer.shadowMap.needsUpdate = true
    }
    twin.instanceMatrix = mesh.instanceMatrix
    twin.instanceColor = mesh.instanceColor

    // camera
    const ca = cams[a]
    const cb = cams[a + 1]
    const e = smooth(t)
    const mix = (p: number, q: number) => p + (q - p) * e
    pointer.tx += ((pointer.on ? pointer.x : 0) - pointer.tx) * 0.07
    pointer.ty += ((pointer.on ? pointer.y : 0) - pointer.ty) * 0.07
    if (Math.abs((pointer.on ? pointer.x : 0) - pointer.tx) + Math.abs((pointer.on ? pointer.y : 0) - pointer.ty) > 0.004) busy = true
    const sway = opt.calm ? 0 : 1
    const yaw = mix(ca.yaw, cb.yaw) + pointer.tx * 0.07 * sway + (1 - out(intro)) * 0.5
    const pitch = mix(ca.pitch, cb.pitch) - pointer.ty * 0.035 * sway
    const dist = mix(ca.dist, cb.dist)
    cam.t.lerpVectors(ca.t, cb.t, e)
    camera.position.set(cam.t.x + dist * Math.sin(yaw) * Math.cos(pitch), cam.t.y + dist * Math.sin(pitch), cam.t.z + dist * Math.cos(yaw) * Math.cos(pitch))
    camera.lookAt(cam.t)
    camera.aspect = W / H
    camera.setViewOffset(W, H, (0.5 - mix(ca.cx, cb.cx)) * W, (0.5 - mix(ca.cy, cb.cy)) * H, W, H)
    camera.updateMatrixWorld()
    sun.position.set(cam.t.x - 16, 40, cam.t.z + 26)
    sun.target.position.set(cam.t.x, 0, 0)
    rim.position.set(cam.t.x + 30, 12, cam.t.z - 18)
    rim.target.position.set(cam.t.x, 6, 0)
    const shade = mix(ca.shade, cb.shade)
    ;(ground.material as ShadowMaterial).opacity = shade
    // night scenes: a reflecting floor, and distance that dissolves into the page
    const dark = opt.kind === 'name' ? 1 : 1 - clamp((pos - 1.15) / 0.3)
    mirror.opacity = 0.24 * dark
    twin.visible = !phone && dark > 0
    const deep = opt.kind === 'story' && a === 0 ? 1 - e : 0
    fog.near = dist - 6 + (1 - deep) * 300
    fog.far = dist + 40 + (1 - deep) * 600
    renderer.render(scene, camera)

    if (opt.label)
      for (const l of opt.anchors ?? []) {
        const near = 1 - clamp((Math.abs(pos - (l.from + ((l.to ?? l.from) - l.from) / 2)) - ((l.to ?? l.from) - l.from) / 2 - 0.2) / 0.1)
        V.set(...l.at).project(camera)
        opt.label(l.id, ((V.x + 1) / 2) * W, ((1 - V.y) / 2) * H, intro < 1 ? 0 : near)
      }
    if (opt.onMonth && hot >= 0) {
      V.set(monthX(hot), heights[hot] + 1.6 + lift[hot] * 2, 0).project(camera)
      opt.onMonth(pos < 1.25 ? hot : null, ((V.x + 1) / 2) * W, ((1 - V.y) / 2) * H)
    }
    if (!ready) {
      ready = true
      opt.onReady?.()
    }
    if (busy) request()
  }
  const V2 = new Vector2()
  const request = () => {
    if (!frame && visible) frame = requestAnimationFrame(draw)
  }

  const resize = () => {
    W = canvas.clientWidth
    H = canvas.clientHeight
    if (W < 2 || H < 2) return
    // big windows get fewer pixels per point, so the picture stays smooth on laptops
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.75 : 2, Math.sqrt(4.6e6 / (W * H))))
    renderer.setSize(W, H, false)
    layoutCams()
    // draw at once: a resized canvas is cleared, and waiting a frame would flash
    cancelAnimationFrame(frame)
    draw(performance.now())
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  return {
    set(p: number) {
      if (p === progress) return
      progress = p
      request()
    },
    /** Pointer in canvas pixels, or null when it leaves. */
    pointer(at: { x: number; y: number } | null) {
      pointer.on = !!at
      if (at) {
        pointer.x = (at.x / W) * 2 - 1
        pointer.y = 1 - (at.y / H) * 2
        pushing = true
      }
      let next = -1
      if (at && opt.onMonth && intro >= 1 && progress * (states.length - 1) < 1.25) {
        caster.setFromCamera(V2.set(pointer.x, pointer.y), camera)
        let best = Infinity
        for (let m = 0; m < MONTHS.length; m++) {
          box.min.set(monthX(m) - COL / 2, 0, -1.2)
          box.max.set(monthX(m) + COL / 2, heights[m] + 1.2, 1.2)
          const p = caster.ray.intersectBox(box, hit)
          if (!p) continue
          const d = p.distanceToSquared(camera.position)
          if (d < best) {
            best = d
            next = m
          }
        }
      }
      if (next !== hot) {
        hot = next
        if (hot < 0) opt.onMonth?.(null, 0, 0)
      }
      request()
    },
    show(on: boolean) {
      visible = on
      if (on) request()
    },
    dispose() {
      ro.disconnect()
      cancelAnimationFrame(frame)
      visible = false
      mesh.geometry.dispose()
      material.dispose()
      mirror.dispose()
      scene.environment?.dispose()
      renderer.dispose()
    },
  }
}

export type Stage = ReturnType<typeof createStage>
