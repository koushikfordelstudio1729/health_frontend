import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { doctorService, Doctor, CreateDoctorData, UpdateDoctorData, ApiResponse } from '../../services/doctorService'

export interface DoctorState {
  doctors: Doctor[]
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

const initialState: DoctorState = {
  doctors: [],
  isLoading: false,
  error: null,
  pagination: null,
}

export const getAllDoctorsAsync = createAsyncThunk<
  ApiResponse<Doctor[]>,
  string | undefined,
  { rejectValue: string }
>('doctors/getAllDoctors', async (branchId, { rejectWithValue }) => {
  try {
    console.log('Fetching doctors from API...', branchId ? `for branch: ${branchId}` : 'all doctors')
    const response = await doctorService.getAllDoctors(branchId)
    console.log('Doctors fetched successfully:', response.data.length, 'doctors')
    return response
  } catch (error: any) {
    console.error('Failed to fetch doctors:', error.response?.status, error.response?.data)
    
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch doctors'
    return rejectWithValue(errorMessage)
  }
})

export const getDoctorByIdAsync = createAsyncThunk<
  ApiResponse<Doctor>,
  string,
  { rejectValue: string }
>('doctors/getDoctorById', async (doctorId, { rejectWithValue }) => {
  try {
    console.log('Fetching doctor by ID:', doctorId)
    const response = await doctorService.getDoctorById(doctorId)
    console.log('Doctor fetched successfully:', response.data.name)
    return response
  } catch (error: any) {
    console.error('Failed to fetch doctor:', error.response?.status, error.response?.data)
    
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch doctor'
    return rejectWithValue(errorMessage)
  }
})

export const createDoctorAsync = createAsyncThunk<
  Doctor,
  CreateDoctorData,
  { rejectValue: string }
>('doctors/createDoctor', async (doctorData, { rejectWithValue }) => {
  try {
    console.log('Creating doctor:', doctorData.name)
    const response = await doctorService.createDoctor(doctorData)
    if (response.success) {
      console.log('Doctor created successfully:', response.data.name)
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Failed to create doctor:', error.response?.status, error.response?.data)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create doctor'
    return rejectWithValue(errorMessage)
  }
})

export const updateDoctorAsync = createAsyncThunk<
  Doctor,
  { doctorId: string; doctorData: UpdateDoctorData },
  { rejectValue: string }
>('doctors/updateDoctor', async ({ doctorId, doctorData }, { rejectWithValue }) => {
  try {
    console.log('Updating doctor:', doctorId)
    const response = await doctorService.updateDoctor(doctorId, doctorData)
    if (response.success) {
      console.log('Doctor updated successfully:', response.data.name)
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Failed to update doctor:', error.response?.status, error.response?.data)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update doctor'
    return rejectWithValue(errorMessage)
  }
})

export const toggleDoctorStatusAsync = createAsyncThunk<
  Doctor,
  { doctorId: string; doctorData: UpdateDoctorData },
  { rejectValue: string }
>('doctors/toggleDoctorStatus', async ({ doctorId, doctorData }, { rejectWithValue }) => {
  try {
    console.log('Toggling doctor status:', doctorId, 'to', doctorData.isActive)
    const response = await doctorService.toggleDoctorStatus(doctorId, doctorData)
    if (response.success) {
      console.log('Doctor status updated successfully:', response.data.name, 'is now', doctorData.isActive ? 'active' : 'inactive')
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Failed to toggle doctor status:', error.response?.status, error.response?.data)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update doctor status'
    return rejectWithValue(errorMessage)
  }
})

export const deleteDoctorAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('doctors/deleteDoctor', async (doctorId, { rejectWithValue }) => {
  try {
    console.log('Deleting doctor:', doctorId)
    const response = await doctorService.deleteDoctor(doctorId)
    if (response.success) {
      console.log('Doctor deleted successfully')
      return doctorId
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    console.error('Failed to delete doctor:', error.response?.status, error.response?.data)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete doctor'
    return rejectWithValue(errorMessage)
  }
})

const doctorSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearDoctors: (state) => {
      state.doctors = []
      state.pagination = null
    },
    addBranchNamesToDoctor: (state, action) => {
      const { doctorId, branchNames } = action.payload
      const doctor = state.doctors.find(d => d._id === doctorId)
      if (doctor) {
        doctor.branchNames = branchNames
      }
    },
    addBranchNamesToAllDoctors: (state, action) => {
      const { branches } = action.payload
      state.doctors = state.doctors.map(doctor => ({
        ...doctor,
        branchNames: doctor.availableBranches.map(branchId => {
          const branch = branches.find((b: any) => b._id === branchId)
          return branch ? branch.name : branchId
        })
      }))
    }
  },
  extraReducers: (builder) => {
    builder
      // Get all doctors
      .addCase(getAllDoctorsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAllDoctorsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.doctors = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getAllDoctorsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch doctors'
      })
      // Get doctor by ID
      .addCase(getDoctorByIdAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorByIdAsync.fulfilled, (state, action) => {
        state.isLoading = false
        // Add or update the doctor in the doctors array
        const existingDoctorIndex = state.doctors.findIndex(doctor => doctor._id === action.payload.data._id)
        if (existingDoctorIndex !== -1) {
          state.doctors[existingDoctorIndex] = action.payload.data
        } else {
          state.doctors.push(action.payload.data)
        }
        state.error = null
      })
      .addCase(getDoctorByIdAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch doctor'
      })
      // Create doctor
      .addCase(createDoctorAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createDoctorAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.doctors.push(action.payload)
        state.error = null
      })
      .addCase(createDoctorAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to create doctor'
      })
      // Update doctor
      .addCase(updateDoctorAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateDoctorAsync.fulfilled, (state, action) => {
        state.isLoading = false
        const index = state.doctors.findIndex(doctor => doctor._id === action.payload._id)
        if (index !== -1) {
          state.doctors[index] = action.payload
        }
        state.error = null
      })
      .addCase(updateDoctorAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update doctor'
      })
      // Toggle doctor status
      .addCase(toggleDoctorStatusAsync.pending, (state) => {
        state.error = null
      })
      .addCase(toggleDoctorStatusAsync.fulfilled, (state, action) => {
        const index = state.doctors.findIndex(doctor => doctor._id === action.payload._id)
        if (index !== -1) {
          state.doctors[index] = action.payload
        }
        state.error = null
      })
      .addCase(toggleDoctorStatusAsync.rejected, (state, action) => {
        state.error = action.payload || 'Failed to update doctor status'
      })
      // Delete doctor
      .addCase(deleteDoctorAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(deleteDoctorAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.doctors = state.doctors.filter(doctor => doctor._id !== action.payload)
        state.error = null
      })
      .addCase(deleteDoctorAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to delete doctor'
      })
  },
})

export const { clearError, clearDoctors, addBranchNamesToDoctor, addBranchNamesToAllDoctors } = doctorSlice.actions
export default doctorSlice.reducer