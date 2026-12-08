const crypto = require('crypto')
const express = require('express')
const mongoose = require('mongoose')
const Hub = require('../models/Hub')
const Parcel = require('../models/Parcel')
const Customer = require('../models/Customer')
const parcelEvents = require('../events/parcelEvents')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateParcel = require('../middleware/validateParcel')

const router = express.Router()
const DELIVERY_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
]

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res) => {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body

    if (
      typeof originHubId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(originHubId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid originHubId is required.',
      })
    }

    const originHub = await Hub.findOne({
      _id: originHubId,
      isOperational: true,
    })

    if (!originHub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational.',
      })
    }

    const serviceMultiplier = serviceType === 'express' ? 1.5 : 1
    const charge = Math.round((50 + 20 * weightKg) * serviceMultiplier)
    const trackingId = `SP${Date.now()}${crypto.randomInt(100000, 1000000)}`
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
    })

    const customer = await Customer.findById(req.user.id).select('email')
    if (customer) {
      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email,
      })
    }

    return res.status(201).json({
      success: true,
      parcel,
      trackingId: parcel.trackingId,
    })
  }
)

router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city')

  return res.json({
    success: true,
    parcels,
  })
})

router.patch(
  '/:id/cancel',
  authGuard,
  authorize('customer'),
  async (req, res) => {
    const parcel = await Parcel.findById(req.params.id)

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      })
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own parcels.',
      })
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled.',
      })
    }

    parcel.status = 'cancelled'
    await parcel.save()

    return res.json({
      success: true,
      parcel,
    })
  }
)

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res) => {
    const parcel = await Parcel.findById(req.params.id)

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      })
    }

    const currentStatusIndex = DELIVERY_STATUSES.indexOf(parcel.status)
    const nextStatus = DELIVERY_STATUSES[currentStatusIndex + 1]

    if (
      currentStatusIndex < 0 ||
      currentStatusIndex >= DELIVERY_STATUSES.length - 1 ||
      !req.body ||
      req.body.status !== nextStatus
    ) {
      return res.status(400).json({
        success: false,
        message: 'Parcel status can only move forward by one step.',
      })
    }

    parcel.status = nextStatus
    await parcel.save()

    return res.json({
      success: true,
      parcel,
    })
  }
)

module.exports = router
