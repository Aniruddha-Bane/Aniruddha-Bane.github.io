// Draws the 1200 x 630 images shown when a page is shared. Needs Google Chrome.
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const font = readFileSync('node_modules/@fontsource-variable/darker-grotesque/files/darker-grotesque-latin-wght-normal.woff2', 'base64')
const art = (name) => `data:image/webp;base64,${readFileSync(`public/images/character/${name}.webp`, 'base64')}`
const cards = [
  { file: 'og', text: 'One of these 984 customers doesn’t belong.', image: 'hero-lens', ground: '#1D35E0', ink: '#EDF0F7', height: 600, size: 116 },
  { file: 'og-customer-retention', text: 'Who stopped buying, and who to win back?', image: 'retention-bags', ground: '#1D35E0', ink: '#EDF0F7', height: 760, size: 128 },
  { file: 'og-delivery-experience', text: 'What does a late parcel really cost?', image: 'delivery-parcel', ground: '#FF8FB1', ink: '#0A0F2C', height: 760, size: 128 },
]
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
for (const card of cards) {
  await page.setContent(`<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${font});font-weight:300 900}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${card.ground};color:${card.ink};font-family:D;font-weight:900}
    h1{position:absolute;left:56px;top:44px;width:690px;margin:0;font-size:${card.size}px;font-weight:900;line-height:.75;letter-spacing:-.045em}
    p{position:absolute;left:58px;bottom:44px;margin:0;font-size:42px;line-height:.95}
    img{position:absolute;right:0;top:${card.height > 700 ? 30 : 40}px;height:${card.height}px}</style>
    <h1>${card.text}</h1><p>Aniruddha Bane<br>Data analyst in training</p><img src="${art(card.image)}">`)
  await page.evaluate(() => document.fonts.load('900 128px D'))
  await page.waitForTimeout(150)
  await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toFile(`public/${card.file}.png`)
}
await browser.close()
