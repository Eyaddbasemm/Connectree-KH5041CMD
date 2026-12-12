import { useState } from 'react'
import { API_URL, api, clientId } from './api'

export default function Signup({ onSuccess, goLogin }) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    preferredCause: '',
    location: '',
    availability: ''
  })
  const [isNgo, setIsNgo] = useState(false)
  const [orgName, setOrgName] = useState('')
  const [orgDesc, setOrgDesc] = useState('')
  const [message, setMessage] = useState('')

  function setField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function submit(e) {
    e.preventDefault()
    setMessage('')

    if (isNgo && !orgName.trim()) {
      setMessage('Organization name is required')
      return
    }

    const res = await fetch(API_URL + '/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ ...form, clientId: clientId() })
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setMessage(data.message || 'Signup failed')
      return
    }

    if (isNgo) {
      try {
        await api('/api/v1/ngos/apply', {
          method: 'POST',
          body: { orgName: orgName.trim(), description: orgDesc.trim() }
        })
      } catch (err) {
        setMessage(err.message)
      }
    }

    onSuccess(data.user)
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
              Create an account to join volunteer programs across Egypt, or submit your organization for admin verification.
            </p>
          </div>
          <div className="col-lg-5">
            <form onSubmit={submit} className="clean-panel p-4 p-md-5 shadow-sm">
              <h2 className="h4 fw-bold mb-1">Create an account</h2>
              <p className="small text-secondary mb-3">Fields marked with * are required.</p>

              <label className="form-label small fw-semibold">Username *</label>
              <input
                className="form-control field-input mb-2"
                required
                placeholder="Your name"
                value={form.username}
                onChange={(e) => setField('username', e.target.value)}
              />

              <label className="form-label small fw-semibold">Email *</label>
              <input
                className="form-control field-input mb-2"
                required
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
              />

              <label className="form-label small fw-semibold">Password *</label>
              <input
                className="form-control field-input mb-3"
                required
                type="password"
                placeholder="At least 8 chars, upper, number, symbol"
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
              />

              <p className="small fw-semibold text-secondary mb-2">Volunteer preferences (optional)</p>
              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <label className="form-label small text-secondary">Cause</label>
                  <select className="form-select field-input" value={form.preferredCause} onChange={(e) => setField('preferredCause', e.target.value)}>
                    <option value="">Skip</option>
                    <option value="Environment">Environment</option>
                    <option value="Education">Education</option>
                    <option value="Community">Community</option>
                    <option value="Healthcare">Healthcare</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small text-secondary">City</label>
                  <select className="form-select field-input" value={form.location} onChange={(e) => setField('location', e.target.value)}>
                    <option value="">Skip</option>
                    <option value="Cairo">Cairo</option>
                    <option value="Alexandria">Alexandria</option>
                    <option value="Giza">Giza</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small text-secondary">Availability</label>
                  <select className="form-select field-input" value={form.availability} onChange={(e) => setField('availability', e.target.value)}>
                    <option value="">Skip</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div className="form-check mb-3">
                <input
                  id="ngoCheck"
                  className="form-check-input"
                  type="checkbox"
                  checked={isNgo}
                  onChange={(e) => setIsNgo(e.target.checked)}
                />
                <label className="form-check-label small fw-semibold" htmlFor="ngoCheck">
                  I am registering on behalf of an NGO (requires admin approval)
                </label>
              </div>

              {isNgo && (
                <div className="p-3 mb-3 rounded border" style={{ background: '#f5f7f2' }}>
                  <label className="form-label small fw-semibold">Organization name *</label>
                  <input
                    className="form-control field-input mb-2"
                    placeholder="e.g. Green Cairo"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />
                  <label className="form-label small text-secondary">Description (optional)</label>
                  <textarea
                    className="form-control field-input"
                    rows="2"
                    placeholder="What your organization does"
                    value={orgDesc}
                    onChange={(e) => setOrgDesc(e.target.value)}
                  />
                </div>
              )}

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
