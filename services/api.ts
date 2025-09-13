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

// Track if we're currently refreshing token to prevent multiple refresh attempts
let isRefreshing = false
let failedQueue: Array<{ resolve: Function; reject: Function }> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('API Error:', error.response?.status, error.response?.data)
    console.error('Failed URL:', error.config?.url)
    
    const originalRequest = error.config
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Check if user just logged in (within last 5 seconds) - if so, don't logout
      const justLoggedIn = recentLoginTime && (Date.now() - recentLoginTime) < 5000
      
      if (justLoggedIn) {
        console.log('401 error occurred shortly after login - ignoring to prevent immediate logout')
        return Promise.reject(error)
      }

      // Don't try to refresh on refresh endpoint itself
      if (originalRequest.url?.includes('/api/auth/refresh')) {
        console.log('Refresh token failed - clearing auth data')
        localStorage.removeItem('healthcare_token')
        localStorage.removeItem('healthcare_refresh_token')
        localStorage.removeItem('healthcare_user')
        localStorage.removeItem('selected_branch')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      const refreshToken = localStorage.getItem('healthcare_refresh_token')
      
      if (refreshToken) {
        if (isRefreshing) {
          // If we're already refreshing, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          }).then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          }).catch(err => {
            return Promise.reject(err)
          })
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          console.log('Attempting to refresh token...')
          const response = await api.post('/api/auth/refresh', {
            refreshToken: refreshToken
          })
          
          const newToken = response.data.data.token
          localStorage.setItem('healthcare_token', newToken)
          
          api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          
          processQueue(null, newToken)
          
          console.log('Token refreshed successfully')
          return api(originalRequest)
          
        } catch (refreshError) {
          console.log('Token refresh failed - clearing auth data')
          processQueue(refreshError, null)
          localStorage.removeItem('healthcare_token')
          localStorage.removeItem('healthcare_refresh_token')
          localStorage.removeItem('healthcare_user')
          localStorage.removeItem('selected_branch')
          window.location.href = '/login'
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      } else {
        // No refresh token available
        console.log('No refresh token available - clearing auth data')
        localStorage.removeItem('healthcare_token')
        localStorage.removeItem('healthcare_refresh_token')
        localStorage.removeItem('healthcare_user')
        localStorage.removeItem('selected_branch')
        window.location.href = '/login'
      }
    }
    
    return Promise.reject(error)
  }
)