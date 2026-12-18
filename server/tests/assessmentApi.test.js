import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { once } from 'node:events'
import Assessment from '../models/Assessment.js'
import { errorHandler, notFound } from '../middleware/errorHandler.js'
import assessmentRoutes from '../routes/assessmentRoutes.js'

const id = '507f1f77bcf86cd799439011'

function makeAssessment({ company = 'Example Co', role = 'Developer Intern', status = 'Pending', dueAt }) {
  return new Assessment({
    _id: id,
    company,
    role,
    receivedAt: new Date(dueAt.getTime() - 24 * 60 * 60 * 1000),
    durationHours: 24,
    status,
  })
}

async function createApiServer(t) {
  const app = express()
  app.use(express.json())
  app.use('/api/assessments', assessmentRoutes)
  app.use(notFound)
  app.use(errorHandler)
  const server = app.listen(0, '127.0.0.1')
  t.after(() => new Promise(resolve => server.close(resolve)))
  await once(server, 'listening')
  return `http://127.0.0.1:${server.address().port}/api/assessments`
}

test('assessment stats endpoint returns zero counts for an empty database', async t => {
  const originalFind = Assessment.find
  Assessment.find = async () => []
  t.after(() => {
    Assessment.find = originalFind
  })

  const baseUrl = await createApiServer(t)
  const response = await fetch(`${baseUrl}/stats`)
  assert.equal(response.status, 200)
  assert.deepEqual((await response.json()).data.stats, {
    totalAssessments: 0,
    pendingAssessments: 0,
    inProgressAssessments: 0,
    submittedAssessments: 0,
    overdueAssessments: 0,
    dueSoonAssessments: 0,
    submissionPercentage: 0,
  })
})

test('assessment list applies search and multi-role filters and sorts by dueAt', async t => {
  const originalFind = Assessment.find
  let receivedFilter
  const now = new Date()
  const dueSoon = makeAssessment({
    company: 'Acme',
    role: 'Backend Engineer',
    dueAt: new Date(now.getTime() + 2 * 60 * 60 * 1000),
  })
  const upcoming = makeAssessment({
    company: 'Acme',
    role: 'Platform Engineer',
    dueAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
  })
  Assessment.find = async filter => {
    receivedFilter = filter
    return [upcoming, dueSoon]
  }
  t.after(() => {
    Assessment.find = originalFind
  })

  const baseUrl = await createApiServer(t)
  const response = await fetch(
    `${baseUrl}?search=Acme&role=Backend%20Engineer&role=Platform%20Engineer&urgency=Upcoming`
  )
  assert.equal(response.status, 200)
  assert.deepEqual(receivedFilter.$or.map(({ company, role }) => {
    const regex = company || role
    return regex.test('Acme') || regex.test('Backend Engineer')
  }), [true, true])
  assert.equal(receivedFilter.role.$in.length, 2)

  const result = await response.json()
  assert.equal(result.results, 1)
  assert.equal(result.data.assessments[0].role, 'Platform Engineer')
  assert.equal(result.data.assessments[0].urgency, 'Upcoming')

  const multiUrgencyResponse = await fetch(
    `${baseUrl}?urgency=Due%20Soon&urgency=Upcoming&urgency=Due%20Soon`
  )
  assert.equal(multiUrgencyResponse.status, 200)
  const multiUrgencyResult = await multiUrgencyResponse.json()
  assert.equal(multiUrgencyResult.results, 2)
  assert.deepEqual(
    multiUrgencyResult.data.assessments.map(item => item.urgency).sort(),
    ['Due Soon', 'Upcoming']
  )

  const sortedResponse = await fetch(baseUrl)
  const sortedResult = await sortedResponse.json()
  assert.deepEqual(
    sortedResult.data.assessments.map(item => item.role),
    ['Backend Engineer', 'Platform Engineer']
  )
})

test('CRUD routes return their documented success codes without a database', async t => {
  const originalCreate = Assessment.create
  const originalFindById = Assessment.findById
  const originalFindByIdAndUpdate = Assessment.findByIdAndUpdate
  const originalFindByIdAndDelete = Assessment.findByIdAndDelete
  const now = new Date()
  const record = makeAssessment({
    dueAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
  })

  Assessment.create = async data => new Assessment({ ...data, _id: id })
  Assessment.findById = async () => record
  Assessment.findByIdAndUpdate = async (_recordId, updates) => {
    Object.assign(record, updates)
    return record
  }
  Assessment.findByIdAndDelete = async () => record
  t.after(() => {
    Assessment.create = originalCreate
    Assessment.findById = originalFindById
    Assessment.findByIdAndUpdate = originalFindByIdAndUpdate
    Assessment.findByIdAndDelete = originalFindByIdAndDelete
  })

  const baseUrl = await createApiServer(t)
  const createResponse = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      company: 'Example Co',
      role: 'Developer Intern',
      receivedAt: now.toISOString(),
      durationHours: 48,
    }),
  })
  assert.equal(createResponse.status, 201)
  assert.equal((await createResponse.json()).data.assessment.urgency, 'Upcoming')

  assert.equal((await fetch(`${baseUrl}/${id}`)).status, 200)
  const updateResponse = await fetch(`${baseUrl}/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'Submitted' }),
  })
  assert.equal(updateResponse.status, 200)

  const deleteResponse = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' })
  assert.equal(deleteResponse.status, 204)
})

test('CRUD item routes return 404 when an assessment does not exist', async t => {
  const originalFindById = Assessment.findById
  const originalFindByIdAndUpdate = Assessment.findByIdAndUpdate
  const originalFindByIdAndDelete = Assessment.findByIdAndDelete
  Assessment.findById = async () => null
  Assessment.findByIdAndUpdate = async () => null
  Assessment.findByIdAndDelete = async () => null
  t.after(() => {
    Assessment.findById = originalFindById
    Assessment.findByIdAndUpdate = originalFindByIdAndUpdate
    Assessment.findByIdAndDelete = originalFindByIdAndDelete
  })

  const baseUrl = await createApiServer(t)
  assert.equal((await fetch(`${baseUrl}/${id}`)).status, 404)
  assert.equal(
    (
      await fetch(`${baseUrl}/${id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'Submitted' }),
      })
    ).status,
    404
  )
  assert.equal((await fetch(`${baseUrl}/${id}`, { method: 'DELETE' })).status, 404)
})
