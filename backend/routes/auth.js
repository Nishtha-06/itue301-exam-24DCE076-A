const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Customer = require('../models/Customer')

const router = express.Router()
const SALT_ROUNDS = 10

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured')
    error.statusCode = 500
    throw error
  }

  return process.env.JWT_SECRET
}

function customerDetails(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  }
}

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required.',
    })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const existingCustomer = await Customer.findOne({ email: normalizedEmail })

  if (existingCustomer) {
    return res.status(409).json({
      success: false,
      message: 'Email is already registered.',
    })
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)
  const customer = await Customer.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone,
    role: 'customer',
  })

  return res.status(201).json({
    success: true,
    customer: customerDetails(customer),
  })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    })
  }

  const customer = await Customer.findOne({
    email: email.trim().toLowerCase(),
  }).select('+password')

  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    })
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    getJwtSecret(),
    { expiresIn: '1h' }
  )

  return res.json({
    success: true,
    token,
    customer: customerDetails(customer),
  })
})

module.exports = router
