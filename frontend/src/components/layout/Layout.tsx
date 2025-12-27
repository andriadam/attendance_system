import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-900 hover:text-blue-600';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              📋 Attendance System
            </h1>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.username}</p>
                <p className="text-xs text-gray-500">{user?.role === 'hrd_admin' ? 'Admin' : 'Employee'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => navigate('/dashboard')}
              className={`px-3 py-4 text-sm font-medium ${isActive('/dashboard')}`}
            >
              🏠 Dashboard
            </button>
            <button
              onClick={() => navigate('/check-in')}
              className={`px-3 py-4 text-sm font-medium ${isActive('/check-in')}`}
            >
              📸 Check In
            </button>
            <button
              onClick={() => navigate('/check-out')}
              className={`px-3 py-4 text-sm font-medium ${isActive('/check-out')}`}
            >
              🚪 Check Out
            </button>
            <button
              onClick={() => navigate('/my-attendance')}
              className={`px-3 py-4 text-sm font-medium ${isActive('/my-attendance')}`}
            >
              📊 My Attendance
            </button>
            {user?.role === 'hrd_admin' && (
              <>
                <button
                  onClick={() => navigate('/employees')}
                  className={`px-3 py-4 text-sm font-medium ${isActive('/employees')}`}
                >
                  👥 Employees
                </button>
                <button
                  onClick={() => navigate('/attendance-monitoring')}
                  className={`px-3 py-4 text-sm font-medium ${isActive('/attendance-monitoring')}`}
                >
                  📋 Monitoring
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2025 WFH Attendance System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};