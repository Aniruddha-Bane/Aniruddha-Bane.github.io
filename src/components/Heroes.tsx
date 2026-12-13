import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import data from '../data/charts.json'
import { profile, projects } from '../content'
import { Button } from './ui'

// Real, countable facts about the work itself (see the repositories).
export const facts = [
  { value: '1,067,371', label: 'invoice lines cleaned' },
  { value: '96,203', label: 'delivered orders analysed' },
  { value: '61', label: 'DAX measures, checked against Python' },
  { value: '2', label: 'end-to-end projects' },
]

const intro =
  'I’m Aniruddha, a Computer Engineering student and Data Science intern. I take a real dataset, find the question a manager actually needs answered, and work through it end to end — Python, SQL, Excel and Power BI — checking every number along the way.'

function useRise() {
  const reduce = useReducedMotion()
  return (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: 0.08 + i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  })
}

function Ctas({ center = false }: { center?: boolean }) {
  return (
    <div className={'flex flex-wrap gap-3 ' + (center ? 'justify-center' : '')}>
      <Button href="#work">Explore projects</Button>
      <Button href={profile.github} variant="ghost" external>
        GitHub
      </Button>
      {profile.linkedin && (
        <Button href={profile.linkedin} variant="ghost" external>
          LinkedIn
        </Button>
      )}
      {profile.resume && (
        <Button href={profile.resume} variant="ghost" external>
          Resume
        </Button>
      )}
    </div>
  )
}

function FactRow({ className = '' }: { className?: string }) {
  return (
    <dl className={'grid grid-cols-2 border-t border-line md:grid-cols-4 ' + className}>
      {facts.map((f, i) => (
        <div key={f.label} className={'py-6 pr-4 ' + (i ? 'md:border-l md:border-line md:pl-6' : '')}>
          <dt className="num text-3xl tracking-tight sm:text-4xl">{f.value}</dt>
          <dd className="mt-1 text-sm text-muted">{f.label}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ── A · Editorial ─────────────────────────────────────────────────── */
export function HeroEditorial() {
  const rise = useRise()
  return (
    <section className="container-x pt-36 pb-20 sm:pt-44">
      <motion.div {...rise(0)} className="eyebrow mb-8 flex items-center gap-3">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {profile.role} · {profile.location}
      </motion.div>
      <h1 className="display max-w-[14ch] text-[clamp(3.4rem,9vw,8.5rem)]">
        <motion.span {...rise(1)} className="block">I turn messy</motion.span>
        <motion.span {...rise(2)} className="block">business data</motion.span>
        <motion.span {...rise(3)} className="block">
          into <em className="text-accent">decisions.</em>
        </motion.span>
      </h1>
      <motion.div {...rise(4)} className="mt-10 grid gap-10 md:grid-cols-12">
        <p className="text-lg leading-relaxed text-ink-2 md:col-span-6">{intro}</p>
        <div className="md:col-span-6 md:flex md:items-start md:justify-end">
          <Ctas />
        </div>
      </motion.div>
      <motion.div {...rise(5)}>
        <FactRow className="mt-20" />
      </motion.div>
      <a href="#work" className="eyebrow mt-10 inline-flex items-center gap-2 hover:text-ink">
        <ArrowDown size={14} className="animate-bounce" /> Selected work
      </a>
    </section>
  )
}

/* ── B · Midnight ──────────────────────────────────────────────────── */
export function HeroMidnight() {
  const rise = useRise()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [22, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1])
  return (
    <section className="relative overflow-hidden pt-36 sm:pt-44">
      {/* one soft glow, no gradients elsewhere */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-280px] left-1/2 h-[640px] w-[1100px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
        style={{ background: 'radial-gradient(closest-side, var(--color-accent), transparent)' }}
      />
      <div className="container-x relative text-center">
        <motion.a
          {...rise(0)}
          href="#work"
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-4 py-1.5 text-xs text-ink-2 backdrop-blur hover:border-ink-2"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {profile.role} · {profile.location}
          <ArrowUpRight size={13} />
        </motion.a>
        <motion.h1 {...rise(1)} className="display mx-auto mt-8 max-w-[15ch] text-[clamp(3rem,8vw,6.8rem)]">
          Turning raw data into <em className="text-accent">decisions.</em>
        </motion.h1>
        <motion.p {...rise(2)} className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ink-2">
          {intro}
        </motion.p>
        <motion.div {...rise(3)} className="mt-9">
          <Ctas center />
        </motion.div>
      </div>
      <div ref={ref} className="container-x relative mt-20" style={{ perspective: 1400 }}>
        <motion.div
          style={{ rotateX: rotate, scale, transformOrigin: 'center top' }}
          className="rounded-2xl border border-line bg-card p-2 shadow-[0_40px_120px_-40px_var(--color-accent)]"
        >
          <img src="/projects/delivery/1_overview.png" alt="Power BI dashboard: marketplace delivery overview" className="w-full rounded-xl" />
        </motion.div>
        <p className="eyebrow mt-4 text-center">Real Power BI dashboard · Marketplace Delivery Experience</p>
      </div>
      <div className="container-x">
        <FactRow className="mt-16" />
      </div>
    </section>
  )
}

/* ── C · Bento ─────────────────────────────────────────────────────── */
function Spark() {
  const reduce = useReducedMotion()
  const rows = data.deliveryMonthly
  const W = 300, H = 90
  const max = Math.max(...rows.map((r) => r.lateRate))
  const pts = rows.map((r, i) => [(i / (rows.length - 1)) * W, H - (r.lateRate / max) * (H - 8) - 4])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
      <motion.path d={d} fill="none" stroke="var(--color-accent)" strokeWidth={2.2} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: 0.6 }} />
      <path d={`${d} L${W},${H} L0,${H} Z`} fill="var(--color-accent)" opacity={0.08} />
    </svg>
  )
}

function Tile({ children, className = '', i = 0 }: { children: React.ReactNode; className?: string; i?: number }) {
  const rise = useRise()
  return (
    <motion.div {...rise(i)} className={'rounded-3xl border border-line bg-card p-6 transition-colors duration-300 hover:border-ink/25 ' + className}>
      {children}
    </motion.div>
  )
}

export function HeroBento() {
  const reduce = useReducedMotion()
  const delay = data.delayReview
  return (
    <section className="container-x pt-28 pb-10 sm:pt-32">
      <div className="grid auto-rows-[minmax(150px,auto)] gap-3 md:grid-cols-4">
        <Tile i={0} className="flex flex-col justify-between md:col-span-3 md:row-span-2 sm:p-10">
          <div className="eyebrow flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {profile.role}
          </div>
          <h1 className="display mt-10 text-[clamp(3rem,7.4vw,7rem)]">
            I turn messy data into <em className="text-accent">decisions.</em>
          </h1>
          <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-xl leading-relaxed text-ink-2">{intro}</p>
            <div className="shrink-0">
              <Ctas />
            </div>
          </div>
        </Tile>
        <Tile i={1} className="flex flex-col justify-between bg-ink text-paper">
          <MapPin size={18} />
          <div>
            <div className="display text-3xl">{profile.location}</div>
            <div className="mt-1 text-sm opacity-60">Computer Engineering · Data Science intern</div>
          </div>
        </Tile>
        <Tile i={2} className="flex flex-col justify-between">
          <div className="eyebrow">Late rate · 20 months</div>
          <Spark />
          <div className="text-sm text-muted">Peaks: Black Friday 2017, Feb–Mar 2018</div>
        </Tile>
        <Tile i={3} className="md:col-span-2">
          <div className="eyebrow">Average review by delay</div>
          <div className="mt-5 flex h-24 items-end gap-3">
            {delay.map((r, i) => (
              <div key={r.bucket} className="flex flex-1 flex-col items-center gap-2">
                <span className="num text-xs">{r.avgReview.toFixed(2)}</span>
                <motion.div
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${(r.avgReview / 5) * 72}px` }}
                  transition={{ duration: 0.9, delay: 0.7 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full rounded-t-md"
                  style={{ background: i === 0 ? 'var(--color-accent)' : i === delay.length - 1 ? 'var(--color-alert)' : 'var(--color-neutral-soft)' }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3 text-[11px] text-muted">
            {delay.map((r) => (
              <span key={r.bucket} className="flex-1 text-center">{r.bucket}</span>
            ))}
          </div>
        </Tile>
        {facts.slice(0, 2).map((f, i) => (
          <Tile key={f.label} i={4 + i} className="flex flex-col justify-end">
            <div className="num text-4xl tracking-tight">{f.value}</div>
            <div className="mt-1 text-sm text-muted">{f.label}</div>
          </Tile>
        ))}
        {projects.map((p, i) => (
          <Link key={p.slug} to={`/projects/${p.slug}`} className="group md:col-span-2">
            <Tile i={6 + i} className="h-full overflow-hidden p-0">
              <div className="flex items-center justify-between p-6 pb-4">
                <div>
                  <div className="eyebrow">Case study {p.index}</div>
                  <div className="display mt-2 text-2xl">{p.title}</div>
                </div>
                <ArrowUpRight className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </div>
              <img src={p.cover} alt="" className="w-full translate-y-2 px-6 transition-transform duration-500 group-hover:translate-y-0" />
            </Tile>
          </Link>
        ))}
      </div>
    </section>
  )
}
