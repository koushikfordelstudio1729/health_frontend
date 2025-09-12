"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, FileText, Calculator, User, TestTube } from "lucide-react"

interface OPDWorkflowProps {
  selectedBranch: string
  userRole: string
}

export function OPDWorkflow({ selectedBranch, userRole }: OPDWorkflowProps) {
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  const [activeTab, setActiveTab] = useState("register")
  const [patients, setPatients] = useState([
    {
      id: "P001",
      name: "John Smith",
      age: 35,
      phone: "123-456-7890",
      consultationFee: 500,
      doctorCommission: 200,
      tests: [],
      status: "consultation_pending",
      registeredAt: new Date().toISOString(),
    },
  ])

  const [selectedPatient, setSelectedPatient] = useState(null)
  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    phone: "",
    address: "",
    consultationFee: 500,
    doctorName: "",
  })

  const availableTests = [
    { id: "CBC", name: "Complete Blood Count", price: 300 },
    { id: "LFT", name: "Liver Function Test", price: 450 },
    { id: "KFT", name: "Kidney Function Test", price: 400 },
    { id: "LIPID", name: "Lipid Profile", price: 350 },
    { id: "THYROID", name: "Thyroid Function Test", price: 500 },
    { id: "DIABETES", name: "Diabetes Panel", price: 250 },
    { id: "URINE", name: "Urine Analysis", price: 150 },
    { id: "XRAY", name: "X-Ray Chest", price: 800 },
  ]

  const doctors = [
    { name: "Dr. Michael Chen", commission: 200 },
    { name: "Dr. Sarah Wilson", commission: 250 },
    { name: "Dr. Ahmed Khan", commission: 180 },
    { name: "Dr. Lisa Rodriguez", commission: 220 },
  ]

  const handleRegisterPatient = () => {
    const doctorCommission = doctors.find((d) => d.name === newPatient.doctorName)?.commission || 0
    const patient = {
      id: `P${String(patients.length + 1).padStart(3, "0")}`,
      ...newPatient,
      age: Number.parseInt(newPatient.age),
      doctorCommission,
      tests: [],
      status: "consultation_pending",
      registeredAt: new Date().toISOString(),
    }
    setPatients([...patients, patient])
    setNewPatient({ name: "", age: "", phone: "", address: "", consultationFee: 500, doctorName: "" })
  }

  const handleAddTests = (patientId: string, selectedTests: string[]) => {
    setPatients(
      patients.map((p) => {
        if (p.id === patientId) {
          const newTests = selectedTests.map((testId) => {
            const test = availableTests.find((t) => t.id === testId)
            return {
              id: testId,
              name: test?.name || "",
              price: test?.price || 0,
              status: "ordered",
              orderedAt: new Date().toISOString(),
            }
          })
          return { ...p, tests: [...p.tests, ...newTests], status: "tests_ordered" }
        }
        return p
      }),
    )
  }

  const getTotalTestPrice = (tests: any[]) => {
    return tests.reduce((sum, test) => sum + test.price, 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">OPD Management</h2>
          <p className="text-muted-foreground">Manage patient registration, consultations, and test orders</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Branch: {branchName}
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="register">Patient Registration</TabsTrigger>
          <TabsTrigger value="consultation">Post Consultation</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="patients">Patient List</TabsTrigger>
        </TabsList>

        <TabsContent value="register" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Register New Patient
              </CardTitle>
              <CardDescription>Register patient and create consultation bill with empty prescription</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Patient Name</Label>
                  <Input
                    id="name"
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    placeholder="Enter patient name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={newPatient.age}
                    onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                    placeholder="Enter age"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor">Consulting Doctor</Label>
                  <Select onValueChange={(value) => setNewPatient({ ...newPatient, doctorName: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.name} value={doctor.name}>
                          {doctor.name} (Commission: ₹{doctor.commission})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fee">Consultation Fee</Label>
                  <Input
                    id="fee"
                    type="number"
                    value={newPatient.consultationFee}
                    onChange={(e) => setNewPatient({ ...newPatient, consultationFee: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={newPatient.address}
                  onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })}
                  placeholder="Enter patient address"
                />
              </div>
              <Button
                onClick={handleRegisterPatient}
                disabled={!newPatient.name || !newPatient.age || !newPatient.doctorName}
                className="w-full"
              >
                Register Patient & Generate Consultation Bill
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consultation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Post Consultation - Add Tests
              </CardTitle>
              <CardDescription>After doctor consultation, add required tests for patients</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {patients
                  .filter((p) => p.status === "consultation_pending")
                  .map((patient) => (
                    <Card key={patient.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">
                              {patient.name} (ID: {patient.id})
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Age: {patient.age} | Doctor: {patient.doctorName}
                            </p>
                          </div>
                          <Badge variant="secondary">Consultation Done</Badge>
                        </div>

                        <TestOrderDialog
                          patient={patient}
                          availableTests={availableTests}
                          onAddTests={handleAddTests}
                        />
                      </CardContent>
                    </Card>
                  ))}

                {patients.filter((p) => p.status === "consultation_pending").length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No patients pending test orders</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Patient Billing
              </CardTitle>
              <CardDescription>
                Generate bills for consultation and tests (doctor commission not shown to patient)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {patients
                  .filter((p) => p.tests.length > 0)
                  .map((patient) => (
                    <Card key={patient.id} className="border-l-4 border-l-green-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">
                              {patient.name} (ID: {patient.id})
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Doctor: {patient.doctorName} | Commission: ₹{patient.doctorCommission}
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            <FileText className="h-4 w-4 mr-2" />
                            Print Bill
                          </Button>
                        </div>

                        <div className="bg-muted p-4 rounded-lg">
                          <h5 className="font-medium mb-2">Patient Bill (What patient sees)</h5>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span>Consultation Fee:</span>
                              <span>₹{patient.consultationFee}</span>
                            </div>
                            {patient.tests.map((test, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span>{test.name}:</span>
                                <span>₹{test.price}</span>
                              </div>
                            ))}
                            <div className="border-t pt-1 font-medium flex justify-between">
                              <span>Total Amount:</span>
                              <span>₹{patient.consultationFee + getTotalTestPrice(patient.tests)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg mt-2">
                          <h5 className="font-medium mb-2 text-blue-800">Internal Record (Staff only)</h5>
                          <div className="space-y-1 text-sm text-blue-700">
                            <div className="flex justify-between">
                              <span>Doctor Commission ({patient.doctorName}):</span>
                              <span>₹{patient.doctorCommission}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Net Revenue:</span>
                              <span>
                                ₹{patient.consultationFee + getTotalTestPrice(patient.tests) - patient.doctorCommission}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Patients</CardTitle>
              <CardDescription>View all registered patients and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Tests</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell className="font-medium">{patient.id}</TableCell>
                      <TableCell>{patient.name}</TableCell>
                      <TableCell>{patient.doctorName}</TableCell>
                      <TableCell>{patient.tests.length} tests</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            patient.status === "consultation_pending"
                              ? "secondary"
                              : patient.status === "tests_ordered"
                                ? "default"
                                : "outline"
                          }
                        >
                          {patient.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>₹{patient.consultationFee + getTotalTestPrice(patient.tests)}</TableCell>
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

function TestOrderDialog({ patient, availableTests, onAddTests }: any) {
  const [selectedTests, setSelectedTests] = useState<string[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const handleAddTests = () => {
    onAddTests(patient.id, selectedTests)
    setSelectedTests([])
    setIsOpen(false)
  }

  const getTotalPrice = () => {
    return selectedTests.reduce((sum, testId) => {
      const test = availableTests.find((t: any) => t.id === testId)
      return sum + (test?.price || 0)
    }, 0)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Tests for {patient.name}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Tests for {patient.name}</DialogTitle>
          <DialogDescription>Select the tests prescribed by the doctor</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
            {availableTests.map((test: any) => (
              <div key={test.id} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={test.id}
                  checked={selectedTests.includes(test.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedTests([...selectedTests, test.id])
                    } else {
                      setSelectedTests(selectedTests.filter((id) => id !== test.id))
                    }
                  }}
                  className="rounded"
                />
                <label htmlFor={test.id} className="text-sm flex-1 cursor-pointer">
                  {test.name} - ₹{test.price}
                </label>
              </div>
            ))}
          </div>

          {selectedTests.length > 0 && (
            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-medium mb-2">Selected Tests:</h4>
              <div className="space-y-1 text-sm">
                {selectedTests.map((testId) => {
                  const test = availableTests.find((t: any) => t.id === testId)
                  return (
                    <div key={testId} className="flex justify-between">
                      <span>{test?.name}</span>
                      <span>₹{test?.price}</span>
                    </div>
                  )
                })}
                <div className="border-t pt-1 font-medium flex justify-between">
                  <span>Total Test Cost:</span>
                  <span>₹{getTotalPrice()}</span>
                </div>
              </div>
            </div>
          )}

          <Button onClick={handleAddTests} disabled={selectedTests.length === 0} className="w-full">
            Add Selected Tests
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
