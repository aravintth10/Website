import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data'
import { goTo } from '../lib'
import type { Tab } from './Work'
import { IconSave, IconPhone, IconMail, IconChat, IconIn } from '../icons'

const LINKS = [
  ['__work', 'My Work'], ['about', 'About'], ['work', 'Experience'], ['projects', 'Projects'], ['badges', 'Badges'],
  ['stack', 'Stack'], ['moments', 'Moments'], ['contact', 'Contact'],
]

export default function Nav({ ready, onWork }: { ready: boolean; onWork: (tab?: Tab) => void }) {
  const [open, setOpen] = useState(false)
  const go = (id: string) => { setOpen(false); setTimeout(() => (id === '__work' ? onWork() : id === 'projects' ? onWork('project') : goTo(id)), 350) }

  return (
    <>
      <motion.header className="topbar" initial={{ y: -80 }} animate={{ y: ready ? 0 : -80 }} transition={{ type: 'spring', stiffness: 160, damping: 20, delay: 0.2 }}>
        <a href="#top" className="brand" onClick={(e) => { e.preventDefault(); goTo('top') }} aria-label="Home">
          <img src="/favicon.png" alt="" width={34} height={34} />
          <span>auroie</span>
        </a>
        <button className={'burger' + (open ? ' on' : '')} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <i /><i />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav className="menu" initial={{ clipPath: 'circle(0% at calc(100% - 38px) 38px)' }} animate={{ clipPath: 'circle(150% at calc(100% - 38px) 38px)' }} exit={{ clipPath: 'circle(0% at calc(100% - 38px) 38px)' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}>
            <ul>
              {LINKS.map(([id, label], i) => (
                <motion.li key={id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.05 }}>
                  <button onClick={() => go(id)}><sup className="mono">0{i + 1}</sup>{label}</button>
                </motion.li>
              ))}
            </ul>
            <p className="mono menu-foot">{PROFILE.email}</p>
          </motion.nav>
        )}
      </AnimatePresence>

      <motion.div className="dock" initial={{ y: 120, opacity: 0 }} animate={{ y: ready ? 0 : 120, opacity: ready ? 1 : 0 }} transition={{ type: 'spring', stiffness: 150, damping: 18, delay: 0.5 }}>
        <a href="/aravintth.vcf" download aria-label="Save contact" className="dock-main"><IconSave /><span>Save</span></a>
        <a href={`tel:${PROFILE.phone}`} aria-label="Call"><IconPhone /></a>
        <a href={`mailto:${PROFILE.email}`} aria-label="Email"><IconMail /></a>
        <a href={PROFILE.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp"><IconChat /></a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><IconIn /></a>
      </motion.div>
    </>
  )
}
