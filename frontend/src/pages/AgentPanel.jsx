import { useState } from 'react'
import api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const nextStatuses = ['in-transit', 'out-for-delivery', 'delivered']

function AgentPanel() {
  const { token } = useAuth()
  const [parcelId, setParcelId] = useState('')
  const [status, setStatus] = useState(nextStatuses[0])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setIsSubmitting(true)

    try {
      const response = await api.patch(
        `/parcels/${parcelId.trim()}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setMessage(`Parcel status updated to ${response.data.parcel.status}.`)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update parcel status.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Agent panel</h1>
          <p>Move a parcel forward by one delivery status at a time.</p>
        </div>
        <span className="heading-mark" aria-hidden="true">AG</span>
      </div>

      <div className="form-panel booking-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Parcel database ID
            <input
              type="text"
              value={parcelId}
              onChange={(event) => setParcelId(event.target.value)}
              placeholder="Paste the parcel ID"
              required
            />
          </label>
          <label>
            New status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {nextStatuses.map((nextStatus) => (
                <option key={nextStatus} value={nextStatus}>
                  {nextStatus.replace(/-/g, ' ')}
                </option>
              ))}
            </select>
          </label>
          <p className="form-hint">
            The server will reject any status that skips or reverses a step.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button className="button button-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Update parcel status'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default AgentPanel
