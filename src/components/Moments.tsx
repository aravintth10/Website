import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOMENTS } from '../data'

const FRAMES: { rot: number; size: 'tall' | 'wide' | 'sq'; label: 'tl' | 'br' | 'bl' | 'tr' }[] = [
  { rot: -2.4, size: 'tall', label: 'bl' },
  { rot:  1.8, size: 'sq',   label: 'tr' },
  { rot: -1.1, size: 'wide', label: 'br' },
  { rot:  2.6, size: 'tall', label: 'tl' },
  { rot: -0.8, size: 'sq',   label: 'bl' },
  { rot:  1.4, size: 'wide', label: 'tr' },
  { rot: -2.1, size: 'tall', label: 'br' },
  { rot:  0.9, size: 'sq',   label: 'tl' },
  { rot: -1.7, size: 'wide', label: 'bl' },
]

export default function Moments() {
  const root   = useRef<HTMLElement>(null)
  const strip  = useRef<HTMLDivElement>(null)
  const [open, setOpen]     = useState<null | typeof MOMENTS[0]>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const section = root.current
    const el      = strip.current
    if (!section || !el) return

    const items = el.querySelectorAll<HTMLElement>('.zine-frame')

    // reset to natural position first so scrollWidth is accurate
    gsap.set(items, { clearProps: 'all' })

    // measure after a frame so layout is settled
    const raf = requestAnimationFrame(() => {
      const vw = window.innerWidth
      const totalScroll = Math.max(0, el.scrollWidth - vw)

      // drop-in starting state
      gsap.set(items, {
        y: -100, opacity: 0,
        rotation: (i: number) => FRAMES[i % FRAMES.length].rot - 6,
      })

      const dropIn = gsap.to(items, {
        y: 0, opacity: 1,
        rotation: (i: number) => FRAMES[i % FRAMES.length].rot,
        duration: 0.65,
        ease: 'power3.out',
        stagger: 0.08,
        paused: true,
      })

      let entered = false

      const pin = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${totalScroll + vw * 0.3}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onEnter: () => {
          if (!entered) { entered = true; dropIn.play() }
        },
        onLeaveBack: () => {
          entered = false
          dropIn.reverse()
          setActive(0)
        },
        onUpdate: (self) => {
          const x = -self.progress * totalScroll
          gsap.set(el, { x })
          setActive(Math.min(
            MOMENTS.length - 1,
            Math.round(self.progress * (MOMENTS.length - 1))
          ))
        },
      })

      const onResize = () => {
        pin.kill()
        gsap.set(el, { x: 0 })
        gsap.set(items, { clearProps: 'all' })
      }
      window.addEventListener('resize', onResize, { once: true })

      return () => { pin.kill(); dropIn.kill() }
    })

    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className="moments" id="moments" ref={root}>
      <div className="zine-header">
        <p className="eyebrow mono">( 05 ) Moments</p>
        <div className="zine-title-row">
          <h2 className="h2">Off the <em>clock</em></h2>
          <span className="zine-counter mono">
            {String(active + 1).padStart(2, '0')} / {String(MOMENTS.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="zine-viewport">
        <div className="zine-strip" ref={strip}>
          {MOMENTS.map((m, i) => {
            const f = FRAMES[i % FRAMES.length]
            return (
              <button
                key={m.src}
                className={`zine-frame zine-${f.size}`}
                style={{ '--rot': `${f.rot}deg` } as React.CSSProperties}
                onClick={() => setOpen(m)}
                aria-label={m.cap}
              >
                <span className="zine-grain" aria-hidden="true" />
                <span className="zine-fold"  aria-hidden="true" />
                <img src={m.src} alt={m.cap} loading="lazy" draggable={false} />
                <span className={`zine-stamp zine-stamp-${f.label} mono`}>{m.cap}</span>
                <span className="zine-num mono">{String(i + 1).padStart(2, '0')}</span>
              </button>
            )
          })}
          <div className="zine-end" aria-hidden="true" />
        </div>
      </div>

      <p className="zine-hint mono" aria-hidden="true">scroll to browse ——→</p>

      {open && (
        <div className="zine-lb" onClick={() => setOpen(null)}>
          <figure className="zine-lb-fig" onClick={e => e.stopPropagation()}>
            <img src={open.src} alt={open.cap} />
            <figcaption className="mono">{open.cap}</figcaption>
            <button className="zine-lb-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          </figure>
        </div>
      )}
    </section>
  )
}
