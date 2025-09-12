import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000'

// Track recent login to prevent immediate logout
let recentLoginTime: number | null = null

export const setRecentLogin = () => {
  recentLoginTime = Date.now()
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    console.log('Making API request to:', `${config.baseURL || ''}${config.url || ''}`)
    const token = localStorage.getItem('healthcare_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('Adding auth token to request')
    }
    return config
  },
  (error) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data)
    console.error('Failed URL:', error.config?.url)
    
    if (error.response?.status === 401) {
      // Check if user just logged in (within last 5 seconds) - if so, don't logout
      const justLoggedIn = recentLoginTime && (Date.now() - recentLoginTime) < 5000
      
      if (justLoggedIn) {
        console.log('401 error occurred shortly after login - ignoring to prevent immediate logout')
        return Promise.reject(error)
      }

      // Only clear auth and redirect if this was an auth-related endpoint
      // or if we specifically get an "invalid token" message
      const isAuthEndpoint = error.config?.url?.includes('/auth/')
      const isTokenInvalid = error.response?.data?.message?.toLowerCase().includes('token') || 
                           error.response?.data?.message?.toLowerCase().includes('unauthorized') ||
                           error.response?.data?.message?.toLowerCase().includes('expired')
      
      if (isAuthEndpoint || isTokenInvalid) {
        console.log('401 Unauthorized on auth endpoint or invalid token - clearing auth data')
        localStorage.removeItem('healthcare_token')
        localStorage.removeItem('healthcare_refresh_token')
        localStorage.removeItem('healthcare_user')
        localStorage.removeItem('selected_branch')
        window.location.href = '/login'
      } else {
        console.log('401 Unauthorized on non-auth endpoint - not clearing auth data')
      }
    }
    return Promise.reject(error)
  }
)