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
import { User } from "@/services/authService"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface AdminEmployeeManagementProps {
  selectedBranch: string
}

export function AdminEmployeeManagement({ selectedBranch }: AdminEmployeeManagementProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { users, isLoading, error } = useSelector((state: RootState) => state.userManagement)
  
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  // Fetch users on component mount
  useEffect(() => {
    dispatch(getAllUsersAsync())
  }, [dispatch])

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

  const [newEmployee, setNewEmployee] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    role: "",
    password: "",
    branchId: selectedBranch,
    accessLevel: [] as string[],
  })

  // User details modal state
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false)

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
    const userData: CreateUserData = {
      username: newEmployee.username,
      name: newEmployee.name,
      email: newEmployee.email,
      phone: newEmployee.phone,
      role: newEmployee.role,
      password: newEmployee.password,
      branchId: newEmployee.branchId,
      accessLevel: newEmployee.accessLevel,
    }
    
    try {
      await dispatch(createUserAsync(userData))
      setNewEmployee({
        username: "",
        name: "",
        email: "",
        phone: "",
        role: "",
        password: "",
        branchId: selectedBranch,
        accessLevel: [],
      })
      // setIsEmployeeDialogOpen(false)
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
      
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-medical-primary">Employee Management</h2>
          <p className="text-muted-foreground">Manage staff credentials and access levels</p>
    
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-sm border-medical-primary text-medical-primary">
            Branch: {branchName}
          </Badge>
          <Button variant="outline" onClick={() => dispatch(getAllUsersAsync())} disabled={isLoading}>
            {isLoading ? "Loading..." : "Refresh"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="register-staff">Register Staff</TabsTrigger>
          <TabsTrigger value="register-employee">Register Employee</TabsTrigger>
          <TabsTrigger value="manage">Manage All</TabsTrigger>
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
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg"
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
                    value={newEmployee.username}
                    onChange={(e) => setNewEmployee({ ...newEmployee, username: e.target.value })}
                    placeholder="Enter username"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-name">Full Name</Label>
                  <Input
                    id="emp-name"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    placeholder="Enter employee name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-email">Email Address</Label>
                  <Input
                    id="emp-email"
                    type="email"
                    value={newEmployee.email}
                    onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-phone">Phone Number</Label>
                  <Input
                    id="emp-phone"
                    value={newEmployee.phone}
                    onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="emp-password">Password</Label>
                  <Input
                    id="emp-password"
                    type="password"
                    value={newEmployee.password}
                    onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                    placeholder="Enter password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-role">Role</Label>
                  <Select
                    value={newEmployee.role}
                    onValueChange={(value) => setNewEmployee({ ...newEmployee, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                      <SelectItem value="OPD_STAFF">OPD Staff</SelectItem>
                      <SelectItem value="LAB_STAFF">Lab Staff</SelectItem>
                      <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                    </SelectContent>
                  </Select>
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
                          checked={newEmployee.accessLevel.includes(access)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewEmployee({
                                ...newEmployee,
                                accessLevel: [...newEmployee.accessLevel, access]
                              })
                            } else {
                              setNewEmployee({
                                ...newEmployee,
                                accessLevel: newEmployee.accessLevel.filter(a => a !== access)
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
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg"
                  disabled={!newEmployee.username || !newEmployee.name || !newEmployee.email || !newEmployee.phone || !newEmployee.role || !newEmployee.password || newEmployee.accessLevel.length === 0 || isLoading}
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
                {(!newEmployee.username || !newEmployee.name || !newEmployee.email || !newEmployee.phone || !newEmployee.role || !newEmployee.password || newEmployee.accessLevel.length === 0) && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    Please fill all fields and choose at least one access level
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>All Employees</CardTitle>
              <CardDescription>Manage employee accounts, roles, and access levels</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee ID</TableHead>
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
                  {users.map((user) => (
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
                            title="View user details"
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
    </div>
  )
}
