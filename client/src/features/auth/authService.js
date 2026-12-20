import api from '../../lib/api.js'

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload)
    return data
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload)
    return data
  },

  async getCurrentUser() {
    const { data } = await api.get('/users/me')
    return data
  },
}
