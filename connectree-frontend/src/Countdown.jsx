import { useEffect, useState } from 'react'
import { api } from './api'

const highlights = [
  ['500+ Kids', 'Free tickets, rides, and snacks for kids who otherwise could not go.'],
  ['Dec 16 to 22', 'Opening week community screenings hosted with local NGOs across Egypt.'],
  ['Volunteer Roles', 'Welcome guests, guide groups, hand out snacks, and log your hours.']
]

export default function Countdown({ onJoin, ctaLabel = 'Volunteer for Cinema Week' }) {
  const [info, setInfo] = useState(null)
  const [remainingMs, setRemainingMs] = useState(null)
  const [message, setMessage] = useState('')

  async function syncTime() {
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
    syncTime()
    const syncTimer = setInterval(syncTime, 60000)
    return () => clearInterval(syncTimer)
  }, [])

  useEffect(() => {
    const tickTimer = setInterval(() => {
      setRemainingMs((prev) => {
        if (prev === null) return null
        return Math.max(0, prev - 1000)
      })
    }, 1000)
    return () => clearInterval(tickTimer)
  }, [])

  function pad(n) {
    return String(n).padStart(2, '0')
  }

  const ms = remainingMs === null ? 0 : remainingMs
  const days = Math.floor(ms / 86400000)
  const hours = Math.floor((ms % 86400000) / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)

  return (
    <section id="cinema-week" className="band-forest screen-band">
      <div className="band-inner text-center">
        <p className="small text-uppercase fw-semibold mb-2" style={{ letterSpacing: '0.14em', color: '#b7c7bc' }}>
          Featured Campaign | Egypt Premiere, December 16, 2026
        </p>
        <h2 className="display-title mb-3" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', color: '#ffffff' }}>
          Doomsday for All - Community Cinema Week
        </h2>
        <p className="mx-auto mb-4" style={{ maxWidth: 660, color: 'rgba(244, 246, 238, 0.82)' }}>
          We are teaming up with local NGOs in Cairo and Alexandria to host free opening-week screenings of Avengers: Doomsday for kids and families who cannot afford tickets.
        </p>

        {message ? (
          <p className="text-warning">{message}</p>
        ) : !info || remainingMs === null ? (
          <p style={{ color: '#b7c7bc' }}>Loading...</p>
        ) : remainingMs === 0 ? (
          <p className="display-title" style={{ fontSize: '3rem', color: '#ff5a2f' }}>Cinema Week Is Live</p>
        ) : (
          <div className="my-4">
            <div className="countdown-digits">
              {pad(days)}:{pad(hours)}:{pad(minutes)}:{pad(seconds)}
            </div>
            <div className="countdown-labels">
              <span>Days</span>
              <span>Hours</span>
              <span>Minutes</span>
              <span>Seconds</span>
            </div>
          </div>
        )}

        {onJoin && (
          <div className="mt-4 mb-5">
            <button className="btn btn-accent btn-lg" onClick={onJoin}>
              {ctaLabel}
            </button>
          </div>
        )}

        <div className="row g-3 mt-2">
          {highlights.map(([title, desc]) => (
            <div key={title} className="col-md-4">
              <div className="campaign-note h-100">
                <h3 className="display-title h5 mb-2" style={{ color: '#ffffff' }}>{title}</h3>
                <p className="small mb-0" style={{ color: 'rgba(244, 246, 238, 0.78)' }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
