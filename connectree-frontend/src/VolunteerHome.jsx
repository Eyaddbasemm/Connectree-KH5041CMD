import { useEffect, useState } from 'react'
import { api } from './api'

export default function VolunteerHome({ view }) {
  const [programs, setPrograms] = useState([])
  const [recommended, setRecommended] = useState([])
  const [applications, setApplications] = useState([])
  const [hours, setHours] = useState('2')
  const [message, setMessage] = useState('')

  async function load() {
    const programData = await api('/api/v1/programs')
    const recommendData = await api('/api/v1/recommendations')
    const applicationData = await api('/api/v1/applications/mine')
    setPrograms(programData.programs)
    setRecommended(recommendData.programs)
    setApplications(applicationData.applications)
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message))
  }, [])

  async function apply(programId) {
    try {
      await api('/api/v1/applications', { method: 'POST', body: { programId } })
      setMessage('Application submitted')
      await load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function logHours(applicationId) {
    try {
      await api('/api/v1/attendance', { method: 'POST', body: { applicationId, hours: Number(hours) } })
      setMessage('Hours logged')
    } catch (err) {
      setMessage(err.message)
    }
  }

  const list = view === 'recommended' ? recommended : programs

  return (
    <div>
      <p className="text-danger">{message}</p>
      {view !== 'applications' && (
        <div className="row g-3">
          {list.map((program) => (
            <ProgramCard key={program.id} program={program} onApply={apply} />
          ))}
        </div>
      )}
      {view === 'applications' && applications.map((item) => (
        <div key={item.id} className="card border-0 shadow-sm p-3 mb-2">
          <strong>{item.title}</strong>
          <span className="ms-2 badge text-bg-secondary">{item.status}</span>
          {item.status === 'accepted' && (
            <div className="d-flex gap-2 mt-2">
              <input className="form-control" value={hours} onChange={(e) => setHours(e.target.value)} />
              <button className="btn btn-outline-success" onClick={() => logHours(item.id)}>Log hours</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ProgramCard({ program, onApply }) {
  return (
    <div className="col-md-4">
      <div className="card h-100 border-0 shadow-sm p-3 lift">
        <h3 className="h5">{program.title}</h3>
        <p className="mb-1">{program.org_name}</p>
        <p className="text-secondary mb-2">{program.cause} ? {program.location} ? {program.availability}</p>
        <p className="small">{program.accepted_count} / {program.max_volunteers} volunteers</p>
        <button className="btn btn-success btn-sm" onClick={() => onApply(program.id)}>Apply</button>
      </div>
    </div>
  )
}
