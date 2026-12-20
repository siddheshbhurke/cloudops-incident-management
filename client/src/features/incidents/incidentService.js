import api from '../../lib/api.js'

export const incidentService = {
  async list(params = {}) {
    const { data } = await api.get('/incidents', { params })
    return data
  },

  async getById(incidentId) {
    const { data } = await api.get(`/incidents/${incidentId}`)
    return data
  },

  async create(payload) {
    const { data } = await api.post('/incidents', payload)
    return data
  },

  async update(incidentId, payload) {
    const { data } = await api.patch(`/incidents/${incidentId}`, payload)
    return data
  },

  async assign(incidentId, assignedTo) {
    const { data } = await api.patch(`/incidents/${incidentId}/assign`, { assignedTo })
    return data
  },

  async remove(incidentId) {
    const { data } = await api.delete(`/incidents/${incidentId}`)
    return data
  },
}
