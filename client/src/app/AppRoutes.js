import { Route, Routes } from 'react-router-dom';
import Homepage from '../components/Homepage';
import About from '../components/About';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import DashboardPlaceholder from '../layouts/DashboardPlaceholder';
import AppLayout from '../layouts/AppLayout';
import DashboardHome from '../layouts/DashboardHome';
import StudentProfilePage from '../features/students/StudentProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardHome />} />

          {/* studdent only */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/student/profile" element={<StudentProfilePage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}