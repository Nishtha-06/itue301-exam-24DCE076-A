const jwt = require('jsonwebtoken')

module.exports = function authGuard(req, res, next) {
  const authorization = req.get('Authorization') || ''
  const match = /^Bearer\s+(\S+)$/i.exec(authorization)

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is required.',
    })
  }

  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured')
    error.statusCode = 500
    return next(error)
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET)

    if (
      typeof payload === 'string' ||
      typeof payload.id !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      })
    }

    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    })
  }
}
