import { configureStore } from '@reduxjs/toolkit'
import userManagementReducer from './slices/userManagementSlice'
import authReducer from './slices/authSlice'
import branchReducer from './slices/branchSlice'

export const store = configureStore({
  reducer: {
    userManagement: userManagementReducer,
    auth: authReducer,
    branches: branchReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch