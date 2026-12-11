import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'

const marketingLinks = [
  ['Habit', '#habits'],
  ['Task', '#ai-tasks'],
  ['How It Works', '#how-it-works'],
  ['Pricing', '#pricing'],
]

const appLinks = [['Dashboard', '/dashboard']]

function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      className="ref-brand-mark"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="1.5" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

function MenuIcon({ open }) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24">
      {open ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  )
}

export default function SiteNav({ variant = 'marketing' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const isApp = variant === 'app'
  const links = isApp ? appLinks : marketingLinks

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/login')
  }

  const sectionHref = (href) => pathname === '/' ? href : `/${href}`

  return (
    <header className="ref-header">
      <nav aria-label="Primary navigation" className={`ref-nav${isApp ? ' ref-app-nav' : ''}`}>
        <Link aria-label="AtomicTasks home" className="ref-brand" to={isApp ? '/dashboard' : '/'}>
          <BrandMark />
          <span>AtomicTasks</span>
        </Link>
        <div className="ref-nav-links">
          {links.map(([label, href]) => isApp ? (
            <Link
              aria-current={pathname === href ? 'page' : undefined}
              key={href}
              onClick={() => setMenuOpen(false)}
              to={href}
            >
              {label}
            </Link>
          ) : (
            <a href={sectionHref(href)} key={href}>{label}</a>
          ))}
        </div>
        <div className="ref-nav-actions">
          {isApp ? (
            <>
              <span className="ref-app-user">{user?.name}</span>
              <button className="ref-app-logout" onClick={handleLogout} type="button">Log out</button>
            </>
          ) : (
            <>
              <Link className="ref-login-link" to="/login">Log in</Link>
              <Link className="ref-start-button" to="/signup">
                Get started <ArrowIcon />
              </Link>
            </>
          )}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="ref-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
        {menuOpen && (
          <div className="ref-mobile-menu">
            {links.map(([label, href]) => isApp ? (
              <Link
                aria-current={pathname === href ? 'page' : undefined}
                key={href}
                onClick={() => setMenuOpen(false)}
                to={href}
              >
                {label}
              </Link>
            ) : (
              <a href={sectionHref(href)} key={href} onClick={() => setMenuOpen(false)}>
                {label}
              </a>
            ))}
            {isApp ? (
              <button className="ref-mobile-logout" onClick={handleLogout} type="button">Log out</button>
            ) : (
              <>
                <Link onClick={() => setMenuOpen(false)} to="/login">Log in</Link>
                <Link className="ref-mobile-cta" onClick={() => setMenuOpen(false)} to="/signup">
                  Get started free
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
