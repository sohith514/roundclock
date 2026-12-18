import assert from 'node:assert/strict'
import test from 'node:test'
import { filterAndSortAssessments } from './assessmentFilters.js'
import { getLocalDateKey } from './assessmentTime.js'

const now = new Date('2026-12-18T12:00:00.000Z')
const assessments = [
  {
    _id: 'later',
    company: 'Northstar',
    role: 'Backend Intern',
    status: 'Pending',
    receivedAt: '2026-12-17T10:00:00.000Z',
    dueAt: '2026-12-20T12:00:00.000Z',
  },
  {
    _id: 'soon',
    company: 'Acme Labs',
    role: 'Frontend Engineer',
    status: 'In Progress',
    receivedAt: '2026-12-16T10:00:00.000Z',
    dueAt: '2026-12-19T12:00:00.000Z',
  },
  {
    _id: 'late',
    company: 'Acme Labs',
    role: 'QA Intern',
    status: 'Pending',
    receivedAt: '2026-12-15T10:00:00.000Z',
    dueAt: '2026-12-18T11:59:00.000Z',
  },
  {
    _id: 'done',
    company: 'Orbit',
    role: 'Product Intern',
    status: 'Submitted',
    receivedAt: '2026-12-14T10:00:00.000Z',
    dueAt: '2026-12-17T10:00:00.000Z',
  },
]

test('search matches company or role without case sensitivity', () => {
  assert.deepEqual(
    filterAndSortAssessments(assessments, { search: 'aCmE' }, now).map(
      assessment => assessment._id
    ),
    ['late', 'soon']
  )
  assert.deepEqual(
    filterAndSortAssessments(assessments, { search: 'backend' }, now).map(
      assessment => assessment._id
    ),
    ['later']
  )
  assert.equal(filterAndSortAssessments(assessments, { search: '   ' }, now).length, 4)
})

test('status, urgency, scope, and local deadline date filters compose', () => {
  assert.deepEqual(
    filterAndSortAssessments(
      assessments,
      { status: 'Pending', urgency: 'Overdue' },
      now
    ).map(assessment => assessment._id),
    ['late']
  )
  assert.deepEqual(
    filterAndSortAssessments(
      assessments,
      { scope: 'Submitted', status: 'Submitted' },
      now
    ).map(assessment => assessment._id),
    ['done']
  )

  const soonDate = getLocalDateKey(assessments[1].dueAt)
  assert.deepEqual(
    filterAndSortAssessments(
      assessments,
      { urgency: 'Due Soon', deadlineDate: soonDate },
      now
    ).map(assessment => assessment._id),
    ['soon']
  )
  assert.deepEqual(
    filterAndSortAssessments(assessments, { urgency: 'Not an urgency' }, now),
    []
  )
})

test('deadline sort is ascending, does not mutate input, and puts invalid dates last', () => {
  const unsorted = [
    assessments[0],
    { _id: 'invalid', company: 'Missing date', role: '', status: 'Pending', dueAt: 'invalid' },
    assessments[1],
  ]
  const sorted = filterAndSortAssessments(unsorted, { sort: 'deadline' }, now)
  assert.deepEqual(sorted.map(assessment => assessment._id), ['soon', 'later', 'invalid'])
  assert.deepEqual(unsorted.map(assessment => assessment._id), ['later', 'invalid', 'soon'])
})

test('recent and alphabetical sorts use their requested order', () => {
  assert.deepEqual(
    filterAndSortAssessments(assessments, { sort: 'recent' }, now).map(
      assessment => assessment._id
    ),
    ['later', 'soon', 'late', 'done']
  )
  assert.deepEqual(
    filterAndSortAssessments(assessments, { sort: 'company' }, now).map(
      assessment => assessment._id
    ),
    ['soon', 'late', 'later', 'done']
  )
})

test('filter utility rejects invalid collection input', () => {
  assert.throws(
    () => filterAndSortAssessments(null),
    { name: 'TypeError', message: 'Assessments must be an array.' }
  )
})
