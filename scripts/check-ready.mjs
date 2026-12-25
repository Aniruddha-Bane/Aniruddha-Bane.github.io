// Stops a publish while stand-in art, missing files or unfinished copy remain. Run after a build.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const problems = []
const standIns = JSON.parse(readFileSync('scripts/placeholders.json', 'utf8'))
for (const [name, hash] of Object.entries(standIns)) {
  const path = `dist/images/character/${name}.webp`
  if (!existsSync(path)) problems.push(`Missing ${path}`)
  else if (createHash('sha256').update(readFileSync(path)).digest('hex') === hash) problems.push(`${name}.webp is still a stand-in`)
}
if (!existsSync('dist/resume.pdf') || readFileSync('dist/resume.pdf').subarray(0, 4).toString() !== '%PDF') problems.push('resume.pdf is missing or not a PDF')
for (const file of readdirSync('dist', { recursive: true }).map(String)) {
  if (file.endsWith('.html') && readFileSync(join('dist', file), 'utf8').includes('NEEDS CONTENT')) problems.push(`${file} has unfinished copy`)
}
if (problems.length) {
  console.error(`Not ready to publish:\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log('Ready to publish.')
