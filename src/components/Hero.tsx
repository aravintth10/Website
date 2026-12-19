import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { PROFILE } from '../data'

const TECH = ['python', 'react', 'fastapi', 'typescript', 'postgresql', 'docker', 'aws', 'mongodb', 'nodejs', 'git']
const POOL = 7, SPARKS = 40

export default function Hero({ ready }: { ready: boolean }) {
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

      // Fruit-Ninja shield: tech logos are lobbed in from the sides, the shield slices them in two.
      // The cursor is a blade too. Everything is in px relative to the stage centre.
      const hero = root.current!
      const stage = hero.querySelector<HTMLElement>('.h-stage')!
      const blade = hero.querySelector<HTMLCanvasElement>('.h-blade')!
      const bctx = blade.getContext('2d')!
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const G = 1500
      type Half = { el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; vr: number }
      const fruits = gsap.utils.toArray<HTMLElement>('.h-chip').map((el) => {
        const halves = [...el.querySelectorAll<HTMLElement>('.h-half')]
        return { el, imgs: [...el.querySelectorAll('img')] as HTMLImageElement[], slash: el.querySelector('.h-slash') as HTMLElement,
          logos: [...el.querySelectorAll<HTMLElement>('.h-logo')], h: halves.map((e) => ({ el: e, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 })) as Half[],
          state: 0, cut: 0, age: 0 }
      })
      const sparks = gsap.utils.toArray<HTMLElement>('.h-spark').map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1 }))
      let R = 0, cx = 0, cy = 0, Wh = 0, nextAt = 0, clock = 0, sp = 0
      const measure = () => {
        const sr = stage.getBoundingClientRect(), hr = hero.getBoundingClientRect()
        R = sr.width * 0.54; cx = sr.left + sr.width / 2 - hr.left; cy = sr.top + sr.height / 2 - hr.top; Wh = hr.width
        blade.width = hr.width; blade.height = hr.height
      }
      measure(); window.addEventListener('resize', measure)

      const launch = () => {
        const f = fruits.find((q) => q.state === 0); if (!f) return
        const side = Math.random() < 0.5 ? -1 : 1
        const x0 = side * (Wh / 2 + 50), y0 = (Math.random() * 1.3 - 0.1) * R
        const phi = (side < 0 ? Math.PI : 0) + side * -1 * (Math.random() * 1.5 - 0.75) * -1
        const xt = Math.cos(phi) * R, yt = Math.sin(phi) * R
        const T = 1.05 + Math.random() * 0.5
        const vx = (xt - x0) / T, vy = (yt - y0 - 0.5 * G * T * T) / T
        const name = TECH[Math.floor(Math.random() * TECH.length)]
        f.cut = (Math.random() - 0.5) * 1.8; f.state = 1; f.age = 0
        f.imgs.forEach((im) => { im.src = `/stack/${name}.svg` })
        f.logos.forEach((l) => { l.style.transform = `rotate(${-f.cut}rad)` })
        const vr = (Math.random() - 0.5) * 9
        f.h.forEach((h) => { Object.assign(h, { x: x0, y: y0, vx, vy, r: 0, vr }); h.el.style.opacity = '1' })
        f.el.style.opacity = '1'; f.slash.style.opacity = '0'
      }

      const slice = (f: (typeof fruits)[number], ang: number) => {
        if (f.state !== 1) return
        f.state = 2; f.age = 0
        f.cut = ang - f.h[0].r // cut line along the swipe/impact direction, in the fruit's own frame
        f.logos.forEach((l) => { l.style.transform = `rotate(${-f.cut}rad)` })
        const th = f.h[0].r + f.cut
        const ux = Math.sin(th), uy = -Math.cos(th)
        f.h[0].vx += ux * 190; f.h[0].vy += uy * 190 - 90; f.h[0].vr -= 3
        f.h[1].vx -= ux * 190; f.h[1].vy -= uy * 190 - 90; f.h[1].vr += 3
        const x = f.h[0].x, y = f.h[0].y
        gsap.set(f.slash, { x, y, rotation: (th * 180) / Math.PI })
        gsap.fromTo(f.slash, { scaleX: 0.1, opacity: 1 }, { scaleX: 1.2, opacity: 0, duration: 0.45, ease: 'expo.out' })
        let n = 0
        for (const s of sparks) {
          if (s.life > 0) continue
          const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 380
          Object.assign(s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.55 + Math.random() * 0.4, max: 0 })
          s.max = s.life
          s.el.style.background = ['#ffd27a', '#ff6a3d', '#f3eee4', '#d9a441'][n % 4]
          if (++n >= 12) break
        }
        gsap.fromTo('.h-circle', { scale: 1.05 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,0.35)', overwrite: 'auto' })
        gsap.fromTo('.h-dome', { opacity: 1 }, { opacity: 0.6, duration: 0.5 })
      }

      // cursor blade
      const trail: { x: number; y: number; t: number }[] = []
      let last: { x: number; y: number } | null = null
      const onMove = (e: PointerEvent) => {
        const hr = hero.getBoundingClientRect()
        if (e.clientY < hr.top || e.clientY > hr.bottom) { last = null; return }
        const px = e.clientX - hr.left, py = e.clientY - hr.top
        trail.push({ x: px, y: py, t: performance.now() })
        if (last) {
          const ax = last.x - cx, ay = last.y - cy, bx = px - cx, by = py - cy, dx = bx - ax, dy = by - ay
          const L2 = dx * dx + dy * dy || 1
          for (const f of fruits) {
            if (f.state !== 1) continue
            const t = Math.max(0, Math.min(1, ((f.h[0].x - ax) * dx + (f.h[0].y - ay) * dy) / L2))
            if (Math.hypot(ax + dx * t - f.h[0].x, ay + dy * t - f.h[0].y) < 34 && Math.hypot(dx, dy) > 4) slice(f, Math.atan2(dy, dx))
          }
        }
        last = { x: px, y: py }
      }
      window.addEventListener('pointermove', onMove)

      const tick = (_t: number, dtMs: number) => {
        const dt = Math.min(0.05, dtMs / 1000); clock += dt
        if (!still && clock > nextAt && clock > 1.1) { launch(); nextAt = clock + 0.55 + Math.random() * 0.55 }
        for (const f of fruits) {
          if (f.state === 0) continue
          f.age += dt
          for (const h of f.h) {
            h.vy += G * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt
            h.el.style.transform = `translate(${h.x}px,${h.y}px) rotate(${h.r + f.cut}rad)`
          }
          if (f.state === 1) {
            const d = Math.hypot(f.h[0].x, f.h[0].y)
            if (d < R && f.age > 0.25) slice(f, Math.atan2(f.h[0].vy, f.h[0].vx) + Math.PI / 2 + (Math.random() - 0.5) * 0.9)
            else if (f.h[0].y > R * 2.4) f.state = 0
          } else {
            const o = Math.max(0, 1 - Math.max(0, f.age - 0.5) / 0.5)
            f.h.forEach((h) => { h.el.style.opacity = String(o) })
            if (f.age > 1.05) { f.state = 0; f.el.style.opacity = '0' }
          }
        }
        for (const s of sparks) {
          if (s.life <= 0) continue
          s.life -= dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt
          s.el.style.transform = `translate(${s.x}px,${s.y}px) scale(${Math.max(0, s.life / s.max)})`
          s.el.style.opacity = s.life > 0 ? '1' : '0'
        }
        // blade trail
        bctx.clearRect(0, 0, blade.width, blade.height)
        const now = performance.now()
        while (trail.length && now - trail[0].t > 260) trail.shift()
        for (let i = 1; i < trail.length; i++) {
          const a = 1 - (now - trail[i].t) / 260
          bctx.strokeStyle = `rgba(255,236,190,${a})`; bctx.lineWidth = 1 + 5 * a; bctx.lineCap = 'round'
          bctx.shadowColor = 'rgba(255,140,60,.9)'; bctx.shadowBlur = 12
          bctx.beginPath(); bctx.moveTo(trail[i - 1].x, trail[i - 1].y); bctx.lineTo(trail[i].x, trail[i].y); bctx.stroke()
        }
        sp += dt
      }
      gsap.ticker.add(tick)
      return () => { gsap.ticker.remove(tick); window.removeEventListener('resize', measure); window.removeEventListener('pointermove', onMove) }
    }, root)
    return () => ctx.revert()
  }, [ready])
  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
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
        <div className="h-dome" />
        <div className="h-circle" />
        <div className="h-orbit">
          {Array.from({ length: POOL }, (_, i) => (
            <div className="h-chip" key={i}>
              <i className="h-slash" />
              {[0, 1].map((h) => (
                <span className={'h-half h' + h} key={h}><span className="h-logo"><img src="/stack/python.svg" alt="" width={40} height={40} draggable={false} /></span></span>
              ))}
            </div>
          ))}
          {Array.from({ length: SPARKS }, (_, i) => (<i className="h-spark" key={i} />))}
        </div>
        <motion.div className="h-cut-wrap" style={{ x: px, y: py }}>
          <img className="h-cut" src="/img/logo.webp" alt="Aravintth" width={900} height={900} />
        </motion.div>
      </div>

      <canvas className="h-blade" />

      <div className="hero-bottom">
        <p className="h-fade lead"> Got an idea? can't sketch it, build it and ship it. You're looking at the right person.</p>
        <div className="h-fade cta-row">
          <a className="btn solid" href="/Aravintth_Resume.pdf" target="_blank" rel="noreferrer">Resume</a>
        </div>
      </div>
      <div className="scroll-hint mono h-fade">Scroll ↓</div>
    </section>
  )
}
