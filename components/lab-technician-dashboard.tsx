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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TestTube, Upload, Clock, CheckCircle, AlertCircle } from "lucide-react"

interface LabTechnicianDashboardProps {
  selectedBranch: string
  userRole: string
}

export function LabTechnicianDashboard({ selectedBranch, userRole }: LabTechnicianDashboardProps) {
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  const [tests, setTests] = useState([
    {
      id: "T001",
      patientId: "P001",
      patientName: "John Smith",
      testName: "Complete Blood Count",
      status: "ordered", // ordered -> sample_collected -> in_progress -> completed
      orderedAt: "2024-01-15T10:30:00Z",
      collectedAt: null,
      priority: "normal",
      reportUrl: null,
      qrCode: "QR001",
      assignedTechnician: "tech1",
      testCategory: "Pathology",
      amount: 500,
    },
    {
      id: "T002",
      patientId: "P001",
      patientName: "John Smith",
      testName: "Liver Function Test",
      status: "sample_collected",
      orderedAt: "2024-01-15T10:30:00Z",
      collectedAt: "2024-01-15T11:00:00Z",
      priority: "urgent",
      reportUrl: null,
      qrCode: "QR002",
      assignedTechnician: "tech1",
      testCategory: "Pathology",
      amount: 800,
    },
    {
      id: "T003",
      patientId: "P002",
      patientName: "Sarah Wilson",
      testName: "Thyroid Function Test",
      status: "in_progress",
      orderedAt: "2024-01-14T14:20:00Z",
      collectedAt: "2024-01-14T15:00:00Z",
      priority: "normal",
      reportUrl: null,
      qrCode: "QR003",
      assignedTechnician: "tech1",
      testCategory: "Pathology",
      amount: 600,
    },
  ])

  const updateTestStatus = (testId: string, newStatus: string) => {
    setTests(
      tests.map((test) => {
        if (test.id === testId) {
          const updatedTest = { ...test, status: newStatus }
          if (newStatus === "sample_collected") {
            updatedTest.collectedAt = new Date().toISOString()
          }
          return updatedTest
        }
        return test
      }),
    )
  }

  const uploadReport = (testId: string, reportFile: File) => {
    // Simulate file upload
    const reportUrl = `reports/${testId}_${reportFile.name}`
    setTests(
      tests.map((test) => {
        if (test.id === testId) {
          return { ...test, status: "completed", reportUrl }
        }
        return test
      }),
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ordered":
        return <AlertCircle className="h-4 w-4 text-orange-500" />
      case "sample_collected":
        return <TestTube className="h-4 w-4 text-blue-500" />
      case "in_progress":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      ordered: "secondary",
      sample_collected: "default",
      in_progress: "outline",
      completed: "default",
    }
    return (
      <Badge variant={variants[status] || "outline"} className="flex items-center gap-1">
        {getStatusIcon(status)}
        {status.replace("_", " ")}
      </Badge>
    )
  }

  const testsByStatus = {
    ordered: tests.filter((t) => t.status === "ordered"),
    sample_collected: tests.filter((t) => t.status === "sample_collected"),
    in_progress: tests.filter((t) => t.status === "in_progress"),
    completed: tests.filter((t) => t.status === "completed"),
  }

  const myTests = tests.filter((test) => test.assignedTechnician === "tech1") // In real app, use current user ID

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lab Technician Dashboard</h2>
          <p className="text-muted-foreground">Manage test samples and update test status</p>
        </div>
        <Badge variant="outline" className="text-sm">
          Branch: {branchName}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-600">{testsByStatus.ordered.length}</p>
                <p className="text-sm text-muted-foreground">Pending Collection</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">{testsByStatus.sample_collected.length}</p>
                <p className="text-sm text-muted-foreground">Ready for Processing</p>
              </div>
              <TestTube className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-yellow-600">{testsByStatus.in_progress.length}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{testsByStatus.completed.length}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">Pending Collection ({testsByStatus.ordered.length})</TabsTrigger>
          <TabsTrigger value="collected">Sample Collected ({testsByStatus.sample_collected.length})</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({testsByStatus.in_progress.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({testsByStatus.completed.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>My Assigned Tests - Pending Sample Collection</CardTitle>
              <CardDescription>Tests assigned to you that need sample collection</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test ID</TableHead>
                    <TableHead>QR Code</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Ordered At</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testsByStatus.ordered.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-medium">{test.id}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{test.qrCode}</Badge>
                      </TableCell>
                      <TableCell>
                        {test.patientName} ({test.patientId})
                      </TableCell>
                      <TableCell>{test.testName}</TableCell>
                      <TableCell>{test.testCategory}</TableCell>
                      <TableCell>
                        <Badge variant={test.priority === "urgent" ? "destructive" : "outline"}>{test.priority}</Badge>
                      </TableCell>
                      <TableCell>{new Date(test.orderedAt).toLocaleString()}</TableCell>
                      <TableCell>
                        <Button size="sm" onClick={() => updateTestStatus(test.id, "sample_collected")}>
                          ✓ Sample Collected
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="collected" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Ready for Processing</CardTitle>
              <CardDescription>Samples collected and ready for lab processing</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test ID</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Collected At</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testsByStatus.sample_collected.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-medium">{test.id}</TableCell>
                      <TableCell>
                        {test.patientName} ({test.patientId})
                      </TableCell>
                      <TableCell>{test.testName}</TableCell>
                      <TableCell>{test.testCategory}</TableCell>
                      <TableCell>{test.collectedAt ? new Date(test.collectedAt).toLocaleString() : "-"}</TableCell>
                      <TableCell>
                        <Button size="sm" onClick={() => updateTestStatus(test.id, "in_progress")}>
                          🔬 Start Processing
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tests In Progress</CardTitle>
              <CardDescription>Complete processing and upload reports</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test ID</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testsByStatus.in_progress.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-medium">{test.id}</TableCell>
                      <TableCell>
                        {test.patientName} ({test.patientId})
                      </TableCell>
                      <TableCell>{test.testName}</TableCell>
                      <TableCell>{getStatusBadge(test.status)}</TableCell>
                      <TableCell>
                        <ReportUploadDialog test={test} onUpload={uploadReport} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Completed Tests</CardTitle>
              <CardDescription>Tests with uploaded reports</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test ID</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Report</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {testsByStatus.completed.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-medium">{test.id}</TableCell>
                      <TableCell>
                        {test.patientName} ({test.patientId})
                      </TableCell>
                      <TableCell>{test.testName}</TableCell>
                      <TableCell>{getStatusBadge(test.status)}</TableCell>
                      <TableCell>
                        {test.reportUrl && (
                          <Button variant="outline" size="sm">
                            View Report
                          </Button>
                        )}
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

function ReportUploadDialog({ test, onUpload }: any) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(test.id, selectedFile)
      setIsOpen(false)
      setSelectedFile(null)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Upload className="h-4 w-4 mr-2" />
          Upload Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Test Report</DialogTitle>
          <DialogDescription>
            Upload the completed report for {test.testName} - {test.patientName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="report">Select Report File</Label>
            <Input
              id="report"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />
          </div>

          {selectedFile && (
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm">
                <strong>Selected file:</strong> {selectedFile.name}
              </p>
              <p className="text-sm text-muted-foreground">Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          )}

          <Button onClick={handleUpload} disabled={!selectedFile} className="w-full">
            Upload Report & Mark Complete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
