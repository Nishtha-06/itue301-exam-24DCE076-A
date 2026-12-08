const statusLabels = {
  booked: 'Booked',
  'in-transit': 'In transit',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusClass = status ? status.replace(/[^a-z0-9]+/gi, '-') : 'unknown'

  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <div>
          <p className="eyebrow">Tracking ID</p>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-badge status-${statusClass}`}>
          {statusLabels[status] || status}
        </span>
      </div>

      <div className="parcel-details">
        <div>
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span>Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span>Service</span>
          <strong>
            {serviceType === 'express' ? (
              <span className="service-express">Express</span>
            ) : (
              'Standard'
            )}
          </strong>
        </div>
        <div>
          <span>Charge</span>
          <strong>₹{Number(charge).toLocaleString('en-IN')}</strong>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            className="button button-quiet"
            type="button"
            onClick={() => onCancel(trackingId)}
          >
            Cancel parcel
          </button>
        </div>
      )}
    </article>
  )
}

export default ParcelCard
