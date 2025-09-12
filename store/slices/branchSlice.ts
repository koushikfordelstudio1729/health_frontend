import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { branchService, Branch, CreateBranchData, ApiResponse } from '../../services/branchService'

export interface BranchState {
  branches: Branch[]
  isLoading: boolean
  error: string | null
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  } | null
}

const initialState: BranchState = {
  branches: [],
  isLoading: false,
  error: null,
  pagination: null,
}

export const getAllBranchesAsync = createAsyncThunk<
  ApiResponse<Branch[]>,
  void,
  { rejectValue: string }
>('branches/getAllBranches', async (_, { rejectWithValue }) => {
  try {
    console.log('Fetching branches from API...')
    const response = await branchService.getAllBranches()
    console.log('Branches fetched successfully:', response.data.length, 'branches')
    return response
  } catch (error: any) {
    console.error('Failed to fetch branches:', error.response?.status, error.response?.data)
    
    // Don't treat branch fetch failure as a critical error that should clear auth
    if (error.response?.status === 401) {
      console.log('Branch fetch got 401 - this might be expected if endpoint requires different permissions')
    }
    
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch branches'
    return rejectWithValue(errorMessage)
  }
})

export const getBranchByIdAsync = createAsyncThunk<
  ApiResponse<Branch>,
  string,
  { rejectValue: string }
>('branches/getBranchById', async (branchId, { rejectWithValue }) => {
  try {
    console.log('Fetching branch by ID:', branchId)
    const response = await branchService.getBranchById(branchId)
    console.log('Branch fetched successfully:', response.data.name)
    return response
  } catch (error: any) {
    console.error('Failed to fetch branch:', error.response?.status, error.response?.data)
    
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch branch'
    return rejectWithValue(errorMessage)
  }
})

export const createBranchAsync = createAsyncThunk<
  Branch,
  CreateBranchData,
  { rejectValue: string }
>('branches/createBranch', async (branchData, { rejectWithValue }) => {
  try {
    const response = await branchService.createBranch(branchData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create branch'
    return rejectWithValue(errorMessage)
  }
})

export const updateBranchAsync = createAsyncThunk<
  Branch,
  { branchId: string; branchData: Partial<Branch> },
  { rejectValue: string }
>('branches/updateBranch', async ({ branchId, branchData }, { rejectWithValue }) => {
  try {
    const response = await branchService.updateBranch(branchId, branchData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update branch'
    return rejectWithValue(errorMessage)
  }
})

export const deleteBranchAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('branches/deleteBranch', async (branchId, { rejectWithValue }) => {
  try {
    const response = await branchService.deleteBranch(branchId)
    if (response.success) {
      return branchId
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete branch'
    return rejectWithValue(errorMessage)
  }
})

const branchSlice = createSlice({
  name: 'branches',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearBranches: (state) => {
      state.branches = []
      state.pagination = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all branches
      .addCase(getAllBranchesAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAllBranchesAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.branches = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getAllBranchesAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch branches'
      })
      // Get branch by ID
      .addCase(getBranchByIdAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getBranchByIdAsync.fulfilled, (state, action) => {
        state.isLoading = false
        // Add or update the branch in the branches array
        const existingBranchIndex = state.branches.findIndex(branch => branch._id === action.payload.data._id)
        if (existingBranchIndex !== -1) {
          state.branches[existingBranchIndex] = action.payload.data
        } else {
          state.branches.push(action.payload.data)
        }
        state.error = null
      })
      .addCase(getBranchByIdAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch branch'
      })
      // Create branch
      .addCase(createBranchAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createBranchAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.branches.push(action.payload)
        state.error = null
      })
      .addCase(createBranchAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to create branch'
      })
      // Update branch
      .addCase(updateBranchAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateBranchAsync.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.branches.findIndex(branch => branch._id === action.payload._id)
        if (index !== -1) {
          state.branches[index] = action.payload
        }
        state.error = null
      })
      .addCase(updateBranchAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update branch'
      })
      // Delete branch
      .addCase(deleteBranchAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(deleteBranchAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.branches = state.branches.filter(branch => branch._id !== action.payload)
        state.error = null
      })
      .addCase(deleteBranchAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to delete branch'
      })
  },
})

export const { clearError, clearBranches } = branchSlice.actions
export default branchSlice.reducer