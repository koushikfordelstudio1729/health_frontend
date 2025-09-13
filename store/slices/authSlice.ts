import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { authService, User, LoginCredentials, LoginResponse } from '../../services/authService'
import { setRecentLogin } from '../../services/api'

export interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  selectedBranch: string | null
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
  selectedBranch: null,
}

export const loginAsync = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    console.log('Attempting login with credentials:', credentials.username)
    const response = await authService.login(credentials)
    console.log('Login API response:', response)
    
    if (response.success) {
      localStorage.setItem('healthcare_token', response.data.tokens.accessToken)
      localStorage.setItem('healthcare_refresh_token', response.data.tokens.refreshToken)
      localStorage.setItem('healthcare_user', JSON.stringify(response.data.user))
      setRecentLogin() // Mark that user just logged in
      console.log('Login successful, user stored:', response.data.user)
      console.log('Token stored:', response.data.tokens.accessToken)
      return response.data
    } else {
      console.log('Login failed:', response.message)
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Login error:', error)
    console.error('Error response:', error.response?.data)
    const errorMessage = error.response?.data?.message || error.message || 'Login failed'
    return rejectWithValue(errorMessage)
  }
})

export const logoutAsync = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Logout failed'
      return rejectWithValue(errorMessage)
    }
  }
)

export const getCurrentUserAsync = createAsyncThunk<User, void, { rejectValue: string }>(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getCurrentUser()
      if (response.success) {
        return response.data
      } else {
        return rejectWithValue(response.message)
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to get user'
      return rejectWithValue(errorMessage)
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setSelectedBranch: (state, action: PayloadAction<string | null>) => {
      state.selectedBranch = action.payload
      if (action.payload) {
        localStorage.setItem('selected_branch', action.payload)
      } else {
        localStorage.removeItem('selected_branch')
      }
    },
    initializeAuth: (state) => {
      const token = localStorage.getItem('healthcare_token')
      const userData = localStorage.getItem('healthcare_user')
      const selectedBranch = localStorage.getItem('selected_branch')

      console.log('Initializing auth - Token exists:', !!token, 'User data exists:', !!userData)

      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData)
          state.token = token
          state.user = parsedUser
          state.isAuthenticated = true
          state.selectedBranch = selectedBranch
          console.log('Auth initialized successfully with user:', parsedUser)
          
          // Store current path for admin users to return to after reload
          if (parsedUser.role === 'ADMIN' && typeof window !== 'undefined') {
            const currentPath = window.location.pathname
            if (currentPath.startsWith('/branch/') && currentPath.includes('/dashboard')) {
              localStorage.setItem('admin_last_page', currentPath)
            }
          }
        } catch (error) {
          console.error('Error parsing user data during initialization:', error)
          localStorage.removeItem('healthcare_token')
          localStorage.removeItem('healthcare_user')
          localStorage.removeItem('selected_branch')
        }
      } else {
        console.log('No token or user data found during initialization')
      }
    },
    clearAuth: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.selectedBranch = null
      state.error = null
      localStorage.removeItem('healthcare_token')
      localStorage.removeItem('healthcare_refresh_token')
      localStorage.removeItem('healthcare_user')
      localStorage.removeItem('selected_branch')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.tokens.accessToken
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Login failed'
        state.isAuthenticated = false
      })
      .addCase(logoutAsync.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
        state.selectedBranch = null
        state.error = null
        localStorage.removeItem('healthcare_token')
        localStorage.removeItem('healthcare_refresh_token')
        localStorage.removeItem('healthcare_user')
        localStorage.removeItem('selected_branch')
      })
      .addCase(getCurrentUserAsync.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getCurrentUserAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(getCurrentUserAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to get user'
      })
  },
})

export const { clearError, setSelectedBranch, initializeAuth, clearAuth } = authSlice.actions
export default authSlice.reducer