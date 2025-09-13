/** @format */

"use client";

import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { getAllBranchesAsync } from "@/store/slices/branchSlice";
import {
  getAllDoctorsAsync,
  createDoctorAsync,
  updateDoctorAsync,
  toggleDoctorStatusAsync,
  addBranchNamesToAllDoctors,
  clearError,
} from "@/store/slices/doctorSlice";
import {
  getDoctorCommissionsAsync,
  getPendingCommissionsAsync,
  getCommissionReportsAsync,
  payCommissionAsync,
  bulkPayCommissionsAsync,
  clearDoctorCommissions,
  clearError as clearCommissionError,
} from "@/store/slices/commissionSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  DollarSign,
  TrendingUp,
  Calendar,
  CreditCard,
} from "lucide-react";
import { Doctor } from "@/services/doctorService";

interface DoctorManagementProps {
  user?: any;
}

export function DoctorManagement({}: DoctorManagementProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { branches, isLoading: branchesLoading } = useSelector(
    (state: RootState) => state.branches
  );
  const { selectedBranch } = useSelector((state: RootState) => state.auth);
  const { doctors, isLoading, error } = useSelector(
    (state: RootState) => state.doctors
  );
  const {
    doctorCommissions,
    doctorCommissionSummary,
    pendingCommissions,
    pendingCommissionsSummary,
    commissionReports,
    reportsSummary,
    isLoading: commissionsLoading,
    isPayingCommission,
    error: commissionError,
  } = useSelector((state: RootState) => state.commissions);

  const [newDoctor, setNewDoctor] = useState({
    name: "",
    specialization: "",
    contact: "",
    email: "",
    consultationFee: 0,
    commissionRate: 0,
    availableBranches: [] as string[],
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

  // Dialog states for doctor actions
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [isViewProfileOpen, setIsViewProfileOpen] = useState(false);
  const [isEditDetailsOpen, setIsEditDetailsOpen] = useState(false);
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);

  // Edit doctor form state
  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null);

  // Commission-related state
  const [selectedDoctorForCommissions, setSelectedDoctorForCommissions] =
    useState<Doctor | null>(null);
  const [isCommissionsDialogOpen, setIsCommissionsDialogOpen] = useState(false);
  const [commissionDateRange, setCommissionDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [commissionFilter, setCommissionFilter] = useState<
    "ALL" | "PAID" | "PENDING"
  >("ALL");
  const [selectedCommissions, setSelectedCommissions] = useState<string[]>([]);

  // Track errors for specific doctors
  const [doctorErrors, setDoctorErrors] = useState<Record<string, string>>({});

  // Cache to prevent duplicate API calls - tracks the last branch we loaded doctors for
  const loadedBranchRef = useRef<string | null>(null);

  // Single useEffect to handle all doctor management data loading
  useEffect(() => {
    const loadData = async () => {
      console.log("Doctor Management - Data loading check:", {
        hasBranches: branches.length > 0,
        selectedBranch,
        hasDoctors: doctors.length > 0,
        isLoading,
        branchesLoading,
        loadedBranch: loadedBranchRef.current,
      });

      // Step 1: Fetch branches if not loaded and not currently loading
      if (branches.length === 0 && !branchesLoading) {
        console.log("Fetching branches...");
        dispatch(getAllBranchesAsync());
        return; // Wait for branches to load before proceeding
      }

      // Step 2: Load doctors for selected branch (if not already loaded)
      if (
        selectedBranch &&
        selectedBranch !== loadedBranchRef.current &&
        !isLoading
      ) {
        console.log("Loading doctors for branch:", selectedBranch);
        loadedBranchRef.current = selectedBranch;
        dispatch(getAllDoctorsAsync(selectedBranch));
        return; // Wait for doctors to load before proceeding
      }

      // Step 3: Add branch names to doctors (after both are available)
      if (doctors.length > 0 && branches.length > 0) {
        console.log("Adding branch names to doctors...");
        dispatch(addBranchNamesToAllDoctors({ branches }));

        // Step 4: Fetch commission reports for all doctors
        console.log("Fetching commission reports for all doctors...");
        dispatch(
          getCommissionReportsAsync({ branchId: selectedBranch || undefined })
        );
      }
    };

    loadData();
  }, [selectedBranch, branches.length, doctors.length, isLoading, dispatch]);

  const departments = [
    "Cardiology",
    "Pediatrics",
    "Orthopedics",
    "Neurology",
    "Oncology",
    "Emergency",
    "Surgery",
  ];
  const specializations = [
    "Cardiology",
    "Pediatrics",
    "Orthopedics",
    "Neurology",
    "Oncology",
    "Emergency Medicine",
    "General Surgery",
    "Internal Medicine",
    "Dermatology",
    "Psychiatry",
  ];

  const handleAddDoctor = async () => {
    if (!selectedBranch) {
      dispatch(clearError());
      // Set error in state - we'll need to handle this in the slice
      return;
    }

    try {
      const doctorData = {
        ...newDoctor,
        availableBranches: [selectedBranch],
      };

      await dispatch(createDoctorAsync(doctorData)).unwrap();

      // Reset form on success
      setNewDoctor({
        name: "",
        specialization: "",
        contact: "",
        email: "",
        consultationFee: 0,
        commissionRate: 0,
        availableBranches: [],
      });
      setIsAddingDoctor(false);
    } catch (err: any) {
      console.error("Error creating doctor:", err);
    }
  };

  const toggleDoctorAvailability = async (doctorId: string) => {
    const doctor = doctors.find((d) => d._id === doctorId);
    if (!doctor) return;

    try {
      // Clear any existing error for this doctor and global error
      setDoctorErrors((prev) => ({
        ...prev,
        [doctorId]: "",
      }));
      dispatch(clearError());

      const doctorData = {
        name: doctor.name,
        specialization: doctor.specialization,
        contact: doctor.contact,
        email: doctor.email,
        consultationFee: doctor.consultationFee,
        commissionRate: doctor.commissionRate,
        availableBranches: doctor.availableBranches,
        isActive: !doctor.isActive,
      };

      await dispatch(
        toggleDoctorStatusAsync({
          doctorId,
          doctorData,
        })
      ).unwrap();
    } catch (err: any) {
      console.error("Error updating doctor availability:", err);

      // Extract the exact API error message from different possible structures
      let errorMessage = "Failed to update doctor availability";

      if (err.response?.data?.message) {
        // Direct axios response
        errorMessage = err.response.data.message;
      } else if (err.data?.message) {
        // Redux unwrapped error
        errorMessage = err.data.message;
      } else if (err.message) {
        // Standard error message
        errorMessage = err.message;
      } else if (typeof err === "string") {
        // String error
        errorMessage = err;
      }

      console.log("Full error object:", err);
      console.log("Extracted error message:", errorMessage);
      setDoctorErrors((prev) => ({
        ...prev,
        [doctorId]: errorMessage,
      }));

      // Clear the error after 10 seconds
      setTimeout(() => {
        setDoctorErrors((prev) => ({
          ...prev,
          [doctorId]: "",
        }));
      }, 10000);
    }
  };

  const updateDoctorStatus = async (doctorId: string, newStatus: string) => {
    const doctor = doctors.find((d) => d._id === doctorId);
    if (!doctor) return;

    const newIsActive = newStatus === "Active";

    try {
      // Clear any existing error for this doctor and global error
      setDoctorErrors((prev) => ({
        ...prev,
        [doctorId]: "",
      }));
      dispatch(clearError());

      const doctorData = {
        name: doctor.name,
        specialization: doctor.specialization,
        contact: doctor.contact,
        email: doctor.email,
        consultationFee: doctor.consultationFee,
        commissionRate: doctor.commissionRate,
        availableBranches: doctor.availableBranches,
        isActive: newIsActive,
      };

      await dispatch(
        toggleDoctorStatusAsync({
          doctorId,
          doctorData,
        })
      ).unwrap();
    } catch (err: any) {
      console.error("Error updating doctor status:", err);

      // Extract the exact API error message from different possible structures
      let errorMessage = "Failed to update doctor status";

      if (err.response?.data?.message) {
        // Direct axios response
        errorMessage = err.response.data.message;
      } else if (err.data?.message) {
        // Redux unwrapped error
        errorMessage = err.data.message;
      } else if (err.message) {
        // Standard error message
        errorMessage = err.message;
      } else if (typeof err === "string") {
        // String error
        errorMessage = err;
      }

      console.log("Full error object:", err);
      console.log("Extracted error message:", errorMessage);
      setDoctorErrors((prev) => ({
        ...prev,
        [doctorId]: errorMessage,
      }));

      // Clear the error after 10 seconds
      setTimeout(() => {
        setDoctorErrors((prev) => ({
          ...prev,
          [doctorId]: "",
        }));
      }, 10000);
    }
  };

  // Manual refresh function
  const refreshDoctors = () => {
    if (selectedBranch) {
      console.log("Manually refreshing doctors for branch:", selectedBranch);
      loadedBranchRef.current = null; // Reset the ref to allow reload
      dispatch(getAllDoctorsAsync(selectedBranch));
    }
  };

  // Dialog handler functions
  const handleViewProfile = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setIsViewProfileOpen(true);
  };

  const handleEditDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setEditDoctor({ ...doctor });
    setIsEditDetailsOpen(true);
  };

  const handleViewDetails = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setIsViewDetailsOpen(true);
  };

  const handleSaveEditDoctor = async () => {
    if (!editDoctor || !selectedDoctor) return;

    try {
      const doctorData = {
        name: editDoctor.name,
        specialization: editDoctor.specialization,
        contact: editDoctor.contact,
        email: editDoctor.email,
        consultationFee: editDoctor.consultationFee,
        commissionRate: editDoctor.commissionRate,
        availableBranches: editDoctor.availableBranches,
        isActive: editDoctor.isActive,
      };

      await dispatch(
        updateDoctorAsync({
          doctorId: selectedDoctor._id,
          doctorData,
        })
      ).unwrap();

      // Close dialogs and reset state
      setIsEditDetailsOpen(false);
      setSelectedDoctor(null);
      setEditDoctor(null);
    } catch (err: any) {
      console.error("Error updating doctor:", err);
    }
  };

  // Commission handlers
  const handleViewCommissions = async (doctor: Doctor) => {
    setSelectedDoctorForCommissions(doctor);
    setIsCommissionsDialogOpen(true);

    // Fetch doctor's commissions
    dispatch(
      getDoctorCommissionsAsync({
        doctorId: doctor._id,
        ...(commissionDateRange.startDate && {
          startDate: commissionDateRange.startDate,
        }),
        ...(commissionDateRange.endDate && {
          endDate: commissionDateRange.endDate,
        }),
        ...(commissionFilter !== "ALL" && {
          paymentStatus: commissionFilter as "PAID" | "PENDING",
        }),
      })
    );
  };

  const handlePayCommission = async (commissionId: string) => {
    try {
      await dispatch(payCommissionAsync({ commissionId })).unwrap();
      // Refresh commissions after payment
      if (selectedDoctorForCommissions) {
        dispatch(
          getDoctorCommissionsAsync({
            doctorId: selectedDoctorForCommissions._id,
            ...(commissionDateRange.startDate && {
              startDate: commissionDateRange.startDate,
            }),
            ...(commissionDateRange.endDate && {
              endDate: commissionDateRange.endDate,
            }),
            ...(commissionFilter !== "ALL" && {
              paymentStatus: commissionFilter as "PAID" | "PENDING",
            }),
          })
        );
      }
      // Refresh commission reports to update indicators
      if (selectedBranch) {
        dispatch(
          getCommissionReportsAsync({ branchId: selectedBranch || undefined })
        );
      }
    } catch (error) {
      console.error("Error paying commission:", error);
    }
  };

  const handleBulkPayCommissions = async () => {
    if (selectedCommissions.length === 0) return;

    try {
      await dispatch(
        bulkPayCommissionsAsync({ commissionIds: selectedCommissions })
      ).unwrap();
      setSelectedCommissions([]);
      // Refresh commissions after bulk payment
      if (selectedDoctorForCommissions) {
        dispatch(
          getDoctorCommissionsAsync({
            doctorId: selectedDoctorForCommissions._id,
            ...(commissionDateRange.startDate && {
              startDate: commissionDateRange.startDate,
            }),
            ...(commissionDateRange.endDate && {
              endDate: commissionDateRange.endDate,
            }),
            ...(commissionFilter !== "ALL" && {
              paymentStatus: commissionFilter as "PAID" | "PENDING",
            }),
          })
        );
      }
      // Refresh commission reports to update indicators
      if (selectedBranch) {
        dispatch(
          getCommissionReportsAsync({ branchId: selectedBranch || undefined })
        );
      }
    } catch (error) {
      console.error("Error bulk paying commissions:", error);
    }
  };

  const handleCommissionFilterChange = () => {
    if (selectedDoctorForCommissions) {
      dispatch(
        getDoctorCommissionsAsync({
          doctorId: selectedDoctorForCommissions._id,
          ...(commissionDateRange.startDate && {
            startDate: commissionDateRange.startDate,
          }),
          ...(commissionDateRange.endDate && {
            endDate: commissionDateRange.endDate,
          }),
          ...(commissionFilter !== "ALL" && {
            paymentStatus: commissionFilter as "PAID" | "PENDING",
          }),
        })
      );
    }
  };

  const handleCloseCommissionsDialog = () => {
    setIsCommissionsDialogOpen(false);
    setSelectedDoctorForCommissions(null);
    setSelectedCommissions([]);
    dispatch(clearDoctorCommissions());
  };

  // Helper function to get commission data for a doctor
  const getDoctorCommissionData = (doctorId: string) => {
    const doctorCommission = commissionReports.find(
      (report) => report._id === doctorId
    );
    return doctorCommission || null;
  };

  const filteredDoctors = (doctors || []).filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.doctorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDepartment =
      filterDepartment === "all" || doctor.specialization === filterDepartment;
    const matchesStatus =
      filterStatus === "all" ||
      (doctor.isActive ? "Active" : "Inactive") === filterStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-primary";
      case "On Leave":
        return "bg-secondary";
      case "Inactive":
        return "bg-muted";
      default:
        return "bg-muted";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Doctor Management
          </h2>
          <p className="text-muted-foreground">
            Manage healthcare providers and medical staff
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={refreshDoctors}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Refresh"}
          </Button>
          <Dialog open={isAddingDoctor} onOpenChange={setIsAddingDoctor}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                Add New Doctor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Doctor</DialogTitle>
                <DialogDescription>
                  Enter doctor information to create a new provider record
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={newDoctor.name}
                      onChange={(e) =>
                        setNewDoctor({ ...newDoctor, name: e.target.value })
                      }
                      placeholder="Dr. John Smith"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact Number</Label>
                    <Input
                      id="contact"
                      value={newDoctor.contact}
                      onChange={(e) =>
                        setNewDoctor({ ...newDoctor, contact: e.target.value })
                      }
                      placeholder="+91-9999888777"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="specialization">Specialization</Label>
                    <Select
                      onValueChange={(value) =>
                        setNewDoctor({ ...newDoctor, specialization: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select specialization" />
                      </SelectTrigger>
                      <SelectContent>
                        {specializations.map((spec) => (
                          <SelectItem key={spec} value={spec}>
                            {spec}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="consultationFee">Consultation Fee</Label>
                    <Input
                      id="consultationFee"
                      type="number"
                      value={newDoctor.consultationFee}
                      onChange={(e) =>
                        setNewDoctor({
                          ...newDoctor,
                          consultationFee: parseInt(e.target.value) || 0,
                        })
                      }
                      placeholder="800"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newDoctor.email}
                      onChange={(e) =>
                        setNewDoctor({ ...newDoctor, email: e.target.value })
                      }
                      placeholder="doctor@test.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commissionRate">Commission Rate (%)</Label>
                    <Input
                      id="commissionRate"
                      type="number"
                      value={newDoctor.commissionRate}
                      onChange={(e) =>
                        setNewDoctor({
                          ...newDoctor,
                          commissionRate: parseInt(e.target.value) || 0,
                        })
                      }
                      placeholder="20"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <div className="p-3 bg-muted rounded-md">
                    <p className="text-sm font-medium">
                      {selectedBranch
                        ? branches.find((b) => b._id === selectedBranch)
                            ?.name || "Selected Branch"
                        : "Loading branch..."}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Doctor will be assigned to this branch
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsAddingDoctor(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddDoctor}
                  className="bg-primary hover:bg-primary/90"
                >
                  Add Doctor
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <Input
          placeholder="Search doctors by name, ID, or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="On Leave">On Leave</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <span className="text-2xl">👨‍⚕️</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(doctors || []).length}</div>
            <p className="text-xs text-muted-foreground">
              Registered providers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Now</CardTitle>
            <span className="text-2xl">✅</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(doctors || []).filter((d) => d.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">Currently available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Status</CardTitle>
            <span className="text-2xl">🟢</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(doctors || []).filter((d) => d.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">Active doctors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Specializations
            </CardTitle>
            <span className="text-2xl">🏥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set((doctors || []).map((d) => d.specialization)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              Different specializations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Loading and Error States */}
      {isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Loading doctors...</p>
          </CardContent>
        </Card>
      )}

      {error && !doctors.length && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-red-500">{error}</p>
            <Button onClick={refreshDoctors} className="mt-2">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Doctors List */}
      {!isLoading && (doctors.length > 0 || !error) && (
        <div className="grid gap-4">
          {filteredDoctors.map((doctor) => (
            <Card key={doctor._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {doctor.name}
                      <Badge variant="secondary">{doctor.doctorId}</Badge>
                      <Badge
                        className={getStatusColor(
                          doctor.isActive ? "Active" : "Inactive"
                        )}
                      >
                        {doctor.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      {doctor.specialization} • Fee: ₹{doctor.consultationFee} •
                      Commission: {doctor.commissionRate}%
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor={`available-${doctor._id}`}
                        className="text-sm"
                      >
                        Available
                      </Label>
                      <Switch
                        id={`available-${doctor._id}`}
                        checked={doctor.isActive}
                        onCheckedChange={() =>
                          toggleDoctorAvailability(doctor._id)
                        }
                      />
                    </div>
                    {doctor.isActive && (
                      <Badge className="bg-accent">Available</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Contact Information
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Phone: {doctor.contact}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Email: {doctor.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ID: {doctor.doctorId}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Professional Details
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Specialization: {doctor.specialization}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Consultation Fee: ₹{doctor.consultationFee}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Financial & Branches
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Commission Rate: {doctor.commissionRate}%
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Branches:{" "}
                      {doctor.branchNames?.join(", ") ||
                        doctor.availableBranches.length + " branch(es)"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewProfile(doctor)}
                  >
                    View Profile
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditDetails(doctor)}
                  >
                    Edit Details
                  </Button>
                  {(() => {
                    const commissionData = getDoctorCommissionData(doctor._id);
                    const hasPending = (commissionData?.pendingAmount ?? 0) > 0;
                    const hasCommissions =
                      (commissionData?.totalCommissions ?? 0) > 0;

                    // Simple button for no commissions
                    if (!hasPending && !hasCommissions) {
                      return (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewCommissions(doctor)}
                          className="hover:border-blue-300 hover:bg-blue-50 hover:text-black"
                        >
                          <DollarSign className="h-4 w-4 mr-2 text-black hover:text-black" />
                          Commission
                        </Button>
                      );
                    }

                    // Enhanced button for commissions
                    return (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleViewCommissions(doctor)}
                        className={`relative group transition-colors duration-200 ${
                          hasPending
                            ? "bg-amber-500 hover:bg-amber-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                      >
                        <DollarSign
                          className={`h-4 w-4 mr-2 ${
                            hasPending
                              ? "animate-pulse"
                              : hasCommissions
                              ? "text-white"
                              : "text-gray-600"
                          }`}
                        />
                        <span className="relative">
                          Commission
                          {hasPending && (
                            <div className="absolute -top-1 -right-1">
                              <div className="relative">
                                <div className="absolute h-3 w-3 bg-red-400 rounded-full animate-pulse opacity-75"></div>
                                <div className="h-3 w-3 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
                              </div>
                            </div>
                          )}
                        </span>

                        {/* Enhanced badge with better positioning */}
                        {(hasPending || hasCommissions) && (
                          <div className="absolute -top-3 -right-3 transform transition-transform group-hover:scale-110">
                            <Badge
                              variant={hasPending ? "secondary" : "outline"}
                              className={`text-xs font-semibold px-2 py-1 min-w-[24px] h-6 rounded-full border-2 shadow-lg ${
                                hasPending
                                  ? "bg-gradient-to-r from-yellow-400 to-orange-400 text-orange-900 border-yellow-300 animate-bounce"
                                  : "bg-gradient-to-r from-emerald-100 to-green-100 text-green-800 border-green-300"
                              }`}
                            >
                              {hasPending
                                ? `₹${
                                    commissionData?.pendingAmount?.toLocaleString() ??
                                    "0"
                                  }`
                                : commissionData?.totalCommissions ?? 0}
                            </Badge>
                          </div>
                        )}

                        {/* Subtle glow effect for pending payments */}
                        {hasPending && (
                          <div className="absolute inset-0 rounded-md bg-gradient-to-r from-amber-400/20 to-orange-400/20 animate-pulse -z-10"></div>
                        )}
                      </Button>
                    );
                  })()}
                  {/* <Select onValueChange={(value) => updateDoctorStatus(doctor._id, value)}>
                    <SelectTrigger className="w-32 h-8">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select> */}
                  {/* <Button variant="outline" size="sm" onClick={() => handleViewDetails(doctor)}>
                    View Details
                  </Button> */}
                </div>

                {/* Error message for this specific doctor */}
                {doctorErrors[doctor._id] && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-start">
                      <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-red-800 font-medium">
                          Action Failed
                        </p>
                        <p className="text-sm text-red-700 mt-1">
                          {doctorErrors[doctor._id]}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setDoctorErrors((prev) => ({
                              ...prev,
                              [doctor._id]: "",
                            }))
                          }
                          className="mt-2 h-7 px-2 text-xs"
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && !error && filteredDoctors.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">
              No doctors found matching your search criteria.
            </p>
          </CardContent>
        </Card>
      )}

      {/* View Profile Dialog */}
      <Dialog open={isViewProfileOpen} onOpenChange={setIsViewProfileOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">Doctor Profile</DialogTitle>
            <DialogDescription className="break-words">
              Complete profile information for {selectedDoctor?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Full Name
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">
                      {selectedDoctor.name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Doctor ID
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">
                      {selectedDoctor.doctorId}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Specialization
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 break-words">
                      {selectedDoctor.specialization}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Status
                    </Label>
                    <Badge
                      className={`mt-1 ${
                        selectedDoctor.isActive ? "bg-green-600" : "bg-red-600"
                      }`}
                    >
                      {selectedDoctor.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Contact
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 break-all">
                      {selectedDoctor.contact}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Email
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1 break-all">
                      {selectedDoctor.email}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Consultation Fee
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      ₹{selectedDoctor.consultationFee}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground">
                      Commission Rate
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedDoctor.commissionRate}%
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-foreground">
                  Available Branches
                </Label>
                <p className="text-sm text-muted-foreground mt-1 break-words">
                  {selectedDoctor.branchNames?.join(", ") ||
                    selectedDoctor.availableBranches.length + " branch(es)"}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-foreground">
                    Created At
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1 break-words">
                    {new Date(selectedDoctor.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-foreground">
                    Last Updated
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1 break-words">
                    {new Date(selectedDoctor.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Details Dialog */}
      <Dialog open={isEditDetailsOpen} onOpenChange={setIsEditDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">
              Edit Doctor Details
            </DialogTitle>
            <DialogDescription className="break-words">
              Update doctor information and settings
            </DialogDescription>
          </DialogHeader>
          {editDoctor && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Full Name</Label>
                  <Input
                    id="edit-name"
                    value={editDoctor.name}
                    onChange={(e) =>
                      setEditDoctor({ ...editDoctor, name: e.target.value })
                    }
                    placeholder="Dr. John Smith"
                    className="break-words"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Contact Number</Label>
                  <Input
                    id="edit-contact"
                    value={editDoctor.contact}
                    onChange={(e) =>
                      setEditDoctor({ ...editDoctor, contact: e.target.value })
                    }
                    placeholder="+91-9999888777"
                    className="break-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-specialization">Specialization</Label>
                  <Select
                    value={editDoctor.specialization}
                    onValueChange={(value) =>
                      setEditDoctor({ ...editDoctor, specialization: value })
                    }
                  >
                    <SelectTrigger className="break-words">
                      <SelectValue placeholder="Select specialization" />
                    </SelectTrigger>
                    <SelectContent>
                      {specializations.map((spec) => (
                        <SelectItem
                          key={spec}
                          value={spec}
                          className="break-words"
                        >
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-consultationFee">Consultation Fee</Label>
                  <Input
                    id="edit-consultationFee"
                    type="number"
                    value={editDoctor.consultationFee}
                    onChange={(e) =>
                      setEditDoctor({
                        ...editDoctor,
                        consultationFee: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email Address</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editDoctor.email}
                    onChange={(e) =>
                      setEditDoctor({ ...editDoctor, email: e.target.value })
                    }
                    placeholder="doctor@test.com"
                    className="break-all"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-commissionRate">
                    Commission Rate (%)
                  </Label>
                  <Input
                    id="edit-commissionRate"
                    type="number"
                    value={editDoctor.commissionRate}
                    onChange={(e) =>
                      setEditDoctor({
                        ...editDoctor,
                        commissionRate: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="20"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-isActive"
                  checked={editDoctor.isActive}
                  onCheckedChange={(checked) =>
                    setEditDoctor({ ...editDoctor, isActive: checked })
                  }
                />
                <Label htmlFor="edit-isActive" className="break-words">
                  Active Status
                </Label>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDetailsOpen(false)}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveEditDoctor}
                  className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={isViewDetailsOpen} onOpenChange={setIsViewDetailsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="break-words">Doctor Details</DialogTitle>
            <DialogDescription className="break-words">
              Comprehensive information about {selectedDoctor?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedDoctor && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Name</p>
                      <p className="text-sm font-medium break-words">
                        {selectedDoctor.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Doctor ID</p>
                      <p className="text-sm font-medium break-words">
                        {selectedDoctor.doctorId}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Specialization
                      </p>
                      <p className="text-sm font-medium break-words">
                        {selectedDoctor.specialization}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">
                      Contact Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="text-sm font-medium break-all">
                        {selectedDoctor.contact}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium break-all">
                        {selectedDoctor.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Status</p>
                      <Badge
                        className={`${
                          selectedDoctor.isActive
                            ? "bg-green-600"
                            : "bg-red-600"
                        }`}
                      >
                        {selectedDoctor.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm break-words">
                      Financial Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Consultation Fee
                      </p>
                      <p className="text-sm font-medium">
                        ₹{selectedDoctor.consultationFee}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Commission Rate
                      </p>
                      <p className="text-sm font-medium">
                        {selectedDoctor.commissionRate}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Branches</p>
                      <p className="text-sm font-medium">
                        {selectedDoctor.availableBranches.length}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm break-words">
                    Branch Assignment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2 break-words">
                    Available at the following branches:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedDoctor.branchNames?.map((branchName, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="break-words"
                      >
                        {branchName}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-muted-foreground">
                <div>
                  <p className="break-words">
                    Created:{" "}
                    {new Date(selectedDoctor.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="break-words">
                    Last Updated:{" "}
                    {new Date(selectedDoctor.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Commission Management Dialog */}
      <Dialog
        open={isCommissionsDialogOpen}
        onOpenChange={setIsCommissionsDialogOpen}
      >
        <DialogContent className=" sm:max-w-7xl max-h-[90vh] overflow-hidden flex flex-col p-0 !w-[98vw] !max-w-7xl">
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Commission Management - {selectedDoctorForCommissions?.name}
            </DialogTitle>
            <DialogDescription>
              View and manage doctor commissions, payments, and earnings
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-6">
            {selectedDoctorForCommissions && (
              <Tabs defaultValue="commissions" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="commissions">
                    Commission Details
                  </TabsTrigger>
                  <TabsTrigger value="summary">Summary & Reports</TabsTrigger>
                </TabsList>

                <TabsContent value="commissions" className="space-y-4">
                  {/* Filters */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Filters & Actions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <Label>Start Date</Label>
                          <Input
                            type="date"
                            value={commissionDateRange.startDate}
                            onChange={(e) =>
                              setCommissionDateRange((prev) => ({
                                ...prev,
                                startDate: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label>End Date</Label>
                          <Input
                            type="date"
                            value={commissionDateRange.endDate}
                            onChange={(e) =>
                              setCommissionDateRange((prev) => ({
                                ...prev,
                                endDate: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label>Status Filter</Label>
                          <Select
                            value={commissionFilter}
                            onValueChange={(
                              value: "ALL" | "PAID" | "PENDING"
                            ) => setCommissionFilter(value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ALL">
                                All Commissions
                              </SelectItem>
                              <SelectItem value="PENDING">
                                Pending Only
                              </SelectItem>
                              <SelectItem value="PAID">Paid Only</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-end gap-2">
                          <Button
                            onClick={handleCommissionFilterChange}
                            disabled={commissionsLoading}
                          >
                            Apply Filters
                          </Button>
                          {selectedCommissions.length > 0 && (
                            <Button
                              onClick={handleBulkPayCommissions}
                              disabled={isPayingCommission}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Pay Selected ({selectedCommissions.length})
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Commissions Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Commission Records</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {commissionsLoading ? (
                        <div className="text-center py-8">
                          Loading commissions...
                        </div>
                      ) : commissionError ? (
                        <div className="text-center py-8 text-red-500">
                          Error: {commissionError}
                        </div>
                      ) : doctorCommissions.length > 0 ? (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12">
                                <input
                                  type="checkbox"
                                  checked={
                                    selectedCommissions.length ===
                                    doctorCommissions.filter(
                                      (c) => c.paymentStatus === "PENDING"
                                    ).length
                                  }
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedCommissions(
                                        doctorCommissions
                                          .filter(
                                            (c) => c.paymentStatus === "PENDING"
                                          )
                                          .map((c) => c._id)
                                      );
                                    } else {
                                      setSelectedCommissions([]);
                                    }
                                  }}
                                />
                              </TableHead>
                              <TableHead>Order ID</TableHead>
                              <TableHead>Amount</TableHead>
                              <TableHead>Percentage</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {doctorCommissions.map((commission) => (
                              <TableRow key={commission._id}>
                                <TableCell>
                                  {commission.paymentStatus === "PENDING" && (
                                    <input
                                      type="checkbox"
                                      checked={selectedCommissions.includes(
                                        commission._id
                                      )}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedCommissions((prev) => [
                                            ...prev,
                                            commission._id,
                                          ]);
                                        } else {
                                          setSelectedCommissions((prev) =>
                                            prev.filter(
                                              (id) => id !== commission._id
                                            )
                                          );
                                        }
                                      }}
                                    />
                                  )}
                                </TableCell>
                                <TableCell className="font-medium">
                                  {commission.orderId.orderId}
                                </TableCell>
                                <TableCell>
                                  ₹{commission.amount.toLocaleString()}
                                </TableCell>
                                <TableCell>{commission.percentage}%</TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      commission.paymentStatus === "PAID"
                                        ? "default"
                                        : "secondary"
                                    }
                                  >
                                    {commission.paymentStatus}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {new Date(
                                    commission.calculatedDate
                                  ).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                  {commission.paymentStatus === "PENDING" && (
                                    <Button
                                      size="sm"
                                      onClick={() =>
                                        handlePayCommission(commission._id)
                                      }
                                      disabled={isPayingCommission}
                                      className="bg-green-600 hover:bg-green-700"
                                    >
                                      <CreditCard className="h-4 w-4 mr-1" />
                                      Pay
                                    </Button>
                                  )}
                                  {commission.paymentStatus === "PAID" &&
                                    commission.paymentDate && (
                                      <span className="text-sm text-green-600">
                                        Paid on{" "}
                                        {new Date(
                                          commission.paymentDate
                                        ).toLocaleDateString()}
                                      </span>
                                    )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No commissions found for the selected criteria
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="summary" className="space-y-4">
                  {/* Summary Cards */}
                  {doctorCommissionSummary && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">
                            Total Commissions
                          </CardTitle>
                          <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">
                            {doctorCommissionSummary.totalCommissions}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">
                            Total Earnings
                          </CardTitle>
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">
                            ₹
                            {doctorCommissionSummary.totalAmount.toLocaleString()}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">
                            Paid Amount
                          </CardTitle>
                          <CreditCard className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-green-600">
                            ₹
                            {doctorCommissionSummary.paidAmount.toLocaleString()}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">
                            Pending Amount
                          </CardTitle>
                          <AlertCircle className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-orange-600">
                            ₹
                            {doctorCommissionSummary.pendingAmount.toLocaleString()}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Doctor Info */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Doctor Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Name</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedDoctorForCommissions.name}
                        </p>
                      </div>
                      <div>
                        <Label>Doctor ID</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedDoctorForCommissions.doctorId}
                        </p>
                      </div>
                      <div>
                        <Label>Specialization</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedDoctorForCommissions.specialization}
                        </p>
                      </div>
                      <div>
                        <Label>Commission Rate</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedDoctorForCommissions.commissionRate}%
                        </p>
                      </div>
                      <div>
                        <Label>Consultation Fee</Label>
                        <p className="text-sm text-muted-foreground">
                          ₹{selectedDoctorForCommissions.consultationFee}
                        </p>
                      </div>
                      <div>
                        <Label>Contact</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedDoctorForCommissions.contact}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>

          <div className="border-t px-6 py-4 flex justify-end">
            <Button onClick={handleCloseCommissionsDialog}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
