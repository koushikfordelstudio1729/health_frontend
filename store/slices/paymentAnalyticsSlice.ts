import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { 
  paymentAnalyticsService,
  DailyCollectionResponse,
  PaymentSummaryResponse,
  OutstandingDuesResponse,
  RevenueAnalyticsResponse,
  CommissionSummaryResponse,
  TestRevenueResponse,
  FinancialStatementResponse 
} from '@/services/paymentAnalyticsService'

// Async thunks for API calls
export const getDailyCollectionAsync = createAsyncThunk(
  'paymentAnalytics/getDailyCollection',
  async (params?: {
    branchId?: string
    date?: string
    startDate?: string
    endDate?: string
  }) => {
    const response = await paymentAnalyticsService.getDailyCollection(params)
    return response
  }
)

export const getPaymentSummaryAsync = createAsyncThunk(
  'paymentAnalytics/getPaymentSummary',
  async (params?: {
    branchId?: string
    startDate?: string
    endDate?: string
    paymentMode?: string
  }) => {
    const response = await paymentAnalyticsService.getPaymentSummary(params)
    return response
  }
)

export const getOutstandingDuesAsync = createAsyncThunk(
  'paymentAnalytics/getOutstandingDues',
  async (params?: {
    branchId?: string
    patientId?: string
    limit?: number
    offset?: number
  }) => {
    const response = await paymentAnalyticsService.getOutstandingDues(params)
    return response
  }
)

export const getRevenueAnalyticsAsync = createAsyncThunk(
  'paymentAnalytics/getRevenueAnalytics',
  async (params?: {
    branchId?: string
    period?: 'daily' | 'weekly' | 'monthly' | 'yearly'
    startDate?: string
    endDate?: string
  }) => {
    const response = await paymentAnalyticsService.getRevenueAnalytics(params)
    return response
  }
)

export const getCommissionSummaryAsync = createAsyncThunk(
  'paymentAnalytics/getCommissionSummary',
  async (params?: {
    branchId?: string
    doctorId?: string
    startDate?: string
    endDate?: string
    paymentStatus?: string
  }) => {
    const response = await paymentAnalyticsService.getCommissionSummary(params)
    return response
  }
)

export const getTestRevenueAsync = createAsyncThunk(
  'paymentAnalytics/getTestRevenue',
  async (params?: {
    branchId?: string
    testCategory?: string
    startDate?: string
    endDate?: string
  }) => {
    const response = await paymentAnalyticsService.getTestRevenue(params)
    return response
  }
)

export const getFinancialStatementAsync = createAsyncThunk(
  'paymentAnalytics/getFinancialStatement',
  async (params: {
    month: number
    year: number
    branchId?: string
  }) => {
    const response = await paymentAnalyticsService.getFinancialStatement(params)
    return response
  }
)

// Load all analytics data in one action
export const loadAllPaymentAnalyticsAsync = createAsyncThunk(
  'paymentAnalytics/loadAllAnalytics',
  async (params: { branchId: string }, { dispatch }) => {
    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()
    
    // Dispatch all analytics requests with only branchId
    const results = await Promise.allSettled([
      dispatch(getDailyCollectionAsync({ branchId: params.branchId })),
      dispatch(getPaymentSummaryAsync({ branchId: params.branchId })),
      dispatch(getOutstandingDuesAsync({ branchId: params.branchId, limit: 50 })),
      dispatch(getRevenueAnalyticsAsync({ branchId: params.branchId, period: 'monthly' })),
      dispatch(getCommissionSummaryAsync({ branchId: params.branchId })),
      dispatch(getTestRevenueAsync({ branchId: params.branchId })),
      dispatch(getFinancialStatementAsync({ branchId: params.branchId, month: currentMonth, year: currentYear }))
    ])
    
    // Return summary of results
    return {
      successful: results.filter(result => result.status === 'fulfilled').length,
      total: results.length,
      errors: results.filter(result => result.status === 'rejected').map(result => result.reason)
    }
  }
)

interface PaymentAnalyticsState {
  // Data
  dailyCollection: DailyCollectionResponse | null
  paymentSummary: PaymentSummaryResponse | null
  outstandingDues: OutstandingDuesResponse | null
  revenueAnalytics: RevenueAnalyticsResponse | null
  commissionSummary: CommissionSummaryResponse | null
  testRevenue: TestRevenueResponse | null
  financialStatement: FinancialStatementResponse | null
  
  // Loading states
  isLoading: boolean
  isLoadingDailyCollection: boolean
  isLoadingPaymentSummary: boolean
  isLoadingOutstandingDues: boolean
  isLoadingRevenueAnalytics: boolean
  isLoadingCommissionSummary: boolean
  isLoadingTestRevenue: boolean
  isLoadingFinancialStatement: boolean
  
  // Error states
  error: string | null
  dailyCollectionError: string | null
  paymentSummaryError: string | null
  outstandingDuesError: string | null
  revenueAnalyticsError: string | null
  commissionSummaryError: string | null
  testRevenueError: string | null
  financialStatementError: string | null
  
  // Last updated timestamps
  lastUpdated: string | null
  lastUpdatedDailyCollection: string | null
  lastUpdatedPaymentSummary: string | null
  lastUpdatedOutstandingDues: string | null
  lastUpdatedRevenueAnalytics: string | null
  lastUpdatedCommissionSummary: string | null
  lastUpdatedTestRevenue: string | null
  lastUpdatedFinancialStatement: string | null
}

const initialState: PaymentAnalyticsState = {
  dailyCollection: null,
  paymentSummary: null,
  outstandingDues: null,
  revenueAnalytics: null,
  commissionSummary: null,
  testRevenue: null,
  financialStatement: null,
  
  isLoading: false,
  isLoadingDailyCollection: false,
  isLoadingPaymentSummary: false,
  isLoadingOutstandingDues: false,
  isLoadingRevenueAnalytics: false,
  isLoadingCommissionSummary: false,
  isLoadingTestRevenue: false,
  isLoadingFinancialStatement: false,
  
  error: null,
  dailyCollectionError: null,
  paymentSummaryError: null,
  outstandingDuesError: null,
  revenueAnalyticsError: null,
  commissionSummaryError: null,
  testRevenueError: null,
  financialStatementError: null,
  
  lastUpdated: null,
  lastUpdatedDailyCollection: null,
  lastUpdatedPaymentSummary: null,
  lastUpdatedOutstandingDues: null,
  lastUpdatedRevenueAnalytics: null,
  lastUpdatedCommissionSummary: null,
  lastUpdatedTestRevenue: null,
  lastUpdatedFinancialStatement: null,
}

const paymentAnalyticsSlice = createSlice({
  name: 'paymentAnalytics',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
      state.dailyCollectionError = null
      state.paymentSummaryError = null
      state.outstandingDuesError = null
      state.revenueAnalyticsError = null
      state.commissionSummaryError = null
      state.testRevenueError = null
      state.financialStatementError = null
    },
    clearAllData: (state) => {
      state.dailyCollection = null
      state.paymentSummary = null
      state.outstandingDues = null
      state.revenueAnalytics = null
      state.commissionSummary = null
      state.testRevenue = null
      state.financialStatement = null
      state.lastUpdated = null
      state.lastUpdatedDailyCollection = null
      state.lastUpdatedPaymentSummary = null
      state.lastUpdatedOutstandingDues = null
      state.lastUpdatedRevenueAnalytics = null
      state.lastUpdatedCommissionSummary = null
      state.lastUpdatedTestRevenue = null
      state.lastUpdatedFinancialStatement = null
    }
  },
  extraReducers: (builder) => {
    // Load all analytics
    builder
      .addCase(loadAllPaymentAnalyticsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loadAllPaymentAnalyticsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.lastUpdated = new Date().toISOString()
        if (action.payload.errors.length > 0) {
          state.error = `Some requests failed: ${action.payload.errors.join(', ')}`
        }
      })
      .addCase(loadAllPaymentAnalyticsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || 'Failed to load payment analytics'
      })

    // Daily Collection
    builder
      .addCase(getDailyCollectionAsync.pending, (state) => {
        state.isLoadingDailyCollection = true
        state.dailyCollectionError = null
      })
      .addCase(getDailyCollectionAsync.fulfilled, (state, action) => {
        state.isLoadingDailyCollection = false
        state.dailyCollection = action.payload
        state.lastUpdatedDailyCollection = new Date().toISOString()
      })
      .addCase(getDailyCollectionAsync.rejected, (state, action) => {
        state.isLoadingDailyCollection = false
        state.dailyCollectionError = action.error.message || 'Failed to load daily collection data'
      })

    // Payment Summary
    builder
      .addCase(getPaymentSummaryAsync.pending, (state) => {
        state.isLoadingPaymentSummary = true
        state.paymentSummaryError = null
      })
      .addCase(getPaymentSummaryAsync.fulfilled, (state, action) => {
        state.isLoadingPaymentSummary = false
        state.paymentSummary = action.payload
        state.lastUpdatedPaymentSummary = new Date().toISOString()
      })
      .addCase(getPaymentSummaryAsync.rejected, (state, action) => {
        state.isLoadingPaymentSummary = false
        state.paymentSummaryError = action.error.message || 'Failed to load payment summary data'
      })

    // Outstanding Dues
    builder
      .addCase(getOutstandingDuesAsync.pending, (state) => {
        state.isLoadingOutstandingDues = true
        state.outstandingDuesError = null
      })
      .addCase(getOutstandingDuesAsync.fulfilled, (state, action) => {
        state.isLoadingOutstandingDues = false
        state.outstandingDues = action.payload
        state.lastUpdatedOutstandingDues = new Date().toISOString()
      })
      .addCase(getOutstandingDuesAsync.rejected, (state, action) => {
        state.isLoadingOutstandingDues = false
        state.outstandingDuesError = action.error.message || 'Failed to load outstanding dues data'
      })

    // Revenue Analytics
    builder
      .addCase(getRevenueAnalyticsAsync.pending, (state) => {
        state.isLoadingRevenueAnalytics = true
        state.revenueAnalyticsError = null
      })
      .addCase(getRevenueAnalyticsAsync.fulfilled, (state, action) => {
        state.isLoadingRevenueAnalytics = false
        state.revenueAnalytics = action.payload
        state.lastUpdatedRevenueAnalytics = new Date().toISOString()
      })
      .addCase(getRevenueAnalyticsAsync.rejected, (state, action) => {
        state.isLoadingRevenueAnalytics = false
        state.revenueAnalyticsError = action.error.message || 'Failed to load revenue analytics data'
      })

    // Commission Summary
    builder
      .addCase(getCommissionSummaryAsync.pending, (state) => {
        state.isLoadingCommissionSummary = true
        state.commissionSummaryError = null
      })
      .addCase(getCommissionSummaryAsync.fulfilled, (state, action) => {
        state.isLoadingCommissionSummary = false
        state.commissionSummary = action.payload
        state.lastUpdatedCommissionSummary = new Date().toISOString()
      })
      .addCase(getCommissionSummaryAsync.rejected, (state, action) => {
        state.isLoadingCommissionSummary = false
        state.commissionSummaryError = action.error.message || 'Failed to load commission summary data'
      })

    // Test Revenue
    builder
      .addCase(getTestRevenueAsync.pending, (state) => {
        state.isLoadingTestRevenue = true
        state.testRevenueError = null
      })
      .addCase(getTestRevenueAsync.fulfilled, (state, action) => {
        state.isLoadingTestRevenue = false
        state.testRevenue = action.payload
        state.lastUpdatedTestRevenue = new Date().toISOString()
      })
      .addCase(getTestRevenueAsync.rejected, (state, action) => {
        state.isLoadingTestRevenue = false
        state.testRevenueError = action.error.message || 'Failed to load test revenue data'
      })

    // Financial Statement
    builder
      .addCase(getFinancialStatementAsync.pending, (state) => {
        state.isLoadingFinancialStatement = true
        state.financialStatementError = null
      })
      .addCase(getFinancialStatementAsync.fulfilled, (state, action) => {
        state.isLoadingFinancialStatement = false
        state.financialStatement = action.payload
        state.lastUpdatedFinancialStatement = new Date().toISOString()
      })
      .addCase(getFinancialStatementAsync.rejected, (state, action) => {
        state.isLoadingFinancialStatement = false
        state.financialStatementError = action.error.message || 'Failed to load financial statement data'
      })
  },
})

export const { clearError, clearAllData } = paymentAnalyticsSlice.actions
export default paymentAnalyticsSlice.reducer