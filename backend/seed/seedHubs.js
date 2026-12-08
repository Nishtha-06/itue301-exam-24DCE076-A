require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Hub = require('../models/Hub')

const hubs = [
  {
    name: 'SwiftParcel Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'SwiftParcel North Hub',
    city: 'New Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'SwiftParcel Regional Hub',
    city: 'Pune',
    pincode: '411001',
    isOperational: false,
  },
]

async function seedHubs() {
  await connectDB()

  try {
    for (const hub of hubs) {
      await Hub.updateOne(
        { name: hub.name, city: hub.city, pincode: hub.pincode },
        { $setOnInsert: hub },
        { upsert: true }
      )
    }

    console.log('Hub seed data inserted or already present.')
  } finally {
    await mongoose.disconnect()
  }
}

seedHubs().catch((error) => {
  console.error(`Hub seeding failed: ${error.message}`)
  process.exitCode = 1
})
