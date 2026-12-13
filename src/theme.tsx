import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export const THEMES = [
  { id: 'editorial', label: 'Editorial', note: 'Refero · paper & serif' },
  { id: 'midnight', label: 'Midnight', note: '21st.dev · dark product hero' },
  { id: 'bento', label: 'Bento', note: 'UI UX Pro Max · Swiss bento grid' },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

const Ctx = createContext<{ theme: ThemeId; setTheme: (t: ThemeId) => void }>({ theme: 'editorial', setTheme: () => {} })

function initial(): ThemeId {
  const q = new URLSearchParams(window.location.search).get('d')
  const ids = THEMES.map((t) => t.id) as string[]
  if (q && ids.includes(q)) return q as ThemeId
  const saved = localStorage.getItem('design')
  return saved && ids.includes(saved) ? (saved as ThemeId) : 'editorial'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const t = initial()
    if (t !== 'editorial') document.documentElement.dataset.theme = t // before first paint: no flash
    return t
  })
  useEffect(() => {
    if (theme === 'editorial') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = theme
    localStorage.setItem('design', theme)
  }, [theme])
  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)

/** Temporary preview control for comparing the three directions. */
export function DesignSwitcher() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4">
      <div className="flex items-center gap-1 rounded-full border border-line bg-card/90 p-1 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.35)] backdrop-blur-md">
        <span className="eyebrow hidden px-3 sm:inline">Design</span>
        {THEMES.map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            title={t.note}
            className={
              'rounded-full px-4 py-1.5 text-sm transition-colors ' + (theme === t.id ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink')
            }
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}
