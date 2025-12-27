import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { attendanceService } from '../services/attendance.service';
import { employeeService } from '../services/employee.service';
import { formatDateTime, formatTime } from '../utils/formatDate';
import { useAuth } from '../contexts/AuthContext';

export const CheckOut: React.FC = () => {
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [employeeId, setEmployeeId] = useState<number | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Get employee ID
      const empResponse = await employeeService.getAll({ page: 1, limit: 100 });
      if (empResponse.data && empResponse.data.length > 0) {
        const employee = empResponse.data.find((e: any) => e.userId === user?.id) || empResponse.data[0];
        setEmployeeId(employee.id);

        // Check today's attendance
        const today = new Date().toISOString().split('T')[0];
        const attResponse = await attendanceService.getAll({
          employeeId: employee.id,
          startDate: today,
          endDate: today,
        });

        if (attResponse.data && attResponse.data.length > 0) {
          setTodayAttendance(attResponse.data[0]);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return;

    console.log('🚪 Starting check-out process...');
    console.log('Attendance ID:', todayAttendance.id);
    console.log('Notes:', notes);

    setSubmitting(true);
    try {
      const checkOutData = {
        notes: notes || undefined,
      };

      await attendanceService.checkOut(todayAttendance.id, checkOutData);

      console.log('✅ Check-out successful!');
      alert('Check-out successful! Have a great day!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('❌ Check-out error:', error);
      alert(error.response?.data?.message || 'Check-out failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Card title="Check Out">
          <p className="text-gray-600">Loading...</p>
        </Card>
      </Layout>
    );
  }

  if (!todayAttendance) {
    return (
      <Layout>
        <Card title="Check Out">
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">
              You haven't checked in yet today.
            </p>
            <Button onClick={() => navigate('/check-in')}>
              Check In Now
            </Button>
          </div>
        </Card>
      </Layout>
    );
  }

  if (todayAttendance.checkOutTime) {
    return (
      <Layout>
        <Card title="Already Checked Out">
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-green-800 font-medium mb-2">
                ✅ You have already checked out for today
              </p>
              <div className="text-sm text-green-700 space-y-1">
                <p>Check In: {formatTime(todayAttendance.checkInTime)}</p>
                <p>Check Out: {formatTime(todayAttendance.checkOutTime)}</p>
                <p>Duration: {calculateDuration(todayAttendance.checkInTime, todayAttendance.checkOutTime)}</p>
              </div>
            </div>
            <Button onClick={() => navigate('/dashboard')} className="w-full">
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <Card title="Check Out">
        <div className="space-y-6">
          {/* Check-in Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Today's Check-in</h3>
            <div className="space-y-1 text-sm text-blue-800">
              <p>📅 Date: {new Date().toLocaleDateString()}</p>
              <p>⏰ Check In: {formatTime(todayAttendance.checkInTime)}</p>
              <p>🕒 Duration: {calculateWorkDuration(todayAttendance.checkInTime)}</p>
              {todayAttendance.status === 'late' && (
                <p className="text-yellow-700">⚠️ Status: Late</p>
              )}
            </div>
          </div>

          {/* Notes Input */}
          <div>
            <Input
              label="Notes (Optional)"
              placeholder="Add any notes about your work today..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">
              You can add summary of your work or any important notes
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={handleCheckOut}
              loading={submitting}
              className="w-full"
              variant="success"
            >
              {submitting ? 'Processing...' : '✅ Check Out Now'}
            </Button>

            <Button
              onClick={() => navigate('/dashboard')}
              variant="secondary"
              className="w-full"
              disabled={submitting}
            >
              Cancel
            </Button>
          </div>

          {/* Info Box */}
          <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
            <p className="font-semibold mb-1">📌 Note:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check-out time will be recorded automatically</li>
              <li>Your attendance will be marked as complete</li>
              <li>You can view your history in "My Attendance"</li>
            </ul>
          </div>
        </div>
      </Card>
    </Layout>
  );
};

// Helper function to calculate work duration from check-in to now
function calculateWorkDuration(checkIn: string | Date): string {
  const start = new Date(checkIn).getTime();
  const now = new Date().getTime();
  const diffMs = now - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}