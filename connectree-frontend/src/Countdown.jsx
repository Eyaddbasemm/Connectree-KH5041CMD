import { useEffect, useState } from 'react'
import { api } from './api'

export default function Countdown({ compact = false }) {
  const [info, setInfo] = useState(null)
  const [remainingMs, setRemainingMs] = useState(null)
  const [message, setMessage] = useState('')

  async function syncServerTime() {
    try {
      const data = await api('/api/v1/countdown')
      setInfo(data)
      setRemainingMs(data.remainingMs)
      setMessage('')
    } catch (err) {
      setMessage(err.message)
    }
  }

  useEffect(() => {
    syncServerTime()
    const syncTimer = setInterval(syncServerTime, 60000)
    return () => clearInterval(syncTimer)
  }, [])

  useEffect(() => {
    const tickTimer = setInterval(() => {
      setRemainingMs((prev) => (prev === null ? null : Math.max(0, prev - 1000)))
    }, 1000)
    return () => clearInterval(tickTimer)
  }, [])

  if (message) return <div className="alert alert-danger">{message}</div>
  if (!info || remainingMs === null) return <p className="text-secondary">Loading...</p>

  const days = Math.floor(remainingMs / 86400000)
  const hours = Math.floor((remainingMs % 86400000) / 3600000)
  const minutes = Math.floor((remainingMs % 3600000) / 60000)
  const seconds = Math.floor((remainingMs % 60000) / 1000)

  const units = [
    ['Days', days],
    ['Hours', hours],
    ['Minutes', minutes],
    ['Seconds', seconds]
  ]

  return (
    <div className="clean-card p-4">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
        <div>
          <span className="tag-pill mb-2">Special Event</span>
          <h2 className={compact ? 'h5 mb-1' : 'h3 mb-1'}>{info.title} — {info.place}</h2>
          <p className="text-secondary small mb-0">
            Egypt Premiere · December 16, 2026
          </p>
        </div>
      </div>

      {remainingMs === 0 ? (
        <div className="alert alert-success mb-0">Now showing in {info.place}!</div>
      ) : (
        <div className="row g-3">
          {units.map(([label, value]) => (
            <div key={label} className="col-6 col-md-3">
              <div className="countdown-box">
                <div className="countdown-number">{String(value).padStart(2, '0')}</div>
                <div className="small text-secondary mt-1">{label}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
