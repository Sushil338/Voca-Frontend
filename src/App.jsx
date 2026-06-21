import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Pages Import Registry Block
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StudentSubmissions from './pages/StudentSubmissions';

// Route Guard to verify user authentication safely across refreshes
function ProtectedRoute({ children, allowedRoles }) {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Restoring your session...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    // Convert complex role data objects into text strings to avoid crashing on page refresh
    const cleanUserRoles = (user.roles || []).map(role => {
      if (typeof role === 'string') {
        return role;
      }
      if (role && role.roleName) {
        return `ROLE_${role.roleName}`;
      }
      return '';
    });

    // Check if the user has permission
    const contextHasRoles = cleanUserRoles.some(role => allowedRoles.includes(role));
    
    if (!contextHasRoles) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route 
              path="/student-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/my-submissions" 
              element={
                <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                  <StudentSubmissions />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['ROLE_HOSTEL_ADMIN', 'ROLE_DEPARTMENT_ADMIN', 'ROLE_DEAN_ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
