import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/** Plays the 984 or 983 story as the visitor scrolls. CSS holds the stage in place, so nothing here changes the page height. */
export function startScene(section: HTMLElement): void {
  gsap.registerPlugin(ScrollTrigger)
  const pick = gsap.utils.selector(section)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const beat = (name: string) => pick(`[data-beat="${name}"]`)
    const slam = (name: string) => ({ from: { opacity: 0, scale: 1.7, yPercent: 24 }, targets: pick(`[data-beat="${name}"] [data-word]`) })
    const line = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35 },
    })

    // The label changes and only the last digit rolls: 984 becomes 983.
    line
      .to(pick('[data-python]'), { yPercent: -60, opacity: 0, duration: 0.35 }, 0.7)
      .to(pick('[data-four]'), { yPercent: 70, opacity: 0, rotate: 14, duration: 0.45, ease: 'power2.in' }, 0.7)
      .set(pick('.count > p:first-child'), { opacity: 0 }, 1.15)
      .set(pick('[data-sql]'), { opacity: 1 }, 1.15)
      .from(pick('[data-sql] .who'), { yPercent: 60, opacity: 0, duration: 0.4 }, 1.15)
      .from(pick('[data-three]'), { yPercent: -70, opacity: 0, rotate: -14, duration: 0.5, ease: 'back.out(1.8)' }, 1.15)
      .to(beat('count'), { opacity: 0, scale: 0.86, duration: 0.35, ease: 'power2.in' }, 2.3)

    const cancelled = slam('cancelled')
    line
      .set(beat('cancelled'), { visibility: 'visible' }, 2.6)
      .from(cancelled.targets, { ...cancelled.from, duration: 0.4, stagger: 0.16 }, 2.6)
      .to(beat('cancelled'), { opacity: 0, scale: 0.86, duration: 0.35, ease: 'power2.in' }, 4.3)

    const mine = slam('mine')
    line
      .set(beat('mine'), { visibility: 'visible' }, 4.6)
      .from(mine.targets, { ...mine.from, duration: 0.4, stagger: 0.14 }, 4.6)
      .from(pick('[data-me]'), { yPercent: 105, duration: 0.7, ease: 'back.out(1.2)' }, 4.9)
      .to(beat('mine'), { opacity: 0, scale: 0.92, duration: 0.35, ease: 'power2.in' }, 6.5)

    const twice = slam('twice')
    line
      .set(beat('twice'), { visibility: 'visible' }, 6.8)
      .from(twice.targets, { ...twice.from, duration: 0.4, stagger: 0.12 }, 6.8)
      .from(pick('[data-match]'), { opacity: 0, y: 40, duration: 0.4, stagger: 0.15 }, 7.7)
      .to({}, { duration: 0.6 })
  })
}
