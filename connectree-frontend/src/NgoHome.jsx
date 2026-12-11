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
  const [applications, setApplications] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [message, setMessage] = useState('')

  async function loadPrograms() {
    const data = await api('/api/v1/programs/mine')
    setPrograms(data.programs)
  }

  useEffect(() => {
    loadPrograms().catch((err) => setMessage(err.message))
  }, [])

  function setField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function createProgram(e) {
    e.preventDefault()
    try {
      await api('/api/v1/programs', { method: 'POST', body: form })
      setMessage('Program created')
      setForm(emptyProgram)
      await loadPrograms()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function openApplications(programId) {
    try {
      const data = await api('/api/v1/applications/program/' + programId)
      setSelectedId(programId)
      setApplications(data.applications)
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function review(id, status) {
    try {
      await api('/api/v1/applications/' + id, { method: 'PATCH', body: { status } })
      setMessage('Application ' + status)
      await openApplications(selectedId)
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function verifyHours(programId) {
    try {
      const data = await api('/api/v1/attendance/program/' + programId)
      const pending = data.logs.find((log) => !log.verified_by)
      if (!pending) {
        setMessage('No hours waiting')
        return
      }
      await api('/api/v1/attendance/' + pending.id + '/verify', { method: 'PATCH' })
      setMessage('Hours verified')
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="row g-4">
      <div className="col-md-5">
        <form onSubmit={createProgram} className="card p-3">
          <h2 className="h5">New program</h2>
          <input className="form-control mb-2" placeholder="Title" value={form.title} onChange={(e) => setField('title', e.target.value)} />
          <textarea className="form-control mb-2" placeholder="Description" value={form.description} onChange={(e) => setField('description', e.target.value)} />
          <input className="form-control mb-2" placeholder="Cause" value={form.cause} onChange={(e) => setField('cause', e.target.value)} />
          <input className="form-control mb-2" placeholder="Location" value={form.location} onChange={(e) => setField('location', e.target.value)} />
          <input className="form-control mb-2" placeholder="Availability" value={form.availability} onChange={(e) => setField('availability', e.target.value)} />
          <button className="btn btn-success" type="submit">Create</button>
        </form>
      </div>
      <div className="col-md-7">
        <p className="text-danger">{message}</p>
        <h2 className="h5">My programs</h2>
        {programs.map((program) => (
          <div key={program.id} className="card p-3 mb-2">
            <strong>{program.title}</strong>
            <div className="mt-2">
              <button className="btn btn-outline-success btn-sm me-2" onClick={() => openApplications(program.id)}>Applications</button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => verifyHours(program.id)}>Verify hours</button>
            </div>
          </div>
        ))}
        {applications.map((item) => (
          <div key={item.id} className="border rounded p-2 mb-2">
            {item.username} · {item.status}
            <button className="btn btn-success btn-sm ms-2" onClick={() => review(item.id, 'accepted')}>Accept</button>
            <button className="btn btn-outline-danger btn-sm ms-2" onClick={() => review(item.id, 'rejected')}>Reject</button>
          </div>
        ))}
      </div>
    </div>
  )
}
