import { useEffect, useState } from 'react'
import { api } from './api'
import Landing from './Landing'
import Login from './login'
import Signup from './Signup'
import VolunteerHome from './VolunteerHome'
import NgoHome from './NgoHome'
import AdminHome from './AdminHome'
import Countdown from './Countdown'

function defaultPageFor(user) {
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
        setPage(defaultPageFor(data.user))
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
    setPage(defaultPageFor(nextUser))
  }

  async function logout() {
    try {
      await api('/api/v1/auth/logout', { method: 'POST' })
    } catch {
    }
    setUser(null)
    setPage('home')
  }

  const navLinks = !user
    ? [['home', 'Home'], ['countdown', 'Countdown']]
    : user.role === 'volunteer'
      ? [
          ['programs', 'Explore'],
          ['recommended', 'For you'],
          ['applications', 'Applications & Hours'],
          ['ngo-apply', 'Become an NGO'],
          ['countdown', 'Countdown']
        ]
      : user.role === 'ngo'
        ? [['ngo', 'My Programs'], ['countdown', 'Countdown']]
        : [['admin', 'NGO Verification'], ['countdown', 'Countdown']]

  return (
    <div className="site">
      <nav className="site-nav py-3">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button
            className="brand-mark"
            onClick={() => setPage(defaultPageFor(user))}
          >
            <span className="brand-dot" />
            Connectree
          </button>

          <div className="d-flex flex-wrap gap-1">
            {navLinks.map(([id, label]) => (
              <button
                key={id}
                className={page === id ? 'nav-pill active' : 'nav-pill'}
                onClick={() => setPage(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <button className="btn btn-outline-brand btn-sm" onClick={() => setPage('login')}>Log in</button>
                <button className="btn btn-brand btn-sm" onClick={() => setPage('signup')}>Sign up</button>
              </>
            ) : (
              <>
                <span className="tag-pill">{user.username} · {user.role}</span>
                <button className="btn btn-outline-brand btn-sm" onClick={logout}>Log out</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main key={page} className="container py-4 page-fade">
        {checking ? (
          <p className="text-secondary">Loading...</p>
        ) : !user ? (
          <>
            {page === 'home' && (
              <Landing
                goSignup={() => setPage('signup')}
                goLogin={() => setPage('login')}
                goCountdown={() => setPage('countdown')}
              />
            )}
            {page === 'login' && <Login onSuccess={handleAuthSuccess} goSignup={() => setPage('signup')} />}
            {page === 'signup' && <Signup onSuccess={handleAuthSuccess} goLogin={() => setPage('login')} />}
            {page === 'countdown' && <Countdown />}
          </>
        ) : (
          <>
            {user.role === 'volunteer' && page !== 'countdown' && <VolunteerHome view={page} user={user} />}
            {user.role === 'ngo' && page === 'ngo' && <NgoHome />}
            {user.role === 'admin' && page === 'admin' && <AdminHome />}
            {page === 'countdown' && <Countdown />}
          </>
        )}
      </main>

      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2 small text-secondary">
          <span><strong>Connectree</strong> — Connecting Volunteers & Verified NGOs</span>
          <span>Cairo, Egypt</span>
        </div>
      </footer>
    </div>
  )
}
