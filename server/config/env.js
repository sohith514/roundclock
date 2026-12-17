import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

// Resolve the file relative to this module, even when started from the repo root.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

export const PORT = Number(process.env.PORT ?? 5000)
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
export const NODE_ENV = process.env.NODE_ENV || 'development'

export function getDatabaseConfig() {
  const required = ['MONGODB_URI', 'MONGODB_USER', 'MONGODB_PASSWORD']
  const missing = required.filter(key => !process.env[key]?.trim())
  if (missing.length) {
    throw new Error(`Missing settings in server/.env: ${missing.join(', ')}`)
  }

  const uri = process.env.MONGODB_URI
  if (!/^mongodb(?:\+srv)?:\/\/[^/@\s]+\/[^/?\s]+(?:\?[^\s]*)?$/.test(uri)) {
    throw new Error('MONGODB_URI needs a host and database name. Supply credentials separately.')
  }

  return { uri, user: process.env.MONGODB_USER, pass: process.env.MONGODB_PASSWORD }
}
