import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { learning } from '../content'
import { useCalm } from '../ui/useCalm'

const STEPS = [
  { title: 'Start with the decision', body: 'Who will use the answer, and what will they do with it? That sets what I measure.' },
  { title: 'Clean, and write it down', body: 'In the retention project 1,067,371 rows became 1,021,268. Every removed row has a reason.' },
  { title: 'Let the data set the rules', body: '“Lapsed” means 148 days because 90% of repeat orders happen within 148 days.' },
  { title: 'Check it in a second tool', body: 'If Python, SQL and Power BI disagree, I find out why before I share the number.' },
]

/** Four steps that take the light one after another as they pass the middle of the screen. */
function Steps() {
  const list = useRef<HTMLOListElement>(null)
  const [at, setAt] = useState(0)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.62', 'end 0.5'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setAt(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length))))
  return (
    <div className="wrap mt-24 grid gap-x-10 gap-y-10 md:mt-40 lg:grid-cols-12">
      <h3 className="h-block self-start lg:sticky lg:top-[42svh] lg:col-span-3">How I work through a problem</h3>
      <ol ref={list} className="space-y-12 md:space-y-20 lg:col-span-9">
        {STEPS.map((s, i) => (
          <li key={s.title} className={'transition-colors duration-500 ' + (i === at ? 'text-ivory' : 'text-[#7da39d]')}>
            <h4 className="font-display text-[clamp(1.9rem,5.4vw,5.2rem)] leading-[0.95] font-bold tracking-[-0.025em] [font-stretch:88%]">{s.title}</h4>
            <p className="lede mt-4 max-w-[44ch] md:mt-5">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function About() {
  const frame = useRef<HTMLDivElement>(null)
  const reduce = useCalm()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.55], [reduce ? 1 : 1.16, 1])
  return (
    <section id="about" className="relative bg-night pt-24 pb-28 md:pt-36 md:pb-44" aria-labelledby="about-title">
      <div className="wrap">
        <h2 id="about-title" className="about-type">
          <span>I’m Aniruddha,</span> <span>a data analyst in training.</span>
        </h2>
      </div>
      <div ref={frame} className="mt-12 overflow-clip bg-[#02302c] md:mt-20">
        <motion.picture className="block" style={{ scale }}>
          <source media="(max-width: 767px)" srcSet="/photo/aniruddha-phone.webp" />
          <img
            src="/photo/aniruddha.webp"
            alt="Illustrated portrait of Aniruddha Bane at a laptop, surrounded by charts, a database and a map"
            width={1600}
            height={900}
            loading="lazy"
            className="block aspect-[5/6] w-full object-cover md:aspect-video"
          />
        </motion.picture>
      </div>
      <div className="wrap mt-10 grid gap-x-10 gap-y-6 md:mt-16 lg:grid-cols-12">
        <p className="font-display text-[clamp(1.5rem,2.7vw,2.6rem)] leading-[1.14] font-semibold lg:col-span-7">I study Computer Engineering in Mumbai, now in my third year, and I work as a data science intern.</p>
        <p className="quiet lg:col-span-4 lg:col-start-9">I learn by finishing whole projects on public data: the question, the cleaning, the SQL, the report and the recommendation. Next I’m learning {learning.join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>
      </div>
      <Steps />
    </section>
  )
}
