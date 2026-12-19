import { useState } from 'react'
import { CERTS } from '../data'
import { IconArrow } from '../icons'
import CertViewer from './CertViewer'

export default function Certs() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section className="certs" id="certs">
      <p className="eyebrow mono">( 06 ) Certifications</p>
      <h2 className="h2">Proof on<br /><em>paper</em></h2>
      <ul className="cert-grid">
        {CERTS.map((c, i) => (
          <li key={c.file}>
            <button type="button" className="cert-card" onClick={() => setOpen(i)}>
              <span className="cert-pic"><img src={`/img/certs/${c.file}-s.webp`} alt="" loading="lazy" /></span>
              <strong>{c.name}</strong>
              <span className="mono">{c.by} · {c.when}</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" className="cert-card cert-all" onClick={() => setOpen(0)}>
            <strong>View all {CERTS.length} in full</strong><IconArrow />
          </button>
        </li>
      </ul>
      {open !== null && <CertViewer start={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
