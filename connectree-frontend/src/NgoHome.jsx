import { useEffect, useState } from 'react'
import { api } from './api'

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

  return (
    <div>
      {feedback.text && (
        <div className={'alert alert-' + feedback.type + ' py-2'}>{feedback.text}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <form onSubmit={createProgram} className="clean-card p-4">
            <h1 className="h4 mb-3">Publish a program</h1>

            <label className="form-label small fw-semibold">Title</label>
            <input className="form-control mb-2" placeholder="e.g. Nile Cleanup" value={form.title} onChange={(e) => setField('title', e.target.value)} />

            <label className="form-label small fw-semibold">Description</label>
            <textarea className="form-control mb-2" rows="3" placeholder="What volunteers will do" value={form.description} onChange={(e) => setField('description', e.target.value)} />

            <div className="row g-2 mb-2">
              <div className="col-6">
                <label className="form-label small fw-semibold">Cause</label>
                <input className="form-control" value={form.cause} onChange={(e) => setField('cause', e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Location</label>
                <input className="form-control" value={form.location} onChange={(e) => setField('location', e.target.value)} />
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-7">
                <label className="form-label small fw-semibold">Availability</label>
                <input className="form-control" value={form.availability} onChange={(e) => setField('availability', e.target.value)} />
              </div>
              <div className="col-5">
                <label className="form-label small fw-semibold">Max spots</label>
                <input className="form-control" type="number" min="1" max="500" value={form.maxVolunteers} onChange={(e) => setField('maxVolunteers', e.target.value)} />
              </div>
            </div>

            <button className="btn btn-brand w-100" type="submit">Create program</button>
          </form>
        </div>

        <div className="col-lg-8">
          <h2 className="h4 mb-3">My programs ({programs.length})</h2>

          {programs.length === 0 ? (
            <div className="clean-card p-4 text-secondary mb-4">You have not created any programs yet.</div>
          ) : (
            programs.map((program) => (
              <div key={program.id} className="clean-card p-3 mb-3">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div>
                    <strong>{program.title}</strong>
                    <span className={program.status === 'open' ? 'badge text-bg-success ms-2' : 'badge text-bg-secondary ms-2'}>
                      {program.status}
                    </span>
                    <div className="small text-secondary mt-1">
                      {program.cause} · {program.location} · {program.availability} · {program.accepted_count}/{program.max_volunteers} accepted
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button className="btn btn-outline-brand btn-sm" onClick={() => openApplications(program)}>Applications</button>
                    <button className="btn btn-outline-brand btn-sm" onClick={() => openHours(program)}>Hours & Totals</button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleStatus(program)}>
                      {program.status === 'open' ? 'Close' : 'Reopen'}
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => deleteProgram(program.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}

          {selectedProgram && (
            <div className="clean-card p-4 mt-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="h5 mb-0">
                  {selectedProgram.title} — {panelTab === 'applications' ? 'Applications' : 'Hours & Totals'}
                </h3>
                <button className="btn btn-outline-brand btn-sm" onClick={() => setSelectedProgram(null)}>Close panel</button>
              </div>

              {panelTab === 'applications' ? (
                applications.length === 0 ? (
                  <p className="small text-secondary mb-0">No volunteer applications yet.</p>
                ) : (
                  applications.map((item) => (
                    <div key={item.id} className="d-flex justify-content-between align-items-center flex-wrap gap-2 py-2 border-bottom">
                      <div>
                        <strong className="small">{item.username}</strong>
                        <span className="small text-secondary ms-2">{item.email}</span>
                        <span className="badge text-bg-secondary ms-2">{item.status}</span>
                      </div>
                      <div className="d-flex gap-2">
                        <button className="btn btn-brand btn-sm" onClick={() => reviewApplication(item.id, 'accepted')}>Accept</button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => reviewApplication(item.id, 'rejected')}>Reject</button>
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
                          <strong>{log.username}</strong> · {log.hours_logged} hours
                        </div>
                        {log.verified_by ? (
                          <span className="badge text-bg-success">Verified</span>
                        ) : (
                          <button className="btn btn-brand btn-sm" onClick={() => verifyLog(log.id)}>Verify</button>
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
  )
}
