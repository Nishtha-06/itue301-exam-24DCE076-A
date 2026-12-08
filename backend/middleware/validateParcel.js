module.exports = function validateParcel(req, res, next) {
  const body = req.body
  const destinationCity =
    body && typeof body.destinationCity === 'string'
      ? body.destinationCity.trim()
      : ''
  const { weightKg, serviceType } = body || {}

  if (!destinationCity) {
    return res.status(400).json({
      success: false,
      message: 'A destination city is required.',
    })
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({
      success: false,
      message: 'Weight must be a number between 0.1 and 30 kg.',
    })
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'Service type must be standard or express.',
    })
  }

  return next()
}
