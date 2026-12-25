import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { profile, projects } from '../content'
import type { Stage } from '../scene/stage'
import { Btn } from '../ui/bits'
import { SectionLink } from '../ui/SectionLink'
import { useCalm } from '../ui/useCalm'

/** LinkedIn, email and resume appear here as soon as they are filled in content.ts. */
const extra = [
  profile.linkedin && { label: 'LinkedIn', href: profile.linkedin },
  profile.email && { label: 'Email', href: `mailto:${profile.email}` },
  profile.resume && { label: 'Resume', href: profile.resume },
].filter(Boolean) as { label: string; href: string }[]

/** The blocks from the opening come back and spell the name. A pointer pushes them apart. */
function NameBlocks() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)
  const [state, setState] = useState<'wait' | 'live' | 'flat'>('wait')
  const reduce = useCalm()

  useEffect(() => {
    const el = canvas.current!
    let gone = false
    let frame = 0
    let made: Stage | null = null
    let asked = false
    let built = false
    const build = () => {
      if (built || !made) return
      built = true
      if (reduce) return made.set(1)
      const t0 = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / 2400)
        made?.set(t)
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }
    let inView = false
    const load = () => {
      if (asked) return
      asked = true
      void import('../scene/stage')
        .then(({ createStage }) => {
          if (gone) return
          made = createStage(el, { kind: 'name', calm: reduce, onReady: () => setState('live') })
          stage.current = made
          made.show(near)
          if (inView) build()
        })
        .catch(() => !gone && setState('flat'))
    }
    let near = false
    const soon = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        if (near) load()
        made?.show(near)
      },
      { rootMargin: '600px 0px' },
    )
    const now = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting
        if (inView) build()
      },
      { threshold: 0.35 },
    )
    soon.observe(el)
    now.observe(el)
    return () => {
      gone = true
      soon.disconnect()
      now.disconnect()
      cancelAnimationFrame(frame)
      made?.dispose()
      stage.current = null
    }
  }, [reduce])

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    stage.current?.pointer({ x: e.clientX - r.left, y: e.clientY - r.top })
  }
  return (
    <div className="relative h-[clamp(11rem,36vw,38rem)]" onPointerMove={point} onPointerDown={point} onPointerLeave={() => stage.current?.pointer(null)}>
      {state === 'flat' ? (
        <p aria-hidden className="grid h-full place-items-center font-display text-[16vw] leading-none font-extrabold [font-stretch:66%]">
          Aniruddha
        </p>
      ) : (
        <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden />
      )}
    </div>
  )
}

export function Closing() {
  return (
    <footer id="contact" className="overflow-clip bg-night pt-28 md:pt-44" aria-labelledby="contact-title">
      <div className="wrap grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
        <h2 id="contact-title" className="text-[clamp(2.7rem,7.6vw,7.6rem)] leading-[0.9] font-bold tracking-[-0.03em] [font-stretch:84%] lg:col-span-8">
          Let’s turn data into something meaningful.
        </h2>
        <div className="lg:col-span-4 lg:pb-2">
          <p className="lede max-w-[36ch]">I’m working towards a data analyst role. The code, notes and reports for both projects are public.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Btn href={profile.github}>Find me on GitHub</Btn>
            {extra.map((l) => (
              <Btn key={l.label} href={l.href} line>
                {l.label}
              </Btn>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-12 md:mt-20">
        <NameBlocks />
      </div>
      <div className="wrap grid gap-x-10 gap-y-7 pt-4 pb-10 text-[0.95rem] md:grid-cols-12 md:pt-8">
        <p className="lede md:col-span-5">The same 963 blocks, now spelling my name. The 66 late ones are still on the floor.</p>
        <div className="quiet md:col-span-7">
          <ul className="flex flex-wrap gap-x-7 text-ivory">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link to={`/projects/${p.slug}`} viewTransition className="link inline-flex min-h-11 items-center">
                  {p.slug === 'customer-retention' ? 'Retention study' : 'Delivery study'}
                </Link>
              </li>
            ))}
            <li>
              <SectionLink id="main" className="link inline-flex min-h-11 items-center">
                Back to top
              </SectionLink>
            </li>
          </ul>
          <p className="mt-3">
            © 2026 {profile.name}, {profile.location}. Data: Online Retail II (CC BY 4.0) and the Olist marketplace dataset (CC BY-NC-SA 4.0).
          </p>
          <p className="mt-2">
            Gift boxes image by{' '}
            <a className="link" href="https://unsplash.com/photos/iqS86XfX7TY" target="_blank" rel="noreferrer">
              Igor Omilaev
            </a>{' '}
            and São Paulo photo by{' '}
            <a className="link" href="https://unsplash.com/photos/u2rwF2C3wgo" target="_blank" rel="noreferrer">
              Daniel Esteves
            </a>
            , both from Unsplash and recoloured. The portrait is an illustration.
          </p>
        </div>
      </div>
    </footer>
  )
}
