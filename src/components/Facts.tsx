import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function Facts() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-stat', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.about-stat-row', start: 'top 90%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="facts" ref={root}>
      <div className="about-stat-row">
        <div className="about-stat"><strong>B.Tech <em>AI</em></strong><span>AI & Data Science · SVCE</span></div>
        <div className="about-stat"><strong>20<em>27</em></strong><span>Graduating</span></div>
        <div className="about-stat"><strong>3<em>+</em></strong><span>Internships</span></div>
      </div>
    </section>
  )
}
