import { useEffect, useState } from 'react'
import { api } from './api'
import Countdown from './Countdown'

const steps = [
  ['01', 'Pick what you care about', 'Choose your cause, city, and free days when you sign up so matching programs show up first.'],
  ['02', 'Apply to open programs', 'Browse listings from local NGOs and send an application with one click.'],
  ['03', 'Show up and log your hours', 'Once accepted, record your shifts and have the NGO verify your hours.']
]

export default function Landing({ user, goSignup, goLogin, goDashboard }) {
  const [programs, setPrograms] = useState([])
  const [search, setSearch] = useState('')
  const [cause, setCause] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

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

  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleApplyClick(programId) {
    if (!user) {
      goLogin()
      return
    }
    if (user.role !== 'volunteer') {
      goDashboard()
      return
    }
    try {
      await api('/api/v1/applications', { method: 'POST', body: { programId } })
      setFeedback({ type: 'success', text: 'Application submitted. Check your dashboard to track its status.' })
      await loadPrograms(search, cause)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  return (
    <div>
      <section id="top" className="band-sage screen-band">
        <div className="band-inner">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <p className="small text-uppercase fw-semibold mb-3" style={{ letterSpacing: '0.12em', color: '#516158' }}>
                Volunteering Across Egypt
              </p>
              <h1 className="display-title hero-headline mb-4">
                Give your time.<br />
                <span className="hero-accent">Grow your city.</span>
              </h1>
              <p className="fs-5 mb-4" style={{ maxWidth: 560, color: '#394940' }}>
                Find local volunteer programs in Cairo and Alexandria, apply in seconds, and keep track of every hour you put in.
              </p>
              <div className="d-flex flex-wrap gap-3">
                {!user ? (
                  <button className="btn btn-brand btn-lg" onClick={goSignup}>Start Volunteering</button>
                ) : (
                  <button className="btn btn-brand btn-lg" onClick={goDashboard}>Go to Dashboard</button>
                )}
                <button className="btn btn-outline-brand btn-lg" onClick={() => scrollTo('open-programs')}>Browse Programs</button>
              </div>
            </div>
            <div className="col-lg-5">
              <img src="/hero.png" alt="Volunteers planting trees in Cairo" className="hero-img" />
            </div>
          </div>
        </div>
      </section>

      <Countdown
        onJoin={user ? () => scrollTo('open-programs') : goSignup}
        ctaLabel={user ? 'See Open Programs' : 'Volunteer for Cinema Week'}
      />

      <section id="open-programs" className="band-paper section-band">
        <div className="band-inner">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <h2 className="display-title mb-1" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', color: '#102a1f' }}>
                Open Volunteer Programs
              </h2>
              <p className="text-secondary mb-0">See what local NGOs are running right now.</p>
            </div>
            {!user ? (
              <button className="btn btn-outline-brand btn-sm" onClick={goLogin}>Log in to apply</button>
            ) : (
              <button className="btn btn-outline-brand btn-sm" onClick={goDashboard}>Open Dashboard</button>
            )}
          </div>

          {feedback.text && (
            <div className={'alert alert-' + feedback.type + ' py-2 mb-4'}>{feedback.text}</div>
          )}

          <form onSubmit={handleFilter} className="clean-panel p-3 mb-4">
            <div className="row g-2 align-items-center">
              <div className="col-md-5">
                <input
                  className="form-control field-input"
                  placeholder="Search by keyword or title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-md-3">
                <select className="form-select field-input" value={cause} onChange={(e) => setCause(e.target.value)}>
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
            <div className="clean-panel p-5 text-center text-secondary">
              No open programs match those filters right now.
            </div>
          ) : (
            <div className="row g-4">
              {programs.map((program) => (
                <div key={program.id} className="col-md-6 col-lg-4">
                  <div className="clean-panel h-100 p-4 lift d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="tag-pill">{program.cause}</span>
                      <span className="small text-secondary">{program.location}, {program.availability}</span>
                    </div>
                    <h3 className="h5 fw-bold mb-1">{program.title}</h3>
                    <p className="small text-secondary mb-2">Hosted by {program.org_name}</p>
                    <p className="small text-secondary flex-grow-1">{program.description}</p>
                    <div className="d-flex justify-content-between align-items-center pt-3 mt-2 border-top">
                      <span className="small text-secondary">
                        {program.accepted_count} / {program.max_volunteers} volunteers
                      </span>
                      <button className="btn btn-brand btn-sm" onClick={() => handleApplyClick(program.id)}>
                        {user && user.role !== 'volunteer' ? 'Manage' : 'Apply'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="band-sage section-band">
        <div className="band-inner">
          <div className="mb-5">
            <h2 className="display-title mb-2" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)', color: '#102a1f' }}>
              How It Works
            </h2>
            <p className="text-secondary mb-0" style={{ maxWidth: 520 }}>
              Three straightforward steps from signing up to having your volunteer hours verified.
            </p>
          </div>
          <div className="row g-5">
            {steps.map(([num, title, desc]) => (
              <div key={num} className="col-md-4">
                <div className="pt-4 border-top border-dark border-opacity-25">
                  <div className="step-number mb-3">{num}</div>
                  <h3 className="h4 fw-bold mb-2">{title}</h3>
                  <p className="text-secondary mb-0">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
