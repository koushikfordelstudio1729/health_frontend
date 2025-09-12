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
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface LabWorkflowProps {
  user: any
}

export function LabWorkflow({ user }: LabWorkflowProps) {
  const [samples, setSamples] = useState([
    {
      id: "S001",
      orderId: "TO001",
      patientId: "P001",
      patientName: "John Smith",
      testType: "Complete Blood Count",
      sampleType: "Blood",
      collectionDate: "2024-01-15",
      collectionTime: "09:30",
      status: "Collected",
      priority: "Normal",
      technician: "James Wilson",
      location: "Station A1",
      notes: "Sample collected successfully",
      results: null,
      qcStatus: "Pending",
    },
    {
      id: "S002",
      orderId: "TO002",
      patientId: "P002",
      patientName: "Sarah Johnson",
      testType: "Thyroid Function Test",
      sampleType: "Blood",
      collectionDate: "2024-01-14",
      collectionTime: "14:15",
      status: "Processing",
      priority: "Urgent",
      technician: "Maria Garcia",
      location: "Station B2",
      notes: "Urgent processing required",
      results: null,
      qcStatus: "Passed",
    },
    {
      id: "S003",
      orderId: "TO003",
      patientId: "P001",
      patientName: "John Smith",
      testType: "X-Ray Chest",
      sampleType: "Imaging",
      collectionDate: "2024-01-10",
      collectionTime: "11:00",
      status: "Completed",
      priority: "Normal",
      technician: "David Lee",
      location: "Radiology",
      notes: "Imaging completed",
      results: "Normal chest X-ray, no abnormalities detected",
      qcStatus: "Passed",
    },
  ])

  const [workstations, setWorkstations] = useState([
    {
      id: "WS001",
      name: "Hematology Station A1",
      status: "Active",
      currentSample: "S001",
      technician: "James Wilson",
      equipment: "Automated Cell Counter",
      lastMaintenance: "2024-01-10",
      samplesProcessed: 45,
    },
    {
      id: "WS002",
      name: "Chemistry Station B2",
      status: "Active",
      currentSample: "S002",
      technician: "Maria Garcia",
      equipment: "Chemistry Analyzer",
      lastMaintenance: "2024-01-08",
      samplesProcessed: 32,
    },
    {
      id: "WS003",
      name: "Microbiology Station C1",
      status: "Maintenance",
      currentSample: null,
      technician: null,
      equipment: "Culture Incubator",
      lastMaintenance: "2024-01-15",
      samplesProcessed: 0,
    },
  ])

  const [newSample, setNewSample] = useState({
    orderId: "",
    patientId: "",
    patientName: "",
    testType: "",
    sampleType: "",
    priority: "Normal",
    notes: "",
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [isAddingSample, setIsAddingSample] = useState(false)
  const [selectedSample, setSelectedSample] = useState<any>(null)

  const sampleTypes = ["Blood", "Urine", "Stool", "Saliva", "Tissue", "Imaging", "Swab"]
  const testTypes = [
    "Complete Blood Count",
    "Lipid Panel",
    "Thyroid Function Test",
    "Liver Function Test",
    "Kidney Function Test",
    "Blood Glucose",
    "X-Ray Chest",
    "Ultrasound",
    "CT Scan",
    "MRI",
  ]

  const handleAddSample = () => {
    const sample = {
      id: `S${String(samples.length + 1).padStart(3, "0")}`,
      ...newSample,
      collectionDate: new Date().toISOString().split("T")[0],
      collectionTime: new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
      status: "Collected",
      technician: user.name,
      location: "Collection Area",
      results: null,
      qcStatus: "Pending",
    }
    setSamples([...samples, sample])
    setNewSample({
      orderId: "",
      patientId: "",
      patientName: "",
      testType: "",
      sampleType: "",
      priority: "Normal",
      notes: "",
    })
    setIsAddingSample(false)
  }

  const updateSampleStatus = (sampleId: string, newStatus: string) => {
    setSamples(samples.map((sample) => (sample.id === sampleId ? { ...sample, status: newStatus } : sample)))
  }

  const addSampleResults = (sampleId: string, results: string) => {
    setSamples(
      samples.map((sample) =>
        sample.id === sampleId ? { ...sample, results, status: "Completed", qcStatus: "Passed" } : sample,
      ),
    )
  }

  const filteredSamples = samples.filter((sample) => {
    const matchesSearch =
      sample.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sample.testType.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || sample.status === filterStatus
    const matchesPriority = filterPriority === "all" || sample.priority === filterPriority

    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Collected":
        return "bg-secondary"
      case "Processing":
        return "bg-accent"
      case "Completed":
        return "bg-primary"
      case "Rejected":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "bg-destructive"
      case "High":
        return "bg-secondary"
      case "Normal":
        return "bg-primary"
      case "Low":
        return "bg-muted"
      default:
        return "bg-muted"
    }
  }

  const getWorkstationStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-primary"
      case "Idle":
        return "bg-secondary"
      case "Maintenance":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  const getQCStatusColor = (status: string) => {
    switch (status) {
      case "Passed":
        return "bg-primary"
      case "Failed":
        return "bg-destructive"
      case "Pending":
        return "bg-secondary"
      default:
        return "bg-muted"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Lab Workflow Dashboard</h2>
          <p className="text-muted-foreground">Manage sample processing and lab operations</p>
        </div>
        {(user.role === "admin" || user.role === "lab_technician") && (
          <Dialog open={isAddingSample} onOpenChange={setIsAddingSample}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">Register Sample</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Register New Sample</DialogTitle>
                <DialogDescription>Register a new sample for processing</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="orderId">Order ID</Label>
                    <Input
                      id="orderId"
                      value={newSample.orderId}
                      onChange={(e) => setNewSample({ ...newSample, orderId: e.target.value })}
                      placeholder="TO001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="patientId">Patient ID</Label>
                    <Input
                      id="patientId"
                      value={newSample.patientId}
                      onChange={(e) => setNewSample({ ...newSample, patientId: e.target.value })}
                      placeholder="P001"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patientName">Patient Name</Label>
                  <Input
                    id="patientName"
                    value={newSample.patientName}
                    onChange={(e) => setNewSample({ ...newSample, patientName: e.target.value })}
                    placeholder="John Smith"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="testType">Test Type</Label>
                    <Select onValueChange={(value) => setNewSample({ ...newSample, testType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select test type" />
                      </SelectTrigger>
                      <SelectContent>
                        {testTypes.map((test) => (
                          <SelectItem key={test} value={test}>
                            {test}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sampleType">Sample Type</Label>
                    <Select onValueChange={(value) => setNewSample({ ...newSample, sampleType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select sample type" />
                      </SelectTrigger>
                      <SelectContent>
                        {sampleTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select onValueChange={(value) => setNewSample({ ...newSample, priority: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Collection Notes</Label>
                  <Textarea
                    id="notes"
                    value={newSample.notes}
                    onChange={(e) => setNewSample({ ...newSample, notes: e.target.value })}
                    placeholder="Enter collection notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingSample(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddSample}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newSample.orderId || !newSample.patientId || !newSample.testType}
                >
                  Register Sample
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Tabs defaultValue="samples" className="space-y-4">
        <TabsList>
          <TabsTrigger value="samples">Sample Tracking</TabsTrigger>
          <TabsTrigger value="workstations">Workstations</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="samples" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <Input
              placeholder="Search samples by ID, patient, or test type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Collected">Collected</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Normal">Normal</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
                <span className="text-2xl">🧪</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{samples.length}</div>
                <p className="text-xs text-muted-foreground">All samples</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Processing</CardTitle>
                <span className="text-2xl">⚗️</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{samples.filter((s) => s.status === "Processing").length}</div>
                <p className="text-xs text-muted-foreground">Currently processing</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
                <span className="text-2xl">✅</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{samples.filter((s) => s.status === "Completed").length}</div>
                <p className="text-xs text-muted-foreground">Results ready</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Urgent Priority</CardTitle>
                <span className="text-2xl">🚨</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{samples.filter((s) => s.priority === "Urgent").length}</div>
                <p className="text-xs text-muted-foreground">Urgent samples</p>
              </CardContent>
            </Card>
          </div>

          {/* Samples List */}
          <div className="grid gap-4">
            {filteredSamples.map((sample) => (
              <Card key={sample.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Sample {sample.id}
                        <Badge className={getStatusColor(sample.status)}>{sample.status}</Badge>
                        <Badge className={getPriorityColor(sample.priority)}>{sample.priority}</Badge>
                        <Badge className={getQCStatusColor(sample.qcStatus)}>QC: {sample.qcStatus}</Badge>
                      </CardTitle>
                      <CardDescription>
                        {sample.patientName} • {sample.testType} • {sample.sampleType}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        Collected: {sample.collectionDate} at {sample.collectionTime}
                      </p>
                      <p className="text-sm text-muted-foreground">Location: {sample.location}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">Sample Information</p>
                      <p className="text-sm text-muted-foreground">Order ID: {sample.orderId}</p>
                      <p className="text-sm text-muted-foreground">Patient ID: {sample.patientId}</p>
                      <p className="text-sm text-muted-foreground">Technician: {sample.technician}</p>
                      {sample.notes && <p className="text-sm text-muted-foreground">Notes: {sample.notes}</p>}
                    </div>
                    <div>
                      {sample.results ? (
                        <div>
                          <p className="text-sm font-medium text-foreground">Results</p>
                          <p className="text-sm text-muted-foreground bg-muted p-2 rounded">{sample.results}</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-medium text-foreground">Processing Status</p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Progress</span>
                              <span className="text-sm">
                                {sample.status === "Collected" && "25%"}
                                {sample.status === "Processing" && "75%"}
                                {sample.status === "Completed" && "100%"}
                              </span>
                            </div>
                            <Progress
                              value={
                                sample.status === "Collected"
                                  ? 25
                                  : sample.status === "Processing"
                                    ? 75
                                    : sample.status === "Completed"
                                      ? 100
                                      : 0
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => setSelectedSample(sample)}>
                      View Details
                    </Button>
                    {(user.role === "admin" || user.role === "lab_technician") && sample.status !== "Completed" && (
                      <Select onValueChange={(value) => updateSampleStatus(sample.id, value)}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue placeholder="Update Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Collected">Collected</SelectItem>
                          <SelectItem value="Processing">Processing</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                          <SelectItem value="Rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {(user.role === "admin" || user.role === "lab_technician") && sample.status === "Processing" && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            Add Results
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Sample Results</DialogTitle>
                            <DialogDescription>Enter the results for sample {sample.id}</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="Enter sample results..."
                              onChange={(e) => {
                                const results = e.target.value
                                if (results.trim()) {
                                  addSampleResults(sample.id, results)
                                }
                              }}
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                    <Button variant="outline" size="sm">
                      Print Label
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="workstations" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workstations.map((station) => (
              <Card key={station.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {station.name}
                    <Badge className={getWorkstationStatusColor(station.status)}>{station.status}</Badge>
                  </CardTitle>
                  <CardDescription>{station.equipment}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Current Sample:</span>
                      <span className="text-sm font-medium">{station.currentSample || "None"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Technician:</span>
                      <span className="text-sm font-medium">{station.technician || "Unassigned"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Samples Today:</span>
                      <span className="text-sm font-medium">{station.samplesProcessed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Last Maintenance:</span>
                      <span className="text-sm font-medium">{station.lastMaintenance}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      View Queue
                    </Button>
                    <Button variant="outline" size="sm">
                      Maintenance
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Daily Processing Summary</CardTitle>
                <CardDescription>Today's lab performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Samples Processed</span>
                    <span className="font-bold">77</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Processing Time</span>
                    <span className="font-bold">2.5 hours</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>QC Pass Rate</span>
                    <span className="font-bold">98.7%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Urgent Samples</span>
                    <span className="font-bold">5</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Equipment Status</CardTitle>
                <CardDescription>Current equipment operational status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Active Workstations</span>
                    <span className="font-bold text-primary">2/3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Maintenance Required</span>
                    <span className="font-bold text-destructive">1</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Utilization Rate</span>
                    <span className="font-bold">85%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Next Maintenance</span>
                    <span className="font-bold">Jan 20, 2024</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {filteredSamples.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No samples found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
