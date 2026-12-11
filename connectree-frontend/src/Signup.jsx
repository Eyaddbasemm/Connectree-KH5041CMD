import { useState } from 'react'
import { clientId } from './api'

export default function Signup({ onSuccess, goLogin }) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    preferredCause: 'Environment',
    location: 'Cairo',
    availability: 'Weekends'
  })
  const [message, setMessage] = useState('')

  function setField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function submit(e) {
    e.preventDefault()
    const res = await fetch('http://localhost:5000/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ ...form, clientId: clientId() })
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) onSuccess(data.user)
    else setMessage(data.message || 'Signup failed')
  }

  return (
    <div className="py-4 mx-auto" style={{ maxWidth: 480 }}>
      <form onSubmit={submit} className="card border-0 shadow-sm p-4">
        <p className="text-success fw-bold small mb-1">Join Connectree</p>
        <h1 className="h4 mb-3">Create your volunteer account</h1>

        <label className="form-label small fw-semibold">Username</label>
        <input className="form-control mb-2" placeholder="Your name" value={form.username} onChange={(e) => setField('username', e.target.value)} />

        <label className="form-label small fw-semibold">Email</label>
        <input className="form-control mb-2" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setField('email', e.target.value)} />

        <label className="form-label small fw-semibold">Password</label>
        <input className="form-control mb-3" type="password" placeholder="At least 8 chars, upper, lower, number, symbol" value={form.password} onChange={(e) => setField('password', e.target.value)} />

        <div className="row g-2 mb-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Preferred cause</label>
            <input className="form-control" value={form.preferredCause} onChange={(e) => setField('preferredCause', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Location</label>
            <input className="form-control" value={form.location} onChange={(e) => setField('location', e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Availability</label>
            <input className="form-control" value={form.availability} onChange={(e) => setField('availability', e.target.value)} />
          </div>
        </div>

        <button className="btn btn-success w-100 mb-2" type="submit">Create account</button>
        <button className="btn btn-link btn-sm text-success w-100" type="button" onClick={goLogin}>
          Already have an account? Log in
        </button>
        {message && <p className="mt-3 mb-0 text-danger small">{message}</p>}
      </form>
    </div>
  )
}
