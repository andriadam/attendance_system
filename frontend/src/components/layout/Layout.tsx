import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { attendanceService } from '../../services/attendance.service';
import { employeeService } from '../../services/employee.service';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [hasCheckedOut, setHasCheckedOut] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkTodayStatus();
  }, [location.pathname]); // Recheck when route changes

  const checkTodayStatus = async () => {
    try {
      setLoading(true);

      // Get employee ID
      const empResponse = await employeeService.getAll({ page: 1, limit: 100 });
      if (empResponse.data && empResponse.data.length > 0) {
        const employee =
          empResponse.data.find((e: any) => e.userId === user?.id) || empResponse.data[0];

        // Check today's attendance
        const today = new Date().toISOString().split('T')[0];
        const attResponse = await attendanceService.getAll({
          employeeId: employee.id,
          startDate: today,
          endDate: today,
        });

        if (attResponse.data && attResponse.data.length > 0) {
          const todayAtt = attResponse.data[0];
          setHasCheckedIn(true);
          setHasCheckedOut(!!todayAtt.checkOutTime);
        } else {
          setHasCheckedIn(false);
          setHasCheckedOut(false);
        }
      }
    } catch (error) {
      console.error('Error checking today status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path
      ? 'text-blue-600 border-b-2 border-blue-600'
      : 'text-gray-900 hover:text-blue-600';
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">📋</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Attendance System</h1>
                <p className="text-xs text-gray-500">WFH Monitoring</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.username}</p>
                <p className="text-xs text-gray-500">
                  {user?.role === 'hrd_admin' ? '👑 Admin' : '👤 Employee'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => navigate('/dashboard')}
              className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                '/dashboard',
              )}`}
            >
              🏠 Dashboard
            </button>

            {/* DYNAMIC MENU: Show Check In OR Check Out based on status */}
            {!loading && (
              <>
                {!hasCheckedIn && (
                  <button
                    onClick={() => navigate('/check-in')}
                    className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                      '/check-in',
                    )}`}
                  >
                    📸 Check In
                  </button>
                )}

                {hasCheckedIn && !hasCheckedOut && (
                  <button
                    onClick={() => navigate('/check-out')}
                    className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                      '/check-out',
                    )}`}
                  >
                    🚪 Check Out
                  </button>
                )}
              </>
            )}

            <button
              onClick={() => navigate('/my-attendance')}
              className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                '/my-attendance',
              )}`}
            >
              📊 My Attendance
            </button>

            {user?.role === 'hrd_admin' && (
              <>
                <button
                  onClick={() => navigate('/employees')}
                  className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                    '/employees',
                  )}`}
                >
                  👥 Employees
                </button>
                <button
                  onClick={() => navigate('/attendance-monitoring')}
                  className={`px-3 py-4 text-sm font-medium transition-colors ${isActive(
                    '/attendance-monitoring',
                  )}`}
                >
                  📋 Monitoring
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Status Bar (Optional - shows current status) */}
      {!loading && (hasCheckedIn || hasCheckedOut) && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <p className="text-sm text-blue-800 text-center">
              {hasCheckedOut ? (
                <span>You have completed today's attendance</span>
              ) : hasCheckedIn ? (
                <span>🟢 You are currently checked in</span>
              ) : null}
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2024 WFH Attendance System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
