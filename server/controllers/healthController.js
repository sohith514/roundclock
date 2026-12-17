import { isDBConnected } from '../config/db.js'

export async function getHealth(_req, res) {
  const connected = await isDBConnected()
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    message: connected ? 'RoundClock API is healthy' : 'Database connection unavailable',
    database: connected ? 'connected' : 'disconnected',
  })
}
