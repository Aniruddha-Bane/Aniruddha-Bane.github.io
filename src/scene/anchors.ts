import type { Anchor } from './stage'

// Where the words sit in the 3D scene. Kept apart from stage.ts so the page can render them before WebGL loads.
const monthX = (m: number) => (m - 9.5) * 3.05
const starY = (s: number) => 1.6 + ((s - 1.7) / (4.29 - 1.7)) * 8

export type Label = Anchor & { big?: string; small: string; tone?: 'late'; below?: boolean; tight?: string; edge?: 'start' | 'end' }
export const LABELS: Label[] = [
  { id: 'first', at: [monthX(0) - 1.2, -0.7, 1.2], from: 1, small: 'Jan 2017', below: true, edge: 'start' },
  { id: 'last', at: [monthX(19) + 1.2, -0.7, 1.2], from: 1, small: 'Aug 2018', below: true, edge: 'end' },
  { id: 'peak', at: [monthX(14), 20.6, 0], from: 1, big: '1,328 late', small: 'March 2018, the worst month', tone: 'late' },
  { id: 'ontime', at: [-5, -0.6, 5.4], from: 2, big: '89,672', small: 'arrived on time', below: true },
  { id: 'late', at: [10.5, 5.9, 0], from: 2, big: '6,531', small: 'arrived late', tone: 'late' },
  { id: 'g0', at: [-11, starY(4.29) - 0.8, 5.4], from: 3, big: '4.29', small: 'stars when on time', tight: 'On time', below: true },
  { id: 'g1', at: [0.5, starY(3.29) - 0.7, 1.6], from: 3, big: '3.29', small: '1 to 3 days late', tight: '1–3 days', tone: 'late', below: true },
  { id: 'g2', at: [8, starY(2.1) - 0.7, 1.6], from: 3, big: '2.10', small: '4 to 7 days late', tight: '4–7 days', tone: 'late', below: true },
  { id: 'g3', at: [15.5, starY(1.7) - 0.7, 1.6], from: 3, big: '1.70', small: '8 or more days late', tight: '8+ days', tone: 'late', below: true },
  { id: 'route', at: [0, 14.9, 0], from: 4, big: '1,147', small: 'late on this one route', tone: 'late' },
]
