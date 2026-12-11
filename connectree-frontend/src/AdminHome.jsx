import { useEffect, useState } from 'react'
import { api } from './api'

const statuses = ['pending', 'approved', 'rejected']

function pillForStatus(status) {
  if (status === 'approved') return 'status-pill status-open'
  if (status === 'rejected') return 'status-pill status-rejected'
  return 'status-pill status-pending'
}

export default function AdminHome() {
  const [status, setStatus] = useState('pending')
  const [ngos, setNgos] = useState([])
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  async function load(nextStatus = status) {
    const data = await api('/api/v1/ngos?status=' + nextStatus)
    setNgos(data.ngos)
  }

  useEffect(() => {
    load(status).catch((err) => setFeedback({ type: 'danger', text: err.message }))
  }, [status])

  async function review(id, nextStatus) {
    try {
      await api('/api/v1/ngos/' + id + '/verify', { method: 'PATCH', body: { status: nextStatus } })
      setFeedback({ type: 'success', text: 'NGO marked as ' + nextStatus + '.' })
      await load(status)
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message })
    }
  }

  return (
    <div className="workspace-wrap">
      <section className="workspace-bar">
        <div className="band-inner d-flex justify-content-between align-items-end flex-wrap gap-3">
          <div>
            <h1 className="display-title mb-1" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', color: '#ffffff' }}>
              NGO Verification
            </h1>
            <p className="mb-0" style={{ color: 'rgba(244, 246, 238, 0.78)' }}>
              Review organizations requesting access to host programs.
            </p>
          </div>
          <div className="d-flex gap-2">
            {statuses.map((item) => (
              <button
                key={item}
                className={status === item ? 'btn btn-accent btn-sm text-capitalize' : 'btn btn-outline-light btn-sm text-capitalize'}
                onClick={() => setStatus(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="band-inner">
          {feedback.text && (
            <div className={'alert alert-' + feedback.type + ' py-2 mb-4'}>{feedback.text}</div>
          )}

          {ngos.length === 0 ? (
            <div className="clean-panel p-5 text-center text-secondary">
              No {status} NGO profiles right now.
            </div>
          ) : (
            <div className="row g-4">
              {ngos.map((ngo) => (
                <div key={ngo.id} className="col-md-6">
                  <div className="clean-panel p-4 h-100 d-flex flex-column shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong>{ngo.org_name}</strong>
                      <span className={pillForStatus(ngo.verification_status)}>
                        {ngo.verification_status}
                      </span>
                    </div>
                    <p className="small text-secondary mb-2">
                      Submitted by {ngo.username} ({ngo.email})
                    </p>
                    <p className="small text-secondary flex-grow-1">{ngo.description || 'No description provided.'}</p>
                    <div className="d-flex gap-2 pt-3 border-top">
                      {ngo.verification_status !== 'approved' && (
                        <button className="btn btn-brand btn-sm" onClick={() => review(ngo.id, 'approved')}>Approve</button>
                      )}
                      {ngo.verification_status !== 'rejected' && (
                        <button className="btn btn-outline-danger-pill btn-sm" onClick={() => review(ngo.id, 'rejected')}>Reject</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
