import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Group } from 'three'
import type { SextonHandle } from './sexton/SextonCharacter'
import { CERTS } from '../data'
import { reduceMotion } from '../lib'

const HandScene = lazy(() => import('./HandScene'))

// The hand pops up beside the last word of About, jumps to the right edge of the
// screen, jumps onto the dock, then lives there on every page, looping emotes.
// Drag it anywhere and it stays put, emoting from there.

const LEFT  = Math.PI / 2
const FRONT = Math.PI - 0.45
const RIGHT = Math.PI * 1.5   // not -90deg, so left <-> right always turns through the front

const FOOT = 8                // px of empty canvas under the fingertips
const SAY_SECS = 4            // how long each message stays up
const GAP_SECS = 10           // silence after one disappears, before the next
const EDGE = 12               // px kept clear at the screen edges

// soft skills, each backed by something on this site
const SKILLS = [
  'teamwork: he ships with a professional engineering team at mphasis.',
  'communication: he turned business needs into real tools at caterpillar.',
  'problem solving: his dashboard cut issue spotting time by 60%.',
  'ownership: he takes a rough doodle all the way to a thing that works.',
  `always learning: ${CERTS.length} certificates and counting.`,
  'adaptability: code, design or ai. whatever the idea needs.',
  'leadership: scroll to moments, there is photo proof.',
]

const THOUGHTS = [
  "he's kinda ambitious, a little unpredictable.",
  'he is a tech nerd with expensive taste.',
  'he is part engineer, part artist.',
  'he is low-key competitive.',
  'he is naturally curious.',
  'he is a little obsessed with perfection.',
  'he has 17 ideas before breakfast.',
  'he loves things that look and feel different.',
  'he quietly dreams big.',
  'he can turn random ideas into actual projects.',
  'he is a sucker for cinematic aesthetics.',
  'he is more into creating than showing off.',
  'he wants the finer things in life.',
  'he sometimes overthinks, but never stops imagining.',
  'he is a little chaotic, but with taste.',
  'he is definitely not built for boring.',
]

const TOP_SECRET = 'his overall vibe: quiet confidence. unreasonable ambitions. immaculate taste.'

// skill, thought, thought, skill, ... so the soft skills come round often
const LINES = THOUGHTS.flatMap((t, i) => (i % 2 === 0 && SKILLS[i / 2] ? [SKILLS[i / 2], t] : [t]))

// `rest` clips lie down, so the hand has to get up again before it can walk
type Emote = { clip: string; secs: number; rest?: boolean }
const EMOTES: Emote[] = [
  { clip: 'React', secs: 2.6 },
  { clip: 'Look', secs: 5 },
  { clip: 'Reach', secs: 4.4 },
  { clip: 'Grip', secs: 3.8 },
  { clip: 'IdleTwitch', secs: 4 },
  { clip: 'CurlExtend', secs: 6, rest: true },
  { clip: 'Rest', secs: 5, rest: true },
]

type Say = { text: string; live: boolean } | null

// Keep a bubble on screen: slide it sideways at the edges, and put it under the hand
// when there is no room above. Sets `left` itself rather than CSS translate, which
// gsap folds into its own transform and freezes.
function fit(el: HTMLElement | null) {
  if (!el) return
  const r = el.parentElement!.getBoundingClientRect()
  const mid = r.left + r.width / 2, half = el.offsetWidth / 2 + EDGE
  const vw = document.documentElement.clientWidth
  const shift = gsap.utils.clamp(half, Math.max(half, vw - half), mid) - mid
  el.style.setProperty('--shift', `${shift}px`)
  el.style.left = `${r.width / 2 + shift - el.offsetWidth / 2}px`
  el.classList.toggle('below', r.top < el.offsetHeight + 30)
}

// ─── Thought cloud ────────────────────────────────────────────────────────────
function ThoughtCloud({ say }: { say: Say }) {
  const ref = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  if (say && say.text !== text) setText(say.text)   // keep the words while fading out

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (!say) { gsap.to(el, { scale: 0.4, opacity: 0, duration: 0.18, ease: 'power2.in', overwrite: true }); return }
    fit(el)
    gsap.fromTo(el, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)', overwrite: true })
  }, [say])

  return (
    <div className="thought-cloud" ref={ref} aria-live={say?.live ? 'polite' : 'off'}>
      <span className="thought-text">{text}</span>
      <span className="thought-dot thought-dot-1" />
      <span className="thought-dot thought-dot-2" />
    </div>
  )
}

// ─── Secret reveal ────────────────────────────────────────────────────────────
function SecretModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    gsap.fromTo(ref.current, { opacity: 0, scale: 0.92, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' })
  }, [])
  const tape = <span>⚠ CLASSIFIED ⚠ CLASSIFIED ⚠ CLASSIFIED ⚠ CLASSIFIED ⚠ CLASSIFIED ⚠</span>
  return (
    <div className="secret-overlay" onClick={onClose}>
      <div className="secret-modal" ref={ref} onClick={e => e.stopPropagation()}>
        <div className="caution-tape caution-tape-top">{tape}</div>
        <div className="secret-modal-body">
          <p className="secret-label">🔒 TOP SECRET</p>
          <p className="secret-vibe">{TOP_SECRET.toUpperCase()}</p>
        </div>
        <div className="caution-tape caution-tape-bot">{tape}</div>
        <button className="secret-close" onClick={onClose} aria-label="Close">✕</button>
      </div>
    </div>
  )
}

class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function HandBuddy({ page }: { page: string }) {
  const box  = useRef<HTMLDivElement>(null)
  const hand = useRef<SextonHandle>(null)
  const turn = useRef<Group>(null)
  const [near, setNear]     = useState(false)   // close enough to About to load the model
  const [ready, setReady]   = useState(false)   // model loaded
  const [filled, setFilled] = useState(false)   // About text fully read
  const [say, setSay]       = useState<Say>(null)
  const [teaser, setTeaser] = useState(false)
  const [secret, setSecret] = useState(false)
  const stage  = useRef<'wait' | 'intro' | 'dock' | 'placed'>('wait')   // placed: where the visitor dropped it
  const run    = useRef(0)                      // bumping it abandons the running sequence
  const clock  = useRef({ t: 0 })
  const line   = useRef(0)
  const lastEmote = useRef<Emote>(EMOTES[0])
  const quietUntil = useRef(0)
  const secrets = useRef(0)                     // times the teaser has been shown
  const drag   = useRef<{ id: number; px: number; py: number; dx: number; dy: number; moved: boolean } | null>(null)
  const dragged = useRef(false)                 // swallow the click that follows a drag
  const onReady = useCallback(() => setReady(true), [])
  const [off]  = useState(reduceMotion)

  // ── Building blocks. Each resolves when finished, or never if abandoned. ────
  const stop = useCallback(() => {
    run.current++
    gsap.killTweensOf([box.current, clock.current, turn.current?.rotation].filter(Boolean))
  }, [])

  const done = (t: gsap.core.Animation) => {
    const id = run.current
    return new Promise<void>(res => { t.eventCallback('onComplete', () => { if (id === run.current) res() }) })
  }
  const wait = (secs: number) => done(gsap.to(clock.current, { t: '+=1', duration: secs }))
  const face = (y: number) => done(gsap.to(turn.current!.rotation, { y, duration: 0.35, ease: 'power1.inOut' }))
  const pos  = () => ({ x: Number(gsap.getProperty(box.current, 'x')), y: Number(gsap.getProperty(box.current, 'y')) })

  const speak = (live = false) => {
    setTeaser(false)
    setSay({ text: LINES[line.current++ % LINES.length], live })
  }

  const hush = () => {
    setSay(null); setTeaser(false)
    quietUntil.current = performance.now() + GAP_SECS * 1000
  }
  const quietLeft = () => Math.max(0, (quietUntil.current - performance.now()) / 1000)

  // emote on the spot for this many seconds, ending on its feet
  const perform = async (secs: number, first?: Emote) => {
    for (let left = secs, next = first; left > 0; next = undefined) {
      const emote: Emote = next ?? gsap.utils.random(EMOTES.filter(e => e !== lastEmote.current && (!e.rest || left >= 5)))
      const t = left - emote.secs < 2.5 ? left : emote.secs       // too little left for another
      lastEmote.current = emote
      hand.current?.play(emote.clip)
      await wait(emote.rest ? t - 1.9 : t)
      if (emote.rest) { hand.current?.play('Idle'); await wait(1.9) }   // time to get up
      left -= t
    }
  }

  const jump = async (x: number, y: number) => {
    const el = box.current!, from = pos()
    const up = Math.min(from.y, y) - 46
    const fall = gsap.utils.clamp(0.3, 0.6, (y - up) / 700)
    hand.current?.play('Idle')
    await done(gsap.to(el, { scaleY: 0.8, scaleX: 1.1, duration: 0.16, ease: 'power2.out' }))
    await done(gsap.timeline()
      .to(el, { x, duration: 0.35 + fall, ease: 'none' }, 0)
      .to(el, { y: up, scaleY: 1.08, scaleX: 0.95, duration: 0.35, ease: 'power2.out' }, 0)
      .to(el, { y, duration: fall, ease: 'power2.in' }, 0.35)
      .to(el, { scaleY: 0.8, scaleX: 1.1, duration: 0.08 })
      .to(el, { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'back.out(3)' }))
  }

  const walkTo = async (x: number) => {
    const dist = x - pos().x
    if (Math.abs(dist) < 8) return
    await face(dist > 0 ? RIGHT : LEFT)
    hand.current?.play('Walk')
    await done(gsap.to(box.current, { x, duration: Math.abs(dist) / 75, ease: 'none' }))
    hand.current?.play('Idle')
    await face(FRONT)
  }

  // ── Where things are. Once fixed, the hand hangs off the bottom left corner
  //    so that mobile browser bars sliding in and out do not shift it. ─────────
  const pin = () => {
    const el = box.current!
    if (el.style.position === 'fixed') return
    const r = el.getBoundingClientRect(), vh = window.innerHeight
    const top = gsap.utils.clamp(-r.height, vh, r.top)
    gsap.set(el, { position: 'fixed', top: 'auto', bottom: 0, y: top + el.offsetHeight - vh })
  }

  const floor = () => {
    const el = box.current!, dock = document.querySelector<HTMLElement>('.dock')
    const mid = document.documentElement.clientWidth / 2
    // layout values, not getBoundingClientRect: the dock may still be sliding in
    const width = dock ? dock.offsetWidth : Math.min(300, mid * 2 - EDGE * 2)
    const top   = dock ? parseFloat(getComputedStyle(dock).bottom) + dock.offsetHeight : 0
    return { min: mid - width / 2, max: mid + width / 2 - el.offsetWidth, y: FOOT - top }
  }

  const keepOnScreen = (x: number, y: number) => {
    const el = box.current!
    return {
      x: gsap.utils.clamp(0, document.documentElement.clientWidth - el.offsetWidth, x),
      y: gsap.utils.clamp(el.offsetHeight - window.innerHeight, 0, y),
    }
  }

  // ── Forever: roam the dock (or the screen edge on pages without one), or, once
  //    the visitor has dropped it somewhere, stay exactly there ────────────────
  const live = async (greet = false) => {
    stop()
    const placed = stage.current === 'placed'
    if (!placed) stage.current = 'dock'
    hush()
    pin()
    gsap.set(box.current, { autoAlpha: 1, scale: 1 })
    const f = floor()
    const at = pos()
    if (placed) gsap.set(box.current, keepOnScreen(at.x, at.y))
    else if (Math.abs(at.y - f.y) > 2 || at.x < f.min - 2 || at.x > f.max + 2) {
      await jump(gsap.utils.clamp(f.min, f.max, at.x), f.y)
    }
    if (greet) {
      speak(true)
      await face(FRONT)
      await perform(SAY_SECS, EMOTES[0])
      hush()
    }
    for (;;) {
      // the quiet gap: wander off, then emote until it is over
      if (!placed) {
        const f = floor(), x = gsap.utils.random(f.min, f.max)
        if (Math.random() < 0.3) await jump(x, f.y)
        else await walkTo(x)
      }
      await face(FRONT)
      await perform(quietLeft())
      // then say something
      const tease = line.current >= LINES.length * (secrets.current + 1)
      if (tease) { secrets.current++; setTeaser(true) }
      else speak()
      await perform(tease ? 10 : SAY_SECS)   // the teaser needs time to be clicked
      hush()
    }
  }

  // ── Once: beside the text, then the right edge, then down to the dock ───────
  const intro = async (word: HTMLElement) => {
    const el = box.current!
    stop()
    stage.current = 'intro'
    const vw = document.documentElement.clientWidth, vh = window.innerHeight
    const bw = el.offsetWidth, bh = el.offsetHeight
    const rects = word.getClientRects(), w = rects[rects.length - 1]
    turn.current!.rotation.y = FRONT

    const greet = async () => {
      speak()
      await perform(SAY_SECS, EMOTES[0])
      hush()
    }

    if (w && w.bottom > 0 && w.top < vh) {
      // page coordinates, so it scrolls along with the text
      gsap.set(el, {
        position: 'absolute', top: 0, bottom: 'auto', autoAlpha: 1, scale: 0,
        x: Math.min(w.right, vw - bw - EDGE), y: w.top + window.scrollY + w.height / 2 - bh * 0.6,
      })
      await done(gsap.to(el, { scale: 1, duration: 0.5, ease: 'back.out(2.5)' }))
      await greet()
      pin()
    } else {
      // already scrolled past the text: come in from off screen
      gsap.set(el, { position: 'fixed', top: 'auto', bottom: 0, autoAlpha: 1, scale: 1, x: vw, y: -vh / 2 })
    }

    await jump(vw - bw - EDGE, bh / 2 - window.innerHeight / 2)
    await perform(quietLeft())
    await greet()
    live()
  }

  // ── Load near About, start once its text is read ────────────────────────────
  useEffect(() => {
    const text = document.querySelector<HTMLElement>('.about-text')
    if (off || !text || stage.current !== 'wait') return
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px' })
    load.observe(text)
    const st = ScrollTrigger.create({
      trigger: text, start: 'bottom 40%',
      onEnter: () => { setNear(true); setFilled(true) },
    })
    return () => { load.disconnect(); st.kill() }
  }, [off, page])

  useEffect(() => {
    if (!ready || !filled) return
    if (stage.current !== 'wait') { live(); return }   // page changed: find the new floor
    const word = document.querySelector<HTMLElement>('.about-text .w:last-child')
    if (word) intro(word)
  }, [ready, filled, page])

  useEffect(() => {
    let vw = window.innerWidth
    const onResize = () => {
      if (stage.current === 'placed') gsap.set(box.current, keepOnScreen(pos().x, pos().y))
      if (window.innerWidth === vw) return             // only a mobile browser bar
      vw = window.innerWidth
      if (stage.current !== 'wait') live()
    }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); stop() }
  }, [stop])

  if (off) return null

  // ── Drag and drop ───────────────────────────────────────────────────────────
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    dragged.current = false
    if (!e.isPrimary || e.button !== 0 || stage.current === 'wait') return
    e.currentTarget.setPointerCapture(e.pointerId)
    const r = box.current!.getBoundingClientRect()     // dx, dy: where on the hand it was grabbed
    drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false }
  }
  const onMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.px, e.clientY - d.py) < 6) return   // still a tap
      stop()
      stage.current = 'placed'
      setSay(null); setTeaser(false)
      pin()
      gsap.set(box.current, { scale: 1.12 })
      turn.current!.rotation.y = FRONT
      hand.current?.play('IdleTwitch')
      d.moved = dragged.current = true
    }
    const top = e.clientY - d.dy
    gsap.set(box.current, keepOnScreen(e.clientX - d.dx, top + box.current!.offsetHeight - window.innerHeight))
  }
  const onUp = (e: PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    drag.current = null
    if (d.moved) live(true)
  }

  const poke = () => {
    if (dragged.current) { dragged.current = false; return }
    if (stage.current === 'dock' || stage.current === 'placed') live(true)
    else { hand.current?.play('React'); speak(true) }
  }

  return (
    <>
      <div className="hand-buddy" ref={box}>
        <ThoughtCloud say={say} />
        {teaser && <button type="button" className="secret-teaser" ref={fit} onClick={() => { setTeaser(false); setSecret(true) }}>🔒 i definitely know about him</button>}
        <button type="button" className="hand-body" aria-label="Say hello to the hand, or drag it anywhere" onClick={poke}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          {near && (
            <Safe>
              <Suspense fallback={null}>
                <HandScene hand={hand} turn={turn} visible={filled} onReady={onReady} />
              </Suspense>
            </Safe>
          )}
        </button>
      </div>
      {secret && <SecretModal onClose={() => setSecret(false)} />}
    </>
  )
}
