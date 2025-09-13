import { configureStore } from '@reduxjs/toolkit'
import userManagementReducer from './slices/userManagementSlice'
import authReducer from './slices/authSlice'
import branchReducer from './slices/branchSlice'
import doctorReducer from './slices/doctorSlice'
import patientReducer from './slices/patientSlice'
import commissionReducer from './slices/commissionSlice'

export const store = configureStore({
  reducer: {
    userManagement: userManagementReducer,
    auth: authReducer,
    branches: branchReducer,
    doctors: doctorReducer,
    patients: patientReducer,
    commissions: commissionReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch