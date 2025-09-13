"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PatientManagement } from "@/components/patient-management"
import { DoctorManagement } from "@/components/doctor-management"
import { PaymentManagement } from "@/components/payment-management"
import { InventoryManagement } from "@/components/inventory-management"
import { OPDWorkflow } from "@/components/opd-workflow"
import { LabTechnicianDashboard } from "@/components/lab-technician-dashboard"
import { AdminEmployeeManagement } from "@/components/admin-employee-management"
import { getDashboardData, DashboardData } from "@/services/dashboardService"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [selectedBranch, setSelectedBranch] = useState<string>("")
  const [activeTab, setActiveTab] = useState("overview")
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    console.log('=== USER LOADING START ===')
    const userData = localStorage.getItem("healthcare_user")
    const branchData = localStorage.getItem("selected_branch")
    console.log('User data from localStorage:', userData)
    console.log('Branch data from localStorage:', branchData)

    if (!userData) {
      console.log('No user data found, redirecting to login')
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    console.log('Parsed user:', parsedUser)
    setUser(parsedUser)
    console.log('User state set')

    if (parsedUser.canAccessAllBranches && !branchData) {
      console.log('User can access all branches but no branch selected, redirecting')
      router.push("/branch-selection")
      return
    }

    setSelectedBranch(branchData || parsedUser.branch)
    console.log('=== USER LOADING END ===')
  }, [router])

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) {
        console.log('No user available, skipping API call')
        return
      }

      try {
        setLoading(true)
        console.log('=== DASHBOARD API CALL START ===')
        console.log('User:', user)
        console.log('User role:', user.role)
        console.log('Token from localStorage:', localStorage.getItem('healthcare_token'))
        
        const response = await getDashboardData()
        console.log('=== DASHBOARD API RESPONSE ===')
        console.log('Response:', response)
        console.log('Response data:', response.data)
        setDashboardData(response.data)
      } catch (error: any) {
        console.error('=== DASHBOARD API ERROR ===')
        console.error('Error:', error)
        console.error('Error response:', error.response?.data)
        console.error('Error status:', error.response?.status)
      } finally {
        setLoading(false)
        console.log('=== DASHBOARD API CALL END ===')
      }
    }

    console.log('Dashboard useEffect triggered, user:', !!user)
    fetchDashboardData()
  }, [user])

  const branchNames = {
    downtown: "Downtown Medical Center",
    uptown: "Uptown Health Clinic",
    suburban: "Suburban Family Care",
    emergency: "Emergency Response Unit",
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-emerald-600 text-white"
      case "opd_staff":
        return "bg-green-600 text-white"
      case "manager":
        return "bg-purple-600 text-white"
      case "lab_technician":
        return "bg-orange-600 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getAvailableTabs = () => {
    if (!user) return []
    
    const baseTabs = [{ id: "overview", label: "Overview", roles: ["admin", "opd_staff", "manager", "lab_technician"] }]

    const roleTabs = [
      { id: "opd", label: "OPD Management", roles: ["admin", "opd_staff", "manager"] },
      { id: "lab-tech", label: "Lab Tests", roles: ["admin", "lab_technician"] },
      { id: "admin", label: "Admin Panel", roles: ["admin"] },
      { id: "patients", label: "All Patients", roles: ["admin", "manager"] },
      { id: "doctors", label: "Doctors", roles: ["admin", "manager"] },
      { id: "payments", label: "Payments", roles: ["admin", "manager"] },
      { id: "inventory", label: "Inventory", roles: ["admin", "manager"] },
    ]

    return [...baseTabs, ...roleTabs.filter((tab) => tab.roles.includes(user.role))]
  }

  const handleLogout = () => {
    localStorage.removeItem("healthcare_user")
    localStorage.removeItem("selected_branch")
    router.push("/login")
  }

  const handleSwitchBranch = () => {
    localStorage.removeItem("selected_branch")
    router.push("/branch-selection")
  }

  const refreshDashboard = async () => {
    try {
      setLoading(true)
      console.log('=== MANUAL REFRESH START ===')
      console.log('Current user state:', user)
      console.log('Token:', localStorage.getItem('healthcare_token'))
      
      const response = await getDashboardData()
      console.log('=== MANUAL REFRESH RESPONSE ===')
      console.log('Response:', response)
      console.log('Response data:', response.data)
      setDashboardData(response.data)
    } catch (error: any) {
      console.error('=== MANUAL REFRESH ERROR ===')
      console.error('Error:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)
    } finally {
      setLoading(false)
      console.log('=== MANUAL REFRESH END ===')
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-medical-bg">
      {/* Header */}
      <header className="border-b border-medical-primary/20 bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-medical-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">H+</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-medical-primary">HealthCare Pro</h1>
              <p className="text-sm text-muted-foreground">
                Welcome back, {user.name}
                {selectedBranch && (
                  <span className="ml-2 text-medical-primary">
                    • {branchNames[selectedBranch as keyof typeof branchNames]}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getRoleColor(user.role)}`}>
              {user.role.replace("_", " ").toUpperCase()}
            </span>
            <Button
              variant="outline"
              onClick={refreshDashboard}
              disabled={loading}
              className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            {user.canAccessAllBranches && (
              <Button
                variant="outline"
                onClick={handleSwitchBranch}
                className="border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
              >
                Switch Branch
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white bg-transparent"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-7 mb-6 bg-white border border-medical-primary/20">
            {getAvailableTabs().map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                  <span className="text-2xl">👥</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : (dashboardData?.patients?.total?.toLocaleString() || "No data")}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading ? "Loading..." : (dashboardData?.patients?.changeLabel || "No data available")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Orders</CardTitle>
                  <span className="text-2xl">🔬</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : (dashboardData?.orders?.total || "No data")}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading ? "Loading..." : dashboardData?.orders ? 
                      `Pending: ${dashboardData.orders.pending} | Completed: ${dashboardData.orders.completed}` : 
                      "No data available"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <span className="text-2xl">💰</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : (dashboardData?.revenue ? `₹${dashboardData.revenue.total.toLocaleString()}` : "No data")}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading ? "Loading..." : (dashboardData?.revenue?.changeLabel || "No data available")}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Staff</CardTitle>
                  <span className="text-2xl">👨‍⚕️</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : (dashboardData?.staff?.total || "No data")}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading ? "Loading..." : (dashboardData?.staff?.changeLabel || "No data available")}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                  <CardDescription>Latest system activities and updates</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loading ? (
                    <p className="text-sm text-muted-foreground">Loading activities...</p>
                  ) : dashboardData?.recentActivities?.length ? (
                    dashboardData.recentActivities.slice(0, 6).map((activity, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.type === 'patient_registered' ? 'bg-blue-500' :
                          activity.type === 'lab_results_completed' ? 'bg-green-500' :
                          activity.type === 'payment_processed' ? 'bg-yellow-500' :
                          'bg-gray-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">{activity.timeAgo}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No recent activities</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Frequently used functions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {user.role === "admin" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        View All Branches
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Generate Reports
                      </Button>
                    </>
                  )}
                  {user.role === "opd_staff" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Register New Patient
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Add Test Orders
                      </Button>
                    </>
                  )}
                  {user.role === "manager" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        View Branch Reports
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Manage Staff
                      </Button>
                    </>
                  )}
                  {user.role === "lab_technician" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Process Samples
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Upload Reports
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="opd">
            <OPDWorkflow selectedBranch={selectedBranch} userRole={user.role} />
          </TabsContent>

          <TabsContent value="lab-tech">
            <LabTechnicianDashboard selectedBranch={selectedBranch} userRole={user.role} />
          </TabsContent>

          <TabsContent value="admin">
            <AdminEmployeeManagement selectedBranch={selectedBranch} />
          </TabsContent>

          <TabsContent value="patients">
            <PatientManagement user={user} />
          </TabsContent>

          <TabsContent value="doctors">
            <DoctorManagement user={user} />
          </TabsContent>

          <TabsContent value="payments">
            <PaymentManagement user={user} selectedBranch={selectedBranch || user?.branchId} />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryManagement user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}