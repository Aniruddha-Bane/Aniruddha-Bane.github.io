import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export const EASE = [0.16, 1, 0.3, 1] as const

/** Fade-and-rise on first scroll into view. Respects reduced motion. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Each line slides up from behind a mask — the classic type-foundry headline reveal. */
export function LineReveal({ lines, className = '', delay = 0, inView = false }: { lines: ReactNode[]; className?: string; delay?: number; inView?: boolean }) {
  const reduce = useReducedMotion()
  // Observe the visible wrapper: the masked lines themselves start clipped, so they never "intersect".
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-60px' })
  const show = reduce || !inView || seen
  return (
    <span ref={ref} className={'block ' + className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="block"
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: show ? '0%' : '110%' }}
            transition={{ duration: 1.1, delay: delay + i * 0.09, ease: EASE }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  )
}
/** Words light up one by one as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduce}>
          {w}
        </Word>
      ))}
    </p>
  )
}
function Word({ children, p, range, still }: { children: string; p: MotionValue<number>; range: [number, number]; still: boolean }) {
  const o = useTransform(p, range, [0.16, 1])
  return (
    <motion.span style={{ opacity: still ? 1 : o }} className="inline-block whitespace-pre">
      {children}{' '}
    </motion.span>
  )
}

/** Pulls gently toward the pointer (fine pointers only, off under reduced motion). */
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  return (
    <motion.span ref={ref} className="inline-block" style={{ x, y }} onPointerMove={move} onPointerLeave={() => (x.set(0), y.set(0))}>
      {children}
    </motion.span>
  )
}

export function SectionHead({ index, label, title, children }: { index: string; label: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-14 grid gap-6 border-t border-ink pt-5 md:grid-cols-12">
      <Reveal className="eyebrow md:col-span-3">
        <span className="text-ink">({index})</span> {label}
      </Reveal>
      <div className="md:col-span-9">
        <h2 className="display text-[clamp(2.4rem,5.2vw,4.5rem)]">
          <LineReveal inView lines={[title]} />
        </h2>
        {children && (
          <Reveal delay={0.15} className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-2">
            {children}
          </Reveal>
        )}
      </div>
    </div>
  )
}

type BtnProps = { href?: string; to?: string; children: ReactNode; variant?: 'solid' | 'ghost'; external?: boolean }

/** Sharp-cornered button: fill sweeps up on hover, arrow swaps out and back in. */
export function Button({ href, to, children, variant = 'solid', external }: BtnProps) {
  const cls =
    'group relative inline-flex shrink-0 items-center gap-3 overflow-hidden whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-500 ' +
    (variant === 'solid' ? 'bg-ink text-paper' : 'border border-ink/30 text-ink hover:text-paper')
  const inner = (
    <>
      <span
        aria-hidden
        className={
          'absolute inset-0 translate-y-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 ' +
          (variant === 'solid' ? 'bg-accent' : 'bg-ink')
        }
      />
      <span className="relative">{children}</span>
      <span className="relative grid h-4 w-4 overflow-hidden" aria-hidden>
        <ArrowUpRight size={16} className="col-start-1 row-start-1 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-4 group-hover:translate-x-4" />
        <ArrowUpRight size={16} className="col-start-1 row-start-1 -translate-x-4 translate-y-4 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
      </span>
    </>
  )
  const el = to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {inner}
    </a>
  )
  return <Magnetic strength={0.18}>{el}</Magnetic>
}

export function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-line px-3 py-1 font-mono text-[11.5px] text-ink-2">{children}</span>
}

export function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

/** Counts a real figure up from zero once it scrolls into view. Non-integer strings
 *  (e.g. "4.29 → 1.70", "£518k") are shown as-is. Final text is always the exact value. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const target = /^[\d,]+$/.test(value) ? Number(value.replace(/,/g, '')) : null
  const [shown, setShown] = useState(target === null || reduce ? value : '0')
  useEffect(() => {
    if (!inView || target === null || reduce) return
    const c = animate(0, target, { duration: 1.6, ease: EASE, onUpdate: (v) => setShown(Math.round(v).toLocaleString('en-US')) })
    return () => c.stop()
  }, [inView, target, reduce])
  return (
    <span ref={ref} aria-label={value}>
      {shown}
    </span>
  )
}