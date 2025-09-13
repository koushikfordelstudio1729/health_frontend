"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { UserPlus, FileText, TestTube, QrCode, Printer } from "lucide-react"
import { showToast } from "@/lib/toast"

interface EnhancedOPDWorkflowProps {
  selectedBranch: string
}

export function EnhancedOPDWorkflow({ selectedBranch }: EnhancedOPDWorkflowProps) {
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  const [patients, setPatients] = useState([
    {
      id: "P001",
      name: "John Smith",
      age: 35,
      dob: "1989-05-15",
      contact: "9876543210",
      gender: "Male",
      address: "123 Main St, City",
      doctor: "Dr. Sarah Johnson",
      referralDoctor: "Dr. Mike Wilson",
      opdFees: 500,
      paymentMode: "Cash",
      registeredAt: "2024-01-15T10:30:00Z",
      status: "registered",
      nextVisit: null,
      tests: [],
      totalBill: 500,
      doctorCommission: 100,
    },
  ])

  const [availableTests, setAvailableTests] = useState([
    { id: "TEST001", name: "Complete Blood Count", category: "Pathology", rate: 500 },
    { id: "TEST002", name: "Liver Function Test", category: "Pathology", rate: 800 },
    { id: "TEST003", name: "Thyroid Function Test", category: "Pathology", rate: 600 },
    { id: "TEST004", name: "X-Ray Chest", category: "Radiology", rate: 300 },
    { id: "TEST005", name: "ECG", category: "Cardiology", rate: 200 },
  ])

  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    dob: "",
    contact: "",
    gender: "",
    address: "",
    doctor: "",
    referralDoctor: "",
    opdFees: 500,
    paymentMode: "Cash",
  })

  const [selectedPatientForTests, setSelectedPatientForTests] = useState<string | null>(null)
  const [selectedTests, setSelectedTests] = useState<string[]>([])
  const [doctorCommission, setDoctorCommission] = useState(0)

  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false)
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false)

  const registerPatient = () => {
    const patient = {
      id: `P${String(patients.length + 1).padStart(3, "0")}`,
      ...newPatient,
      age: Number.parseInt(newPatient.age),
      registeredAt: new Date().toISOString(),
      status: "registered",
      nextVisit: null,
      tests: [],
      totalBill: newPatient.opdFees,
      doctorCommission: 0,
    }
    setPatients([...patients, patient])
    setNewPatient({
      name: "",
      age: "",
      dob: "",
      contact: "",
      gender: "",
      address: "",
      doctor: "",
      referralDoctor: "",
      opdFees: 500,
      paymentMode: "Cash",
    })
    setIsRegisterDialogOpen(false)
  }

  const addTestsToPatient = () => {
    if (!selectedPatientForTests) return

    const testsToAdd = availableTests.filter((test) => selectedTests.includes(test.id))
    const testTotal = testsToAdd.reduce((sum, test) => sum + test.rate, 0)

    setPatients(
      patients.map((patient) => {
        if (patient.id === selectedPatientForTests) {
          return {
            ...patient,
            tests: [
              ...patient.tests,
              ...testsToAdd.map((test) => ({
                ...test,
                status: "ordered",
                qrCode: `QR${Date.now()}${test.id}`,
                orderedAt: new Date().toISOString(),
              })),
            ],
            totalBill: patient.totalBill + testTotal,
            doctorCommission: patient.doctorCommission + doctorCommission,
          }
        }
        return patient
      }),
    )

    setSelectedTests([])
    setDoctorCommission(0)
    setSelectedPatientForTests(null)
    setIsTestDialogOpen(false)
  }

  const generateBill = (patient: any) => {
    const billData = {
      patientId: patient.id,
      patientName: patient.name,
      opdFees: patient.opdFees,
      tests: patient.tests,
      testTotal: patient.tests.reduce((sum: number, test: any) => sum + test.rate, 0),
      totalAmount: patient.totalBill,
      // Note: Doctor commission is tracked but not shown on patient bill
    }
    console.log("Generated Bill:", billData)
    showToast.success(`Bill generated for ${patient.name}. Total: ₹${patient.totalBill}`)
  }

  const printToken = (patient: any) => {
    console.log("Printing token for:", patient)
    showToast.success(`Token printed for ${patient.name} (${patient.id})`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">OPD Workflow</h2>
          <p className="text-muted-foreground">Patient registration, consultation, and test management</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-sm">
            Branch: {branchName}
          </Badge>
          <Dialog open={isRegisterDialogOpen} onOpenChange={setIsRegisterDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Register Patient
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Register New Patient</DialogTitle>
                <DialogDescription>Enter patient details and generate consultation bill</DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    placeholder="Enter patient name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={newPatient.age}
                    onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                    placeholder="Enter age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={newPatient.dob}
                    onChange={(e) => setNewPatient({ ...newPatient, dob: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Number *</Label>
                  <Input
                    id="contact"
                    value={newPatient.contact}
                    onChange={(e) => setNewPatient({ ...newPatient, contact: e.target.value })}
                    placeholder="Enter contact number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select
                    value={newPatient.gender}
                    onValueChange={(value) => setNewPatient({ ...newPatient, gender: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doctor">Consulting Doctor</Label>
                  <Select
                    value={newPatient.doctor}
                    onValueChange={(value) => setNewPatient({ ...newPatient, doctor: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dr. Sarah Johnson">Dr. Sarah Johnson</SelectItem>
                      <SelectItem value="Dr. Mike Wilson">Dr. Mike Wilson</SelectItem>
                      <SelectItem value="Dr. Lisa Chen">Dr. Lisa Chen</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="referral">Referral Doctor</Label>
                  <Select
                    value={newPatient.referralDoctor}
                    onValueChange={(value) => setNewPatient({ ...newPatient, referralDoctor: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select referral doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dr. John Doe">Dr. John Doe</SelectItem>
                      <SelectItem value="Dr. Jane Smith">Dr. Jane Smith</SelectItem>
                      <SelectItem value="Self">Self Referral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment">Payment Mode</Label>
                  <Select
                    value={newPatient.paymentMode}
                    onValueChange={(value) => setNewPatient({ ...newPatient, paymentMode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="Online">Online</SelectItem>
                      <SelectItem value="Cash + Online">Cash + Online</SelectItem>
                      <SelectItem value="Cash + Card">Cash + Card</SelectItem>
                      <SelectItem value="Insurance">Insurance Claim</SelectItem>
                      <SelectItem value="Due">Due</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={newPatient.address}
                    onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                    placeholder="Enter patient address"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fees">OPD Fees (₹)</Label>
                  <Input
                    id="fees"
                    type="number"
                    value={newPatient.opdFees}
                    onChange={(e) => setNewPatient({ ...newPatient, opdFees: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <Button onClick={registerPatient} className="w-full" disabled={!newPatient.name || !newPatient.contact}>
                Register Patient & Generate Bill
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="patients" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="patients">Registered Patients</TabsTrigger>
          <TabsTrigger value="tests">Test Management</TabsTrigger>
          <TabsTrigger value="billing">Billing & Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="patients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Registered Patients</CardTitle>
              <CardDescription>Patients registered for consultation</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Age/Gender</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>OPD Fees</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell className="font-medium">{patient.id}</TableCell>
                      <TableCell>{patient.name}</TableCell>
                      <TableCell>
                        {patient.age}Y / {patient.gender}
                      </TableCell>
                      <TableCell>{patient.contact}</TableCell>
                      <TableCell>{patient.doctor}</TableCell>
                      <TableCell>₹{patient.opdFees}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{patient.paymentMode}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => printToken(patient)}>
                            <Printer className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedPatientForTests(patient.id)
                              setIsTestDialogOpen(true)
                            }}
                          >
                            <TestTube className="h-4 w-4 mr-1" />
                            Add Tests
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

        <TabsContent value="tests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Patient Test Orders</CardTitle>
              <CardDescription>Manage test orders and generate QR codes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Tests Ordered</TableHead>
                    <TableHead>Test Total</TableHead>
                    <TableHead>QR Codes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients
                    .filter((p) => p.tests.length > 0)
                    .map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{patient.name}</p>
                            <p className="text-sm text-muted-foreground">{patient.id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {patient.tests.map((test: any, idx: number) => (
                              <Badge key={idx} variant="outline" className="mr-1">
                                {test.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>₹{patient.tests.reduce((sum: number, test: any) => sum + test.rate, 0)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <QrCode className="h-4 w-4" />
                            <span className="text-sm">{patient.tests.length} QR codes</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Ordered</Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" onClick={() => generateBill(patient)}>
                            <FileText className="h-4 w-4 mr-1" />
                            Generate Bill
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Billing Summary</CardTitle>
              <CardDescription>Daily billing and commission tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    ₹{patients.reduce((sum, p) => sum + p.totalBill, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">₹{patients.reduce((sum, p) => sum + p.opdFees, 0)}</p>
                  <p className="text-sm text-muted-foreground">OPD Revenue</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">
                    ₹{patients.reduce((sum, p) => sum + p.doctorCommission, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Doctor Commission</p>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>OPD Fees</TableHead>
                    <TableHead>Test Amount</TableHead>
                    <TableHead>Total Bill</TableHead>
                    <TableHead>Doctor Commission</TableHead>
                    <TableHead>Payment Mode</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell>{patient.name}</TableCell>
                      <TableCell>₹{patient.opdFees}</TableCell>
                      <TableCell>₹{patient.tests.reduce((sum: number, test: any) => sum + test.rate, 0)}</TableCell>
                      <TableCell className="font-medium">₹{patient.totalBill}</TableCell>
                      <TableCell className="text-muted-foreground">₹{patient.doctorCommission}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{patient.paymentMode}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Tests Dialog */}
      <Dialog open={isTestDialogOpen} onOpenChange={setIsTestDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Tests to Patient</DialogTitle>
            <DialogDescription>
              Select tests and set doctor commission for {patients.find((p) => p.id === selectedPatientForTests)?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Available Tests</Label>
              <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                {availableTests.map((test) => (
                  <div key={test.id} className="flex items-center space-x-2 p-2 border rounded">
                    <Checkbox
                      id={test.id}
                      checked={selectedTests.includes(test.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedTests([...selectedTests, test.id])
                        } else {
                          setSelectedTests(selectedTests.filter((id) => id !== test.id))
                        }
                      }}
                    />
                    <div className="flex-1">
                      <Label htmlFor={test.id} className="text-sm font-medium">
                        {test.name}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {test.category} - ₹{test.rate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedTests.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="commission">Doctor Commission (₹)</Label>
                <Input
                  id="commission"
                  type="number"
                  value={doctorCommission}
                  onChange={(e) => setDoctorCommission(Number.parseInt(e.target.value) || 0)}
                  placeholder="Enter commission amount"
                />
              </div>
            )}

            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm">
                <strong>Selected Tests:</strong> {selectedTests.length}
              </p>
              <p className="text-sm">
                <strong>Test Total:</strong> ₹
                {selectedTests.reduce((sum, testId) => {
                  const test = availableTests.find((t) => t.id === testId)
                  return sum + (test?.rate || 0)
                }, 0)}
              </p>
              <p className="text-sm">
                <strong>Doctor Commission:</strong> ₹{doctorCommission}
              </p>
            </div>

            <Button onClick={addTestsToPatient} disabled={selectedTests.length === 0} className="w-full">
              Add Tests & Generate QR Codes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
