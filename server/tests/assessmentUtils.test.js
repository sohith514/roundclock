import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateAssessmentStats,
  classifyUrgency,
} from '../utils/assessmentUtils.js'

const now = new Date('2026-12-17T12:00:00.000Z')

function assessment(status, dueAt) {
  return { status, dueAt: new Date(dueAt) }
}

test('deadline urgency handles upcoming, due soon, overdue, and submitted', () => {
  assert.equal(
    classifyUrgency(assessment('Pending', '2026-12-18T12:00:01.000Z'), now),
    'Upcoming'
  )
  assert.equal(
    classifyUrgency(assessment('In Progress', '2026-12-18T12:00:00.000Z'), now),
    'Due Soon'
  )
  assert.equal(
    classifyUrgency(assessment('Pending', '2026-12-17T12:00:01.000Z'), now),
    'Due Soon'
  )
  assert.equal(
    classifyUrgency(assessment('Pending', '2026-12-17T12:00:00.000Z'), now),
    'Overdue'
  )
  assert.equal(
    classifyUrgency(assessment('Submitted', '2026-12-16T12:00:00.000Z'), now),
    'Submitted'
  )
})

test('dashboard statistics count status and urgency and calculate submission rate', () => {
  const assessments = [
    assessment('Pending', '2026-12-17T11:00:00.000Z'),
    assessment('In Progress', '2026-12-18T00:00:00.000Z'),
    assessment('Submitted', '2026-12-16T00:00:00.000Z'),
    assessment('Submitted', '2026-12-19T00:00:00.000Z'),
  ]

  assert.deepEqual(calculateAssessmentStats(assessments, now), {
    totalAssessments: 4,
    pendingAssessments: 1,
    inProgressAssessments: 1,
    submittedAssessments: 2,
    overdueAssessments: 1,
    dueSoonAssessments: 1,
    submissionPercentage: 50,
  })
})

test('empty database statistics are zero and do not divide by zero', () => {
  assert.deepEqual(calculateAssessmentStats([], now), {
    totalAssessments: 0,
    pendingAssessments: 0,
    inProgressAssessments: 0,
    submittedAssessments: 0,
    overdueAssessments: 0,
    dueSoonAssessments: 0,
    submissionPercentage: 0,
  })
})
