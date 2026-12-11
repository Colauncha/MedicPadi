import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import "./App.css";
import { ADMIN_BASE } from "./admin/config";

// Landing page
import Home from "./pages/HomePage/Home.jsx";
import PortalLogin from "./Pages/Portal/PortalLogin.jsx";

// Doctor authentication pages
import DoctorSignup from "./pages/authentication/doctors/signup";
import DoctorSignin from "./pages/authentication/doctors/signin";
import DoctorForgotPassword from "./pages/authentication/doctors/forgot-password";
import DoctorProfile from "./pages/authentication/doctors/profile";

// Laboratory authentication pages
import LaboratorySignup from "./pages/authentication/laboratory/signup";
import LaboratorySignin from "./pages/authentication/laboratory/signin";
import LaboratoryForgotPassword from "./pages/authentication/laboratory/forgot-password";
import LaboratoryProfile from "./pages/authentication/laboratory/profile";

// Pharmacy authentication pages
import PharmacySignup from "./pages/authentication/pharmacy/signup";
import PharmacySignin from "./pages/authentication/pharmacy/signin";
import PharmacyForgotPassword from "./pages/authentication/pharmacy/forgot-password";
import PharmacyProfile from "./pages/authentication/pharmacy/profile";

// Laboratory dashboard pages
import LabDashboard from "./pages/dashboard/laboratory/dashboard";
import LabPatient from "./pages/dashboard/laboratory/patient";
import LabPlaceholder from "./pages/dashboard/laboratory/placeholder";
import LabProfile from "./pages/dashboard/laboratory/profile";
import LabAppointment from "./pages/dashboard/laboratory/appointment";
import LabReport from "./pages/dashboard/laboratory/report";
import LabTest from "./pages/dashboard/laboratory/test";
import LabDepartment from "./pages/dashboard/laboratory/department";
import AddTest from "./pages/dashboard/laboratory/addTest";
import AddDepartment from "./pages/dashboard/laboratory/addDepartment";

// Pharmacy dashboard pages
import PharmDashboard from "./pages/dashboard/pharmacy/dashboard";
import PharmProduct from "./pages/dashboard/pharmacy/product";
import PharmOrder from "./pages/dashboard/pharmacy/order";
import PharmCustomer from "./pages/dashboard/pharmacy/customers";
import PharmPayment from "./pages/dashboard/pharmacy/payments";

// Waitlist
import WaitlistPage from "./Pages/WaitlistPage";

// Doctor dashboard pages
import DashboardPage from "./pages/dashboard/doctorsPage/DashboardPage";
import PatientList from "./pages/dashboard/doctorsPage/PatientList";
import PatientDetails from "./pages/dashboard/doctorsPage/PatientDetails";
import Profile from "./pages/dashboard/doctorsPage/Profile";
import AppointmentPage from "./pages/dashboard/doctorsPage/AppointmentPage";
import ReportPage from "./pages/dashboard/doctorsPage/ReportPage";
import NotificationsPage from "./Pages/dashboard/doctorsPage/NotificationsPage";
import Policy from "./Pages/dashboard/doctorsPage/Policy";
import HelpCenter from "./Pages/dashboard/doctorsPage/HelpCenter";
import Settings from "./Pages/dashboard/doctorsPage/Settings";

// import VideoCallPage from "./pages/dashboard/doctorsPage/videoCallPage";

// Admin portal: separate chunk, only reachable via its (unlinked) URL.
const AdminApp = lazy(() => import("./admin/AdminApp"));

function App() {
  return (
    <Routes>
      {/* Landing page */}
      <Route path="/" element={<Home />} />
      <Route path="/portals" element={<PortalLogin />} />

      {/* Doctor authentication */}
      <Route path="/doctor-signup" element={<DoctorSignup />} />
      <Route path="/doctor-signin" element={<DoctorSignin />} />
      <Route
        path="/doctor-forgot-password"
        element={<DoctorForgotPassword />}
      />
      <Route path="/doctor-profile" element={<DoctorProfile />} />

      {/* Laboratory authentication */}
      <Route path="/laboratory-signup" element={<LaboratorySignup />} />
      <Route path="/laboratory-signin" element={<LaboratorySignin />} />
      <Route
        path="/laboratory-forgot-password"
        element={<LaboratoryForgotPassword />}
      />
      <Route path="/laboratory-profile" element={<LaboratoryProfile />} />

      {/* Pharmacy authentication */}
      <Route path="/pharmacy-signup" element={<PharmacySignup />} />
      <Route path="/pharmacy-signin" element={<PharmacySignin />} />
      <Route
        path="/pharmacy-forgot-password"
        element={<PharmacyForgotPassword />}
      />
      <Route path="/pharmacy-profile" element={<PharmacyProfile />} />

      {/* Laboratory dashboard */}
      <Route path="/labdashboard" element={<LabDashboard />} />
      <Route path="/labdashboard/patient" element={<LabPatient />} />
      <Route path="/labdashboard/profile" element={<LabProfile />} />
      <Route path="/labdashboard/test" element={<LabTest />} />
      <Route path="/labdashboard/test/add" element={<AddTest />} />
      <Route path="/labdashboard/department" element={<LabDepartment />} />
      <Route
        path="/labdashboard/department/add"
        element={<AddDepartment />}
      />
      <Route
        path="/labdashboard/appointments"
        element={<LabAppointment />}
      />
      <Route path="/labdashboard/reports" element={<LabReport />} />
      <Route
        path="/labdashboard/policy"
        element={<LabPlaceholder title="Policy" />}
      />
      <Route
        path="/labdashboard/help"
        element={<LabPlaceholder title="Help Center" />}
      />
      <Route
        path="/labdashboard/settings"
        element={<LabPlaceholder title="Settings" />}
      />

      {/* Pharmacy dashboard */}
      <Route path="/pharmdashboard" element={<PharmDashboard />} />
      <Route path="/pharmdashboard/product" element={<PharmProduct />} />
      <Route path="/pharmdashboard/order" element={<PharmOrder />} />
      <Route path="/pharmdashboard/customers" element={<PharmCustomer />} />
      <Route path="/pharmdashboard/payments" element={<PharmPayment />} />

      {/* Waitlist */}
      <Route path="/waitlist" element={<WaitlistPage />} />

      {/* Doctor dashboard */}
      <Route path="/docdashboard" element={<DashboardPage />} />
      <Route path="/docdashboard/patient" element={<PatientList />} />
      <Route path="/docdashboard/patient/:id" element={<PatientDetails />} />
      <Route path="/docdashboard/profile" element={<Profile />} />
      <Route path="/docdashboard/appointments" element={<AppointmentPage />} />
      <Route path="/docdashboard/reports" element={<ReportPage />} />
      <Route path="/docdashboard/notifications" element={<NotificationsPage />} />
      <Route path="/docdashboard/policy" element={<Policy />} />
      <Route path="/docdashboard/help" element={<HelpCenter />} />
      <Route path="/docdashboard/settings" element={<Settings />} />

      {/* Admin portal */}
      <Route
        path={`${ADMIN_BASE}/*`}
        element={
          <Suspense fallback={<div className="min-h-screen bg-[#f8f9fc]" />}>
            <AdminApp />
          </Suspense>
        }
      />
    </Routes>
  );
}

export default App;

