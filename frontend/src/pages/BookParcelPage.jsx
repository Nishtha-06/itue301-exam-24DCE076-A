import { useEffect, useState } from 'react'
import api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

function BookParcelPage() {
  const { token } = useAuth()
  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [isLoadingHubs, setIsLoadingHubs] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function loadHubs() {
      try {
        const response = await api.get('/hubs')
        if (isCurrent) {
          setHubs(response.data.hubs.filter((hub) => hub.isOperational))
        }
      } catch (requestError) {
        if (isCurrent) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load operational hubs.'
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoadingHubs(false)
        }
      }
    }

    loadHubs()
    return () => {
      isCurrent = false
    }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBooking(null)
    setIsSubmitting(true)

    try {
      const response = await api.post(
        '/parcels',
        {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setBooking(response.data.parcel)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to book this parcel. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">New shipment</p>
          <h1>Book a parcel</h1>
          <p>Enter the shipment details and we’ll calculate the charge.</p>
        </div>
        <span className="heading-mark" aria-hidden="true">01</span>
      </div>

      <div className="form-panel booking-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Origin hub
            <select
              value={originHubId}
              onChange={(event) => setOriginHubId(event.target.value)}
              required
              disabled={isLoadingHubs || hubs.length === 0}
            >
              <option value="">
                {isLoadingHubs ? 'Loading hubs…' : 'Choose an operational hub'}
              </option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} · {hub.city}
                </option>
              ))}
            </select>
          </label>

          <div className="form-row">
            <label>
              Destination city
              <input
                type="text"
                value={destinationCity}
                onChange={(event) => setDestinationCity(event.target.value)}
                placeholder="e.g. Jaipur"
                required
              />
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                placeholder="0.1 – 30"
                required
              />
            </label>
          </div>

          <label>
            Service type
            <select
              value={serviceType}
              onChange={(event) => setServiceType(event.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>

          <p className="form-hint">
            Final charge is calculated securely by the server.
          </p>

          {error && <p className="form-error" role="alert">{error}</p>}

          {!isLoadingHubs && hubs.length === 0 && !error && (
            <p className="empty-note">There are no operational hubs available right now.</p>
          )}

          <button
            className="button button-primary"
            disabled={isSubmitting || isLoadingHubs || hubs.length === 0}
          >
            {isSubmitting ? 'Booking parcel…' : 'Confirm booking'}
          </button>
        </form>
      </div>

      {booking && (
        <div className="confirmation-panel" role="status">
          <span className="confirmation-icon" aria-hidden="true">✓</span>
          <div>
            <p className="eyebrow">Booking confirmed</p>
            <h2>{booking.trackingId}</h2>
            <p>
              {booking.destinationCity} · ₹
              {Number(booking.charge).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

export default BookParcelPage
