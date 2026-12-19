import { useEffect, useRef, useState } from 'react'
import { CERTS } from '../data'
import { IconClose } from '../icons'
import Modal from './Modal'

// Full screen certificate. Tap it to zoom in; arrows, swipe or thumbnails to move on.
export default function CertViewer({ start, onClose }: { start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const [zoom, setZoom] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const thumbs = useRef<HTMLDivElement>(null)
  const touchX = useRef<number | null>(null)
  const c = CERTS[i]
  const show = (n: number) => { setZoom(false); setI((n + CERTS.length) % CERTS.length) }

  useEffect(() => {
    thumbs.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [i])
  useEffect(() => {
    const el = stage.current
    if (zoom && el) el.scrollTo((el.scrollWidth - el.clientWidth) / 2, (el.scrollHeight - el.clientHeight) / 2)
  }, [zoom])

  return (
    <Modal className="cert-view" label="Certificates" onClose={onClose}
      onKeyDown={e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1) }}>
      {close => (
        <div className="cv">
          <header className="cv-top">
            <div aria-live="polite"><strong>{c.name}</strong><span className="mono">{c.by} · {c.when} · {i + 1} of {CERTS.length}</span></div>
            <a className="cv-pdf" href={`/certificates/${c.file}.pdf`} target="_blank" rel="noreferrer">PDF ↗</a>
            <button type="button" className="cv-btn" onClick={close} aria-label="Close"><IconClose /></button>
          </header>

          <div className={'cv-stage' + (zoom ? ' zoom' : '')} ref={stage} data-lenis-prevent
            onTouchStart={e => { touchX.current = e.touches.length === 1 && !zoom ? e.touches[0].clientX : null }}
            onTouchEnd={e => {
              if (touchX.current === null) return
              const dx = e.changedTouches[0].clientX - touchX.current
              touchX.current = null
              if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1))
            }}>
            <button type="button" className="cv-sheet" onClick={() => setZoom(!zoom)} aria-label={zoom ? 'Zoom out' : 'Zoom in'}>
              <img key={c.file} src={`/img/certs/${c.file}.webp`} alt={`${c.name} certificate, ${c.by}, ${c.when}`} draggable={false} />
            </button>
          </div>

          <footer className="cv-bar">
            <button type="button" className="cv-btn" onClick={() => show(i - 1)} aria-label="Previous certificate">←</button>
            <div className="cv-thumbs" ref={thumbs} data-lenis-prevent>
              {CERTS.map((t, n) => (
                <button type="button" key={t.file} className={n === i ? 'on' : ''} onClick={() => show(n)} aria-label={t.name} aria-current={n === i}>
                  <img src={`/img/certs/${t.file}-s.webp`} alt="" />
                </button>
              ))}
            </div>
            <button type="button" className="cv-btn" onClick={() => show(i + 1)} aria-label="Next certificate">→</button>
          </footer>
        </div>
      )}
    </Modal>
  )
}
