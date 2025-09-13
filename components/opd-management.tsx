/** @format */

"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import {
  getPatientDetailsAsync,
  clearPatientDetails,
} from "@/store/slices/patientSlice";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, User, FileText, Users, Calendar, Eye } from "lucide-react";
import { api } from "@/services/api";
import { patientService, PatientDetails } from "@/services/patientService";
import { showToast } from "@/lib/toast";

interface Patient {
  _id: string;
  patientId: string;
  name: string;
  age: number;
  dob: string;
  gender: string;
  contact: string;
  address: string;
  branchId: string;
  registeredBy?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Doctor {
  _id: string;
  doctorId: string;
  name: string;
  specialization: string;
  contact: string;
  email: string;
  consultationFee: number;
  commissionRate: number;
  availableBranches: string[];
  isActive: boolean;
}

interface Visit {
  _id: string;
  patientId: string;
  doctorId: string;
  visitType: string;
  consultationFee: number;
  paymentMode: string;
  paymentStatus: string;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: Doctor;
}

interface Test {
  _id: string;
  testId: string;
  testName: string;
  price: number;
  category: string;
  isActive: boolean;
}

interface TestOrderItem {
  testId: string;
  testName: string;
  price: number;
}

interface OPDManagementProps {
  selectedBranch: string;
  userRole: string;
}

export function OPDManagement({
  selectedBranch,
  userRole,
}: OPDManagementProps) {
  const dispatch = useDispatch<AppDispatch>();
  const {
    patientDetails,
    isLoading: patientDetailsLoading,
    error: patientDetailsError,
  } = useSelector((state: RootState) => state.patients);
  const branchName =
    localStorage.getItem("selected_branch_name") || selectedBranch;
  const [activeTab, setActiveTab] = useState("patients");

  // State for patient details dialog
  const [patientDetailsOpen, setPatientDetailsOpen] = useState(false);

  // State for patients
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsPagination, setPatientsPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // State for doctors
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);

  // State for visits
  const [visits, setVisits] = useState<Visit[]>([]);
  const [visitsLoading, setVisitsLoading] = useState(false);

  // New patient form state
  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    dob: "",
    gender: "",
    contact: "",
    address: "",
  });

  // New visit form state
  const [newVisit, setNewVisit] = useState({
    patientId: "",
    doctorId: "",
    visitType: "CONSULTATION",
    consultationFee: 600,
    paymentMode: "CASH",
  });

  // Post consultation state
  const [availableTests, setAvailableTests] = useState<Test[]>([]);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testOrder, setTestOrder] = useState({
    patientId: "",
    visitId: "",
    referringDoctorId: "",
    tests: [] as TestOrderItem[],
    paymentMode: "CASH",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch patients by branch
  const fetchPatients = async (page = 1) => {
    try {
      console.log(
        "Fetching patients for branch:",
        selectedBranch,
        "page:",
        page
      );
      setPatientsLoading(true);
      const response = await api.get(
        `/api/opd/branches/${selectedBranch}/patients?page=${page}&limit=10`
      );
      console.log("Patients fetch response:", response.data);
      if (response.data.success) {
        setPatients(response.data.data);
        // Map the pagination structure to match our current state
        const pagination = response.data.pagination;
        setPatientsPagination({
          currentPage: pagination.page,
          totalPages: pagination.totalPages,
          totalItems: pagination.total,
          hasNextPage: pagination.page < pagination.totalPages,
          hasPrevPage: pagination.page > 1,
        });
      }
    } catch (error: any) {
      console.error("Error fetching patients:", error);
      console.error("Error response:", error.response);
    } finally {
      setPatientsLoading(false);
    }
  };

  // Fetch doctors by branch
  const fetchDoctors = async () => {
    try {
      console.log("Fetching doctors for branch:", selectedBranch);
      setDoctorsLoading(true);
      const response = await api.get(
        `/api/admin/doctors?branchId=${selectedBranch}`
      );
      console.log("Doctors fetch response:", response.data);
      if (response.data.success) {
        console.log("Branch doctors from API:", response.data.data);
        setDoctors(response.data.data);
      }
    } catch (error: any) {
      console.error("Error fetching doctors:", error);
      console.error("Error response:", error.response);
      console.error("Error status:", error.response?.status);
      console.error("Error data:", error.response?.data);
    } finally {
      setDoctorsLoading(false);
    }
  };

  // Fetch visits by branch
  const fetchVisits = async () => {
    try {
      console.log("Fetching visits for branch:", selectedBranch);
      setVisitsLoading(true);
      const response = await api.get(
        `/api/opd/visits?branchId=${selectedBranch}`
      );
      console.log("Visits fetch response:", response.data);
      if (response.data.success) {
        setVisits(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching visits:", error);
    } finally {
      setVisitsLoading(false);
    }
  };

  // Handle viewing patient details
  const handleViewPatientDetails = async (patientId: string) => {
    console.log("Viewing patient details for ID:", patientId);
    setPatientDetailsOpen(true);
    dispatch(getPatientDetailsAsync(patientId));
  };

  // Handle closing patient details dialog
  const handleClosePatientDetails = () => {
    setPatientDetailsOpen(false);
    dispatch(clearPatientDetails());
  };

  // Register new patient
  const handleRegisterPatient = async () => {
    console.log("Register patient called with data:", newPatient);
    console.log("Selected branch:", selectedBranch);

    if (
      !newPatient.name ||
      !newPatient.age ||
      !newPatient.gender ||
      !newPatient.contact
    ) {
      showToast.error("Please fill in all required fields");
      return;
    }

    try {
      setIsSubmitting(true);
      const patientData = {
        ...newPatient,
        age: Number(newPatient.age),
        branchId: selectedBranch,
      };

      console.log("Sending patient data:", patientData);
      console.log("API base URL:", api.defaults.baseURL);

      const response = await api.post("/api/opd/patients", patientData);
      console.log("Patient registration response:", response.data);

      if (response.data.success) {
        setNewPatient({
          name: "",
          age: "",
          dob: "",
          gender: "",
          contact: "",
          address: "",
        });
        fetchPatients(); // Refresh patients list
        showToast.success("Patient registered successfully!");
      }
    } catch (error: any) {
      console.error("Error registering patient:", error);
      console.error("Error response:", error.response);
      console.error("Error config:", error.config);
      showToast.error(error.response?.data?.message || "Failed to register patient");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Create new visit
  const handleCreateVisit = async () => {
    console.log("Create visit called with data:", newVisit);

    if (!newVisit.patientId || !newVisit.doctorId) {
      showToast.error("Please select both patient and doctor");
      return;
    }

    try {
      setIsSubmitting(true);

      // Find the selected patient to get their patientId
      const selectedPatient = patients.find(
        (p) => p._id === newVisit.patientId
      );

      const visitData = {
        ...newVisit,
        patientId: selectedPatient?.patientId || newVisit.patientId, // Use formatted patientId
        branchId: selectedBranch,
      };

      console.log("Sending visit data:", visitData);

      const response = await api.post("/api/opd/visits", visitData);
      console.log("Visit creation response:", response.data);

      if (response.data.success) {
        setNewVisit({
          patientId: "",
          doctorId: "",
          visitType: "CONSULTATION",
          consultationFee: 600,
          paymentMode: "CASH",
        });
        fetchVisits(); // Refresh visits list
        showToast.success("Visit created successfully!");
      }
    } catch (error: any) {
      console.error("Error creating visit:", error);
      console.error("Error response:", error.response);
      showToast.error(error.response?.data?.message || "Failed to create visit");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update payment status
  const handleUpdatePaymentStatus = async (visitId: string, status: string) => {
    try {
      const response = await api.put(`/api/opd/visits/${visitId}`, {
        paymentStatus: status,
      });
      if (response.data.success) {
        fetchVisits(); // Refresh visits list
        showToast.success("Payment status updated successfully!");
      }
    } catch (error: any) {
      console.error("Error updating payment status:", error);
      showToast.error(error.response?.data?.message || "Failed to update payment status");
    }
  };

  // Handle print bill
  const handlePrintBill = (visit: Visit) => {
    // Extract patient name safely
    const getPatientName = () => {
      if (
        visit.patient &&
        typeof visit.patient === "object" &&
        "name" in visit.patient
      ) {
        return visit.patient.name;
      }
      return visit.patientId || "Unknown Patient";
    };

    // Extract doctor name safely
    const getDoctorName = () => {
      if (
        visit.doctor &&
        typeof visit.doctor === "object" &&
        "name" in visit.doctor
      ) {
        return visit.doctor.name;
      }
      if (
        visit.doctorId &&
        typeof visit.doctorId === "object" &&
        "name" in visit.doctorId
      ) {
        return (visit.doctorId as any).name;
      }
      return visit.doctorId || "Unknown Doctor";
    };
    // Generate bill content
    const billContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medical Bill</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px;
              font-size: 14px;
              line-height: 1.4;
            }
            .bill-container {
              border: 3px dashed #007bff;
              padding: 20px;
              background: #fff;
              max-width: 100%;
              max-height: 50vh;
              position: relative;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
            }
            .watermark {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 48px;
              color: rgba(0, 0, 0, 0.04);
              z-index: 0;
              pointer-events: none;
              font-family: Arial, sans-serif;
              font-weight: bold;
              user-select: none;
              white-space: nowrap;
              letter-spacing: 4px;
            }
            .bill-content {
              position: relative;
              z-index: 1;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #333; 
              padding-bottom: 10px; 
              margin-bottom: 15px; 
            }
            .header h2 { 
              margin: 0 0 5px 0; 
              font-size: 24px; 
              font-weight: bold; 
              color: #333;
            }
            .header p { 
              margin: 2px 0; 
              font-size: 12px; 
              color: #666;
            }
            .bill-details { 
              display: grid; 
              grid-template-columns: 1fr 1fr 1fr; 
              gap: 20px; 
              margin: 15px 0; 
            }
            .detail-section h4 {
              margin: 0 0 8px 0;
              font-size: 14px;
              color: #333;
              border-bottom: 1px solid #ddd;
              padding-bottom: 4px;
            }
            .detail-section div { 
              margin: 4px 0; 
              font-size: 13px;
            }
            .detail-section .label { 
              font-weight: bold; 
              color: #555;
            }
            .amount-section { 
              text-align: right;
              border-top: 2px solid #333; 
              padding-top: 15px; 
              margin-top: 20px; 
            }
            .amount-row { 
              display: flex; 
              justify-content: space-between; 
              margin: 5px 0;
              font-size: 16px;
            }
            .total-row { 
              font-weight: bold; 
              font-size: 18px;
              border-top: 1px solid #333;
              padding-top: 8px;
              margin-top: 8px;
            }
            .footer { 
              text-align: center; 
              margin-top: 20px; 
              font-size: 12px; 
              color: #666;
              border-top: 1px dashed #666; 
              padding-top: 10px; 
            }
            .print-btn { 
              margin-top: 20px; 
              padding: 12px 24px; 
              background: #007bff; 
              color: white; 
              border: none; 
              cursor: pointer; 
              font-size: 14px;
              border-radius: 4px;
              display: block;
              margin-left: auto;
              margin-right: auto;
            }
            @media print { 
              .print-btn { display: none; } 
              body { margin: 0; padding: 10px; }
              .bill-container { border: 2px solid #000; }
            }
          </style>
        </head>
        <body>
          <div class="bill-container">
            <!-- Medical watermark -->
            <div class="watermark">HEAL DIAGNOSTIC CENTER</div>
            
            <div class="bill-content">
              <div class="header">
                <h2>⚕️ HEAL DIAGNOSTIC CENTER ⚕️</h2>
                <p><strong>Branch:</strong> ${
                  localStorage.getItem("selected_branch_name") || "Main Branch"
                }</p>
                <p><strong>Address:</strong> 123 Medical Street, Health City - 123456</p>
                <p><strong>Phone:</strong> +91-XXXXXXXXXX | <strong>Email:</strong> info@healdiagnostic.com</p>
                <p style="margin-top: 8px; font-weight: bold;">Medical Consultation Bill</p>
                <p>Date: ${new Date().toLocaleDateString()} | Time: ${new Date().toLocaleTimeString()}</p>
              </div>
            
            <div class="bill-details">
              <div class="detail-section">
                <h4>Patient Information</h4>
                <div><span class="label">Name:</span> ${getPatientName()}</div>
                <div><span class="label">Bill No:</span> #${visit._id
                  .slice(-8)
                  .toUpperCase()}</div>
                <div><span class="label">Visit Date:</span> ${new Date(
                  visit.createdAt
                ).toLocaleDateString()}</div>
              </div>
              
              <div class="detail-section">
                <h4>Doctor Information</h4>
                <div><span class="label">Doctor:</span> ${getDoctorName()}</div>
                <div><span class="label">Visit Type:</span> ${
                  visit.visitType
                }</div>
                <div><span class="label">Department:</span> General Medicine</div>
              </div>
              
              <div class="detail-section">
                <h4>Payment Information</h4>
                <div><span class="label">Payment Mode:</span> ${
                  visit.paymentMode
                }</div>
                <div><span class="label">Payment Status:</span> ${
                  visit.paymentStatus
                }</div>
                <div><span class="label">Bill Status:</span> Generated</div>
              </div>
            </div>
            
            <div class="amount-section">
              <div class="amount-row">
                <span>Consultation Fee:</span>
                <span>₹${visit.consultationFee}</span>
              </div>
              <div class="amount-row">
                <span>GST (0%):</span>
                <span>₹0</span>
              </div>
              <div class="amount-row total-row">
                <span>TOTAL AMOUNT:</span>
                <span>₹${visit.consultationFee}</span>
              </div>
            </div>
            
            <div class="footer">
              <p>Thank you for choosing HEAL Diagnostic Center!</p>
              <p>For any queries, please contact: +91-XXXXXXXXXX | Email: info@healdiagnostic.com</p>
            </div>
            
            <button class="print-btn" onclick="window.print()">🖨️ Print Bill</button>
            </div>
          </div>
        </body>
      </html>
    `;

    // Create a hidden iframe for printing
    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.top = "-10000px";
    iframe.style.left = "-10000px";
    document.body.appendChild(iframe);

    // Write content to iframe and print
    if (iframe.contentWindow) {
      iframe.contentWindow.document.open();
      iframe.contentWindow.document.write(billContent);
      iframe.contentWindow.document.close();

      // Print after content loads
      iframe.onload = () => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();

          // Remove iframe after printing
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }
      };
    }
  };

  // Handle print blank prescription
  const handlePrintBlankPrescription = (visit: Visit) => {
    // Extract patient and doctor names safely
    const getPatientName = () => {
      if (
        visit.patient &&
        typeof visit.patient === "object" &&
        "name" in visit.patient
      ) {
        return visit.patient.name;
      }
      return visit.patientId || "Patient Name";
    };

    const getDoctorName = () => {
      if (
        visit.doctor &&
        typeof visit.doctor === "object" &&
        "name" in visit.doctor
      ) {
        return visit.doctor.name;
      }
      if (
        visit.doctorId &&
        typeof visit.doctorId === "object" &&
        "name" in visit.doctorId
      ) {
        return (visit.doctorId as any).name;
      }
      return visit.doctorId || "Doctor Name";
    };

    // Generate prescription content
    const prescriptionContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medical Prescription</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px;
              font-size: 14px;
              line-height: 1.6;
            }
            .prescription-container {
              border: 2px solid #333;
              padding: 20px;
              background: #fff;
              max-width: 800px;
              margin: 0 auto;
              position: relative;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 15px;
              margin-bottom: 20px;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              color: #333;
              font-weight: bold;
            }
            .header h2 {
              margin: 5px 0;
              font-size: 18px;
              color: #666;
            }
            .header p {
              margin: 2px 0;
              font-size: 12px;
              color: #666;
            }
            .patient-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 25px;
              padding: 15px;
              background: #f9f9f9;
              border: 1px solid #ddd;
            }
            .patient-info div {
              display: flex;
              margin: 5px 0;
            }
            .patient-info .label {
              font-weight: bold;
              width: 100px;
              color: #333;
            }
            .prescription-section {
              margin: 25px 0;
            }
            .prescription-section h3 {
              background: #f0f0f0;
              padding: 8px 15px;
              margin: 0 0 15px 0;
              border-left: 4px solid #007bff;
              font-size: 16px;
            }
            .rx-symbol {
              font-size: 36px;
              color: #007bff;
              margin: 20px 0;
              text-align: center;
            }
            .medicine-lines {
              min-height: 300px;
              border: 1px solid #ddd;
              padding: 15px;
              background: white;
              position: relative;
            }
            .medicine-lines::before {
              content: '';
              position: absolute;
              top: 0;
              left: 15px;
              right: 15px;
              height: 100%;
              background-image: repeating-linear-gradient(
                transparent,
                transparent 24px,
                #e0e0e0 24px,
                #e0e0e0 25px
              );
            }
            .advice-section {
              margin-top: 25px;
              padding: 15px;
              border: 1px solid #ddd;
              background: #f9f9f9;
            }
            .advice-lines {
              min-height: 80px;
              background: white;
              padding: 10px;
              border: 1px solid #ddd;
              position: relative;
            }
            .advice-lines::before {
              content: '';
              position: absolute;
              top: 0;
              left: 10px;
              right: 10px;
              height: 100%;
              background-image: repeating-linear-gradient(
                transparent,
                transparent 24px,
                #e0e0e0 24px,
                #e0e0e0 25px
              );
            }
            .doctor-signature {
              text-align: right;
              margin-top: 40px;
              padding: 15px 0;
              border-top: 1px solid #ddd;
            }
            .signature-line {
              border-top: 1px solid #333;
              width: 200px;
              margin: 20px 0 5px auto;
            }
            .print-btn { 
              margin-top: 20px; 
              padding: 12px 24px; 
              background: #28a745; 
              color: white; 
              border: none; 
              cursor: pointer; 
              font-size: 14px;
              border-radius: 4px;
              display: block;
              margin-left: auto;
              margin-right: auto;
            }
            @media print { 
              .print-btn { display: none; } 
              body { margin: 0; padding: 10px; }
            }
          </style>
        </head>
        <body>
          <div class="prescription-container">
            <div class="header">
              <h1>⚕️ HEAL DIAGNOSTIC CENTER ⚕️</h1>
              <h2>Medical Prescription</h2>
              <p><strong>Branch:</strong> ${
                localStorage.getItem("selected_branch_name") || "Main Branch"
              }</p>
              <p><strong>Address:</strong> 123 Medical Street, Health City - 123456</p>
              <p><strong>Phone:</strong> +91-XXXXXXXXXX | <strong>Email:</strong> info@healdiagnostic.com</p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="patient-info">
              <div>
                <div><span class="label">Patient Name:</span> ${getPatientName()}</div>
                <div><span class="label">Age:</span> ${
                  visit.patient?.age || "__"
                } years</div>
                <div><span class="label">Gender:</span> ${
                  visit.patient?.gender || "M/F"
                }</div>
                <div><span class="label">Contact:</span> ${
                  visit.patient?.contact || "+91-__________"
                }</div>
              </div>
              <div>
                <div><span class="label">Patient ID:</span> ${
                  visit.patientId
                }</div>
                <div><span class="label">Visit Date:</span> ${new Date(
                  visit.createdAt
                ).toLocaleDateString()}</div>
                <div><span class="label">Visit Type:</span> ${
                  visit.visitType
                }</div>
                <div><span class="label">Prescription No:</span> RX${visit._id
                  .slice(-6)
                  .toUpperCase()}</div>
              </div>
            </div>
            
            <div class="rx-symbol">℞</div>
            
            <div class="prescription-section">
              <h3>Prescription</h3>
              <div class="medicine-lines">
                <!-- Blank lines for writing medicines -->
              </div>
            </div>
            
            <div class="advice-section">
              <h3 style="margin-top: 0; background: none; padding: 0; border: none; color: #333;">Advice / Instructions:</h3>
              <div class="advice-lines">
                <!-- Blank lines for advice -->
              </div>
            </div>
            
            <div class="doctor-signature">
              <div><strong>Doctor:</strong> ${getDoctorName()}</div>
              <div><strong>Registration No:</strong> ________________</div>
              <div class="signature-line"></div>
              <div><strong>Doctor's Signature</strong></div>
            </div>
            
            <button class="print-btn" onclick="window.print()">🖨️ Print Prescription</button>
          </div>
        </body>
      </html>
    `;

    // Create a hidden iframe for printing
    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.top = "-10000px";
    iframe.style.left = "-10000px";
    document.body.appendChild(iframe);

    // Write content to iframe and print
    if (iframe.contentWindow) {
      iframe.contentWindow.document.open();
      iframe.contentWindow.document.write(prescriptionContent);
      iframe.contentWindow.document.close();

      // Print after content loads
      iframe.onload = () => {
        if (iframe.contentWindow) {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();

          // Remove iframe after printing
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }
      };
    }
  };

  // Fetch available tests
  const fetchTests = async () => {
    if (!selectedBranch) return;
    
    try {
      setTestsLoading(true);
      const response = await api.get(`/api/admin/tests?branchId=${selectedBranch}&page=1&limit=20&isActive=true`);
      if (response.data.success) {
        setAvailableTests(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tests:", error);
    } finally {
      setTestsLoading(false);
    }
  };

  // Submit test order
  const handleSubmitTestOrder = async () => {
    if (
      !testOrder.patientId ||
      !testOrder.visitId ||
      !testOrder.referringDoctorId ||
      testOrder.tests.length === 0
    ) {
      showToast.error("Please fill in all required fields and select at least one test");
      return;
    }

    try {
      setIsSubmitting(true);

      // Find the selected patient to get their formatted patientId
      const selectedPatient = patients.find(
        (p) => p._id === testOrder.patientId
      );

      const orderData = {
        ...testOrder,
        patientId: selectedPatient?.patientId || testOrder.patientId, // Use formatted patientId
        branchId: selectedBranch,
      };

      const response = await api.post("/api/opd/test-orders", orderData);

      if (response.data.success) {
        setTestOrder({
          patientId: "",
          visitId: "",
          referringDoctorId: "",
          tests: [],
          paymentMode: "CASH",
        });
        showToast.success("Test order submitted successfully!");
      }
    } catch (error: any) {
      console.error("Error submitting test order:", error);
      showToast.error(error.response?.data?.message || "Failed to submit test order");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add test to order
  const addTestToOrder = (test: Test) => {
    const exists = testOrder.tests.find((t) => t.testId === test._id);
    if (!exists) {
      setTestOrder({
        ...testOrder,
        tests: [
          ...testOrder.tests,
          {
            testId: test._id,
            testName: test.testName,
            price: test.price,
          },
        ],
      });
    }
  };

  // Remove test from order
  const removeTestFromOrder = (testId: string) => {
    setTestOrder({
      ...testOrder,
      tests: testOrder.tests.filter((t) => t.testId !== testId),
    });
  };

  useEffect(() => {
    console.log("OPD Management component loaded");
    console.log("Selected branch:", selectedBranch);
    console.log("User role:", userRole);
    console.log("API base URL:", api.defaults.baseURL);

    // Test API connectivity with branch-specific endpoint
    const testAPI = async () => {
      if (!selectedBranch) return;
      
      try {
        console.log("Testing API connectivity...");
        const response = await api.get(`/api/admin/doctors?branchId=${selectedBranch}`);
        console.log("API test successful:", response.status);
      } catch (error: any) {
        console.error("API test failed:", error);
        console.error("Is your backend running on the correct port?");
      }
    };

    testAPI();
    fetchPatients();
    fetchDoctors();
    fetchVisits();
    fetchTests();
  }, [selectedBranch]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">OPD Management</h2>
          <p className="text-muted-foreground">
            Manage patient registration, consultations, and visits
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Branch: {branchName}
        </Badge>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="register">Register Patient</TabsTrigger>
          <TabsTrigger value="visits">Visit Management</TabsTrigger>
          <TabsTrigger value="consultation">Post Consultation</TabsTrigger>
          <TabsTrigger value="patients">Patient Management</TabsTrigger>
        </TabsList>

        {/* Patient Management Tab */}
        <TabsContent value="patients" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Patient List
              </CardTitle>
              <CardDescription>
                View and manage all registered patients
              </CardDescription>
            </CardHeader>
            <CardContent>
              {patientsLoading ? (
                <div className="text-center py-8">Loading patients...</div>
              ) : (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Registered Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patients.map((patient) => (
                        <TableRow key={patient._id}>
                          <TableCell className="font-medium">
                            {patient.patientId}
                          </TableCell>
                          <TableCell>{patient.name}</TableCell>
                          <TableCell>{patient.age}</TableCell>
                          <TableCell>{patient.gender}</TableCell>
                          <TableCell>{patient.contact}</TableCell>
                          <TableCell>
                            {new Date(patient.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                patient.isActive ? "default" : "secondary"
                              }
                            >
                              {patient.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleViewPatientDetails(patient._id)
                              }
                              className="text-xs sm:text-sm"
                            >
                              <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                              <span className="hidden sm:inline">
                                View Details
                              </span>
                              <span className="sm:hidden">View</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {/* Pagination */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {patients.length} of{" "}
                      {patientsPagination.totalItems} patients
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!patientsPagination.hasPrevPage}
                        onClick={() =>
                          fetchPatients(patientsPagination.currentPage - 1)
                        }
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!patientsPagination.hasNextPage}
                        onClick={() =>
                          fetchPatients(patientsPagination.currentPage + 1)
                        }
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Visit Management Tab */}
        <TabsContent value="visits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Create New Visit
              </CardTitle>
              <CardDescription>
                Schedule a consultation visit for a patient
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Select Patient</Label>
                  <Select
                    onValueChange={(value) =>
                      setNewVisit({ ...newVisit, patientId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient._id} value={patient._id}>
                          {patient.name} ({patient.patientId}) - Age{" "}
                          {patient.age}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>
                    Select Doctor {doctorsLoading && "(Loading...)"}
                  </Label>
                  <Select
                    onValueChange={(value) => {
                      console.log("Doctor selected:", value);
                      const doctor = doctors.find((d) => d._id === value);
                      console.log("Found doctor:", doctor);
                      setNewVisit({
                        ...newVisit,
                        doctorId: value,
                        consultationFee: doctor?.consultationFee || 600,
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          doctorsLoading
                            ? "Loading doctors..."
                            : `Choose doctor (${doctors.length} available)`
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {doctorsLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading doctors...
                        </SelectItem>
                      ) : doctors.length === 0 ? (
                        <SelectItem value="no-doctors" disabled>
                          No doctors available
                        </SelectItem>
                      ) : (
                        doctors.map((doctor) => {
                          console.log(
                            "Rendering doctor:",
                            doctor.name,
                            doctor._id
                          );
                          return (
                            <SelectItem key={doctor._id} value={doctor._id}>
                              {typeof doctor.name === "object"
                                ? JSON.stringify(doctor.name)
                                : doctor.name}{" "}
                              -{" "}
                              {typeof doctor.specialization === "object"
                                ? JSON.stringify(doctor.specialization)
                                : doctor.specialization}{" "}
                              (₹{doctor.consultationFee})
                            </SelectItem>
                          );
                        })
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Visit Type</Label>
                  <Select
                    onValueChange={(value) =>
                      setNewVisit({ ...newVisit, visitType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select visit type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CONSULTATION">Consultation</SelectItem>
                      <SelectItem value="FOLLOW_UP">Follow Up</SelectItem>
                      <SelectItem value="EMERGENCY">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Payment Mode</Label>
                  <Select
                    onValueChange={(value) =>
                      setNewVisit({ ...newVisit, paymentMode: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CARD">Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Consultation Fee</Label>
                  <Input
                    type="number"
                    value={newVisit.consultationFee}
                    onChange={(e) =>
                      setNewVisit({
                        ...newVisit,
                        consultationFee: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <Button
                onClick={handleCreateVisit}
                disabled={
                  isSubmitting || !newVisit.patientId || !newVisit.doctorId
                }
                className="w-full"
              >
                {isSubmitting ? "Creating..." : "Create Visit"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Visits</CardTitle>
              <CardDescription>View and manage patient visits</CardDescription>
            </CardHeader>
            <CardContent>
              {visitsLoading ? (
                <div className="text-center py-8">Loading visits...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Visit Type</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visits.map((visit) => (
                      <TableRow key={visit._id}>
                        <TableCell>
                          {visit.patient &&
                          typeof visit.patient === "object" &&
                          visit.patient.name
                            ? visit.patient.name
                            : visit.patientId}
                        </TableCell>
                        <TableCell>
                          {visit.doctor &&
                          typeof visit.doctor === "object" &&
                          visit.doctor.name
                            ? visit.doctor.name
                            : typeof visit.doctorId === "object" &&
                              visit.doctorId &&
                              "name" in visit.doctorId
                            ? (visit.doctorId as any).name
                            : visit.doctorId}
                        </TableCell>
                        <TableCell>{visit.visitType}</TableCell>
                        <TableCell>₹{visit.consultationFee}</TableCell>
                        <TableCell>{visit.paymentMode}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              visit.paymentStatus === "PAID"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {visit.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(visit.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {visit.paymentStatus !== "PAID" ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                handleUpdatePaymentStatus(visit._id, "PAID")
                              }
                            >
                              Mark Paid
                            </Button>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePrintBill(visit)}
                              >
                                Print Bill
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() =>
                                  handlePrintBlankPrescription(visit)
                                }
                                className="bg-green-600 hover:bg-green-700"
                              >
                                📝 Prescription
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Post Consultation Tab */}
        <TabsContent value="consultation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Post Consultation - Test Orders
              </CardTitle>
              <CardDescription>
                Assign tests to patients after consultation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Select Patient</Label>
                  <Select
                    onValueChange={(value) =>
                      setTestOrder({ ...testOrder, patientId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient._id} value={patient._id}>
                          {patient.name} ({patient.patientId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Select Visit</Label>
                  <Select
                    onValueChange={(value) =>
                      setTestOrder({ ...testOrder, visitId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose visit" />
                    </SelectTrigger>
                    <SelectContent>
                      {visits.length === 0 ? (
                        <SelectItem value="no-visits" disabled>
                          No visits available
                        </SelectItem>
                      ) : (
                        visits.map((visit) => {
                          console.log("Visit data:", visit);
                          console.log(
                            "Selected patientId:",
                            testOrder.patientId
                          );
                          return (
                            <SelectItem key={visit._id} value={visit._id}>
                              {new Date(visit.createdAt).toLocaleDateString()} -{" "}
                              {visit.doctor &&
                              typeof visit.doctor === "object" &&
                              visit.doctor.name
                                ? visit.doctor.name
                                : typeof visit.doctorId === "object" &&
                                  visit.doctorId &&
                                  "name" in visit.doctorId
                                ? (visit.doctorId as any).name
                                : visit.doctorId}
                            </SelectItem>
                          );
                        })
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Referring Doctor</Label>
                  <Select
                    onValueChange={(value) =>
                      setTestOrder({ ...testOrder, referringDoctorId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor._id} value={doctor._id}>
                          {typeof doctor.name === "object"
                            ? JSON.stringify(doctor.name)
                            : doctor.name}{" "}
                          -{" "}
                          {typeof doctor.specialization === "object"
                            ? JSON.stringify(doctor.specialization)
                            : doctor.specialization}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Payment Mode</Label>
                <Select
                  onValueChange={(value) =>
                    setTestOrder({ ...testOrder, paymentMode: value })
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select payment mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Available Tests</Label>
                  {testsLoading ? (
                    <div className="text-center py-4">Loading tests...</div>
                  ) : (
                    <div className="border rounded-lg p-4 max-h-64 overflow-y-auto">
                      {availableTests.map((test) => (
                        <div
                          key={test._id}
                          className="flex items-center justify-between p-2 border-b last:border-b-0"
                        >
                          <div>
                            <div className="font-medium">{test.testName}</div>
                            <div className="text-sm text-muted-foreground">
                              ₹{test.price}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => addTestToOrder(test)}
                            disabled={testOrder.tests.some(
                              (t) => t.testId === test._id
                            )}
                          >
                            {testOrder.tests.some((t) => t.testId === test._id)
                              ? "Added"
                              : "Add"}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Selected Tests ({testOrder.tests.length})</Label>
                  <div className="border rounded-lg p-4 max-h-64 overflow-y-auto">
                    {testOrder.tests.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        No tests selected
                      </div>
                    ) : (
                      <>
                        {testOrder.tests.map((test) => (
                          <div
                            key={test.testId}
                            className="flex items-center justify-between p-2 border-b last:border-b-0"
                          >
                            <div>
                              <div className="font-medium">{test.testName}</div>
                              <div className="text-sm text-muted-foreground">
                                ₹{test.price}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => removeTestFromOrder(test.testId)}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                        <div className="mt-4 pt-4 border-t">
                          <div className="text-lg font-semibold">
                            Total: ₹
                            {testOrder.tests.reduce(
                              (sum, test) => sum + test.price,
                              0
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <Button
                onClick={handleSubmitTestOrder}
                disabled={
                  isSubmitting ||
                  !testOrder.patientId ||
                  !testOrder.visitId ||
                  !testOrder.referringDoctorId ||
                  testOrder.tests.length === 0
                }
                className="w-full"
              >
                {isSubmitting ? "Submitting..." : "Submit Test Order"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Register Patient Tab */}
        <TabsContent value="register" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Register New Patient
              </CardTitle>
              <CardDescription>Add a new patient to the system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Patient Name *</Label>
                  <Input
                    id="name"
                    value={newPatient.name}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, name: e.target.value })
                    }
                    placeholder="Enter patient name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={newPatient.age}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, age: e.target.value })
                    }
                    placeholder="Enter age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={newPatient.dob}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, dob: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Gender *</Label>
                  <Select
                    onValueChange={(value) =>
                      setNewPatient({ ...newPatient, gender: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Number *</Label>
                  <Input
                    id="contact"
                    value={newPatient.contact}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, contact: e.target.value })
                    }
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={newPatient.address}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, address: e.target.value })
                  }
                  placeholder="Enter patient address"
                />
              </div>

              <Button
                onClick={handleRegisterPatient}
                disabled={
                  isSubmitting ||
                  !newPatient.name ||
                  !newPatient.age ||
                  !newPatient.gender ||
                  !newPatient.contact
                }
                className="w-full"
              >
                {isSubmitting ? "Registering..." : "Register Patient"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Patient Details Dialog */}
      <Dialog open={patientDetailsOpen} onOpenChange={setPatientDetailsOpen}>
        <DialogContent className="  sm:max-w-7xl h-[90vh] max-h-[90vh] overflow-hidden flex flex-col p-0 !w-[98vw] !max-w-7xl">
          <DialogHeader className="px-4 py-3 sm:px-6 sm:py-4 border-b">
            <DialogTitle className="text-lg sm:text-xl">
              Patient Details
            </DialogTitle>
            <DialogDescription className="text-sm">
              Comprehensive information about the selected patient
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-4 py-3 sm:px-6 sm:py-4">
            {patientDetailsLoading ? (
              <div className="text-center py-8">Loading patient details...</div>
            ) : patientDetailsError ? (
              <div className="text-center py-8 text-red-500">
                Error: {patientDetailsError}
              </div>
            ) : patientDetails ? (
              <div className="space-y-4 sm:space-y-6">
                {/* Patient Information */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg">
                      Patient Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    <div>
                      <Label className="text-sm font-medium">Patient ID</Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.patientId}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Name</Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Age</Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.age} years
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        Date of Birth
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {new Date(
                          patientDetails.patient.dob
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Gender</Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.gender}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Contact</Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.contact}
                      </p>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <Label className="text-sm font-medium">Address</Label>
                      <p className="text-sm text-muted-foreground break-words">
                        {patientDetails.patient.address}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        Registered By
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {patientDetails.patient.registeredBy?.name || "Unknown"}
                        ({patientDetails.patient.registeredBy?.userId || "N/A"})
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        Registration Date
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {new Date(
                          patientDetails.patient.createdAt
                        ).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <Badge
                        variant={
                          patientDetails.patient.isActive
                            ? "default"
                            : "secondary"
                        }
                      >
                        {patientDetails.patient.isActive
                          ? "Active"
                          : "Inactive"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Summary Statistics */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg">
                      Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div className="text-center p-3 sm:p-4 border rounded-lg">
                      <div className="text-xl sm:text-2xl font-bold text-blue-600">
                        {patientDetails.summary.totalVisits}
                      </div>
                      <Label className="text-xs sm:text-sm">Total Visits</Label>
                    </div>
                    <div className="text-center p-3 sm:p-4 border rounded-lg">
                      <div className="text-xl sm:text-2xl font-bold text-green-600">
                        {patientDetails.summary.totalOrders}
                      </div>
                      <Label className="text-xs sm:text-sm">Total Orders</Label>
                    </div>
                    <div className="text-center p-3 sm:p-4 border rounded-lg">
                      <div className="text-xl sm:text-2xl font-bold text-orange-600">
                        {patientDetails.summary.pendingOrders}
                      </div>
                      <Label className="text-xs sm:text-sm">
                        Pending Orders
                      </Label>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Visits */}
                {patientDetails.recentVisits.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg">
                        Recent Visits
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {patientDetails.recentVisits.map(
                          (visit: any, index: number) => (
                            <div
                              key={index}
                              className="border rounded-lg p-3 sm:p-4"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 text-sm">
                                <div>
                                  <Label className="font-medium">Date:</Label>
                                  <p>
                                    {new Date(
                                      visit.createdAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <Label className="font-medium">Doctor:</Label>
                                  <p>{visit.doctorName || "N/A"}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Type:</Label>
                                  <p>{visit.visitType || "N/A"}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Fee:</Label>
                                  <p>₹{visit.consultationFee || 0}</p>
                                </div>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Recent Orders */}
                {patientDetails.recentOrders.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg">
                        Recent Orders
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {patientDetails.recentOrders.map(
                          (order: any, index: number) => (
                            <div
                              key={index}
                              className="border rounded-lg p-3 sm:p-4"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 text-sm">
                                <div>
                                  <Label className="font-medium">
                                    Order ID:
                                  </Label>
                                  <p>{order.orderId || "N/A"}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Date:</Label>
                                  <p>
                                    {new Date(
                                      order.createdAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <Label className="font-medium">Status:</Label>
                                  <Badge
                                    variant={
                                      order.status === "completed"
                                        ? "default"
                                        : "secondary"
                                    }
                                  >
                                    {order.status || "N/A"}
                                  </Badge>
                                </div>
                                <div>
                                  <Label className="font-medium">Amount:</Label>
                                  <p>₹{order.amount || 0}</p>
                                </div>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : null}
          </div>

          <div className="border-t px-4 py-3 sm:px-6 sm:py-4 flex justify-end">
            <Button
              onClick={handleClosePatientDetails}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
