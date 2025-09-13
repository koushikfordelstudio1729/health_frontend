/** @format */

"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientManagement } from "@/components/patient-management";
import { DoctorManagement } from "@/components/doctor-management";
import { PaymentManagement } from "@/components/payment-management";
import { InventoryManagement } from "@/components/inventory-management";
import { OPDManagement } from "@/components/opd-management";
import { LabTechnicianDashboard } from "@/components/lab-technician-dashboard";
import { AdminEmployeeManagement } from "@/components/admin-employee-management";
import { ReportsDashboard } from "@/components/reports-dashboard";
import {
  logoutAsync,
  setSelectedBranch,
  initializeAuth,
} from "@/store/slices/authSlice";
import {
  getAllBranchesAsync,
  getBranchByIdAsync,
} from "@/store/slices/branchSlice";
import { RootState, AppDispatch } from "@/store";
import { getDashboardData, DashboardData } from "@/services/dashboardService";

export default function BranchDashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams();
  const branchName = params?.branchName as string;
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );
  const { branches } = useSelector((state: RootState) => state.branches);
  const [activeTab, setActiveTab] = useState("overview");
  const [currentBranch, setCurrentBranch] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [showReports, setShowReports] = useState(false);

  // Track which branch we've loaded dashboard data for to prevent duplicate calls
  const loadedDashboardRef = useRef<string | null>(null);

  console.log("Dashboard page loaded for branchName:", branchName);
  console.log("User:", user);
  console.log("Is authenticated:", isAuthenticated);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      console.log("Not authenticated, redirecting to login");
      router.push("/login");
      return;
    }

    if (user) {
      console.log("User found, checking if branches need to be fetched");
      // For admin users, fetch all branches only if not already loaded
      // For non-admin users, fetch only their specific branch
      if (user.role === "ADMIN") {
        // Only fetch if branches are not loaded and not currently loading
        if (branches.length === 0) {
          console.log("Fetching all branches for admin user");
          dispatch(getAllBranchesAsync());
        } else {
          console.log("Branches already loaded, skipping fetch");
        }
      } else if (user.branchId) {
        // For non-admin users, only fetch their branch if not already in the branches array
        const userBranchExists = branches.some(
          (branch) => branch._id === user.branchId
        );
        if (!userBranchExists) {
          console.log("Fetching user branch");
          dispatch(getBranchByIdAsync(user.branchId));
        } else {
          console.log("User branch already loaded");
        }
      }
    }
  }, [user, isAuthenticated, router, dispatch, branches.length]);

  // Convert branch name back from slug to find the actual branch
  useEffect(() => {
    if (branches.length > 0 && branchName && user) {
      // Try to find branch by slug match
      const branch = branches.find((b) => {
        const slug = b.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
        return slug === branchName;
      });

      if (branch) {
        console.log("Branch resolved:", branch);
        setCurrentBranch(branch);

        // Validate branch access
        if (user && user.role !== "ADMIN" && user.branchId !== branch._id) {
          console.log(
            "User does not have access to this branch, redirecting to login"
          );
          router.push("/login");
          return;
        }

        // Store selected branch
        dispatch(setSelectedBranch(branch._id));
        console.log("Branch access validated, dashboard ready");
      } else {
        console.log("Branch not found for slug:", branchName);
        // Only redirect to branch-selection if user is admin or if branches have been fetched
        // For non-admin users, wait for their branch to load
        if (user.role === "ADMIN") {
          router.push("/branch-selection");
        } else {
          // For non-admin users, redirect to branch-selection only if their branch doesn't exist
          const userHasBranch = branches.some(b => b._id === user.branchId);
          if (!userHasBranch) {
            router.push("/branch-selection");
          }
        }
      }
    }
  }, [branches, branchName, user, router, dispatch]);

  // Fetch dashboard data when user and branch are ready
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user || !currentBranch || !isAuthenticated) {
        console.log("Prerequisites not met for dashboard API call:", {
          user: !!user,
          currentBranch: !!currentBranch,
          isAuthenticated,
        });
        return;
      }

      // Create a unique key for this dashboard data
      const dashboardKey = `${user._id}-${currentBranch._id}`;

      // Only fetch if we haven't already loaded for this user-branch combination
      if (dashboardKey === loadedDashboardRef.current) {
        console.log(
          "Dashboard data already loaded for this user-branch combination, skipping API call"
        );
        return;
      }

      try {
        setLoading(true);
        console.log("=== BRANCH DASHBOARD API CALL START ===");
        console.log("User:", user.name, "Role:", user.role);
        console.log(
          "Current Branch:",
          currentBranch.name,
          "ID:",
          currentBranch._id
        );
        console.log("Dashboard Key:", dashboardKey);
        console.log(
          "Token from localStorage:",
          localStorage.getItem("healthcare_token")
        );

        const response = await getDashboardData();
        console.log("=== BRANCH DASHBOARD API RESPONSE ===");
        console.log("Response:", response);
        console.log("Response data:", response.data);
        setDashboardData(response.data);

        // Mark this combination as loaded
        loadedDashboardRef.current = dashboardKey;
      } catch (error: any) {
        console.error("=== BRANCH DASHBOARD API ERROR ===");
        console.error("Error:", error);
        console.error("Error response:", error.response?.data);
        console.error("Error status:", error.response?.status);
      } finally {
        setLoading(false);
        console.log("=== BRANCH DASHBOARD API CALL END ===");
      }
    };

    console.log("Branch dashboard useEffect triggered");
    fetchDashboardData();
  }, [user, currentBranch, isAuthenticated]);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-emerald-600 text-white";
      case "OPD_STAFF":
        return "bg-green-600 text-white";
      case "BRANCH_MANAGER":
        return "bg-purple-600 text-white";
      case "LAB_STAFF":
        return "bg-orange-600 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getAvailableTabs = () => {
    if (!user) return [];

    const baseTabs = [
      {
        id: "overview",
        label: "Overview",
        roles: ["ADMIN", "OPD_STAFF", "BRANCH_MANAGER", "LAB_STAFF"],
      },
    ];

    const roleTabs = [
      {
        id: "opd",
        label: "OPD Management",
        roles: ["ADMIN", "OPD_STAFF", "BRANCH_MANAGER"],
      },
      { id: "lab-tech", label: "Lab Tests", roles: ["ADMIN", "LAB_STAFF"] },
      { id: "admin", label: "Admin Panel", roles: ["ADMIN"] },
      // { id: "patients", label: "All Patients", roles: ["ADMIN", "BRANCH_MANAGER"] },
      { id: "doctors", label: "Doctors", roles: ["ADMIN", "BRANCH_MANAGER"] },
      { id: "payments", label: "Payments", roles: ["ADMIN", "BRANCH_MANAGER"] },
      {
        id: "inventory",
        label: "Inventory",
        roles: ["ADMIN", "BRANCH_MANAGER"],
      },
    ];

    return [
      ...baseTabs,
      ...roleTabs.filter((tab) => tab.roles.includes(user.role)),
    ];
  };

  const handleTabChange = (tabValue: string) => {
    setActiveTab(tabValue);
  };

  const handleLogout = async () => {
    await dispatch(logoutAsync());
    router.push("/login");
  };

  const handleSwitchBranch = () => {
    dispatch(setSelectedBranch(null));
    // Clear the stored admin page so they don't get redirected back
    localStorage.removeItem('admin_last_page');
    router.push("/branch-selection");
  };

  const handleViewAllBranches = () => {
    router.push("/branch-selection");
  };

  const handleGenerateReports = () => {
    setShowReports(true);
  };

  const refreshDashboard = async () => {
    if (!user || !currentBranch) return;

    try {
      setLoading(true);
      console.log("=== MANUAL REFRESH START ===");
      console.log("Current user state:", user);
      console.log("Current branch:", currentBranch);
      console.log("Token:", localStorage.getItem("healthcare_token"));

      // Clear the cache to force reload
      loadedDashboardRef.current = null;

      const response = await getDashboardData();
      console.log("=== MANUAL REFRESH RESPONSE ===");
      console.log("Response:", response);
      console.log("Response data:", response.data);
      setDashboardData(response.data);

      // Update cache after successful load
      if (user && currentBranch) {
        loadedDashboardRef.current = `${user._id}-${currentBranch._id}`;
      }
    } catch (error: any) {
      console.error("=== MANUAL REFRESH ERROR ===");
      console.error("Error:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
    } finally {
      setLoading(false);
      console.log("=== MANUAL REFRESH END ===");
    }
  };

  if (!user || !currentBranch) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-medical-bg ">
      {/* Header */}
      <header className="border-b border-medical-primary/20 bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-medical-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">H+</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-medical-primary">
                HealthCare Pro
              </h1>
              <p className="text-sm text-muted-foreground">
                Welcome back, {user.name}
                <span className="ml-2 text-medical-primary">
                  • {currentBranch.name}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span
              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getRoleColor(
                user.role
              )}`}
            >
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
            {user.role === "ADMIN" && (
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
        <Tabs value={activeTab} onValueChange={handleTabChange}>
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
                  <CardTitle className="text-sm font-medium">
                    Total Patients
                  </CardTitle>
                  <span className="text-2xl">👥</span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading
                      ? "..."
                      : dashboardData?.patients?.total?.toLocaleString() ||
                        "No data"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading
                      ? "Loading..."
                      : dashboardData?.patients?.changeLabel ||
                        "No data available"}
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
                    {loading
                      ? "..."
                      : dashboardData?.orders?.total || "No data"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading
                      ? "Loading..."
                      : dashboardData?.orders
                      ? `Pending: ${dashboardData.orders.pending} | Completed: ${dashboardData.orders.completed}`
                      : "No data available"}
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
                    {loading
                      ? "..."
                      : dashboardData?.revenue
                      ? `₹${dashboardData.revenue.total.toLocaleString()}`
                      : "No data"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading
                      ? "Loading..."
                      : dashboardData?.revenue?.changeLabel ||
                        "No data available"}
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
                    {loading ? "..." : dashboardData?.staff?.total || "No data"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {loading
                      ? "Loading..."
                      : dashboardData?.staff?.changeLabel ||
                        "No data available"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                  <CardDescription>
                    Latest system activities and updates
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loading ? (
                    <p className="text-sm text-muted-foreground">
                      Loading activities...
                    </p>
                  ) : dashboardData?.recentActivities?.length ? (
                    dashboardData.recentActivities
                      .slice(0, 6)
                      .map((activity, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              activity.type === "patient_registered"
                                ? "bg-blue-500"
                                : activity.type === "lab_results_completed"
                                ? "bg-green-500"
                                : activity.type === "payment_processed"
                                ? "bg-yellow-500"
                                : "bg-gray-500"
                            }`}
                          ></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {activity.message}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {activity.timeAgo}
                            </p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No recent activities
                    </p>
                  )}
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
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                        onClick={handleViewAllBranches}
                      >
                        View All Branches
                      </Button>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                        onClick={handleGenerateReports}
                      >
                        Generate Reports
                      </Button>
                    </>
                  )}
                  {user.role === "OPD_STAFF" && (
                    <>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        Register New Patient
                      </Button>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        Add Test Orders
                      </Button>
                    </>
                  )}
                  {user.role === "BRANCH_MANAGER" && (
                    <>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        View Branch Reports
                      </Button>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        Manage Staff
                      </Button>
                    </>
                  )}
                  {user.role === "LAB_STAFF" && (
                    <>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        Process Samples
                      </Button>
                      <Button
                        className="w-full justify-start bg-transparent"
                        variant="outline"
                      >
                        Upload Reports
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="opd">
            <OPDManagement
              selectedBranch={currentBranch._id}
              userRole={user.role}
            />
          </TabsContent>

          <TabsContent value="lab-tech">
            <LabTechnicianDashboard
              selectedBranch={currentBranch._id}
              userRole={user.role}
            />
          </TabsContent>

          <TabsContent value="admin">
            <AdminEmployeeManagement selectedBranch={currentBranch._id} />
          </TabsContent>

          <TabsContent value="patients">
            <PatientManagement user={user} />
          </TabsContent>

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

      {/* Reports Modal */}
      {showReports && (
        <ReportsDashboard
          currentBranch={currentBranch}
          user={user}
          onClose={() => setShowReports(false)}
        />
      )}
    </div>
  );
}
