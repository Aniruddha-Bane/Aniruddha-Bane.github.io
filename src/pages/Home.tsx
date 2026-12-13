import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CohortHeatmap, DelayReviewChart, SegmentChart } from '../components/Charts'
import { HeroFoundry } from '../components/Heroes'
import { Button, Chip, CountUp, EASE, GithubIcon, LineReveal, Reveal, ScrollWords, SectionHead } from '../components/ui'
import { learning, profile, projects, skills, type Project } from '../content'
import { usePageMeta } from '../theme'

/* ── Selected work: sticky cards that stack and recede as the next one arrives (21st.dev "scroll stacking cards" pattern) ── */
function StackCard({ p, i, n, progress }: { p: Project; i: number; n: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion()
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, reduce ? 1 : 1 - (n - 1 - i) * 0.05])
  const dim = useTransform(progress, [start, 1], [0, reduce ? 0 : (n - 1 - i) * 0.35])
  return (
    <div className={'md:sticky md:pt-24 ' + (i < n - 1 ? 'md:h-[100svh]' : 'md:pb-4')} style={{ top: `${i * 28}px` }}>
      <motion.article style={{ scale }} className="group relative origin-top border border-line bg-card">
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-10 bg-paper" />
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col p-6 sm:p-10 lg:col-span-5">
            <div className="flex items-baseline justify-between">
              <span className="display text-6xl text-accent sm:text-7xl">{p.index}</span>
              <span className="eyebrow text-right">{p.dataset.name}</span>
            </div>
            <h3 className="display mt-8 text-[clamp(2rem,3.4vw,3.1rem)]">
              <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:z-20 focus-visible:outline-none">
                {p.title}
              </Link>
            </h3>
            <p className="mt-4 text-base leading-relaxed text-ink-2">{p.short}</p>
            <dl className="mt-8 border-t border-ink lg:mt-auto">
              {p.hero.map((h) => (
                <div key={h.label} className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-baseline gap-4 border-b border-line py-3">
                  <dt className="num text-xl font-medium tracking-tight">
                    <CountUp value={h.value} />
                  </dt>
                  <dd className="text-sm text-muted">{h.label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden border-t border-line bg-paper-2 p-3 sm:p-5 lg:col-span-7 lg:border-t-0 lg:border-l">
            <div className="overflow-hidden">
              <img
                src={p.cover}
                alt={`${p.title} — Power BI report page`}
                width={1338}
                height={757}
                loading="lazy"
                decoding="async"
                className="w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.035]"
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-muted">
              <span>Power BI report page · exported from the project file</span>
              <span className="flex items-center gap-1.5 text-ink">
                Open case study
                <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  )
}

function Work() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section id="work" className="container-x pt-28 sm:pt-36" aria-label="Selected work">
      <SectionHead index="01" label="Selected work" title="Two business questions, answered end to end.">
        Each project starts from a stakeholder’s question and real public data, and ends with recommendations, a Power BI report checked against
        the analysis, and a documented repository.
      </SectionHead>
      <div ref={ref} className="space-y-6 md:space-y-0">
        {projects.map((p, i) => (
          <StackCard key={p.slug} p={p} i={i} n={projects.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}

/* ── Approach: statement that lights up word by word, then the four-step method with real evidence ── */
const steps = [
  { n: '01', t: 'Frame the decision', d: 'Write down who needs the answer and what they will do with it before touching the data.', e: 'Business question opens each README' },
  { n: '02', t: 'Clean what I can explain', d: 'Profile, fix and log every cleaning rule — nothing silently dropped.', e: '1,067,371 lines validated' },
  { n: '03', t: 'Analyse two ways', d: 'Python for exploration, PostgreSQL for the business queries; the totals must agree.', e: 'Python ⇄ SQL reconciled' },
  { n: '04', t: 'Verify the dashboard', d: 'Every Power BI measure is checked against the Python result before it is shown.', e: '61 DAX measures verified' },
]

function Approach() {
  return (
    <section id="approach" className="container-x pt-28 sm:pt-36" aria-label="Approach">
      <div className="grid gap-6 border-t border-ink pt-5 md:grid-cols-12">
        <Reveal className="eyebrow md:col-span-3">
          <span className="text-ink">(02)</span> Approach
        </Reveal>
        <ScrollWords
          className="display text-[clamp(1.9rem,4.2vw,3.7rem)] !leading-[1.06] md:col-span-9"
          text="I start from the decision, not the dataset. I clean only what I can explain, check every number two ways, and say plainly when a figure is an estimate."
        />
      </div>
      <ol className="mt-20 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal
            key={s.n}
            delay={i * 0.08}
            className={'group relative border-b border-line py-8 sm:pr-6 ' + (i % 2 ? 'sm:border-l sm:pl-6 ' : '') + (i === 2 ? 'lg:border-l lg:pl-6' : '')}
          >
            <li className="list-none">
              <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100" />
              <span className="num text-sm text-accent-ink">{s.n}</span>
              <h3 className="display mt-6 text-2xl">{s.t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{s.d}</p>
              <p className="mt-6 font-mono text-[12px] text-muted">→ {s.e}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

/* ── Interactive figures ── */
function Figures() {
  const tabs = [
    { key: 'delay', label: 'Delay vs. reviews', title: 'Each extra day late lowers the review score', note: 'Average review by delivery delay · 95,560 reviewed orders · Olist 2017–18', chart: <DelayReviewChart annotate /> },
    { key: 'cohort', label: 'Cohort retention', title: 'Most first orders are also last orders', note: 'Share of each monthly cohort buying again 1–12 months later · Online Retail II 2009–11', chart: <CohortHeatmap /> },
    { key: 'seg', label: 'Revenue by segment', title: 'A quarter of customers bring most of the revenue', note: 'Share of revenue vs. share of customers per RFM segment · Online Retail II', chart: <SegmentChart /> },
  ]
  const [active, setActive] = useState(0)
  const t = tabs[active]
  return (
    <section id="figures" className="container-x pt-28 sm:pt-36" aria-label="Interactive figures">
      <SectionHead index="03" label="Figures" title="Explore the numbers yourself.">
        Built from the project tables, not screenshots. Hover any mark for the exact value.
      </SectionHead>
      <div className="border border-line bg-card p-5 sm:p-10">
        <div className="flex flex-wrap gap-x-8 gap-y-2 border-b border-line" role="tablist" aria-label="Choose a figure">
          {tabs.map((tb, i) => (
            <button
              key={tb.key}
              role="tab"
              id={`tab-${tb.key}`}
              aria-selected={i === active}
              aria-controls="figure-panel"
              onClick={() => setActive(i)}
              className={'relative -mb-px py-3 text-sm transition-colors ' + (i === active ? 'font-medium text-ink' : 'text-muted hover:text-ink')}
            >
              <span className="num mr-2 text-[11px] text-muted">0{i + 1}</span>
              {tb.label}
              {i === active && <motion.span layoutId="fig-tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={t.key}
            id="figure-panel"
            role="tabpanel"
            aria-labelledby={`tab-${t.key}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <h3 className="display mt-8 text-[clamp(1.6rem,2.8vw,2.4rem)]">{t.title}</h3>
            <p className="mt-2 font-mono text-[12px] text-muted">{t.note}</p>
            <div className="mt-8">{t.chart}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ── Skills, with evidence instead of self-ratings ── */
function Skills() {
  return (
    <section id="skills" className="container-x pt-28 sm:pt-36" aria-label="Skills">
      <SectionHead index="04" label="Toolkit" title="Tools, and where each one was used.">
        No self-rated bars. Each entry says what the tool actually did in the projects above.
      </SectionHead>
      <ul className="border-t border-ink">
        {skills.map((s, i) => (
          <Reveal key={s.name} delay={i * 0.04}>
            <li className="group grid gap-2 border-b border-line py-6 transition-colors duration-500 hover:bg-paper-2 md:grid-cols-12 md:items-baseline md:gap-6">
              <span className="num hidden text-xs text-muted md:col-span-1 md:block">0{i + 1}</span>
              <span className="display text-[clamp(1.6rem,2.6vw,2.3rem)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2 md:col-span-4">
                {s.name}
              </span>
              <span className="text-ink-2 md:col-span-7">{s.evidence}</span>
            </li>
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-8 flex flex-wrap items-center gap-2">
        <span className="eyebrow mr-3">Currently learning</span>
        {learning.map((l) => (
          <Chip key={l}>{l}</Chip>
        ))}
      </Reveal>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="container-x pt-28 sm:pt-36" aria-label="About">
      <SectionHead index="05" label="About" title="Engineer by training, analyst by choice." />
      <div className="grid gap-12 md:grid-cols-12">
        <Reveal className="space-y-5 text-lg leading-relaxed text-ink-2 md:col-span-6 md:col-start-4">
          <p>
            I’m a third-year Computer Engineering student at the University of Mumbai and currently a Data Science intern. Programming came first — Java
            applications, data structures and algorithms — but what kept pulling me in was the question behind the code:{' '}
            <span className="text-ink">what does the data say, and what should someone do about it?</span>
          </p>
          <p>
            Both projects here are self-directed, on public datasets, and fully reproducible from their repositories. Where a number is an estimate, the
            write-up says so and states the assumption.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-3">
          <dl className="space-y-5 border-t border-ink pt-4 text-sm">
            <div>
              <dt className="eyebrow">Education</dt>
              <dd className="mt-1 text-ink">Computer Engineering · 3rd year</dd>
              <dd className="text-muted">University of Mumbai</dd>
            </div>
            <div>
              <dt className="eyebrow">Currently</dt>
              <dd className="mt-1 text-ink">Data Science intern</dd>
            </div>
            <div>
              <dt className="eyebrow">Based in</dt>
              <dd className="mt-1 text-ink">{profile.location}</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="container-x pt-28 sm:pt-40" aria-label="Contact">
      <div className="border-t border-ink pt-5">
        <Reveal className="eyebrow">
          <span className="text-ink">(06)</span> Contact
        </Reveal>
        <h2 className="display mt-10 text-[clamp(2.8rem,9vw,8.5rem)] !leading-[0.9] !tracking-[-0.05em]">
          <LineReveal inView lines={['Open to analyst', <>internships<span className="text-accent">.</span></>]} />
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="max-w-xl text-lg text-ink-2 md:col-span-6">
            Data analyst internships and entry-level roles. The quickest way to judge my work is the code, SQL and documentation on GitHub — every figure on
            this site traces back to it.
          </Reveal>
          <Reveal delay={0.1} className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-ink px-6 py-4 text-paper"
            >
              <span aria-hidden className="absolute inset-0 translate-y-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0" />
              <GithubIcon size={18} />
              <span className="relative">github.com/Aniruddha-Bane</span>
              <ArrowUpRight size={18} className="relative transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {profile.email && (
              <Button href={`mailto:${profile.email}`} variant="ghost">
                {profile.email}
              </Button>
            )}
            {profile.linkedin && (
              <Button href={profile.linkedin} variant="ghost" external>
                LinkedIn
              </Button>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  usePageMeta('Aniruddha Bane — Data Analyst Portfolio | Python, SQL, Power BI')
  return (
    <main id="main">
      <HeroFoundry />
      <Work />
      <Approach />
      <Figures />
      <Skills />
      <About />
      <Contact />
    </main>
  )
}
