import { configureStore } from '@reduxjs/toolkit'
import userManagementReducer from './slices/userManagementSlice'
import authReducer from './slices/authSlice'
import branchReducer from './slices/branchSlice'
import doctorReducer from './slices/doctorSlice'
import patientReducer from './slices/patientSlice'
import commissionReducer from './slices/commissionSlice'
import inventoryReducer from './slices/inventorySlice'
import employeeReducer from './slices/employeeSlice'

export const store = configureStore({
  reducer: {
    userManagement: userManagementReducer,
    auth: authReducer,
    branches: branchReducer,
    doctors: doctorReducer,
    patients: patientReducer,
    commissions: commissionReducer,
    inventory: inventoryReducer,
    employees: employeeReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch