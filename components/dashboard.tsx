"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PatientManagement } from "@/components/patient-management"
import { DoctorManagement } from "@/components/doctor-management"
import { PaymentManagement } from "@/components/payment-management"
import { InventoryManagement } from "@/components/inventory-management"
import { BranchSelector } from "@/components/branch-selector"
import { OPDWorkflow } from "@/components/opd-workflow"
import { LabTechnicianDashboard } from "@/components/lab-technician-dashboard"
import { AdminEmployeeManagement } from "@/components/admin-employee-management"

interface DashboardProps {
  user: any
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedBranch, setSelectedBranch] = useState<string | null>(user.canAccessAllBranches ? null : user.branch)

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

  const handleBranchSelect = (branchId: string) => {
    setSelectedBranch(branchId)
  }

  if (user.canAccessAllBranches && !selectedBranch) {
    return <BranchSelector onBranchSelect={handleBranchSelect} />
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
            {user.canAccessAllBranches && (
              <Button
                variant="outline"
                onClick={() => setSelectedBranch(null)}
                className="border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white"
              >
                Switch Branch
              </Button>
            )}
            <Button
              variant="outline"
              onClick={onLogout}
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
                    {selectedBranch === "downtown"
                      ? "1,234"
                      : selectedBranch === "uptown"
                        ? "856"
                        : selectedBranch === "suburban"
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
                    {selectedBranch === "downtown"
                      ? "89"
                      : selectedBranch === "uptown"
                        ? "67"
                        : selectedBranch === "suburban"
                          ? "45"
                          : "23"}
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
                    {selectedBranch === "downtown"
                      ? "₹45,231"
                      : selectedBranch === "uptown"
                        ? "₹28,450"
                        : selectedBranch === "suburban"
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
                    {selectedBranch === "downtown"
                      ? "156"
                      : selectedBranch === "uptown"
                        ? "89"
                        : selectedBranch === "suburban"
                          ? "67"
                          : "45"}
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
            <OPDWorkflow selectedBranch={selectedBranch || ""} userRole={user.role} />
          </TabsContent>

          <TabsContent value="lab-tech">
            <LabTechnicianDashboard selectedBranch={selectedBranch || ""} userRole={user.role} />
          </TabsContent>

          <TabsContent value="admin">
            <AdminEmployeeManagement selectedBranch={selectedBranch || ""} />
          </TabsContent>

          <TabsContent value="patients">
            <PatientManagement user={user} />
          </TabsContent>

          <TabsContent value="doctors">
            <DoctorManagement user={user} />
          </TabsContent>

          <TabsContent value="payments">
            <PaymentManagement user={user} />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryManagement user={user} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
