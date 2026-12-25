import { usePageMeta } from '../ui/usePageMeta'
import { About } from './About'
import { Builds } from './Builds'
import { Closing } from './Closing'
import { Ledger } from './Ledger'
import { Story } from './Story'
import { Toolkit } from './Toolkit'
import { Work } from './Work'

export function Home() {
  usePageMeta(
    'Aniruddha Bane | Data Analyst Portfolio: SQL, Python, Power BI',
    'Aniruddha Bane turns complex data into clear decisions. Two complete data analysis projects on real public data with SQL, Python, Excel and Power BI.',
  )
  return (
    <>
      <main id="main" tabIndex={-1} className="outline-none">
        <Story />
        <Work />
        <Ledger />
        <About />
        <Toolkit />
        <Builds />
      </main>
      <Closing />
    </>
  )
}
