import { BADGES } from '../data'

// Just the artwork: Credly's own embed always comes in a white frame. Each links to its verified page.
export default function Badges() {
  return (
    <section className="badges" id="badges">
      <p className="eyebrow mono">( 03 ) Badges</p>
      <h2 className="h2">Earned,<br />and <em>verified</em></h2>
      <ul className="badge-row">
        {BADGES.map((b) => (
          <li key={b.id}>
            <a href={`https://www.credly.com/badges/${b.id}`} target="_blank" rel="noreferrer">
              <img src={b.img} alt={`${b.name}, verify on Credly`} loading="lazy" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
