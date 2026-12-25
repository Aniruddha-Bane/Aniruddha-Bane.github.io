// Makes 640px wide copies of the character images for phones. Runs before every build.
import { mkdirSync, readdirSync } from 'node:fs'
import sharp from 'sharp'

const from = 'public/images/character'
mkdirSync(`${from}/small`, { recursive: true })
const names = readdirSync(from).filter((name) => name.endsWith('.webp'))
await Promise.all(names.map((name) => sharp(`${from}/${name}`).resize({ width: 640 }).webp({ quality: 80 }).toFile(`${from}/small/${name}`)))
