import Assessment from '../models/Assessment.js'
import {
  buildAssessmentFilter,
  calculateAssessmentStats,
  classifyUrgency,
  serializeAssessment,
} from '../utils/assessmentUtils.js'

export async function createAssessment(req, res) {
  const assessment = await Assessment.create(req.body)
  return res.status(201).json({
    status: 'success',
    data: { assessment: serializeAssessment(assessment) },
  })
}

export async function getAssessments(req, res) {
  const assessments = await Assessment.find(buildAssessmentFilter(req.query))
  const now = new Date()
  const urgencyFilters = req.query.urgency
    ? new Set(
        Array.isArray(req.query.urgency)
          ? req.query.urgency
          : [req.query.urgency]
      )
    : null
  const filteredAssessments = urgencyFilters
    ? assessments.filter(assessment =>
        urgencyFilters.has(classifyUrgency(assessment, now))
      )
    : assessments

  filteredAssessments.sort((first, second) => {
    const firstDeadline = new Date(first.dueAt).getTime()
    const secondDeadline = new Date(second.dueAt).getTime()
    return firstDeadline - secondDeadline
  })

  return res.status(200).json({
    status: 'success',
    results: filteredAssessments.length,
    data: {
      assessments: filteredAssessments.map(assessment =>
        serializeAssessment(assessment, now)
      ),
    },
  })
}

export async function getAssessmentById(req, res) {
  const assessment = await Assessment.findById(req.params.id)
  if (!assessment) {
    return res.status(404).json({
      status: 'error',
      message: 'Assessment not found',
    })
  }

  return res.status(200).json({
    status: 'success',
    data: { assessment: serializeAssessment(assessment) },
  })
}

export async function updateAssessment(req, res) {
  const assessment = await Assessment.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
  if (!assessment) {
    return res.status(404).json({
      status: 'error',
      message: 'Assessment not found',
    })
  }

  return res.status(200).json({
    status: 'success',
    data: { assessment: serializeAssessment(assessment) },
  })
}

export async function deleteAssessment(req, res) {
  const assessment = await Assessment.findByIdAndDelete(req.params.id)
  if (!assessment) {
    return res.status(404).json({
      status: 'error',
      message: 'Assessment not found',
    })
  }

  return res.status(204).send()
}

export async function getAssessmentStats(_req, res) {
  const assessments = await Assessment.find()
  return res.status(200).json({
    status: 'success',
    data: { stats: calculateAssessmentStats(assessments) },
  })
}
