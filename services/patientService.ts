import { api } from './api'

export interface Patient {
  _id: string
  patientId: string
  name: string
  age: number
  dob: string
  gender: string
  contact: string
  address: string
  branchId: string
  registeredBy?: {
    _id: string
    userId: string
    name: string
  }
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PatientDetails {
  patient: Patient
  recentVisits: any[]
  recentOrders: any[]
  summary: {
    totalVisits: number
    totalOrders: number
    pendingOrders: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const patientService = {
  async getPatientDetails(patientId: string): Promise<ApiResponse<PatientDetails>> {
    const response = await api.get(`/api/opd/patients/${patientId}`)
    return response.data
  }
}