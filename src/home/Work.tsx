import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef, useState, type CSSProperties } from 'react'
import { useViewTransitionState } from 'react-router-dom'
import { projects, type Shot } from '../content'
import { Btn } from '../ui/bits'
import { useCalm } from '../ui/useCalm'

const [retention, delivery] = projects
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (t: number) => t * t * (3 - 2 * t)

/** Names the photograph only while it is morphing into (or out of) its case study. */
function useCover(slug: string) {
  return useViewTransitionState(`/projects/${slug}`) ? { viewTransitionName: 'cover' } : undefined
}

/** One line of type that rises in and drops out. */
function Line({ children, i = 0 }: { children: React.ReactNode; i?: number }) {
  return (
    <span className="line" style={{ '--i': i } as CSSProperties}>
      <span>{children}</span>
    </span>
  )
}

/** The photograph is the bar: 24% of the width for customers, then 80% for the revenue they bring. */
function Share() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useCalm()
  const cover = useCover(retention.slug)
  const [second, setSecond] = useState(false)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const grow = useTransform(scrollYProgress, (v) => {
    const t = clamp((v - 0.22) / 0.5)
    return 24 + (80 - 24) * (reduce ? (t > 0.5 ? 1 : 0) : ease(t))
  })
  const clip = useTransform(grow, (g) => `inset(0% ${100 - g}% 0% 0%)`)
  const edge = useTransform(grow, (g) => `${g}%`)
  const drift = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.14, 1])
  useMotionValueEvent(scrollYProgress, 'change', (v) => setSecond(v > 0.47))

  return (
    <div ref={ref} className="on-orange relative h-[250svh]">
      <div className="sticky top-0 flex h-svh min-h-[34rem] flex-col overflow-clip">
        <div className="wrap flex-1 pt-20 md:pt-[clamp(4.5rem,11svh,7rem)]">
          <h3 id="p-retention" className="font-display text-[clamp(1.25rem,2.1vw,1.9rem)] leading-tight font-bold">
            {retention.heading}
          </h3>
          <div className="relative mt-3 md:mt-4">
            <p className="share-type" data-on={second ? undefined : ''} aria-hidden={second}>
              <Line>
                <b>24%</b> <span className="share-of">of customers</span>
              </Line>
            </p>
            <p className="share-type absolute inset-0" data-on={second ? '' : undefined} aria-hidden={!second}>
              <Line>
                <b>80%</b> <span className="share-of">of revenue</span>
              </Line>
            </p>
          </div>
        </div>
        <div className="relative h-[50svh] bg-night md:h-[56svh]">
          <motion.div className="absolute inset-0 overflow-clip" style={{ clipPath: clip }}>
            <motion.picture className="block h-full" style={{ scale: drift, ...cover }}>
              <source media="(max-width: 767px)" srcSet="/photo/gifts-phone.webp" />
              <img src="/photo/gifts.webp" alt="Rows of dark gift boxes tied with orange ribbon" width={2000} height={1125} loading="lazy" className="h-full w-full object-cover" />
            </motion.picture>
          </motion.div>
          <motion.div className="absolute inset-y-0 right-0 text-ivory" style={{ left: edge }}>
            <p className="absolute bottom-6 left-3 max-w-[12rem] text-sm leading-snug md:bottom-8 md:left-7 md:text-lg" aria-hidden>
              <span className="md:hidden">{second ? 'Everyone else' : 'All the other customers'}</span>
              <span className="max-md:hidden">{second ? 'All the other customers together' : 'All the other customers'}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/** One report page: starts in an exploded stack, ends in its own place in the grid. */
function Sheet({ shot, i, t }: { shot: Shot; i: number; t: MotionValue<number> }) {
  const col = i % 2
  const row = i >> 1
  const x = useTransform(t, (v) => `${(col ? -51 : 51) * (1 - v)}%`)
  const y = useTransform(t, (v) => `${(row ? -52 : 52) * (1 - v)}%`)
  const z = useTransform(t, (v) => (1.5 - i) * -150 * (1 - v))
  return (
    <motion.figure style={{ x, y, z }} className="max-md:w-[84vw] max-md:shrink-0 max-md:snap-center">
      <img src={shot.src} alt={`Power BI report page. ${shot.caption}`} width={1600} height={900} loading="lazy" className="block w-full rounded-lg bg-white shadow-[0_24px_60px_-24px_rgb(6_47_48/0.45)] ring-1 ring-night/12 md:rounded-xl" />
    </motion.figure>
  )
}

function Deck() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useCalm()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end end'] })
  const still = useTransform(scrollYProgress, () => 1)
  const run = useTransform(scrollYProgress, (v) => ease(clamp((v - 0.3) / 0.52)))
  const t = reduce ? still : run
  const rotateX = useTransform(t, (v) => 56 * (1 - v))
  const rotateZ = useTransform(t, (v) => -36 * (1 - v))
  const scale = useTransform(t, (v) => 0.86 + 0.14 * v)
  const shots = retention.dashboard.shots
  return (
    <>
      <div ref={ref} className="relative hidden h-[210svh] md:block">
        <div className="sticky top-0 grid h-svh place-items-center overflow-clip">
          <div className="w-full [perspective:2200px]">
            <motion.div style={{ rotateX, rotateZ, scale }} className="mx-auto grid w-[min(90vw,148svh)] grid-cols-2 gap-[1.2vw] [transform-style:preserve-3d]">
              {shots.map((s, i) => (
                <Sheet key={s.src} shot={s} i={i} t={t} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
      <SnapRow shots={shots} className="mt-10 md:hidden" />
    </>
  )
}

/** Report pages on phones: a native swipe row. */
function SnapRow({ shots, className = '' }: { shots: Shot[]; className?: string }) {
  return (
    <ul className={`flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-3 ${className}`} tabIndex={0} aria-label="Report pages, swipe to see more">
      {shots.map((s) => (
        <li key={s.src} className="w-[84vw] shrink-0 snap-center">
          <img src={s.src} alt={`Power BI report page. ${s.caption}`} width={1600} height={900} loading="lazy" className="block w-full rounded-lg bg-white ring-1 ring-night/12" />
        </li>
      ))}
    </ul>
  )
}

function Retention() {
  return (
    <article aria-labelledby="p-retention">
      <Share />
      <div className="on-ivory overflow-x-clip pt-24 pb-24 md:pt-36 md:pb-28">
        <div className="wrap grid gap-x-10 gap-y-9 lg:grid-cols-12">
          <p className="font-display text-[clamp(1.75rem,3.7vw,3.6rem)] leading-[1.08] font-bold tracking-[-0.02em] lg:col-span-8">
            983 customers have stopped buying. They spent £518,035 in the last year of the data.
          </p>
          <div className="lg:col-span-4 lg:pt-2">
            <p className="lede">I found out who they are, what they are worth, and which 50 accounts to win back first.</p>
            <p className="quiet mt-4">1,067,371 invoice lines from a UK online retailer. Python, PostgreSQL, Excel and Power BI.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Btn to={`/projects/${retention.slug}`}>Read the retention study</Btn>
              <a className="link inline-flex min-h-11 items-center font-semibold" href={retention.repo} target="_blank" rel="noreferrer">
                Code on GitHub
              </a>
            </div>
          </div>
        </div>
        <Deck />
        <p className="wrap quiet mt-5 md:-mt-6 md:text-center">The four pages of the Power BI report I built for this project.</p>
      </div>
    </article>
  )
}

/** São Paulo opens from a strip as wide as a road, and the route lights up along it. */
function City() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useCalm()
  const cover = useCover(delivery.slug)
  const [on, setOn] = useState(false)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const open = useTransform(scrollYProgress, (v) => (reduce ? 1 : ease(clamp((v - 0.2) / 0.34))))
  const clip = useTransform(open, (o) => `inset(${(1 - o) * 44}% ${(1 - o) * 12}% ${(1 - o) * 44}% ${(1 - o) * 12}% round ${(1 - o) * 80}px)`)
  const scale = useTransform(scrollYProgress, [0.2, 1], [reduce ? 1 : 1.16, 1])
  const road = useTransform(scrollYProgress, (v) => (reduce ? 1 : clamp((v - 0.56) / 0.34)))
  useMotionValueEvent(scrollYProgress, 'change', (v) => setOn(v > 0.52))
  return (
    <div ref={ref} className="relative h-[230svh] bg-night">
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-clip">
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          <motion.div className="absolute inset-0" style={{ scale, ...cover }}>
            <picture>
              <source media="(max-width: 767px)" srcSet="/photo/saopaulo-phone.webp" />
              <img src="/photo/saopaulo.webp" alt="São Paulo at night: a lit bridge tower and motorways running to the horizon" width={2200} height={1238} loading="lazy" className="h-full w-full object-cover" />
            </picture>
            <svg className="absolute inset-0 h-full w-full max-md:hidden" viewBox="0 0 1000 563" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
              <motion.path d={ROAD} stroke="#ff873d" strokeOpacity="0.35" strokeWidth="9" strokeLinecap="round" style={{ pathLength: road }} />
              <motion.path d={ROAD} stroke="#ffb36b" strokeWidth="2.6" strokeLinecap="round" style={{ pathLength: road }} />
            </svg>
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(4_34_36/0.92),rgb(4_34_36/0.35)_46%,transparent_70%)]" />
          </motion.div>
        </motion.div>
        <div className="wrap relative flex h-full flex-col justify-end pb-12 md:pb-16" data-on={on || reduce ? '' : undefined}>
          <h3 id="p-delivery" className="city-type">
            <Line>Marketplace</Line> <Line i={1}>delivery experience</Line>
          </h3>
        </div>
      </div>
    </div>
  )
}
// traced along the elevated road in the photograph, from the bridge to the horizon
const ROAD = 'M0 466 C90 454 190 441 262 428 C330 416 372 405 430 392 C510 373 560 357 612 336 C676 309 722 281 770 262 C842 234 920 210 1000 181'

function Delivery() {
  const strip = useRef<HTMLDivElement>(null)
  const reduce = useCalm()
  const { scrollYProgress } = useScroll({ target: strip, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0.08, 0.92], ['0%', reduce ? '0%' : '-58%'])
  const shots = delivery.dashboard.shots
  return (
    <article aria-labelledby="p-delivery" className="bg-night">
      <City />
      <div className="overflow-x-clip pt-20 pb-24 md:pt-28 md:pb-36">
        <div className="wrap grid items-end gap-x-10 gap-y-9 lg:grid-cols-12">
          <p className="lg:col-span-7">
            <span className="block font-display text-[clamp(6.5rem,24vw,23rem)] leading-[0.76] font-extrabold tracking-[-0.03em] text-orange [font-stretch:70%]">72%</span>
            <span className="mt-6 block max-w-[19ch] font-display text-[clamp(1.6rem,3vw,2.9rem)] leading-[1.1] font-bold md:mt-10">of late orders left the seller on time. The delay happened on the road.</span>
          </p>
          <div className="lg:col-span-5 lg:pb-1">
            <p className="lede">So warning sellers would not fix most of it. I ranked the routes, sellers and delivery promises that would.</p>
            <p className="quiet mt-4">99,441 orders in 9 linked tables, from the Olist marketplace in Brazil. Python, PostgreSQL, Excel and Power BI.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Btn to={`/projects/${delivery.slug}`}>Read the delivery study</Btn>
              <a className="link inline-flex min-h-11 items-center font-semibold" href={delivery.repo} target="_blank" rel="noreferrer">
                Code on GitHub
              </a>
            </div>
          </div>
        </div>
        <div ref={strip} className={'mt-20 md:mt-28 ' + (reduce ? 'md:overflow-x-auto' : '')} tabIndex={reduce ? 0 : undefined}>
          <motion.ul style={{ x }} className="hidden w-max gap-[1.6vw] pl-[var(--edge)] md:flex">
            {shots.map((s) => (
              <li key={s.src} className="w-[min(46vw,52rem)]">
                <img src={s.src} alt={`Power BI report page. ${s.caption}`} width={1600} height={900} loading="lazy" className="block w-full rounded-xl bg-white" />
              </li>
            ))}
          </motion.ul>
          <SnapRow shots={shots} className="md:hidden" />
        </div>
        <p className="wrap quiet mt-6">All five pages of the delivery report, from the overview to the seller priority list.</p>
      </div>
    </article>
  )
}

export function Work() {
  return (
    <section id="work" aria-label="Work">
      <h2 className="sr-only">Work</h2>
      <Retention />
      <Delivery />
    </section>
  )
}
