require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const connectDB = require('./config/db')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'MERN Practical Exam API is running' })
})

app.get('/api/test', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: isConnected
      ? 'Backend and MongoDB are working.'
      : 'Backend is running, but MongoDB is not connected.',
  })
})

async function startServer() {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB connection failed. Make sure the MongoDB Community Server service is running on 127.0.0.1:27017.')
    console.error(error.message)
    process.exit(1)
  }
}

startServer()
