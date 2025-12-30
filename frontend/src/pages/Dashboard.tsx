import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService } from '../services/attendance.service';
import { employeeService } from '../services/employee.service';
import { Attendance } from '../types/attendance.types';
import { formatDateTime, formatTime } from '../utils/formatDate';

export const Dashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [stats, setStats] = useState({
    thisMonth: 0,
    present: 0,
    late: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load employee data
      const empResponse = await employeeService.getAll({ page: 1, limit: 100 });
      if (empResponse.data && empResponse.data.length > 0) {
        const employee = empResponse.data.find((e: any) => e.userId === user?.id) || empResponse.data[0];
        setEmployeeId(employee.id);

        // Load today's attendance
        await loadTodayAttendance(employee.id);

        // Load monthly stats
        await loadMonthlyStats(employee.id);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTodayAttendance = async (empId: number) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await attendanceService.getAll({
        employeeId: empId,
        startDate: today,
        endDate: today,
      });

      if (response.data && response.data.length > 0) {
        setTodayAttendance(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading today attendance:', error);
    }
  };

  const loadMonthlyStats = async (empId: number) => {
    try {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const response = await attendanceService.getAll({
        employeeId: empId,
        startDate: firstDay.toISOString().split('T')[0],
        endDate: lastDay.toISOString().split('T')[0],
        limit: 100,
      });

      if (response.data) {
        const present = response.data.filter((a: Attendance) => a.status === 'present').length;
        const late = response.data.filter((a: Attendance) => a.status === 'late').length;

        setStats({
          thisMonth: response.data.length,
          present,
          late,
        });
      }
    } catch (error) {
      console.error('Error loading monthly stats:', error);
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance || todayAttendance.checkOutTime) return;

    const confirmCheckOut = window.confirm('Are you sure you want to check out now?');
    if (!confirmCheckOut) return;

    try {
      setLoading(true);
      await attendanceService.checkOut(todayAttendance.id, {});
      alert('Check-out successful!');
      await loadData(); // Reload data
    } catch (error: any) {
      console.error('Check-out error:', error);
      alert(error.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  const getTodayStatus = () => {
    if (!todayAttendance) {
      return {
        color: 'bg-gray-100 text-gray-800',
        text: 'Not Checked In',
        action: 'check-in',
      };
    }

    if (todayAttendance.checkOutTime) {
      return {
        color: 'bg-green-100 text-green-800',
        text: 'Completed',
        action: 'none',
      };
    }

    return {
      color: 'bg-blue-100 text-blue-800',
      text: 'Checked In',
      action: 'check-out',
    };
  };

  const status = getTodayStatus();

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-1">
            Welcome back, {user?.username}!
          </p>
        </div>

        {/* Today's Status Card */}
        <Card
          title="Today's Attendance"
          className="border-2 border-blue-200"
        >
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : (
            <div className="space-y-4">
              {/* Status Badge */}
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">Status:</span>
                <span className={`px-4 py-2 rounded-full font-semibold ${status.color}`}>
                  {status.text}
                </span>
              </div>

              {/* Check-in/out Times */}
              {todayAttendance && (
                <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check In:</span>
                    <span className="font-semibold text-gray-900">
                      {formatTime(todayAttendance.checkInTime)}
                    </span>
                  </div>

                  {todayAttendance.checkOutTime ? (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check Out:</span>
                      <span className="font-semibold text-gray-900">
                        {formatTime(todayAttendance.checkOutTime)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check Out:</span>
                      <span className="text-gray-400 italic">Not yet</span>
                    </div>
                  )}

                  {todayAttendance.checkInTime && todayAttendance.checkOutTime && (
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-semibold text-blue-600">
                        {calculateDuration(todayAttendance.checkInTime, todayAttendance.checkOutTime)}
                      </span>
                    </div>
                  )}

                  {todayAttendance.status === 'late' && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded text-sm text-yellow-800">
                      Marked as Late
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                {status.action === 'check-in' && (
                  <Button
                    onClick={() => navigate('/check-in')}
                    className="w-full"
                  >
                    📸 Check In Now
                  </Button>
                )}

                {status.action === 'check-out' && (
                  <Button
                    onClick={() => navigate('/check-out')}
                    loading={loading}
                    variant="success"
                    className="w-full"
                  >
                    Check Out Now
                  </Button>
                )}

                {status.action === 'none' && (
                  <div className="w-full p-3 bg-green-50 rounded-lg text-center">
                    <p className="text-green-800 font-medium">
                      You're all done for today!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* This Month */}
          <Card title="This Month">
            <div className="space-y-2">
              <p className="text-4xl font-bold text-gray-900">{stats.thisMonth}</p>
              <p className="text-sm text-gray-600">Days Recorded</p>
            </div>
          </Card>

          {/* Present Days */}
          <Card title="On Time">
            <div className="space-y-2">
              <p className="text-4xl font-bold text-green-600">{stats.present}</p>
              <p className="text-sm text-gray-600">Days Present</p>
            </div>
          </Card>

          {/* Late Days */}
          <Card title="Late">
            <div className="space-y-2">
              <p className="text-4xl font-bold text-yellow-600">{stats.late}</p>
              <p className="text-sm text-gray-600">Days Late</p>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card title="Quick Actions">
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => navigate('/my-attendance')}
              variant="secondary"
              className="w-full"
            >
              📊 View History
            </Button>

            {isAdmin && (
              <>
                <Button
                  onClick={() => navigate('/employees')}
                  variant="secondary"
                  className="w-full"
                >
                  👥 Manage Employees
                </Button>
                <Button
                  onClick={() => navigate('/attendance-monitoring')}
                  variant="secondary"
                  className="w-full col-span-2"
                >
                  📋 Attendance Monitoring
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

// Helper function to calculate duration
function calculateDuration(checkIn: string | Date, checkOut: string | Date): string {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}