import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { PROFILE } from '../data'
import { IconNfc, IconSave, IconArrow } from '../icons'

function TiltCard() {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 140, damping: 16 }), sy = useSpring(y, { stiffness: 140, damping: 16 })
  const rY = useTransform(sx, [-0.5, 0.5], [-16, 16]), rX = useTransform(sy, [-0.5, 0.5], [16, -16])
  const gl = useTransform(sx, [-0.5, 0.5], ['20%', '80%'])

  useEffect(() => {
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      x.set(Math.max(-0.5, Math.min(0.5, e.gamma / 60)))
      y.set(Math.max(-0.5, Math.min(0.5, (e.beta - 50) / 60)))
    }
    window.addEventListener('deviceorientation', onTilt)
    return () => window.removeEventListener('deviceorientation', onTilt)
  }, [x, y])

  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { x.set(0); y.set(0) }

  return (
    <div className="card3d" onPointerMove={move} onPointerLeave={leave} ref={ref}>
      <motion.div className="idcard" style={{ rotateX: rX, rotateY: rY }}>
        <motion.span className="sheen" style={{ backgroundPositionX: gl }} />
        <div className="idcard-top"><IconNfc /><span className="mono">TAP · SHARE · CONNECT</span></div>
        <img src="/favicon.png" alt="" className="idcard-logo" width={76} height={76} />
        <div className="idcard-bot">
          <strong>{PROFILE.name}</strong>
          <span className="mono">{PROFILE.role} · {PROFILE.site}</span>
        </div>
      </motion.div>
    </div>
  )
}

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.c-line span', { yPercent: 110, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.c-title', start: 'top 85%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="contact" id="contact" ref={root}>
      <p className="eyebrow mono">( 07 ) Contact</p>
      <h2 className="c-title">
        <span className="c-line"><span>Let's build</span></span>
        <span className="c-line"><span><em>something</em></span></span>
        <span className="c-line"><span>good.</span></span>
      </h2>
      <div className="nfc-hint">
        <IconNfc />
        <p><strong>NFC Card</strong>Tap the physical card to open this portfolio instantly.</p>
      </div>
      <TiltCard />
      <div className="c-actions">
        <a className="btn solid big" href={`mailto:${PROFILE.email}`}>{PROFILE.email}<IconArrow /></a>
        <a className="btn ghost big" href="/aravintth.vcf" download><IconSave />Save to contacts</a>
        <div className="c-links mono">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={PROFILE.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={`tel:${PROFILE.phone}`}>Call</a>
        </div>
      </div>
      <footer className="foot mono"><span>© 2026 Aravintth T</span><span>Chennai, IN</span></footer>
    </section>
  )
}
