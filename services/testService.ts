import { api } from './api'
import { ApiResponse } from './authService'

export interface Test {
  _id: string
  testId: string
  testName: string
  category: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
  price: number
  commissionRate: number
  availableBranches: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateTestData {
  testName: string
  category: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
  price: number
  commissionRate: number
  availableBranches: string[]
}

export interface UpdateTestData {
  testName?: string
  category?: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
  price?: number
  commissionRate?: number
  availableBranches?: string[]
  isActive?: boolean
}

export interface TestsResponse {
  success: boolean
  message: string
  data: Test[]
  pagination?: {
    total: number
    page: number
    limit: number
    pages: number
  }
}

export const testService = {
  // Create Test
  async createTest(testData: CreateTestData): Promise<ApiResponse<Test>> {
    const response = await api.post('/api/admin/tests', testData)
    return response.data
  },

  // Get All Tests
  async getAllTests(params?: {
    page?: number
    limit?: number
    search?: string
    category?: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
    branchId?: string
    isActive?: boolean
  }): Promise<TestsResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.category) queryParams.append('category', params.category)
    if (params?.branchId) queryParams.append('branchId', params.branchId)
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString())
    
    const response = await api.get(`/api/admin/tests?${queryParams.toString()}`)
    return response.data
  },

  // Update Test
  async updateTest(testId: string, testData: UpdateTestData): Promise<ApiResponse<Test>> {
    const response = await api.put(`/api/admin/tests/${testId}`, testData)
    return response.data
  },

  // Get Tests by Branch (filtered by branchId)
  async getTestsByBranch(branchId: string, params?: {
    page?: number
    limit?: number
    search?: string
    category?: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
    isActive?: boolean
  }): Promise<TestsResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('branchId', branchId)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.category) queryParams.append('category', params.category)
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString())
    
    const response = await api.get(`/api/admin/tests?${queryParams.toString()}`)
    return response.data
  }
}