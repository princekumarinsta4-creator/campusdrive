import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './UI';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7F9] dark:bg-[#0A0F14]">
        <Spinner label="Verifying session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeMap = {
      student: '/student',
      recruiter: '/recruiter',
      admin: '/admin',
    };
    return <Navigate to={homeMap[user.role] || '/'} replace />;
  }

  return children;
}
