import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import data from '../data/charts.json'
import { profile } from '../content'
import { Button, CountUp, EASE, LineReveal } from './ui'

// Real, countable facts about the work itself (see the repositories).
export const facts = [
  { value: '1,067,371', label: 'invoice lines cleaned and validated' },
  { value: '96,203', label: 'delivered orders analysed' },
  { value: '61', label: 'DAX measures checked against Python' },
  { value: '2', label: 'end-to-end projects, fully documented' },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmtMonth = (m: string) => `${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`

/** Mumbai local time, updated every 30 s — a small live detail in the hero meta row. */
function MumbaiClock() {
  const get = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [t, setT] = useState(get)
  useEffect(() => {
    const id = setInterval(() => setT(get()), 30_000)
    return () => clearInterval(id)
  }, [])
  return <span className="num">{t} IST</span>
}

/** Full-width line of the real monthly late-delivery rate (Project 02), drawn on load, readable on hover. */
function DataRibbon() {
  const rows = data.deliveryMonthly
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<number | null>(null)
  const W = 1200, H = 170, pt = 26, pb = 10
  const max = 0.2
  const x = (i: number) => (W * i) / (rows.length - 1)
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / max)
  const d = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r.lateRate).toFixed(1)}`).join(' ')
  const peak = rows.reduce((a, r, i) => (r.lateRate > rows[a].lateRate ? i : a), 0)
  const h = hover ?? peak
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHover(Math.max(0, Math.min(rows.length - 1, Math.round(((e.clientX - r.left) / r.width) * (rows.length - 1)))))
  }
  const pct = (x(h) / W) * 100
  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-[110px] w-full touch-none overflow-visible sm:h-[150px]"
        role="img"
        aria-label="Monthly late-delivery rate, January 2017 to August 2018, peaking at 19.0% in March 2018"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <motion.path
          d={`${d} L${W},${H} L0,${H} Z`}
          fill="var(--color-accent)"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 0.09 }}
          transition={{ duration: 1.2, delay: 1.8 }}
        />
        <motion.path
          d={d}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, delay: 0.6, ease: EASE }}
        />
        <line x1={x(h)} x2={x(h)} y1={0} y2={H} stroke="var(--color-ink)" strokeOpacity={0.35} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
      </svg>
      <motion.div
        className="pointer-events-none absolute -top-3"
        style={{ left: `${pct}%`, translateX: pct > 85 ? '-100%' : pct < 15 ? '0%' : '-50%' }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: hover === null ? 2.5 : 0, duration: 0.3 }}
      >
        <span className="whitespace-nowrap bg-ink px-2 py-1 font-mono text-[11px] text-paper">
          {fmtMonth(rows[h].month)} · {(rows[h].lateRate * 100).toFixed(1)}% late
        </span>
      </motion.div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[11px] leading-relaxed text-muted">
        <span>Fig. 0 — Share of orders delivered late, by month · Olist marketplace, Jan 2017 – Aug 2018 · project 02</span>
        <span className="hidden sm:inline">Move across the line to read it →</span>
      </figcaption>
    </figure>
  )
}

/** Type-foundry hero: oversized name, a one-line positioning statement, real data underneath. */
export function HeroFoundry() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const nameY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 140])
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  })
  return (
    <section ref={ref} className="container-x overflow-hidden pt-24 sm:pt-28" aria-labelledby="hero-name">
      <motion.div
        {...fade(0)}
        className="grid grid-cols-2 gap-y-2 border-b border-line pb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-muted sm:grid-cols-4"
      >
        <span className="text-ink">Data analyst — in training</span>
        <span className="text-right sm:text-left">Computer Eng., Univ. of Mumbai</span>
        <span className="hidden sm:inline">{profile.location}</span>
        <span className="hidden text-right sm:inline">
          <MumbaiClock />
        </span>
      </motion.div>

      <motion.h1
        id="hero-name"
        style={{ y: nameY }}
        className="display mt-6 text-[clamp(4rem,17.4vw,17rem)] !leading-[0.84] !tracking-[-0.055em]"
      >
        <span className="sr-only">Aniruddha Bane — data analyst portfolio</span>
        <span aria-hidden>
          <LineReveal
            delay={0.15}
            lines={[
              'Aniruddha',
              <>
                Bane<span className="text-accent">.</span>
              </>,
            ]}
          />
        </span>
      </motion.h1>

      <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
        <motion.p {...fade(0.7)} className="display text-[clamp(1.55rem,2.6vw,2.35rem)] !font-medium !leading-[1.1] !tracking-[-0.02em] md:col-span-7">
          I turn raw business data into answers a manager can act on —{' '}
          <span className="text-muted">cleaned, queried, checked twice and shown in Power BI.</span>
        </motion.p>
        <motion.div {...fade(0.85)} className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <Button href="#work">See the case studies</Button>
          <Button href={profile.github} variant="ghost" external>
            GitHub
          </Button>
        </motion.div>
      </div>

      <motion.div {...fade(1)} className="mt-16 sm:mt-20">
        <DataRibbon />
      </motion.div>

      <dl className="mt-14 grid grid-cols-2 border-t border-ink md:grid-cols-4">
        {facts.map((f, i) => (
          <div key={f.label} className={'py-6 pr-4 ' + (i % 2 ? 'border-l border-line pl-5 ' : '') + (i === 2 ? 'md:border-l md:border-line md:pl-5' : '')}>
            <dt className="num text-[clamp(1.8rem,3vw,2.6rem)] font-medium tracking-tight">
              <CountUp value={f.value} />
            </dt>
            <dd className="mt-1 text-sm text-muted">{f.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
