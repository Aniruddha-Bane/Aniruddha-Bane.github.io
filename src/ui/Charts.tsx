import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import data from '../data/charts.json'
import { useCalm } from './useCalm'

// Hand-built SVG charts drawn from the real project tables (src/data/charts.json).
// Colours checked for contrast and colour-blind separation on the ivory page colour.
const TEAL = '#00856f'
const ORANGE = '#db6416'
const SOFT = '#c9c3b1'
const GRID = 'rgb(6 47 48 / 0.13)'
const INK = '#062f30'
const INK2 = '#35565a'
const EASE = [0.16, 1, 0.3, 1] as const

/** Container width in CSS px, so SVG text keeps its true size on phones. */
function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null)
  const [w, setW] = useState(fallback)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function Tip({ x, y, w, title, lines }: { x: number; y: number; w: number; title: string; lines: string[] }) {
  const tw = 178
  return (
    <div className="num pointer-events-none absolute z-10 rounded-xl bg-night px-4 py-3 text-[0.9rem] leading-snug text-ivory" style={{ left: Math.min(Math.max(x - tw / 2, 0), w - tw), top: y, width: tw }}>
      <div className="font-semibold">{title}</div>
      {lines.map((l) => (
        <div key={l} className="text-mist">
          {l}
        </div>
      ))}
    </div>
  )
}

/** The same numbers as a table, for screen readers. */
function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`
const SHORT = ['On time', '1–3 days', '4–7 days', '8+ days']
const LONG = ['On time', '1 to 3 days late', '4 to 7 days late', '8 or more days late']

/** Average review by delivery delay. */
export function DelayReviewChart() {
  const rows = data.delayReview
  const [hover, setHover] = useState<number | null>(null)
  const reduce = useCalm()
  const [box, W] = useWidth<HTMLDivElement>()
  const seen = useInView(box, { once: true, margin: '0px 0px -20% 0px' })
  const narrow = W < 560
  const H = narrow ? 280 : 380
  const pl = 26
  const pb = 38
  const pt = 34
  const bw = (W - pl) / rows.length
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / 5)
  const w = bw * (narrow ? 0.7 : 0.62)
  return (
    <div ref={box} className="relative" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} className="block" aria-hidden>
        {[1, 2, 3, 4, 5].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={0} y={y(t) + 5} fontSize="14" fill={INK2} className="num">
              {t}
            </text>
          </g>
        ))}
        <line x1={pl} x2={W} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth={1.5} />
        {rows.map((r, i) => {
          const x = pl + i * bw + (bw - w) / 2
          const top = y(r.avgReview)
          return (
            <g key={r.bucket} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
              <rect x={pl + i * bw} y={0} width={bw} height={H} fill="transparent" />
              <motion.path
                d={`M${x},${y(0)} V${top + 8} q0,-8 8,-8 h${w - 16} q8,0 8,8 V${y(0)} Z`}
                fill={i === 0 ? TEAL : ORANGE}
                style={{ transformBox: 'fill-box', transformOrigin: 'bottom', opacity: hover === null || hover === i ? 1 : 0.4, transition: 'opacity .25s' }}
                initial={{ scaleY: 0 }}
                animate={reduce || seen ? { scaleY: 1 } : undefined}
                transition={{ duration: 1, delay: i * 0.1, ease: EASE }}
              />
              <text x={x + w / 2} y={top - 11} textAnchor="middle" fontSize={narrow ? 17 : 24} fontWeight={700} fill={INK} fontFamily="Anybody Variable">
                {r.avgReview.toFixed(2)}
              </text>
              <text x={x + w / 2} y={H - 10} textAnchor="middle" fontSize={narrow ? 13 : 15} fill={INK2}>
                {narrow ? SHORT[i] : LONG[i]}
              </text>
            </g>
          )
        })}
      </svg>
      {hover !== null && (
        <Tip
          w={W}
          x={pl + hover * bw + bw / 2}
          y={y(rows[hover].avgReview) + 14}
          title={LONG[hover]}
          lines={[`${rows[hover].avgReview.toFixed(2)} stars on average`, `${pct(rows[hover].negative)} left 1 or 2 stars`, `${rows[hover].orders.toLocaleString('en-US')} reviewed orders`]}
        />
      )}
      <DataTable caption="Average review by delivery delay" head={['Delivery', 'Average stars', 'Negative reviews', 'Reviewed orders']} rows={rows.map((r, i) => [LONG[i], r.avgReview.toFixed(2), pct(r.negative), r.orders])} />
    </div>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = (m: string) => `${MONTHS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`

/** Share of orders that arrived late, by month. */
export function LateRateChart() {
  const rows = data.deliveryMonthly
  const [hover, setHover] = useState<number | null>(null)
  const reduce = useCalm()
  const [box, W] = useWidth<HTMLDivElement>()
  const seen = useInView(box, { once: true, margin: '0px 0px -20% 0px' })
  const narrow = W < 560
  const H = narrow ? 260 : 340
  const pl = 42
  const pb = 34
  const pt = 34
  const pr = 14
  const x = (i: number) => pl + ((W - pl - pr) * i) / (rows.length - 1)
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / 0.2)
  const d = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i)},${y(r.lateRate)}`).join(' ')
  const peak = rows.reduce((a, r, i) => (r.lateRate > rows[a].lateRate ? i : a), 0)
  const bf = rows.findIndex((r) => r.month === '2017-11')
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    setHover(Math.max(0, Math.min(rows.length - 1, Math.round(((e.clientX - b.left - pl) / (W - pl - pr)) * (rows.length - 1)))))
  }
  return (
    <div ref={box} className="relative" onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} className="block touch-pan-y" onPointerMove={move} onPointerDown={move} aria-hidden>
        {[0, 0.05, 0.1, 0.15, 0.2].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={0} y={y(t) + 5} fontSize="14" fill={INK2} className="num">
              {t * 100}%
            </text>
          </g>
        ))}
        {rows.map((r, i) => (i % (narrow ? 6 : 3) === 0 ? <text key={r.month} x={x(i)} y={H - 8} textAnchor={i ? 'middle' : 'start'} fontSize={narrow ? 13 : 14} fill={INK2}>{month(r.month)}</text> : null))}
        <motion.path d={d} fill="none" stroke={ORANGE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} animate={reduce || seen ? { pathLength: 1 } : undefined} transition={{ duration: 1.6, ease: EASE }} />
        {[bf, peak].map((i) => (
          <g key={i} opacity={hover === null ? 1 : 0.25}>
            <circle cx={x(i)} cy={y(rows[i].lateRate)} r={5.5} fill={ORANGE} stroke="#f4f1e9" strokeWidth={2} />
            <text x={x(i)} y={y(rows[i].lateRate) - 14} textAnchor="middle" fontSize={narrow ? 13 : 15} fontWeight={650} fill={INK}>
              {i === bf ? 'Black Friday' : month(rows[i].month)} {pct(rows[i].lateRate, 1)}
            </text>
          </g>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} stroke={INK} strokeDasharray="3 4" opacity={0.5} />
            <circle cx={x(hover)} cy={y(rows[hover].lateRate)} r={6} fill={ORANGE} stroke="#f4f1e9" strokeWidth={2} />
          </g>
        )}
      </svg>
      {hover !== null && <Tip w={W} x={x(hover)} y={y(rows[hover].lateRate) > H / 2 ? y(rows[hover].lateRate) - 92 : y(rows[hover].lateRate) + 18} title={month(rows[hover].month)} lines={[`${pct(rows[hover].lateRate, 1)} arrived late`, `${rows[hover].avgReview.toFixed(2)} stars on average`]} />}
      <DataTable caption="Late orders by month" head={['Month', 'Late', 'Average stars']} rows={rows.map((r) => [month(r.month), pct(r.lateRate, 1), r.avgReview.toFixed(2)])} />
    </div>
  )
}

/** Share of each cohort that bought again in month n. */
export function CohortHeatmap() {
  const { months } = data.cohorts
  const rows = data.cohorts.rows.filter((r) => r.values.some((v, m) => m > 0 && v != null)) // the last month has no later month to measure
  const cols = months.filter((m) => m > 0)
  const [cell, setCell] = useState<{ r: number; c: number } | null>(null)
  const shade = (v: number) => `color-mix(in oklab, #00705f ${Math.round(Math.min(v / 0.5, 1) * 100)}%, #e4decd)`
  const shown = cell && rows[cell.r].values[cols[cell.c]]
  return (
    <div>
      <p className="num mb-4 min-h-6" aria-live="polite">
        {cell && shown != null ? (
          <>
            <strong className="font-semibold">{pct(shown, 1)}</strong> of customers who first bought in {month(rows[cell.r].cohort)} bought again {cols[cell.c]} {cols[cell.c] === 1 ? 'month' : 'months'} later.
          </>
        ) : (
          <span className="quiet">Hover or tap a cell to read it.</span>
        )}
      </p>
      <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Cohort heatmap, scrolls sideways on small screens">
        <div className="grid min-w-[600px] gap-[3px]" style={{ gridTemplateColumns: `74px repeat(${cols.length}, 1fr)` }} aria-hidden onPointerLeave={() => setCell(null)}>
          <span />
          {cols.map((m) => (
            <span key={m} className="num quiet pb-1 text-center text-[0.8rem]">
              {m}
            </span>
          ))}
          {rows.map((row, r) => (
            <div key={row.cohort} className="contents">
              <span className="num quiet pr-2 text-[0.8rem] leading-5 whitespace-nowrap">{month(row.cohort)}</span>
              {cols.map((m, c) => {
                const v = row.values[m]
                return (
                  <span
                    key={m}
                    onPointerEnter={() => v != null && setCell({ r, c })}
                    onPointerDown={() => v != null && setCell({ r, c })}
                    className="h-5 rounded-[4px]"
                    style={{ background: v == null ? 'transparent' : shade(v), boxShadow: cell?.r === r && cell?.c === c ? `0 0 0 2px ${INK}` : undefined }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="num quiet mt-5 flex items-center gap-3 text-[0.9rem]">
        0% <span className="h-3 w-40 rounded-full" style={{ background: `linear-gradient(90deg, ${shade(0)}, ${shade(0.5)})` }} /> 50% or more, by months since first order
      </div>
      <DataTable caption="Cohort retention" head={['First order', ...cols.map((m) => `Month ${m}`)]} rows={rows.map((r) => [month(r.cohort), ...cols.map((m) => (r.values[m] == null ? '' : pct(r.values[m]!, 1)))])} />
    </div>
  )
}

/** Revenue share against customer share for each customer group. */
export function SegmentChart() {
  const rows = data.segments
  const max = Math.max(...rows.map((r) => r.revenueShare))
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-x-7 gap-y-2">
        {[
          [TEAL, 'Share of revenue'],
          [SOFT, 'Share of customers'],
        ].map(([c, l]) => (
          <span key={l} className="flex items-center gap-2.5">
            <i className="h-3.5 w-3.5 rounded-[4px]" style={{ background: c }} /> {l}
          </span>
        ))}
      </div>
      <ul className="space-y-5">
        {rows.map((r) => (
          <li key={r.segment} className="grid gap-x-5 gap-y-1.5 sm:grid-cols-[11rem_1fr] sm:items-center">
            <span className="font-medium">{r.segment}</span>
            <span className="space-y-1">
              {[
                [r.revenueShare, TEAL, 'of revenue'],
                [r.customerShare, SOFT, 'of customers'],
              ].map(([v, c, l]) => (
                <span key={l as string} className="flex items-center gap-3">
                  <i className="h-3.5 shrink-0 rounded-r-[5px]" style={{ width: `${Math.max(((v as number) / max) * 78, 0.6)}%`, background: c as string }} />
                  <span className="num text-[0.95rem]">
                    {pct(v as number, 1)}
                    <span className="sr-only"> {l}</span>
                  </span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
