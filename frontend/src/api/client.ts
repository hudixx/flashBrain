import axios from 'axios'

const TOKEN_KEY = 'flashbrain.auth.token'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_PUBLIC_BASE_URL || '/api'
})

export const getStoredToken = () => window.localStorage.getItem(TOKEN_KEY)

export const setStoredToken = (token: string | null) => {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token)
  } else {
    window.localStorage.removeItem(TOKEN_KEY)
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !window.location.hash.includes('/login')) {
      setStoredToken(null)
      window.location.hash = '#/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
