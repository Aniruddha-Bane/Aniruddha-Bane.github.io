import { Plus } from 'lucide-react'
import { useState } from 'react'

type Tool = { id: string; name: string; fact: string; lead: string; points: string[]; code?: { label: string; text: string }; shot?: { src: string; alt: string } }

// Code is copied from the project repositories (shortened, not rewritten).
const TOOLS: Tool[] = [
  {
    id: 'sql',
    name: 'SQL',
    fact: '14 business queries in one project',
    lead: 'I answer business questions in PostgreSQL and use it to check my Python results.',
    points: ['CTEs, window functions, FILTER and PERCENTILE_CONT', 'Cleaning rules rebuilt as views, plus data-quality checks'],
    code: {
      label: 'Days between a customer’s purchases, from the retention project',
      text: `SELECT day - LAG(day) OVER (
         PARTITION BY customer_id
         ORDER BY day
       ) AS gap_days
FROM purchase_days`,
    },
  },
  {
    id: 'python',
    name: 'Python',
    fact: '9 automated checks in each project',
    lead: 'I use pandas to clean raw files, group customers and orders, and draw the first charts.',
    points: ['Cleaning scripts with a log of every removed row', 'Found 22,523 rows repeated across two Excel sheets', 'Cohort, RFM and delivery-stage analysis'],
    code: {
      label: 'Ranking sellers by extra late orders, from the delivery project',
      text: `g["excess_late_orders"] = g.late_orders - overall * g.orders
g["priority_rank"] = (g.excess_late_orders
    .rank(ascending=False, method="first").astype(int))`,
    },
  },
  {
    id: 'powerbi',
    name: 'Power BI',
    fact: '9 report pages, 61 DAX measures',
    lead: 'I build star-schema models and multi-page reports, then compare the numbers with Python.',
    points: ['All 222 cohort cells match the Python results', 'Found a DAX comparison that counted 185 orders as “on time”'],
    shot: { src: '/projects/retention/3_segments.webp', alt: 'Power BI page showing customer segments and their share of revenue' },
  },
  {
    id: 'excel',
    name: 'Excel',
    fact: '20,356 formulas, 0 errors',
    lead: 'I build workbooks that recalculate, so someone else can change an assumption and see the result.',
    points: ['Type a customer ID and get the full profile', 'SUMIFS, COUNTIFS, INDEX/MATCH and XLOOKUP', 'The lapse threshold is one cell you can edit'],
    code: {
      label: 'Finding a customer’s segment, from the retention workbook',
      text: `=IFERROR(
  INDEX(Customers_RFM!$J$2:$J$5833,
    MATCH($B$3, Customers_RFM!$A$2:$A$5833, 0)),
  "Not found")`,
    },
  },
]

/** Tool names in one tall stack. The open one widens and shows its evidence. */
export function Toolkit() {
  const [on, setOn] = useState<string | null>('sql')
  return (
    <section id="toolkit" className="on-orange py-24 md:py-36" aria-labelledby="toolkit-title">
      <div className="wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
          <h2 id="toolkit-title" className="h-block">
            Tools I have used on real data
          </h2>
          <p>Open one to see the work behind it.</p>
        </div>
        <div className="mt-8 md:mt-12">
          {TOOLS.map((t) => {
            const open = on === t.id
            return (
              <div key={t.id} className="tool" data-open={open ? '' : undefined}>
                <h3>
                  <button type="button" id={`tool-${t.id}`} aria-expanded={open} aria-controls={`panel-${t.id}`} onClick={() => setOn(open ? null : t.id)} className="tool-btn">
                    <span className="tool-name">{t.name}</span>
                    <span className="tool-fact">{t.fact}</span>
                    <Plus aria-hidden strokeWidth={2.2} className="tool-plus" />
                  </button>
                </h3>
                <div id={`panel-${t.id}`} role="region" aria-labelledby={`tool-${t.id}`} className="tool-panel" inert={!open}>
                  <div className="min-h-0 overflow-clip">
                    <div className="grid gap-x-10 gap-y-7 pt-3 pb-12 md:pt-5 md:pb-16 lg:grid-cols-12">
                      <div className="lg:col-span-5">
                        <p className="lede font-semibold">{t.lead}</p>
                        <ul className="mt-5 list-disc space-y-2 pl-5">
                          {t.points.map((p) => (
                            <li key={p} className="pl-1">
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <figure className="min-w-0 lg:col-span-7">
                        {t.code && (
                          <pre tabIndex={0} className="overflow-x-auto rounded-xl bg-night p-5 font-mono text-[0.84rem] leading-relaxed text-ivory md:rounded-2xl md:p-9 md:text-[1.02rem]">
                            <code>{t.code.text}</code>
                          </pre>
                        )}
                        {t.shot && <img src={t.shot.src} alt={t.shot.alt} width={1600} height={900} loading="lazy" className="block w-full rounded-xl bg-white md:rounded-2xl" />}
                        <figcaption className="mt-3 text-[0.95rem]">{t.code ? t.code.label : 'Customer segments page from the retention report'}</figcaption>
                      </figure>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-10 max-w-[60ch] md:mt-14">I also use Matplotlib for charts, and Git and GitHub for version control.</p>
      </div>
    </section>
  )
}
