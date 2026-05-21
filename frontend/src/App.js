import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/common/ScrollToTop';
// Layouts
import PatientLayout from './components/layout/PatientLayout';
import AdminLayout from './components/layout/AdminLayout'; 
import ProtectedRoute from './components/common/ProtectedRoute';
// Pages - Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
// Pages - Patient
import Home from './pages/patient/Home';
import About from './pages/patient/About';
import Doctors from './pages/patient/Doctors';
import DoctorDetail from './pages/patient/DoctorDetail';
import BookingForm from './pages/patient/Booking';
import MyAppointments from './pages/patient/MyAppointments';
import ProfileInfo from './pages/patient/ProfileInfo';
import Specialties from './pages/patient/Specialties';
import SpecialtyDetail from './pages/patient/SpecialtyDetail';
import Services from './pages/patient/Services';
import ServiceDetail from './pages/patient/ServiceDetail';
import News from './pages/patient/News';
import NewsDetail from './pages/patient/NewsDetail';
import FacilityArticleDetail from './pages/patient/FacilityArticleDetail';
import TrainingActivityDetail from './pages/patient/TrainingActivityDetail';
import NurseSpaceDetail from './pages/patient/NurseSpaceDetail';
import NotFound from './pages/NotFound';
// Pages - Doctor & Admin
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import MyBookings from './pages/doctor/MyBookings';
import Patients from './pages/doctor/Patients';
import PatientDetail from './pages/doctor/PatientDetail';
import PatientHistory from './pages/doctor/PatientHistory'; // Import file mới
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageSpecialties from './pages/admin/ManageSpecialties';
import ManageServices from './pages/admin/ManageServices';
import ManageNews from './pages/admin/ManageNews';
import ManageAbout from './pages/admin/ManageAbout';
import ManageFacilityArticles from './pages/admin/ManageFacilityArticles';
import ManageTrainingActivities from './pages/admin/ManageTrainingActivities';
import ManageNurseSpace from './pages/admin/ManageNurseSpace';
function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* --- TRANG CÔNG KHAI (BỆNH NHÂN) --- */}
        <Route path="/" element={<PatientLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="doctors/:id" element={<DoctorDetail />} />
          <Route path="booking" element={<BookingForm />} />
          <Route element={<ProtectedRoute allowedRoles={['ROLE_PATIENT']} />}>
            <Route path="my-appointments" element={<MyAppointments />} />
            <Route path="profile" element={<ProfileInfo />} />
          </Route>
          <Route path="specialties" element={<Specialties />} />
          <Route path="specialties/:id" element={<SpecialtyDetail />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:id" element={<ServiceDetail />} />
          <Route path="news" element={<News />} />
          <Route path="news/:id" element={<NewsDetail />} />
          <Route path="co-so-vat-chat/:id" element={<FacilityArticleDetail />} />
          <Route path="hoat-dong-dao-tao/:id" element={<TrainingActivityDetail />} />
          <Route path="khong-gian-dieu-duong/:id" element={<NurseSpaceDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="*" element={<NotFound variant="patient" />} />
        </Route>
        {/* --- NHÓM BÁC SĨ --- */}
        <Route element={<ProtectedRoute allowedRoles={['ROLE_DOCTOR']} />}>
          <Route path="/doctor" element={<AdminLayout role="DOCTOR" />}>
            <Route path="dashboard" element={<DoctorDashboard />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="patients" element={<Patients />} />
            <Route path="patient-detail/:id" element={<PatientDetail />} />
            <Route path="patient-history/:id" element={<PatientHistory />} />
            <Route index element={<Navigate to="bookings" />} />
            <Route path="*" element={<NotFound variant="doctor" />} />
          </Route>
        </Route>
        {/* --- NHÓM ADMIN --- */}
        <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout role="ADMIN" />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="doctors" element={<ManageDoctors />} />
            <Route path="specialties" element={<ManageSpecialties />} />
            <Route path="services" element={<ManageServices />} />
            <Route path="news" element={<ManageNews />} />
            <Route path="about" element={<ManageAbout />} />
            <Route path="facility-articles" element={<ManageFacilityArticles />} />
            <Route path="training-activities" element={<ManageTrainingActivities />} />
            <Route path="nurse-space" element={<ManageNurseSpace />} />
            <Route index element={<Navigate to="dashboard" />} />
            <Route path="*" element={<NotFound variant="admin" />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}
export default App;
