import { motion, useScroll, useSpring } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { profile } from '../content'
import { GithubIcon } from './ui'

const links = [
  { href: '/#work', label: 'Work' },
  { href: '/#about', label: 'About' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#contact', label: 'Contact' },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  return (
    <header
      className={
        'fixed inset-x-0 top-0 z-50 transition-all duration-300 ' +
        (scrolled ? 'border-b border-line bg-paper/85 backdrop-blur-md' : 'border-b border-transparent')
      }
    >
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" className="group flex items-baseline gap-2" aria-label="Home">
          <span className="display text-2xl">Aniruddha Bane</span>
          <span className="eyebrow hidden transition-colors group-hover:text-accent sm:inline">Data Analyst</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-sm transition-colors hover:border-ink"
          >
            <GithubIcon size={14} /> GitHub
          </a>
        </nav>
        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-paper md:hidden">
          <div className="container-x flex flex-col py-4">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="display py-2 text-3xl">
                {l.label}
              </a>
            ))}
            <a href={profile.github} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 py-2 text-sm">
              <GithubIcon size={14} /> GitHub
            </a>
          </div>
        </div>
      )}
      <motion.div className="h-[2px] origin-left bg-accent" style={{ scaleX: progress }} />
    </header>
  )
}

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line">
      <div className="container-x flex flex-col gap-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="display text-xl text-ink">Aniruddha Bane</span>
          <span className="ml-3">{profile.location}</span>
        </div>
        <div className="flex items-center gap-6">
          <a href={profile.github} target="_blank" rel="noreferrer" className="link-u">
            GitHub
          </a>
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link-u">
              LinkedIn
            </a>
          )}
          <span className="num text-xs">© {new Date().getFullYear()}</span>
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
