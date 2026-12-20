const TOKEN_KEY = 'cloudops_token'

export const authStorage = {
  getToken() {
    return sessionStorage.getItem(TOKEN_KEY)
  },

  setToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token)
  },

  clearToken() {
    sessionStorage.removeItem(TOKEN_KEY)
  },
}
