import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { PROFILE } from '../data'
import { IconNfc, IconSave, IconArrow } from '../icons'

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.c-line span', { yPercent: 110, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.c-title', start: 'top 85%' } })
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <section className="contact" id="contact" ref={root}>
      <p className="eyebrow mono">( 07 ) Contact</p>
      <h2 className="c-title">
        <span className="c-line"><span>Let's build</span></span>
        <span className="c-line"><span><em>something</em></span></span>
        <span className="c-line"><span>good.</span></span>
      </h2>
      <div className="contact-inner">
        <div className="nfc-hint">
          <IconNfc />
          <p><strong>NFC Card</strong>Tap the physical card to open this portfolio instantly.</p>
        </div>
        <div className="c-actions">
          <a className="btn solid big" href={`mailto:${PROFILE.email}`}>{PROFILE.email}<IconArrow /></a>
          <a className="btn ghost big" href="/aravintth.vcf" download><IconSave />Save to contacts</a>
          <div className="c-links mono">
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={PROFILE.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={`tel:${PROFILE.phone}`}>Call</a>
          </div>
        </div>
      </div>
      <footer className="foot mono"><span>© 2026 Aravintth T</span><span>Chennai, IN</span></footer>
    </section>
  )
}
