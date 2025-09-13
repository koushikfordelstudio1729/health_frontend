import { api } from './api'

// Types for Payment Analytics API responses
export interface DailyCollectionItem {
  paymentMode: 'CASH' | 'CARD' | 'ONLINE' | 'CASH_ONLINE' | 'CASH_CARD' | 'INSURANCE' | 'DUE'
  consultationAmount: number
  testAmount: number
  totalAmount: number
  consultationCount: number
  testCount: number
  totalCount: number
}

export interface CollectionSummary {
  totalCollection: number
  totalExpenses: number
  netCollection: number
  transactionCount: number
}

export interface BranchCollection {
  branchId: string
  collections: DailyCollectionItem[]
  summary: CollectionSummary
}

export interface DailyCollectionResponse {
  success: boolean
  data: {
    date: string
    type: 'branch-wise' | 'single-branch'
    branchId?: string
    branches?: BranchCollection[]
    collections?: DailyCollectionItem[]
    summary?: CollectionSummary
    grandTotal?: CollectionSummary
  }
}

export interface PaymentSummaryItem {
  paymentMode: 'CASH' | 'CARD' | 'ONLINE' | 'CASH_ONLINE' | 'CASH_CARD' | 'INSURANCE' | 'DUE'
  paymentStatus: 'PAID' | 'PENDING' | 'PARTIAL'
  totalAmount: number
  count: number
}

export interface BranchPaymentSummary {
  branchId: string
  paymentSummary: PaymentSummaryItem[]
  summary: {
    totalAmount: number
    totalCount: number
  }
}

export interface PaymentSummaryResponse {
  success: boolean
  data: {
    type: 'branch-wise' | 'single-branch'
    branches?: BranchPaymentSummary[]
    paymentSummary?: PaymentSummaryItem[]
    grandTotal?: {
      totalAmount: number
      totalCount: number
    }
    period: {
      startDate: string
      endDate: string
    }
  }
}

export interface OutstandingVisit {
  visitId: string
  patientId: string
  consultationFee: number
  paymentStatus: 'PENDING' | 'PARTIAL'
  doctorId: {
    name: string
    specialization: string
  }
  createdBy: {
    name: string
  }
  createdAt: string
}

export interface OutstandingTest {
  orderId: string
  patientId: string
  totalAmount: number
  paymentStatus: 'PENDING' | 'PARTIAL'
  referringDoctorId: {
    name: string
    specialization: string
  }
  createdBy: {
    name: string
  }
  createdAt: string
}

export interface OutstandingSummary {
  totalVisitsDue: number
  totalTestsDue: number
  totalVisitAmount: number
  totalTestAmount: number
  grandTotal: number
}

export interface BranchOutstanding {
  branchId: string
  outstandingVisits: OutstandingVisit[]
  outstandingTests: OutstandingTest[]
  summary: OutstandingSummary
}

export interface OutstandingDuesResponse {
  success: boolean
  data: {
    type: 'branch-wise' | 'single-branch'
    branches?: BranchOutstanding[]
    outstandingVisits?: OutstandingVisit[]
    outstandingTests?: OutstandingTest[]
    summary?: OutstandingSummary
    grandTotal?: OutstandingSummary
    pagination: {
      limit: number
      offset: number
      total: number
    }
  }
}

export interface RevenueAnalytics {
  period: {
    year: number
    month?: number
    day?: number
    week?: number
  }
  consultationRevenue: number
  consultationCount: number
  testRevenue: number
  testCount: number
  totalRevenue: number
  expenses: number
  netRevenue: number
}

export interface BranchAnalytics {
  branchId: string
  analytics: RevenueAnalytics[]
  totalSummary: {
    totalRevenue: number
    totalExpenses: number
    netRevenue: number
  }
}

export interface RevenueAnalyticsResponse {
  success: boolean
  data: {
    type: 'branch-wise' | 'single-branch'
    period: 'daily' | 'weekly' | 'monthly' | 'yearly'
    branches?: BranchAnalytics[]
    analytics?: RevenueAnalytics[]
    totalSummary?: {
      totalRevenue: number
      totalExpenses: number
      netRevenue: number
    }
    grandTotal?: {
      totalRevenue: number
      totalExpenses: number
      netRevenue: number
    }
  }
}

export interface CommissionBreakdown {
  paymentStatus: 'PAID' | 'PENDING' | 'PARTIAL'
  amount: number
  count: number
}

export interface DoctorCommission {
  doctorId: string
  doctorName: string
  commissionBreakdown: CommissionBreakdown[]
  totalCommission: number
}

export interface BranchCommission {
  branchId: string
  commissionSummary: DoctorCommission[]
  totalCommission: number
  totalTransactions: number
}

export interface CommissionSummaryResponse {
  success: boolean
  data: {
    type: 'branch-wise' | 'single-branch'
    branches?: BranchCommission[]
    commissionSummary?: DoctorCommission[]
    grandTotal?: {
      totalCommission: number
      totalTransactions: number
    }
    period: {
      startDate: string
      endDate: string
    }
  }
}

export interface TestRevenue {
  testId: string
  testName: string
  category: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
  totalRevenue: number
  totalCommission: number
  orderCount: number
}

export interface CategoryRevenue {
  category: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'
  totalRevenue: number
  orderCount: number
}

export interface BranchTestRevenue {
  branchId: string
  testRevenue: TestRevenue[]
  categoryRevenue: CategoryRevenue[]
  summary: {
    totalRevenue: number
    totalCommission: number
    totalOrders: number
  }
}

export interface TestRevenueResponse {
  success: boolean
  data: {
    type: 'branch-wise' | 'single-branch'
    branches?: BranchTestRevenue[]
    testRevenue?: TestRevenue[]
    categoryRevenue?: CategoryRevenue[]
    grandTotal?: {
      totalRevenue: number
      totalCommission: number
      totalOrders: number
    }
    period: {
      startDate: string
      endDate: string
    }
    filter: {
      testCategory: string
    }
  }
}

export interface ExpenseByCategory {
  _id: string
  totalAmount: number
  count: number
}

export interface FinancialData {
  revenue: {
    consultations: {
      amount: number
      count: number
    }
    tests: {
      amount: number
      count: number
    }
    total: number
  }
  expenses: {
    byCategory: ExpenseByCategory[]
    total: number
  }
  commissions: {
    paid: number
    count: number
  }
  netIncome: number
  profitMargin: string
}

export interface BranchFinancialData {
  branchId: string
  revenue: {
    consultations: {
      amount: number
      count: number
    }
    tests: {
      amount: number
      count: number
    }
    total: number
  }
  expenses: {
    byCategory: ExpenseByCategory[]
    total: number
  }
  commissions: {
    paid: number
    count: number
  }
  netIncome: number
  profitMargin: string
}

export interface FinancialStatementResponse {
  success: boolean
  data: {
    month: number
    year: number
    type: 'branch-wise' | 'single-branch'
    branchId?: string
    branches?: BranchFinancialData[]
    revenue?: FinancialData['revenue']
    expenses?: FinancialData['expenses']
    commissions?: FinancialData['commissions']
    netIncome?: number
    profitMargin?: string
    grandTotal?: {
      revenue: {
        consultations: {
          amount: number
          count: number
        }
        tests: {
          amount: number
          count: number
        }
        total: number
      }
      expenses: {
        total: number
      }
      commissions: {
        paid: number
        count: number
      }
      netIncome: number
      profitMargin: string
    }
  }
}

// API Service functions
export const paymentAnalyticsService = {
  // Get daily collection data
  getDailyCollection: async (params?: {
    branchId?: string
    date?: string
    startDate?: string
    endDate?: string
  }): Promise<DailyCollectionResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.date) searchParams.append('date', params.date)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)

    const url = `/api/accounts/daily-collection${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<DailyCollectionResponse>(url)
    return response.data
  },

  // Get payment summary
  getPaymentSummary: async (params?: {
    branchId?: string
    startDate?: string
    endDate?: string
    paymentMode?: string
  }): Promise<PaymentSummaryResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.paymentMode) searchParams.append('paymentMode', params.paymentMode)

    const url = `/api/accounts/payment-summary${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<PaymentSummaryResponse>(url)
    return response.data
  },

  // Get outstanding dues
  getOutstandingDues: async (params?: {
    branchId?: string
    patientId?: string
    limit?: number
    offset?: number
  }): Promise<OutstandingDuesResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.patientId) searchParams.append('patientId', params.patientId)
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.offset) searchParams.append('offset', params.offset.toString())

    const url = `/api/accounts/outstanding${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<OutstandingDuesResponse>(url)
    return response.data
  },

  // Get revenue analytics
  getRevenueAnalytics: async (params?: {
    branchId?: string
    period?: 'daily' | 'weekly' | 'monthly' | 'yearly'
    startDate?: string
    endDate?: string
  }): Promise<RevenueAnalyticsResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.period) searchParams.append('period', params.period)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)

    const url = `/api/accounts/revenue-analytics${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<RevenueAnalyticsResponse>(url)
    return response.data
  },

  // Get commission summary
  getCommissionSummary: async (params?: {
    branchId?: string
    doctorId?: string
    startDate?: string
    endDate?: string
    paymentStatus?: string
  }): Promise<CommissionSummaryResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.doctorId) searchParams.append('doctorId', params.doctorId)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.paymentStatus) searchParams.append('paymentStatus', params.paymentStatus)

    const url = `/api/accounts/commission-summary${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<CommissionSummaryResponse>(url)
    return response.data
  },

  // Get test revenue
  getTestRevenue: async (params?: {
    branchId?: string
    testCategory?: string
    startDate?: string
    endDate?: string
  }): Promise<TestRevenueResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.branchId) searchParams.append('branchId', params.branchId)
    if (params?.testCategory) searchParams.append('testCategory', params.testCategory)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)

    const url = `/api/accounts/test-revenue${searchParams.toString() ? `?${searchParams}` : ''}`
    const response = await api.get<TestRevenueResponse>(url)
    return response.data
  },

  // Get financial statement
  getFinancialStatement: async (params: {
    month: number
    year: number
    branchId?: string
  }): Promise<FinancialStatementResponse> => {
    const searchParams = new URLSearchParams()
    searchParams.append('month', params.month.toString())
    searchParams.append('year', params.year.toString())
    if (params.branchId) searchParams.append('branchId', params.branchId)

    const url = `/api/accounts/financial-statement?${searchParams}`
    const response = await api.get<FinancialStatementResponse>(url)
    return response.data
  }
}