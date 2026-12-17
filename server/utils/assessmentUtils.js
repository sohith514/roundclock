export const ASSESSMENT_STATUSES = ['Pending', 'In Progress', 'Submitted']
export const ASSESSMENT_URGENCIES = ['Upcoming', 'Due Soon', 'Overdue', 'Submitted']

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function buildAssessmentFilter({ search, company, role, status }) {
  const filter = {}

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search.trim()), 'i')
    filter.$or = [{ company: searchRegex }, { role: searchRegex }]
  }
  if (company) filter.company = new RegExp(escapeRegex(company.trim()), 'i')
  if (role) {
    const roles = (Array.isArray(role) ? role : [role]).map(
      value => new RegExp(escapeRegex(value.trim()), 'i')
    )
    filter.role = roles.length === 1 ? roles[0] : { $in: roles }
  }
  if (status) filter.status = status

  return filter
}

export function classifyUrgency(assessment, now = new Date()) {
  if (assessment.status === 'Submitted') return 'Submitted'

  const dueAt = new Date(assessment.dueAt).getTime()
  const hoursRemaining = (dueAt - new Date(now).getTime()) / HOUR_IN_MILLISECONDS

  if (!Number.isFinite(hoursRemaining) || hoursRemaining <= 0) return 'Overdue'
  if (hoursRemaining <= 24) return 'Due Soon'
  return 'Upcoming'
}

export function serializeAssessment(assessment, now = new Date()) {
  const data =
    typeof assessment.toJSON === 'function' ? assessment.toJSON() : { ...assessment }

  return { ...data, urgency: classifyUrgency(assessment, now) }
}

export function calculateAssessmentStats(assessments, now = new Date()) {
  const stats = {
    totalAssessments: assessments.length,
    pendingAssessments: 0,
    inProgressAssessments: 0,
    submittedAssessments: 0,
    overdueAssessments: 0,
    dueSoonAssessments: 0,
    submissionPercentage: 0,
  }

  for (const assessment of assessments) {
    if (assessment.status === 'Pending') stats.pendingAssessments += 1
    if (assessment.status === 'In Progress') stats.inProgressAssessments += 1
    if (assessment.status === 'Submitted') stats.submittedAssessments += 1

    const urgency = classifyUrgency(assessment, now)
    if (urgency === 'Overdue') stats.overdueAssessments += 1
    if (urgency === 'Due Soon') stats.dueSoonAssessments += 1
  }

  if (stats.totalAssessments > 0) {
    stats.submissionPercentage =
      (stats.submittedAssessments / stats.totalAssessments) * 100
  }

  return stats
}
