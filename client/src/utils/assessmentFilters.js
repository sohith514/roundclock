import { getLocalDateKey, getUrgency } from './assessmentTime.js'

function getTimestamp(value) {
  const timestamp = new Date(value).getTime()
  return Number.isFinite(timestamp) ? timestamp : null
}

function compareDates(firstValue, secondValue, descending = false) {
  const first = getTimestamp(firstValue)
  const second = getTimestamp(secondValue)

  if (first === null) return second === null ? 0 : 1
  if (second === null) return -1
  return descending ? second - first : first - second
}

export function filterAndSortAssessments(
  assessments,
  {
    search = '',
    status = '',
    urgency = '',
    deadlineDate = '',
    scope = '',
    sort = 'deadline',
  } = {},
  now = new Date()
) {
  if (!Array.isArray(assessments)) {
    throw new TypeError('Assessments must be an array.')
  }

  const normalizedSearch =
    typeof search === 'string' ? search.trim().toLocaleLowerCase() : ''
  const filtered = assessments.filter(assessment => {
    const company =
      typeof assessment.company === 'string'
        ? assessment.company.toLocaleLowerCase()
        : ''
    const role =
      typeof assessment.role === 'string'
        ? assessment.role.toLocaleLowerCase()
        : ''
    const assessmentUrgency = getUrgency(assessment, now)
    const matchesScope =
      !scope ||
      (scope === 'Submitted'
        ? assessment.status === 'Submitted'
        : assessmentUrgency === scope)

    return (
      matchesScope &&
      (!normalizedSearch ||
        company.includes(normalizedSearch) ||
        role.includes(normalizedSearch)) &&
      (!status || assessment.status === status) &&
      (!urgency || assessmentUrgency === urgency) &&
      (!deadlineDate ||
        getLocalDateKey(assessment.dueAt) === deadlineDate)
    )
  })

  if (sort === 'recent') {
    return filtered.sort((first, second) =>
      compareDates(first.receivedAt, second.receivedAt, true)
    )
  }
  if (sort === 'company') {
    return filtered.sort((first, second) =>
      String(first.company || '').localeCompare(
        String(second.company || ''),
        undefined,
        { sensitivity: 'base' }
      )
    )
  }
  return filtered.sort((first, second) =>
    compareDates(first.dueAt, second.dueAt)
  )
}
