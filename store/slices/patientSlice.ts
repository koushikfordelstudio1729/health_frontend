import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { patientService, PatientDetails } from '../../services/patientService'

export interface PatientState {
  patientDetails: PatientDetails | null
  isLoading: boolean
  error: string | null
}

const initialState: PatientState = {
  patientDetails: null,
  isLoading: false,
  error: null,
}

export const getPatientDetailsAsync = createAsyncThunk<
  PatientDetails,
  string,
  { rejectValue: string }
>('patients/getPatientDetails', async (patientId, { rejectWithValue }) => {
  try {
    console.log('Fetching patient details for ID:', patientId)
    const response = await patientService.getPatientDetails(patientId)
    console.log('Patient details fetched successfully:', response.data)
    return response.data
  } catch (error: any) {
    console.error('Failed to fetch patient details:', error.response?.status, error.response?.data)
    
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch patient details'
    return rejectWithValue(errorMessage)
  }
})

const patientSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearPatientDetails: (state) => {
      state.patientDetails = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get patient details
      .addCase(getPatientDetailsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getPatientDetailsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.patientDetails = action.payload
        state.error = null
      })
      .addCase(getPatientDetailsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch patient details'
      })
  },
})

export const { clearError, clearPatientDetails } = patientSlice.actions
export default patientSlice.reducer