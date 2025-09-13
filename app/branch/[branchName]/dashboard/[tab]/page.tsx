"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { PatientManagement } from "@/components/patient-management"
import { DoctorManagement } from "@/components/doctor-management"
import { PaymentManagement } from "@/components/payment-management"
import { InventoryManagement } from "@/components/inventory-management"
import { OPDManagement } from "@/components/opd-management"
import { LabTechnicianDashboard } from "@/components/lab-technician-dashboard"
import { AdminEmployeeManagement } from "@/components/admin-employee-management"
import { logoutAsync, setSelectedBranch, initializeAuth } from "@/store/slices/authSlice"
import { getAllBranchesAsync, getBranchByIdAsync } from "@/store/slices/branchSlice"
import { RootState, AppDispatch } from "@/store"

export default function BranchDashboardTabPage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const params = useParams()
  const branchName = params?.branchName as string
  const activeTab = (params?.tab as string) || "overview"
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth)
  const { branches } = useSelector((state: RootState) => state.branches)
  const [currentBranch, setCurrentBranch] = useState<any>(null)

  console.log('Dashboard tab page loaded for branchName:', branchName, 'tab:', activeTab)

  useEffect(() => {
    dispatch(initializeAuth())
  }, [dispatch])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    if (user) {
      // For admin users, fetch all branches only if not already loaded
      // For non-admin users, fetch only their specific branch
      if (user.role === 'ADMIN') {
        // Only fetch if branches are not loaded
        if (branches.length === 0) {
          dispatch(getAllBranchesAsync())
        }
      } else if (user.branchId) {
        // For non-admin users, only fetch their branch if not already in the branches array
        const userBranchExists = branches.some(branch => branch._id === user.branchId)
        if (!userBranchExists) {
          dispatch(getBranchByIdAsync(user.branchId))
        }
      }
    }
  }, [user, isAuthenticated, router, dispatch, branches.length])

  useEffect(() => {
    if (branches.length > 0 && branchName) {
      const branch = branches.find(b => {
        const slug = b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
        return slug === branchName
      })

      if (branch) {
        setCurrentBranch(branch)
        
        if (user && user.role !== 'ADMIN' && user.branchId !== branch._id) {
          router.push("/login")
          return
        }

        dispatch(setSelectedBranch(branch._id))
      } else {
        router.push("/branch-selection")
      }
    }
  }, [branches, branchName, user, router, dispatch])

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-emerald-600 text-white"
      case "OPD_STAFF":
        return "bg-green-600 text-white"
      case "BRANCH_MANAGER":
        return "bg-purple-600 text-white"
      case "LAB_STAFF":
        return "bg-orange-600 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getAvailableTabs = () => {
    if (!user) return []
    
    const baseTabs = [{ id: "overview", label: "Overview", roles: ["ADMIN", "OPD_STAFF", "BRANCH_MANAGER", "LAB_STAFF"] }]

    const roleTabs = [
      { id: "opd", label: "OPD Management", roles: ["ADMIN", "OPD_STAFF", "BRANCH_MANAGER"] },
      { id: "lab-tech", label: "Lab Tests", roles: ["ADMIN", "LAB_STAFF"] },
      { id: "admin", label: "Admin Panel", roles: ["ADMIN"] },
      // { id: "patients", label: "All Patients", roles: ["ADMIN", "BRANCH_MANAGER"] },
      { id: "doctors", label: "Doctors", roles: ["ADMIN", "BRANCH_MANAGER"] },
      { id: "payments", label: "Payments", roles: ["ADMIN", "BRANCH_MANAGER"] },
      { id: "inventory", label: "Inventory", roles: ["ADMIN", "BRANCH_MANAGER"] },
    ]

    return [...baseTabs, ...roleTabs.filter((tab) => tab.roles.includes(user.role))]
  }

  const handleTabChange = (tabValue: string) => {
    if (tabValue === "overview") {
      router.push(`/branch/${branchName}/dashboard`)
    } else {
      router.push(`/branch/${branchName}/dashboard/${tabValue}`)
    }
  }

  const handleLogout = async () => {
    await dispatch(logoutAsync())
    router.push("/login")
  }

  const handleSwitchBranch = () => {
    dispatch(setSelectedBranch(null))
    // Clear the stored admin page so they don't get redirected back
    localStorage.removeItem('admin_last_page')
    router.push("/branch-selection")
  }

  if (!user || !currentBranch) {
    return <div>Loading...</div>
  }

  // Validate that the current tab is available to the user
  const availableTabs = getAvailableTabs()
  const currentTab = availableTabs.find(tab => tab.id === activeTab)
  
  if (!currentTab && activeTab !== "overview") {
    router.push(`/branch/${branchName}/dashboard`)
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
                <span className="ml-2 text-medical-primary">
                  • {currentBranch.name}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getRoleColor(user.role)}`}>
              {user.role.replace("_", " ").toUpperCase()}
            </span>
            {user.role === 'ADMIN' && (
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
      <main className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="flex flex-col sm:flex-row w-full h-auto mb-6 bg-white border border-medical-primary/20 p-1 justify-stretch items-stretch">
            {getAvailableTabs().map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground w-full sm:flex-1"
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
                    {currentBranch.branchId === "BR001"
                      ? "1,234"
                      : currentBranch.branchId === "BR002"
                        ? "856"
                        : currentBranch.branchId === "BR003"
                          ? "567"
                          : "234"}
                  </div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Tests</CardTitle>
                  <span className="text-2xl">🔬</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {currentBranch.branchId === "BR001"
                      ? "67"
                      : currentBranch.branchId === "BR002"
                        ? "98"
                        : currentBranch.branchId === "BR003"
                          ? "67"
                          : "45"}
                  </div>
                  <p className="text-xs text-muted-foreground">-5% from yesterday</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <span className="text-2xl">💰</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {currentBranch.branchId === "BR001"
                      ? "₹28,450"
                      : currentBranch.branchId === "BR002"
                        ? "₹28,450"
                        : currentBranch.branchId === "BR003"
                          ? "₹18,920"
                          : "₹12,340"}
                  </div>
                  <p className="text-xs text-muted-foreground">+8% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
                  <span className="text-2xl">👨‍⚕️</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {currentBranch.branchId === "BR001"
                      ? "89"
                      : currentBranch.branchId === "BR002"
                        ? "45"
                        : currentBranch.branchId === "BR003"
                          ? "32"
                          : "28"}
                  </div>
                  <p className="text-xs text-muted-foreground">+2 new this week</p>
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
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">New patient registered</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-secondary rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Lab results completed</p>
                      <p className="text-xs text-muted-foreground">15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Payment processed</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Frequently used functions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {user.role === "ADMIN" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        View All Branches
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Generate Reports
                      </Button>
                    </>
                  )}
                  {user.role === "OPD_STAFF" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Register New Patient
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Add Test Orders
                      </Button>
                    </>
                  )}
                  {user.role === "BRANCH_MANAGER" && (
                    <>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        View Branch Reports
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        Manage Staff
                      </Button>
                    </>
                  )}
                  {user.role === "LAB_STAFF" && (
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
            <OPDManagement selectedBranch={currentBranch._id} userRole={user.role} />
          </TabsContent>

          <TabsContent value="lab-tech">
            <LabTechnicianDashboard selectedBranch={currentBranch._id} userRole={user.role} />
          </TabsContent>

          <TabsContent value="admin">
            <AdminEmployeeManagement selectedBranch={currentBranch._id} />
          </TabsContent>

          {/* <TabsContent value="patients">
            <PatientManagement user={user} />
          </TabsContent> */}

          <TabsContent value="doctors">
            <DoctorManagement user={user} />
          </TabsContent>

          <TabsContent value="payments">
            <PaymentManagement user={user} selectedBranch={currentBranch._id} />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryManagement user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}