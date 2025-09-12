import { api } from './api'

export interface Branch {
  _id: string
  branchId: string
  name: string
  address: string
  contact: string
  email: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateBranchData {
  name: string
  address: string
  contact: string
  email: string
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

export const branchService = {
  async getAllBranches(): Promise<ApiResponse<Branch[]>> {
    const response = await api.get('/api/admin/branches')
    return response.data
  },

  async getBranchById(branchId: string): Promise<ApiResponse<Branch>> {
    const response = await api.get(`/api/admin/branches/${branchId}`)
    return response.data
  },

  async createBranch(branchData: CreateBranchData): Promise<ApiResponse<Branch>> {
    const response = await api.post('/api/admin/branches', branchData)
    return response.data
  },

  async updateBranch(branchId: string, branchData: Partial<Branch>): Promise<ApiResponse<Branch>> {
    const response = await api.put(`/api/admin/branches/${branchId}`, branchData)
    return response.data
  },

  async deleteBranch(branchId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/api/admin/branches/${branchId}`)
    return response.data
  },
}