import cors from 'cors'
import express from 'express'
import { CLIENT_URL, PORT, getDatabaseConfig } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import assessmentRoutes from './routes/assessmentRoutes.js'
import healthRoutes from './routes/healthRoutes.js'

const app = express()

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

app.use('/api', healthRoutes)
app.use('/api/assessments', assessmentRoutes)
app.use(notFound)
app.use(errorHandler)

let server
let shuttingDown = false

async function shutdown() {
  if (shuttingDown) return
  shuttingDown = true
  try {
    // Finish pending requests before releasing the database connection.
    if (server?.listening) {
      await new Promise(resolve => server.close(resolve))
    }
    await disconnectDB()
  } catch {
    console.error('Could not close the server cleanly.')
    process.exitCode = 1
  }
}

async function startServer() {
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }
  const config = getDatabaseConfig()
  try {
    await connectDB(config)
  } catch {
    // A raw driver error can include connection details.
    throw new Error('MongoDB connection failed. Check the database settings and network access.')
  }

  console.log('MongoDB connected')
  server = app.listen(PORT, error => {
    if (error) {
      console.error('Cannot start the API. Check whether the port is available.')
      process.exitCode = 1
      void shutdown()
      return
    }
    console.log(`RoundClock API is running on http://localhost:${PORT}`)
  })
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

startServer().catch(async error => {
  console.error(error.message)
  process.exitCode = 1
  await shutdown()
})
