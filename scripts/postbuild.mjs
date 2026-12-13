// Post-build: give each case study its own static entry so GitHub Pages serves it with HTTP 200
// (and per-page title / description / social tags), instead of relying on the 404.html SPA fallback.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://aniruddha-bane.github.io'
const pages = [
  {
    slug: 'customer-retention',
    title: 'Customer Retention & Revenue Health — Case study | Aniruddha Bane',
    desc: 'Which customers drive revenue, which are slipping away, and how much is at stake for a UK online retailer. Python, PostgreSQL, Excel and Power BI.',
  },
  {
    slug: 'delivery-experience',
    title: 'Marketplace Delivery Experience — Case study | Aniruddha Bane',
    desc: 'Why late deliveries cost review stars on a Brazilian marketplace, and which routes, sellers and promises to fix first. Python, PostgreSQL, Excel and Power BI.',
  },
]

const base = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const swap = (html, re, val) => {
  if (!re.test(html)) throw new Error('postbuild: pattern not found ' + re)
  return html.replace(re, val)
}

for (const p of pages) {
  const url = `${SITE}/projects/${p.slug}/`
  let html = base
  html = swap(html, /<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
  html = swap(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(p.desc)}$2`)
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
  html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, `$1${esc(p.title)}$2`)
  html = swap(html, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(p.desc)}$2`)
  html = swap(html, /(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(p.title)}$2`)
  mkdirSync(`dist/projects/${p.slug}`, { recursive: true })
  writeFileSync(`dist/projects/${p.slug}/index.html`, html)
}
copyFileSync('dist/index.html', 'dist/404.html')
console.log(`postbuild: ${pages.length} case-study pages + 404.html`)
