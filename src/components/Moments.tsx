import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { MOMENTS } from '../data'
import { reduceMotion } from '../lib'
import Modal from './Modal'

const TOTAL = MOMENTS.length

// bento slots, found by file so new photos can be added to the album in any order
const at = (file: string) => MOMENTS.findIndex(m => m.src.endsWith('/' + file))
const [PORTRAIT, ACE, EXEC, LEADER, BOOKS, CAT, TINKER1, TINKER2, PLANTING, HELPER, MS, AWS, NCC] =
  ['portrait', 'ace', 'exec', 'leader', 'books', 'cat', 'tinker1', 'tinker2', 'planting', 'helper', 'microsoft', 'aws', 'ncc'].map(n => at(n + '.webp'))

// ─── Album: full screen viewer with previous / next ───────────────────────────
function Album({ start, onClose }: { start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const step = (d: number) => setI(n => (n + d + TOTAL) % TOTAL)
  const m = MOMENTS[i]
  return (
    <Modal className="album" label="Photo album" onClose={onClose}
      onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
      {close => (
        <figure className="album-card">
          <img key={m.src} src={m.src} alt={m.cap} />
          <figcaption aria-live="polite"><strong>{m.cap}</strong></figcaption>
          <div className="album-nav">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo">←</button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo">→</button>
          </div>
          <button type="button" className="album-x" onClick={close} aria-label="Close">✕</button>
        </figure>
      )}
    </Modal>
  )
}

// ─── Section ──────────────────────────────────────────────────────────────────
export default function Moments() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.mo-tile').forEach(t => gsap.from(t, {
        y: 50, scale: 0.94, opacity: 0, duration: 0.8, ease: 'back.out(1.4)',
        scrollTrigger: { trigger: t, start: 'top 92%' },
      }))
    }, root)
    return () => ctx.revert()
  }, [])

  const shot = (i: number, cls = '') => (
    <button type="button" className={`mo-shot ${cls}`} onClick={() => setOpen(i)} aria-label={`Open photo: ${MOMENTS[i].cap}`}>
      <img src={MOMENTS[i].src} alt="" loading="lazy" draggable={false} />
    </button>
  )
  const label = (i: number) => <span className="mo-label">{MOMENTS[i].cap}</span>
  const face = (i: number, tag: string) => (
    <div className="mo-face">
      {shot(i, 'mo-arch')}
      <h3>{MOMENTS[i].cap}</h3>
      <span className="mo-pill">{tag}</span>
    </div>
  )
  // text beside the photo on desktop, a label over it on phones
  const side = (i: number, tag: string, cls: string) => (
    <div className={`mo-tile mo-side ${cls}`}>
      <div className="mo-wide mo-side-text"><p className="mo-mono">{tag}</p><h3>{MOMENTS[i].cap}</h3></div>
      {shot(i)}
      <span className="mo-narrow">{label(i)}</span>
    </div>
  )

  return (
    <section className="moments" id="moments" ref={root}>
      <div className="mo-wrap">
        <div className="mo-grid">
          <div className="mo-tile mo-title">
            <p className="mo-mono">( 05 ) Moments</p>
            <h2>Off the clock</h2>
            <p className="mo-mono mo-wide">Real life, not the résumé</p>
          </div>

          <div className="mo-tile mo-leader mo-ms">{shot(MS)}{label(MS)}</div>
          <div className="mo-tile mo-leader mo-aws">{shot(AWS)}{label(AWS)}</div>
          {side(NCC, 'Uniform days', 'mo-ncc')}

          <div className="mo-tile mo-faces">
            <div className="mo-pair">{face(PORTRAIT, 'Portrait')}{face(EXEC, 'Stage')}</div>
          </div>

          {side(ACE, 'Stage', 'mo-ace')}

          <div className="mo-tile mo-shelf">
            <p className="mo-mono">Shelf life</p>
            {shot(BOOKS, 'mo-arch')}
            <h3>{MOMENTS[BOOKS].cap}</h3>
          </div>

          <div className="mo-tile mo-leader">{shot(LEADER)}{label(LEADER)}</div>

          <div className="mo-tile mo-little">
            <div className="mo-kids">{shot(TINKER1)}{shot(TINKER2)}</div>
            <h3>Little me</h3>
            <p className="mo-mono mo-wide">{MOMENTS[TINKER1].cap} · {MOMENTS[TINKER2].cap}</p>
            <p className="mo-mono mo-narrow">Early days</p>
          </div>

          {side(PLANTING, 'Giving back', 'mo-plant')}
          {side(HELPER, 'Helping out', 'mo-help')}

          <div className="mo-tile mo-leader mo-cat">{shot(CAT)}{label(CAT)}</div>

          <div className="mo-tile mo-album">
            <p className="mo-mono">All of it</p>
            <h3>See the full album</h3>
            <button type="button" className="mo-open" onClick={() => setOpen(0)}>Open it <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </div>
      {open !== null && <Album start={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
