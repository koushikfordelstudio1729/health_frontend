import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { 
  testService, 
  Test, 
  CreateTestData,
  UpdateTestData,
  TestsResponse
} from '../../services/testService'

export interface TestManagementState {
  tests: Test[]
  selectedTest: Test | null
  isLoading: boolean
  error: string | null
  pagination: {
    total: number
    page: number
    limit: number
    pages: number
  } | null
}

const initialState: TestManagementState = {
  tests: [],
  selectedTest: null,
  isLoading: false,
  error: null,
  pagination: null,
}

// Async thunks
export const getAllTestsAsync = createAsyncThunk<
  TestsResponse,
  { page?: number; limit?: number; search?: string; category?: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'; branchId?: string; isActive?: boolean } | undefined,
  { rejectValue: string }
>('test/getAllTests', async (params, { rejectWithValue }) => {
  try {
    const response = await testService.getAllTests(params)
    return response
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch tests'
    return rejectWithValue(errorMessage)
  }
})

export const getTestsByBranchAsync = createAsyncThunk<
  TestsResponse,
  { branchId: string; params?: { page?: number; limit?: number; search?: string; category?: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER'; isActive?: boolean } },
  { rejectValue: string }
>('test/getTestsByBranch', async ({ branchId, params }, { rejectWithValue }) => {
  try {
    const response = await testService.getTestsByBranch(branchId, params)
    return response
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch tests by branch'
    return rejectWithValue(errorMessage)
  }
})

export const createTestAsync = createAsyncThunk<
  Test,
  CreateTestData,
  { rejectValue: string }
>('test/createTest', async (testData, { rejectWithValue }) => {
  try {
    const response = await testService.createTest(testData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create test'
    return rejectWithValue(errorMessage)
  }
})

export const updateTestAsync = createAsyncThunk<
  Test,
  { testId: string; testData: UpdateTestData },
  { rejectValue: string }
>('test/updateTest', async ({ testId, testData }, { rejectWithValue }) => {
  try {
    const response = await testService.updateTest(testId, testData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update test'
    return rejectWithValue(errorMessage)
  }
})

const testSlice = createSlice({
  name: 'test',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearTests: (state) => {
      state.tests = []
      state.pagination = null
    },
    setSelectedTest: (state, action) => {
      state.selectedTest = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all tests
      .addCase(getAllTestsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAllTestsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.tests = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getAllTestsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch tests'
      })
      
      // Get tests by branch
      .addCase(getTestsByBranchAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getTestsByBranchAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.tests = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getTestsByBranchAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch tests by branch'
      })
      
      // Create test
      .addCase(createTestAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createTestAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.tests.push(action.payload)
        state.error = null
      })
      .addCase(createTestAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to create test'
      })
      
      // Update test
      .addCase(updateTestAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateTestAsync.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.tests.findIndex(test => test._id === action.payload._id)
        if (index !== -1) {
          state.tests[index] = action.payload
        }
        state.error = null
      })
      .addCase(updateTestAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update test'
      })
  },
})

export const { 
  clearError, 
  clearTests, 
  setSelectedTest 
} = testSlice.actions

export default testSlice.reducer