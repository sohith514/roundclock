import { body, param, query, validationResult } from 'express-validator'
import {
  ASSESSMENT_STATUSES,
  ASSESSMENT_URGENCIES,
} from '../utils/assessmentUtils.js'

const writableFields = [
  'company',
  'role',
  'receivedAt',
  'durationHours',
  'status',
  'notes',
]
const queryFields = ['search', 'company', 'role', 'status', 'urgency']
const timezoneAwareTimestamp =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:[.,]\d+)?)?(?:Z|[+-]\d{2}(?::?\d{2})?)$/

function reportValidationErrors(req, res, next) {
  const errors = validationResult(req)
  if (errors.isEmpty()) return next()

  return res.status(400).json({
    status: 'error',
    message: 'Invalid request input',
    errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg })),
  })
}

function validateAssessmentBody({ required, allowEmpty }) {
  const checks = [
    body().custom((value, { req }) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new Error('Request body must be a JSON object')
      }

      const unknownFields = Object.keys(value).filter(
        field => !writableFields.includes(field)
      )
      if (unknownFields.length) {
        throw new Error(`Unknown or protected fields: ${unknownFields.join(', ')}`)
      }
      if (!allowEmpty && Object.keys(value).length === 0) {
        throw new Error('At least one field is required')
      }
      return true
    }),
  ]

  if (required) {
    checks.push(
      body('company')
        .isString()
        .withMessage('Company must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Company is required')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Company must be at most 100 characters'),
      body('role')
        .isString()
        .withMessage('Role must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Role is required')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Role must be at most 100 characters'),
      body('receivedAt')
        .isString()
        .withMessage('Received date must be a string')
        .bail()
        .notEmpty()
        .withMessage('Received date is required')
        .bail()
        .matches(timezoneAwareTimestamp)
        .withMessage('Received date must include a time and timezone')
        .bail()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('Received date must be a valid ISO 8601 date'),
      body('durationHours')
        .isInt({ min: 1, max: 720 })
        .withMessage('Duration must be a whole number between 1 and 720 hours')
        .toInt()
    )
  } else {
    checks.push(
      body('company')
        .optional()
        .isString()
        .withMessage('Company must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Company cannot be empty')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Company must be at most 100 characters'),
      body('role')
        .optional()
        .isString()
        .withMessage('Role must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Role cannot be empty')
        .bail()
        .isLength({ max: 100 })
        .withMessage('Role must be at most 100 characters'),
      body('receivedAt')
        .optional()
        .isString()
        .withMessage('Received date must be a string')
        .bail()
        .notEmpty()
        .withMessage('Received date cannot be empty')
        .bail()
        .matches(timezoneAwareTimestamp)
        .withMessage('Received date must include a time and timezone')
        .bail()
        .isISO8601({ strict: true, strictSeparator: true })
        .withMessage('Received date must be a valid ISO 8601 date'),
      body('durationHours')
        .optional()
        .isInt({ min: 1, max: 720 })
        .withMessage('Duration must be a whole number between 1 and 720 hours')
        .toInt()
    )
  }

  checks.push(
    body('status')
      .optional()
      .isIn(ASSESSMENT_STATUSES)
      .withMessage(`Status must be one of: ${ASSESSMENT_STATUSES.join(', ')}`),
    body('notes')
      .optional()
      .isString()
      .withMessage('Notes must be a string')
      .bail()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be at most 1000 characters'),
    reportValidationErrors
  )

  return checks
}

export const validateCreateAssessment = validateAssessmentBody({
  required: true,
  allowEmpty: false,
})

export const validateUpdateAssessment = validateAssessmentBody({
  required: false,
  allowEmpty: false,
})

export const validateAssessmentId = [
  param('id').isMongoId().withMessage('Assessment ID must be a valid MongoDB ObjectId'),
  reportValidationErrors,
]

export const validateAssessmentQuery = [
  query().custom((value, { req }) => {
    const unknownFields = Object.keys(req.query).filter(
      field => !queryFields.includes(field)
    )
    if (unknownFields.length) {
      throw new Error(`Unknown query fields: ${unknownFields.join(', ')}`)
    }
    return true
  }),
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Search cannot be empty')
    .bail()
    .isLength({ max: 200 })
    .withMessage('Search must be at most 200 characters'),
  query('company')
    .optional()
    .isString()
    .withMessage('Company filter must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Company filter cannot be empty')
    .bail()
    .isLength({ max: 100 })
    .withMessage('Company filter must be at most 100 characters'),
  query('role').custom(value => {
    if (value === undefined) return true
    const roles = Array.isArray(value) ? value : [value]
    return roles.every(
      role =>
        typeof role === 'string' &&
        role.trim().length > 0 &&
        role.trim().length <= 100
    )
  }).withMessage('Each role filter must be a non-empty string of at most 100 characters'),
  query('status')
    .optional()
    .isIn(ASSESSMENT_STATUSES)
    .withMessage(`Status must be one of: ${ASSESSMENT_STATUSES.join(', ')}`),
  query('urgency').custom(value => {
    if (value === undefined) return true
    const urgencies = Array.isArray(value) ? value : [value]
    return urgencies.every(
      urgency =>
        typeof urgency === 'string' &&
        ASSESSMENT_URGENCIES.includes(urgency)
    )
  }).withMessage(`Urgency must be one of: ${ASSESSMENT_URGENCIES.join(', ')}`),
  reportValidationErrors,
]
