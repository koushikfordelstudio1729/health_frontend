import { api } from './api'

export interface LoginCredentials {
  username: string
  password: string
}

export interface User {
  _id: string
  userId: string
  username: string
  name: string
  email: string
  phone: string
  role: 'ADMIN' | 'OPD_STAFF' | 'LAB_STAFF' | 'BRANCH_MANAGER'
  branchId: string | null
  accessLevel: string[]
  isActive: boolean
  createdBy?: {
    _id: string
    userId: string
    name: string
  }
  createdAt: string
  updatedAt: string
  lastLogin?: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  pagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export interface LoginResponse {
  user: User
  tokens: {
    accessToken: string
    refreshToken: string
  }
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<ApiResponse<LoginResponse>> {
    console.log('Making login request to:', '/api/auth/login')
    const response = await api.post('/api/auth/login', credentials)
    console.log('Raw API response:', response.data)
    return response.data
  },

  async logout(): Promise<void> {
    try {
      await api.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('healthcare_token')
      localStorage.removeItem('healthcare_refresh_token')
      localStorage.removeItem('healthcare_user')
      localStorage.removeItem('selected_branch')
    }
  },

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await api.get('/api/auth/me')
    return response.data
  },

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    const refreshToken = localStorage.getItem('healthcare_refresh_token')
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }
    
    const response = await api.post('/api/auth/refresh', {
      refreshToken: refreshToken
    })
    return response.data
  },
}

export const userService = {
  async getAllUsers(branchId?: string): Promise<ApiResponse<User[]>> {
    const url = branchId ? `/api/admin/users?branchId=${branchId}` : '/api/admin/users'
    const response = await api.get(url)
    return response.data
  },

  async createUser(userData: {
    username: string
    name: string
    email: string
    phone: string
    role: string
    password: string
    branchId: string
    accessLevel: string[]
  }): Promise<ApiResponse<User>> {
    const response = await api.post('/api/admin/users', userData)
    return response.data
  },

  async updateUser(userId: string, userData: Partial<User>): Promise<ApiResponse<User>> {
    const response = await api.put(`/api/admin/users/${userId}`, userData)
    return response.data
  },

  async deleteUser(userId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/api/admin/users/${userId}`)
    return response.data
  },
}