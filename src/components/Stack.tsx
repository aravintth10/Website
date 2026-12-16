import { STACK_A, STACK_B } from '../data'

const Row = ({ items, rev }: { items: string[]; rev?: boolean }) => (
  <div className={'marquee' + (rev ? ' rev' : '')}>
    <div className="track">
      {[...items, ...items, ...items, ...items].map((t, i) => (<span key={i}>{t}<i>✦</i></span>))}
    </div>
  </div>
)

export default function Stack() {
  return (
    <section className="stack" id="stack">
      <p className="eyebrow mono">( 04 ) Stack</p>
      <Row items={STACK_A} />
      <Row items={STACK_B} rev />
    </section>
  )
}
