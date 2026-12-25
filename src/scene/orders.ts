// Real monthly counts from marketplace-delivery-experience (orders_clean.csv): 96,203 delivered orders,
// 6,531 of them late. One block stands for about 100 orders, so there are 963 blocks.
export const MONTHS: { label: string; orders: number; late: number }[] = [
  ['Jan 2017', 750, 22],
  ['Feb 2017', 1653, 49],
  ['Mar 2017', 2546, 116],
  ['Apr 2017', 2303, 151],
  ['May 2017', 3545, 106],
  ['Jun 2017', 3135, 95],
  ['Jul 2017', 3872, 108],
  ['Aug 2017', 4193, 122],
  ['Sep 2017', 4150, 182],
  ['Oct 2017', 4478, 187],
  ['Nov 2017', 7288, 904],
  ['Dec 2017', 5513, 411],
  ['Jan 2018', 7069, 403],
  ['Feb 2018', 6555, 926],
  ['Mar 2018', 7003, 1328],
  ['Apr 2018', 6798, 306],
  ['May 2018', 6749, 443],
  ['Jun 2018', 6096, 71],
  ['Jul 2018', 6156, 208],
  ['Aug 2018', 6351, 393],
].map(([label, orders, late]) => ({ label: label as string, orders: orders as number, late: late as number }))

export const TOTAL = 96203
export const ON_TIME = 89672
export const LATE = 6531
export const ROUTE_LATE = 1147 // late orders on São Paulo → Rio de Janeiro (17.6% of all late orders)
export const N = 963
export const LATE_BLOCKS = 66
export const ROUTE_BLOCKS = 12

/** Blocks and average stars per delay group. */
export const GROUPS = [
  { label: 'On time', blocks: 897, stars: 4.29 },
  { label: '1 to 3 days late', blocks: 19, stars: 3.29 },
  { label: '4 to 7 days late', blocks: 18, stars: 2.1 },
  { label: '8 or more days late', blocks: 29, stars: 1.7 },
]

export type Block = { month: number; slot: number; late: boolean; group: number; route: boolean; r: number; r2: number; r3: number }

/** Share a whole number of blocks fairly (largest remainder), so the blocks add up exactly. */
function share(values: number[], blocks: number) {
  const sum = values.reduce((a, b) => a + b, 0)
  const exact = values.map((v) => (v / sum) * blocks)
  const out = exact.map(Math.floor)
  const order = exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0])
  for (let k = 0, left = blocks - out.reduce((a, b) => a + b, 0); k < left; k++) out[order[k][1]]++
  return out
}

export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeBlocks(): Block[] {
  const rand = random(11)
  const all = share(MONTHS.map((m) => m.orders), N)
  const late = share(MONTHS.map((m) => m.late), LATE_BLOCKS)
  const groups: number[] = GROUPS.flatMap((g, i) => (i ? Array<number>(g.blocks).fill(i) : []))
  for (let i = groups.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[groups[i], groups[j]] = [groups[j], groups[i]]
  }
  const blocks: Block[] = []
  let l = 0
  all.forEach((count, month) => {
    for (let slot = 0; slot < count; slot++) {
      const isLate = slot >= count - late[month]
      const route = isLate && Math.floor((l * ROUTE_BLOCKS) / LATE_BLOCKS) !== Math.floor(((l + 1) * ROUTE_BLOCKS) / LATE_BLOCKS)
      blocks.push({ month, slot, late: isLate, group: isLate ? groups[l++] : 0, route, r: rand(), r2: rand(), r3: rand() })
    }
  })
  return blocks
}
