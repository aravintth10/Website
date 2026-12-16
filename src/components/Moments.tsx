import { useState } from 'react'
import { AnimatePresence, motion, PanInfo } from 'framer-motion'
import { MOMENTS } from '../data'

export default function Moments() {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const n = MOMENTS.length
  const at = (k: number) => MOMENTS[(i + k) % n]

  const next = (d: number) => { setDir(d); setI((v) => (v + 1) % n) }
  const onEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) next(info.offset.x > 0 ? 1 : -1)
  }

  return (
    <section className="moments" id="moments">
      <p className="eyebrow mono">( 05 ) Moments</p>
      <h2 className="h2">Off the <em>clock</em></h2>
      <div className="deck">
        {[2, 1].map((k) => (
          <div className="card back" key={(i + k) % n} style={{ transform: `translateY(${k * 14}px) scale(${1 - k * 0.05}) rotate(${k % 2 ? 3 : -3}deg)` }}>
            <img src={at(k).src} alt="" loading="lazy" />
          </div>
        ))}
        <AnimatePresence custom={dir} mode="popLayout">
          <motion.div
            key={i} className="card top" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9} onDragEnd={onEnd}
            custom={dir}
            variants={{
              enter: { scale: 0.92, y: 20, opacity: 0 },
              center: { scale: 1, y: 0, opacity: 1, x: 0, rotate: 0 },
              exit: (d: number) => ({ x: d * 420, rotate: d * 18, opacity: 0, transition: { duration: 0.45 } }),
            }}
            initial="enter" animate="center" exit="exit"
            whileDrag={{ rotate: 4 }}
          >
            <img src={at(0).src} alt={at(0).cap} draggable={false} />
            <span className="cap mono">{at(0).cap}</span>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="deck-ctl mono">
        <button onClick={() => next(-1)} aria-label="Previous">←</button>
        <span>{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        <button onClick={() => next(1)} aria-label="Next">→</button>
      </div>
    </section>
  )
}
