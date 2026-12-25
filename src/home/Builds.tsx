import { ArrowUpRight } from 'lucide-react'

const G = 'https://github.com/Aniruddha-Bane/'
const BUILDS = [
  { name: 'Pocket Trip', what: 'A travel planner app for iOS and Android', tech: 'TypeScript, Expo, React Native', href: 'https://aniruddha-bane.github.io/pocket-trip/' },
  { name: 'MotionX', what: 'A public transport dashboard', tech: 'TypeScript', href: G + 'MotionX' },
  { name: 'Banking system', what: 'A command-line bank built with object-oriented code', tech: 'Java', href: G + 'banking-system-java' },
  { name: 'Library manager', what: 'A console library management system', tech: 'Java', href: G + 'library-management-system-java' },
]

export function Builds() {
  return (
    <section className="bg-night pt-24 md:pt-36" aria-labelledby="builds">
      <div className="wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
          <h2 id="builds" className="h-block">
            I build software too
          </h2>
          <p className="quiet">Apps and Java programs from my GitHub, separate from the data projects.</p>
        </div>
        <ul className="mt-8 md:mt-12">
          {BUILDS.map((b) => (
            <li key={b.name}>
              <a href={b.href} target="_blank" rel="noreferrer" className="build group">
                <span className="build-name">
                  {b.name}
                  <ArrowUpRight aria-hidden strokeWidth={2.6} className="inline-block size-[0.62em] align-[0.02em] text-orange transition-transform duration-500 ease-settle group-hover:translate-x-[0.12em] group-hover:-translate-y-[0.12em]" />
                </span>
                <span className="quiet">
                  {b.what}. {b.tech}.
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
