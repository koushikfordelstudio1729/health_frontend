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
import { Checkbox } from "@/components/ui/checkbox"

interface TestOrderManagementProps {
  user: any
}

export function TestOrderManagement({ user }: TestOrderManagementProps) {
  const [testOrders, setTestOrders] = useState([
    {
      id: "TO001",
      patientId: "P001",
      patientName: "John Smith",
      doctorId: "D001",
      doctorName: "Dr. Michael Chen",
      tests: ["Complete Blood Count", "Lipid Panel"],
      priority: "Normal",
      status: "Pending",
      orderDate: "2024-01-15",
      expectedDate: "2024-01-17",
      notes: "Routine checkup tests",
      results: null,
      cost: 150.0,
    },
    {
      id: "TO002",
      patientId: "P002",
      patientName: "Sarah Johnson",
      doctorId: "D002",
      doctorName: "Dr. Sarah Johnson",
      tests: ["Thyroid Function Test"],
      priority: "Urgent",
      status: "In Progress",
      orderDate: "2024-01-14",
      expectedDate: "2024-01-16",
      notes: "Follow-up for thyroid symptoms",
      results: null,
      cost: 85.0,
    },
    {
      id: "TO003",
      patientId: "P001",
      patientName: "John Smith",
      doctorId: "D001",
      doctorName: "Dr. Michael Chen",
      tests: ["X-Ray Chest"],
      priority: "Normal",
      status: "Completed",
      orderDate: "2024-01-10",
      expectedDate: "2024-01-12",
      notes: "Chest pain investigation",
      results: "Normal chest X-ray, no abnormalities detected",
      cost: 120.0,
    },
  ])

  const [newOrder, setNewOrder] = useState({
    patientId: "",
    patientName: "",
    doctorId: "",
    doctorName: "",
    tests: [] as string[],
    priority: "Normal",
    notes: "",
    expectedDate: "",
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [isAddingOrder, setIsAddingOrder] = useState(false)

  const availableTests = [
    { name: "Complete Blood Count", cost: 45 },
    { name: "Lipid Panel", cost: 65 },
    { name: "Thyroid Function Test", cost: 85 },
    { name: "Liver Function Test", cost: 75 },
    { name: "Kidney Function Test", cost: 70 },
    { name: "Blood Glucose", cost: 25 },
    { name: "HbA1c", cost: 55 },
    { name: "X-Ray Chest", cost: 120 },
    { name: "X-Ray Abdomen", cost: 130 },
    { name: "ECG", cost: 80 },
    { name: "Echocardiogram", cost: 200 },
    { name: "Ultrasound Abdomen", cost: 150 },
    { name: "CT Scan Head", cost: 400 },
    { name: "MRI Brain", cost: 800 },
    { name: "Urine Analysis", cost: 35 },
  ]

  const mockPatients = [
    { id: "P001", name: "John Smith" },
    { id: "P002", name: "Sarah Johnson" },
    { id: "P003", name: "Mike Wilson" },
  ]

  const mockDoctors = [
    { id: "D001", name: "Dr. Michael Chen" },
    { id: "D002", name: "Dr. Sarah Johnson" },
    { id: "D003", name: "Dr. Robert Williams" },
  ]

  const handleAddOrder = () => {
    const totalCost = newOrder.tests.reduce((sum, testName) => {
      const test = availableTests.find((t) => t.name === testName)
      return sum + (test?.cost || 0)
    }, 0)

    const order = {
      id: `TO${String(testOrders.length + 1).padStart(3, "0")}`,
      ...newOrder,
      status: "Pending",
      orderDate: new Date().toISOString().split("T")[0],
      results: null,
      cost: totalCost,
    }
    setTestOrders([...testOrders, order])
    setNewOrder({
      patientId: "",
      patientName: "",
      doctorId: "",
      doctorName: "",
      tests: [],
      priority: "Normal",
      notes: "",
      expectedDate: "",
    })
    setIsAddingOrder(false)
  }

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    setTestOrders(testOrders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)))
  }

  const addTestResults = (orderId: string, results: string) => {
    setTestOrders(
      testOrders.map((order) => (order.id === orderId ? { ...order, results, status: "Completed" } : order)),
    )
  }

  const handleTestSelection = (testName: string, checked: boolean) => {
    if (checked) {
      setNewOrder({ ...newOrder, tests: [...newOrder.tests, testName] })
    } else {
      setNewOrder({ ...newOrder, tests: newOrder.tests.filter((t) => t !== testName) })
    }
  }

  const filteredOrders = testOrders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.doctorName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || order.status === filterStatus
    const matchesPriority = filterPriority === "all" || order.priority === filterPriority

    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-secondary"
      case "In Progress":
        return "bg-accent"
      case "Completed":
        return "bg-primary"
      case "Cancelled":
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

  const calculateTotalCost = () => {
    return newOrder.tests.reduce((sum, testName) => {
      const test = availableTests.find((t) => t.name === testName)
      return sum + (test?.cost || 0)
    }, 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Test Order Management</h2>
          <p className="text-muted-foreground">Manage lab test orders and track results</p>
        </div>
        {(user.role === "admin" || user.role === "doctor" || user.role === "nurse") && (
          <Dialog open={isAddingOrder} onOpenChange={setIsAddingOrder}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">Create New Order</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Test Order</DialogTitle>
                <DialogDescription>Order lab tests for a patient</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patient">Patient</Label>
                    <Select
                      onValueChange={(value) => {
                        const patient = mockPatients.find((p) => p.id === value)
                        setNewOrder({ ...newOrder, patientId: value, patientName: patient?.name || "" })
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockPatients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.name} ({patient.id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="doctor">Ordering Doctor</Label>
                    <Select
                      onValueChange={(value) => {
                        const doctor = mockDoctors.find((d) => d.id === value)
                        setNewOrder({ ...newOrder, doctorId: value, doctorName: doctor?.name || "" })
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select doctor" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockDoctors.map((doctor) => (
                          <SelectItem key={doctor.id} value={doctor.id}>
                            {doctor.name} ({doctor.id})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select onValueChange={(value) => setNewOrder({ ...newOrder, priority: value })}>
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
                    <Label htmlFor="expectedDate">Expected Completion Date</Label>
                    <Input
                      id="expectedDate"
                      type="date"
                      value={newOrder.expectedDate}
                      onChange={(e) => setNewOrder({ ...newOrder, expectedDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Select Tests</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-4">
                    {availableTests.map((test) => (
                      <div key={test.name} className="flex items-center space-x-2">
                        <Checkbox
                          id={test.name}
                          checked={newOrder.tests.includes(test.name)}
                          onCheckedChange={(checked) => handleTestSelection(test.name, checked as boolean)}
                        />
                        <Label htmlFor={test.name} className="text-sm flex-1">
                          {test.name} - ${test.cost}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {newOrder.tests.length > 0 && (
                    <div className="mt-2 p-2 bg-muted rounded">
                      <p className="text-sm font-medium">Selected Tests: {newOrder.tests.length}</p>
                      <p className="text-sm text-muted-foreground">Total Cost: ${calculateTotalCost()}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Clinical Notes</Label>
                  <Textarea
                    id="notes"
                    value={newOrder.notes}
                    onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
                    placeholder="Enter clinical notes or reason for tests..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingOrder(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddOrder}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newOrder.patientId || !newOrder.doctorId || newOrder.tests.length === 0}
                >
                  Create Order
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="Search by order ID, patient, or doctor..."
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
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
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
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <span className="text-2xl">📋</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testOrders.length}</div>
            <p className="text-xs text-muted-foreground">All test orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <span className="text-2xl">⏳</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testOrders.filter((o) => o.status === "Pending").length}</div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <span className="text-2xl">🔬</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testOrders.filter((o) => o.status === "In Progress").length}</div>
            <p className="text-xs text-muted-foreground">Currently processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <span className="text-2xl">✅</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{testOrders.filter((o) => o.status === "Completed").length}</div>
            <p className="text-xs text-muted-foreground">Results available</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <div className="grid gap-4">
        {filteredOrders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Order {order.id}
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    <Badge className={getPriorityColor(order.priority)}>{order.priority}</Badge>
                  </CardTitle>
                  <CardDescription>
                    Patient: {order.patientName} • Doctor: {order.doctorName} • Cost: ${order.cost}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Ordered: {order.orderDate}</p>
                  <p className="text-sm text-muted-foreground">Expected: {order.expectedDate}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Ordered Tests</p>
                  <div className="space-y-1">
                    {order.tests.map((test, index) => (
                      <Badge key={index} variant="outline" className="mr-1 mb-1">
                        {test}
                      </Badge>
                    ))}
                  </div>
                  {order.notes && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-foreground">Clinical Notes</p>
                      <p className="text-sm text-muted-foreground">{order.notes}</p>
                    </div>
                  )}
                </div>
                <div>
                  {order.results ? (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Test Results</p>
                      <p className="text-sm text-muted-foreground bg-muted p-2 rounded">{order.results}</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Status</p>
                      <p className="text-sm text-muted-foreground">
                        {order.status === "Pending" && "Waiting for lab processing"}
                        {order.status === "In Progress" && "Tests are being processed"}
                        {order.status === "Completed" && "Results are ready"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm">
                  View Details
                </Button>
                {(user.role === "admin" || user.role === "lab_technician") && order.status !== "Completed" && (
                  <Select onValueChange={(value) => updateOrderStatus(order.id, value)}>
                    <SelectTrigger className="w-32 h-8">
                      <SelectValue placeholder="Update Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {(user.role === "admin" || user.role === "lab_technician") && order.status === "In Progress" && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        Add Results
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Test Results</DialogTitle>
                        <DialogDescription>Enter the test results for order {order.id}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Textarea
                          placeholder="Enter test results..."
                          onChange={(e) => {
                            const results = e.target.value
                            if (results.trim()) {
                              addTestResults(order.id, results)
                            }
                          }}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                <Button variant="outline" size="sm">
                  Print Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No test orders found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
