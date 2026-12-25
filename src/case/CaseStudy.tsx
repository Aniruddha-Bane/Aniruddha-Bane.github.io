import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import { projects, type Project } from '../content'
import { cleaningRows } from '../data/cleaning'
import { Btn } from '../ui/bits'
import { CohortHeatmap, DelayReviewChart, LateRateChart, SegmentChart } from '../ui/Charts'
import { NotFound } from '../ui/NotFound'
import { SectionLink } from '../ui/SectionLink'
import { usePageMeta } from '../ui/usePageMeta'
import { Gallery } from './Gallery'
import { useCalm } from '../ui/useCalm'

const SECTIONS = [
  ['problem', 'The problem'],
  ['data', 'Data and cleaning'],
  ['findings', 'What I found'],
  ['sql', 'SQL'],
  ['report', 'The report'],
  ['actions', 'What to do next'],
  ['limits', 'Limits'],
  ['questions', 'Method questions'],
] as const

const ART: Record<string, { name: string; w: number; h: number; alt: string }> = {
  'customer-retention': { name: 'gifts', w: 2000, h: 1125, alt: 'Rows of dark gift boxes tied with orange ribbon' },
  'delivery-experience': { name: 'saopaulo', w: 2200, h: 1238, alt: 'São Paulo at night: a lit bridge tower and motorways running to the horizon' },
}
const CHARTS: Record<string, { title: string; note: string; chart: ReactNode }[]> = {
  'customer-retention': [
    { title: 'Champions are a quarter of customers and 70% of revenue', note: 'Customers grouped by how recently, how often and how much they buy', chart: <SegmentChart /> },
    { title: 'Most new customers do not come back the next month', note: 'Each row is the month a group of customers first bought. Darker means more of them bought again.', chart: <CohortHeatmap /> },
  ],
  'delivery-experience': [
    { title: 'Reviews fall with every extra day', note: 'Average stars by delivery delay. Hover or tap a bar for detail.', chart: <DelayReviewChart /> },
    { title: 'Late orders jump when demand peaks', note: 'Share of delivered orders that arrived late, January 2017 to August 2018', chart: <LateRateChart /> },
  ],
}

function Contents() {
  const [active, setActive] = useState<string>('')
  useEffect(() => {
    const read = () => {
      let cur = ''
      for (const [id] of SECTIONS) if ((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.4) cur = id
      setActive(cur)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return (
    <nav aria-label="On this page" className="sticky top-28 hidden self-start lg:col-span-3 lg:block">
      <ul>
        {SECTIONS.map(([id, label]) => (
          <li key={id}>
            <SectionLink id={id} aria-current={active === id ? 'true' : undefined} className={'relative flex min-h-9 items-center pl-6 transition-colors duration-200 ' + (active === id ? 'font-semibold' : 'quiet hover:text-night')}>
              {active === id && <motion.span layoutId="toc-point" transition={{ type: 'spring', stiffness: 420, damping: 38 }} className="absolute left-0 h-2.5 w-2.5 rounded-full bg-orange" />}
              {label}
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Part({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  const head = (
    <h2 id={`${id}-t`} className="text-[clamp(2.5rem,6vw,5.8rem)] leading-[0.92] font-bold tracking-[-0.025em] [font-stretch:84%]">
      {title}
    </h2>
  )
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={'scroll-mt-24 ' + (aside ? 'grid gap-x-10 lg:grid-cols-12' : '')}>
      {aside ? (
        <>
          <div className="lg:col-span-4">
            {head}
            {aside}
          </div>
          <div className="min-w-0 lg:col-span-8">{children}</div>
        </>
      ) : (
        <>
          {head}
          {children}
        </>
      )}
    </section>
  )
}

/** Every removed row, from the project's own cleaning log. Bars are drawn to scale. */
function RowLedger({ slug }: { slug: string }) {
  const { unit, start, end, steps } = cleaningRows[slug]
  const ref = useRef<HTMLTableElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useCalm()
  const max = Math.max(...steps.map((s) => s.rows))
  const n = (v: number) => v.toLocaleString('en-US')
  return (
    <table ref={ref} className="num mt-10 w-full border-collapse text-left">
      <caption className="mb-4 text-left font-semibold">
        From {n(start)} to {n(end)} {unit}
      </caption>
      <thead className="sr-only">
        <tr>
          <th>Reason</th>
          <th>Rows removed</th>
        </tr>
      </thead>
      <tbody>
        <tr className="hair border-t">
          <th scope="row" className="py-4 font-normal">
            Raw {unit}
          </th>
          <td className="py-4 text-right font-display text-xl font-bold md:text-2xl">{n(start)}</td>
        </tr>
        {steps.map((s, i) => (
          <tr key={s.name} className="hair border-t align-top">
            <th scope="row" className="py-4 pr-6 font-normal">
              <span className="font-semibold">{s.name}</span>
              <span className="quiet block">{s.why}</span>
              <span aria-hidden className="mt-3 block h-2">
                <motion.span
                  className="block h-2 origin-left rounded-r-full bg-orange"
                  style={{ width: `${Math.max((s.rows / max) * 100, 0.6)}%` }}
                  initial={{ scaleX: 0 }}
                  animate={reduce || seen ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                />
              </span>
            </th>
            <td className="w-28 py-4 text-right font-display text-xl font-bold md:w-40 md:text-2xl">−{n(s.rows)}</td>
          </tr>
        ))}
        <tr className="border-t-2 border-night">
          <th scope="row" className="py-4 font-semibold">
            Clean {unit}
          </th>
          <td className="py-4 text-right font-display text-xl font-bold md:text-2xl">{n(end)}</td>
        </tr>
      </tbody>
    </table>
  )
}

function Study({ p, next }: { p: Project; next: Project }) {
  const art = ART[p.slug]
  const nextArt = ART[next.slug]
  // when leaving for the next study, its picture is the one that should morph
  const [leaving, setLeaving] = useState(false)
  usePageMeta(`${p.title}: case study | Aniruddha Bane`, p.short)

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <header className="relative overflow-clip bg-night pt-28 md:pt-32">
        <div className="wrap relative z-10">
          <SectionLink id="work" page="/" className="group inline-flex min-h-11 items-center gap-2 font-semibold">
            <ArrowLeft size={18} aria-hidden className="transition-transform duration-500 ease-settle group-hover:-translate-x-1" /> All work
          </SectionLink>
          <div className="mt-4 grid items-end gap-6 lg:grid-cols-12">
            <h1 className="text-[clamp(2.7rem,7.4vw,7.4rem)] leading-[0.9] font-bold tracking-[-0.03em] [font-stretch:88%] lg:col-span-8">{p.heading}</h1>
            <p className="lede quiet lg:col-span-4 lg:pb-2">{p.question}</p>
          </div>
        </div>
        <picture className="mt-10 block overflow-clip md:mt-14" style={{ viewTransitionName: leaving ? 'none' : 'cover' }}>
          <source media="(max-width: 767px)" srcSet={`/photo/${art.name}-phone.webp`} />
          <img src={`/photo/${art.name}.webp`} alt={art.alt} width={art.w} height={art.h} fetchPriority="high" className="block h-[58svh] w-full object-cover md:h-[70svh]" />
        </picture>
      </header>

      <section className="on-ivory pt-20 md:pt-32" aria-labelledby="answer-t">
        <div className="wrap">
          <h2 id="answer-t" className="h-block">
            The short answer
          </h2>
          <ul className="mt-6 md:mt-8">
            {p.hero.map((h) => (
              <li key={h.label} className="answer">
                <b className="num">{h.value}</b> <span>{h.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="on-ivory py-24 md:py-36">
        <div className="wrap grid gap-x-10 lg:grid-cols-12">
          <Contents />
          <div className="min-w-0 space-y-24 md:space-y-32 lg:col-span-9">
            <Part id="problem" title="The problem">
              <p className="mt-7 max-w-[30ch] font-display text-[clamp(1.4rem,2.3vw,2.1rem)] leading-[1.22] font-semibold md:max-w-[40ch]">{p.short}</p>
              <dl className="mt-10">
                {(
                  [
                    ['Who decides', p.stakeholder],
                    [
                      'Data',
                      <>
                        <a className="link" href={p.dataset.url} target="_blank" rel="noreferrer">
                          {p.dataset.name}
                        </a>
                        , {p.dataset.source} ({p.dataset.licence})
                      </>,
                    ],
                    ['Size', `${p.dataset.size.replace(' · ', ', ')}, ${p.dataset.period}`],
                    ['Tools', p.stack.join(', ')],
                  ] as [string, ReactNode][]
                ).map(([k, v]) => (
                  <div key={k} className="hair grid gap-x-6 gap-y-1 border-t py-4 sm:grid-cols-[10rem_1fr]">
                    <dt className="font-semibold">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <a className="link mt-6 inline-flex min-h-11 items-center font-semibold" href={p.repo} target="_blank" rel="noreferrer">
                Open the code on GitHub
              </a>
            </Part>

            <Part id="data" title="Data and cleaning">
              <p className="mt-6 max-w-[62ch]">I keep a log of every step, so anyone can check what was removed and why. This is the full list.</p>
              <RowLedger slug={p.slug} />
              <h3 className="h-block mt-14">Decisions behind the numbers</h3>
              <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
                {p.cleaning
                  .filter((c) => !['Sheet overlap', 'Window', 'Not delivered', 'Validation'].includes(c.step))
                  .map((c) => (
                    <li key={c.step} className="hair border-t py-5">
                      <strong className="font-semibold">{c.step}</strong>
                      <p className="quiet mt-1">{c.detail}</p>
                    </li>
                  ))}
              </ul>
            </Part>

            <Part id="findings" title="What I found">
              {CHARTS[p.slug].map((c) => (
                <figure key={c.title} className="mt-12">
                  <figcaption className="mb-7">
                    <span className="h-block block max-w-[34ch]">{c.title}</span>
                    <span className="quiet mt-2 block max-w-[62ch]">{c.note}</span>
                  </figcaption>
                  {c.chart}
                </figure>
              ))}
              <ul className="mt-16">
                {p.findings.map((f) => (
                  <li key={f.title} className="hair grid gap-x-10 gap-y-2 border-t py-7 md:grid-cols-[5fr_6fr]">
                    <h3 className="font-display text-xl leading-tight font-semibold md:text-2xl">{f.title}</h3>
                    <p className="quiet">{f.body}</p>
                  </li>
                ))}
              </ul>
            </Part>
          </div>
        </div>
      </div>

      <div className="space-y-24 bg-night py-24 md:space-y-40 md:py-40">
        <div className="wrap">
          <Part id="sql" title="SQL" aside={<p className="lede mt-6 max-w-[40ch]">{p.sql.summary}</p>}>
            <pre tabIndex={0} className="overflow-x-auto max-lg:mt-8 rounded-xl bg-deep p-5 font-mono text-[0.82rem] leading-relaxed text-ivory md:rounded-2xl md:p-9 md:text-[0.95rem]">
              <code>{p.sql.snippet}</code>
            </pre>
            <p className="quiet mt-3 text-[0.95rem]">From sql/business_analysis.sql in the repository. Some output columns are left out here.</p>
          </Part>
        </div>
        <div className="wrap">
          <Part id="report" title="The report">
            <p className="lede mt-6 mb-10 max-w-[52ch] md:mb-14">{p.dashboard.summary}</p>
            <Gallery shots={p.dashboard.shots} />
          </Part>
        </div>
      </div>

      <div className="on-orange py-24 md:py-36">
        <div className="wrap">
          <Part id="actions" title="What to do next">
            <ol className="mt-10 md:mt-16">
              {p.recommendations.map((r) => (
                <li key={r.title} className="grid gap-x-10 gap-y-3 border-t-2 border-night py-7 last:border-b-2 md:py-9 lg:grid-cols-[7fr_5fr]">
                  <h3 className="font-display text-[clamp(1.6rem,3.4vw,3.3rem)] leading-[0.98] font-bold tracking-[-0.015em]">{r.title}</h3>
                  <p className="lede self-end">{r.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-[62ch]">The effects are estimates with their assumptions stated, not forecasts. Each idea needs a controlled test first.</p>
          </Part>
        </div>
      </div>

      <div className="on-ivory py-24 md:py-36">
        <div className="wrap grid gap-x-10 gap-y-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Part id="limits" title="Limits">
              <ul className="mt-7 max-w-[62ch] list-disc space-y-3 pl-5 marker:text-[#db6416]">
                {p.limitations.map((l) => (
                  <li key={l} className="pl-2">
                    {l}
                  </li>
                ))}
              </ul>
            </Part>
          </div>
          <div className="lg:col-span-7">
            <Part id="questions" title="Method questions">
              <div className="mt-8">
                {p.faqs.map((f) => (
                  <details key={f.q} name="faq" className="hair group border-t last:border-b">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-lg leading-snug font-semibold md:text-xl [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <Plus size={22} aria-hidden className="shrink-0 transition-transform duration-500 ease-settle group-open:rotate-45" />
                    </summary>
                    <p className="quiet max-w-[62ch] pb-7">{f.a}</p>
                  </details>
                ))}
              </div>
              <div className="mt-10">
                <Btn href={p.repo}>See the full repository</Btn>
              </div>
            </Part>
          </div>
        </div>
      </div>

      <Link to={`/projects/${next.slug}`} viewTransition onClick={() => flushSync(() => setLeaving(true))} className="group relative block overflow-clip bg-night">
        <picture className="block overflow-clip" style={{ viewTransitionName: leaving ? 'cover' : undefined }}>
          <source media="(max-width: 767px)" srcSet={`/photo/${nextArt.name}-phone.webp`} />
          <img src={`/photo/${nextArt.name}.webp`} alt="" width={nextArt.w} height={nextArt.h} loading="lazy" className="block h-[82svh] w-full object-cover transition-transform duration-[1.4s] ease-settle group-hover:scale-[1.04]" />
        </picture>
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(4_34_36/0.96),rgb(4_34_36/0.84)_40%,rgb(4_34_36/0.1)_78%)]" />
        <span className="absolute inset-x-0 bottom-0 block pb-12 md:pb-16">
          <span className="wrap block">
            <span className="flex items-center gap-3 text-lg font-semibold">
              Next study <ArrowRight size={20} aria-hidden className="transition-transform duration-500 ease-settle group-hover:translate-x-2" />
            </span>
            <span className="mt-3 block max-w-[18ch] font-display text-[clamp(2.6rem,7.6vw,7.4rem)] leading-[0.9] font-bold tracking-[-0.025em] [font-stretch:80%]">{next.heading}</span>
          </span>
        </span>
      </Link>
    </main>
  )
}

export default function CaseStudy() {
  const { slug } = useParams()
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0) return <NotFound />
  return <Study p={projects[i]} next={projects[(i + 1) % projects.length]} />
}
