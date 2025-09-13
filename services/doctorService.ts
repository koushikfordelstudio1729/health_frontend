import { api } from './api'

export interface Doctor {
  _id: string
  doctorId: string
  name: string
  specialization: string
  contact: string
  email: string
  consultationFee: number
  commissionRate: number
  availableBranches: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
  branchNames?: string[]
}

export interface CreateDoctorData {
  name: string
  specialization: string
  contact: string
  email: string
  consultationFee: number
  commissionRate: number
  availableBranches: string[]
}

export interface UpdateDoctorData {
  name: string
  specialization: string
  contact: string
  email: string
  consultationFee: number
  commissionRate: number
  availableBranches: string[]
  isActive: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  pagination?: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}

export const doctorService = {
  async getAllDoctors(branchId?: string): Promise<ApiResponse<Doctor[]>> {
    const url = branchId ? `/api/admin/doctors?branchId=${branchId}` : '/api/admin/doctors'
    const response = await api.get(url)
    return response.data
  },

  async getDoctorById(doctorId: string): Promise<ApiResponse<Doctor>> {
    const response = await api.get(`/api/admin/doctors/${doctorId}`)
    return response.data
  },

  async createDoctor(doctorData: CreateDoctorData): Promise<ApiResponse<Doctor>> {
    const response = await api.post('/api/admin/doctors', doctorData)
    return response.data
  },

  async updateDoctor(doctorId: string, doctorData: UpdateDoctorData): Promise<ApiResponse<Doctor>> {
    const response = await api.put(`/api/admin/doctors/${doctorId}`, doctorData)
    return response.data
  },

  async toggleDoctorStatus(doctorId: string, doctorData: UpdateDoctorData): Promise<ApiResponse<Doctor>> {
    const response = await api.put(`/api/admin/doctors/${doctorId}`, doctorData)
    return response.data
  },

  async deleteDoctor(doctorId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await api.delete(`/api/admin/doctors/${doctorId}`)
    return response.data
  },
}