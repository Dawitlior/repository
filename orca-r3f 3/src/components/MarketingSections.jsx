import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { v: '+484.62R', l: 'Net R Generated' },
  { v: '507', l: 'Trades Analyzed' },
  { v: '85', l: 'Orca Score' },
  { v: '100', l: 'Discipline Index' },
]

const FEATURES = [
  { n: '01', title: 'Cinematic Trade Journal', body: 'A disciplined morning routine before entries, a brutally honest evening debrief after — every day compressed into one calendar of record.' },
  { n: '02', title: 'Four-Tier Risk Engine', body: 'Per-trade, daily, weekly and monthly limits, monitored in real time with automated cool-off and recovery modes.' },
  { n: '03', title: 'Quant Laboratory', body: 'Monte Carlo projections, win-probability cones, and risk/reward frontiers — the statistical arsenal of a professional desk.' },
]

const RISK_TIERS = [
  { n: '01', title: 'Per-Trade Cap', body: 'Absolute ceiling on risk exposure for any single execution.', fill: 30, limit: '2R' },
  { n: '02', title: 'Daily Session Limit', body: 'Forcefully halts revenge-trading loops during compromised sessions.', fill: 10, limit: '−5R' },
  { n: '03', title: 'Weekly Drawdown Limit', body: 'Forces a step-back after sustained negative variance.', fill: 55, limit: '−10R' },
  { n: '04', title: 'Monthly Equity Protection', body: 'The macro failsafe against account ruin.', fill: 40, limit: '−10R' },
]

export default function MarketingSections() {
  const rootRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal-el').forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 50 }, {
          opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })
      gsap.utils.toArray('.feature-card').forEach((el, i) => {
        gsap.to(el, {
          opacity: 1, y: 0, duration: 0.9, delay: i * 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })
      gsap.utils.toArray('.risk-item').forEach((el, i) => {
        gsap.to(el, {
          opacity: 1, x: 0, duration: 0.8, delay: i * 0.06, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })
      gsap.utils.toArray('.risk-fill').forEach((el) => {
        const pct = el.getAttribute('data-fill')
        ScrollTrigger.create({
          trigger: el, start: 'top 90%', once: true,
          onEnter: () => gsap.to(el, { width: pct + '%', duration: 1.3, ease: 'power2.out' }),
        })
      })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef}>
      <section className="stats-bar">
        <div className="stats-inner">
          {STATS.map((s) => (
            <div className="stat-item" key={s.l}>
              <div className="v">{s.v}</div>
              <div className="l">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="page" id="platform">
        <div className="section-inner">
          <div className="section-head reveal-el">
            <div className="eyebrow">The Platform</div>
            <h2>Every Discipline, In One Workspace</h2>
            <p>Replace scattered signal groups and spreadsheets with a single quantitative operating system built for professional execution.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div className="feature-card" key={f.n}>
                <div className="feature-num">{f.n}</div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page alt" id="risk">
        <div className="section-inner">
          <div className="section-head reveal-el">
            <div className="eyebrow">Risk &amp; Limits Engine</div>
            <h2>Four Tiers Between You And Ruin</h2>
            <p>A mathematically rigorous defense mechanism monitoring every execution — halting revenge trades before they compound.</p>
          </div>
          <div className="risk-row">
            {RISK_TIERS.map((r) => (
              <div className="risk-item" key={r.n}>
                <div className="n">{r.n}</div>
                <div>
                  <h4>{r.title}</h4>
                  <p>{r.body}</p>
                </div>
                <div className="risk-track">
                  <div className="risk-fill" data-fill={r.fill} />
                </div>
                <div className="limit">{r.limit}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="quote-section">
        <blockquote className="reveal-el">
          &ldquo;The first platform that made me evaluate trades like an operator, not a gambler.&rdquo;
        </blockquote>
        <div className="who reveal-el">— Orca Investment Community Member</div>
      </section>

      <section className="final-cta" id="access">
        <div className="eyebrow center teal-on-dark">Join The Mainframe</div>
        <h2 className="reveal-el">Your Edge Is Waiting To Be Measured.</h2>
        <p className="reveal-el">Replace scattered signals with one disciplined, quantitative operating system.</p>
        <div className="email-cap reveal-el">
          <input type="email" placeholder="you@domain.com" />
          <a href="#" className="btn btn-teal">Enter →</a>
        </div>
      </section>

      <footer>
        <div className="footer-row">
          <div className="brand light">
            <span className="mark small">O</span>ORCA INVESTMENT
          </div>
          <div className="footer-links">
            <a href="#platform">Platform</a>
            <a href="#risk">Risk Engine</a>
            <a href="#access">Access</a>
          </div>
        </div>
        <div className="disclaimer">
          Orca Investment is a trading operations and analytics workspace. Nothing on this page constitutes financial advice.
          Trading involves substantial risk of loss. Past performance shown is illustrative of platform capability, not a guarantee of future results.
        </div>
      </footer>
    </div>
  )
}
