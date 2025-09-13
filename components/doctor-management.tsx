"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '@/store'
import { getAllBranchesAsync } from '@/store/slices/branchSlice'
import { api } from "@/services/api"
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
import { Switch } from "@/components/ui/switch"

interface Doctor {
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

interface CreateDoctorPayload {
  name: string
  specialization: string
  contact: string
  email: string
  consultationFee: number
  commissionRate: number
  availableBranches: string[]
}


interface DoctorManagementProps {
  user?: any
}


export function DoctorManagement({}: DoctorManagementProps) {
  const dispatch = useDispatch<AppDispatch>()
  const { branches } = useSelector((state: RootState) => state.branches)
  const { selectedBranch } = useSelector((state: RootState) => state.auth)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [newDoctor, setNewDoctor] = useState({
    name: "",
    specialization: "",
    contact: "",
    email: "",
    consultationFee: 0,
    commissionRate: 0,
    availableBranches: [] as string[],
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterDepartment, setFilterDepartment] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddingDoctor, setIsAddingDoctor] = useState(false)
  
  // Dialog states for doctor actions
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [isViewProfileOpen, setIsViewProfileOpen] = useState(false)
  const [isEditDetailsOpen, setIsEditDetailsOpen] = useState(false)
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false)
  
  // Edit doctor form state
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null)

  useEffect(() => {
    // Fetch branches and load doctors
    if (branches.length === 0) {
      dispatch(getAllBranchesAsync())
    }
    if (selectedBranch) {
      loadDoctors()
    }
  }, [selectedBranch, dispatch, branches.length])

  const loadDoctors = async () => {
    if (!selectedBranch) return
    
    try {
      console.log('Loading doctors for branch:', selectedBranch)
      setLoading(true)
      setError(null)
      const response = await api.get(`/api/admin/doctors?branchId=${selectedBranch}`)
      console.log('Doctors response:', response.data)
      
      if (response.data.success) {
        // Map branch IDs to branch names
        const doctorsWithBranchNames = response.data.data.map((doctor: Doctor) => ({
          ...doctor,
          branchNames: doctor.availableBranches.map(branchId => {
            const branch = branches.find(b => b._id === branchId)
            return branch ? branch.name : branchId
          })
        }))
        setDoctors(doctorsWithBranchNames)
      }
    } catch (err: any) {
      console.error('Error loading doctors:', err)
      setError(err.response?.data?.message || 'Failed to load doctors')
    } finally {
      setLoading(false)
    }
  }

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

  const handleAddDoctor = async () => {
    if (!selectedBranch) {
      setError('No branch selected. Please contact administrator.')
      return
    }
    
    try {
      const payload: CreateDoctorPayload = {
        ...newDoctor,
        availableBranches: [selectedBranch]
      }
      
      const response = await api.post('/api/admin/doctors', payload)
      console.log('Doctor created:', response.data)
      
      if (response.data.success) {
        // Add branch names to the created doctor
        const doctorWithBranchNames = {
          ...response.data.data,
          branchNames: response.data.data.availableBranches.map((branchId: string) => {
            const branch = branches.find(b => b._id === branchId)
            return branch ? branch.name : branchId
          })
        }
        
        setDoctors([...doctors, doctorWithBranchNames])
        setNewDoctor({
          name: "",
          specialization: "",
          contact: "",
          email: "",
          consultationFee: 0,
          commissionRate: 0,
          availableBranches: [],
        })
        setIsAddingDoctor(false)
      }
    } catch (err: any) {
      console.error('Error creating doctor:', err)
      setError(err.response?.data?.message || 'Failed to create doctor')
    }
  }

  const toggleDoctorAvailability = async (doctorId: string) => {
    const doctor = doctors.find(d => d._id === doctorId)
    if (!doctor) return

    try {
      const response = await api.put(`/api/admin/doctors/${doctorId}`, {
        name: doctor.name,
        specialization: doctor.specialization,
        contact: doctor.contact,
        email: doctor.email,
        consultationFee: doctor.consultationFee,
        commissionRate: doctor.commissionRate,
        availableBranches: doctor.availableBranches,
        isActive: !doctor.isActive
      })
      
      if (response.data.success) {
        setDoctors(doctors.map(d => d._id === doctorId ? { ...d, isActive: !d.isActive } : d))
      }
    } catch (err: any) {
      console.error('Error updating doctor:', err)
      setError(err.response?.data?.message || 'Failed to update doctor availability')
    }
  }

  const updateDoctorStatus = async (doctorId: string, newStatus: string) => {
    const doctor = doctors.find(d => d._id === doctorId)
    if (!doctor) return

    const newIsActive = newStatus === "Active"
    
    try {
      const response = await api.put(`/api/admin/doctors/${doctorId}`, {
        name: doctor.name,
        specialization: doctor.specialization,
        contact: doctor.contact,
        email: doctor.email,
        consultationFee: doctor.consultationFee,
        commissionRate: doctor.commissionRate,
        availableBranches: doctor.availableBranches,
        isActive: newIsActive
      })
      
      if (response.data.success) {
        setDoctors(doctors.map((d) => (d._id === doctorId ? { ...d, isActive: newIsActive } : d)))
      }
    } catch (err: any) {
      console.error('Error updating doctor status:', err)
      setError(err.response?.data?.message || 'Failed to update doctor status')
    }
  }

  // Dialog handler functions
  const handleViewProfile = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setIsViewProfileOpen(true)
  }

  const handleEditDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setEditDoctor({ ...doctor })
    setIsEditDetailsOpen(true)
  }

  const handleViewDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setIsViewDetailsOpen(true)
  }

  const handleSaveEditDoctor = async () => {
    if (!editDoctor || !selectedDoctor) return

    try {
      const response = await api.put(`/api/admin/doctors/${selectedDoctor._id}`, {
        name: editDoctor.name,
        specialization: editDoctor.specialization,
        contact: editDoctor.contact,
        email: editDoctor.email,
        consultationFee: editDoctor.consultationFee,
        commissionRate: editDoctor.commissionRate,
        availableBranches: editDoctor.availableBranches,
        isActive: editDoctor.isActive
      })
      
      if (response.data.success) {
        // Update the doctor in the list with branch names
        const updatedDoctorWithBranchNames = {
          ...response.data.data,
          branchNames: response.data.data.availableBranches.map((branchId: string) => {
            const branch = branches.find(b => b._id === branchId)
            return branch ? branch.name : branchId
          })
        }
        
        setDoctors(doctors.map(d => d._id === selectedDoctor._id ? updatedDoctorWithBranchNames : d))
        setIsEditDetailsOpen(false)
        setSelectedDoctor(null)
        setEditDoctor(null)
      }
    } catch (err: any) {
      console.error('Error updating doctor:', err)
      setError(err.response?.data?.message || 'Failed to update doctor')
    }
  }

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.doctorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDepartment = filterDepartment === "all" || doctor.specialization === filterDepartment
    const matchesStatus = filterStatus === "all" || (doctor.isActive ? "Active" : "Inactive") === filterStatus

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
                  <Label htmlFor="contact">Contact Number</Label>
                  <Input
                    id="contact"
                    value={newDoctor.contact}
                    onChange={(e) => setNewDoctor({ ...newDoctor, contact: e.target.value })}
                    placeholder="+91-9999888777"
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
                  <Label htmlFor="consultationFee">Consultation Fee</Label>
                  <Input
                    id="consultationFee"
                    type="number"
                    value={newDoctor.consultationFee}
                    onChange={(e) => setNewDoctor({ ...newDoctor, consultationFee: parseInt(e.target.value) || 0 })}
                    placeholder="800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newDoctor.email}
                    onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })}
                    placeholder="doctor@test.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commissionRate">Commission Rate (%)</Label>
                  <Input
                    id="commissionRate"
                    type="number"
                    value={newDoctor.commissionRate}
                    onChange={(e) => setNewDoctor({ ...newDoctor, commissionRate: parseInt(e.target.value) || 0 })}
                    placeholder="20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch">Branch</Label>
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-sm font-medium">
                    {selectedBranch ? (branches.find(b => b._id === selectedBranch)?.name || 'Selected Branch') : 'Loading branch...'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Doctor will be assigned to this branch
                  </p>
                </div>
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
            <div className="text-2xl font-bold">{doctors.filter((d) => d.isActive).length}</div>
            <p className="text-xs text-muted-foreground">Currently available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Status</CardTitle>
            <span className="text-2xl">🟢</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.filter((d) => d.isActive).length}</div>
            <p className="text-xs text-muted-foreground">Active doctors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Specializations</CardTitle>
            <span className="text-2xl">🏥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Set(doctors.map((d) => d.specialization)).size}</div>
            <p className="text-xs text-muted-foreground">Different specializations</p>
          </CardContent>
        </Card>
      </div>

      {/* Loading and Error States */}
      {loading && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Loading doctors...</p>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-500">{error}</p>
            <Button onClick={loadDoctors} className="mt-2">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Doctors List */}
      {!loading && !error && (
        <div className="grid gap-4">
          {filteredDoctors.map((doctor) => (
            <Card key={doctor._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {doctor.name}
                      <Badge variant="secondary">{doctor.doctorId}</Badge>
                      <Badge className={getStatusColor(doctor.isActive ? "Active" : "Inactive")}>
                        {doctor.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      {doctor.specialization} • Fee: ₹{doctor.consultationFee} • Commission: {doctor.commissionRate}%
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`available-${doctor._id}`} className="text-sm">
                        Available
                      </Label>
                      <Switch
                        id={`available-${doctor._id}`}
                        checked={doctor.isActive}
                        onCheckedChange={() => toggleDoctorAvailability(doctor._id)}
                      />
                    </div>
                    {doctor.isActive && <Badge className="bg-accent">Available</Badge>}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Contact Information</p>
                    <p className="text-sm text-muted-foreground">Phone: {doctor.contact}</p>
                    <p className="text-sm text-muted-foreground">Email: {doctor.email}</p>
                    <p className="text-sm text-muted-foreground">ID: {doctor.doctorId}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Professional Details</p>
                    <p className="text-sm text-muted-foreground">Specialization: {doctor.specialization}</p>
                    <p className="text-sm text-muted-foreground">Consultation Fee: ₹{doctor.consultationFee}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Financial & Branches</p>
                    <p className="text-sm text-muted-foreground">Commission Rate: {doctor.commissionRate}%</p>
                    <p className="text-sm text-muted-foreground">Branches: {doctor.branchNames?.join(', ') || doctor.availableBranches.length + ' branch(es)'}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" onClick={() => handleViewProfile(doctor)}>
                    View Profile
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEditDetails(doctor)}>
                    Edit Details
                  </Button>
                  {/* <Select onValueChange={(value) => updateDoctorStatus(doctor._id, value)}>
                    <SelectTrigger className="w-32 h-8">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select> */}
                  {/* <Button variant="outline" size="sm" onClick={() => handleViewDetails(doctor)}>
                    View Details
                  </Button> */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && !error && filteredDoctors.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No doctors found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* View Profile Dialog */}
      <Dialog open={isViewProfileOpen} onOpenChange={setIsViewProfileOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">Doctor Profile</DialogTitle>
            <DialogDescription className="break-words">
              Complete profile information for {selectedDoctor?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground">Full Name</Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">{selectedDoctor.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Doctor ID</Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">{selectedDoctor.doctorId}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Specialization</Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">{selectedDoctor.specialization}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Status</Label>
                    <Badge className={`mt-1 ${selectedDoctor.isActive ? 'bg-green-600' : 'bg-red-600'}`}>
                      {selectedDoctor.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground">Contact</Label>
                    <p className="text-sm text-muted-foreground mt-1 break-all">{selectedDoctor.contact}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Email</Label>
                    <p className="text-sm text-muted-foreground mt-1 break-all">{selectedDoctor.email}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Consultation Fee</Label>
                    <p className="text-sm text-muted-foreground mt-1">₹{selectedDoctor.consultationFee}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">Commission Rate</Label>
                    <p className="text-sm text-muted-foreground mt-1">{selectedDoctor.commissionRate}%</p>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-foreground">Available Branches</Label>
                <p className="text-sm text-muted-foreground mt-1 break-words">
                  {selectedDoctor.branchNames?.join(', ') || selectedDoctor.availableBranches.length + ' branch(es)'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-foreground">Created At</Label>
                  <p className="text-sm text-muted-foreground mt-1 break-words">
                    {new Date(selectedDoctor.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-foreground">Last Updated</Label>
                  <p className="text-sm text-muted-foreground mt-1 break-words">
                    {new Date(selectedDoctor.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Details Dialog */}
      <Dialog open={isEditDetailsOpen} onOpenChange={setIsEditDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">Edit Doctor Details</DialogTitle>
            <DialogDescription className="break-words">Update doctor information and settings</DialogDescription>
          </DialogHeader>
          {editDoctor && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Full Name</Label>
                  <Input
                    id="edit-name"
                    value={editDoctor.name}
                    onChange={(e) => setEditDoctor({ ...editDoctor, name: e.target.value })}
                    placeholder="Dr. John Smith"
                    className="break-words"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Contact Number</Label>
                  <Input
                    id="edit-contact"
                    value={editDoctor.contact}
                    onChange={(e) => setEditDoctor({ ...editDoctor, contact: e.target.value })}
                    placeholder="+91-9999888777"
                    className="break-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-specialization">Specialization</Label>
                  <Select 
                    value={editDoctor.specialization} 
                    onValueChange={(value) => setEditDoctor({ ...editDoctor, specialization: value })}
                  >
                    <SelectTrigger className="break-words">
                      <SelectValue placeholder="Select specialization" />
                    </SelectTrigger>
                    <SelectContent>
                      {specializations.map((spec) => (
                        <SelectItem key={spec} value={spec} className="break-words">
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-consultationFee">Consultation Fee</Label>
                  <Input
                    id="edit-consultationFee"
                    type="number"
                    value={editDoctor.consultationFee}
                    onChange={(e) => setEditDoctor({ ...editDoctor, consultationFee: parseInt(e.target.value) || 0 })}
                    placeholder="800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email Address</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editDoctor.email}
                    onChange={(e) => setEditDoctor({ ...editDoctor, email: e.target.value })}
                    placeholder="doctor@test.com"
                    className="break-all"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-commissionRate">Commission Rate (%)</Label>
                  <Input
                    id="edit-commissionRate"
                    type="number"
                    value={editDoctor.commissionRate}
                    onChange={(e) => setEditDoctor({ ...editDoctor, commissionRate: parseInt(e.target.value) || 0 })}
                    placeholder="20"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-isActive"
                  checked={editDoctor.isActive}
                  onCheckedChange={(checked) => setEditDoctor({ ...editDoctor, isActive: checked })}
                />
                <Label htmlFor="edit-isActive" className="break-words">Active Status</Label>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDetailsOpen(false)} className="w-full sm:w-auto">
                  Cancel
                </Button>
                <Button onClick={handleSaveEditDoctor} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={isViewDetailsOpen} onOpenChange={setIsViewDetailsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">Doctor Details</DialogTitle>
            <DialogDescription className="break-words">
              Comprehensive information about {selectedDoctor?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Name</p>
                      <p className="text-sm font-medium break-words">{selectedDoctor.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Doctor ID</p>
                      <p className="text-sm font-medium break-words">{selectedDoctor.doctorId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Specialization</p>
                      <p className="text-sm font-medium break-words">{selectedDoctor.specialization}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">Contact Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="text-sm font-medium break-all">{selectedDoctor.contact}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium break-all">{selectedDoctor.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Status</p>
                      <Badge className={`${selectedDoctor.isActive ? 'bg-green-600' : 'bg-red-600'}`}>
                        {selectedDoctor.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">Financial Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Consultation Fee</p>
                      <p className="text-sm font-medium">₹{selectedDoctor.consultationFee}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Commission Rate</p>
                      <p className="text-sm font-medium">{selectedDoctor.commissionRate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Branches</p>
                      <p className="text-sm font-medium">{selectedDoctor.availableBranches.length}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm break-words">Branch Assignment</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2 break-words">
                    Available at the following branches:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedDoctor.branchNames?.map((branchName, index) => (
                      <Badge key={index} variant="secondary" className="break-words">
                        {branchName}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-muted-foreground">
                <div>
                  <p className="break-words">Created: {new Date(selectedDoctor.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="break-words">Last Updated: {new Date(selectedDoctor.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
