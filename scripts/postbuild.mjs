// Post-build: write real HTML for every page, so text shows before JavaScript loads and search engines
// can read it. Each case study also gets its own address (HTTP 200), title, description and share image.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://aniruddha-bane.github.io'
const pages = [
  {
    slug: 'customer-retention',
    photo: 'gifts',
    title: 'Customer Retention & Revenue Health: case study | Aniruddha Bane',
    desc: 'Which customers drive revenue, which are slipping away, and how much is at stake for a UK online retailer. Python, PostgreSQL, Excel and Power BI.',
  },
  {
    slug: 'delivery-experience',
    photo: 'saopaulo',
    title: 'Marketplace Delivery Experience: case study | Aniruddha Bane',
    desc: 'Why late deliveries cost review stars on a Brazilian marketplace, and which routes, sellers and promises to fix first. Python, PostgreSQL, Excel and Power BI.',
  },
]

const { render } = await import(new URL('../node_modules/.ssr/entry-server.js', import.meta.url))
const EMPTY = '<div id="root"></div>'
const fill = async (html, path) => {
  if (!html.includes(EMPTY)) throw new Error('postbuild: root element not found')
  const page = await render(path)
  return html.replace(EMPTY, () => `<div id="root">${page}</div>`)
}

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
  html = swap(html, /(<meta property="og:image" content=")[^"]*(")/, `$1${SITE}/og-${p.slug}.png$2`)
  html = swap(html, /(<meta property="og:image:alt" content=")[^"]*(")/, `$1${esc(p.title)}$2`)
  html = swap(html, /(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(p.desc)}$2`)
  html = swap(html, /(<meta name="twitter:image" content=")[^"]*(")/, `$1${SITE}/og-${p.slug}.png$2`)
  // the header image is the first thing seen on a case study, so ask for it early
  html = swap(
    html,
    /<\/title>/,
    `</title>
    <link rel="preload" as="image" href="/photo/${p.photo}.webp" media="(min-width: 768px)" />
    <link rel="preload" as="image" href="/photo/${p.photo}-phone.webp" media="(max-width: 767px)" />`,
  )
  mkdirSync(`dist/projects/${p.slug}`, { recursive: true })
  writeFileSync(`dist/projects/${p.slug}/index.html`, await fill(html, `/projects/${p.slug}/`))
}
writeFileSync('dist/index.html', await fill(base, '/'))
writeFileSync('dist/404.html', await fill(base.replace('content="index, follow"', 'content="noindex"'), '/404'))
console.log(`postbuild: ${pages.length} case-study pages + 404.html`)
