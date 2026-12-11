import { useEffect, useState } from 'react'
import { api } from './api'
import Landing from './Landing'
import Login from './login'
import Signup from './Signup'
import VolunteerHome from './VolunteerHome'
import NgoHome from './NgoHome'
import AdminHome from './AdminHome'

function dashboardPageFor(user) {
  if (!user) return 'home'
  if (user.role === 'ngo') return 'ngo'
  if (user.role === 'admin') return 'admin'
  return 'programs'
}

export default function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('home')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    api('/api/v1/auth/me')
      .then((data) => {
        setUser(data.user)
        setPage(dashboardPageFor(data.user))
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setChecking(false)
      })
  }, [])

  function handleAuthSuccess(nextUser) {
    setUser(nextUser)
    setPage(dashboardPageFor(nextUser))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function jumpToSection(sectionId) {
    if (page !== 'home') {
      setPage('home')
      setTimeout(() => {
        const el = document.getElementById(sectionId)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return
    }
    const el = document.getElementById(sectionId)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  function goHome() {
    setPage('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goDashboard() {
    setPage(dashboardPageFor(user))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function logout() {
    try {
      await api('/api/v1/auth/logout', { method: 'POST' })
    } catch {}
    setUser(null)
    setPage('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const publicSections = [
    ['cinema-week', 'Cinema Week'],
    ['open-programs', 'Programs'],
    ['how-it-works', 'How It Works']
  ]

  let roleLinks = []
  if (user) {
    if (user.role === 'volunteer') {
      roleLinks = [
        ['programs', 'Explore'],
        ['recommended', 'For you'],
        ['applications', 'Applications & Hours'],
        ['ngo-apply', 'Become an NGO']
      ]
    } else if (user.role === 'ngo') {
      roleLinks = [['ngo', 'Dashboard']]
    } else {
      roleLinks = [['admin', 'Dashboard']]
    }
  }

  return (
    <div className="site">
      <nav className="site-nav py-2">
        <div className="band-inner d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button className="brand-mark" onClick={goHome}>
            <img src="/logo.png" alt="Connectree logo" className="brand-logo" />
            Connectree
          </button>

          <div className="d-flex flex-wrap gap-1">
            {!user
              ? publicSections.map(([sectionId, label]) => (
                  <button
                    key={sectionId}
                    className="nav-pill"
                    onClick={() => jumpToSection(sectionId)}
                  >
                    {label}
                  </button>
                ))
              : (
                  <>
                    <button
                      className={page === 'home' ? 'nav-pill active' : 'nav-pill'}
                      onClick={goHome}
                    >
                      Home
                    </button>
                    {roleLinks.map(([id, label]) => (
                      <button
                        key={id}
                        className={page === id ? 'nav-pill active' : 'nav-pill'}
                        onClick={() => setPage(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </>
                )}
          </div>

          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <button className="btn btn-outline-brand btn-sm" onClick={() => setPage('login')}>Log in</button>
                <button className="btn btn-brand btn-sm" onClick={() => setPage('signup')}>Sign up</button>
              </>
            ) : (
              <>
                <span className="tag-pill">{user.username} ({user.role})</span>
                <button className="btn btn-outline-brand btn-sm" onClick={logout}>Log out</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main key={page} className="page-fade">
        {checking ? (
          <div className="auth-wrap">
            <div className="band-inner text-secondary">Loading...</div>
          </div>
        ) : page === 'home' ? (
          <Landing
            user={user}
            goSignup={() => setPage('signup')}
            goLogin={() => setPage('login')}
            goDashboard={goDashboard}
          />
        ) : !user ? (
          <>
            {page === 'login' && <Login onSuccess={handleAuthSuccess} goSignup={() => setPage('signup')} />}
            {page === 'signup' && <Signup onSuccess={handleAuthSuccess} goLogin={() => setPage('login')} />}
          </>
        ) : (
          <>
            {user.role === 'volunteer' && <VolunteerHome view={page} user={user} />}
            {user.role === 'ngo' && <NgoHome />}
            {user.role === 'admin' && <AdminHome />}
          </>
        )}
      </main>

      <footer className="band-forest py-5 border-top border-light border-opacity-10">
        <div className="band-inner">
          <div className="row g-4">
            <div className="col-md-5">
              <div className="d-flex align-items-center gap-2 mb-2">
                <img src="/logo.png" alt="Connectree logo" className="brand-logo" />
                <span className="display-title" style={{ fontSize: '1.5rem', color: '#ffffff' }}>Connectree</span>
              </div>
              <p className="small mb-0" style={{ maxWidth: 360, color: 'rgba(244, 246, 238, 0.72)' }}>
                Connecting people with local volunteer programs across Egypt, from neighborhood cleanups to community events.
              </p>
            </div>

            <div className="col-6 col-md-3">
              <div className="small text-uppercase fw-semibold mb-3" style={{ letterSpacing: '0.1em', color: '#b7c7bc' }}>
                Explore
              </div>
              <div className="d-flex flex-column gap-2">
                <button className="footer-link" onClick={() => jumpToSection('cinema-week')}>Cinema Week</button>
                <button className="footer-link" onClick={() => jumpToSection('open-programs')}>Open Programs</button>
                <button className="footer-link" onClick={() => jumpToSection('how-it-works')}>How It Works</button>
                {user && <button className="footer-link" onClick={goDashboard}>Dashboard</button>}
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="small text-uppercase fw-semibold mb-3" style={{ letterSpacing: '0.1em', color: '#b7c7bc' }}>
                Community
              </div>
              <p className="small mb-2" style={{ color: 'rgba(244, 246, 238, 0.72)' }}>
                Cairo and Alexandria, Egypt
              </p>
              {!user ? (
                <div className="d-flex gap-3">
                  <button className="footer-link" onClick={() => setPage('login')}>Log in</button>
                  <button className="footer-link" onClick={() => setPage('signup')}>Sign up</button>
                </div>
              ) : (
                <button className="footer-link" onClick={logout}>Log out</button>
              )}
            </div>
          </div>

        </div>
      </footer>
    </div>
  )
}
