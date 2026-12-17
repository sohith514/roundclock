import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { once } from 'node:events'
import healthRoutes from '../routes/healthRoutes.js'

test('GET /api/health returns 503 when MongoDB is disconnected', async t => {
  const app = express()
  app.use('/api', healthRoutes)
  const server = app.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = `http://127.0.0.1:${server.address().port}/api/health`
  const response = await fetch(url)
  assert.equal(response.status, 503)
  assert.equal((await response.json()).database, 'disconnected')
})
