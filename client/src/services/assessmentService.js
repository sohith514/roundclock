import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

export const assessmentService = {
  async list() {
    const { data } = await api.get('/assessments')
    return data.data.assessments
  },

  async stats() {
    const { data } = await api.get('/assessments/stats')
    return data.data.stats
  },

  async get(id) {
    const { data } = await api.get(`/assessments/${id}`)
    return data.data.assessment
  },

  async create(assessment) {
    const { data } = await api.post('/assessments', assessment)
    return data.data.assessment
  },

  async update(id, assessment) {
    const { data } = await api.patch(`/assessments/${id}`, assessment)
    return data.data.assessment
  },

  async remove(id) {
    await api.delete(`/assessments/${id}`)
  },
}
