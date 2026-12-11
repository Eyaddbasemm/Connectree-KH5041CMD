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
      // clear local UI state even if cookie already expired
    }
    setUser(null)
    setPage('home')
  }

  const navLinks = !user
    ? [['home', 'Home'], ['countdown', 'Countdown']]
    : user.role === 'volunteer'
      ? [['programs', 'Programs'], ['recommended', 'For you'], ['applications', 'My applications'], ['countdown', 'Countdown']]
      : user.role === 'ngo'
        ? [['ngo', 'My programs'], ['countdown', 'Countdown']]
        : [['admin', 'Pending NGOs'], ['countdown', 'Countdown']]

  return (
    <div className="site">
      <nav className="navbar navbar-expand navbar-dark bg-success shadow-sm">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2">
          <button
            className="navbar-brand btn btn-link text-white text-decoration-none fw-bold p-0"
            onClick={() => setPage(defaultPageFor(user))}
          >
            Connectree
          </button>

          <div className="d-flex flex-wrap gap-2">
            {navLinks.map(([id, label]) => (
              <button
                key={id}
                className={page === id ? 'btn btn-light btn-sm text-success fw-semibold' : 'btn btn-outline-light btn-sm'}
                onClick={() => setPage(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <button className="btn btn-outline-light btn-sm" onClick={() => setPage('login')}>Log in</button>
                <button className="btn btn-light btn-sm text-success fw-semibold" onClick={() => setPage('signup')}>Sign up</button>
              </>
            ) : (
              <>
                <span className="badge bg-light text-success">{user.username} · {user.role}</span>
                <button className="btn btn-outline-light btn-sm" onClick={logout}>Log out</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main key={page} className="container py-4 page-fade">
        {checking ? (
          <p className="text-secondary">Checking session...</p>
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
            {user.role === 'volunteer' && page !== 'countdown' && <VolunteerHome view={page} />}
            {user.role === 'ngo' && page === 'ngo' && <NgoHome />}
            {user.role === 'admin' && page === 'admin' && <AdminHome />}
            {page === 'countdown' && <Countdown />}
          </>
        )}
      </main>

      <footer className="bg-white border-top py-3 mt-auto">
        <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2 small text-secondary">
          <span><strong>Connectree</strong> — Connecting Volunteers & Verified NGOs</span>
          <span>KH5041CMD Web Development</span>
        </div>
      </footer>
    </div>
  )
}
