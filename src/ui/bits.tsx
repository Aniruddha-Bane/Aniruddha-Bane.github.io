import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Three bars and a data point: the site's mark. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="17" width="7" height="12" rx="2" fill="#16a99b" />
      <rect x="12.5" y="10" width="7" height="19" rx="2" fill="#f4f1e9" />
      <rect x="22" y="14" width="7" height="15" rx="2" fill="#16a99b" />
      <circle cx="25.5" cy="6.5" r="3.6" fill="#ff873d" />
    </svg>
  )
}

export function GithubIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

type BtnProps = { children: ReactNode; to?: string; href?: string; line?: boolean; icon?: boolean; className?: string }
export function Btn({ children, to, href, line, icon = true, className = '' }: BtnProps) {
  const cls = `btn ${line ? 'btn-line' : ''} ${className}`
  if (to)
    return (
      <Link to={to} viewTransition className={cls}>
        {children}
        {icon && <ArrowRight size={18} strokeWidth={2.4} aria-hidden />}
      </Link>
    )
  const out = !!href && /^https?:/.test(href)
  return (
    <a href={href} className={cls} {...(out ? { target: '_blank', rel: 'noreferrer', 'data-out': '' } : {})}>
      {children}
      {icon && (out ? <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden /> : <ArrowRight size={18} strokeWidth={2.4} aria-hidden />)}
      {out && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
