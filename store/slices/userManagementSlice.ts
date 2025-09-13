import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { userService, User, ApiResponse } from '../../services/authService'

export interface UserManagementState {
  users: User[]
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

const initialState: UserManagementState = {
  users: [],
  isLoading: false,
  error: null,
  pagination: null,
}

export interface CreateUserData {
  username: string
  name: string
  email: string
  phone: string
  role: string
  password: string
  branchId: string
  accessLevel: string[]
}

export const getAllUsersAsync = createAsyncThunk<
  ApiResponse<User[]>,
  string | undefined,
  { rejectValue: string }
>('userManagement/getAllUsers', async (branchId, { rejectWithValue }) => {
  try {
    const response = await userService.getAllUsers(branchId)
    return response
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch users'
    return rejectWithValue(errorMessage)
  }
})

export const createUserAsync = createAsyncThunk<
  User,
  CreateUserData,
  { rejectValue: string }
>('userManagement/createUser', async (userData, { rejectWithValue }) => {
  try {
    const response = await userService.createUser(userData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create user'
    return rejectWithValue(errorMessage)
  }
})

export const updateUserAsync = createAsyncThunk<
  User,
  { userId: string; userData: Partial<User> },
  { rejectValue: string }
>('userManagement/updateUser', async ({ userId, userData }, { rejectWithValue }) => {
  try {
    const response = await userService.updateUser(userId, userData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update user'
    return rejectWithValue(errorMessage)
  }
})

export const deleteUserAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('userManagement/deleteUser', async (userId, { rejectWithValue }) => {
  try {
    const response = await userService.deleteUser(userId)
    if (response.success) {
      return userId
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete user'
    return rejectWithValue(errorMessage)
  }
})

const userManagementSlice = createSlice({
  name: 'userManagement',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearUsers: (state) => {
      state.users = []
      state.pagination = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all users
      .addCase(getAllUsersAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAllUsersAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.users = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getAllUsersAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch users'
      })
      // Create user
      .addCase(createUserAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createUserAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.users.push(action.payload)
        state.error = null
      })
      .addCase(createUserAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to create user'
      })
      // Update user
      .addCase(updateUserAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateUserAsync.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.users.findIndex(user => user._id === action.payload._id)
        if (index !== -1) {
          state.users[index] = action.payload
        }
        state.error = null
      })
      .addCase(updateUserAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update user'
      })
      // Delete user
      .addCase(deleteUserAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(deleteUserAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.users = state.users.filter(user => user._id !== action.payload)
        state.error = null
      })
      .addCase(deleteUserAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to delete user'
      })
  },
})

export const { clearError, clearUsers } = userManagementSlice.actions
export default userManagementSlice.reducer