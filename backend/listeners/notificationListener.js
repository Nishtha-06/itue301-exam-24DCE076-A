const parcelEvents = require('../events/parcelEvents')

parcelEvents.on(
  'parcel-booked',
  async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(
        '[NOTIFY] start',
        new Date().toISOString(),
        trackingId,
        destinationCity,
        email
      )

      await new Promise((resolve) => setTimeout(resolve, 2000))

      console.log(
        '[NOTIFY] done',
        new Date().toISOString(),
        trackingId,
        destinationCity,
        email
      )
    } catch (error) {
      console.error('[NOTIFY] error', error)
    }
  }
)
