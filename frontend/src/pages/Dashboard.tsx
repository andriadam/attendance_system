import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService } from '../services/attendance.service';
import { employeeService } from '../services/employee.service';
import { Attendance } from '../types/attendance.types';
import { formatDateTime } from '../utils/formatDate';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get employee by user ID to get employee ID
        const today = new Date().toISOString().split('T')[0];
        const response = await attendanceService.getAll({
          startDate: today,
          endDate: today,
          page: 1,
          limit: 1,
        });

        if (response.data && response.data.length > 0) {
          setTodayAttendance(response.data[0]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Today's Status */}
          <Card title="Today's Status">
            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : todayAttendance ? (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Check In: {formatDateTime(todayAttendance.checkInTime)}
                </p>
                {todayAttendance.checkOutTime && (
                  <p className="text-sm text-gray-600">
                    Check Out: {formatDateTime(todayAttendance.checkOutTime)}
                  </p>
                )}
                <span
                  className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                    todayAttendance.status === 'present'
                      ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {todayAttendance.status.toUpperCase()}
                </span>
              </div>
            ) : (
              <p className="text-gray-500">No attendance record for today</p>
            )}
          </Card>

          {/* Quick Stats */}
          <Card title="This Month">
            <div className="space-y-2">
              <p className="text-2xl font-bold text-gray-900">21</p>
              <p className="text-sm text-gray-600">Days Present</p>
            </div>
          </Card>

          <Card title="Status">
            <div className="space-y-2">
              <p className="text-2xl font-bold text-green-600">Active</p>
              <p className="text-sm text-gray-600">Employee Status</p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};