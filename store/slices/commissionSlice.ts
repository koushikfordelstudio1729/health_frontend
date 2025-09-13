import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { 
  commissionService, 
  Commission, 
  DoctorCommissionSummary, 
  CommissionSummary,
  PendingCommissionsResponse,
  DoctorCommissionsResponse,
  CommissionReportsResponse,
  BulkPayRequest,
  PayCommissionRequest
} from '../../services/commissionService'

export interface CommissionState {
  // Doctor commissions
  doctorCommissions: Commission[]
  doctorCommissionSummary: CommissionSummary | null
  
  // Pending commissions
  pendingCommissions: Commission[]
  pendingCommissionsPagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  } | null
  pendingCommissionsSummary: CommissionSummary | null
  
  // Commission reports
  commissionReports: DoctorCommissionSummary[]
  reportsSummary: CommissionSummary | null
  
  // Selected commission details
  selectedCommission: Commission | null
  
  // Loading states
  isLoading: boolean
  isPayingCommission: boolean
  isBulkPaying: boolean
  
  // Error state
  error: string | null
}

const initialState: CommissionState = {
  doctorCommissions: [],
  doctorCommissionSummary: null,
  pendingCommissions: [],
  pendingCommissionsPagination: null,
  pendingCommissionsSummary: null,
  commissionReports: [],
  reportsSummary: null,
  selectedCommission: null,
  isLoading: false,
  isPayingCommission: false,
  isBulkPaying: false,
  error: null,
}

// Get doctor commissions
export const getDoctorCommissionsAsync = createAsyncThunk<
  DoctorCommissionsResponse,
  {
    doctorId: string
    startDate?: string
    endDate?: string
    paymentStatus?: 'PAID' | 'PENDING'
  },
  { rejectValue: string }
>('commissions/getDoctorCommissions', async (params, { rejectWithValue }) => {
  try {
    const response = await commissionService.getDoctorCommissions(params)
    return response.data
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch doctor commissions'
    return rejectWithValue(errorMessage)
  }
})

// Get pending commissions
export const getPendingCommissionsAsync = createAsyncThunk<
  PendingCommissionsResponse,
  {
    branchId?: string
    doctorId?: string
    limit?: number
    offset?: number
  },
  { rejectValue: string }
>('commissions/getPendingCommissions', async (params, { rejectWithValue }) => {
  try {
    const response = await commissionService.getPendingCommissions(params)
    return response.data
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch pending commissions'
    return rejectWithValue(errorMessage)
  }
})

// Pay single commission
export const payCommissionAsync = createAsyncThunk<
  Commission,
  { commissionId: string; paymentData?: PayCommissionRequest },
  { rejectValue: string }
>('commissions/payCommission', async ({ commissionId, paymentData }, { rejectWithValue }) => {
  try {
    const response = await commissionService.payCommission(commissionId, paymentData)
    return response.data
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to pay commission'
    return rejectWithValue(errorMessage)
  }
})

// Bulk pay commissions
export const bulkPayCommissionsAsync = createAsyncThunk<
  { paidCommissions: number; totalAmount: number },
  BulkPayRequest,
  { rejectValue: string }
>('commissions/bulkPayCommissions', async (request, { rejectWithValue }) => {
  try {
    const response = await commissionService.bulkPayCommissions(request)
    return {
      paidCommissions: response.data.paidCommissions,
      totalAmount: response.data.totalAmount
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to bulk pay commissions'
    return rejectWithValue(errorMessage)
  }
})

// Get commission reports
export const getCommissionReportsAsync = createAsyncThunk<
  CommissionReportsResponse,
  {
    branchId?: string
    startDate?: string
    endDate?: string
    doctorId?: string
  },
  { rejectValue: string }
>('commissions/getCommissionReports', async (params, { rejectWithValue }) => {
  try {
    const response = await commissionService.getCommissionReports(params)
    return response.data
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch commission reports'
    return rejectWithValue(errorMessage)
  }
})

// Get commission by ID
export const getCommissionByIdAsync = createAsyncThunk<
  Commission,
  string,
  { rejectValue: string }
>('commissions/getCommissionById', async (commissionId, { rejectWithValue }) => {
  try {
    const response = await commissionService.getCommissionById(commissionId)
    return response.data
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch commission details'
    return rejectWithValue(errorMessage)
  }
})

const commissionSlice = createSlice({
  name: 'commissions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSelectedCommission: (state) => {
      state.selectedCommission = null
    },
    clearDoctorCommissions: (state) => {
      state.doctorCommissions = []
      state.doctorCommissionSummary = null
    },
    clearPendingCommissions: (state) => {
      state.pendingCommissions = []
      state.pendingCommissionsPagination = null
      state.pendingCommissionsSummary = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get doctor commissions
      .addCase(getDoctorCommissionsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorCommissionsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.doctorCommissions = action.payload.commissions
        state.doctorCommissionSummary = action.payload.summary
        state.error = null
      })
      .addCase(getDoctorCommissionsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch doctor commissions'
      })
      
      // Get pending commissions
      .addCase(getPendingCommissionsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getPendingCommissionsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.pendingCommissions = action.payload.commissions
        state.pendingCommissionsPagination = action.payload.pagination
        state.pendingCommissionsSummary = action.payload.summary
        state.error = null
      })
      .addCase(getPendingCommissionsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch pending commissions'
      })
      
      // Pay commission
      .addCase(payCommissionAsync.pending, (state) => {
        state.isPayingCommission = true
        state.error = null
      })
      .addCase(payCommissionAsync.fulfilled, (state, action) => {
        state.isPayingCommission = false
        // Update the commission in the lists
        const updatedCommission = action.payload
        
        // Update in doctor commissions
        const doctorCommissionIndex = state.doctorCommissions.findIndex(c => c._id === updatedCommission._id)
        if (doctorCommissionIndex !== -1) {
          state.doctorCommissions[doctorCommissionIndex] = updatedCommission
        }
        
        // Update in pending commissions (remove if paid)
        if (updatedCommission.paymentStatus === 'PAID') {
          state.pendingCommissions = state.pendingCommissions.filter(c => c._id !== updatedCommission._id)
        }
        
        state.error = null
      })
      .addCase(payCommissionAsync.rejected, (state, action) => {
        state.isPayingCommission = false
        state.error = action.payload || 'Failed to pay commission'
      })
      
      // Bulk pay commissions
      .addCase(bulkPayCommissionsAsync.pending, (state) => {
        state.isBulkPaying = true
        state.error = null
      })
      .addCase(bulkPayCommissionsAsync.fulfilled, (state, action) => {
        state.isBulkPaying = false
        // Note: In a real app, you might want to refresh the data after bulk payment
        // For now, we'll just clear the error
        state.error = null
      })
      .addCase(bulkPayCommissionsAsync.rejected, (state, action) => {
        state.isBulkPaying = false
        state.error = action.payload || 'Failed to bulk pay commissions'
      })
      
      // Get commission reports
      .addCase(getCommissionReportsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getCommissionReportsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.commissionReports = action.payload.doctorCommissions
        state.reportsSummary = action.payload.summary
        state.error = null
      })
      .addCase(getCommissionReportsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch commission reports'
      })
      
      // Get commission by ID
      .addCase(getCommissionByIdAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getCommissionByIdAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.selectedCommission = action.payload
        state.error = null
      })
      .addCase(getCommissionByIdAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch commission details'
      })
  },
})

export const { 
  clearError, 
  clearSelectedCommission, 
  clearDoctorCommissions, 
  clearPendingCommissions 
} = commissionSlice.actions

export default commissionSlice.reducer