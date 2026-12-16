import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { reduceMotion } from '../lib'

const GREETINGS = [
  { word: 'Bonjour',   lang: 'French'  },
  { word: 'Vanakkam', lang: 'Tamil'   },
  { word: 'Hello',    lang: 'English' },
  { word: 'Hola',     lang: 'Spanish' },
  { word: 'こんにちは',  lang: 'Japanese'},
  { word: 'Ciao',     lang: 'Italian' },
]

export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const langRef = useRef<HTMLSpanElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduceMotion()) { onDone(); return }

    const tl = gsap.timeline()
    const HOLD = 0.10
    const IN   = 0.18
    const OUT  = 0.10

    // fade in the line
    tl.from(lineRef.current, { scaleX: 0, duration: 0.5, ease: 'expo.out' }, 0)

    GREETINGS.forEach((g, i) => {
      const isLast = i === GREETINGS.length - 1
      const t = i * (HOLD + IN + OUT)

      tl.add(() => {
        if (wordRef.current) wordRef.current.textContent = g.word
        if (langRef.current) langRef.current.textContent = g.lang
      }, t)
        .fromTo(wordRef.current,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: IN, ease: 'expo.out' }, t)
        .fromTo(langRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: IN * 0.7, ease: 'expo.out' }, t + 0.08)

      if (!isLast) {
        tl.to(wordRef.current, { yPercent: -110, opacity: 0, duration: OUT, ease: 'expo.in' }, t + HOLD + IN)
          .to(langRef.current, { opacity: 0, duration: OUT * 0.6, ease: 'expo.in' }, t + HOLD + IN)
      }
    })

    // after last greeting hold briefly then wipe up
    const endT = (GREETINGS.length - 1) * (HOLD + IN + OUT) + HOLD + IN + 0.3
    tl.to(wordRef.current, { yPercent: -110, opacity: 0, duration: 0.3, ease: 'expo.in' }, endT)
      .to(langRef.current, { opacity: 0, duration: 0.2, ease: 'expo.in' }, endT)
      .to(lineRef.current, { scaleX: 0, transformOrigin: 'right', duration: 0.25, ease: 'expo.in' }, endT + 0.05)
      .to(root.current, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.6,
        ease: 'expo.inOut',
        onStart: () => setTimeout(onDone, 300),
      }, endT + 0.2)

    return () => { tl.kill() }
  }, [onDone])

  return (
    <div className="intro" ref={root} style={{ clipPath: 'inset(0 0 0% 0)' }}>
      <div className="intro-greet">
        <div className="intro-word-wrap">
          <div className="intro-word" ref={wordRef}>Bonjour</div>
        </div>
        <span className="intro-lang mono" ref={langRef}>French</span>
      </div>
      <div className="intro-line" ref={lineRef} />
      <div className="intro-foot">
        <span className="mono">auroie.in</span>
        <span className="mono">TAP · NFC</span>
      </div>
    </div>
  )
}
