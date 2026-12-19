import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { EXPERIENCE, type Job } from '../data'
import { IconArrow, IconClose } from '../icons'
import Modal from './Modal'
import JobPhotos from './JobPhotos'

function Folder({ job, onClose }: { job: Job; onClose: () => void }) {
  return (
    <Modal className={`folder t-${job.tint}`} label={`${job.company}: what I did`} onClose={onClose}>
      {close => (
        <>
          <span className="folder-tab mono">{job.when}</span>
          <div className="folder-body" data-lenis-prevent>
            <button type="button" className="sheet-x" onClick={close} aria-label="Close"><IconClose /></button>
            <h3>{job.company}</h3>
            <p className="xp-role">{job.role} · {job.place}</p>
            <ul>{job.folder!.details.map(d => <li key={d}>{d}</li>)}</ul>
            <JobPhotos photos={job.folder!.photos} note={job.folder!.note} />
          </div>
        </>
      )}
    </Modal>
  )
}

export default function Experience({ onWork }: { onWork: () => void }) {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<Job | null>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.xp')
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return
        gsap.to(c, { scale: 0.93, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } })
      })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="work" id="work" ref={root}>
      <p className="eyebrow mono">( 02 ) Experience</p>
      <h2 className="h2">Where I've<br />been <em>building</em></h2>
      <div className="xp-stack">
        {EXPERIENCE.map((x, i) => (
          <article className={`xp t-${x.tint}${x.folder ? ' xp-folder' : ''}`} key={x.company} style={{ top: `calc(var(--bar) + ${i * 14}px)` }}>
            <div className="xp-head">
              {x.when === 'Now'
                ? <span className="xp-now"><span className="xp-now-dot" />Currently here</span>
                : <span className="mono">{x.when}</span>
              }
              <span className="mono">{x.place}</span>
            </div>
            <h3>{x.company}</h3>
            <p className="xp-role">{x.role}</p>
            <ul>{x.points.map((p) => (<li key={p}>{p}</li>))}</ul>
            {x.folder && <button type="button" className="xp-open" onClick={() => setOpen(x)} aria-label={`Open the ${x.company} folder`}>Open folder <span aria-hidden="true">→</span></button>}
          </article>
        ))}
      </div>
      <button type="button" className="see-work" onClick={onWork}><span>See all my work</span><IconArrow /></button>
      {open && <Folder job={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
