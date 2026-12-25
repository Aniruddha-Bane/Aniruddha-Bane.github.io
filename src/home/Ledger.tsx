import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { useCalm } from '../ui/useCalm'

// Source: MASTER_PROGRESS.md and each repo's docs/methodology.md
const PAIRS = [
  { value: '£518,035', label: 'last-year revenue from customers who stopped buying', tools: 'Python and SQL' },
  { value: '96,203', label: 'delivered orders analysed', tools: 'Python and SQL' },
  { value: '222', label: 'cohort retention cells', tools: 'Python and Power BI' },
]

/** The last digit arrives wrong and settles on the right one, as it did in the project. */
function LastDigit() {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -38% 0px' })
  const reduce = useCalm()
  return (
    <span ref={ref} className="ledger-roll">
      <motion.span className="block" initial={{ y: '-50%' }} animate={reduce || seen ? { y: '0%' } : undefined} transition={{ duration: reduce ? 0 : 1.25, delay: reduce ? 0 : 0.75, ease: [0.7, 0, 0.12, 1] }}>
        <span className="block">3</span>
        <span className="block text-[#d9590c]">4</span>
      </motion.span>
    </span>
  )
}

export function Ledger() {
  return (
    <section className="on-ivory overflow-x-clip py-24 md:py-36" aria-labelledby="ledger">
      <h2 id="ledger" className="sr-only">
        Python said 984 customers. SQL said 983.
      </h2>
      <div aria-hidden className="ledger">
        <p>
          <small>Python</small>
          <span>
            <i className="not-italic">98</i>
            <LastDigit />
          </span>
        </p>
        <p>
          <small>SQL</small>
          <span>
            <i className="not-italic">983</i>
          </span>
        </p>
      </div>
      <div className="wrap mt-14 grid gap-x-10 gap-y-14 md:mt-24 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="font-display text-[clamp(1.6rem,3vw,2.9rem)] leading-[1.1] font-bold tracking-[-0.01em]">One customer apart. I went looking for that customer and found a rounding bug in my own Python code.</p>
          <p className="quiet mt-5 max-w-[46ch]">That is why I calculate the important numbers twice, in two different tools. Each project also has 9 automated data checks, and all of them pass.</p>
        </div>
        <dl className="grid content-start gap-y-7 lg:col-span-5 lg:col-start-8">
          {PAIRS.map((p) => (
            <div key={p.value} className="grid grid-cols-[9.5rem_1fr] items-baseline gap-x-5 md:grid-cols-[13rem_1fr]">
              <dt className="order-2">
                {p.label}
                <span className="quiet block text-[0.95rem]">Same in {p.tools}</span>
              </dt>
              <dd className="num font-display text-[1.7rem] leading-none font-bold md:text-[2.5rem]">{p.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
