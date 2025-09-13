import { api } from './api'

export interface Commission {
  _id: string
  amount: number
  percentage: number
  paymentStatus: 'PAID' | 'PENDING'
  paymentDate?: string
  calculatedDate: string
  paymentMethod?: string
  paymentReference?: string
  notes?: string
  doctorId: {
    _id: string
    name: string
    email: string
    specialization: string
    doctorId: string
  }
  orderId: {
    _id: string
    orderId: string
    totalAmount: number
    patientId: string
  }
  branchId: string
  createdAt: string
  updatedAt: string
}

export interface DoctorCommissionSummary {
  _id: string
  doctorName: string
  doctorId: string
  specialization: string
  totalCommissions: number
  totalAmount: number
  paidAmount: number
  pendingAmount: number
}

export interface CommissionSummary {
  totalCommissions: number
  totalAmount: number
  paidAmount: number
  pendingAmount: number
  totalPendingCommissions?: number
  totalPendingAmount?: number
}

export interface PendingCommissionsResponse {
  commissions: Commission[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
  summary: CommissionSummary
}

export interface DoctorCommissionsResponse {
  commissions: Commission[]
  summary: CommissionSummary
}

export interface CommissionReportsResponse {
  doctorCommissions: DoctorCommissionSummary[]
  summary: CommissionSummary
}

export interface BulkPayRequest {
  commissionIds: string[]
}

export interface BulkPayResponse {
  paidCommissions: number
  totalAmount: number
  results: Array<{
    commissionId: string
    doctorName: string
    amount: number
    paid: boolean
  }>
}

export interface PayCommissionRequest {
  paymentMethod?: string
  paymentReference?: string
  notes?: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
  statusCode?: number
}

export const commissionService = {
  // Get doctor commissions
  async getDoctorCommissions(params: {
    doctorId: string
    startDate?: string
    endDate?: string
    paymentStatus?: 'PAID' | 'PENDING'
  }): Promise<ApiResponse<DoctorCommissionsResponse>> {
    const queryParams = new URLSearchParams({
      doctorId: params.doctorId,
      ...(params.startDate && { startDate: params.startDate }),
      ...(params.endDate && { endDate: params.endDate }),
      ...(params.paymentStatus && { paymentStatus: params.paymentStatus }),
    })
    
    const response = await api.get(`/api/commissions/doctors?${queryParams}`)
    return response.data
  },

  // Get pending commissions
  async getPendingCommissions(params: {
    branchId?: string
    doctorId?: string
    limit?: number
    offset?: number
  }): Promise<ApiResponse<PendingCommissionsResponse>> {
    const queryParams = new URLSearchParams({
      ...(params.branchId && { branchId: params.branchId }),
      ...(params.doctorId && { doctorId: params.doctorId }),
      ...(params.limit && { limit: params.limit.toString() }),
      ...(params.offset && { offset: params.offset.toString() }),
    })
    
    const response = await api.get(`/api/commissions/pending/list?${queryParams}`)
    return response.data
  },

  // Pay single commission
  async payCommission(commissionId: string, paymentData?: PayCommissionRequest): Promise<ApiResponse<Commission>> {
    const response = await api.put(`/api/commissions/${commissionId}/pay`, paymentData)
    return response.data
  },

  // Bulk pay commissions
  async bulkPayCommissions(request: BulkPayRequest): Promise<ApiResponse<BulkPayResponse>> {
    const response = await api.post('/api/commissions/bulk-pay', request)
    return response.data
  },

  // Get commission reports
  async getCommissionReports(params: {
    branchId?: string
    startDate?: string
    endDate?: string
    doctorId?: string
  }): Promise<ApiResponse<CommissionReportsResponse>> {
    const queryParams = new URLSearchParams({
      ...(params.branchId && { branchId: params.branchId }),
      ...(params.startDate && { startDate: params.startDate }),
      ...(params.endDate && { endDate: params.endDate }),
      ...(params.doctorId && { doctorId: params.doctorId }),
    })
    
    const response = await api.get(`/api/commissions/reports?${queryParams}`)
    return response.data
  },

  // Get commission by ID
  async getCommissionById(commissionId: string): Promise<ApiResponse<Commission>> {
    const response = await api.get(`/api/commissions/${commissionId}`)
    return response.data
  },

  // Calculate commission for order
  async calculateCommission(orderId: string): Promise<ApiResponse<{
    commission: Commission
    order: {
      orderId: string
      totalAmount: number
      commissionAmount: number
    }
    doctor: {
      name: string
      email: string
    }
  }>> {
    const response = await api.post(`/api/commissions/calculate/${orderId}`)
    return response.data
  }
}