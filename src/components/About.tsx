import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { PROFILE } from '../data'

export default function About() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.w', { opacity: 0.12 }, {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: '.about-text', start: 'top 80%', end: 'bottom 40%', scrub: true },
      })
      gsap.from('.about-img', { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.about-img', start: 'top 85%' } })
      gsap.from('.about-stat', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.about-stat-row', start: 'top 88%' } })
      gsap.from('.about-tags span', { y: 16, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out', scrollTrigger: { trigger: '.about-tags', start: 'top 90%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="about" id="about" ref={root}>
      <p className="eyebrow mono">( 01 ) About</p>
      <p className="about-text">
        {PROFILE.about.split(' ').map((w, i) => (<span className="w" key={i}>{w} </span>))}
      </p>
      <div className="about-stat-row">
        <div className="about-stat"><strong>B.Tech <em>AI</em></strong><span>AI & Data Science · SVCE</span></div>
        <div className="about-stat"><strong>20<em>27</em></strong><span>Graduating</span></div>
        <div className="about-stat"><strong>3<em>+</em></strong><span>Internships</span></div>
      </div>
      <div className="about-tags">
        {['Python','FastAPI','PostgreSQL','React','Docker','AWS','AI/ML','REST APIs'].map(t => (
          <span key={t} className={t === 'AI/ML' || t === 'FastAPI' ? 'burg' : ''}>{t}</span>
        ))}
      </div>
      <figure className="about-img">
        <img src="/img/portrait.webp" alt="Portrait of Aravintth" loading="lazy" width={900} height={900} />
        <figcaption className="mono">B.Tech AI & Data Science · SVCE · 2023–27</figcaption>
      </figure>
    </section>
  )
}
