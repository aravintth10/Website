import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CERTS, WORK, WorkItem, PROFILE } from '../data'
import { lenis } from '../lib'
import { IconArrow, IconClose } from '../icons'
import JobPhotos from './JobPhotos'
import CertViewer from './CertViewer'

const TABS = [['experience', 'Experiences'], ['project', 'Projects'], ['cert', 'Certifications']] as const
type Tab = (typeof TABS)[number][0]
const LABEL: Record<WorkItem['kind'], string> = { experience: 'Experience', project: 'Project', cert: 'Certificate', moment: 'Moment' }

function Card({ it, i, full, onOpen }: { it: WorkItem; i: number; full: boolean; onOpen: (it: WorkItem) => void }) {
  const big = it.kind === 'experience' || it.kind === 'project'
  const cls = ['wc', it.kind, it.tint ? 't-' + it.tint : '', big ? 'span2' : '', full ? 'full' : ''].join(' ')
  return (
    <motion.article
      className={cls} style={{ borderRadius: 22 }}
      initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: Math.min(i * 0.04, 0.3) }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onOpen(it)}
      role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(it)}
    >
      {it.kind === 'moment' ? (
        <>
          <img src={it.src} alt={it.title} loading="lazy" />
          <span className="cap mono">{it.title}</span>
        </>
      ) : (
        <>
          <span className="wc-tab mono">{it.kind === 'cert' ? 'Certificate' : it.meta}</span>
          <h3>{it.title}</h3>
          <p className="wc-sub">{it.sub}</p>
          {(full || it.kind === 'project') && it.text && <p className="wc-text">{it.text}</p>}
          {it.kind === 'experience' && it.points && <p className="wc-text wc-clamp">{it.points[0]}</p>}
          {it.photos && <div className="wc-pics">{it.photos.map((ph) => (<img key={ph.src} src={ph.src} alt="" loading="lazy" draggable={false} />))}</div>}
          {it.tags && <div className="tags">{(full ? it.tags : it.tags.slice(0, 3)).map((t) => (<span key={t}>{t}</span>))}</div>}
          <span className="wc-go"><IconArrow /></span>
        </>
      )}
    </motion.article>
  )
}

function Sheet({ it, onClose }: { it: WorkItem; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); lenis?.stop()
    return () => { window.removeEventListener('keydown', k); lenis?.start() }
  }, [onClose])
  return (
    <>
      <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className={`sheet ${it.kind} ${it.tint ? 't-' + it.tint : ''}`} style={{ borderRadius: 26 }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.22, ease: 'easeOut' }} data-lenis-prevent>
        <button className="sheet-x" onClick={onClose} aria-label="Close"><IconClose /></button>
        {it.kind === 'moment' ? (
          <>
            <img src={it.src} alt={it.title} />
            <p className="mono sheet-cap">{it.title}</p>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <p className="mono">{LABEL[it.kind]} · {it.meta}</p>
            <h3>{it.title}</h3>
            <p className="wc-sub">{it.sub}</p>
            {it.text && <p className="sheet-text">{it.text}</p>}
            {it.points && <ul>{it.points.map((p) => (<li key={p}>{p}</li>))}</ul>}
            <JobPhotos photos={it.photos} note={it.note} />
            {it.tags && <div className="tags big">{it.tags.map((t) => (<span key={t}>{t}</span>))}</div>}
          </motion.div>
        )}
      </motion.div>
    </>
  )
}

export default function Work({ onBack }: { onBack: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab | null>(null)   // null = every category
  const [active, setActive] = useState<WorkItem | null>(null)
  const groups = useMemo(() => TABS.filter(([k]) => !tab || k === tab).map(([k, label]) => ({ k, label, items: WORK.filter((w) => w.kind === k) })), [tab])
  const count = (k: string) => WORK.filter((w) => w.kind === k).length
  const openCert = (file: string) => setActive(WORK.find((w) => w.id === 'cert-' + file) ?? null)
  const shown = WORK.filter((w) => w.kind !== 'moment').length

  // folders stack up and shrink back as the next one arrives, same as on the home page
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.wstack').forEach((stack) => {
        const cards = gsap.utils.toArray<HTMLElement>('.wc-stick', stack)
        cards.forEach((c, i) => {
          if (i === cards.length - 1) return
          gsap.fromTo(c, { scale: 1, filter: 'brightness(1)' }, { scale: 0.93, filter: 'brightness(0.78)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 25%', scrub: true } })
        })
      })
    }, root)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [tab])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.wh-char', { yPercent: 115, rotate: 5, stagger: 0.05, duration: 1.1, ease: 'expo.out', delay: 0.55 })
      gsap.from('.w-fade', { y: 22, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'expo.out', delay: 0.8 })
      gsap.to('.w-title', { yPercent: -22, ease: 'none', scrollTrigger: { trigger: '.w-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.sticker', { rotate: 360, ease: 'none', scrollTrigger: { trigger: '.w-hero', start: 'top top', end: 'bottom -200%', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div className="work-page" ref={root}>
      <header className="w-bar">
        <button className="back" onClick={onBack}>← Home</button>
        <span className="mono dim w-path">C:/aravintth/work</span>
      </header>

      <section className="w-hero">
        <p className="mono w-fade eyebrow">( {shown} items )</p>
        <h1 className="w-title" aria-label="Work">
          {'WORK'.split('').map((c, i) => (<span className="h-mask" key={i}><span className="wh-char">{c}</span></span>))}
        </h1>
        <div className="sticker mono" aria-hidden>CREATING ✦ UNFILTERED ✦ EVOLVING ✦</div>
        <p className="w-lede w-fade">Experiences, builds and certificates. Tap anything to open it.</p>
      </section>

      <nav className="w-tabs" aria-label="Filter work">
        {TABS.map(([k, label]) => (
          <button key={k} className={tab === k ? 'on' : ''} aria-pressed={tab === k} onClick={() => setTab(tab === k ? null : k)}>
            {tab === k && <motion.i layoutId="tabpill" className="pill-bg" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
            <span>{label}<sup className="mono">{count(k)}</sup></span>
          </button>
        ))}
      </nav>

      {groups.map((g) => (
        <section className="w-sec" key={g.k} aria-labelledby={`wsec-${g.k}`}>
          <h2 className="w-h" id={`wsec-${g.k}`}>{g.label}<sup className="mono">{g.items.length}</sup></h2>
          {g.k === 'cert' ? (
            <ul className="cert-grid w-certs">
              {CERTS.map((c) => (
                <li key={c.file}>
                  <button type="button" className="cert-card" onClick={() => openCert(c.file)}>
                    <span className="cert-pic"><img src={`/img/certs/${c.file}-s.webp`} alt="" loading="lazy" /></span>
                    <strong>{c.name}</strong>
                    <span className="mono">{c.by} · {c.when}</span>
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="cert-card cert-all" onClick={() => openCert(CERTS[0].file)}>
                  <strong>View all {CERTS.length} in full</strong><IconArrow />
                </button>
              </li>
            </ul>
          ) : (
            <div className="wstack">
              {g.items.map((it, i) => (
                <div className="wc-stick" key={it.id} style={{ top: `calc(var(--bar) + 76px + ${i * 14}px)` }}>
                  <Card it={it} i={i} full={g.k === 'project'} onOpen={setActive} />
                </div>
              ))}
            </div>
          )}
        </section>
      ))}

      <section className="w-end">
        <h2>Got something<br /><em>in mind?</em></h2>
        <a className="btn solid big wrap" href={`https://ig.me/m/${PROFILE.instagram}`} target="_blank" rel="noreferrer"
          onClick={() => { navigator.clipboard?.writeText('Hi 👋').catch(() => {}) }}>Say hello <IconArrow /></a>
        <p className="mono dim w-hint">Opens my Instagram DMs · "Hi 👋" is copied, just paste it</p>
        <button className="btn ghost big" onClick={onBack}>Back to home</button>
        <p className="mono dim w-foot">© 2026 Aravintth T</p>
      </section>

      <AnimatePresence>{active && active.kind !== 'cert' && <Sheet key="sheet" it={active} onClose={() => setActive(null)} />}</AnimatePresence>
      {active?.kind === 'cert' && <CertViewer start={CERTS.findIndex((c) => 'cert-' + c.file === active.id)} onClose={() => setActive(null)} />}
    </div>
  )
}
