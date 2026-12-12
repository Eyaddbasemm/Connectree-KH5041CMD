import { useEffect, useState } from 'react'
import { api } from './api'

function pillForStatus(status) {
  if (status === 'accepted') return 'status-pill status-open ms-2'
  if (status === 'rejected') return 'status-pill status-rejected ms-2'
  return 'status-pill status-pending ms-2'
}

const emptyProgram = {
  title: '',
  description: '',
  cause: 'Environment',
  location: 'Cairo',
  availability: 'Weekends',
  maxVolunteers: 10
}

export default function NgoHome() {
  const [form, setForm] = useState(emptyProgram)
  const [programs, setPrograms] = useState([])
  const [selectedProgram, setSelectedProgram] = useState(null)
  const [panelTab, setPanelTab] = useState('applications')
  const [applications, setApplications] = useState([])
  const [attendance, setAttendance] = useState({ logs: [], totals: [] })
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  async function loadPrograms() {
    const data = await api('/api/v1/programs/mine')
    setPrograms(data.programs)
  }

  useEffect(() => {
    loadPrograms().catch((err) => setFeedback({ type: 'danger', text: err.message }))
  }, [])

  function setField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function createProgram(e) {
    e.preventDefault()
    try {
      await api('/api/v1/programs', {
        method: 'POST',
        body: { ...form, maxVolunteers: Number(form.maxVolunteers) }
      })
      setFeedback({ type: 'success', text: 'Program created.' })
      setForm(emptyProgram)
      await loadPrograms()
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function toggleStatus(program) {
    const nextStatus = program.status === 'open' ? 'closed' : 'open'
    try {
      await api('/api/v1/programs/' + program.id, {
        method: 'PATCH',
        body: {
          title: program.title,
          description: program.description,
          cause: program.cause,
          location: program.location,
          availability: program.availability,
          maxVolunteers: Number(program.max_volunteers),
          status: nextStatus
        }
      })
      setFeedback({ type: 'success', text: 'Program marked as ' + nextStatus + '.' })
      await loadPrograms()
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function deleteProgram(programId) {
    try {
      await api('/api/v1/programs/' + programId, { method: 'DELETE' })
      if (selectedProgram && selectedProgram.id === programId) {
        setSelectedProgram(null)
        setApplications([])
        setAttendance({ logs: [], totals: [] })
      }
      setFeedback({ type: 'success', text: 'Program deleted.' })
      await loadPrograms()
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function openApplications(program) {
    try {
      const data = await api('/api/v1/applications/program/' + program.id)
      setSelectedProgram(program)
      setPanelTab('applications')
      setApplications(data.applications)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function openHours(program) {
    try {
      const data = await api('/api/v1/attendance/program/' + program.id)
      setSelectedProgram(program)
      setPanelTab('hours')
      setAttendance(data)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function reviewApplication(id, status) {
    try {
      await api('/api/v1/applications/' + id, { method: 'PATCH', body: { status } })
      setFeedback({ type: 'success', text: 'Application ' + status + '.' })
      await loadPrograms()
      if (selectedProgram) await openApplications(selectedProgram)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function verifyLog(logId) {
    try {
      await api('/api/v1/attendance/' + logId + '/verify', { method: 'PATCH' })
      setFeedback({ type: 'success', text: 'Hours verified.' })
      if (selectedProgram) await openHours(selectedProgram)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  async function rejectLog(logId) {
    try {
      await api('/api/v1/attendance/' + logId, { method: 'DELETE' })
      setFeedback({ type: 'success', text: 'Pending hours rejected.' })
      if (selectedProgram) await openHours(selectedProgram)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  return (
    <div className="workspace-wrap">
      <section className="workspace-bar">
        <div className="band-inner">
          <h1 className="display-title mb-1" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: '#ffffff' }}>
            NGO Dashboard
          </h1>
          <p className="mb-0" style={{ color: 'rgba(244, 246, 238, 0.78)' }}>
            Publish volunteer opportunities, review applicants, and verify service hours.
          </p>
        </div>
      </section>

      <section className="py-5">
        <div className="band-inner">
          {feedback.text && (
            <div className={'alert alert-' + feedback.type + ' py-2 mb-4'}>{feedback.text}</div>
          )}

          <div className="row g-4 align-items-start">
            <div className="col-lg-4">
              <form onSubmit={createProgram} className="clean-panel p-4 shadow-sm">
                <h2 className="display-title h4 mb-1" style={{ color: '#102a1f' }}>Publish a Program</h2>
                <p className="small text-secondary mb-4">Add a new listing for volunteers to apply to.</p>

                <label className="form-label small fw-semibold">Title</label>
                <input
                  className="form-control field-input mb-3"
                  placeholder="e.g. Nile Cleanup"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                />

                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  className="form-control field-input mb-3"
                  rows="3"
                  placeholder="What volunteers will do"
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                />

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Cause</label>
                    <select className="form-select field-input" value={form.cause} onChange={(e) => setField('cause', e.target.value)}>
                      <option value="Environment">Environment</option>
                      <option value="Education">Education</option>
                      <option value="Community">Community</option>
                      <option value="Healthcare">Healthcare</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">City</label>
                    <select className="form-select field-input" value={form.location} onChange={(e) => setField('location', e.target.value)}>
                      <option value="Cairo">Cairo</option>
                      <option value="Alexandria">Alexandria</option>
                      <option value="Giza">Giza</option>
                    </select>
                  </div>
                </div>

                <div className="row g-2 mb-4">
                  <div className="col-7">
                    <label className="form-label small fw-semibold">Availability</label>
                    <select className="form-select field-input" value={form.availability} onChange={(e) => setField('availability', e.target.value)}>
                      <option value="Weekends">Weekends</option>
                      <option value="Weekdays">Weekdays</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>
                  <div className="col-5">
                    <label className="form-label small fw-semibold">Max spots</label>
                    <input
                      className="form-control field-input"
                      type="number"
                      min="1"
                      max="500"
                      value={form.maxVolunteers}
                      onChange={(e) => setField('maxVolunteers', e.target.value)}
                    />
                  </div>
                </div>

                <button className="btn btn-brand w-100 py-2" type="submit">Create program</button>
              </form>
            </div>

            <div className="col-lg-8">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="display-title h4 mb-0" style={{ color: '#102a1f' }}>
                  Published Programs ({programs.length})
                </h2>
              </div>

              {programs.length === 0 ? (
                <div className="clean-panel p-5 text-center text-secondary">
                  You have not created any programs yet.
                </div>
              ) : (
                programs.map((program) => {
                  const filled = Number(program.accepted_count)
                  const max = Number(program.max_volunteers)
                  const percent = max > 0 ? Math.min(100, Math.round((filled / max) * 100)) : 0

                  return (
                    <div key={program.id} className="clean-panel p-4 mb-3 shadow-sm">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div>
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <h3 className="h5 fw-bold mb-0">{program.title}</h3>
                            <span className={program.status === 'open' ? 'status-pill status-open' : 'status-pill status-closed'}>
                              {program.status}
                            </span>
                          </div>
                          <div className="small text-secondary mt-1">
                            {program.cause}, {program.location}, {program.availability}
                          </div>
                        </div>
                        <span className="small fw-semibold text-secondary">
                          {filled} / {max} spots
                        </span>
                      </div>

                      <div className="capacity-track mb-3">
                        <div className="capacity-fill" style={{ width: percent + '%' }} />
                      </div>

                      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top">
                        <div className="d-flex flex-wrap gap-2">
                          <button className="btn btn-brand btn-sm" onClick={() => openApplications(program)}>Applications</button>
                          <button className="btn btn-outline-brand btn-sm" onClick={() => openHours(program)}>Hours & Totals</button>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                          <button className="btn btn-outline-brand btn-sm" onClick={() => toggleStatus(program)}>
                            {program.status === 'open' ? 'Close' : 'Reopen'}
                          </button>
                          <button className="btn btn-outline-danger-pill btn-sm" onClick={() => deleteProgram(program.id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}

              {selectedProgram && (
                <div className="clean-panel p-4 mt-4 shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <h3 className="h5 fw-bold mb-0">
                      {selectedProgram.title} - {panelTab === 'applications' ? 'Applications' : 'Hours & Totals'}
                    </h3>
                    <button className="btn btn-outline-brand btn-sm" onClick={() => setSelectedProgram(null)}>Close</button>
                  </div>

                  {panelTab === 'applications' ? (
                    applications.length === 0 ? (
                      <p className="small text-secondary mb-0">No volunteer applications yet.</p>
                    ) : (
                      applications.map((item) => (
                        <div key={item.id} className="d-flex justify-content-between align-items-center flex-wrap gap-2 py-3 border-bottom">
                          <div>
                            <strong className="small">{item.username}</strong>
                            <span className="small text-secondary ms-2">{item.email}</span>
                            <span className={pillForStatus(item.status)}>
                              {item.status}
                            </span>
                          </div>
                          <div className="d-flex gap-2">
                            <button className="btn btn-brand btn-sm" onClick={() => reviewApplication(item.id, 'accepted')}>Accept</button>
                            <button className="btn btn-outline-danger-pill btn-sm" onClick={() => reviewApplication(item.id, 'rejected')}>Reject</button>
                          </div>
                        </div>
                      ))
                    )
                  ) : (
                    <div>
                      <h4 className="h6 text-secondary mb-2">Volunteer hours summary</h4>
                      {attendance.totals.length === 0 ? (
                        <p className="small text-secondary">No hours logged for this program yet.</p>
                      ) : (
                        <table className="table table-sm mb-4">
                          <thead>
                            <tr>
                              <th>Volunteer</th>
                              <th>Total Hours</th>
                            </tr>
                          </thead>
                          <tbody>
                            {attendance.totals.map((row) => (
                              <tr key={row.volunteer_id}>
                                <td>{row.username}</td>
                                <td><strong>{Number(row.total_hours).toFixed(2)}h</strong></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}

                      <h4 className="h6 text-secondary mb-2">Individual logs</h4>
                      {attendance.logs.length === 0 ? (
                        <p className="small text-secondary mb-0">No logs to review.</p>
                      ) : (
                        attendance.logs.map((log) => (
                          <div key={log.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                            <div className="small">
                              <strong>{log.username}</strong> - {log.hours_logged} hours
                            </div>
                            {log.verified_by ? (
                              <span className="status-pill status-open">Verified</span>
                            ) : (
                              <div className="d-flex gap-2">
                                <button className="btn btn-brand btn-sm" onClick={() => verifyLog(log.id)}>Verify</button>
                                <button className="btn btn-outline-danger-pill btn-sm" onClick={() => rejectLog(log.id)}>Reject</button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
