import { api } from './api'

export interface DashboardData {
  patients?: {
    total: number
    new: number
    change: number
    changeLabel: string
  }
  orders?: {
    total: number
    pending: number
    completed: number
    pendingChange: number
    pendingChangeLabel: string
  }
  revenue?: {
    total: number
    pending: number
    change: number
    changeLabel: string
  }
  commissions?: {
    total: number
    paid: number
    pending: number
  }
  staff?: {
    total: number
    newThisWeek: number
    changeLabel: string
  }
  recentActivities: {
    type: string
    message: string
    timestamp: string
    timeAgo: string
  }[]
  userContext: {
    role: string
    branchId?: string
    branchName?: string
    allowedDataTypes: string[]
  }
}

export interface DashboardResponse {
  success: boolean
  statusCode: number
  message: string
  data: DashboardData
}

export const getDashboardData = async (branchId?: string): Promise<DashboardResponse> => {
  try {
    const url = branchId ? `/api/admin/dashboard?branchId=${branchId}` : '/api/admin/dashboard'
    const response = await api.get(url)
    return response.data
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    throw error
  }
}