import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { once } from 'node:events'
import {
  validateAssessmentId,
  validateAssessmentQuery,
  validateCreateAssessment,
  validateUpdateAssessment,
} from '../middleware/assessmentValidation.js'

async function createValidationServer(t) {
  const app = express()
  app.use(express.json())
  app.post('/create', validateCreateAssessment, (_req, res) => res.sendStatus(204))
  app.patch('/update', validateUpdateAssessment, (_req, res) => res.sendStatus(204))
  app.get('/id/:id', validateAssessmentId, (_req, res) => res.sendStatus(204))
  app.get('/query', validateAssessmentQuery, (_req, res) => res.sendStatus(204))

  const server = app.listen(0, '127.0.0.1')
  t.after(() => new Promise(resolve => server.close(resolve)))
  await once(server, 'listening')
  return `http://127.0.0.1:${server.address().port}`
}

async function postJson(url, body) {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function patchJson(url, body) {
  return fetch(url, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('create validation accepts valid data and rejects missing required fields', async t => {
  const baseUrl = await createValidationServer(t)
  const valid = await postJson(`${baseUrl}/create`, {
    company: 'Example Co',
    role: 'Developer Intern',
    receivedAt: '2026-12-17T12:00:00.000Z',
    durationHours: 24,
  })
  assert.equal(valid.status, 204)

  const missing = await postJson(`${baseUrl}/create`, {
    company: 'Example Co',
  })
  assert.equal(missing.status, 400)
  assert.equal((await missing.json()).status, 'error')
})

test('create validation rejects invalid dates, durations, and protected fields', async t => {
  const baseUrl = await createValidationServer(t)
  const validFields = {
    company: 'Example Co',
    role: 'Developer Intern',
    receivedAt: '2026-12-17T12:00:00.000Z',
    durationHours: 24,
  }

  for (const fields of [
    { receivedAt: 'not-a-date' },
    { receivedAt: '2026-12-17' },
    { receivedAt: '2026-12-17T12:00:00' },
    { receivedAt: '2026-12' },
    { receivedAt: 1765972800000 },
    { company: 123 },
    { durationHours: 0 },
    { durationHours: 1.5 },
    { durationHours: 721 },
    { dueAt: '2026-12-18T12:00:00.000Z' },
    { _id: '507f1f77bcf86cd799439011' },
  ]) {
    const response = await postJson(`${baseUrl}/create`, {
      ...validFields,
      ...fields,
    })
    assert.equal(response.status, 400, JSON.stringify(fields))
  }
})

test('partial update validates provided fields and rejects empty updates', async t => {
  const baseUrl = await createValidationServer(t)
  assert.equal((await patchJson(`${baseUrl}/update`, { status: 'In Progress' })).status, 204)
  assert.equal(
    (await patchJson(`${baseUrl}/update`, {
      receivedAt: '2026-12-17T12:00:00+05:30',
    })).status,
    204
  )
  assert.equal((await patchJson(`${baseUrl}/update`, {})).status, 400)
  for (const receivedAt of [
    'invalid',
    '2026-12-17',
    '2026-12-17T12:00:00',
    '2026-12',
  ]) {
    assert.equal(
      (await patchJson(`${baseUrl}/update`, { receivedAt })).status,
      400,
      receivedAt
    )
  }
  assert.equal((await patchJson(`${baseUrl}/update`, { notes: '' })).status, 204)
})

test('ID and list query validation rejects invalid and unknown input', async t => {
  const baseUrl = await createValidationServer(t)
  assert.equal((await fetch(`${baseUrl}/id/not-an-object-id`)).status, 400)
  assert.equal((await fetch(`${baseUrl}/query?status=Unknown`)).status, 400)
  assert.equal((await fetch(`${baseUrl}/query?urgency=Late`)).status, 400)
  assert.equal(
    (await fetch(`${baseUrl}/query?urgency=Upcoming&urgency=Late`)).status,
    400
  )
  assert.equal((await fetch(`${baseUrl}/query?dueAt=anything`)).status, 400)
  assert.equal(
    (await fetch(`${baseUrl}/query?urgency=Upcoming&urgency=Due%20Soon`)).status,
    204
  )
  assert.equal(
    (await fetch(`${baseUrl}/query?role=Engineer&role=Designer`)).status,
    204
  )
})
