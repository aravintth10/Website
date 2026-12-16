import { CERTS } from '../data'
import { IconArrow } from '../icons'

export default function Certs() {
  return (
    <section className="certs">
      <p className="eyebrow mono">( 06 ) Certifications</p>
      <ul>
        {CERTS.map((c) => (
          <li key={c.file}>
            <a href={`/certificates/${c.file}`} target="_blank" rel="noreferrer"><span>{c.name}</span><IconArrow /></a>
          </li>
        ))}
      </ul>
    </section>
  )
}
