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
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="about" id="about" ref={root}>
      <p className="eyebrow mono">( 01 ) About</p>
      <p className="about-text">
        {PROFILE.about.trim().split(' ').map((w, i) => (<span className="w" key={i}>{w} </span>))}
      </p>
    </section>
  )
}
