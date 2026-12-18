import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getCountdown,
  getDeadlinePreview,
  getLocalDateKey,
  getNextUrgencyTransitionDelay,
  getUrgency,
  isoStringToLocalDateTime,
  localDateTimeToISOString,
} from './assessmentTime.js'

test('countdown formats days and hours and handles overdue or submitted records', () => {
  const now = new Date('2026-06-01T10:00:00.000Z')
  assert.equal(getCountdown('2026-06-03T15:30:00.000Z', now), '2d 05h 30m')
  assert.equal(getCountdown('2026-06-01T14:15:00.000Z', now), '04h 15m')
  assert.equal(getCountdown('2026-06-01T10:00:59.000Z', now), '00h 00m')
  assert.equal(getCountdown('2026-06-01T09:59:00.000Z', now), 'Overdue')
  assert.equal(getCountdown('invalid', now), 'Unavailable')
  assert.equal(
    getCountdown('2026-06-03T15:30:00.000Z', now, 'Submitted'),
    'Submitted'
  )
})

test('urgency and next transition follow the backend 24-hour boundary', () => {
  const now = new Date('2026-06-01T10:00:00.000Z')
  const assessment = {
    status: 'Pending',
    dueAt: '2026-06-02T10:00:00.000Z',
  }
  assert.equal(getUrgency(assessment, now), 'Due Soon')
  assert.equal(
    getNextUrgencyTransitionDelay([assessment], now),
    24 * 60 * 60 * 1000
  )
  assert.equal(
    getUrgency({ ...assessment, dueAt: '2026-06-01T10:00:00.000Z' }, now),
    'Overdue'
  )
  assert.equal(
    getUrgency(
      { ...assessment, dueAt: '2026-06-02T10:00:00.001Z' },
      now
    ),
    'Upcoming'
  )
  assert.equal(
    getUrgency(
      { ...assessment, status: 'Submitted', dueAt: 'invalid' },
      now
    ),
    'Submitted'
  )
  assert.equal(
    getUrgency({ ...assessment, dueAt: 'invalid' }, now),
    'Overdue'
  )
})

test('local datetime values convert to UTC and stored timestamps convert back locally', () => {
  const localValue = '2026-11-18T15:40'
  const utcValue = localDateTimeToISOString(localValue)
  assert.equal(new Date(utcValue).toISOString(), utcValue)
  assert.equal(isoStringToLocalDateTime(utcValue), localValue)
  const offsetValue = '2026-11-18T15:40:00+05:30'
  assert.equal(
    localDateTimeToISOString(isoStringToLocalDateTime(offsetValue)),
    new Date(offsetValue).toISOString()
  )
  assert.equal(isoStringToLocalDateTime('invalid'), '')
  assert.throws(() => localDateTimeToISOString('2026-02-31T12:00'))
  assert.throws(() => localDateTimeToISOString('2026-11-18'))
})

test('deadline preview and local calendar keys use local datetime semantics', () => {
  const receivedAt = '2026-11-18T15:40'
  const preview = getDeadlinePreview(receivedAt, 24)
  const expected = new Date(localDateTimeToISOString(receivedAt))
  expected.setTime(expected.getTime() + 24 * 60 * 60 * 1000)
  assert.equal(preview.toISOString(), expected.toISOString())
  assert.equal(getLocalDateKey(preview), getLocalDateKey(expected))
  assert.equal(getDeadlinePreview(receivedAt, 1).getTime() - expected.getTime(), -23 * 60 * 60 * 1000)
  assert.equal(getDeadlinePreview(receivedAt, 720).getTime(), expected.getTime() + 696 * 60 * 60 * 1000)
  assert.equal(getDeadlinePreview('invalid', 24), null)
  assert.equal(getDeadlinePreview(receivedAt, 0), null)
  assert.equal(getDeadlinePreview(receivedAt, 1.5), null)
  assert.equal(getDeadlinePreview(receivedAt, 721), null)
})
