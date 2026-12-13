import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../content'
import { ThemeToggle } from '../theme'
import { EASE, GithubIcon } from './ui'

const links = [
  { id: 'work', label: 'Work' },
  { id: 'approach', label: 'Approach' },
  { id: 'skills', label: 'Toolkit' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  // Hide on scroll down, show on scroll up — keeps the big type uncluttered.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 12)
    setHidden(!reduce && y > 400 && y > prev + 4)
    if (y < prev - 4) setHidden(false)
  })
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  // Which section is being read — drives the sliding underline.
  useEffect(() => {
    if (pathname !== '/') return setActive(null)
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    links.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])

  return (
    <>
      <motion.header
        animate={{ y: hidden && !open ? '-140%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE }}
        className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4"
      >
        <div
          className={
            'relative mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-4 overflow-hidden rounded-full border pl-2 pr-2 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ' +
            (scrolled || open
              ? 'border-line bg-paper/80 shadow-[0_8px_30px_-12px_rgba(20,33,61,0.25)] dark:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.7)]'
              : 'border-line/70 bg-paper/55')
          }
        >
          <Link to="/" className="group flex items-center gap-3 rounded-full pr-2" aria-label="Aniruddha Bane — home">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-[15px] font-semibold tracking-tight text-paper transition-colors duration-300 group-hover:bg-accent">
              ab
            </span>
            <span className="display hidden text-[17px] !tracking-[-0.01em] sm:inline">Aniruddha Bane</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((l) => (
              <a
                key={l.id}
                href={`/#${l.id}`}
                className={'relative rounded-full px-4 py-2 text-sm transition-colors ' + (active === l.id ? 'text-paper' : 'text-ink-2 hover:text-ink')}
                aria-current={active === l.id ? 'true' : undefined}
              >
                {active === l.id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{l.label}</span>
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:border-ink sm:flex"
            >
              <GithubIcon size={14} /> GitHub
            </a>
            <ThemeToggle />
            <button
              className="grid h-10 w-10 place-items-center rounded-full border border-line md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              <span className="relative block h-3 w-4">
                <span className={'absolute left-0 h-px w-4 bg-ink transition-transform duration-300 ' + (open ? 'top-1.5 rotate-45' : 'top-0')} />
                <span className={'absolute left-0 h-px w-4 bg-ink transition-transform duration-300 ' + (open ? 'top-1.5 -rotate-45' : 'top-3')} />
              </span>
            </button>
          </div>
          <motion.span aria-hidden className="absolute inset-x-6 bottom-0 h-px origin-left bg-accent" style={{ scaleX: progress }} />
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col bg-paper px-5 pb-10 pt-24 md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.35 } }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <nav aria-label="Mobile" className="flex flex-col border-t border-line">
              {links.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`/#${l.id}`}
                  onClick={() => setOpen(false)}
                  className="display flex items-baseline justify-between border-b border-line py-4 text-5xl"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: EASE }}
                >
                  {l.label}
                  <span className="num text-xs text-muted">0{i + 1}</span>
                </motion.a>
              ))}
            </nav>
            <a href={profile.github} target="_blank" rel="noreferrer" className="mt-auto flex items-center gap-2 text-sm">
              <GithubIcon size={14} /> github.com/Aniruddha-Bane <ArrowUpRight size={14} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function Footer() {
  return (
    <footer className="mt-32 overflow-hidden border-t border-line">
      <div className="container-x grid gap-6 py-10 text-sm text-muted sm:grid-cols-3">
        <span>
          {profile.location} · <span className="text-ink">Aspiring data analyst</span>
        </span>
        <div className="flex gap-6 sm:justify-center">
          <a href={profile.github} target="_blank" rel="noreferrer" className="link-u text-ink">
            GitHub
          </a>
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link-u text-ink">
              LinkedIn
            </a>
          )}
          <a href="#main" className="link-u text-ink">
            Back to top ↑
          </a>
        </div>
        <span className="num text-xs sm:text-right">© {new Date().getFullYear()} Aniruddha Bane · Built with React & Motion</span>
      </div>
      <div aria-hidden className="container-x select-none">
        <div className="display translate-y-[22%] whitespace-nowrap text-[clamp(4rem,19.5vw,19rem)] !leading-[0.8] !tracking-[-0.06em] text-ink/[0.07]">
          Aniruddha Bane
        </div>
      </div>
    </footer>
  )
}

/** Scroll to top on route change, or to the hash target. */
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        setTimeout(() => el.scrollIntoView(), 0)
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
