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
    <section className="auth-wrap">
      <div className="band-inner">
        <div className="row align-items-center justify-content-center g-5">
          <div className="col-lg-5">
            <h1 className="display-title mb-3" style={{ fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', color: '#102a1f' }}>
              Start giving back today.
            </h1>
            <p className="fs-5 text-secondary mb-0">
              Tell us your preferred cause, city, and schedule so we can match you with programs across Egypt.
            </p>
          </div>
          <div className="col-lg-5">
            <form onSubmit={submit} className="clean-panel p-4 p-md-5 shadow-sm">
              <h2 className="h4 fw-bold mb-3">Create an account</h2>

              <label className="form-label small fw-semibold">Username</label>
              <input className="form-control field-input mb-2" placeholder="Your name" value={form.username} onChange={(e) => setField('username', e.target.value)} />

              <label className="form-label small fw-semibold">Email</label>
              <input className="form-control field-input mb-2" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setField('email', e.target.value)} />

              <label className="form-label small fw-semibold">Password</label>
              <input className="form-control field-input mb-3" type="password" placeholder="At least 8 chars, upper, number, symbol" value={form.password} onChange={(e) => setField('password', e.target.value)} />

              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Cause</label>
                  <input className="form-control field-input" value={form.preferredCause} onChange={(e) => setField('preferredCause', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">City</label>
                  <input className="form-control field-input" value={form.location} onChange={(e) => setField('location', e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Availability</label>
                  <input className="form-control field-input" value={form.availability} onChange={(e) => setField('availability', e.target.value)} />
                </div>
              </div>

              <button className="btn btn-brand w-100 mb-2" type="submit">Create account</button>
              <button className="btn btn-link btn-sm text-dark w-100" type="button" onClick={goLogin}>
                Already have an account? Log in
              </button>
              {message && <p className="mt-3 mb-0 text-danger small">{message}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
