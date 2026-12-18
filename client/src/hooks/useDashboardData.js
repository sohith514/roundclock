import { useCallback, useEffect, useState } from 'react'
import { assessmentService } from '../services/assessmentService.js'
import { getNextUrgencyTransitionDelay } from '../utils/assessmentTime.js'
import { getApiErrorMessage } from '../utils/apiError.js'

const MAX_CLOCK_UPDATE_DELAY = 30 * 1000

async function loadDashboardData() {
  const [assessments, stats] = await Promise.all([
    assessmentService.list(),
    assessmentService.stats(),
  ])
  return { assessments, stats }
}

export function useDashboardData() {
  const [assessments, setAssessments] = useState([])
  const [stats, setStats] = useState(null)
  const [now, setNow] = useState(() => new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hasLoaded, setHasLoaded] = useState(false)

  const refresh = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true)
    try {
      const { assessments: nextAssessments, stats: nextStats } =
        await loadDashboardData()
      setAssessments(nextAssessments)
      setStats(nextStats)
      setError('')
      setHasLoaded(true)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    loadDashboardData()
      .then(({ assessments: nextAssessments, stats: nextStats }) => {
        if (!active) return
        setAssessments(nextAssessments)
        setStats(nextStats)
        setError('')
        setHasLoaded(true)
      })
      .catch(requestError => {
        if (active) setError(getApiErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const nextTransitionDelay = getNextUrgencyTransitionDelay(assessments, now)
    const delay = Math.min(MAX_CLOCK_UPDATE_DELAY, nextTransitionDelay)
    const timer = window.setTimeout(() => setNow(new Date()), delay)
    return () => window.clearTimeout(timer)
  }, [assessments, now])

  const retry = useCallback(async () => {
    try {
      await refresh(true)
    } catch {
      // The refresh records its error in state for the retry panel.
    }
  }, [refresh])

  return { assessments, stats, now, loading, error, hasLoaded, refresh, retry }
}
