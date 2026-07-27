import { useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Experience from './components/Experience.jsx'
import Nav from './components/Nav.jsx'
import MarketingSections from './components/MarketingSections.jsx'
import { scrollState } from './store/scroll'
import { PH } from './utils/phases'

gsap.registerPlugin(ScrollTrigger)

const CAPTIONS = [
  {
    eyebrow: '01 — Execution',
    title: 'Every Trade, Quantified',
    body: 'Institutional-grade analytics score every execution in real time, turning raw fills into measurable edge.',
    side: 'left',
  },
  {
    eyebrow: '02 — Protection',
    title: 'Risk, Contained',
    body: 'A four-tier risk engine halts revenge trades and catastrophic drawdowns before they compound.',
    side: 'right',
  },
  {
    eyebrow: '03 — Intelligence',
    title: 'An AI That Watches The Watcher',
    body: 'The Orca engine continuously scores your edge, regime fit, and decision quality — surfacing patterns you cannot see alone.',
    side: 'left',
  },
  {
    eyebrow: '04 — Psychology',
    title: 'Discipline, Engineered',
    body: 'Behavioral AI keeps your mind as sharp as your model, recalibrating its coaching as you evolve.',
    side: 'right',
  },
]

export default function App() {
  const scrollyRef = useRef(null)
  const heroRef = useRef(null)
  const hintRef = useRef(null)
  const capRefs = useRef([])
  const reassembleRef = useRef(null)

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: scrollyRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => {
        const p = self.progress
        // This is the ONE place scroll position touches React-adjacent
        // state. Everything downstream (3D + captions) reads this same
        // value imperatively instead of triggering re-renders.
        scrollState.progress = p

        const heroOpacity = 1 - Math.min(1, p / PH.heroEnd)
        if (heroRef.current) {
          heroRef.current.style.opacity = heroOpacity
          heroRef.current.style.transform = `translateY(${(1 - heroOpacity) * -24}px)`
        }
        if (hintRef.current) hintRef.current.style.opacity = Math.max(0, 1 - p / 0.05)

        PH.captions.forEach((win, i) => {
          const el = capRefs.current[i]
          if (!el) return
          const span = (win[1] - win[0]) * 0.35
          const fadeIn = Math.min(1, Math.max(0, (p - win[0]) / span))
          const fadeOut = Math.min(1, Math.max(0, (win[1] - p) / span))
          const o = Math.min(fadeIn, fadeOut)
          el.style.opacity = o
          el.style.transform = `translateY(${(1 - o) * 30}px)`
        })

        if (reassembleRef.current) {
          const o = Math.min(1, Math.max(0, (p - PH.reassembleStart) / (PH.reassembleEnd - PH.reassembleStart)))
          reassembleRef.current.style.opacity = o
          reassembleRef.current.style.transform = `translateY(${(1 - o) * 24}px)`
        }
      },
    })
    return () => st.kill()
  }, [])

  return (
    <>
      <Nav />

      <div className="canvas-fixed">
        <Canvas
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          camera={{ fov: 32, position: [0, 0, 7] }}
        >
          <Experience />
        </Canvas>
      </div>

      <div className="content">
        <div className="scrolly" ref={scrollyRef}>
          <section className="scrolly-panel hero-panel">
            <div className="hero-copy" ref={heroRef}>
              <div className="eyebrow">Orca · Quantitative Trading OS</div>
              <h1>
                Precision Is
                <br />
                <em>A Feeling.</em>
              </h1>
              <p>The professional trading terminal that turns raw market data into disciplined, repeatable edge.</p>
              <div className="hero-ctas">
                <a href="#access" className="btn btn-dark">Start Trading Smarter</a>
                <a href="#platform" className="btn btn-outline">See How It Works</a>
              </div>
            </div>
            <div className="scroll-hint" ref={hintRef}>
              <span>SCROLL TO EXPLODE THE STACK</span>
            </div>
          </section>

          {CAPTIONS.map((c, i) => (
            <section className={`scrolly-panel caption-panel side-${c.side}`} key={c.title}>
              <div className="caption-copy" ref={(el) => (capRefs.current[i] = el)}>
                <div className="cap-index">{c.eyebrow}</div>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            </section>
          ))}

          <section className="scrolly-panel reassemble-panel">
            <div className="reassemble-copy" ref={reassembleRef}>
              <h3>One Dashboard. Total Command.</h3>
              <p>Every exploded layer — execution, risk, intelligence, psychology — reassembles into a single terminal.</p>
              <a href="#access" className="btn btn-dark">Enter The Terminal →</a>
            </div>
          </section>
        </div>

        <MarketingSections />
      </div>
    </>
  )
}
