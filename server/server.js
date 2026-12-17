import cors from 'cors'
import express from 'express'
import { CLIENT_URL, PORT } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import healthRoutes from './routes/healthRoutes.js'

const app = express()

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

app.use('/api', healthRoutes)
app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`RoundClock API is running on http://localhost:${PORT}`)
})
