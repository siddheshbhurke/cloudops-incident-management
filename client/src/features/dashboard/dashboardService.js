import api from '../../lib/api.js'

export const dashboardService = {
  async getStats() {
    const { data } = await api.get('/incidents/stats')
    return data
  },

  async getRecentIncidents() {
    const { data } = await api.get('/incidents', { params: { limit: 5 } })
    return data
  },
}
