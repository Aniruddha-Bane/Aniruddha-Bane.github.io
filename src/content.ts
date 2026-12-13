// All site copy lives here. SQL snippets are excerpts (some columns trimmed) of sql/business_analysis.sql.
// Every number is taken from the project repositories
// (README, docs/findings.md, docs/recommendations.md, reports/tables) — nothing is invented.

export const profile = {
  name: 'Aniruddha Bane',
  role: 'Aspiring Data Analyst',
  location: 'Mumbai, India',
  github: 'https://github.com/Aniruddha-Bane',
  // Added once provided: linkedin, email, resume
  linkedin: null as string | null,
  email: null as string | null,
  resume: null as string | null,
}

export type Shot = { src: string; caption: string }
export type Faq = { q: string; a: string }

export type Project = {
  slug: string
  index: string
  title: string
  short: string
  question: string
  stakeholder: string
  dataset: { name: string; source: string; url: string; licence: string; size: string; period: string }
  stack: string[]
  hero: { value: string; label: string }[]
  cover: string
  repo: string
  findings: { title: string; body: string }[]
  cleaning: { step: string; detail: string }[]
  sql: { summary: string; snippet: string }
  python: string[]
  dashboard: { summary: string; shots: Shot[] }
  recommendations: { title: string; body: string }[]
  limitations: string[]
  faqs: Faq[]
}

export const projects: Project[] = [
  {
    slug: 'customer-retention',
    index: '01',
    title: 'Customer Retention & Revenue Health',
    short: 'Which customers drive revenue, which are slipping away, and how much is at stake for a UK online retailer.',
    question: 'Which customers drive revenue, which ones are slipping away, and how much is at stake?',
    stakeholder: 'CRM manager deciding where to spend the retention budget',
    dataset: {
      name: 'Online Retail II',
      source: 'UCI Machine Learning Repository',
      url: 'https://archive.ics.uci.edu/dataset/502/online+retail+ii',
      licence: 'CC BY 4.0',
      size: '1,067,371 invoice lines',
      period: 'Dec 2009 – Dec 2011',
    },
    stack: ['Python', 'pandas', 'PostgreSQL', 'Excel', 'Power BI', 'DAX'],
    hero: [
      { value: '24%', label: 'of customers generate 80% of revenue' },
      { value: '£518k', label: 'last-year revenue from customers who have since lapsed' },
      { value: '20%', label: 'of new customers buy again the next month' },
    ],
    cover: '/projects/retention/1_overview.webp',
    repo: 'https://github.com/Aniruddha-Bane/customer-retention-revenue-health',
    findings: [
      {
        title: 'Growth now rests on existing customers',
        body: 'Jan–Nov 2011 revenue was +2.3% year on year. Returning-customer revenue grew 12%, while revenue from new customers fell 37% (Jul–Nov comparison).',
      },
      {
        title: 'About 1 in 5 new customers comes back',
        body: 'Month-1 retention is around 20% across cohorts, so most first orders are also last orders.',
      },
      {
        title: 'Revenue is concentrated',
        body: '24% of customers generate 80% of revenue; the top 10 customers alone generate 16%. Champions are a quarter of customers and 70% of revenue.',
      },
      {
        title: '£518k sits with lapsed customers',
        body: '6.5% of last-year customer revenue came from 983 customers who have now lapsed. "Lapsed" = more than 148 days without an order, the 90th percentile of real purchase gaps, not a guessed threshold.',
      },
      {
        title: 'Cancellations are an account problem, not a country problem',
        body: 'Leakage is 2.4% overall. The worst countries are driven by single accounts: one customer is 95% of Spain’s cancelled value.',
      },
      {
        title: 'Q4 gift buyers churn faster',
        body: 'Customers acquired in the gift season drop to ~10% monthly retention, then partly return the next season.',
      },
    ],
    cleaning: [
      { step: 'Sheet overlap', detail: 'The source workbook’s two sheets both contained 1–9 Dec 2010: 22,523 duplicated rows removed.' },
      { step: 'Mis-keyed bulk orders', detail: 'Two orders of 80,995 units were entered and cancelled the same day. Left in, they would inflate leakage from 2.4% to 3.6%.' },
      { step: 'Missing Customer IDs', detail: '13% of sales have none. Kept for revenue totals, excluded from customer-level analysis.' },
      { step: 'Special codes', detail: 'Postage, bank charges, samples and manual adjustments separated from product sales.' },
      { step: 'Validation', detail: '8 documented cleaning steps with a row-count log, then 9 automated checks that must all pass.' },
    ],
    sql: {
      summary: '14 business queries in PostgreSQL using CTEs, window functions (NTILE, LAG, running SUM), FILTER, PERCENTILE_CONT and subqueries. Results reconcile with Python.',
      snippet: `-- Q4a · How long do customers wait between purchases?
--       (sets the 'lapsed' threshold instead of guessing one)
WITH purchase_days AS (
    SELECT DISTINCT customer_id, invoice_date::date AS day
    FROM sales
    WHERE has_customer
),
gaps AS (
    SELECT day - LAG(day) OVER (PARTITION BY customer_id ORDER BY day) AS gap_days
    FROM purchase_days
)
SELECT
    COUNT(gap_days)                                         AS repeat_purchases,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gap_days)   AS median_gap,
    PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gap_days)   AS p90_gap   -- ≈ 148
FROM gaps
WHERE gap_days IS NOT NULL;`,
    },
    python: [
      'Monthly KPIs: net revenue, orders, AOV, active, new and returning customers',
      'Cohort retention matrix (25 cohorts × 12 months)',
      'Purchase-gap distribution to set the lapse threshold from data',
      'RFM segmentation into 7 named segments',
      'Pareto concentration and revenue-at-risk',
      'Cancellation leakage by country and by account',
    ],
    dashboard: {
      summary: 'A 4-page Power BI report on a star-schema model with 23 DAX measures. Every headline measure matches Python, and all 222 cohort-retention cells are identical.',
      shots: [
        { src: '/projects/retention/1_overview.webp', caption: 'Overview: revenue, orders, customers and monthly trend' },
        { src: '/projects/retention/2_retention.webp', caption: 'Retention: cohort heatmap, months 1–12' },
        { src: '/projects/retention/3_segments.webp', caption: 'Segments: RFM groups, share of revenue, recency' },
        { src: '/projects/retention/4_leakage.webp', caption: 'Leakage: cancellations by country and product' },
      ],
    },
    recommendations: [
      { title: 'Win back the top 50 lapsed accounts', body: 'They hold £650k of lifetime revenue. Assign each to an account manager and measure against a held-out group.' },
      { title: 'A 30/60/90-day second-order journey', body: 'Lift month-1 retention above the ~20% baseline with reorder reminders and a second-order incentive.' },
      { title: 'September reactivation for Q4 buyers', body: 'Time it before the Sep–Nov peak that brings in 41% of sales, instead of spring discounts.' },
      { title: 'Protect Champions', body: 'Alert the account owner when a Champion goes 60 days without ordering — about twice the median 32-day gap.' },
      { title: 'Investigate acquisition', body: 'New-customer revenue fell 37%. The data has no channel information, so the next step is marketing data.' },
    ],
    limitations: [
      'One retailer, 2009–2011.',
      'No cost or margin data: the analysis covers revenue, not profit.',
      'No marketing data, so it shows patterns but cannot establish causes.',
      'Purchases before Dec 2009 are not visible, which inflates early “new customer” counts.',
    ],
    faqs: [
      {
        q: 'Why is “lapsed” defined as 148 days?',
        a: 'Instead of picking 90 or 180 days, I measured the gaps between each customer’s purchases. 90% of repeat purchases happen within 148 days, so a customer silent for longer is unusual for this business.',
      },
      {
        q: 'How do you know the dashboard numbers are right?',
        a: 'The Power BI model was queried with DAX and compared with the Python results: all headline measures match and all 222 cohort cells are identical. That check found and fixed two real issues (a trailing-space product code and two customers missing from a cohort).',
      },
      {
        q: 'Why keep orders with no Customer ID?',
        a: 'They are 13% of sales. Dropping them would understate revenue, so they stay in revenue totals and are excluded only where a customer is needed (retention, RFM).',
      },
      {
        q: 'Are the impact estimates forecasts?',
        a: 'No. Each is an illustration with its assumption stated, and each recommendation would need a controlled test before rollout.',
      },
    ],
  },
  {
    slug: 'delivery-experience',
    index: '02',
    title: 'Marketplace Delivery Experience',
    short: 'Why late deliveries cost review stars on a Brazilian marketplace, and which routes, sellers and promises to fix first.',
    question: 'How much does late delivery hurt satisfaction, and which routes, sellers and promises should operations fix first?',
    stakeholder: 'Head of Marketplace Operations',
    dataset: {
      name: 'Brazilian E-Commerce Public Dataset by Olist',
      source: 'Kaggle',
      url: 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce',
      licence: 'CC BY-NC-SA 4.0',
      size: '9 linked tables · 99,441 orders',
      period: 'Jan 2017 – Aug 2018 (analysed)',
    },
    stack: ['Python', 'pandas', 'PostgreSQL', 'Excel', 'Power BI', 'DAX'],
    hero: [
      { value: '4.29 → 1.70', label: 'average review, on time vs 8+ days late' },
      { value: '72%', label: 'of late orders were handed to the carrier on time' },
      { value: '17.6%', label: 'of all late orders come from one route, SP → RJ' },
    ],
    cover: '/projects/delivery/2_satisfaction.webp',
    repo: 'https://github.com/Aniruddha-Bane/marketplace-delivery-experience',
    findings: [
      {
        title: 'Lateness drives 1-star reviews, and the effect grows with the delay',
        body: 'On time: 4.29★ (9% negative). 1–3 days late: 3.29★ (32%). 8+ days late: 1.70★ (79%). The gap holds inside all 17 states with enough data.',
      },
      {
        title: 'Most delays happen in transit, not at the seller',
        body: '72% of late orders were handed over on time. Late orders spend a median 26.2 days in transit vs 7.0 for on-time ones. Missing the handover deadline still makes lateness 3.9× more likely.',
      },
      {
        title: 'One route dominates',
        body: 'SP → RJ: 8,031 orders, 14.3% late, 17.6% of all late orders — about 600 more than the average rate would produce.',
      },
      {
        title: 'Spikes follow demand peaks',
        body: 'Black Friday 2017 (12.4% late) and Feb–Mar 2018 (14–19%) hold 35% of all late orders.',
      },
      {
        title: 'Promises are shrinking faster than delivery times',
        body: 'The safety buffer between promised and actual delivery fell from ~13 days to 7 by Aug 2018.',
      },
      {
        title: '20 sellers, 39% of the excess',
        body: 'Of 614 sellers with 30+ orders, the top 20 account for 465 of 1,201 above-average excess late orders.',
      },
    ],
    cleaning: [
      { step: 'Window', detail: '349 orders outside Jan 2017 – Aug 2018 excluded: launch and cut-off months are too thin to trend.' },
      { step: 'Not delivered', detail: '2,881 shipped/cancelled/unavailable orders excluded from delivery KPIs (no delivery date to measure).' },
      { step: 'Impossible timestamps', detail: '185 orders kept for lateness and reviews, with stage durations blanked rather than trusted.' },
      { step: 'Duplicate reviews', detail: '547 orders with 2+ reviews: kept the latest answered review.' },
      { step: 'Definition of late', detail: 'Delivered date > promised date — compared as dates, because the promise has no time of day.' },
      { step: 'Validation', detail: '9 automated checks (unique order_id, window, is_late consistency, no negative durations, …). Final: 96,203 delivered orders.' },
    ],
    sql: {
      summary: 'PostgreSQL schema and views that re-implement the Python cleaning rules independently, a data-quality script, and business queries with JOINs, CTEs and window functions. SQL and Python results reconcile.',
      snippet: `-- Q5 · Seller priority list (≥30 single-seller orders)
WITH seller_stats AS (
    SELECT seller_id, seller_state,
           COUNT(*)            AS orders,
           SUM(is_late::int)   AS late_orders,
           AVG(is_late::int)   AS late_rate
    FROM v_delivered_orders
    WHERE seller_id IS NOT NULL
    GROUP BY seller_id, seller_state
    HAVING COUNT(*) >= 30
),
scored AS (
    SELECT *,
        late_orders - orders * (SELECT AVG(is_late::int)
                                FROM v_delivered_orders
                                WHERE seller_id IS NOT NULL) AS excess_late_orders
    FROM seller_stats
)
SELECT RANK() OVER (ORDER BY excess_late_orders DESC) AS priority_rank,
       seller_id, seller_state, orders,
       ROUND(100 * late_rate, 1)        AS late_rate_pct,
       ROUND(excess_late_orders, 1)     AS excess_late_orders
FROM scored;`,
    },
    python: [
      'Delay buckets vs review score and negative-review share',
      'Within-state comparison to rule out geography',
      'Handover vs transit stage split for late and on-time orders',
      'Route analysis with an excess-late-orders benchmark',
      'Promised vs actual delivery time and the shrinking buffer',
      'Seller priority ranking and category review analysis',
    ],
    dashboard: {
      summary: 'A 5-page Power BI report: 5-table star schema, 38 DAX measures. Headline numbers, delay buckets, stage medians, routes, sellers, categories and monthly late rates were queried with DAX and match Python.',
      shots: [
        { src: '/projects/delivery/1_overview.webp', caption: 'Overview: KPIs, late rate and review by month' },
        { src: '/projects/delivery/2_satisfaction.webp', caption: 'Delivery → Satisfaction: review by delay and by state' },
        { src: '/projects/delivery/3_delays.webp', caption: 'Where delays happen: handover vs transit, routes, promises' },
        { src: '/projects/delivery/4_sellers.webp', caption: 'Seller priority list ranked by excess late orders' },
        { src: '/projects/delivery/5_categories.webp', caption: 'Categories: reviews, freight ratio and late rate' },
      ],
    },
    recommendations: [
      { title: 'Fix the SP → RJ lane', body: 'SLA review, a second carrier or regional consolidation. Bringing it to the average rate would mean ~600 fewer late orders (~9% of all).' },
      { title: 'Stop shrinking the promise', body: 'Set promises per route from historical transit times (e.g. the 85th percentile), not one national target.' },
      { title: 'Prepare for peaks', body: 'Add buffer days and secure carrier capacity before Black Friday and similar peaks.' },
      { title: 'Coach the top 20 sellers', body: 'Use the missed-handover flag to separate seller process problems from route problems.' },
      { title: 'Message customers proactively', body: 'When an order passes its promised date, send an honest new date — and test whether it protects the review.' },
    ],
    limitations: [
      'No carrier identity, costs or margins: impact is measured in late orders and stars, not money.',
      'Lateness and reviews are correlated; the within-state check rules out geography, not every other factor.',
      'Only ~3% of customers repeat, so retention is out of scope.',
    ],
    faqs: [
      {
        q: 'Why rank sellers by “excess late orders” instead of late rate?',
        a: 'A pure rate ranking favours tiny sellers — one late order out of five is 20%. Excess = late orders − orders × marketplace rate, so it balances how bad a seller is with how many customers they affect.',
      },
      {
        q: 'How do you know lateness causes bad reviews and not geography?',
        a: 'I repeated the comparison inside each state with enough data. Late orders score 1.6–2.3 stars lower in all 17 states. It is still correlation, so I recommend a controlled test for the proactive-message idea.',
      },
      {
        q: 'Why is “late” compared by date, not timestamp?',
        a: 'The promised delivery date has no time of day. Comparing timestamps would wrongly flag same-day deliveries as late.',
      },
      {
        q: 'What did checking the dashboard catch?',
        a: 'A DAX subtlety: BLANK() = FALSE() is true, so 185 orders with no handover data were being counted as “seller on time”. Switching to a strict == comparison fixed it.',
      },
    ],
  },
]

export const skills = [
  { name: 'Python & pandas', evidence: 'Cleaning pipelines, cohort and RFM analysis, automated validation checks' },
  { name: 'SQL (PostgreSQL)', evidence: 'CTEs, window functions, views, data-quality scripts reconciled with Python' },
  { name: 'Excel', evidence: 'Formula-driven workbooks: SUMIFS, COUNTIFS, INDEX/MATCH, XLOOKUP, conditional formatting' },
  { name: 'Power BI & DAX', evidence: 'Star-schema models, 61 measures across two reports, numbers verified against Python' },
  { name: 'Data visualisation', evidence: 'Matplotlib figures and dashboards with a validated, colour-blind-safe palette' },
  { name: 'Git & GitHub', evidence: 'Version-controlled, documented, reproducible project repositories' },
]

export const learning = ['Statistics for analysts', 'NumPy', 'A/B test design']
