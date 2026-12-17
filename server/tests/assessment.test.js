import test from 'node:test'
import assert from 'node:assert/strict'
import Assessment from '../models/Assessment.js'

function sample(fields = {}) {
  return new Assessment({
    company: '  Sample Labs  ',
    role: '  Developer Intern  ',
    receivedAt: '2026-12-16T14:30:00+05:30',
    durationHours: 72,
    ...fields,
  })
}

test('valid data is trimmed and has a default status', async () => {
  const record = sample()
  await record.validate()
  assert.equal(record.company, 'Sample Labs')
  assert.equal(record.role, 'Developer Intern')
  assert.equal(record.status, 'Pending')
})

test('missing required fields produce individual errors', async () => {
  const record = new Assessment()
  await assert.rejects(record.validate(), error => {
    for (const field of ['company', 'role', 'receivedAt', 'durationHours']) {
      assert.ok(error.errors[field], field)
    }
    return true
  })
  assert.equal(record.dueAt, null)
})

for (const [field, value, reason] of [
  ['company', '   ', 'blank after trimming'],
  ['company', 'a'.repeat(101), 'over 100 characters'],
  ['role', '   ', 'blank after trimming'],
  ['role', 'a'.repeat(101), 'over 100 characters'],
  ['notes', 'a'.repeat(1001), 'over 1000 characters'],
  ['status', 'Unknown', 'unknown selection'],
  ['receivedAt', 'invalid-date', 'invalid date'],
  ['durationHours', 0, 'zero'],
  ['durationHours', -1, 'negative'],
  ['durationHours', 1.5, 'fractional hours'],
  ['durationHours', 721, 'above the maximum'],
]) {
  test(`${field} rejects ${reason}`, async () => {
    const record = sample({ [field]: value })
    await assert.rejects(record.validate(), error => Boolean(error.errors[field]))
    if (field === 'receivedAt' || field === 'durationHours') assert.equal(record.dueAt, null)
  })
}

test('both duration limits and the other statuses are valid', async () => {
  await sample({ durationHours: 1, status: 'In Progress' }).validate()
  await sample({ durationHours: 720, status: 'Submitted' }).validate()
})

test('deadline is returned in UTC as JSON and updates after edits', () => {
  const record = sample()
  assert.equal(JSON.parse(JSON.stringify(record)).dueAt, '2026-12-19T09:00:00.000Z')
  record.durationHours = 24
  assert.equal(record.dueAt.toISOString(), '2026-12-17T09:00:00.000Z')
  record.receivedAt = new Date('2026-12-31T18:45:00Z')
  assert.equal(record.dueAt.toISOString(), '2027-01-01T18:45:00.000Z')
})
