import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { PROJECTS } from '../data'
import { IconArrow } from '../icons'

export default function Projects({ onWork }: { onWork: () => void }) {
  const root = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = rail.current!
    const onScroll = () => {
      const p = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)
      if (bar.current) bar.current.style.transform = `scaleX(${0.2 + p * 0.8})`
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    const ctx = gsap.context(() => {
      gsap.from('.proj', { x: 80, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
    }, root)
    return () => { el.removeEventListener('scroll', onScroll); ctx.revert() }
  }, [])

  return (
    <section className="projects" id="projects" ref={root}>
      <p className="eyebrow mono">( 03 ) Projects</p>
      <h2 className="h2">Things I<br /><em>made</em> work</h2>
      <div className="rail" ref={rail}>
        {PROJECTS.map((p) => (
          <article className="proj" key={p.name}>
            {p.no === '01' && <span className="proj-feat">✦ Featured</span>}
            <span className="proj-no mono">{p.no}</span>
            <h3>{p.name}</h3>
            <p className="proj-sub mono">{p.sub}</p>
            <p>{p.text}</p>
            <div className="tags">{p.tags.map((t) => (<span key={t}>{t}</span>))}</div>
          </article>
        ))}
        <button className="proj proj-more" onClick={onWork}>
          <span>See all work</span><IconArrow />
        </button>
      </div>
      <div className="progress"><span ref={bar} /></div>
      <p className="swipe mono">Swipe →</p>
    </section>
  )
}
