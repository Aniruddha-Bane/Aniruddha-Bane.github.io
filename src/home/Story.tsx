import { ArrowDown } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../content'
import { LABELS } from '../scene/anchors'
import { MONTHS } from '../scene/orders'
import type { Stage } from '../scene/stage'
import { SectionLink } from '../ui/SectionLink'
import { useCalm } from '../ui/useCalm'

const STEPS = 4
const clamp = (v: number) => Math.max(0, Math.min(1, v))

/** `data` repeats the numbers drawn in the scene, for screen readers and for browsers without 3D. */
const PARTS: { lines: string[]; body: ReactNode; data: string; place: string; ink?: boolean }[] = [
  {
    lines: ['96,203 orders.'],
    body: 'Real deliveries from a Brazilian marketplace, month by month. Each block is about 100 orders. The orange ones arrived late.',
    data: 'The worst month was March 2018, with 1,328 late orders.',
    place: 'story-wide',
  },
  {
    lines: ['Ask one', 'question.'],
    body: 'Did the parcel arrive by the date the customer was promised?',
    data: '89,672 orders arrived on time. 6,531 arrived late.',
    place: 'story-left',
    ink: true,
  },
  {
    lines: ['See what', 'lateness', 'costs.'],
    body: 'The later the parcel, the fewer stars the customer leaves out of five.',
    data: 'On time 4.29 stars. 1 to 3 days late 3.29. 4 to 7 days late 2.10. 8 or more days late 1.70.',
    place: 'story-low',
    ink: true,
  },
  {
    lines: ['Now someone', 'can act.'],
    body: (
      <>
        São Paulo to Rio de Janeiro holds 17.6% of all late orders. Start there.
        <Link className="link mt-5 flex min-h-11 w-fit items-center font-semibold" to="/projects/delivery-experience" viewTransition>
          Read the full analysis
        </Link>
      </>
    ),
    data: '1,147 late orders are on this one route.',
    place: 'story-left',
  },
]

/** The opening and the first story share one 3D scene: 963 blocks, each about 100 real orders. */
export function Story() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef(new Map<string, HTMLElement>())
  const tip = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const [part, setPart] = useState(0)
  const [month, setMonth] = useState<number | null>(null)
  const [state, setState] = useState<'wait' | 'live' | 'flat'>('wait')
  const reduce = useCalm()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  // the opening text leaves at the speed of the scroll, as if the page moved normally
  const lift = useTransform(scrollYProgress, [0, 1 / STEPS], ['0svh', '-110svh'])
  const paper = useTransform(scrollYProgress, (v) => {
    const p = v * STEPS
    const rise = clamp((p - 1.36) / 0.32)
    const leave = clamp((p - 3.36) / 0.32)
    return `${(1 - rise - leave) * 100}%`
  })

  const read = (v: number) => {
    const p = v * STEPS
    const near = Math.round(p)
    setPart(Math.abs(p - near) <= 0.36 ? near : -1)
    stage.current?.set(v)
  }
  useMotionValueEvent(scrollYProgress, 'change', read)

  useEffect(() => {
    let gone = false
    let made: Stage | null = null
    let watch: IntersectionObserver | null = null
    void import('../scene/stage')
      .then(({ createStage }) => {
        if (gone || !canvas.current) return
        made = createStage(canvas.current, {
          kind: 'story',
          calm: reduce,
          anchors: LABELS,
          label: (id, x, y, o) => {
            const el = labels.current.get(id)
            if (!el) return
            const seen = String(+o.toFixed(2))
            if (seen === '0' && el.style.opacity === '0') return
            el.style.opacity = seen
            el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
          },
          onMonth: (m, x, y) => {
            setMonth(m)
            if (tip.current && m !== null) tip.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
          },
          onReady: () => setState('live'),
        })
        stage.current = made
        read(scrollYProgress.get())
        watch = new IntersectionObserver(([e]) => made?.show(e.isIntersecting))
        watch.observe(section.current!)
      })
      .catch(() => !gone && setState('flat'))
    return () => {
      gone = true
      watch?.disconnect()
      made?.dispose()
      stage.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    stage.current?.pointer({ x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const m = month === null ? null : MONTHS[month]

  return (
    <section ref={section} className="story relative h-[540svh] bg-night" aria-label="Introduction">
      <div className="story-view sticky top-0 isolate h-svh min-h-[34rem] overflow-clip" onPointerMove={point} onPointerDown={point} onPointerLeave={() => stage.current?.pointer(null)}>
        <motion.div aria-hidden className="story-paper absolute inset-0 bg-ivory will-change-transform" style={{ y: paper }} />
        {state === 'flat' && <img src="/photo/orders.webp" alt="" className={'absolute inset-0 h-full w-full object-cover object-[60%_100%] transition-opacity ' + (part === 0 ? '' : 'opacity-0')} />}
        <canvas ref={canvas} className="absolute inset-0 z-10 h-full w-full" aria-hidden />

        <motion.div className="story-open pointer-events-none absolute inset-0 z-20" style={{ y: lift }} inert={part > 0}>
          <div className="flex h-full flex-col px-[var(--gutter)] pt-24 md:pt-[clamp(6rem,13svh,8.5rem)]">
            <h1 className="hero-title">
              <span className="l1">
                <span>I turn</span> <span>complex data</span>
              </span>{' '}
              <span className="l2">
                <span>into clear</span> <span>decisions.</span>
              </span>
            </h1>
            <div className="hero-foot mt-6 md:landscape:mt-auto md:landscape:pb-10">
              <p className="font-display text-xl leading-tight font-bold md:text-[1.7rem]">
                {profile.name}, <span className="text-orange">data analyst</span>
              </p>
              <p className="mt-2 max-w-[24rem] text-mist" style={{ '--i': 1 } as CSSProperties}>
                SQL, Python, Power BI and data storytelling. Based in Mumbai.
              </p>
              <div className="pointer-events-auto mt-5 w-fit" style={{ '--i': 2 } as CSSProperties}>
                <SectionLink id="work" className="btn">
                  See my work <ArrowDown size={18} strokeWidth={2.4} aria-hidden />
                </SectionLink>
              </div>
            </div>
          </div>
        </motion.div>

        {PARTS.map((s, i) => (
          <div key={i} className={`story-part ${s.place} ${s.ink ? 'on-ivory !bg-transparent' : ''}`} data-on={part === i + 1 ? '' : undefined} inert={part !== i + 1}>
            <h2>
              {s.lines.map((l, k) => (
                <span key={l} className="line" style={{ '--i': k } as CSSProperties}>
                  <span>{l}</span>
                  {k < s.lines.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h2>
            <div className="story-body lede">
              {s.body}
              <p className={state === 'flat' ? 'mt-4 font-semibold' : 'sr-only'}>{s.data}</p>
            </div>
          </div>
        ))}

        <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
          {LABELS.map((l) => (
            <div
              key={l.id}
              ref={(el) => {
                if (el) labels.current.set(l.id, el)
              }}
              className="absolute top-0 left-0 w-0 opacity-0"
            >
              <div className={`story-label ${l.below ? 'below' : ''} ${l.edge ?? ''} ${l.from === 2 || l.from === 3 ? 'text-ink' : 'text-ivory'} ${l.from === 3 ? 'mid' : l.from === 1 ? '' : 'huge'}`}>
                {l.big && <b className={l.tone === 'late' ? (l.from === 2 || l.from === 3 ? 'text-[#c2520a]' : 'text-orange') : ''}>{l.big}</b>}
                <span className={l.tight ? 'max-md:hidden' : ''}>{l.small}</span>
                {l.tight && <span className="md:hidden">{l.tight}</span>}
              </div>
            </div>
          ))}
          <div ref={tip} className="absolute top-0 left-0 w-0">
            <div className={'story-label rounded-2xl bg-orange px-4 py-2.5 text-night transition-opacity duration-150 ' + (m ? '' : 'opacity-0')}>
              {m && (
                <>
                  <b className="!text-lg">{m.label}</b>
                  <span>
                    {m.orders.toLocaleString('en-US')} orders, <span className="font-semibold">{m.late.toLocaleString('en-US')} late</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
