import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { CERTS, WORK, WorkItem, PROFILE } from '../data'
import { lenis } from '../lib'
import { IconArrow, IconClose } from '../icons'
import JobPhotos from './JobPhotos'
import CertViewer from './CertViewer'

const TABS = [['all', 'All'], ['experience', 'Experience'], ['project', 'Projects'], ['cert', 'Certificates'], ['moment', 'Moments']] as const
export type Tab = (typeof TABS)[number][0]
const LABEL: Record<WorkItem['kind'], string> = { experience: 'Experience', project: 'Project', cert: 'Certificate', moment: 'Moment' }

function Card({ it, i, full, onOpen }: { it: WorkItem; i: number; full: boolean; onOpen: (it: WorkItem) => void }) {
  const big = it.kind === 'experience' || it.kind === 'project'
  const cls = ['wc', it.kind, it.tint ? 't-' + it.tint : '', big ? 'span2' : '', full ? 'full' : ''].join(' ')
  return (
    <motion.article
      layout layoutId={'card-' + it.id} className={cls} style={{ borderRadius: 22 }}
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
          <div className="wc-top mono"><span>{LABEL[it.kind]}{it.kind === 'project' ? ` ${it.meta}` : ''}</span>{it.kind === 'experience' && <span>{it.meta}</span>}</div>
          <h3>{it.title}</h3>
          <p className="wc-sub">{it.sub}</p>
          {full && <p className="wc-text">{it.text}</p>}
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
      <motion.div layoutId={'card-' + it.id} className={`sheet ${it.kind} ${it.tint ? 't-' + it.tint : ''}`} style={{ borderRadius: 26 }} data-lenis-prevent>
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

export default function Work({ start, onBack }: { start: Tab; onBack: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab>(start)
  const [active, setActive] = useState<WorkItem | null>(null)
  const items = useMemo(() => WORK.filter((w) => tab === 'all' || w.kind === tab), [tab])
  const count = (k: string) => (k === 'all' ? WORK.length : WORK.filter((w) => w.kind === k).length)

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
        <p className="mono w-fade eyebrow">( {WORK.length} items )</p>
        <h1 className="w-title" aria-label="Work">
          {'WORK'.split('').map((c, i) => (<span className="h-mask" key={i}><span className="wh-char">{c}</span></span>))}
        </h1>
        <div className="sticker mono" aria-hidden>SELECTED ✦ 2025–26 ✦ SELECTED ✦</div>
        <p className="w-lede w-fade">Internships, builds, certificates and a few moments in between. Tap anything to open it.</p>
      </section>

      <nav className="w-tabs" aria-label="Filter work">
        {TABS.map(([k, label]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {tab === k && <motion.i layoutId="tabpill" className="pill-bg" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
            <span>{label}<sup className="mono">{count(k)}</sup></span>
          </button>
        ))}
      </nav>

      <motion.div className="wgrid" layout>
        <AnimatePresence mode="popLayout">
          {items.map((it, i) => (<Card key={it.id} it={it} i={i} full={tab === 'project'} onOpen={setActive} />))}
        </AnimatePresence>
      </motion.div>

      <section className="w-end">
        <h2>Got something<br /><em>in mind?</em></h2>
        <a className="btn solid big wrap" href={`mailto:${PROFILE.email}`}>Say hello <IconArrow /></a>
        <button className="btn ghost big" onClick={onBack}>Back to home</button>
        <p className="mono dim w-foot">© 2026 Aravintth T</p>
      </section>

      <AnimatePresence>{active && active.kind !== 'cert' && <Sheet key="sheet" it={active} onClose={() => setActive(null)} />}</AnimatePresence>
      {active?.kind === 'cert' && <CertViewer start={CERTS.findIndex((c) => 'cert-' + c.file === active.id)} onClose={() => setActive(null)} />}
    </div>
  )
}
