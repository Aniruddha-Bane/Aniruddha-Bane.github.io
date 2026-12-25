import type { MouseEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

type Props = { id: string; page?: string; children: ReactNode; className?: string; onGo?: () => void; 'aria-current'?: 'true' }

/** Anchor link: glides to a section on this page, or opens the other page at that section. */
export function SectionLink({ id, page, children, onGo, ...rest }: Props) {
  const { pathname } = useLocation()
  const path = page ?? pathname
  const here = path === pathname
  const go = (e: MouseEvent) => {
    onGo?.()
    const el = document.getElementById(id)
    if (!here || !el || e.metaKey || e.ctrlKey || e.shiftKey) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1
    // wait a frame so a closing menu has released the page scroll
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true })
      el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    })
  }
  return (
    <Link to={{ pathname: path, hash: id === 'main' ? '' : `#${id}` }} preventScrollReset={here} viewTransition={!here} onClick={go} {...rest}>
      {children}
    </Link>
  )
}
