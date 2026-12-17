import { Router } from 'express'
import {
  createAssessment,
  deleteAssessment,
  getAssessmentById,
  getAssessmentStats,
  getAssessments,
  updateAssessment,
} from '../controllers/assessmentController.js'
import {
  validateAssessmentId,
  validateAssessmentQuery,
  validateCreateAssessment,
  validateUpdateAssessment,
} from '../middleware/assessmentValidation.js'

const router = Router()

router.post('/', validateCreateAssessment, createAssessment)
router.get('/', validateAssessmentQuery, getAssessments)
router.get('/stats', getAssessmentStats)
router.get('/:id', validateAssessmentId, getAssessmentById)
router.patch('/:id', validateAssessmentId, validateUpdateAssessment, updateAssessment)
router.delete('/:id', validateAssessmentId, deleteAssessment)

export default router
