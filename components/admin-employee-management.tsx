"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, UserPlus, Shield, Eye, Stethoscope, FlaskConical, X } from "lucide-react"
import { RootState, AppDispatch } from "@/store"
import { getAllUsersAsync, createUserAsync, updateUserAsync, clearError, CreateUserData } from "@/store/slices/userManagementSlice"
import { 
  getAllEmployeesAsync,
  getEmployeesByBranchAsync,
  createEmployeeAsync,
  getEmployeeDetailsAsync,
  assignTaskAsync,
  updateTaskStatusAsync,
  updateLeaveStatusAsync,
  updateComplaintStatusAsync,
  applyLeaveAsync,
  submitComplaintAsync,
  clearError as clearEmployeeError,
  setSelectedEmployee
} from "@/store/slices/employeeSlice"
import { 
  getAllTestsAsync,
  getTestsByBranchAsync,
  createTestAsync,
  updateTestAsync,
  clearError as clearTestError,
  setSelectedTest
} from "@/store/slices/testSlice"
import { Employee, CreateEmployeeData, AssignTaskData, UpdateTaskStatusData, UpdateLeaveStatusData, UpdateComplaintStatusData, ApplyLeaveData, SubmitComplaintData } from "@/services/employeeService"
import { Test, CreateTestData, UpdateTestData } from "@/services/testService"
import { User } from "@/services/authService"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface AdminEmployeeManagementProps {
  selectedBranch: string
}

export function AdminEmployeeManagement({ selectedBranch }: AdminEmployeeManagementProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { users, isLoading, error } = useSelector((state: RootState) => state.userManagement)
  const { employees, selectedEmployee, employeeDetails, isLoading: employeeLoading, error: employeeError } = useSelector((state: RootState) => state.employees)
  const { tests, selectedTest, isLoading: testLoading, error: testError } = useSelector((state: RootState) => state.tests)
  
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  // Fetch users, employees, and tests on component mount
  useEffect(() => {
    dispatch(getAllUsersAsync(selectedBranch))
    if (selectedBranch) {
      dispatch(getEmployeesByBranchAsync({ branchId: selectedBranch }))
      dispatch(getTestsByBranchAsync({ branchId: selectedBranch }))
    }
  }, [dispatch, selectedBranch])

  // Update test state when branch changes
  useEffect(() => {
    if (selectedBranch) {
      setNewTest(prev => ({
        ...prev,
        availableBranches: [selectedBranch]
      }))
    }
  }, [selectedBranch])

  const [newStaff, setNewStaff] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    role: "",
    password: "",
    branchId: selectedBranch,
    accessLevel: [] as string[],
  })

  const [newEmployeeUser, setNewEmployeeUser] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    role: "GENERAL_EMPLOYEE",
    password: "",
    branchId: selectedBranch,
    accessLevel: [] as string[],
  })

  const [newEmployeeData, setNewEmployeeData] = useState({
    designation: "",
    department: "",
    joiningDate: "",
    salary: 0,
  })

  const [taskAssignment, setTaskAssignment] = useState({
    employeeId: "",
    title: "",
    description: "",
    dueDate: "",
  })

  const [leaveApplication, setLeaveApplication] = useState({
    employeeId: "",
    leaveType: "",
    fromDate: "",
    toDate: "",
    reason: "",
  })

  const [complaintSubmission, setComplaintSubmission] = useState({
    employeeId: "",
    subject: "",
    description: "",
  })

  // Employee details modal state
  // Use Redux state for employee details instead of local state
  const [isEmployeeDetailsOpen, setIsEmployeeDetailsOpen] = useState(false)

  // User details modal state
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false)

  // Test management state
  const [newTest, setNewTest] = useState<CreateTestData>({
    testName: "",
    category: "PATHOLOGY",
    price: 0,
    commissionRate: 0,
    availableBranches: [selectedBranch],
  })
  const [editingTest, setEditingTest] = useState<Test | null>(null)
  const [isEditTestOpen, setIsEditTestOpen] = useState(false)

  const createStaff = async () => {
    const userData: CreateUserData = {
      username: newStaff.username,
      name: newStaff.name,
      email: newStaff.email,
      phone: newStaff.phone,
      role: newStaff.role,
      password: newStaff.password,
      branchId: newStaff.branchId,
      accessLevel: newStaff.accessLevel,
    }
    
    try {
      await dispatch(createUserAsync(userData))
      setNewStaff({
        username: "",
        name: "",
        email: "",
        phone: "",
        role: "",
        password: "",
        branchId: selectedBranch,
        accessLevel: [],
      })
      // setIsStaffDialogOpen(false)
    } catch (error) {
      console.error('Error creating staff:', error)
    }
  }

  const createEmployee = async () => {
    try {
      // First create the user
      const userData: CreateUserData = {
        username: newEmployeeUser.username,
        name: newEmployeeUser.name,
        email: newEmployeeUser.email,
        phone: newEmployeeUser.phone,
        role: newEmployeeUser.role,
        password: newEmployeeUser.password,
        branchId: newEmployeeUser.branchId,
        accessLevel: newEmployeeUser.accessLevel,
      }
      
      const userResult = await dispatch(createUserAsync(userData))
      
      if (createUserAsync.fulfilled.match(userResult)) {
        // Then create the employee record
        const employeeData: CreateEmployeeData = {
          userId: userResult.payload._id,
          designation: newEmployeeData.designation,
          department: newEmployeeData.department,
          joiningDate: newEmployeeData.joiningDate,
          salary: newEmployeeData.salary,
          branchId: selectedBranch,
        }
        
        await dispatch(createEmployeeAsync(employeeData))
        
        // Reset forms
        setNewEmployeeUser({
          username: "",
          name: "",
          email: "",
          phone: "",
          role: "GENERAL_EMPLOYEE",
          password: "",
          branchId: selectedBranch,
          accessLevel: [],
        })
        
        setNewEmployeeData({
          designation: "",
          department: "",
          joiningDate: "",
          salary: 0,
        })
        
        // Refresh the employee list
        dispatch(getAllEmployeesAsync())
      }
    } catch (error) {
      console.error('Error creating employee:', error)
    }
  }

  const toggleEmployeeStatus = async (userId: string) => {
    const user = users.find(u => u._id === userId)
    if (user) {
      try {
        await dispatch(updateUserAsync({
          userId: userId,
          userData: { isActive: !user.isActive }
        }))
      } catch (error) {
        console.error('Error updating user status:', error)
      }
    }
  }
  
  const viewUserDetails = (user: User) => {
    setSelectedUser(user)
    setIsUserDetailsOpen(true)
  }

  const viewEmployeeDetails = (employee: Employee) => {
    setIsEmployeeDetailsOpen(true)
    dispatch(getEmployeeDetailsAsync(employee._id))
  }

  const assignTask = async () => {
    if (taskAssignment.employeeId && taskAssignment.title && taskAssignment.description && taskAssignment.dueDate) {
      try {
        const taskData: AssignTaskData = {
          employeeId: taskAssignment.employeeId,
          title: taskAssignment.title,
          description: taskAssignment.description,
          dueDate: taskAssignment.dueDate,
        }
        
        await dispatch(assignTaskAsync(taskData))
        
        // Reset form
        setTaskAssignment({
          employeeId: "",
          title: "",
          description: "",
          dueDate: "",
        })
        
        // Refresh employees by branch
        if (selectedBranch) {
          dispatch(getEmployeesByBranchAsync({ branchId: selectedBranch }))
        }
      } catch (error) {
        console.error('Error assigning task:', error)
      }
    }
  }

  const updateTaskStatus = async (employeeId: string, taskId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    try {
      const taskData: UpdateTaskStatusData = {
        taskId: taskId,
        status: status,
        completedDate: status === 'COMPLETED' ? new Date().toISOString() : undefined
      }
      
      await dispatch(updateTaskStatusAsync({ employeeId, taskData }))
    } catch (error) {
      console.error('Error updating task status:', error)
    }
  }

  const updateLeaveStatus = async (employeeId: string, leaveId: string, status: 'PENDING' | 'APPROVED' | 'REJECTED') => {
    try {
      const leaveData: UpdateLeaveStatusData = {
        leaveId: leaveId,
        status: status
      }
      
      await dispatch(updateLeaveStatusAsync({ employeeId, leaveData }))
    } catch (error) {
      console.error('Error updating leave status:', error)
    }
  }

  const updateComplaintStatus = async (employeeId: string, complaintId: string, status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED') => {
    try {
      const complaintData: UpdateComplaintStatusData = {
        complaintId: complaintId,
        status: status
      }
      
      await dispatch(updateComplaintStatusAsync({ employeeId, complaintData }))
    } catch (error) {
      console.error('Error updating complaint status:', error)
    }
  }

  const applyLeave = async () => {
    if (leaveApplication.employeeId && leaveApplication.leaveType && leaveApplication.fromDate && leaveApplication.toDate && leaveApplication.reason) {
      try {
        const leaveData: ApplyLeaveData = {
          leaveType: leaveApplication.leaveType,
          fromDate: leaveApplication.fromDate,
          toDate: leaveApplication.toDate,
          reason: leaveApplication.reason,
        }
        
        await dispatch(applyLeaveAsync(leaveData))
        
        // Reset form
        setLeaveApplication({
          employeeId: "",
          leaveType: "",
          fromDate: "",
          toDate: "",
          reason: "",
        })
        
        // Refresh employees by branch
        if (selectedBranch) {
          dispatch(getEmployeesByBranchAsync({ branchId: selectedBranch }))
        }
      } catch (error) {
        console.error('Error applying leave:', error)
      }
    }
  }

  const submitComplaint = async () => {
    if (complaintSubmission.employeeId && complaintSubmission.subject && complaintSubmission.description) {
      try {
        const complaintData: SubmitComplaintData = {
          subject: complaintSubmission.subject,
          description: complaintSubmission.description,
        }
        
        await dispatch(submitComplaintAsync(complaintData))
        
        // Reset form
        setComplaintSubmission({
          employeeId: "",
          subject: "",
          description: "",
        })
        
        // Refresh employees by branch
        if (selectedBranch) {
          dispatch(getEmployeesByBranchAsync({ branchId: selectedBranch }))
        }
      } catch (error) {
        console.error('Error submitting complaint:', error)
      }
    }
  }

  // Test management functions
  const createTest = async () => {
    if (newTest.testName && newTest.category && newTest.price >= 0 && newTest.commissionRate >= 0 && newTest.commissionRate <= 100) {
      try {
        await dispatch(createTestAsync(newTest))
        
        // Reset form
        setNewTest({
          testName: "",
          category: "PATHOLOGY",
          price: 0,
          commissionRate: 0,
          availableBranches: [selectedBranch],
        })
        
        // Refresh tests by branch
        if (selectedBranch) {
          dispatch(getTestsByBranchAsync({ branchId: selectedBranch }))
        }
      } catch (error) {
        console.error('Error creating test:', error)
      }
    }
  }

  const updateTest = async (testId: string, testData: UpdateTestData) => {
    try {
      await dispatch(updateTestAsync({ testId, testData }))
      
      // Refresh tests by branch
      if (selectedBranch) {
        dispatch(getTestsByBranchAsync({ branchId: selectedBranch }))
      }
      
      setEditingTest(null)
      setIsEditTestOpen(false)
    } catch (error) {
      console.error('Error updating test:', error)
    }
  }

  // const updateAccessLevel = async (userId: string, accessLevels: string[]) => {
  //   try {
  //     await dispatch(updateUserAsync({
  //       userId: userId,
  //       userData: { accessLevel: accessLevels }
  //     }))
  //   } catch (error) {
  //     console.error('Error updating access level:', error)
  //   }
  // }

  const getAccessLevelsForRole = (role: string): string[] => {
    const roleMappings: Record<string, string[]> = {
      'OPD_STAFF': ['PATIENT_REGISTRATION', 'VISIT_MANAGEMENT', 'PRESCRIPTION_CREATE'],
      'LAB_STAFF': ['SAMPLE_COLLECTION', 'TEST_PROCESSING', 'REPORT_UPLOAD'],
      'BRANCH_MANAGER': ['EMPLOYEE_MANAGEMENT', 'REPORTS_VIEW', 'BRANCH_OPERATIONS'],
      'ADMIN': ['ALL_ACCESS']
    }
    return roleMappings[role] || []
  }
  
  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      ADMIN: "bg-red-100 text-red-800",
      BRANCH_MANAGER: "bg-blue-100 text-blue-800",
      OPD_STAFF: "bg-green-100 text-green-800",
      LAB_STAFF: "bg-purple-100 text-purple-800",
      opd_staff: "bg-green-100 text-green-800",
      lab_technician: "bg-purple-100 text-purple-800",
      manager: "bg-blue-100 text-blue-800",
      marketing: "bg-orange-100 text-orange-800",
      general: "bg-gray-100 text-gray-800",
    }
    return colors[role] || "bg-gray-100 text-gray-800"
  }

  const getStatusBadge = (isActive: boolean) => {
    return <Badge variant={isActive ? "default" : "secondary"}>{isActive ? "active" : "inactive"}</Badge>
  }

  const usersByRole = {
    ADMIN: users.filter((u) => u.role === "ADMIN"),
    BRANCH_MANAGER: users.filter((u) => u.role === "BRANCH_MANAGER"),
    OPD_STAFF: users.filter((u) => u.role === "OPD_STAFF"),
    LAB_STAFF: users.filter((u) => u.role === "LAB_STAFF"),
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {employeeError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {employeeError}
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-medical-primary">Employee Management</h2>
          <p className="text-muted-foreground">Manage staff credentials and access levels</p>
    
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-sm border-medical-primary text-medical-primary">
            Branch: {branchName}
          </Badge>
          <Button variant="outline" onClick={() => dispatch(getAllUsersAsync(selectedBranch))} disabled={isLoading}>
            {isLoading ? "Loading..." : "Refresh"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="register-staff">Register Staff</TabsTrigger>
          <TabsTrigger value="register-employee">Register Employee</TabsTrigger>
          <TabsTrigger value="manage">Manage All</TabsTrigger>
          <TabsTrigger value="manage-tests">Manage Tests</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4">
            <Card className="border-medical-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-medical-primary">
                      {users.filter((u) => u.isActive).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Active Employees</p>
                  </div>
                  <Users className="h-8 w-8 text-medical-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-accent/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-medical-accent">
                      {users.filter((u) => !u.isActive).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Inactive Users</p>
                  </div>
                  <Shield className="h-8 w-8 text-medical-accent" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-success/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-medical-success">{usersByRole.OPD_STAFF.length}</p>
                    <p className="text-sm text-muted-foreground">OPD Staff</p>
                  </div>
                  <Stethoscope className="h-8 w-8 text-medical-success" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-info/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-medical-info">{usersByRole.LAB_STAFF.length}</p>
                    <p className="text-sm text-muted-foreground">Lab Staff</p>
                  </div>
                  <FlaskConical className="h-8 w-8 text-medical-info" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="register-staff" className="space-y-6">
          <Card className="border-medical-primary/20">
            <CardHeader>
              <CardTitle className="text-medical-primary flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Register Medical Staff
              </CardTitle>
              <CardDescription>Add new medical staff members (OPD Staff, Lab Technicians, Managers)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="staff-username">Username</Label>
                  <Input
                    id="staff-username"
                    value={newStaff.username}
                    onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                    placeholder="Enter username"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="staff-name">Full Name</Label>
                  <Input
                    id="staff-name"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                    placeholder="Enter staff member name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-email">Email Address</Label>
                  <Input
                    id="staff-email"
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="staff-phone">Phone Number</Label>
                  <Input
                    id="staff-phone"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="staff-password">Password</Label>
                  <Input
                    id="staff-password"
                    type="password"
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                    placeholder="Enter password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-role">Medical Role</Label>
                  <Select value={newStaff.role} onValueChange={(value) => setNewStaff({ ...newStaff, role: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select medical role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPD_STAFF">OPD Staff</SelectItem>
                      <SelectItem value="LAB_STAFF">Lab Staff</SelectItem>
                      <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-branch-display">Assigned Branch</Label>
                  <div className="flex items-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <span className="text-lg">🏥</span>
                    <span className="font-medium text-blue-800">{branchName}</span>
                    <span className="text-sm text-blue-600 ml-auto">(Auto-assigned)</span>
                  </div>
                </div>


                <div className="space-y-2">
                  <Label htmlFor="staff-access">Access Levels</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'PATIENT_REGISTRATION',
                      'VISIT_MANAGEMENT', 
                      'PRESCRIPTION_CREATE',
                      'SAMPLE_COLLECTION',
                      'TEST_PROCESSING',
                      'REPORT_UPLOAD',
                      'EMPLOYEE_MANAGEMENT',
                      'REPORTS_VIEW',
                      'BRANCH_OPERATIONS'
                    ].map((access) => (
                      <div key={access} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`staff-${access}`}
                          checked={newStaff.accessLevel.includes(access)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewStaff({
                                ...newStaff,
                                accessLevel: [...newStaff.accessLevel, access]
                              })
                            } else {
                              setNewStaff({
                                ...newStaff,
                                accessLevel: newStaff.accessLevel.filter(a => a !== access)
                              })
                            }
                          }}
                          className="h-4 w-4"
                        />
                        <Label htmlFor={`staff-${access}`} className="text-sm">
                          {access.replace(/_/g, ' ')}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button
                  onClick={createStaff}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg"
                  disabled={!newStaff.username || !newStaff.name || !newStaff.email || !newStaff.phone || !newStaff.role || !newStaff.password || newStaff.accessLevel.length === 0 || isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5 mr-2" />
                      🚀 CREATE MEDICAL STAFF
                    </>
                  )}
                </Button>
                {(!newStaff.username || !newStaff.name || !newStaff.email || !newStaff.phone || !newStaff.role || !newStaff.password || newStaff.accessLevel.length === 0) && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    Please fill all fields and choose at least one access level
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="register-employee" className="space-y-6">
          <Card className="border-medical-accent/20">
            <CardHeader>
              <CardTitle className="text-medical-accent flex items-center gap-2">
                <Users className="h-5 w-5" />
                Register General Employee
              </CardTitle>
              <CardDescription>Add new general employees (Admin, Marketing, Support Staff)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emp-username">Username</Label>
                  <Input
                    id="emp-username"
                    value={newEmployeeUser.username}
                    onChange={(e) => setNewEmployeeUser({ ...newEmployeeUser, username: e.target.value })}
                    placeholder="Enter username"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-name">Full Name</Label>
                  <Input
                    id="emp-name"
                    value={newEmployeeUser.name}
                    onChange={(e) => setNewEmployeeUser({ ...newEmployeeUser, name: e.target.value })}
                    placeholder="Enter employee name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-email">Email Address</Label>
                  <Input
                    id="emp-email"
                    type="email"
                    value={newEmployeeUser.email}
                    onChange={(e) => setNewEmployeeUser({ ...newEmployeeUser, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-phone">Phone Number</Label>
                  <Input
                    id="emp-phone"
                    value={newEmployeeUser.phone}
                    onChange={(e) => setNewEmployeeUser({ ...newEmployeeUser, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-password">Password</Label>
                  <Input
                    id="emp-password"
                    type="password"
                    value={newEmployeeUser.password}
                    onChange={(e) => setNewEmployeeUser({ ...newEmployeeUser, password: e.target.value })}
                    placeholder="Enter password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-role">Role</Label>
                  <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-md">
                    <span className="text-lg">👤</span>
                    <span className="font-medium text-green-800">Employee</span>
                    <span className="text-sm text-green-600 ml-auto">(Fixed Role)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-designation">Designation</Label>
                  <Input
                    id="emp-designation"
                    value={newEmployeeData.designation}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, designation: e.target.value })}
                    placeholder="e.g. Software Engineer, Marketing Executive"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-department">Department</Label>
                  <Select
                    value={newEmployeeData.department}
                    onValueChange={(value) => setNewEmployeeData({ ...newEmployeeData, department: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IT">IT</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Operations">Operations</SelectItem>
                      <SelectItem value="Customer Service">Customer Service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-joining-date">Joining Date</Label>
                  <Input
                    id="emp-joining-date"
                    type="date"
                    value={newEmployeeData.joiningDate}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, joiningDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-salary">Salary</Label>
                  <Input
                    id="emp-salary"
                    type="number"
                    value={newEmployeeData.salary}
                    onChange={(e) => setNewEmployeeData({ ...newEmployeeData, salary: parseInt(e.target.value) })}
                    placeholder="Enter salary amount"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-branch-display">Assigned Branch</Label>
                  <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-md">
                    <span className="text-lg">🏥</span>
                    <span className="font-medium text-green-800">{branchName}</span>
                    <span className="text-sm text-green-600 ml-auto">(Auto-assigned)</span>
                  </div>
                </div>


                <div className="space-y-2">
                  <Label htmlFor="emp-access">Access Levels</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'PATIENT_REGISTRATION',
                      'VISIT_MANAGEMENT', 
                      'PRESCRIPTION_CREATE',
                      'SAMPLE_COLLECTION',
                      'TEST_PROCESSING',
                      'REPORT_UPLOAD',
                      'EMPLOYEE_MANAGEMENT',
                      'REPORTS_VIEW',
                      'BRANCH_OPERATIONS',
                      'ALL_ACCESS'
                    ].map((access) => (
                      <div key={access} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`emp-${access}`}
                          checked={newEmployeeUser.accessLevel.includes(access)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewEmployeeUser({
                                ...newEmployeeUser,
                                accessLevel: [...newEmployeeUser.accessLevel, access]
                              })
                            } else {
                              setNewEmployeeUser({
                                ...newEmployeeUser,
                                accessLevel: newEmployeeUser.accessLevel.filter((a: string) => a !== access)
                              })
                            }
                          }}
                          className="h-4 w-4"
                        />
                        <Label htmlFor={`emp-${access}`} className="text-sm">
                          {access.replace(/_/g, ' ')}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button
                  onClick={createEmployee}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg"
                  disabled={!newEmployeeUser.username || !newEmployeeUser.name || !newEmployeeUser.email || !newEmployeeUser.phone || !newEmployeeUser.password || !newEmployeeData.designation || !newEmployeeData.department || !newEmployeeData.joiningDate || !newEmployeeData.salary || newEmployeeUser.accessLevel.length === 0 || isLoading || employeeLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5 mr-2" />
                      🎯 CREATE EMPLOYEE
                    </>
                  )}
                </Button>
                {(!newEmployeeUser.username || !newEmployeeUser.name || !newEmployeeUser.email || !newEmployeeUser.phone || !newEmployeeUser.password || !newEmployeeData.designation || !newEmployeeData.department || !newEmployeeData.joiningDate || !newEmployeeData.salary || newEmployeeUser.accessLevel.length === 0) && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    Please fill all fields including employee details and choose at least one access level
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          {/* Medical Staff Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-primary flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Medical Staff
              </CardTitle>
              <CardDescription>Manage medical staff accounts, roles, and access levels</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Access Level</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(user => ['OPD_STAFF', 'LAB_STAFF', 'BRANCH_MANAGER'].includes(user.role)).map((user) => (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium">{user.userId}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge className={getRoleBadgeColor(user.role)}>{user.role.replace("_", " ")}</Badge>
                      </TableCell>
                      <TableCell>{branchName}</TableCell>
                      <TableCell>{getStatusBadge(user.isActive)}</TableCell>
                      <TableCell>
                        <div className="text-xs">
                          {user.accessLevel.join(", ")}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : "Never"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={user.isActive}
                            onCheckedChange={() => toggleEmployeeStatus(user._id)}
                            disabled={isLoading}
                          />
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => viewUserDetails(user)}
                            title="View staff details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* General Employees Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-accent flex items-center gap-2">
                <Users className="h-5 w-5" />
                General Employees
              </CardTitle>
              <CardDescription>Manage general employee records with tasks, leaves, and complaints</CardDescription>
            </CardHeader>
            <CardContent>
              {employees.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Salary</TableHead>
                      <TableHead>Active Tasks</TableHead>
                      <TableHead>Pending Leaves</TableHead>
                      <TableHead>Open Complaints</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee._id}>
                        <TableCell className="font-medium">{employee.employeeId || 'N/A'}</TableCell>
                        <TableCell>{employee.userId?.name || 'N/A'}</TableCell>
                        <TableCell>{employee.designation || 'N/A'}</TableCell>
                        <TableCell>{employee.department || 'N/A'}</TableCell>
                        <TableCell>${(employee.salary || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{employee.activeTasks || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{employee.pendingLeaves || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{employee.openComplaints || 0}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => viewEmployeeDetails(employee)}
                              title="View employee details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No employees found</p>
                  <p className="text-sm text-gray-400">Create employees from the Register Employee tab</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Task Assignment Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-info flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Assign Task
              </CardTitle>
              <CardDescription>Assign tasks to employees</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="task-employee">Select Employee</Label>
                  <Select
                    value={taskAssignment.employeeId}
                    onValueChange={(value) => setTaskAssignment({ ...taskAssignment, employeeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee._id} value={employee.employeeId}>
                          {employee.userId?.name || 'Unknown'} ({employee.employeeId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="task-title">Task Title</Label>
                  <Input
                    id="task-title"
                    value={taskAssignment.title}
                    onChange={(e) => setTaskAssignment({ ...taskAssignment, title: e.target.value })}
                    placeholder="Enter task title"
                  />
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="task-description">Task Description</Label>
                  <Input
                    id="task-description"
                    value={taskAssignment.description}
                    onChange={(e) => setTaskAssignment({ ...taskAssignment, description: e.target.value })}
                    placeholder="Enter task description"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="task-due-date">Due Date</Label>
                  <Input
                    id="task-due-date"
                    type="date"
                    value={taskAssignment.dueDate}
                    onChange={(e) => setTaskAssignment({ ...taskAssignment, dueDate: e.target.value })}
                  />
                </div>
              </div>
              
              <Button
                onClick={assignTask}
                disabled={!taskAssignment.employeeId || !taskAssignment.title || !taskAssignment.description || !taskAssignment.dueDate || isLoading || employeeLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isLoading || employeeLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Assigning...
                  </div>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Assign Task
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Leave Application Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-info flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Apply Leave
              </CardTitle>
              <CardDescription>Apply leave for employees</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="leave-employee">Select Employee</Label>
                  <Select
                    value={leaveApplication.employeeId}
                    onValueChange={(value) => setLeaveApplication({ ...leaveApplication, employeeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee._id} value={employee.employeeId}>
                          {employee.userId?.name || 'Unknown'} ({employee.employeeId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="leave-type">Leave Type</Label>
                  <Select
                    value={leaveApplication.leaveType}
                    onValueChange={(value) => setLeaveApplication({ ...leaveApplication, leaveType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select leave type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Annual Leave">Annual Leave</SelectItem>
                      <SelectItem value="Sick Leave">Sick Leave</SelectItem>
                      <SelectItem value="Personal Leave">Personal Leave</SelectItem>
                      <SelectItem value="Emergency Leave">Emergency Leave</SelectItem>
                      <SelectItem value="Maternity Leave">Maternity Leave</SelectItem>
                      <SelectItem value="Paternity Leave">Paternity Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="leave-from-date">From Date</Label>
                  <Input
                    id="leave-from-date"
                    type="date"
                    value={leaveApplication.fromDate}
                    onChange={(e) => setLeaveApplication({ ...leaveApplication, fromDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="leave-to-date">To Date</Label>
                  <Input
                    id="leave-to-date"
                    type="date"
                    value={leaveApplication.toDate}
                    onChange={(e) => setLeaveApplication({ ...leaveApplication, toDate: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="leave-reason">Reason</Label>
                  <Input
                    id="leave-reason"
                    value={leaveApplication.reason}
                    onChange={(e) => setLeaveApplication({ ...leaveApplication, reason: e.target.value })}
                    placeholder="Enter reason for leave"
                  />
                </div>
              </div>
              
              <Button
                onClick={applyLeave}
                disabled={!leaveApplication.employeeId || !leaveApplication.leaveType || !leaveApplication.fromDate || !leaveApplication.toDate || !leaveApplication.reason || isLoading || employeeLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isLoading || employeeLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Applying...
                  </div>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Apply Leave
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Complaint Submission Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-info flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Submit Complaint
              </CardTitle>
              <CardDescription>Submit complaints for employees</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="complaint-employee">Select Employee</Label>
                  <Select
                    value={complaintSubmission.employeeId}
                    onValueChange={(value) => setComplaintSubmission({ ...complaintSubmission, employeeId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((employee) => (
                        <SelectItem key={employee._id} value={employee.employeeId}>
                          {employee.userId?.name || 'Unknown'} ({employee.employeeId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="complaint-subject">Subject</Label>
                  <Input
                    id="complaint-subject"
                    value={complaintSubmission.subject}
                    onChange={(e) => setComplaintSubmission({ ...complaintSubmission, subject: e.target.value })}
                    placeholder="Enter complaint subject"
                  />
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="complaint-description">Description</Label>
                  <Input
                    id="complaint-description"
                    value={complaintSubmission.description}
                    onChange={(e) => setComplaintSubmission({ ...complaintSubmission, description: e.target.value })}
                    placeholder="Enter detailed complaint description"
                  />
                </div>
              </div>
              
              <Button
                onClick={submitComplaint}
                disabled={!complaintSubmission.employeeId || !complaintSubmission.subject || !complaintSubmission.description || isLoading || employeeLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isLoading || employeeLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Submit Complaint
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manage Tests Tab */}
        <TabsContent value="manage-tests" className="space-y-6">
          {/* Create Test Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-info flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Create Test
              </CardTitle>
              <CardDescription>Add new medical tests for {branchName}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="test-name">Test Name</Label>
                  <Input
                    id="test-name"
                    value={newTest.testName}
                    onChange={(e) => setNewTest({ ...newTest, testName: e.target.value })}
                    placeholder="Enter test name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="test-category">Category</Label>
                  <Select
                    value={newTest.category}
                    onValueChange={(value: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER') => 
                      setNewTest({ ...newTest, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PATHOLOGY">Pathology</SelectItem>
                      <SelectItem value="RADIOLOGY">Radiology</SelectItem>
                      <SelectItem value="CARDIOLOGY">Cardiology</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="test-price">Price (₹)</Label>
                  <Input
                    id="test-price"
                    type="number"
                    min="0"
                    value={newTest.price}
                    onChange={(e) => setNewTest({ ...newTest, price: Number(e.target.value) })}
                    placeholder="Enter price"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="test-commission">Commission Rate (%)</Label>
                  <Input
                    id="test-commission"
                    type="number"
                    min="0"
                    max="100"
                    value={newTest.commissionRate}
                    onChange={(e) => setNewTest({ ...newTest, commissionRate: Number(e.target.value) })}
                    placeholder="Enter commission rate (0-100)"
                  />
                </div>
                
                <div className="space-y-2 col-span-2">
                  <Label>Branch</Label>
                  <div className="p-3 bg-gray-50 border rounded-md">
                    <p className="text-sm font-medium text-gray-700">
                      This test will be available for: <span className="font-semibold text-blue-600">{branchName}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Branch ID: {selectedBranch}</p>
                  </div>
                </div>
              </div>
              
              <Button
                onClick={createTest}
                disabled={
                  !newTest.testName.trim() || 
                  !newTest.category || 
                  newTest.price < 0 || 
                  newTest.commissionRate < 0 || 
                  newTest.commissionRate > 100 ||
                  !selectedBranch
                }
                className="w-full bg-teal-600 hover:bg-teal-700 text-white disabled:bg-gray-400"
              >
                {testLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </div>
                ) : (
                  <>
                    <Stethoscope className="h-4 w-4 mr-2" />
                    Create Test
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Tests List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-medical-info flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Tests in {branchName}
              </CardTitle>
              <CardDescription>Manage existing tests</CardDescription>
            </CardHeader>
            <CardContent>
              {testError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                  <p className="text-red-600 text-sm">{testError}</p>
                </div>
              )}
              
              {testLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-primary"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Test ID</TableHead>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Commission</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tests.map((test) => (
                        <TableRow key={test._id}>
                          <TableCell className="font-mono text-sm">{test.testId}</TableCell>
                          <TableCell className="font-medium">{test.testName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{test.category}</Badge>
                          </TableCell>
                          <TableCell>₹{test.price.toLocaleString()}</TableCell>
                          <TableCell>{test.commissionRate}%</TableCell>
                          <TableCell>
                            <Badge variant={test.isActive ? "default" : "secondary"}>
                              {test.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center space-x-2">
                                <Switch
                                  checked={test.isActive}
                                  onCheckedChange={(checked) => updateTest(test._id, { isActive: checked })}
                                />
                                <span className="text-sm text-gray-600">
                                  {test.isActive ? "Active" : "Inactive"}
                                </span>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setEditingTest(test)
                                  setIsEditTestOpen(true)
                                }}
                                className="bg-teal-600 hover:bg-teal-700 text-white"
                              >
                                Edit
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {tests.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No tests found for this branch
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* User Details Modal */}
      <Dialog open={isUserDetailsOpen} onOpenChange={setIsUserDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employee Details
            </DialogTitle>
            <DialogDescription>
              Detailed information about the selected employee
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Employee ID</Label>
                  <p className="text-sm font-mono bg-gray-100 p-2 rounded">{selectedUser.userId}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Status</Label>
                  <div>
                    {getStatusBadge(selectedUser.isActive)}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Full Name</Label>
                  <p className="text-sm">{selectedUser.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Username</Label>
                  <p className="text-sm font-mono bg-gray-100 p-2 rounded">{selectedUser.username}</p>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Email</Label>
                  <p className="text-sm">{selectedUser.email}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Phone</Label>
                  <p className="text-sm">{selectedUser.phone}</p>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Role</Label>
                  <Badge className={getRoleBadgeColor(selectedUser.role)}>
                    {selectedUser.role.replace("_", " ")}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Branch</Label>
                  <p className="text-sm">{branchName}</p>
                </div>
              </div>
              
              {/* Access Levels */}
              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-500">Access Levels</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedUser.accessLevel.map((access) => (
                    <Badge key={access} variant="outline" className="text-xs">
                      {access.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Created At</Label>
                  <p className="text-sm">{new Date(selectedUser.createdAt).toLocaleDateString()} at {new Date(selectedUser.createdAt).toLocaleTimeString()}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Last Updated</Label>
                  <p className="text-sm">{new Date(selectedUser.updatedAt).toLocaleDateString()} at {new Date(selectedUser.updatedAt).toLocaleTimeString()}</p>
                </div>
                
                {selectedUser.createdBy && (
                  <div className="space-y-1 col-span-2">
                    <Label className="text-sm font-medium text-gray-500">Created By</Label>
                    <p className="text-sm">{selectedUser.createdBy.name} ({selectedUser.createdBy.userId})</p>
                  </div>
                )}
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Last Login</Label>
                  <p className="text-sm">
                    {selectedUser.lastLogin 
                      ? `${new Date(selectedUser.lastLogin).toLocaleDateString()} at ${new Date(selectedUser.lastLogin).toLocaleTimeString()}` 
                      : "Never logged in"}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setIsUserDetailsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Employee Details Modal */}
      <Dialog open={isEmployeeDetailsOpen} onOpenChange={setIsEmployeeDetailsOpen}>
        <DialogContent className="!max-w-4xl !max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employee Details
            </DialogTitle>
            <DialogDescription>
              Comprehensive employee information including tasks, leaves, and complaints
            </DialogDescription>
          </DialogHeader>
          
          {employeeDetails?.employee && (
            <div className="space-y-6">
              {/* Basic Employee Info */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Employee ID</Label>
                  <p className="text-sm font-mono bg-gray-100 p-2 rounded">{employeeDetails.employee.employeeId}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Name</Label>
                  <p className="text-sm">{employeeDetails.employee.userId?.name || 'Unknown'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Email</Label>
                  <p className="text-sm">{employeeDetails.employee.userId?.email || 'Unknown'}</p>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Designation</Label>
                  <p className="text-sm font-medium">{employeeDetails.employee.designation}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Department</Label>
                  <p className="text-sm">{employeeDetails.employee.department}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Salary</Label>
                  <p className="text-sm font-mono">${employeeDetails.employee.salary.toLocaleString()}</p>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Joining Date</Label>
                  <p className="text-sm">{new Date(employeeDetails.employee.joiningDate).toLocaleDateString()}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Phone</Label>
                  <p className="text-sm">{employeeDetails.employee.userId?.phone || 'Unknown'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-500">Status</Label>
                  <Badge variant={employeeDetails.employee.userId?.isActive ? "default" : "secondary"}>
                    {employeeDetails.employee.userId?.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>

              {/* Tasks Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-lg font-semibold text-gray-700">Tasks</Label>
                  <Badge variant="outline">{employeeDetails.employee.tasks.length} Total</Badge>
                </div>
                {employeeDetails.employee.tasks.length > 0 ? (
                  <div className="space-y-2">
                    {employeeDetails.employee.tasks.map((task) => (
                      <div key={task.taskId} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{task.title}</h4>
                          <Badge 
                            variant={
                              task.status === 'COMPLETED' ? "default" : 
                              task.status === 'IN_PROGRESS' ? "secondary" : "outline"
                            }
                          >
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{task.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Assigned: {new Date(task.assignedDate).toLocaleDateString()}</span>
                            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                            {task.completedDate && (
                              <span>Completed: {new Date(task.completedDate).toLocaleDateString()}</span>
                            )}
                          </div>
                          {task.status !== 'COMPLETED' && (
                            <div className="flex gap-2">
                              {task.status === 'PENDING' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateTaskStatus(employeeDetails.employee._id, task.taskId, 'IN_PROGRESS')}
                                >
                                  Start
                                </Button>
                              )}
                              <Button
                                size="sm"
                                onClick={() => updateTaskStatus(employeeDetails.employee._id, task.taskId, 'COMPLETED')}
                              >
                                Complete
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No tasks assigned</p>
                )}
              </div>

              {/* Leaves Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-lg font-semibold text-gray-700">Leave Applications</Label>
                  <Badge variant="outline">{employeeDetails.employee.leaves.length} Total</Badge>
                </div>
                {employeeDetails.employee.leaves.length > 0 ? (
                  <div className="space-y-2">
                    {employeeDetails.employee.leaves.map((leave) => (
                      <div key={leave.leaveId} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{leave.leaveType}</h4>
                          <Badge 
                            variant={
                              leave.status === 'APPROVED' ? "default" : 
                              leave.status === 'REJECTED' ? "destructive" : "outline"
                            }
                          >
                            {leave.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{leave.reason}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>From: {new Date(leave.fromDate).toLocaleDateString()}</span>
                            <span>To: {new Date(leave.toDate).toLocaleDateString()}</span>
                            <span>Applied: {new Date(leave.appliedDate).toLocaleDateString()}</span>
                          </div>
                          {leave.status === 'PENDING' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateLeaveStatus(employeeDetails.employee._id, leave.leaveId, 'APPROVED')}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateLeaveStatus(employeeDetails.employee._id, leave.leaveId, 'REJECTED')}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No leave applications</p>
                )}
              </div>

              {/* Complaints Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-lg font-semibold text-gray-700">Complaints</Label>
                  <Badge variant="outline">{employeeDetails.employee.complaints.length} Total</Badge>
                </div>
                {employeeDetails.employee.complaints.length > 0 ? (
                  <div className="space-y-2">
                    {employeeDetails.employee.complaints.map((complaint) => (
                      <div key={complaint.complaintId} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{complaint.subject}</h4>
                          <Badge 
                            variant={
                              complaint.status === 'RESOLVED' ? "default" : 
                              complaint.status === 'IN_PROGRESS' ? "secondary" : "outline"
                            }
                          >
                            {complaint.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{complaint.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="text-xs text-gray-500">
                            Submitted: {new Date(complaint.submittedDate).toLocaleDateString()}
                          </div>
                          {complaint.status !== 'RESOLVED' && (
                            <div className="flex gap-2">
                              {complaint.status === 'OPEN' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateComplaintStatus(employeeDetails.employee._id, complaint.complaintId, 'IN_PROGRESS')}
                                >
                                  Start Investigation
                                </Button>
                              )}
                              <Button
                                size="sm"
                                onClick={() => updateComplaintStatus(employeeDetails.employee._id, complaint.complaintId, 'RESOLVED')}
                              >
                                Resolve
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No complaints submitted</p>
                )}
              </div>
            </div>
          )}
          
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setIsEmployeeDetailsOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Test Modal */}
      <Dialog open={isEditTestOpen} onOpenChange={setIsEditTestOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5" />
              Edit Test
            </DialogTitle>
            <DialogDescription>
              Update test information for {editingTest?.testName}
            </DialogDescription>
          </DialogHeader>
          
          {editingTest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-test-name">Test Name</Label>
                  <Input
                    id="edit-test-name"
                    defaultValue={editingTest.testName}
                    onChange={(e) => setEditingTest({ ...editingTest, testName: e.target.value })}
                    placeholder="Enter test name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-test-category">Category</Label>
                  <Select
                    value={editingTest.category}
                    onValueChange={(value: 'PATHOLOGY' | 'RADIOLOGY' | 'CARDIOLOGY' | 'OTHER') => 
                      setEditingTest({ ...editingTest, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PATHOLOGY">Pathology</SelectItem>
                      <SelectItem value="RADIOLOGY">Radiology</SelectItem>
                      <SelectItem value="CARDIOLOGY">Cardiology</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-test-price">Price (₹)</Label>
                  <Input
                    id="edit-test-price"
                    type="number"
                    min="0"
                    value={editingTest.price}
                    onChange={(e) => setEditingTest({ ...editingTest, price: Number(e.target.value) })}
                    placeholder="Enter price"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-test-commission">Commission Rate (%)</Label>
                  <Input
                    id="edit-test-commission"
                    type="number"
                    min="0"
                    max="100"
                    value={editingTest.commissionRate}
                    onChange={(e) => setEditingTest({ ...editingTest, commissionRate: Number(e.target.value) })}
                    placeholder="Enter commission rate (0-100)"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Branch</Label>
                <div className="p-3 bg-gray-50 border rounded-md">
                  <p className="text-sm font-medium text-gray-700">
                    Available for: <span className="font-semibold text-blue-600">{branchName}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Branch ID: {selectedBranch}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingTest.isActive}
                  onCheckedChange={(checked) => setEditingTest({ ...editingTest, isActive: checked })}
                />
                <Label className="text-sm font-medium">
                  Test is {editingTest.isActive ? "Active" : "Inactive"}
                </Label>
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsEditTestOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingTest) {
                  updateTest(editingTest._id, {
                    testName: editingTest.testName,
                    category: editingTest.category,
                    price: editingTest.price,
                    commissionRate: editingTest.commissionRate,
                    isActive: editingTest.isActive
                  })
                }
              }}
              className="bg-teal-600 hover:bg-teal-700 text-white"
              disabled={!editingTest?.testName || !editingTest?.category || (editingTest?.price || 0) < 0 || (editingTest?.commissionRate || 0) < 0 || (editingTest?.commissionRate || 0) > 100}
            >
              Update Test
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
