import { useCallback, useEffect, useState } from 'react'
import api from '../api.js'
import ParcelCard from '../components/ParcelCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function MyParcelsPage() {
  const { token } = useAuth()
  const [parcels, setParcels] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [cancellingTrackingId, setCancellingTrackingId] = useState('')

  const loadParcels = useCallback(async () => {
    setError('')

    try {
      const response = await api.get('/parcels/my', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setParcels(response.data.parcels)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to load your parcels.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadParcels()
  }, [loadParcels])

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId)
    if (!parcel) {
      return
    }

    setCancellingTrackingId(trackingId)
    setError('')

    try {
      await api.patch(
        `/parcels/${parcel._id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      await loadParcels()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || 'Unable to cancel this parcel.'
      )
    } finally {
      setCancellingTrackingId('')
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your shipments</p>
          <h1>My parcels</h1>
          <p>Track progress and manage parcels that are still booked.</p>
        </div>
        <span className="heading-mark" aria-hidden="true">02</span>
      </div>

      {error && <p className="form-error page-error" role="alert">{error}</p>}

      {isLoading ? (
        <div className="loading-panel">Loading your parcels…</div>
      ) : parcels.length > 0 ? (
        <div className="parcel-list">
          {parcels.map((parcel) => (
            <div className="parcel-list-item" key={parcel._id}>
              <ParcelCard
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={cancelParcel}
              />
              {cancellingTrackingId === parcel.trackingId && (
                <span className="inline-note">Cancelling parcel…</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-panel">
          <span className="empty-icon" aria-hidden="true">↗</span>
          <h2>No parcels yet</h2>
          <p>Your shipments will appear here after you book a parcel.</p>
        </div>
      )}
    </section>
  )
}

export default MyParcelsPage
