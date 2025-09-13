import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { 
  employeeService, 
  Employee, 
  CreateEmployeeData, 
  AssignTaskData,
  Task,
  UpdateTaskStatusData,
  ApplyLeaveData,
  Leave,
  UpdateLeaveStatusData,
  SubmitComplaintData,
  Complaint,
  UpdateComplaintStatusData,
  EmployeeDetailsData,
  EmployeeDashboardData,
  EmployeesResponse
} from '../../services/employeeService'

export interface EmployeeManagementState {
  employees: Employee[]
  selectedEmployee: Employee | null
  employeeDetails: EmployeeDetailsData | null
  employeeDashboard: EmployeeDashboardData | null
  isLoading: boolean
  error: string | null
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
  } | null
}

const initialState: EmployeeManagementState = {
  employees: [],
  selectedEmployee: null,
  employeeDetails: null,
  employeeDashboard: null,
  isLoading: false,
  error: null,
  pagination: null,
}

// Async thunks
export const getAllEmployeesAsync = createAsyncThunk<
  EmployeesResponse,
  { page?: number; limit?: number; search?: string; department?: string; designation?: string } | undefined,
  { rejectValue: string }
>('employee/getAllEmployees', async (params, { rejectWithValue }) => {
  try {
    const response = await employeeService.getAllEmployees(params)
    return response
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch employees'
    return rejectWithValue(errorMessage)
  }
})

export const getEmployeesByBranchAsync = createAsyncThunk<
  EmployeesResponse,
  { branchId: string; params?: { page?: number; limit?: number; search?: string; department?: string; designation?: string } },
  { rejectValue: string }
>('employee/getEmployeesByBranch', async ({ branchId, params }, { rejectWithValue }) => {
  try {
    const response = await employeeService.getEmployeesByBranch(branchId, params)
    return response
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch employees by branch'
    return rejectWithValue(errorMessage)
  }
})

export const createEmployeeAsync = createAsyncThunk<
  Employee,
  CreateEmployeeData,
  { rejectValue: string }
>('employee/createEmployee', async (employeeData, { rejectWithValue }) => {
  try {
    const response = await employeeService.createEmployee(employeeData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create employee'
    return rejectWithValue(errorMessage)
  }
})

export const getEmployeeDetailsAsync = createAsyncThunk<
  EmployeeDetailsData,
  string,
  { rejectValue: string }
>('employee/getEmployeeDetails', async (employeeId, { rejectWithValue }) => {
  try {
    const response = await employeeService.getEmployeeDetails(employeeId)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch employee details'
    return rejectWithValue(errorMessage)
  }
})

export const assignTaskAsync = createAsyncThunk<
  Task,
  AssignTaskData,
  { rejectValue: string }
>('employee/assignTask', async (taskData, { rejectWithValue }) => {
  try {
    const response = await employeeService.assignTask(taskData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to assign task'
    return rejectWithValue(errorMessage)
  }
})

export const updateTaskStatusAsync = createAsyncThunk<
  Task,
  { employeeId: string; taskData: UpdateTaskStatusData },
  { rejectValue: string }
>('employee/updateTaskStatus', async ({ employeeId, taskData }, { rejectWithValue }) => {
  try {
    const response = await employeeService.updateTaskStatus(employeeId, taskData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update task status'
    return rejectWithValue(errorMessage)
  }
})

export const applyLeaveAsync = createAsyncThunk<
  Leave,
  ApplyLeaveData,
  { rejectValue: string }
>('employee/applyLeave', async (leaveData, { rejectWithValue }) => {
  try {
    const response = await employeeService.applyLeave(leaveData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to apply leave'
    return rejectWithValue(errorMessage)
  }
})

export const updateLeaveStatusAsync = createAsyncThunk<
  Leave,
  { employeeId: string; leaveData: UpdateLeaveStatusData },
  { rejectValue: string }
>('employee/updateLeaveStatus', async ({ employeeId, leaveData }, { rejectWithValue }) => {
  try {
    const response = await employeeService.updateLeaveStatus(employeeId, leaveData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update leave status'
    return rejectWithValue(errorMessage)
  }
})

export const submitComplaintAsync = createAsyncThunk<
  Complaint,
  SubmitComplaintData,
  { rejectValue: string }
>('employee/submitComplaint', async (complaintData, { rejectWithValue }) => {
  try {
    const response = await employeeService.submitComplaint(complaintData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to submit complaint'
    return rejectWithValue(errorMessage)
  }
})

export const updateComplaintStatusAsync = createAsyncThunk<
  Complaint,
  { employeeId: string; complaintData: UpdateComplaintStatusData },
  { rejectValue: string }
>('employee/updateComplaintStatus', async ({ employeeId, complaintData }, { rejectWithValue }) => {
  try {
    const response = await employeeService.updateComplaintStatus(employeeId, complaintData)
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to update complaint status'
    return rejectWithValue(errorMessage)
  }
})

export const getEmployeeDashboardAsync = createAsyncThunk<
  EmployeeDashboardData,
  void,
  { rejectValue: string }
>('employee/getEmployeeDashboard', async (_, { rejectWithValue }) => {
  try {
    const response = await employeeService.getEmployeeDashboard()
    if (response.success) {
      return response.data
    } else {
      return rejectWithValue(response.message)
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch employee dashboard'
    return rejectWithValue(errorMessage)
  }
})

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearEmployees: (state) => {
      state.employees = []
      state.pagination = null
    },
    setSelectedEmployee: (state, action) => {
      state.selectedEmployee = action.payload
    },
    clearEmployeeDetails: (state) => {
      state.employeeDetails = null
    },
    clearEmployeeDashboard: (state) => {
      state.employeeDashboard = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all employees
      .addCase(getAllEmployeesAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAllEmployeesAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.employees = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getAllEmployeesAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch employees'
      })
      
      // Get employees by branch
      .addCase(getEmployeesByBranchAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getEmployeesByBranchAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.employees = action.payload.data
        state.pagination = action.payload.pagination || null
        state.error = null
      })
      .addCase(getEmployeesByBranchAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch employees by branch'
      })
      
      // Create employee
      .addCase(createEmployeeAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createEmployeeAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.employees.push(action.payload)
        state.error = null
      })
      .addCase(createEmployeeAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to create employee'
      })
      
      // Get employee details
      .addCase(getEmployeeDetailsAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getEmployeeDetailsAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.employeeDetails = action.payload
        state.error = null
      })
      .addCase(getEmployeeDetailsAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch employee details'
      })
      
      // Assign task
      .addCase(assignTaskAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(assignTaskAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        // Add the new task to employee details if viewing that employee
        if (state.employeeDetails) {
          state.employeeDetails.employee.tasks.push(action.payload)
        }
        // Update the active tasks count for the employee in the main list
        // Note: We need the employeeId from the original request, but it's not in the action.payload
        // The action.meta.arg contains the original AssignTaskData
        const assignTaskData = action.meta?.arg as AssignTaskData
        if (assignTaskData?.employeeId) {
          const employee = state.employees.find(emp => emp.employeeId === assignTaskData.employeeId)
          if (employee) {
            employee.activeTasks = (employee.activeTasks || 0) + 1
            employee.tasks.push(action.payload)
          }
        }
      })
      .addCase(assignTaskAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to assign task'
      })
      
      // Update task status
      .addCase(updateTaskStatusAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateTaskStatusAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        // Update the task in employee details if it exists
        if (state.employeeDetails) {
          const taskIndex = state.employeeDetails.employee.tasks.findIndex(
            task => task.taskId === action.payload.taskId
          )
          if (taskIndex !== -1) {
            const oldTask = state.employeeDetails.employee.tasks[taskIndex]
            state.employeeDetails.employee.tasks[taskIndex] = action.payload
            
            // Update active tasks count if task status changed to/from COMPLETED
            const employee = state.employees.find(emp => emp._id === state.employeeDetails?.employee._id)
            if (employee) {
              const employeeTaskIndex = employee.tasks.findIndex(task => task.taskId === action.payload.taskId)
              if (employeeTaskIndex !== -1) {
                employee.tasks[employeeTaskIndex] = action.payload
                
                // Recalculate active tasks (non-completed tasks)
                employee.activeTasks = employee.tasks.filter(task => task.status !== 'COMPLETED').length
              }
            }
          }
        }
      })
      .addCase(updateTaskStatusAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update task status'
      })
      
      // Apply leave
      .addCase(applyLeaveAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(applyLeaveAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
      })
      .addCase(applyLeaveAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to apply leave'
      })
      
      // Update leave status
      .addCase(updateLeaveStatusAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateLeaveStatusAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        // Update the leave in employee details if it exists
        if (state.employeeDetails) {
          const leaveIndex = state.employeeDetails.employee.leaves.findIndex(
            leave => leave.leaveId === action.payload.leaveId
          )
          if (leaveIndex !== -1) {
            state.employeeDetails.employee.leaves[leaveIndex] = action.payload
            
            // Update pending leaves count
            const employee = state.employees.find(emp => emp._id === state.employeeDetails?.employee._id)
            if (employee) {
              const employeeLeaveIndex = employee.leaves.findIndex(leave => leave.leaveId === action.payload.leaveId)
              if (employeeLeaveIndex !== -1) {
                employee.leaves[employeeLeaveIndex] = action.payload
                
                // Recalculate pending leaves
                employee.pendingLeaves = employee.leaves.filter(leave => leave.status === 'PENDING').length
              }
            }
          }
        }
      })
      .addCase(updateLeaveStatusAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update leave status'
      })
      
      // Submit complaint
      .addCase(submitComplaintAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(submitComplaintAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
      })
      .addCase(submitComplaintAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to submit complaint'
      })
      
      // Update complaint status
      .addCase(updateComplaintStatusAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateComplaintStatusAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.error = null
        // Update the complaint in employee details if it exists
        if (state.employeeDetails) {
          const complaintIndex = state.employeeDetails.employee.complaints.findIndex(
            complaint => complaint.complaintId === action.payload.complaintId
          )
          if (complaintIndex !== -1) {
            state.employeeDetails.employee.complaints[complaintIndex] = action.payload
            
            // Update open complaints count
            const employee = state.employees.find(emp => emp._id === state.employeeDetails?.employee._id)
            if (employee) {
              const employeeComplaintIndex = employee.complaints.findIndex(complaint => complaint.complaintId === action.payload.complaintId)
              if (employeeComplaintIndex !== -1) {
                employee.complaints[employeeComplaintIndex] = action.payload
                
                // Recalculate open complaints
                employee.openComplaints = employee.complaints.filter(complaint => complaint.status === 'OPEN').length
              }
            }
          }
        }
      })
      .addCase(updateComplaintStatusAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to update complaint status'
      })
      
      // Get employee dashboard
      .addCase(getEmployeeDashboardAsync.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getEmployeeDashboardAsync.fulfilled, (state, action) => {
        state.isLoading = false
        state.employeeDashboard = action.payload
        state.error = null
      })
      .addCase(getEmployeeDashboardAsync.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || 'Failed to fetch employee dashboard'
      })
  },
})

export const { 
  clearError, 
  clearEmployees, 
  setSelectedEmployee, 
  clearEmployeeDetails, 
  clearEmployeeDashboard 
} = employeeSlice.actions

export default employeeSlice.reducer