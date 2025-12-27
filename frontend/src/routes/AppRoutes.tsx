import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';
import { CheckIn } from '../pages/CheckIn';
import { MyAttendance } from '../pages/MyAttendance';
import { EmployeeList } from '../pages/admin/EmployeeList';
import { EmployeeForm } from '../pages/admin/EmployeeForm';
import { AttendanceMonitoring } from '../pages/admin/AttendanceMonitoring';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return isAdmin ? <>{children}</> : <Navigate to="/dashboard" />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/check-in"
        element={
          <PrivateRoute>
            <CheckIn />
          </PrivateRoute>
        }
      />
      <Route
        path="/my-attendance"
        element={
          <PrivateRoute>
            <MyAttendance />
          </PrivateRoute>
        }
      />
      <Route
        path="/employees"
        element={
          <AdminRoute>
            <EmployeeList />
          </AdminRoute>
        }
      />
      <Route
        path="/employees/form"
        element={
          <AdminRoute>
            <EmployeeForm />
          </AdminRoute>
        }
      />
      <Route
        path="/attendance-monitoring"
        element={
          <AdminRoute>
            <AttendanceMonitoring />
          </AdminRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};