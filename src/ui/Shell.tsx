import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { profile } from '../content'
import { GithubIcon, Mark } from './bits'
import { SectionLink } from './SectionLink'

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'contact', label: 'Contact' },
]

/** Which home section is in the reading zone. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!enabled) return
    const read = () => {
      const line = window.innerHeight * 0.42
      let cur = ''
      for (const { id } of LINKS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      setActive(cur)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [enabled])
  return enabled ? active : ''
}

function Nav() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const active = useActiveSection(home)
  const current = home ? active : pathname.startsWith('/projects') ? 'work' : ''
  const [open, setOpen] = useState(false)
  const [away, setAway] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  // step aside while reading down, return on the way up
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setAway(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    const btn = toggle.current
    document.documentElement.style.overflow = 'hidden'
    sheet.current?.querySelector('a')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key !== 'Tab') return
      const items = [btn, ...(sheet.current?.querySelectorAll('a') ?? [])].filter(Boolean) as HTMLElement[]
      const i = items.indexOf(document.activeElement as HTMLElement)
      e.preventDefault()
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus()
    }
    window.addEventListener('keydown', key)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', key)
      btn?.focus()
    }
  }, [open])

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-settle focus-within:translate-y-0 sm:pt-4"
        style={{ transform: away && !open ? 'translateY(-130%)' : undefined }}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-15 max-w-[52rem] items-center justify-between rounded-full bg-deep pr-2 pl-3 text-ivory shadow-[0_10px_30px_-12px_rgb(0_0_0/0.55)] ring-1 ring-ivory/12"
        >
          <Link to="/" viewTransition onClick={() => home && window.scrollTo({ top: 0 })} className="flex min-h-11 items-center gap-2.5 rounded-full pr-3 font-semibold whitespace-nowrap">
            <Mark />
            Aniruddha Bane
          </Link>
          <ul className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <SectionLink
                  id={l.id}
                  page="/"
                  aria-current={current === l.id ? 'true' : undefined}
                  className={'relative flex min-h-11 items-center px-4 text-[0.98rem] transition-colors duration-200 ' + (current === l.id ? 'text-ivory' : 'text-mist hover:text-ivory')}
                >
                  {l.label}
                  {current === l.id && (
                    <motion.span
                      layoutId="nav-point"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className="absolute bottom-1 left-1/2 -ml-[3px] h-1.5 w-1.5 rounded-full bg-orange"
                    />
                  )}
                </SectionLink>
              </li>
            ))}
          </ul>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="hidden min-h-11 items-center gap-2 rounded-full bg-ivory px-4 font-semibold text-night transition-colors duration-200 hover:bg-peach md:flex"
          >
            <GithubIcon size={18} /> GitHub
          </a>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu"
            className="flex min-h-11 items-center gap-2.5 rounded-full bg-ivory px-4 font-semibold text-night md:hidden"
          >
            {open ? 'Close' : 'Menu'}
            <span aria-hidden className="relative block h-2.5 w-4">
              <i className={'absolute inset-x-0 top-0 h-0.5 rounded bg-night transition-transform duration-300 ease-settle ' + (open ? 'translate-y-1 rotate-45' : '')} />
              <i className={'absolute inset-x-0 bottom-0 h-0.5 rounded bg-night transition-transform duration-300 ease-settle ' + (open ? '-translate-y-1 -rotate-45' : '')} />
            </span>
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            ref={sheet}
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-deep px-6 pt-28 pb-8 md:hidden"
          >
            <ul>
              {LINKS.map((l) => (
                <li key={l.id}>
                  <SectionLink id={l.id} page="/" onGo={() => setOpen(false)} className="block py-2 font-display text-[clamp(3.4rem,18vw,6rem)] leading-[0.9] font-extrabold tracking-tight [font-stretch:72%]">
                    {l.label}
                  </SectionLink>
                </li>
              ))}
            </ul>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn w-fit">
              <GithubIcon /> GitHub
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function Shell() {
  const { pathname } = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Nav />
      <div key={pathname}>
        <Outlet />
      </div>
      <ScrollRestoration />
    </MotionConfig>
  )
}
