require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const connectDB = require('./config/db')
const requestLogger = require('./middleware/requestLogger')
const authRoutes = require('./routes/auth')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(requestLogger)
app.use(express.json())

app.use('/api/v1/auth', authRoutes)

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

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  const statusCode =
    error.code === 11000
      ? 409
      : error.name === 'ValidationError'
        ? 400
        : error.statusCode || error.status || 500

  const message =
    error.code === 11000
      ? 'Email is already registered.'
      : statusCode >= 500
        ? 'Internal server error.'
        : error.name === 'ValidationError'
          ? 'Request validation failed.'
          : error.statusCode
            ? error.message
            : 'Invalid request.'

  return res.status(statusCode).json({
    success: false,
    message,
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
