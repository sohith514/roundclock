const HOUR_IN_MILLISECONDS = 60 * 60 * 1000
const MINUTE_IN_MILLISECONDS = 60 * 1000

function pad(value) {
  return String(value).padStart(2, '0')
}

export function getUrgency(assessment, now = new Date()) {
  if (assessment.status === 'Submitted') return 'Submitted'

  const hoursRemaining =
    (new Date(assessment.dueAt).getTime() - new Date(now).getTime()) /
    HOUR_IN_MILLISECONDS

  if (!Number.isFinite(hoursRemaining) || hoursRemaining <= 0) return 'Overdue'
  if (hoursRemaining <= 24) return 'Due Soon'
  return 'Upcoming'
}

export function getCountdown(dueAt, now = new Date(), status) {
  if (status === 'Submitted') return 'Submitted'

  const remaining = new Date(dueAt).getTime() - new Date(now).getTime()
  if (!Number.isFinite(remaining)) return 'Unavailable'
  if (remaining <= 0) return 'Overdue'

  const totalMinutes = Math.floor(remaining / MINUTE_IN_MILLISECONDS)
  const days = Math.floor(totalMinutes / (24 * 60))
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60)
  const minutes = totalMinutes % 60

  return days > 0
    ? `${days}d ${pad(hours)}h ${pad(minutes)}m`
    : `${pad(hours)}h ${pad(minutes)}m`
}

export function localDateTimeToISOString(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value)
  if (!match) throw new Error('Choose a valid received date and time.')

  const [, year, month, day, hour, minute] = match.map(Number)
  const date = new Date(year, month - 1, day, hour, minute)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    throw new Error('Choose a valid received date and time.')
  }

  return date.toISOString()
}

export function isoStringToLocalDateTime(value) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return ''

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join('T')
}

export function getDeadlinePreview(receivedAt, durationHours) {
  const hours = Number(durationHours)
  if (!Number.isInteger(hours) || hours < 1 || hours > 720) return null

  try {
    const receivedAtDate = new Date(localDateTimeToISOString(receivedAt))
    return new Date(receivedAtDate.getTime() + hours * HOUR_IN_MILLISECONDS)
  } catch {
    return null
  }
}

export function getLocalDateKey(value) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function getNextUrgencyTransitionDelay(assessments, now = new Date()) {
  const nowTime = new Date(now).getTime()
  let nextTransition = Infinity

  for (const assessment of assessments) {
    if (assessment.status === 'Submitted') continue
    const dueAt = new Date(assessment.dueAt).getTime()
    if (!Number.isFinite(dueAt)) continue

    for (const transition of [dueAt - 24 * HOUR_IN_MILLISECONDS, dueAt]) {
      if (transition > nowTime && transition < nextTransition) {
        nextTransition = transition
      }
    }
  }

  return Number.isFinite(nextTransition)
    ? Math.max(100, nextTransition - nowTime)
    : Infinity
}
