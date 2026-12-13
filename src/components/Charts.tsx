import { useState } from 'react'
import data from '../data/charts.json'

// Small hand-built SVG charts from the real project tables (src/data/charts.json).
// One series each, so no legend; the title names the measure. Hover shows exact values.

const ACCENT = 'var(--color-accent)'
const ALERT = 'var(--color-alert)'
const GRID = 'var(--color-line)'
const MUTED = 'var(--color-muted)'

function Tooltip({ x, y, lines, w }: { x: number; y: number; lines: string[]; w: number }) {
  const tw = 150
  const left = Math.min(Math.max(x - tw / 2, 0), w - tw)
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-lg border border-line bg-card px-3 py-2 text-xs shadow-[0_6px_24px_-12px_rgba(17,17,24,0.35)]"
      style={{ left: `${(left / w) * 100}%`, top: y, width: tw }}
    >
      {lines.map((l, i) => (
        <div key={i} className={i === 0 ? 'mb-0.5 font-medium text-ink' : 'num text-ink-2'}>
          {l}
        </div>
      ))}
    </div>
  )
}

/** Average review by delay bucket: the dose–response at the heart of project 2. */
export function DelayReviewChart() {
  const rows = data.delayReview
  const [hover, setHover] = useState<number | null>(null)
  const W = 640, H = 300, pl = 36, pb = 40, pt = 16
  const bw = (W - pl) / rows.length
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / 5)
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Average review score by delivery delay">
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={pl - 10} y={y(t) + 4} textAnchor="end" fontSize="11" fill={MUTED} className="num">
              {t}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const x = pl + i * bw + bw * 0.22
          const w = bw * 0.56
          const top = y(r.avgReview)
          const col = i === 0 ? ACCENT : i === rows.length - 1 ? ALERT : 'var(--color-neutral)'
          return (
            <g key={r.bucket} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="cursor-default">
              <rect x={pl + i * bw} y={pt} width={bw} height={H - pt - pb} fill="transparent" />
              <path
                d={`M${x},${y(0)} V${top + 4} q0,-4 4,-4 h${w - 8} q4,0 4,4 V${y(0)} Z`}
                fill={col}
                opacity={hover === null || hover === i ? 1 : 0.35}
                style={{ transition: 'opacity .25s' }}
              />
              <text x={x + w / 2} y={top - 8} textAnchor="middle" fontSize="13" fill="var(--color-ink)" className="num" fontWeight={500}>
                {r.avgReview.toFixed(2)}
              </text>
              <text x={x + w / 2} y={H - 16} textAnchor="middle" fontSize="11.5" fill={MUTED}>
                {r.bucket}
              </text>
            </g>
          )
        })}
      </svg>
      {hover !== null && (
        <Tooltip
          w={W}
          x={pl + hover * bw + bw / 2}
          y={70}
          lines={[
            rows[hover].bucket,
            `Avg review ${rows[hover].avgReview.toFixed(2)} ★`,
            `Negative ${(rows[hover].negative * 100).toFixed(0)}%`,
            `${rows[hover].orders.toLocaleString('en-US')} reviewed orders`,
          ]}
        />
      )}
    </div>
  )
}

/** Monthly late-delivery rate with a hover crosshair. */
export function LateRateChart() {
  const rows = data.deliveryMonthly
  const [hover, setHover] = useState<number | null>(null)
  const W = 640, H = 300, pl = 40, pb = 36, pt = 16, pr = 8
  const max = 0.2
  const x = (i: number) => pl + ((W - pl - pr) * i) / (rows.length - 1)
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / max)
  const d = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i)},${y(r.lateRate)}`).join(' ')
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - b.left) / b.width) * W
    const i = Math.round(((px - pl) / (W - pl - pr)) * (rows.length - 1))
    setHover(Math.max(0, Math.min(rows.length - 1, i)))
  }
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Late delivery rate by month">
        {[0, 0.05, 0.1, 0.15, 0.2].map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke={GRID} />
            <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill={MUTED} className="num">
              {t * 100}%
            </text>
          </g>
        ))}
        {rows.map((r, i) =>
          i % 3 === 0 ? (
            <text key={r.month} x={x(i)} y={H - 12} textAnchor="middle" fontSize="11" fill={MUTED} className="num">
              {r.month}
            </text>
          ) : null,
        )}
        <path d={d} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" />
        {hover !== null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} stroke="var(--color-ink)" strokeDasharray="3 3" opacity={0.4} />
            <circle cx={x(hover)} cy={y(rows[hover].lateRate)} r={5} fill={ACCENT} stroke="var(--color-card)" strokeWidth={2} />
          </>
        )}
      </svg>
      {hover !== null && (
        <Tooltip
          w={W}
          x={x(hover)}
          y={20}
          lines={[rows[hover].month, `Late ${(rows[hover].lateRate * 100).toFixed(1)}%`, `Avg review ${rows[hover].avgReview.toFixed(2)} ★`]}
        />
      )}
    </div>
  )
}

/** Cohort retention heatmap (share of each cohort buying again in month n). */
export function CohortHeatmap() {
  const { months, rows } = data.cohorts
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null)
  const cols = months.filter((m) => m > 0)
  // single-hue sequential: card colour → accent, scaled to the 0–50% range seen after month 0
  const shade = (v: number) => `color-mix(in oklab, var(--color-accent) ${Math.round(Math.min(v / 0.5, 1) * 100)}%, var(--color-paper-2))`
  return (
    <div className="relative overflow-x-auto">
      <div className="min-w-[560px]">
        <div className="grid gap-[2px]" style={{ gridTemplateColumns: `64px repeat(${cols.length}, 1fr)` }}>
          <div />
          {cols.map((m) => (
            <div key={m} className="num pb-1 text-center text-[10px] text-muted">
              M{m}
            </div>
          ))}
          {rows.map((row, r) => (
            <div key={row.cohort} className="contents">
              <div className="num pr-2 text-right text-[10px] leading-[18px] text-muted">{row.cohort}</div>
              {cols.map((m, c) => {
                const v = row.values[m]
                return (
                  <div
                    key={m}
                    onMouseEnter={() => v !== null && setHover({ r, c })}
                    onMouseLeave={() => setHover(null)}
                    className="h-[18px] rounded-[3px] transition-transform duration-150 hover:scale-110"
                    style={{ background: v === null ? 'transparent' : shade(v), outline: hover?.r === r && hover?.c === c ? '2px solid var(--color-ink)' : 'none' }}
                  />
                )
              })}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 text-[11px] text-muted">
          <span className="num">0%</span>
          <div className="h-2 w-40 rounded-full" style={{ background: `linear-gradient(90deg, ${shade(0)}, ${shade(0.5)})` }} />
          <span className="num">50%+</span>
          <span className="ml-auto">
            {hover
              ? `${rows[hover.r].cohort} cohort · month ${cols[hover.c]}: ${((rows[hover.r].values[cols[hover.c]] ?? 0) * 100).toFixed(1)}% bought again`
              : 'Hover a cell for the exact value'}
          </span>
        </div>
      </div>
    </div>
  )
}

/** Revenue share vs customer share per RFM segment (two series → legend). */
export function SegmentChart() {
  const rows = data.segments
  return (
    <div>
      <div className="mb-5 flex gap-5 text-xs text-ink-2">
        <span className="flex items-center gap-2">
          <i className="h-2.5 w-2.5 rounded-sm" style={{ background: ACCENT }} /> Share of revenue
        </span>
        <span className="flex items-center gap-2">
          <i className="h-2.5 w-2.5 rounded-sm bg-neutral-soft" /> Share of customers
        </span>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.segment} className="group grid grid-cols-[130px_1fr] items-center gap-3">
            <div className="text-[13px] text-ink-2">{r.segment}</div>
            <div className="space-y-[3px]">
              {[
                { v: r.revenueShare, c: ACCENT },
                { v: r.customerShare, c: 'var(--color-neutral-soft)' },
              ].map((b, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-[9px] rounded-r-[4px] transition-all duration-500" style={{ width: `${Math.max(b.v * 100 * 0.85, 0.6)}%`, background: b.c }} />
                  <span className={'num text-[11px] ' + (i === 0 ? 'text-ink' : 'text-muted')}>{(b.v * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
