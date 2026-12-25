import { Btn } from './bits'
import { usePageMeta } from './usePageMeta'

export function NotFound({ crashed = false }: { crashed?: boolean }) {
  usePageMeta('Page not found | Aniruddha Bane')
  return (
    <main id="main" className="wrap flex min-h-svh flex-col items-start justify-center gap-6 py-32">
      <h1 className="h-section max-w-[14ch]">{crashed ? 'Something broke on this page.' : 'No record matches that address.'}</h1>
      <p className="lede quiet max-w-xl">
        {crashed ? 'Reloading usually fixes it. If not, the home page still works.' : 'The link may be old or mistyped. Both case studies are on the home page.'}
      </p>
      <Btn href="/">Go to the home page</Btn>
    </main>
  )
}
