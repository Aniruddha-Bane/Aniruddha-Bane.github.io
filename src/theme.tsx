import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

type Mode = 'light' | 'dark'
const current = (): Mode => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** Light/dark toggle. Uses the View Transitions API for a circular wipe from the button where supported. */
export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>(current)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }, [mode])

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Mode = mode === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* private mode */
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    if (!doc.startViewTransition || reduce) return setMode(next)
    const { clientX: x, clientY: y } = e
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const vt = doc.startViewTransition(() => {
      flushSync(() => setMode(next))
      document.documentElement.classList.toggle('dark', next === 'dark')
    })
    vt.ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
  }

  return (
    <button
      onClick={toggle}
      aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink"
    >
      {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

/** Sets the document title and description per route (SPA SEO). */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
