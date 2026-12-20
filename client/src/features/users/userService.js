
import api from '../../lib/api.js'

export const userService = {
  getEngineers: async () => {
    const response = await api.get('/users/engineers')
    return response.data
  },
}
