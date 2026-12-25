export type Tool = { name: string; fact: string; lead: string; points: string[]; code?: { label: string; text: string }; shot?: { src: string; alt: string } }

// Code is copied from the project repositories: shortened, not rewritten.
export const tools: Tool[] = [
  {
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
    name: 'Python',
    fact: '9 automated checks in each project',
    lead: 'I use pandas to clean raw files, group customers and orders, and draw the first charts.',
    points: ['Cleaning scripts with a log of every removed row', 'Found 22,523 rows repeated across the two source sheets', 'Cohort, RFM and delivery-stage analysis'],
    code: {
      label: 'The line that fixed the 984, from the retention project',
      text: `at_risk = at_risk[at_risk.round(2) > 0]
# round(2): ignore float remainders
# of fully cancelled orders`,
    },
  },
  {
    name: 'Power BI',
    fact: '9 report pages, 61 DAX measures',
    lead: 'I build star-schema models and multi-page reports, then compare the numbers with Python.',
    points: ['All 222 cohort cells match the Python results', 'Found a DAX comparison that counted 185 orders as “on time”'],
    shot: { src: '/projects/retention/2_retention.webp', alt: 'Power BI page showing how many customers from each month came back' },
  },
]
