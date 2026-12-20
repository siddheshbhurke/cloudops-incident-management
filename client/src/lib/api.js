import axios from 'axios'
import { authStorage } from './authStorage.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

export class ApiError extends Error {
  constructor(message, { status, code, details, originalError } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
    this.originalError = originalError
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) return error

  const response = error?.response
  const payload = response?.data
  const nestedError = payload?.error
  const message = payload?.message || nestedError?.message || error?.message || 'Something went wrong'

  return new ApiError(message, {
    status: response?.status,
    code: nestedError?.code,
    details: payload?.errors || nestedError?.details,
    originalError: error,
  })
}

api.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = normalizeApiError(error)
    if (normalizedError.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('cloudops:auth-expired'))
    }
    return Promise.reject(normalizedError)
  },
)

export default api
