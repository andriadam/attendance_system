import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { CameraCapture } from '../components/camera/CameraCapture';
import { attendanceService } from '../services/attendance.service';
import { employeeService } from '../services/employee.service';
import { fileService } from '../services/file.service';
import { formatTime } from '../utils/formatDate';
import { useAuth } from '../contexts/AuthContext';

export const CheckOut: React.FC = () => {
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [employeeId, setEmployeeId] = useState<number | null>(null);

  // Photo states
  const [showCamera, setShowCamera] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      if (!user) {
        console.error('User not authenticated');
        return;
      }

      const empResponse = await employeeService.getAll({ page: 1, limit: 100 });
      if (empResponse.data && empResponse.data.length > 0) {
        const employee = empResponse.data.find((e: any) => e.userId === user.id);
        if (employee) {
          setEmployeeId(employee.id);

          const attendance = await attendanceService.getTodayAttendance(employee.id);
          setTodayAttendance(attendance);
        } else {
          console.error('No employee data found for current user');
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoCapture = (file: File) => {
    console.log('Check-out photo captured:', file);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setShowCamera(false);
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) {
      alert('No check-in record found for today');
      return;
    }

    if (!photoFile) {
      alert('Please capture a photo first');
      return;
    }

    console.log('\n========== CHECK-OUT PROCESS START ==========');
    console.log('Attendance ID:', todayAttendance.id);
    console.log('Photo file:', photoFile);
    console.log('Notes:', notes);

    setSubmitting(true);

    try {
      let photoUrl = undefined;

      // Step 1: Upload photo if exists
      if (photoFile) {
        setUploadProgress('Uploading check-out photo...');
        console.log('\nSTEP 1: Uploading check-out photo...');

        const uploadResult = await fileService.uploadFile(photoFile);
        photoUrl = uploadResult.url;

        console.log('Check-out photo uploaded:', uploadResult);
      } else {
        console.log('No check-out photo provided');
      }

      // Step 2: Check out
      setUploadProgress('Processing check-out...');
      console.log('\n STEP 2: Submitting check-out...');

      const checkOutData = {
        notes: notes || undefined,
        photoUrl: photoUrl,
      };

      console.log('Check-out data:', checkOutData);

      await attendanceService.checkOut(todayAttendance.id, checkOutData);

      console.log('Check-out successful!');
      console.log('\n========== CHECK-OUT COMPLETE ==========\n');

      alert('Check-out successful! Have a great day!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('\n========== CHECK-OUT FAILED ==========');
      console.error('Error:', error);
      console.error('Response:', error.response?.data);

      alert(error.response?.data?.message || 'Check-out failed. Please try again.');
    } finally {
      setSubmitting(false);
      setUploadProgress('');
    }
  };

  if (loading) {
    return (
      <Layout>
        <Card title="Check Out">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </Card>
      </Layout>
    );
  }

  if (!todayAttendance) {
    return (
      <Layout>
        <Card title="Check Out">
          <div className="text-center py-8">
            <div className="mb-4">
              <span className="text-6xl">📋</span>
            </div>
            <p className="text-gray-600 mb-4 text-lg">
              You haven't checked in yet today.
            </p>
            <Button onClick={() => navigate('/check-in')} className="px-8">
              📸 Check In Now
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
            <div className="bg-green-50 p-6 rounded-lg">
              <div className="flex items-start gap-3">
                <span className="text-3xl">✅</span>
                <div className="flex-1">
                  <p className="text-green-900 font-semibold mb-3 text-lg">
                    You have already checked out for today
                  </p>
                  <div className="space-y-2 text-sm text-green-800">
                    <div className="flex justify-between py-2 border-b border-green-200">
                      <span className="font-medium">📅 Date:</span>
                      <span>{new Date(todayAttendance.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-green-200">
                      <span className="font-medium">⏰ Check In:</span>
                      <span>{formatTime(todayAttendance.checkInTime)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-green-200">
                      <span className="font-medium">🚪 Check Out:</span>
                      <span>{formatTime(todayAttendance.checkOutTime)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="font-medium">⏱️ Duration:</span>
                      <span className="font-bold text-green-700">
                        {calculateDuration(todayAttendance.checkInTime, todayAttendance.checkOutTime)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Button onClick={() => navigate('/dashboard')} className="w-full">
              🏠 Back to Dashboard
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
          {/* Employee Info */}
          {/* {employeeId && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Employee ID:</span> {employeeId}
              </p>
            </div>
          )} */}

          {/* Check-in Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-3">Today's Check-in</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">📅 Date:</span>
                <span className="font-medium text-blue-900">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">⏰ Check In:</span>
                <span className="font-medium text-blue-900">
                  {formatTime(todayAttendance.checkInTime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">⏱️ Work Duration:</span>
                <span className="font-bold text-blue-900">
                  {calculateWorkDuration(todayAttendance.checkInTime)}
                </span>
              </div>
              {todayAttendance.status === 'late' && (
                <div className="mt-2 p-2 bg-yellow-50 rounded text-yellow-700 text-xs">
                  Status: Late
                </div>
              )}
            </div>
          </div>

          {/* Photo Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check-out Photo
            </label>
            {photoPreview ? (
              <div>
                <img
                  src={photoPreview}
                  alt="Check-out preview"
                  className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-300"
                />
                <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                  <p>File: {photoFile?.name}</p>
                  <p>Size: {photoFile ? (photoFile.size / 1024).toFixed(2) : 0} KB</p>
                </div>
                <Button
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview(null);
                    setShowCamera(true);
                  }}
                  variant="secondary"
                  className="w-full mt-2"
                >
                  📸 Retake Photo
                </Button>
              </div>
            ) : (
              <div>
                <Button
                  onClick={() => setShowCamera(true)}
                  variant="secondary"
                  className="w-full"
                >
                  📸 Take Check-out Photo
                </Button>
                <p className="text-xs text-gray-500 mt-1 text-center">
                  Optional: Capture your photo when checking out
                </p>
              </div>
            )}
          </div>

          {/* Notes Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              placeholder="Add summary of your work or any important notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              You can add a summary of your work or any important notes
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={handleCheckOut}
              loading={submitting}
              // disabled={submitting}
              disabled={!photoFile || loading}
              className="w-full"
              variant="success"
            >
              {submitting ? 'Processing...' : 'Check Out Now'}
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

          {/* Progress Message */}
          {submitting && uploadProgress && (
            <div className="p-3 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800 text-center">
                {uploadProgress}
              </p>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
            <p className="font-semibold mb-2">📌 Note:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check-out time will be recorded automatically</li>
              <li>Your attendance will be marked as complete</li>
              <li>You can view your history in "My Attendance"</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Camera Modal */}
      <Modal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        title="Capture Check-out Photo"
        size="lg"
      >
        <CameraCapture
          onCapture={handlePhotoCapture}
          onCancel={() => setShowCamera(false)}
        />
      </Modal>
    </Layout>
  );
};

// Helper functions
function calculateDuration(checkIn: string | Date, checkOut: string | Date): string {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}

function calculateWorkDuration(checkIn: string | Date): string {
  const start = new Date(checkIn).getTime();
  const now = new Date().getTime();
  const diffMs = now - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}

