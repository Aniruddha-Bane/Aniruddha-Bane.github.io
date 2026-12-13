import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { CohortHeatmap, DelayReviewChart, LateRateChart, SegmentChart } from '../components/Charts'
import { Button, Chip, CountUp, EASE, LineReveal, Reveal } from '../components/ui'
import { usePageMeta } from '../theme'
import { projects, type Shot } from '../content'

const sections = [
  ['problem', 'Problem'],
  ['data', 'Data & cleaning'],
  ['analysis', 'Analysis'],
  ['sql', 'SQL'],
  ['dashboard', 'Dashboard'],
  ['findings', 'Findings'],
  ['recommendations', 'Recommendations'],
  ['limitations', 'Limitations'],
  ['faq', 'FAQ'],
] as const

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line pt-6 pb-20">
      <Reveal>
        <div className="eyebrow mb-6">{title}</div>
        {children}
      </Reveal>
    </section>
  )
}

function Toc() {
  const [active, setActive] = useState<string>('problem')
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    )
    sections.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])
  return (
    <nav className="sticky top-28 hidden lg:block" aria-label="Case study sections">
      <ul className="space-y-2 border-l border-line">
        {sections.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={
                '-ml-px block border-l py-1 pl-4 text-sm transition-colors ' +
                (active === id ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')
              }
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Gallery({ shots }: { shots: Shot[] }) {
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (open === null) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % shots.length))
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + shots.length) % shots.length))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, shots.length])
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {shots.map((s, i) => (
          <button key={s.src} onClick={() => setOpen(i)} className={'group text-left ' + (i === 0 ? 'sm:col-span-2' : '')}>
            <div className="overflow-hidden border border-line bg-paper-2 p-2 transition-colors group-hover:border-ink/30">
              <img src={s.src} alt={s.caption} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.015]" />
            </div>
            <p className="mt-2 text-sm text-muted">{s.caption}</p>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-ink/90 p-4"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal
          >
            <button className="absolute top-5 right-5 text-paper" aria-label="Close">
              <X size={26} />
            </button>
            <motion.img
              key={shots[open].src}
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={shots[open].src}
              alt={shots[open].caption}
              className="max-h-[82vh] max-w-full rounded-sm"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="mt-4 text-sm text-paper/80">
              {shots[open].caption} <span className="num ml-2 text-paper/50">{open + 1}/{shots.length} · ← → to browse</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <div key={f.q}>
          <button
            className="flex w-full items-center justify-between gap-6 py-5 text-left"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="text-lg">{f.q}</span>
            <Plus size={18} className={'shrink-0 transition-transform duration-300 ' + (open === i ? 'rotate-45' : '')} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="max-w-2xl pb-6 leading-relaxed text-ink-2">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

export default function CaseStudy() {
  const { slug } = useParams()
  const idx = projects.findIndex((p) => p.slug === slug)
  const cur = projects[idx]
  const reduce = useReducedMotion()
  usePageMeta(cur ? `${cur.title} — Case study | Aniruddha Bane` : 'Aniruddha Bane — Data Analyst Portfolio', cur?.short)
  if (idx < 0) return <Navigate to="/" replace />
  const p = projects[idx]
  const next = projects[(idx + 1) % projects.length]
  const isRetention = p.slug === 'customer-retention'

  return (
    <main id="main">
      {/* Header */}
      <header className="container-x pt-32 pb-16 sm:pt-40">
        <Link to="/#work" className="eyebrow inline-flex items-center gap-2 hover:text-ink">
          <ArrowLeft size={14} /> All work
        </Link>
        <div key={p.slug}>
          <div className="mt-10 flex items-baseline gap-4 border-t border-ink pt-4">
            <span className="num text-accent-ink">({p.index})</span>
            <span className="eyebrow">Case study · {p.dataset.name}</span>
          </div>
          <h1 className="display mt-6 max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)] !leading-[0.9] !tracking-[-0.05em]">
            <LineReveal delay={0.05} lines={[p.title]} />
          </h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: EASE }}
            className="mt-10 max-w-3xl border-l-2 border-accent pl-6 text-[clamp(1.25rem,2vw,1.7rem)] leading-snug text-ink-2"
          >
            {p.question}
          </motion.p>
        </div>
        <dl className="mt-14 grid gap-6 border-t border-line pt-6 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Stakeholder', p.stakeholder],
            ['Dataset', `${p.dataset.name} · ${p.dataset.source}`],
            ['Scope', `${p.dataset.size} · ${p.dataset.period}`],
            ['Licence', p.dataset.licence],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow mb-1">{k}</dt>
              <dd className="text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
        <div className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-3">
          {p.hero.map((h) => (
            <div key={h.label} className="bg-card p-7">
              <div className="num text-3xl tracking-tight sm:text-4xl"><CountUp value={h.value} /></div>
              <div className="mt-2 text-sm text-muted">{h.label}</div>
            </div>
          ))}
        </div>
        <motion.figure
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.6, ease: EASE }}
          className="mt-14 border border-line bg-paper-2 p-3 sm:p-5"
        >
          <img src={p.cover} alt={`${p.title} — Power BI report overview`} width={1338} height={757} className="w-full" />
          <figcaption className="mt-3 font-mono text-[11px] text-muted">Power BI report page · exported from the project file</figcaption>
        </motion.figure>
      </header>

      <div className="container-x grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Toc />
        </aside>
        <article className="lg:col-span-9">
          <Block id="problem" title="Business problem">
            <p className="display text-3xl sm:text-4xl">{p.short}</p>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2">
              Built for the <span className="text-ink">{p.stakeholder.toLowerCase()}</span>. The goal was not a chart collection but a ranked list of
              actions, each tied to evidence and an honest estimate of its effect.
            </p>
          </Block>

          <Block id="data" title="Data & cleaning">
            <p className="max-w-2xl text-lg leading-relaxed text-ink-2">
              <a href={p.dataset.url} target="_blank" rel="noreferrer" className="link-u text-ink">
                {p.dataset.name}
              </a>{' '}
              ({p.dataset.source}, {p.dataset.licence}): {p.dataset.size}, {p.dataset.period}. Raw data stays out of the repository; every cleaning
              decision is logged with row counts.
            </p>
            <ol className="mt-10 space-y-0">
              {p.cleaning.map((c, i) => (
                <li key={c.step} className="grid gap-2 border-t border-line py-5 sm:grid-cols-[3rem_12rem_1fr]">
                  <span className="num text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-medium">{c.step}</span>
                  <span className="text-ink-2">{c.detail}</span>
                </li>
              ))}
            </ol>
          </Block>

          <Block id="analysis" title="Python analysis">
            <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {p.python.map((a) => (
                <li key={a} className="flex gap-3 text-ink-2">
                  <span className="mt-2.5 h-1 w-3 shrink-0 bg-accent" />
                  {a}
                </li>
              ))}
            </ul>
            <div className="mt-12 grid gap-6">
              <figure className="border border-line bg-card p-6">
                <figcaption className="mb-5">
                  <div className="display text-2xl">{isRetention ? 'Cohort retention' : 'Average review by delay'}</div>
                  <div className="text-sm text-muted">{isRetention ? 'Share of each cohort buying again, months 1–12' : 'Reviewed orders, by days late'}</div>
                </figcaption>
                {isRetention ? <CohortHeatmap /> : <DelayReviewChart />}
              </figure>
              <figure className="border border-line bg-card p-6">
                <figcaption className="mb-5">
                  <div className="display text-2xl">{isRetention ? 'Who holds the revenue' : 'Late-delivery rate by month'}</div>
                  <div className="text-sm text-muted">{isRetention ? 'RFM segments: revenue vs customers' : 'Spikes at Black Friday 2017 and Feb–Mar 2018'}</div>
                </figcaption>
                {isRetention ? <SegmentChart /> : <LateRateChart />}
              </figure>
            </div>
          </Block>

          <Block id="sql" title="SQL analysis">
            <p className="max-w-2xl text-lg leading-relaxed text-ink-2">{p.sql.summary}</p>
            <pre className="mt-8 overflow-x-auto bg-code p-6 text-[13px] leading-relaxed text-[#e6e4df] ring-1 ring-line [font-variant-ligatures:none]">
              <code className="font-mono">{p.sql.snippet}</code>
            </pre>
            <p className="mt-3 text-xs text-muted">Excerpt from sql/business_analysis.sql; some output columns trimmed.</p>
          </Block>

          <Block id="dashboard" title="Power BI dashboard">
            <p className="mb-10 max-w-2xl text-lg leading-relaxed text-ink-2">{p.dashboard.summary}</p>
            <Gallery shots={p.dashboard.shots} />
          </Block>

          <Block id="findings" title="Key findings">
            <ol>
              {p.findings.map((f, i) => (
                <li key={f.title} className="grid gap-3 border-t border-line py-7 sm:grid-cols-[4rem_1fr]">
                  <span className="display text-4xl text-accent">{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-medium">{f.title}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">{f.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Block>

          <Block id="recommendations" title="Recommendations">
            <div className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
              {p.recommendations.map((r, i) => (
                <div key={r.title} className={'bg-paper p-7 transition-colors hover:bg-card ' + (i === p.recommendations.length - 1 && i % 2 === 0 ? 'sm:col-span-2' : '')}>
                  <div className="num text-xs text-accent">R{i + 1}</div>
                  <h3 className="display mt-2 text-3xl">{r.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{r.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">Impact figures are illustrations with stated assumptions, not forecasts. Each would need a controlled test.</p>
          </Block>

          <Block id="limitations" title="Limitations">
            <ul className="space-y-3">
              {p.limitations.map((l) => (
                <li key={l} className="flex gap-3 text-lg text-ink-2">
                  <span className="text-muted">—</span>
                  {l}
                </li>
              ))}
            </ul>
          </Block>

          <Block id="faq" title="Questions I get asked">
            <Faq items={p.faqs} />
            <div className="mt-12 flex flex-wrap gap-3">
              <Button href={p.repo} external>
                Full repository
              </Button>
            </div>
          </Block>
        </article>
      </div>

      <Link to={`/projects/${next.slug}`} className="group container-x mt-10 block">
        <div className="bg-ink p-10 text-paper transition-colors duration-500 group-hover:bg-accent-ink sm:p-14">
          <div className="eyebrow text-paper/60">Next case study</div>
          <div className="mt-4 flex items-end justify-between gap-6">
            <span className="display text-4xl sm:text-6xl">{next.title}</span>
            <ArrowRight size={40} className="shrink-0 transition-transform duration-500 group-hover:translate-x-2" />
          </div>
        </div>
      </Link>
    </main>
  )
}
