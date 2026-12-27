import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Landing from './pages/Landing';
import AuthPage from './pages/AuthPage';
import NotificationsPage from './pages/NotificationsPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentDrives from './pages/student/StudentDrives';
import StudentApplications from './pages/student/StudentApplications';
import StudentProfile from './pages/student/StudentProfile';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterDrives from './pages/recruiter/RecruiterDrives';
import RecruiterApplicants from './pages/recruiter/RecruiterApplicants';
import RecruiterCompany from './pages/recruiter/RecruiterCompany';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDrives from './pages/admin/AdminDrives';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReports from './pages/admin/AdminReports';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<AuthPage initialMode="login" />} />
              <Route path="/register" element={<AuthPage initialMode="register" />} />

              {/* Authenticated Shared */}
              <Route
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route path="/notifications" element={<NotificationsPage />} />
              </Route>

              {/* Student Portal */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentDashboard />} />
                <Route path="drives" element={<StudentDrives />} />
                <Route path="applications" element={<StudentApplications />} />
                <Route path="profile" element={<StudentProfile />} />
              </Route>

              {/* Recruiter Portal */}
              <Route
                path="/recruiter"
                element={
                  <ProtectedRoute allowedRoles={['recruiter']}>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RecruiterDashboard />} />
                <Route path="drives" element={<RecruiterDrives />} />
                <Route path="applicants" element={<RecruiterApplicants />} />
                <Route path="company" element={<RecruiterCompany />} />
              </Route>

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="drives" element={<AdminDrives />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="reports" element={<AdminReports />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
