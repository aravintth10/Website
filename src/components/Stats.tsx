import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { STATS } from '../data'

export default function Stats() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      root.current!.querySelectorAll<HTMLElement>('[data-n]').forEach((el) => {
        const end = Number(el.dataset.n); const o = { v: 0 }
        gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-IN') }, scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
      })
      gsap.from('.stat', { y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.stats-grid', start: 'top 85%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="stats" ref={root}>
      <div className="stats-grid">
        {STATS.map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat-n"><span data-n={s.n}>0</span><b>{s.suffix}</b></div>
            <p>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
