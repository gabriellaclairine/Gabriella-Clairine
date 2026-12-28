import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { MENU, META, SITE } from '../data'

const a = SITE.accent
const THEME = `:root{--accent:${a}}`

export default function Layout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
    const m = META[pathname.replace(/\/$/, '') || '/']
    if (m) {
      document.title = m.title
      document.querySelector('meta[name="description"]')?.setAttribute('content', m.description)
    }
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      {a !== '#1f5bff' && <style>{THEME}</style>}
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="bar">
          <Link className="brand" to="/"><span className="mark" aria-hidden="true">{SITE.mark}</span><span className="brand-name">{SITE.name}</span></Link>
          <button className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>Menu</button>
          <nav id="site-nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
            {MENU.map(([label, to]) => !to.startsWith('/') ? <a key={to} href={to}>{label}</a> : (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive || (to === '/projects' && pathname.startsWith('/projects')) ? 'active' : '')}>{label}</NavLink>
            ))}
            <a className="btn sm" href={`mailto:${SITE.email}`}>{SITE.emailLabel}</a>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <p className="foot-line">{SITE.tagline}</p>
          <p className="flinks">{SITE.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}<a href={`mailto:${SITE.email}`}>Email</a></p>
          <p className="fine">&copy; {new Date().getFullYear()} {SITE.name}. {SITE.footNote}</p>
        </div>
      </footer>
    </>
  )
}
