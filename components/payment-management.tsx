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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface PaymentManagementProps {
  user: any
}

export function PaymentManagement({ user }: PaymentManagementProps) {
  const [invoices, setInvoices] = useState([
    {
      id: "INV001",
      patientId: "P001",
      patientName: "John Smith",
      services: [
        { name: "Complete Blood Count", cost: 45 },
        { name: "Lipid Panel", cost: 65 },
        { name: "Consultation Fee", cost: 150 },
      ],
      totalAmount: 260,
      paidAmount: 260,
      status: "Paid",
      paymentMethod: "Credit Card",
      issueDate: "2024-01-15",
      dueDate: "2024-01-30",
      paidDate: "2024-01-16",
      notes: "Routine checkup payment",
    },
    {
      id: "INV002",
      patientId: "P002",
      patientName: "Sarah Johnson",
      services: [
        { name: "Thyroid Function Test", cost: 85 },
        { name: "Consultation Fee", cost: 150 },
      ],
      totalAmount: 235,
      paidAmount: 100,
      status: "Partial",
      paymentMethod: "Cash",
      issueDate: "2024-01-14",
      dueDate: "2024-01-29",
      paidDate: null,
      notes: "Partial payment received",
    },
    {
      id: "INV003",
      patientId: "P003",
      patientName: "Mike Wilson",
      services: [
        { name: "X-Ray Chest", cost: 120 },
        { name: "Emergency Consultation", cost: 200 },
      ],
      totalAmount: 320,
      paidAmount: 0,
      status: "Pending",
      paymentMethod: null,
      issueDate: "2024-01-13",
      dueDate: "2024-01-28",
      paidDate: null,
      notes: "Emergency visit - insurance pending",
    },
  ])

  const [payments, setPayments] = useState([
    {
      id: "PAY001",
      invoiceId: "INV001",
      patientName: "John Smith",
      amount: 260,
      method: "Credit Card",
      date: "2024-01-16",
      status: "Completed",
      transactionId: "TXN123456789",
      processedBy: "System",
    },
    {
      id: "PAY002",
      invoiceId: "INV002",
      patientName: "Sarah Johnson",
      amount: 100,
      method: "Cash",
      date: "2024-01-14",
      status: "Completed",
      transactionId: "CASH001",
      processedBy: "Reception",
    },
  ])

  const [newInvoice, setNewInvoice] = useState({
    patientId: "",
    patientName: "",
    services: [] as { name: string; cost: number }[],
    notes: "",
  })

  const [newPayment, setNewPayment] = useState({
    invoiceId: "",
    amount: "",
    method: "",
    notes: "",
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddingInvoice, setIsAddingInvoice] = useState(false)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)

  const serviceOptions = [
    { name: "Consultation Fee", cost: 150 },
    { name: "Emergency Consultation", cost: 200 },
    { name: "Follow-up Visit", cost: 100 },
    { name: "Complete Blood Count", cost: 45 },
    { name: "Lipid Panel", cost: 65 },
    { name: "Thyroid Function Test", cost: 85 },
    { name: "Liver Function Test", cost: 75 },
    { name: "X-Ray Chest", cost: 120 },
    { name: "X-Ray Abdomen", cost: 130 },
    { name: "Ultrasound", cost: 150 },
    { name: "ECG", cost: 80 },
    { name: "CT Scan", cost: 400 },
    { name: "MRI", cost: 800 },
  ]

  const mockPatients = [
    { id: "P001", name: "John Smith" },
    { id: "P002", name: "Sarah Johnson" },
    { id: "P003", name: "Mike Wilson" },
    { id: "P004", name: "Emily Davis" },
  ]

  const handleAddInvoice = () => {
    const totalAmount = newInvoice.services.reduce((sum, service) => sum + service.cost, 0)
    const invoice = {
      id: `INV${String(invoices.length + 1).padStart(3, "0")}`,
      ...newInvoice,
      totalAmount,
      paidAmount: 0,
      status: "Pending",
      paymentMethod: null,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 15 days from now
      paidDate: null,
    }
    setInvoices([...invoices, invoice])
    setNewInvoice({
      patientId: "",
      patientName: "",
      services: [],
      notes: "",
    })
    setIsAddingInvoice(false)
  }

  const handleProcessPayment = () => {
    const invoice = invoices.find((inv) => inv.id === newPayment.invoiceId)
    if (!invoice) return

    const paymentAmount = Number.parseFloat(newPayment.amount)
    const newPaidAmount = invoice.paidAmount + paymentAmount

    // Update invoice
    const updatedInvoices = invoices.map((inv) => {
      if (inv.id === newPayment.invoiceId) {
        return {
          ...inv,
          paidAmount: newPaidAmount,
          status: newPaidAmount >= inv.totalAmount ? "Paid" : newPaidAmount > 0 ? "Partial" : "Pending",
          paymentMethod: newPayment.method,
          paidDate: newPaidAmount >= inv.totalAmount ? new Date().toISOString().split("T")[0] : inv.paidDate,
        }
      }
      return inv
    })
    setInvoices(updatedInvoices)

    // Add payment record
    const payment = {
      id: `PAY${String(payments.length + 1).padStart(3, "0")}`,
      invoiceId: newPayment.invoiceId,
      patientName: invoice.patientName,
      amount: paymentAmount,
      method: newPayment.method,
      date: new Date().toISOString().split("T")[0],
      status: "Completed",
      transactionId: `TXN${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      processedBy: user.name,
    }
    setPayments([...payments, payment])

    setNewPayment({
      invoiceId: "",
      amount: "",
      method: "",
      notes: "",
    })
    setIsProcessingPayment(false)
  }

  const addServiceToInvoice = (service: { name: string; cost: number }) => {
    setNewInvoice({
      ...newInvoice,
      services: [...newInvoice.services, service],
    })
  }

  const removeServiceFromInvoice = (index: number) => {
    setNewInvoice({
      ...newInvoice,
      services: newInvoice.services.filter((_, i) => i !== index),
    })
  }

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.patientName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || invoice.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-primary"
      case "Partial":
        return "bg-secondary"
      case "Pending":
        return "bg-accent"
      case "Overdue":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  const getTotalRevenue = () => {
    return invoices.reduce((sum, invoice) => sum + invoice.paidAmount, 0)
  }

  const getPendingAmount = () => {
    return invoices.reduce((sum, invoice) => sum + (invoice.totalAmount - invoice.paidAmount), 0)
  }

  const getMonthlyRevenue = () => {
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    return payments
      .filter((payment) => {
        const paymentDate = new Date(payment.date)
        return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear
      })
      .reduce((sum, payment) => sum + payment.amount, 0)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Payment & Financial Management</h2>
          <p className="text-muted-foreground">Manage billing, payments, and financial tracking</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddingInvoice} onOpenChange={setIsAddingInvoice}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">Create Invoice</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
                <DialogDescription>Generate an invoice for patient services</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patient">Patient</Label>
                    <Select
                      onValueChange={(value) => {
                        const patient = mockPatients.find((p) => p.id === value)
                        setNewInvoice({ ...newInvoice, patientId: value, patientName: patient?.name || "" })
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
                </div>

                <div className="space-y-2">
                  <Label>Add Services</Label>
                  <Select
                    onValueChange={(value) => {
                      const service = serviceOptions.find((s) => s.name === value)
                      if (service) addServiceToInvoice(service)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select service to add" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceOptions.map((service) => (
                        <SelectItem key={service.name} value={service.name}>
                          {service.name} - ${service.cost}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {newInvoice.services.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Services</Label>
                    <div className="border rounded-lg p-4 space-y-2">
                      {newInvoice.services.map((service, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm">
                            {service.name} - ${service.cost}
                          </span>
                          <Button variant="outline" size="sm" onClick={() => removeServiceFromInvoice(index)}>
                            Remove
                          </Button>
                        </div>
                      ))}
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between font-medium">
                          <span>Total Amount:</span>
                          <span>${newInvoice.services.reduce((sum, service) => sum + service.cost, 0)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={newInvoice.notes}
                    onChange={(e) => setNewInvoice({ ...newInvoice, notes: e.target.value })}
                    placeholder="Enter billing notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddingInvoice(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleAddInvoice}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newInvoice.patientId || newInvoice.services.length === 0}
                >
                  Create Invoice
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isProcessingPayment} onOpenChange={setIsProcessingPayment}>
            <DialogTrigger asChild>
              <Button variant="outline">Process Payment</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Process Payment</DialogTitle>
                <DialogDescription>Record a payment for an invoice</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="invoice">Invoice</Label>
                  <Select onValueChange={(value) => setNewPayment({ ...newPayment, invoiceId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select invoice" />
                    </SelectTrigger>
                    <SelectContent>
                      {invoices
                        .filter((inv) => inv.status !== "Paid")
                        .map((invoice) => (
                          <SelectItem key={invoice.id} value={invoice.id}>
                            {invoice.id} - {invoice.patientName} (${invoice.totalAmount - invoice.paidAmount} due)
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={newPayment.amount}
                      onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="method">Payment Method</Label>
                    <Select onValueChange={(value) => setNewPayment({ ...newPayment, method: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Credit Card">Credit Card</SelectItem>
                        <SelectItem value="Debit Card">Debit Card</SelectItem>
                        <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                        <SelectItem value="Insurance">Insurance</SelectItem>
                        <SelectItem value="Check">Check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentNotes">Notes</Label>
                  <Textarea
                    id="paymentNotes"
                    value={newPayment.notes}
                    onChange={(e) => setNewPayment({ ...newPayment, notes: e.target.value })}
                    placeholder="Enter payment notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsProcessingPayment(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleProcessPayment}
                  className="bg-primary hover:bg-primary/90"
                  disabled={!newPayment.invoiceId || !newPayment.amount || !newPayment.method}
                >
                  Process Payment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="invoices" className="space-y-4">
        <TabsList>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="reports">Financial Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <Input
              placeholder="Search invoices by ID or patient name..."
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
                <SelectItem value="Partial">Partial</SelectItem>
                <SelectItem value="Paid">Paid</SelectItem>
                <SelectItem value="Overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <span className="text-2xl">💰</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getTotalRevenue().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">All time revenue</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
                <span className="text-2xl">⏳</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getPendingAmount().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Outstanding payments</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <span className="text-2xl">📊</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${getMonthlyRevenue().toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
                <span className="text-2xl">📄</span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{invoices.length}</div>
                <p className="text-xs text-muted-foreground">All invoices</p>
              </CardContent>
            </Card>
          </div>

          {/* Invoices List */}
          <div className="grid gap-4">
            {filteredInvoices.map((invoice) => (
              <Card key={invoice.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Invoice {invoice.id}
                        <Badge className={getStatusColor(invoice.status)}>{invoice.status}</Badge>
                      </CardTitle>
                      <CardDescription>
                        Patient: {invoice.patientName} • Total: ${invoice.totalAmount} • Paid: ${invoice.paidAmount}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Issued: {invoice.issueDate}</p>
                      <p className="text-sm text-muted-foreground">Due: {invoice.dueDate}</p>
                      {invoice.paidDate && <p className="text-sm text-muted-foreground">Paid: {invoice.paidDate}</p>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Services</p>
                      <div className="space-y-1">
                        {invoice.services.map((service, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{service.name}</span>
                            <span>${service.cost}</span>
                          </div>
                        ))}
                      </div>
                      {invoice.notes && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-foreground">Notes</p>
                          <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground mb-2">Payment Information</p>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Total Amount:</span>
                          <span className="font-medium">${invoice.totalAmount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Paid Amount:</span>
                          <span className="font-medium">${invoice.paidAmount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Outstanding:</span>
                          <span className="font-medium">${invoice.totalAmount - invoice.paidAmount}</span>
                        </div>
                        {invoice.paymentMethod && (
                          <div className="flex justify-between">
                            <span>Method:</span>
                            <span className="font-medium">{invoice.paymentMethod}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      Print Invoice
                    </Button>
                    {invoice.status !== "Paid" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setNewPayment({ ...newPayment, invoiceId: invoice.id })
                          setIsProcessingPayment(true)
                        }}
                      >
                        Record Payment
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      Send Reminder
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>Recent payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payment ID</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.id}</TableCell>
                      <TableCell>{payment.invoiceId}</TableCell>
                      <TableCell>{payment.patientName}</TableCell>
                      <TableCell>${payment.amount}</TableCell>
                      <TableCell>{payment.method}</TableCell>
                      <TableCell>{payment.date}</TableCell>
                      <TableCell>
                        <Badge className="bg-primary">{payment.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Summary</CardTitle>
                <CardDescription>Financial performance overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Revenue (All Time)</span>
                    <span className="font-bold text-lg">${getTotalRevenue().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Monthly Revenue</span>
                    <span className="font-bold text-lg">${getMonthlyRevenue().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Outstanding Payments</span>
                    <span className="font-bold text-lg text-destructive">${getPendingAmount().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Collection Rate</span>
                    <span className="font-bold text-lg">
                      {((getTotalRevenue() / (getTotalRevenue() + getPendingAmount())) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
                <CardDescription>Breakdown by payment method</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["Credit Card", "Cash", "Insurance", "Bank Transfer"].map((method) => {
                    const methodPayments = payments.filter((p) => p.method === method)
                    const methodTotal = methodPayments.reduce((sum, p) => sum + p.amount, 0)
                    const percentage = getTotalRevenue() > 0 ? (methodTotal / getTotalRevenue()) * 100 : 0

                    return (
                      <div key={method} className="flex justify-between items-center">
                        <span>{method}</span>
                        <div className="text-right">
                          <span className="font-bold">${methodTotal.toLocaleString()}</span>
                          <span className="text-sm text-muted-foreground ml-2">({percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {filteredInvoices.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No invoices found matching your search criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
