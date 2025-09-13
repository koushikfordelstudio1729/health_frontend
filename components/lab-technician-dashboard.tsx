"use client"

import { useState, useEffect } from "react"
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
import { TestTube, Upload, Clock, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronRight } from "lucide-react"
import { api } from "@/services/api"

interface LabTechnicianDashboardProps {
  selectedBranch: string
  userRole: string
}

export function LabTechnicianDashboard({ selectedBranch, userRole }: LabTechnicianDashboardProps) {
  // Get branch name from localStorage instead of using the ID
  const branchName = localStorage.getItem('selected_branch_name') || selectedBranch
  
  // API state
  const [loading, setLoading] = useState(false)
  const [uploadingReports, setUploadingReports] = useState<{[key: string]: boolean}>({})
  const [updatingStatus, setUpdatingStatus] = useState<{[key: string]: boolean}>({})
  const [downloadingReports, setDownloadingReports] = useState<{[key: string]: boolean}>({})
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    pendingTests: 0,
    completedTests: 0,
    todayCollection: 0
  })
  const [testQueue, setTestQueue] = useState<any[]>([])
  const [pendingCollections, setPendingCollections] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  
  const [tests, setTests] = useState<any[]>([])
  const [expandedPatients, setExpandedPatients] = useState<Set<string>>(new Set())

  // Simple toast function
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    // Create toast element
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 z-50 px-4 py-2 rounded-md text-white font-medium transition-all duration-300 transform translate-x-full ${
      type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`
    toast.textContent = message
    document.body.appendChild(toast)
    
    // Animate in
    setTimeout(() => {
      toast.style.transform = 'translateX(0)'
    }, 100)
    
    // Animate out and remove
    setTimeout(() => {
      toast.style.transform = 'translateX(full)'
      setTimeout(() => {
        document.body.removeChild(toast)
      }, 300)
    }, 3000)
  }

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      setLoading(true)
      console.log('Fetching dashboard data for branch:', selectedBranch)
      const response = await api.get(`/api/lab/dashboard?branchId=${selectedBranch}`)
      if (response.data.success) {
        setDashboardStats(response.data.data.statistics)
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch test queue
  const fetchTestQueue = async () => {
    try {
      console.log('Fetching test queue for branch:', selectedBranch)
      const response = await api.get(`/api/lab/test-queue?branchId=${selectedBranch}`)
      if (response.data.success) {
        setTestQueue(response.data.data)
        
        // Convert new API data structure to flat test list
        const convertedTests: any[] = []
        
        response.data.data.forEach((patientData: any) => {
          patientData.orders.forEach((order: any) => {
            order.tests.forEach((test: any) => {
              // Map API status to UI status
              let status = test.status.toLowerCase()
              if (status === "collected") status = "sample_collected"
              if (status === "processing") status = "in_progress"
              if (status === "completed") status = "completed"
              if (status === "pending") status = "ordered"

              // Create a unique ID for each test
              const uniqueTestId = `${order.orderObjectId}-${test.testId._id}`
              
              convertedTests.push({
                id: uniqueTestId,
                patientId: patientData.patient.patientId,
                patientName: patientData.patient.name,
                patientAge: patientData.patient.age,
                patientGender: patientData.patient.gender,
                patientContact: patientData.patient.contact,
                testName: test.testName,
                status: status,
                orderedAt: order.createdAt,
                collectedAt: test.collectionDate || null,
                completedAt: test.completionDate || null,
                priority: "normal", // Default since API doesn't provide priority
                reportUrl: null,
                qrCode: order.qrCode,
                assignedTechnician: "tech1", // Default
                testCategory: test.testId.category,
                amount: test.price,
                orderObjectId: order.orderObjectId,
                testObjectId: test.testId._id,
                orderId: order.orderId,
                referringDoctor: order.referringDoctor
              })
            })
          })
        })
        
        setTests(convertedTests)
        console.log('Converted tests:', convertedTests.length)
      }
    } catch (error) {
      console.error('Error fetching test queue:', error)
    }
  }

  // Fetch pending collections
  const fetchPendingCollections = async () => {
    try {
      console.log('Fetching pending collections for branch:', selectedBranch)
      const response = await api.get(`/api/lab/collections/pending?branchId=${selectedBranch}`)
      if (response.data.success) {
        setPendingCollections(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching pending collections:', error)
    }
  }

  // Fetch reports for a specific order
  const fetchReports = async (orderObjectId: string) => {
    try {
      const response = await api.get(`/api/lab/reports/${orderObjectId}`)
      if (response.data.success) {
        return response.data.data
      }
      return []
    } catch (error) {
      console.error('Error fetching reports:', error)
      return []
    }
  }

  // Download report
  const downloadReport = async (reportId: string) => {
    try {
      setDownloadingReports(prev => ({ ...prev, [reportId]: true }))
      const response = await api.get(`/api/lab/reports/download/${reportId}`)
      if (response.data.success) {
        const downloadUrl = response.data.data.downloadUrl
        const filename = response.data.data.filename
        
        // Create a temporary link to download the file
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = filename
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error: any) {
      console.error('Error downloading report:', error)
      showToast(error.response?.data?.message || 'Failed to download report', 'error')
    } finally {
      setDownloadingReports(prev => ({ ...prev, [reportId]: false }))
    }
  }

  const updateTestStatus = async (testId: string, newStatus: string) => {
    try {
      setUpdatingStatus(prev => ({ ...prev, [testId]: true }))
      const test = tests.find(t => t.id === testId)
      if (!test) return

      // Map UI status to API status
      let apiStatus = newStatus.toUpperCase()
      if (newStatus === "sample_collected") apiStatus = "COLLECTED"
      if (newStatus === "in_progress") apiStatus = "PROCESSING"

      const response = await api.put(`/api/lab/tests/${test.orderObjectId}/status`, {
        testId: test.testObjectId,
        status: apiStatus
      })

      if (response.data.success) {
        // Update local state
        setTests(
          tests.map((t) => {
            if (t.id === testId) {
              const updatedTest = { ...t, status: newStatus }
              if (newStatus === "sample_collected") {
                updatedTest.collectedAt = new Date().toISOString()
              }
              return updatedTest
            }
            return t
          }),
        )
        // Refresh data
        fetchTestQueue()
        fetchDashboard()
        showToast(`Test status updated to ${apiStatus}`, 'success')
      }
    } catch (error: any) {
      console.error('Error updating test status:', error)
      showToast(error.response?.data?.message || 'Failed to update test status', 'error')
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [testId]: false }))
    }
  }

  const uploadReport = async (testId: string, reportFile: File) => {
    try {
      setUploadingReports(prev => ({ ...prev, [testId]: true }))
      const test = tests.find(t => t.id === testId)
      if (!test) return

      // Create FormData for file upload
      const formData = new FormData()
      formData.append('reportFile', reportFile)
      formData.append('orderId', test.orderObjectId)
      formData.append('testId', test.testObjectId)
      formData.append('patientId', test.patientId)

      const response = await api.post('/api/lab/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      if (response.data.success) {
        // Update local state with report URL
        const reportUrl = response.data.reportUrl || response.data.data?.reportUrl || `reports/${testId}_${reportFile.name}`
        setTests(
          tests.map((t) => {
            if (t.id === testId) {
              return { ...t, reportUrl }
            }
            return t
          }),
        )
        
        // Refresh data
        fetchTestQueue()
        fetchDashboard()
        showToast('Report uploaded successfully! Click "Submit Report" to mark as completed.', 'success')
      }
    } catch (error: any) {
      console.error('Error uploading report:', error)
      showToast(error.response?.data?.message || 'Failed to upload report', 'error')
    } finally {
      setUploadingReports(prev => ({ ...prev, [testId]: false }))
    }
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

  // Group tests by patient name for each status
  const groupTestsByPatient = (testsArray: any[]) => {
    const grouped: { [key: string]: any[] } = {}
    testsArray.forEach(test => {
      const patientKey = `${test.patientName} (${test.patientId})`
      if (!grouped[patientKey]) {
        grouped[patientKey] = []
      }
      grouped[patientKey].push(test)
    })
    return grouped
  }

  const testsByStatus = {
    ordered: tests.filter((t) => t.status === "ordered"),
    sample_collected: tests.filter((t) => t.status === "sample_collected"),
    in_progress: tests.filter((t) => t.status === "in_progress"),
    completed: tests.filter((t) => t.status === "completed"),
  }

  const groupedTestsByStatus = {
    ordered: groupTestsByPatient(testsByStatus.ordered),
    sample_collected: groupTestsByPatient(testsByStatus.sample_collected),
    in_progress: groupTestsByPatient(testsByStatus.in_progress),
    completed: groupTestsByPatient(testsByStatus.completed),
  }

  // Toggle patient expansion
  const togglePatientExpansion = (patientKey: string) => {
    const newExpanded = new Set(expandedPatients)
    if (newExpanded.has(patientKey)) {
      newExpanded.delete(patientKey)
    } else {
      newExpanded.add(patientKey)
    }
    setExpandedPatients(newExpanded)
  }

  console.log('All tests:', tests.length)
  console.log('Grouped tests by status:', groupedTestsByStatus)

  // Load data on component mount
  useEffect(() => {
    fetchDashboard()
    fetchTestQueue()
    fetchPendingCollections()
  }, [selectedBranch])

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
                <p className="text-2xl font-bold text-orange-600">{dashboardStats.totalOrders}</p>
                <p className="text-sm text-muted-foreground">Total Orders</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">{dashboardStats.pendingTests}</p>
                <p className="text-sm text-muted-foreground">Pending Tests</p>
              </div>
              <TestTube className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-yellow-600">{dashboardStats.completedTests}</p>
                <p className="text-sm text-muted-foreground">Completed Tests</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{dashboardStats.todayCollection}</p>
                <p className="text-sm text-muted-foreground">Today Collection</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pending">Pending Collection ({Object.keys(groupedTestsByStatus.ordered).length} patients)</TabsTrigger>
          <TabsTrigger value="collected">Sample Collected ({Object.keys(groupedTestsByStatus.sample_collected).length} patients)</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({Object.keys(groupedTestsByStatus.in_progress).length} patients)</TabsTrigger>
          <TabsTrigger value="completed">Completed ({Object.keys(groupedTestsByStatus.completed).length} patients)</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Sample Collection</CardTitle>
              <CardDescription>Tests grouped by patient that need sample collection</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(groupedTestsByStatus.ordered).map(([patientKey, patientTests]) => {
                  const isExpanded = expandedPatients.has(patientKey)
                  const firstTest = patientTests[0]
                  return (
                    <div key={patientKey} className="border rounded-lg">
                      {/* Patient Header Row */}
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                        onClick={() => togglePatientExpansion(patientKey)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                          <div>
                            <div className="font-medium">{firstTest.patientName}</div>
                            <div className="text-sm text-gray-500">
                              {firstTest.patientId} • {firstTest.patientAge}y {firstTest.patientGender} • {patientTests.length} tests
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{firstTest.qrCode}</Badge>
                          <Badge variant="secondary">{patientTests.length} tests pending</Badge>
                        </div>
                      </div>
                      
                      {/* Expanded Test Details */}
                      {isExpanded && (
                        <div className="border-t">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Test Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Ordered At</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {patientTests.map((test) => (
                                <TableRow key={test.id}>
                                  <TableCell className="font-medium">{test.testName}</TableCell>
                                  <TableCell>{test.testCategory}</TableCell>
                                  <TableCell>₹{test.amount}</TableCell>
                                  <TableCell>{new Date(test.orderedAt).toLocaleDateString()}</TableCell>
                                  <TableCell>{test.referringDoctor?.name}</TableCell>
                                  <TableCell>
                                    <Button 
                                      size="sm" 
                                      onClick={() => updateTestStatus(test.id, "sample_collected")}
                                      disabled={updatingStatus[test.id]}
                                    >
                                      {updatingStatus[test.id] ? (
                                        <>
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                          Collecting...
                                        </>
                                      ) : (
                                        <>✓ Sample Collected</>
                                      )}
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </div>
                  )
                })}
                
                {Object.keys(groupedTestsByStatus.ordered).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No pending collections at this time
                  </div>
                )}
              </div>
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
              <div className="space-y-4">
                {Object.entries(groupedTestsByStatus.sample_collected).map(([patientKey, patientTests]) => {
                  const isExpanded = expandedPatients.has(patientKey)
                  const firstTest = patientTests[0]
                  return (
                    <div key={patientKey} className="border rounded-lg">
                      {/* Patient Header Row */}
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                        onClick={() => togglePatientExpansion(patientKey)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                          <div>
                            <div className="font-medium">{firstTest.patientName}</div>
                            <div className="text-sm text-gray-500">
                              {firstTest.patientId} • {firstTest.patientAge}y {firstTest.patientGender} • {patientTests.length} tests
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{firstTest.qrCode}</Badge>
                          <Badge variant="default">{patientTests.length} samples collected</Badge>
                        </div>
                      </div>
                      
                      {/* Expanded Test Details */}
                      {isExpanded && (
                        <div className="border-t">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Test Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Collected At</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {patientTests.map((test) => (
                                <TableRow key={test.id}>
                                  <TableCell className="font-medium">{test.testName}</TableCell>
                                  <TableCell>{test.testCategory}</TableCell>
                                  <TableCell>₹{test.amount}</TableCell>
                                  <TableCell>{test.collectedAt ? new Date(test.collectedAt).toLocaleDateString() : "-"}</TableCell>
                                  <TableCell>{test.referringDoctor?.name}</TableCell>
                                  <TableCell>
                                    <Button 
                                      size="sm" 
                                      onClick={() => updateTestStatus(test.id, "in_progress")}
                                      disabled={updatingStatus[test.id]}
                                    >
                                      {updatingStatus[test.id] ? (
                                        <>
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                          Starting...
                                        </>
                                      ) : (
                                        <>🔬 Start Processing</>
                                      )}
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </div>
                  )
                })}
                
                {Object.keys(groupedTestsByStatus.sample_collected).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No collected samples at this time
                  </div>
                )}
              </div>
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
              <div className="space-y-4">
                {Object.entries(groupedTestsByStatus.in_progress).map(([patientKey, patientTests]) => {
                  const isExpanded = expandedPatients.has(patientKey)
                  const firstTest = patientTests[0]
                  return (
                    <div key={patientKey} className="border rounded-lg">
                      {/* Patient Header Row */}
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                        onClick={() => togglePatientExpansion(patientKey)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                          <div>
                            <div className="font-medium">{firstTest.patientName}</div>
                            <div className="text-sm text-gray-500">
                              {firstTest.patientId} • {firstTest.patientAge}y {firstTest.patientGender} • {patientTests.length} tests
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{firstTest.qrCode}</Badge>
                          <Badge variant="outline">{patientTests.length} tests in progress</Badge>
                        </div>
                      </div>
                      
                      {/* Expanded Test Details */}
                      {isExpanded && (
                        <div className="border-t">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Test Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {patientTests.map((test) => (
                                <TableRow key={test.id}>
                                  <TableCell className="font-medium">{test.testName}</TableCell>
                                  <TableCell>{test.testCategory}</TableCell>
                                  <TableCell>₹{test.amount}</TableCell>
                                  <TableCell>{getStatusBadge(test.status)}</TableCell>
                                  <TableCell>{test.referringDoctor?.name}</TableCell>
                                  <TableCell>
                                    <div className="flex gap-2">
                                      <ReportUploadDialog 
                                        test={test} 
                                        onUpload={uploadReport} 
                                        isUploading={uploadingReports[test.id]}
                                      />
                                      {test.reportUrl && (
                                        <Button
                                          size="sm"
                                          variant="default"
                                          onClick={() => updateTestStatus(test.id, "completed")}
                                          disabled={updatingStatus[test.id]}
                                        >
                                          {updatingStatus[test.id] ? (
                                            <>
                                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                              Submitting...
                                            </>
                                          ) : (
                                            "Submit Report"
                                          )}
                                        </Button>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </div>
                  )
                })}
                
                {Object.keys(groupedTestsByStatus.in_progress).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No tests in progress at this time
                  </div>
                )}
              </div>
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
              <div className="space-y-4">
                {Object.entries(groupedTestsByStatus.completed).map(([patientKey, patientTests]) => {
                  const isExpanded = expandedPatients.has(patientKey)
                  const firstTest = patientTests[0]
                  return (
                    <div key={patientKey} className="border rounded-lg">
                      {/* Patient Header Row */}
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
                        onClick={() => togglePatientExpansion(patientKey)}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                          <div>
                            <div className="font-medium">{firstTest.patientName}</div>
                            <div className="text-sm text-gray-500">
                              {firstTest.patientId} • {firstTest.patientAge}y {firstTest.patientGender} • {patientTests.length} tests
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{firstTest.qrCode}</Badge>
                          <Badge variant="default">{patientTests.length} tests completed</Badge>
                        </div>
                      </div>
                      
                      {/* Expanded Test Details */}
                      {isExpanded && (
                        <div className="border-t">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Test Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Completed At</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Report</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {patientTests.map((test) => (
                                <TableRow key={test.id}>
                                  <TableCell className="font-medium">{test.testName}</TableCell>
                                  <TableCell>{test.testCategory}</TableCell>
                                  <TableCell>₹{test.amount}</TableCell>
                                  <TableCell>{test.completedAt ? new Date(test.completedAt).toLocaleDateString() : "-"}</TableCell>
                                  <TableCell>{test.referringDoctor?.name}</TableCell>
                                  <TableCell>
                                    <div className="flex gap-2">
                                      <ReportViewDialog test={test} onDownload={downloadReport} fetchReports={fetchReports} />
                                      {getStatusBadge(test.status)}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </div>
                  )
                })}
                
                {Object.keys(groupedTestsByStatus.completed).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No completed tests at this time
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ReportUploadDialog({ test, onUpload, isUploading }: any) {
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
    <Dialog open={isOpen} onOpenChange={(open) => {
      // Prevent closing dialog while uploading
      if (!isUploading) {
        setIsOpen(open)
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Upload className="h-4 w-4 mr-2" />
          Upload Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        {isUploading && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
            <div className="bg-white p-6 rounded-lg shadow-lg flex items-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <div>
                <p className="font-medium">Uploading Report...</p>
                <p className="text-sm text-gray-600">Please wait while we process your file</p>
              </div>
            </div>
          </div>
        )}
        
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

          <Button 
            onClick={handleUpload} 
            disabled={!selectedFile || isUploading} 
            className="w-full"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              "Upload Report & Mark Complete"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ReportViewDialog({ test, onDownload, fetchReports }: any) {
  const [isOpen, setIsOpen] = useState(false)
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const loadReports = async () => {
    if (!test.orderObjectId) return
    
    setLoading(true)
    try {
      const reportData = await fetchReports(test.orderObjectId)
      setReports(reportData)
    } catch (error) {
      console.error('Error loading reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (reportId: string) => {
    await onDownload(reportId)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" onClick={loadReports}>
          View Reports
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Test Reports</DialogTitle>
          <DialogDescription>
            Reports for {test.testName} - {test.patientName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No reports available for this test
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report, index) => (
                <div key={report._id || index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{report.reportFile?.originalName}</h4>
                      <p className="text-sm text-muted-foreground">
                        Report ID: {report.reportId}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Uploaded: {new Date(report.uploadedAt).toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Size: {(report.reportFile?.fileSize / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Uploaded by: {report.uploadedBy?.name}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleDownload(report.reportId)}
                        variant="outline"
                      >
                        Download
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => window.open(report.reportFile?.cloudinaryUrl, '_blank')}
                        variant="default"
                      >
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
