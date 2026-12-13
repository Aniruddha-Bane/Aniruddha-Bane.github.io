import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CohortHeatmap, DelayReviewChart } from '../components/Charts'
import { Button, Chip, GithubIcon, Reveal, SectionHead } from '../components/ui'
import { learning, profile, projects, skills, type Project } from '../content'

// Real, countable facts about the work itself (see the repositories).
const facts = [
  { value: '1,067,371', label: 'invoice lines cleaned' },
  { value: '96,203', label: 'delivered orders analysed' },
  { value: '61', label: 'DAX measures, checked against Python' },
  { value: '2', label: 'end-to-end projects' },
]

function Hero() {
  const reduce = useReducedMotion()
  const line = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: '0.4em' },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] as const },
  })
  return (
    <section className="container-x pt-36 pb-20 sm:pt-44">
      <motion.div {...line(0)} className="eyebrow mb-8 flex items-center gap-3">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {profile.role} · {profile.location}
      </motion.div>
      <h1 className="display max-w-[14ch] text-[clamp(3.4rem,9vw,8.5rem)]">
        <motion.span {...line(1)} className="block">
          I turn messy
        </motion.span>
        <motion.span {...line(2)} className="block">
          business data
        </motion.span>
        <motion.span {...line(3)} className="block">
          into <em className="text-accent">decisions.</em>
        </motion.span>
      </h1>
      <motion.div {...line(4)} className="mt-10 grid gap-10 md:grid-cols-12">
        <p className="text-lg leading-relaxed text-ink-2 md:col-span-6">
          I’m Aniruddha, a Computer Engineering student and Data Science intern. I take a real dataset, find the question a manager actually needs
          answered, and work through it end to end — cleaning in Python, analysis in SQL, models in Excel and dashboards in Power BI — checking every
          number along the way.
        </p>
        <div className="flex flex-wrap items-start gap-3 md:col-span-6 md:justify-end">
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
      </motion.div>
      <motion.dl {...line(5)} className="mt-20 grid grid-cols-2 border-t border-line md:grid-cols-4">
        {facts.map((f, i) => (
          <div key={f.label} className={'py-6 pr-4 ' + (i ? 'md:border-l md:border-line md:pl-6' : '')}>
            <dt className="num text-3xl tracking-tight sm:text-4xl">{f.value}</dt>
            <dd className="mt-1 text-sm text-muted">{f.label}</dd>
          </div>
        ))}
      </motion.dl>
      <a href="#work" className="eyebrow mt-10 inline-flex items-center gap-2 hover:text-ink">
        <ArrowDown size={14} className="animate-bounce" /> Selected work
      </a>
    </section>
  )
}

function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
    <Reveal delay={i * 0.05}>
      <article className="group grid gap-8 border-t border-line py-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-baseline gap-4">
            <span className="num text-sm text-accent">{p.index}</span>
            <span className="eyebrow">{p.dataset.name}</span>
          </div>
          <h3 className="display mt-4 text-5xl sm:text-[3.6rem]">
            <Link to={`/projects/${p.slug}`} className="transition-colors hover:text-accent">
              {p.title}
            </Link>
          </h3>
          <p className="mt-5 text-lg leading-relaxed text-ink-2">{p.short}</p>
          <dl className="mt-8 space-y-4">
            {p.hero.map((h) => (
              <div key={h.label} className="grid grid-cols-[minmax(0,9.5rem)_1fr] items-baseline gap-4 border-b border-line pb-3">
                <dt className="num text-xl tracking-tight">{h.value}</dt>
                <dd className="text-sm text-muted">{h.label}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={`/projects/${p.slug}`}>View case study</Button>
            <Button href={p.repo} variant="ghost" external>
              Repository
            </Button>
          </div>
        </div>
        <Link to={`/projects/${p.slug}`} className="block lg:col-span-7" aria-label={`${p.title} case study`}>
          <div className="overflow-hidden rounded-2xl border border-line bg-paper-2 p-3 transition-colors duration-500 group-hover:border-ink/30">
            <img
              src={p.cover}
              alt={`${p.title} Power BI dashboard`}
              loading="lazy"
              className="w-full rounded-xl transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </div>
          <div className="eyebrow mt-3 flex items-center justify-between">
            <span>Power BI dashboard · real screenshot</span>
            <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </Link>
      </article>
    </Reveal>
  )
}

function ChartShowcase() {
  const tabs = [
    {
      key: 'delay',
      label: 'Delivery → reviews',
      title: 'Every day late costs stars',
      note: 'Average review score by how late the order arrived. 95,560 reviewed orders, Olist 2017–2018.',
      chart: <DelayReviewChart />,
    },
    {
      key: 'cohort',
      label: 'Cohort retention',
      title: 'Most first orders are also last orders',
      note: 'Share of each monthly cohort that bought again 1–12 months later. Online Retail II, 2009–2011.',
      chart: <CohortHeatmap />,
    },
  ]
  const [active, setActive] = useState(0)
  const t = tabs[active]
  return (
    <Reveal>
      <div className="rounded-3xl border border-line bg-white p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="eyebrow">Interactive · built from the project tables</div>
          <div className="flex rounded-full border border-line p-1" role="tablist">
            {tabs.map((tb, i) => (
              <button
                key={tb.key}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={'rounded-full px-4 py-1.5 text-sm transition-colors ' + (i === active ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink')}
              >
                {tb.label}
              </button>
            ))}
          </div>
        </div>
        <h3 className="display mt-8 text-4xl sm:text-5xl">{t.title}</h3>
        <p className="mt-2 text-sm text-muted">{t.note}</p>
        <motion.div key={t.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-8">
          {t.chart}
        </motion.div>
      </div>
    </Reveal>
  )
}

export default function Home() {
  return (
    <main>
      <Hero />

      <section id="work" className="container-x pt-16">
        <SectionHead index="01" label="Selected work" title="Two business questions, answered end to end.">
          Each project starts from a stakeholder’s question and real public data, and ends with recommendations, a verified dashboard and a
          documented repository.
        </SectionHead>
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} p={p} i={i} />
        ))}
        <div className="mt-10">
          <ChartShowcase />
        </div>
      </section>

      <section id="about" className="container-x pt-32">
        <SectionHead index="02" label="About" title={<>Engineer by training, <em>analyst</em> by choice.</>} />
        <Reveal className="grid gap-10 md:grid-cols-12">
          <div className="space-y-5 text-lg leading-relaxed text-ink-2 md:col-span-7 md:col-start-4">
            <p>
              I’m a third-year Computer Engineering student at the University of Mumbai and currently a Data Science intern. Programming came
              first — I built Java applications and practised data structures and algorithms — but what kept pulling me in was the question behind
              the code: <span className="text-ink">what does the data say, and what should someone do about it?</span>
            </p>
            <p>
              My approach is simple: define the decision, understand the data before trusting it, document every cleaning choice, and check results
              two ways (Python against SQL, dashboards against Python). When a number is an estimate, I say so and state the assumption.
            </p>
          </div>
        </Reveal>
        <Reveal className="mt-14 grid gap-6 md:grid-cols-12">
          <div className="eyebrow md:col-span-3">Education</div>
          <div className="border-t border-line pt-4 md:col-span-9">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="display text-3xl">Computer Engineering</span>
              <span className="num text-sm text-muted">3rd year · in progress</span>
            </div>
            <p className="mt-1 text-ink-2">University of Mumbai</p>
          </div>
        </Reveal>
      </section>

      <section id="skills" className="container-x pt-32">
        <SectionHead index="03" label="Skills" title="Tools, with the evidence.">
          No self-rated bars. Each tool links to what it was actually used for in the projects above.
        </SectionHead>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.04} className="bg-paper p-7 transition-colors duration-300 hover:bg-white">
              <div>
                <h3 className="display text-3xl">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.evidence}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 flex flex-wrap items-center gap-3">
          <span className="eyebrow mr-2">Currently learning</span>
          {learning.map((l) => (
            <Chip key={l}>{l}</Chip>
          ))}
        </Reveal>
      </section>

      <section id="contact" className="container-x pt-40">
        <Reveal>
          <div className="eyebrow mb-6">04 — Contact</div>
          <h2 className="display text-[clamp(3.2rem,8vw,7.5rem)]">
            Let’s talk <em className="text-accent">data.</em>
          </h2>
          <p className="mt-6 max-w-xl text-lg text-ink-2">
            Open to data analyst internships and entry-level roles. The best way to see how I work is the code and documentation on GitHub.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-paper transition-colors hover:bg-accent"
            >
              <GithubIcon size={18} /> github.com/Aniruddha-Bane
              <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {profile.email && <Button href={`mailto:${profile.email}`} variant="ghost">{profile.email}</Button>}
            {profile.linkedin && <Button href={profile.linkedin} variant="ghost" external>LinkedIn</Button>}
          </div>
        </Reveal>
      </section>
    </main>
  )
}
