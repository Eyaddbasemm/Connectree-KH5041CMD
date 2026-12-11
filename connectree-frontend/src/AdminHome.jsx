import { useEffect, useState } from 'react'
import { api } from './api'

export default function AdminHome() {
  const [ngos, setNgos] = useState([])
  const [message, setMessage] = useState('')

  async function load() {
    const data = await api('/api/v1/ngos?status=pending')
    setNgos(data.ngos)
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message))
  }, [])

  async function review(id, status) {
    try {
      await api('/api/v1/ngos/' + id + '/verify', { method: 'PATCH', body: { status } })
      setMessage(status)
      await load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div>
      <h2 className="h4">Pending NGOs</h2>
      <p className="text-danger">{message}</p>
      {ngos.map((ngo) => (
        <div key={ngo.id} className="card p-3 mb-2">
          <strong>{ngo.org_name}</strong>
          <p className="mb-2">{ngo.description}</p>
          <button className="btn btn-success btn-sm me-2" onClick={() => review(ngo.id, 'approved')}>Approve</button>
          <button className="btn btn-outline-danger btn-sm" onClick={() => review(ngo.id, 'rejected')}>Reject</button>
        </div>
      ))}
    </div>
  )
}
