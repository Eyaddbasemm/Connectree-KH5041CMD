import { useEffect, useState } from 'react'
import { api } from './api'
import Countdown from './Countdown'

const steps = [
  ['1', 'Create your profile', 'Choose your preferred cause, city, and weekly availability so Connectree can match you with open programs.'],
  ['2', 'Apply to verified NGOs', 'Every NGO is reviewed by an admin before its programs appear publicly, keeping opportunities trustworthy.'],
  ['3', 'Log and verify hours', 'Once accepted, record your volunteer hours and let the NGO verify your contribution on the platform.']
]

export default function Landing({ goSignup, goLogin, goCountdown }) {
  const [programs, setPrograms] = useState([])
  const [search, setSearch] = useState('')
  const [cause, setCause] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadPrograms(nextSearch = search, nextCause = cause) {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (nextSearch.trim()) params.set('search', nextSearch.trim())
      if (nextCause) params.set('cause', nextCause)
      const query = params.toString() ? '?' + params.toString() : ''
      const data = await api('/api/v1/programs' + query)
      setPrograms(data.programs)
    } catch {
      setPrograms([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPrograms('', '')
  }, [])

  function handleFilter(e) {
    e.preventDefault()
    loadPrograms(search, cause)
  }

  function resetFilters() {
    setSearch('')
    setCause('')
    loadPrograms('', '')
  }

  return (
    <div>
      <section className="hero-panel p-4 p-lg-5 mb-5">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            
            <h1 className="display-5 fw-bold mb-3">Volunteer with verified NGOs and track every hour.</h1>
            <p className="lead mb-4 opacity-75">
              Connectree matches volunteers with approved organizations across Egypt — browse live programs, apply in seconds, and build a verified record of your impact.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button className="btn btn-light btn-lg fw-semibold text-dark" onClick={goSignup}>Join as a Volunteer</button>
              <button className="btn btn-outline-light btn-lg" onClick={goLogin}>Log in</button>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="clean-card text-dark p-4">
              <h2 className="h6 text-secondary mb-3">On Connectree right now</h2>
              <div className="d-flex gap-3 mb-3">
                <div className="countdown-box flex-fill">
                  <div className="countdown-number">{programs.length}</div>
                  <div className="small text-secondary">Open Programs</div>
                </div>
                <div className="countdown-box flex-fill">
                  <div className="countdown-number">4</div>
                  <div className="small text-secondary">Core Causes</div>
                </div>
              </div>
              <p className="small text-secondary mb-0">
                Sign up as a volunteer to apply and get recommendations, or submit an NGO profile for admin approval.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
          <div>
            <h2 className="h3 mb-0">Open volunteer programs</h2>
          </div>
        </div>

        <form onSubmit={handleFilter} className="clean-card p-3 mb-4">
          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder="Search title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select className="form-select" value={cause} onChange={(e) => setCause(e.target.value)}>
                <option value="">All causes</option>
                <option value="Environment">Environment</option>
                <option value="Education">Education</option>
                <option value="Community">Community</option>
                <option value="Healthcare">Healthcare</option>
              </select>
            </div>
            <div className="col-md-4 d-flex gap-2">
              <button className="btn btn-brand flex-fill" type="submit">Filter</button>
              <button className="btn btn-outline-brand" type="button" onClick={resetFilters}>Reset</button>
            </div>
          </div>
        </form>

        {loading ? (
          <p className="text-secondary">Loading programs...</p>
        ) : programs.length === 0 ? (
          <div className="clean-card p-4 text-center text-secondary">
            No open programs match those filters right now.
          </div>
        ) : (
          <div className="row g-3">
            {programs.slice(0, 6).map((program) => (
              <div key={program.id} className="col-md-6 col-lg-4">
                <div className="clean-card h-100 p-4 lift d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="tag-pill">{program.cause}</span>
                    <span className="small text-secondary">{program.location}</span>
                  </div>
                  <h3 className="h5 mb-1">{program.title}</h3>
                  <p className="small text-secondary mb-2">by {program.org_name}</p>
                  <p className="small text-secondary flex-grow-1">{program.description}</p>
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="small text-secondary">
                      {program.accepted_count} / {program.max_volunteers} spots · {program.availability}
                    </span>
                    <button className="btn btn-brand btn-sm" onClick={goLogin}>Log in to apply</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-5">
        <h2 className="h3 mb-3">How Connectree works</h2>
        <div className="row g-3">
          {steps.map(([num, title, text]) => (
            <div key={num} className="col-md-4">
              <div className="clean-card h-100 p-4 lift">
                <div className="step-badge mb-3">{num}</div>
                <h3 className="h5">{title}</h3>
                <p className="small text-secondary mb-0">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-3">
        <Countdown compact />
        <div className="text-end mt-2">
          <button className="btn btn-link btn-sm text-dark" onClick={goCountdown}>View event countdown</button>
        </div>
      </section>
    </div>
  )
}
