import { Maximize2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Shot } from '../content'

/** Report pages: one large page, thumbnails to switch, and a full-size view. */
export function Gallery({ shots }: { shots: Shot[] }) {
  const [on, setOn] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const s = shots[on]
  return (
    <div>
      <button type="button" onClick={() => dialog.current?.showModal()} className="group relative block w-full text-left">
        <img src={s.src} alt={`Power BI report page. ${s.caption}`} width={1600} height={900} loading="lazy" className="shot bg-white ring-1 ring-night/15" />
        <span className="absolute right-3 bottom-3 flex min-h-11 items-center gap-2 rounded-full bg-night px-4 text-[0.95rem] font-semibold text-ivory transition-colors duration-200 group-hover:bg-orange group-hover:text-night md:right-5 md:bottom-5">
          <Maximize2 size={16} aria-hidden /> Full size
        </span>
      </button>
      <p className="mt-4" aria-live="polite">
        {s.caption}
      </p>
      <ul className="mt-5 flex gap-3 overflow-x-auto p-1 pb-3">
        {shots.map((x, i) => (
          <li key={x.src} className="w-32 shrink-0 md:w-auto md:flex-1">
            <button
              type="button"
              onClick={() => setOn(i)}
              aria-pressed={i === on}
              aria-label={`Show page ${i + 1}: ${x.caption}`}
              className={'block w-full overflow-hidden rounded-xl ring-2 transition-[box-shadow,opacity] duration-300 ' + (i === on ? 'ring-orange' : 'opacity-65 ring-night/15 hover:opacity-100')}
            >
              <img src={x.src} alt="" width={1600} height={900} loading="lazy" className="block w-full" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={s.caption}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setOn((o) => (o + 1) % shots.length)
          if (e.key === 'ArrowLeft') setOn((o) => (o - 1 + shots.length) % shots.length)
        }}
        className="m-auto max-h-none w-[min(96vw,100rem)] max-w-none bg-transparent text-ivory backdrop:bg-night/95"
      >
        <div className="mb-3 flex items-center justify-between gap-4">
          <p>
            {s.caption}
            <span className="ml-2 text-mist max-md:hidden">Arrow keys change the page.</span>
          </p>
          <button type="button" onClick={() => dialog.current?.close()} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-ivory px-4 font-semibold text-night">
            <X size={18} aria-hidden /> Close
          </button>
        </div>
        <div className="max-h-[84vh] overflow-auto rounded-xl bg-white">
          <img src={s.src} alt={`Power BI report page. ${s.caption}`} className="w-full max-w-none min-w-[860px]" />
        </div>
      </dialog>
    </div>
  )
}
