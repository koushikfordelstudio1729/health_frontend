"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"

interface DoctorManagementProps {
  user: any
}

export function DoctorManagement({ user }: DoctorManagementProps) {
  const [doctors, setDoctors] = useState([
    {
      id: "D001",
      name: "Dr. Michael Chen",
      specialization: "Cardiology",
      licenseNumber: "MD123456",
      phone: "+1-555-0201",
      email: "m.chen@healthcare.com",
      department: "Cardiology",
      experience: "15 years",
      education: "MD from Harvard Medical School",
      certifications: "Board Certified Cardiologist, FACC",
      schedule: "Mon-Fri 9AM-5PM",
      status: "Active",
      isAvailable: true,
    },
    {
      id: "D002",
      name: "Dr. Sarah Johnson",
      specialization: "Pediatrics",
      licenseNumber: "MD789012",
      phone: "+1-555-0202",
      email: "s.johnson@healthcare.com",
      department: "Pediatrics",
      experience: "12 years",
      education: "MD from Johns Hopkins University",
      certifications: "Board Certified Pediatrician, FAAP",
      schedule: "Mon-Wed 8AM-4PM, Thu-Fri 10AM-6PM",
      status: "Active",
      isAvailable: false,
    },
    {
      id: "D003",
      name: "Dr. Robert Williams",
      specialization: "Orthopedics",
      licenseNumber: "MD345678",
      phone: "+1-555-0203",
      email: "r.williams@healthcare.com",
      department: "Orthopedics",
      experience: "20 years",
      education: "MD from Mayo Clinic College of Medicine",
      certifications: "Board Certified Orthopedic Surgeon",
      schedule: "Tue-Thu 7AM-3PM, Fri 9AM-1PM",
      status: "On Leave",
      isAvailable: false,
    },
  ])

  const [newDoctor, setNewDoctor] = useState({
    name: "",
    specialization: "",
    licenseNumber: "",
    phone: "",
    email: "",
    department: "",
    experience: "",
    education: "",
    certifications: "",
    schedule: "",
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterDepartment, setFilterDepartment] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddingDoctor, setIsAddingDoctor] = useState(false)

  const departments = ["Cardiology", "Pediatrics", "Orthopedics", "Neurology", "Oncology", "Emergency", "Surgery"]
  const specializations = [
    "Cardiology",
    "Pediatrics",
    "Orthopedics",
    "Neurology",
    "Oncology",
    "Emergency Medicine",
    "General Surgery",
    "Internal Medicine",
    "Dermatology",
    "Psychiatry",
  ]

  const handleAddDoctor = () => {
    const doctor = {
      id: `D${String(doctors.length + 1).padStart(3, "0")}`,
      ...newDoctor,
      status: "Active",
      isAvailable: true,
    }
    setDoctors([...doctors, doctor])
    setNewDoctor({
      name: "",
      specialization: "",
      licenseNumber: "",
      phone: "",
      email: "",
      department: "",
      experience: "",
      education: "",
      certifications: "",
      schedule: "",
    })
    setIsAddingDoctor(false)
  }

  const toggleDoctorAvailability = (doctorId: string) => {
    setDoctors(
      doctors.map((doctor) => (doctor.id === doctorId ? { ...doctor, isAvailable: !doctor.isAvailable } : doctor)),
    )
  }

  const updateDoctorStatus = (doctorId: string, newStatus: string) => {
    setDoctors(doctors.map((doctor) => (doctor.id === doctorId ? { ...doctor, status: newStatus } : doctor)))
  }

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDepartment = filterDepartment === "all" || doctor.department === filterDepartment
    const matchesStatus = filterStatus === "all" || doctor.status === filterStatus

    return matchesSearch && matchesDepartment && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-primary"
      case "On Leave":
        return "bg-secondary"
      case "Inactive":
        return "bg-muted"
      default:
        return "bg-muted"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Doctor Management</h2>
          <p className="text-muted-foreground">Manage healthcare providers and medical staff</p>
        </div>
        <Dialog open={isAddingDoctor} onOpenChange={setIsAddingDoctor}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">Add New Doctor</Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Doctor</DialogTitle>
              <DialogDescription>Enter doctor information to create a new provider record</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={newDoctor.name}
                    onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                    placeholder="Dr. John Smith"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license">License Number</Label>
                  <Input
                    id="license"
                    value={newDoctor.licenseNumber}
                    onChange={(e) => setNewDoctor({ ...newDoctor, licenseNumber: e.target.value })}
                    placeholder="MD123456"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="specialization">Specialization</Label>
                  <Select onValueChange={(value) => setNewDoctor({ ...newDoctor, specialization: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select specialization" />
                    </SelectTrigger>
                    <SelectContent>
                      {specializations.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Select onValueChange={(value) => setNewDoctor({ ...newDoctor, department: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={newDoctor.phone}
                    onChange={(e) => setNewDoctor({ ...newDoctor, phone: e.target.value })}
                    placeholder="+1-555-0123"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newDoctor.email}
                    onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })}
                    placeholder="doctor@healthcare.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Experience</Label>
                <Input
                  id="experience"
                  value={newDoctor.experience}
                  onChange={(e) => setNewDoctor({ ...newDoctor, experience: e.target.value })}
                  placeholder="10 years"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="education">Education</Label>
                <Input
                  id="education"
                  value={newDoctor.education}
                  onChange={(e) => setNewDoctor({ ...newDoctor, education: e.target.value })}
                  placeholder="MD from University Name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="certifications">Certifications</Label>
                <Textarea
                  id="certifications"
                  value={newDoctor.certifications}
                  onChange={(e) => setNewDoctor({ ...newDoctor, certifications: e.target.value })}
                  placeholder="Board certifications, fellowships, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="schedule">Schedule</Label>
                <Input
                  id="schedule"
                  value={newDoctor.schedule}
                  onChange={(e) => setNewDoctor({ ...newDoctor, schedule: e.target.value })}
                  placeholder="Mon-Fri 9AM-5PM"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddingDoctor(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddDoctor} className="bg-primary hover:bg-primary/90">
                Add Doctor
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="Search doctors by name, ID, or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="On Leave">On Leave</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <span className="text-2xl">👨‍⚕️</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.length}</div>
            <p className="text-xs text-muted-foreground">Registered providers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Now</CardTitle>
            <span className="text-2xl">✅</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.filter((d) => d.isAvailable).length}</div>
            <p className="text-xs text-muted-foreground">Currently available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Status</CardTitle>
            <span className="text-2xl">🟢</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.filter((d) => d.status === "Active").length}</div>
            <p className="text-xs text-muted-foreground">Active doctors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <span className="text-2xl">🏥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Set(doctors.map((d) => d.department)).size}</div>
            <p className="text-xs text-muted-foreground">Active departments</p>
          </CardContent>
        </Card>
      </div>

      {/* Doctors List */}
      <div className="grid gap-4">
        {filteredDoctors.map((doctor) => (
          <Card key={doctor.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {doctor.name}
                    <Badge variant="secondary">{doctor.id}</Badge>
                    <Badge className={getStatusColor(doctor.status)}>{doctor.status}</Badge>
                  </CardTitle>
                  <CardDescription>
                    {doctor.specialization} • {doctor.department} • {doctor.experience}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`available-${doctor.id}`} className="text-sm">
                      Available
                    </Label>
                    <Switch
                      id={`available-${doctor.id}`}
                      checked={doctor.isAvailable}
                      onCheckedChange={() => toggleDoctorAvailability(doctor.id)}
                    />
                  </div>
                  {doctor.isAvailable && <Badge className="bg-accent">Available</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Contact Information</p>
                  <p className="text-sm text-muted-foreground">Phone: {doctor.phone}</p>
                  <p className="text-sm text-muted-foreground">Email: {doctor.email}</p>
                  <p className="text-sm text-muted-foreground">License: {doctor.licenseNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Professional Details</p>
                  <p className="text-sm text-muted-foreground">Education: {doctor.education}</p>
                  <p className="text-sm text-muted-foreground">Certifications: {doctor.certifications}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Schedule</p>
                  <p className="text-sm text-muted-foreground">{doctor.schedule}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm">
                  View Profile
                </Button>
                <Button variant="outline" size="sm">
                  Edit Details
                </Button>
                <Select onValueChange={(value) => updateDoctorStatus(doctor.id, value)}>
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="On Leave">On Leave</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm">
                  View Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No doctors found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
