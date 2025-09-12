"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, UserPlus, Shield, Eye, Stethoscope, FlaskConical } from "lucide-react"

interface AdminEmployeeManagementProps {
  selectedBranch: string
}

export function AdminEmployeeManagement({ selectedBranch }: AdminEmployeeManagementProps) {
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  const [employees, setEmployees] = useState([
    {
      id: "EMP001",
      name: "Dr. Sarah Johnson",
      email: "sarah.johnson@heal.com",
      role: "opd_staff",
      branch: "Main Branch",
      status: "active",
      accessLevel: "full",
      createdAt: "2024-01-10T09:00:00Z",
      lastLogin: "2024-01-15T14:30:00Z",
      type: "medical_staff",
    },
    {
      id: "EMP002",
      name: "Mike Wilson",
      email: "mike.wilson@heal.com",
      role: "lab_technician",
      branch: "Main Branch",
      status: "active",
      accessLevel: "limited",
      createdAt: "2024-01-12T10:00:00Z",
      lastLogin: "2024-01-15T08:15:00Z",
      type: "medical_staff",
    },
    {
      id: "EMP003",
      name: "Lisa Chen",
      email: "lisa.chen@heal.com",
      role: "manager",
      branch: "Branch A",
      status: "pending",
      accessLevel: "full",
      createdAt: "2024-01-14T11:00:00Z",
      lastLogin: null,
      type: "medical_staff",
    },
  ])

  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    role: "",
    branch: selectedBranch,
    accessLevel: "limited",
    department: "",
    qualification: "",
    experience: "",
  })

  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    role: "",
    branch: selectedBranch,
    accessLevel: "limited",
    employeeType: "",
    salary: "",
    joiningDate: "",
  })

  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false)
  const [isEmployeeDialogOpen, setIsEmployeeDialogOpen] = useState(false)

  const createStaff = () => {
    const staff = {
      id: `STF${String(employees.length + 1).padStart(3, "0")}`,
      ...newStaff,
      status: "active",
      createdAt: new Date().toISOString(),
      lastLogin: null,
      type: "medical_staff",
    }
    setEmployees([...employees, staff])
    setNewStaff({
      name: "",
      email: "",
      role: "",
      branch: selectedBranch,
      accessLevel: "limited",
      department: "",
      qualification: "",
      experience: "",
    })
    setIsStaffDialogOpen(false)
  }

  const createEmployee = () => {
    const employee = {
      id: `EMP${String(employees.length + 1).padStart(3, "0")}`,
      ...newEmployee,
      status: "active",
      createdAt: new Date().toISOString(),
      lastLogin: null,
      type: "general_employee",
    }
    setEmployees([...employees, employee])
    setNewEmployee({
      name: "",
      email: "",
      role: "",
      branch: selectedBranch,
      accessLevel: "limited",
      employeeType: "",
      salary: "",
      joiningDate: "",
    })
    setIsEmployeeDialogOpen(false)
  }

  const toggleEmployeeStatus = (employeeId: string) => {
    setEmployees(
      employees.map((emp) =>
        emp.id === employeeId ? { ...emp, status: emp.status === "active" ? "inactive" : "active" } : emp,
      ),
    )
  }

  const updateAccessLevel = (employeeId: string, accessLevel: string) => {
    setEmployees(employees.map((emp) => (emp.id === employeeId ? { ...emp, accessLevel } : emp)))
  }

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-red-100 text-red-800",
      manager: "bg-blue-100 text-blue-800",
      opd_staff: "bg-green-100 text-green-800",
      lab_technician: "bg-purple-100 text-purple-800",
      marketing: "bg-orange-100 text-orange-800",
      general: "bg-gray-100 text-gray-800",
    }
    return colors[role] || "bg-gray-100 text-gray-800"
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      active: "default",
      inactive: "secondary",
      pending: "outline",
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  const employeesByRole = {
    admin: employees.filter((e) => e.role === "admin"),
    manager: employees.filter((e) => e.role === "manager"),
    opd_staff: employees.filter((e) => e.role === "opd_staff"),
    lab_technician: employees.filter((e) => e.role === "lab_technician"),
    marketing: employees.filter((e) => e.role === "marketing"),
    general: employees.filter((e) => e.role === "general"),
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-medical-primary">Employee Management</h2>
          <p className="text-muted-foreground">Manage staff credentials and access levels</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-sm border-medical-primary text-medical-primary">
            Branch: {branchName}
          </Badge>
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
                      {employees.filter((e) => e.status === "active").length}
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
                      {employees.filter((e) => e.status === "pending").length}
                    </p>
                    <p className="text-sm text-muted-foreground">Pending Approval</p>
                  </div>
                  <Shield className="h-8 w-8 text-medical-accent" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-success/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-medical-success">{employeesByRole.opd_staff.length}</p>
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
                    <p className="text-2xl font-bold text-medical-info">{employeesByRole.lab_technician.length}</p>
                    <p className="text-sm text-muted-foreground">Lab Technicians</p>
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
                  <Label htmlFor="staff-role">Medical Role</Label>
                  <Select value={newStaff.role} onValueChange={(value) => setNewStaff({ ...newStaff, role: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select medical role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="opd_staff">OPD Staff</SelectItem>
                      <SelectItem value="lab_technician">Lab Technician</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-department">Department</Label>
                  <Select
                    value={newStaff.department}
                    onValueChange={(value) => setNewStaff({ ...newStaff, department: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="opd">OPD</SelectItem>
                      <SelectItem value="laboratory">Laboratory</SelectItem>
                      <SelectItem value="radiology">Radiology</SelectItem>
                      <SelectItem value="pathology">Pathology</SelectItem>
                      <SelectItem value="administration">Administration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-qualification">Qualification</Label>
                  <Input
                    id="staff-qualification"
                    value={newStaff.qualification}
                    onChange={(e) => setNewStaff({ ...newStaff, qualification: e.target.value })}
                    placeholder="e.g., BMLT, BSc, MSc"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-experience">Experience (Years)</Label>
                  <Input
                    id="staff-experience"
                    value={newStaff.experience}
                    onChange={(e) => setNewStaff({ ...newStaff, experience: e.target.value })}
                    placeholder="Years of experience"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-branch">Branch</Label>
                  <Select
                    value={newStaff.branch}
                    onValueChange={(value) => setNewStaff({ ...newStaff, branch: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Main Branch">Main Branch</SelectItem>
                      <SelectItem value="Branch A">Branch A</SelectItem>
                      <SelectItem value="Branch B">Branch B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staff-access">Access Level</Label>
                  <Select
                    value={newStaff.accessLevel}
                    onValueChange={(value) => setNewStaff({ ...newStaff, accessLevel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Access</SelectItem>
                      <SelectItem value="limited">Limited Access</SelectItem>
                      <SelectItem value="read_only">Read Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={createStaff}
                className="w-full bg-medical-primary hover:bg-medical-primary/90"
                disabled={!newStaff.name || !newStaff.email || !newStaff.role}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Register Medical Staff
              </Button>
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
                  <Label htmlFor="emp-role">Role</Label>
                  <Select
                    value={newEmployee.role}
                    onValueChange={(value) => setNewEmployee({ ...newEmployee, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="marketing">Marketing Employee</SelectItem>
                      <SelectItem value="general">General Employee</SelectItem>
                      <SelectItem value="support">Support Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-type">Employee Type</Label>
                  <Select
                    value={newEmployee.employeeType}
                    onValueChange={(value) => setNewEmployee({ ...newEmployee, employeeType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_time">Full Time</SelectItem>
                      <SelectItem value="part_time">Part Time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="intern">Intern</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-salary">Salary</Label>
                  <Input
                    id="emp-salary"
                    value={newEmployee.salary}
                    onChange={(e) => setNewEmployee({ ...newEmployee, salary: e.target.value })}
                    placeholder="Monthly salary"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-joining">Joining Date</Label>
                  <Input
                    id="emp-joining"
                    type="date"
                    value={newEmployee.joiningDate}
                    onChange={(e) => setNewEmployee({ ...newEmployee, joiningDate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-branch">Branch</Label>
                  <Select
                    value={newEmployee.branch}
                    onValueChange={(value) => setNewEmployee({ ...newEmployee, branch: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Main Branch">Main Branch</SelectItem>
                      <SelectItem value="Branch A">Branch A</SelectItem>
                      <SelectItem value="Branch B">Branch B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-access">Access Level</Label>
                  <Select
                    value={newEmployee.accessLevel}
                    onValueChange={(value) => setNewEmployee({ ...newEmployee, accessLevel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Access</SelectItem>
                      <SelectItem value="limited">Limited Access</SelectItem>
                      <SelectItem value="read_only">Read Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={createEmployee}
                className="w-full bg-medical-accent hover:bg-medical-accent/90"
                disabled={!newEmployee.name || !newEmployee.email || !newEmployee.role}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Register Employee
              </Button>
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
                  {employees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="font-medium">{employee.id}</TableCell>
                      <TableCell>{employee.name}</TableCell>
                      <TableCell>{employee.email}</TableCell>
                      <TableCell>
                        <Badge className={getRoleBadgeColor(employee.role)}>{employee.role.replace("_", " ")}</Badge>
                      </TableCell>
                      <TableCell>{employee.branch}</TableCell>
                      <TableCell>{getStatusBadge(employee.status)}</TableCell>
                      <TableCell>
                        <Select
                          value={employee.accessLevel}
                          onValueChange={(value) => updateAccessLevel(employee.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="full">Full</SelectItem>
                            <SelectItem value="limited">Limited</SelectItem>
                            <SelectItem value="read_only">Read Only</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        {employee.lastLogin ? new Date(employee.lastLogin).toLocaleDateString() : "Never"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={employee.status === "active"}
                            onCheckedChange={() => toggleEmployeeStatus(employee.id)}
                          />
                          <Button variant="outline" size="sm">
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
    </div>
  )
}
