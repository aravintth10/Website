import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { PROFILE } from '../data'

export default function Hero({ ready, onWork }: { ready: boolean; onWork: () => void }) {
  const root = useRef<HTMLElement>(null)

  // pointer / tilt parallax for the cutout
  const mx = useMotionValue(0), my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 90, damping: 14 }), sy = useSpring(my, { stiffness: 90, damping: 14 })
  const px = useTransform(sx, (v) => v * 18), py = useTransform(sy, (v) => v * 12)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2)
      my.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      mx.set(Math.max(-1, Math.min(1, e.gamma / 30)))
      my.set(Math.max(-1, Math.min(1, (e.beta - 50) / 30)))
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('deviceorientation', onTilt)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('deviceorientation', onTilt) }
  }, [mx, my])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.h-char', { yPercent: 115, rotate: 6, stagger: 0.035, duration: 1.1 })
        .from('.h-circle', { scale: 0, duration: 1.2, ease: 'elastic.out(1,0.6)' }, 0.1)
        .from('.h-cut', { y: 120, opacity: 0, duration: 1.1 }, 0.25)
        .from('.h-fade', { y: 24, opacity: 0, stagger: 0.08, duration: 0.8 }, 0.55)

      gsap.to('.h-cut-wrap', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.h-name', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [ready])

  const chars = PROFILE.first.split('')

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-top h-fade">
        <span className="mono dim">Taurus</span>
      </div>

      <div className="h-name-wrap">
        <span className="h-cursive h-fade">Hi, I am</span>
        <h1 className="h-name" aria-label={PROFILE.first}>
          {chars.map((c, i) => (<span className="h-mask" key={i}><span className="h-char">{c}</span></span>))}
        </h1>
      </div>

      <div className="h-stage">
        <div className="h-circle" />
        <span className="h-surname">Thiyagarajan</span>
        <motion.div className="h-cut-wrap" style={{ x: px, y: py }}>
          <img className="h-cut" src="/img/logo.webp" alt="Aravintth" width={900} height={900} />
        </motion.div>
      </div>

      <div className="hero-bottom">
        <p className="h-fade lead"> Got an idea? can't sketch it, build it and ship it. You're looking at the right person.</p>
        <div className="h-fade cta-row">
          <button className="btn solid" onClick={onWork}>See my work</button>
          <a className="btn ghost" href="/Aravintth_Resume.pdf" target="_blank" rel="noreferrer">Resume</a>
        </div>
      </div>
      <div className="scroll-hint mono h-fade">Scroll ↓</div>
    </section>
  )
}
