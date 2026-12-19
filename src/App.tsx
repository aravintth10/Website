import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initLenis, lenis } from './lib'
import Intro from './components/Intro'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Stats from './components/Stats'
import Experience from './components/Experience'
import Badges from './components/Badges'
import Stack from './components/Stack'
import Moments from './components/Moments'
import Certs from './components/Certs'
import Contact from './components/Contact'
import Work, { type Tab } from './components/Work'
import HandBuddy from './components/HandBuddy'

type Page = 'home' | 'work'
const fromHash = (): Page => (location.hash === '#/work' ? 'work' : 'home')

export default function App() {
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState<Page>(fromHash)
  const [tab, setTab] = useState<Tab>('all')   // which tab the work page opens on
  const curtain = useRef<HTMLDivElement>(null)
  const scrollBar = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const done = useCallback(() => setReady(true), [])

  useEffect(() => {
    const on = () => setPage(fromHash())
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])

  const go = (to: Page, on: Tab = 'all') => {
    if (busy.current || to === page) return
    busy.current = true
    gsap.timeline({ onComplete: () => { busy.current = false } })
      .set(curtain.current, { yPercent: 100, display: 'block' })
      .to(curtain.current, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
      .add(() => {
        history.pushState(null, '', to === 'work' ? '#/work' : '#/')
        setTab(on)
        setPage(to)
        window.scrollTo(0, 0)
        lenis?.scrollTo(0, { immediate: true })
        setTimeout(() => ScrollTrigger.refresh(), 50)
      })
      .to(curtain.current, { yPercent: -100, duration: 0.6, ease: 'expo.inOut', delay: 0.15 })
      .set(curtain.current, { display: 'none' })
  }

  useEffect(() => initLenis(), [])

  useEffect(() => {
    if (!ready) lenis?.stop()
    else {
      lenis?.start()
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
  }, [ready])

  useEffect(() => {
    gsap.config({ nullTargetWarn: false })
  }, [])

  // scroll progress bar
  useEffect(() => {
    if (!ready || page !== 'home') return
    const update = () => {
      const el = document.documentElement
      const pct = el.scrollTop / (el.scrollHeight - el.clientHeight)
      if (scrollBar.current) scrollBar.current.style.transform = `scaleX(${pct})`
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [ready, page])

  return (
    <>
      {!ready && <Intro onDone={done} />}
      <div className="curtain" ref={curtain}><span>auroie</span></div>
      {page === 'home' && ready && <div className="scroll-bar" ref={scrollBar} />}
      {page === 'home' && <Nav ready={ready} onWork={(on) => go('work', on)} />}
      {page === 'work' ? <Work start={tab} onBack={() => go('home')} /> : (
      <main>
        <Hero ready={ready} onWork={() => go('work')} />
        <About />
        <Stats />
        <Experience onWork={() => go('work')} />
        <Badges />
        <Stack />
        <Moments />
        <Certs />
        <Contact />
      </main>
      )}
      <HandBuddy page={page} />
    </>
  )
}
