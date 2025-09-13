import { api } from './api'
import { ApiResponse } from './authService'

export interface Employee {
  _id: string
  employeeId: string
  userId: {
    _id: string
    name: string
    email: string
    phone: string
    role: 'EMPLOYEE'
    isActive: boolean
  }
  designation: string
  department: string
  joiningDate: string
  salary: number
  branchId: string
  tasks: Task[]
  leaves: Leave[]
  complaints: Complaint[]
  activeTasks?: number
  pendingLeaves?: number
  openComplaints?: number
  createdAt: string
  updatedAt: string
}

export interface Task {
  taskId: string
  title: string
  description: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  assignedDate: string
  dueDate: string
  completedDate?: string
}

export interface Leave {
  leaveId: string
  leaveType: string
  fromDate: string
  toDate: string
  reason: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  appliedDate: string
}

export interface Complaint {
  complaintId: string
  subject: string
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'
  submittedDate: string
}

export interface CreateEmployeeData {
  userId: string
  designation: string
  department: string
  joiningDate: string
  salary: number
  branchId: string
}

export interface AssignTaskData {
  employeeId: string
  title: string
  description: string
  dueDate: string
}

export interface UpdateTaskStatusData {
  taskId: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  completedDate?: string
}

export interface ApplyLeaveData {
  leaveType: string
  fromDate: string
  toDate: string
  reason: string
}

export interface UpdateLeaveStatusData {
  leaveId: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
}

export interface SubmitComplaintData {
  subject: string
  description: string
}

export interface UpdateComplaintStatusData {
  complaintId: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'
}

export interface EmployeesResponse {
  success: boolean
  message: string
  data: Employee[]
  pagination?: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface EmployeeDetailsData {
  employee: Employee
  summaries: {
    tasks: {
      total: number
      pending: number
      inProgress: number
      completed: number
    }
    leaves: {
      total: number
      pending: number
      approved: number
      rejected: number
    }
    complaints: {
      total: number
      open: number
      inProgress: number
      resolved: number
    }
  }
}

export interface EmployeeDashboardData {
  employee: {
    name: string
    employeeId: string
    designation: string
    department: string
    joiningDate: string
  }
  tasks: {
    active: Task[]
    summary: {
      pending: number
      inProgress: number
      completed: number
    }
  }
  leaves: {
    recent: Leave[]
    summary: {
      pending: number
      approved: number
      rejected: number
    }
  }
  complaints: {
    recent: Complaint[]
    summary: {
      open: number
      inProgress: number
      resolved: number
    }
  }
}

export const employeeService = {
  // Create Employee
  async createEmployee(employeeData: CreateEmployeeData): Promise<ApiResponse<Employee>> {
    const response = await api.post('/api/employees/', employeeData)
    return response.data
  },

  // Get All Employees (Current Branch)
  async getAllEmployees(params?: {
    page?: number
    limit?: number
    search?: string
    department?: string
    designation?: string
  }): Promise<EmployeesResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.department) queryParams.append('department', params.department)
    if (params?.designation) queryParams.append('designation', params.designation)
    
    const response = await api.get(`/api/employees/?${queryParams.toString()}`)
    return response.data
  },

  // Get Employees by Branch ID (Admin only)
  async getEmployeesByBranch(branchId: string, params?: {
    page?: number
    limit?: number
    search?: string
    department?: string
    designation?: string
  }): Promise<EmployeesResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.department) queryParams.append('department', params.department)
    if (params?.designation) queryParams.append('designation', params.designation)
    
    const response = await api.get(`/api/employees/branch/${branchId}?${queryParams.toString()}`)
    return response.data
  },

  // Get Employee Details
  async getEmployeeDetails(employeeId: string): Promise<ApiResponse<EmployeeDetailsData>> {
    const response = await api.get(`/api/employees/${employeeId}/details`)
    return response.data
  },

  // Assign Task
  async assignTask(taskData: AssignTaskData): Promise<ApiResponse<Task>> {
    const response = await api.post('/api/employees/tasks', taskData)
    return response.data
  },

  // Update Task Status
  async updateTaskStatus(employeeId: string, taskData: UpdateTaskStatusData): Promise<ApiResponse<Task>> {
    const response = await api.put(`/api/employees/${employeeId}/tasks`, taskData)
    return response.data
  },

  // Apply Leave
  async applyLeave(leaveData: ApplyLeaveData): Promise<ApiResponse<Leave>> {
    const response = await api.post('/api/employees/leaves', leaveData)
    return response.data
  },

  // Update Leave Status
  async updateLeaveStatus(employeeId: string, leaveData: UpdateLeaveStatusData): Promise<ApiResponse<Leave>> {
    const response = await api.put(`/api/employees/${employeeId}/leaves`, leaveData)
    return response.data
  },

  // Submit Complaint
  async submitComplaint(complaintData: SubmitComplaintData): Promise<ApiResponse<Complaint>> {
    const response = await api.post('/api/employees/complaints', complaintData)
    return response.data
  },

  // Update Complaint Status
  async updateComplaintStatus(employeeId: string, complaintData: UpdateComplaintStatusData): Promise<ApiResponse<Complaint>> {
    const response = await api.put(`/api/employees/${employeeId}/complaints`, complaintData)
    return response.data
  },

  // Employee Dashboard (self-service)
  async getEmployeeDashboard(): Promise<ApiResponse<EmployeeDashboardData>> {
    const response = await api.get('/api/employees/dashboard')
    return response.data
  },
}