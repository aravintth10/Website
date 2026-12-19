import { useState } from 'react'
import { motion } from 'framer-motion'
import { PROFILE } from '../data'
import { goTo } from '../lib'
import Modal from './Modal'
import { IconArrow, IconClose, IconSave, IconPhone, IconMail, IconChat, IconIn } from '../icons'

// ─── Glass menu ───────────────────────────────────────────────────────────────
function Menu({ onClose, onPick }: { onClose: () => void; onPick: (id: string) => void }) {
  const [out, setOut] = useState(false)
  // play the exit, close (which lets the page scroll again), then go
  const leave = (close: () => void, id?: string) => {
    if (out) return
    setOut(true)
    setTimeout(() => { close(); if (id) setTimeout(() => onPick(id), 60) }, 200)
  }
  return (
    <Modal className={'menu' + (out ? ' out' : '')} label="Menu" onClose={onClose}>
      {close => (
        <div className="menu-in" data-lenis-prevent>
          <div className="menu-top">
            <button type="button" className="menu-back" onClick={() => leave(close)}><span aria-hidden="true">←</span> Back</button>
            <button type="button" className="menu-x" onClick={() => leave(close)} aria-label="Close menu"><IconClose /></button>
          </div>
          <nav className="menu-grid" aria-label="Main">
            <a className="menu-big" href={PROFILE.linkedin} target="_blank" rel="noreferrer" onClick={() => leave(close)}>Let's <i>connect</i><IconIn /></a>
            <button type="button" className="menu-wide" onClick={() => leave(close, '__work')}>My work<IconArrow /></button>
            <button type="button" onClick={() => leave(close, 'moments')}>Moments</button>
            <button type="button" onClick={() => leave(close, 'badges')}>Badges</button>
            <button type="button" className="menu-wide" onClick={() => leave(close, 'contact')}>Contact</button>
          </nav>
          <a className="menu-mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        </div>
      )}
    </Modal>
  )
}

export default function Nav({ ready, onWork }: { ready: boolean; onWork: () => void }) {
  const [open, setOpen] = useState(false)
  const go = (id: string) => (id === '__work' ? onWork() : goTo(id))

  return (
    <>
      <motion.header className="topbar" initial={{ y: -80 }} animate={{ y: ready ? 0 : -80 }} transition={{ type: 'spring', stiffness: 160, damping: 20, delay: 0.2 }}>
        <a href="#top" className="brand" onClick={(e) => { e.preventDefault(); goTo('top') }} aria-label="Home">
          <img src="/favicon.png" alt="" width={34} height={34} />
          <span>auroie</span>
        </a>
        <button className="burger" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open}>
          <i /><i />
        </button>
      </motion.header>

      {open && <Menu onClose={() => setOpen(false)} onPick={go} />}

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
