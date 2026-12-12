import { useEffect, useState } from 'react'
import { api } from './api'

function badgeForStatus(status) {
  if (status === 'accepted' || status === 'approved') return 'status-pill status-open'
  if (status === 'rejected') return 'status-pill status-rejected'
  return 'status-pill status-pending'
}

export default function VolunteerHome({ view, user }) {
  const [programs, setPrograms] = useState([])
  const [recommended, setRecommended] = useState([])
  const [applications, setApplications] = useState([])
  const [logs, setLogs] = useState([])
  const [ngoProfile, setNgoProfile] = useState(null)

  const [search, setSearch] = useState('')
  const [cause, setCause] = useState('')
  const [location, setLocation] = useState('')
  const [hoursByApp, setHoursByApp] = useState({})
  const [orgName, setOrgName] = useState('')
  const [orgDesc, setOrgDesc] = useState('')

  const [feedback, setFeedback] = useState({ type: '', text: '' })

  async function loadPrograms(nextSearch = search, nextCause = cause, nextLocation = location) {
    const params = new URLSearchParams()
    if (nextSearch.trim()) params.set('search', nextSearch.trim())
    if (nextCause) params.set('cause', nextCause)
    if (nextLocation.trim()) params.set('location', nextLocation.trim())
    const query = params.toString() ? '?' + params.toString() : ''
    const data = await api('/api/v1/programs' + query)
    setPrograms(data.programs)
  }

  async function loadAll() {
    await loadPrograms(search, cause, location)

    try {
      const recData = await api('/api/v1/recommendations')
      setRecommended(recData.programs)
    } catch {
      setRecommended([])
    }

    const appData = await api('/api/v1/applications/mine')
    setApplications(appData.applications)

    const logData = await api('/api/v1/attendance/mine')
    setLogs(logData.logs)

    try {
      const ngoData = await api('/api/v1/ngos/me')
      setNgoProfile(ngoData.ngo)
    } catch {
      setNgoProfile(null)
    }
  }

  useEffect(() => {
    loadAll().catch((err) => setFeedback({ type: 'danger', text: err.message }))
  }, [])

  async function handleFilter(e) {
    e.preventDefault()
    try {
      await loadPrograms(search, cause, location)
      setFeedback({ type: '', text: '' })
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function resetFilters() {
    setSearch('')
    setCause('')
    setLocation('')
    await loadPrograms('', '', '')
  }

  async function apply(programId) {
    try {
      await api('/api/v1/applications', { method: 'POST', body: { programId } })
      setFeedback({ type: 'success', text: 'Application submitted.' })
      await loadAll()
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function logHours(applicationId) {
    const value = hoursByApp[applicationId] || '2'
    try {
      await api('/api/v1/attendance', {
        method: 'POST',
        body: { applicationId, hours: Number(value) }
      })
      setFeedback({ type: 'success', text: 'Hours logged and waiting for verification.' })
      await loadAll()
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function submitNgoRequest(e) {
    e.preventDefault()
    try {
      const data = await api('/api/v1/ngos/apply', {
        method: 'POST',
        body: { orgName, description: orgDesc }
      })
      setNgoProfile(data.ngo)
      setOrgName('')
      setOrgDesc('')
      setFeedback({ type: 'success', text: 'NGO request submitted.' })
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  let verifiedHours = 0
  for (const item of logs) {
    if (item.verified_by) {
      verifiedHours += Number(item.hours_logged || 0)
    }
  }

  function hasPendingLog(applicationId) {
    for (const log of logs) {
      if (Number(log.application_id) === Number(applicationId) && !log.verified_by) {
        return true
      }
    }
    return false
  }

  let headerTitle = 'Explore Open Programs'
  let headerSub = 'Browse and apply to open programs across Egypt.'
  if (view === 'recommended') {
    headerTitle = 'Recommended for You'
    headerSub = 'Based on your profile: ' + (user.preferred_cause || 'any cause') + ', ' + (user.location || 'any city') + ', ' + (user.availability || 'any schedule')
  } else if (view === 'applications') {
    headerTitle = 'Applications & Hours'
    headerSub = applications.length + ' applications, ' + verifiedHours.toFixed(1) + ' verified hours'
  } else if (view === 'ngo-apply') {
    headerTitle = 'Become an NGO'
    headerSub = 'Submit your organization details to start hosting programs.'
  }

  return (
    <div className="workspace-wrap">
      <section className="workspace-bar">
        <div className="band-inner">
          <h1 className="display-title mb-1" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: '#ffffff' }}>
            {headerTitle}
          </h1>
          <p className="mb-0" style={{ color: 'rgba(244, 246, 238, 0.78)' }}>{headerSub}</p>
        </div>
      </section>

      <section className="py-5">
        <div className="band-inner">
          {feedback.text && (
            <div className={'alert alert-' + feedback.type + ' py-2 mb-4'}>{feedback.text}</div>
          )}

          {view === 'programs' && (
            <div>
              <form onSubmit={handleFilter} className="clean-panel p-3 mb-4">
                <div className="row g-2 align-items-center">
                  <div className="col-md-4">
                    <input
                      className="form-control field-input"
                      placeholder="Search title or description..."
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
                  <div className="col-md-2">
                    <select className="form-select field-input" value={location} onChange={(e) => setLocation(e.target.value)}>
                      <option value="">All cities</option>
                      <option value="Cairo">Cairo</option>
                      <option value="Alexandria">Alexandria</option>
                      <option value="Giza">Giza</option>
                    </select>
                  </div>
                  <div className="col-md-3 d-flex gap-2">
                    <button className="btn btn-brand flex-fill" type="submit">Filter</button>
                    <button className="btn btn-outline-brand" type="button" onClick={resetFilters}>Reset</button>
                  </div>
                </div>
              </form>

              {programs.length === 0 ? (
                <div className="clean-panel p-5 text-center text-secondary">No open programs found for those filters.</div>
              ) : (
                <div className="row g-4">
                  {programs.map((program) => (
                    <ProgramCard key={program.id} program={program} onApply={apply} />
                  ))}
                </div>
              )}
            </div>
          )}

          {view === 'recommended' && (
            recommended.length === 0 ? (
              <div className="clean-panel p-5 text-center text-secondary">
                No open programs match all of your saved preferences right now.
              </div>
            ) : (
              <div className="row g-4">
                {recommended.map((program) => (
                  <ProgramCard key={program.id} program={program} onApply={apply} />
                ))}
              </div>
            )
          )}

          {view === 'applications' && (
            <div className="row g-4">
              <div className="col-lg-7">
                <h2 className="h5 fw-bold mb-3">My applications ({applications.length})</h2>
                {applications.length === 0 ? (
                  <div className="clean-panel p-4 text-secondary">You have not applied to any programs yet.</div>
                ) : (
                  applications.map((item) => (
                    <div key={item.id} className="clean-panel p-4 mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong>{item.title}</strong>
                        <span className={badgeForStatus(item.status)}>{item.status}</span>
                      </div>
                      <p className="small text-secondary mb-2">{item.org_name}</p>
                      {item.status === 'accepted' && (
                        hasPendingLog(item.id) ? (
                          <div className="pt-3 border-top small text-secondary">
                            Pending NGO verification. You can log more hours once your current submission is reviewed.
                          </div>
                        ) : (
                          <div className="d-flex gap-2 align-items-center pt-3 border-top">
                            <input
                              className="form-control form-control-sm field-input"
                              style={{ maxWidth: 110 }}
                              type="number"
                              step="0.5"
                              min="0.5"
                              max="24"
                              value={hoursByApp[item.id] !== undefined ? hoursByApp[item.id] : '2'}
                              onChange={(e) => setHoursByApp({ ...hoursByApp, [item.id]: e.target.value })}
                            />
                            <button className="btn btn-brand btn-sm" onClick={() => logHours(item.id)}>
                              Log hours
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="col-lg-5">
                <h2 className="h5 fw-bold mb-3">Verified hours ({verifiedHours.toFixed(1)}h)</h2>
                {logs.length === 0 ? (
                  <div className="clean-panel p-4 text-secondary">No hours logged yet.</div>
                ) : (
                  <div className="clean-panel p-3">
                    {logs.map((log) => (
                      <div key={log.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <div>
                          <div className="fw-semibold small">{log.title}</div>
                          <div className="small text-secondary">{log.hours_logged} hours, {log.org_name}</div>
                        </div>
                        <span className={log.verified_by ? 'status-pill status-open' : 'status-pill status-pending'}>
                          {log.verified_by ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {view === 'ngo-apply' && (
            <div style={{ maxWidth: 620 }}>
              {ngoProfile ? (
                <div className="clean-panel p-4">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h2 className="h5 fw-bold mb-0">{ngoProfile.org_name}</h2>
                    <span className={badgeForStatus(ngoProfile.verification_status)}>
                      {ngoProfile.verification_status}
                    </span>
                  </div>
                  <p className="text-secondary small mb-2">{ngoProfile.description || 'No description provided.'}</p>
                  <p className="small text-secondary mb-0">
                    Once approved, log out and sign back in to open your NGO dashboard.
                  </p>
                </div>
              ) : (
                <form onSubmit={submitNgoRequest} className="clean-panel p-4">
                  <label className="form-label small fw-semibold">Organization name</label>
                  <input
                    className="form-control field-input mb-3"
                    placeholder="e.g. Green Cairo"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />

                  <label className="form-label small fw-semibold">Description</label>
                  <textarea
                    className="form-control field-input mb-3"
                    rows="3"
                    placeholder="Tell us about your organization and volunteer programs"
                    value={orgDesc}
                    onChange={(e) => setOrgDesc(e.target.value)}
                  />

                  <button className="btn btn-brand" type="submit">Submit for approval</button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function ProgramCard({ program, onApply }) {
  const filled = Number(program.accepted_count)
  const max = Number(program.max_volunteers)
  const isFull = filled >= max

  return (
    <div className="col-md-6 col-lg-4">
      <div className="clean-panel h-100 p-4 lift d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="tag-pill">{program.cause}</span>
          <span className="small text-secondary">{program.location}, {program.availability}</span>
        </div>
        <h3 className="h5 fw-bold mb-1">{program.title}</h3>
        <p className="small text-secondary mb-2">Hosted by {program.org_name}</p>
        <p className="small text-secondary flex-grow-1">{program.description}</p>
        <div className="d-flex justify-content-between align-items-center pt-3 mt-2 border-top">
          <span className="small text-secondary">{filled} / {max} volunteers</span>
          <button
            className="btn btn-brand btn-sm"
            disabled={isFull}
            onClick={() => onApply(program.id)}
          >
            {isFull ? 'Full' : 'Apply'}
          </button>
        </div>
      </div>
    </div>
  )
}
