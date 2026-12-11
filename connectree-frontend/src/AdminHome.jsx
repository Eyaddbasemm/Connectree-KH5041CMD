import { useEffect, useState } from 'react'
import { api } from './api'

const statuses = ['pending', 'approved', 'rejected']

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
    <div>
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
        <div>
          <h1 className="h3 mb-0">NGO profiles</h1>
        </div>
        <div className="d-flex gap-2">
          {statuses.map((item) => (
            <button
              key={item}
              className={status === item ? 'btn btn-brand btn-sm text-capitalize' : 'btn btn-outline-brand btn-sm text-capitalize'}
              onClick={() => setStatus(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {feedback.text && (
        <div className={'alert alert-' + feedback.type + ' py-2'}>{feedback.text}</div>
      )}

      {ngos.length === 0 ? (
        <div className="clean-card p-4 text-center text-secondary">
          No {status} NGO profiles right now.
        </div>
      ) : (
        <div className="row g-3">
          {ngos.map((ngo) => (
            <div key={ngo.id} className="col-md-6">
              <div className="clean-card p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <strong>{ngo.org_name}</strong>
                  <span className={
                    ngo.verification_status === 'approved'
                      ? 'badge text-bg-success'
                      : ngo.verification_status === 'rejected'
                        ? 'badge text-bg-danger'
                        : 'badge text-bg-warning text-dark'
                  }>
                    {ngo.verification_status}
                  </span>
                </div>
                <p className="small text-secondary mb-2">
                  Submitted by {ngo.username} ({ngo.email})
                </p>
                <p className="small text-secondary flex-grow-1">{ngo.description || 'No description provided.'}</p>
                <div className="d-flex gap-2 pt-2 border-top">
                  {ngo.verification_status !== 'approved' && (
                    <button className="btn btn-brand btn-sm" onClick={() => review(ngo.id, 'approved')}>Approve</button>
                  )}
                  {ngo.verification_status !== 'rejected' && (
                    <button className="btn btn-outline-danger btn-sm" onClick={() => review(ngo.id, 'rejected')}>Reject</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
