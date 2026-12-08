const express = require('express')
const cache = require('../config/cache')
const Hub = require('../models/Hub')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')

const router = express.Router()
const HUBS_CACHE_KEY = 'hubs'

router.get('/', async (req, res) => {
  const cachedHubs = cache.get(HUBS_CACHE_KEY)

  if (cachedHubs !== undefined) {
    res.set('X-Cache', 'HIT')
    return res.json({
      success: true,
      hubs: cachedHubs,
    })
  }

  const hubs = await Hub.find().lean()
  cache.set(HUBS_CACHE_KEY, hubs)
  res.set('X-Cache', 'MISS')
  return res.json({
    success: true,
    hubs,
  })
})

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id)

  if (!hub) {
    return res.status(404).json({
      success: false,
      message: 'Hub not found.',
    })
  }

  if (
    req.body &&
    Object.prototype.hasOwnProperty.call(req.body, 'isOperational') &&
    typeof req.body.isOperational !== 'boolean'
  ) {
    return res.status(400).json({
      success: false,
      message: 'isOperational must be a boolean.',
    })
  }

  hub.isOperational =
    req.body && typeof req.body.isOperational === 'boolean'
      ? req.body.isOperational
      : !hub.isOperational

  await hub.save()
  cache.del(HUBS_CACHE_KEY)

  return res.json({
    success: true,
    hub,
  })
})

module.exports = router
