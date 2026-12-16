import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { EXPERIENCE } from '../data'

export default function Experience() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.xp')
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return
        gsap.to(c, { scale: 0.93, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } })
      })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="work" id="work" ref={root}>
      <p className="eyebrow mono">( 02 ) Experience</p>
      <h2 className="h2">Where I've<br />been <em>building</em></h2>
      <div className="xp-stack">
        {EXPERIENCE.map((x, i) => (
          <article className={`xp t-${x.tint}`} key={x.company} style={{ top: `calc(var(--bar) + ${i * 14}px)` }}>
            <div className="xp-head">
              {x.when === 'Now'
                ? <span className="xp-now"><span className="xp-now-dot" />Currently here</span>
                : <span className="mono">{x.when}</span>
              }
              <span className="mono">{x.place}</span>
            </div>
            <h3>{x.company}</h3>
            <p className="xp-role">{x.role}</p>
            <ul>{x.points.map((p) => (<li key={p}>{p}</li>))}</ul>
          </article>
        ))}
      </div>
    </section>
  )
}
