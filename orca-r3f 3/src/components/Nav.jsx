import { useEffect, useState } from 'react'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="brand">
        <span className="mark">O</span>
        ORCA <span className="brand-sub">INVESTMENT</span>
      </div>
      <nav className="links">
        <a href="#platform" onClick={(e) => go(e, 'platform')}>Platform</a>
        <a href="#risk" onClick={(e) => go(e, 'risk')}>Risk Engine</a>
        <a href="#access" onClick={(e) => go(e, 'access')}>Access</a>
      </nav>
      <a href="#access" className="nav-cta" onClick={(e) => go(e, 'access')}>
        Start Trading Smarter
      </a>
    </header>
  )
}
