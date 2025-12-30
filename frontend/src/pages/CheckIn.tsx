import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { CameraCapture } from '../components/camera/CameraCapture';
import { attendanceService } from '../services/attendance.service';
import { fileService } from '../services/file.service';
import { employeeService } from '../services/employee.service';
import { useAuth } from '../contexts/AuthContext';

export const CheckIn: React.FC = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [employeeId, setEmployeeId] = useState<number | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEmployeeData();
  }, []);

  useEffect(() => {
    if (employeeId) {
      checkTodayAttendance();
    }
  }, [employeeId]);

  const loadEmployeeData = async () => {
    try {
      if (!user) {
        console.error('User not authenticated');
        return;
      }

      // Find employee associated with the logged-in user
      const response = await employeeService.getAll({ page: 1, limit: 100 });
      console.log('All employees:', response.data);

      if (response.data && response.data.length > 0) {
        const employee = response.data.find((e: any) => e.userId === user.id);
        if (employee) {
          setEmployeeId(employee.id);
          console.log('Employee loaded:', employee);
        } else {
          console.error('No employee data found for current user');
          alert('Employee data not found for current user. Please contact admin.');
        }
      } else {
        console.error('No employee data found');
        alert('Employee data not found. Please contact admin.');
      }
    } catch (error) {
      console.error('Error loading employee data:', error);
    }
  };

  const checkTodayAttendance = async () => {
    try {
      if (!employeeId) {
        console.error('Employee ID not available');
        return;
      }
      const attendance = await attendanceService.getTodayAttendance(employeeId);
      setTodayAttendance(attendance);
    } catch (error) {
      console.error('Error checking today attendance:', error);
    }
  };

  const handlePhotoCapture = (file: File) => {
    console.log('Photo captured successfully');
    console.log('File details:', {
      name: file.name,
      size: file.size,
      type: file.type,
    });

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setShowCamera(false);
  };

  const handleCheckIn = async () => {
    console.log('\n ========== CHECK-IN PROCESS START ==========');

    if (!photoFile) {
      alert('Please capture a photo first');
      return;
    }

    if (!employeeId) {
      alert('Employee ID not found. Please refresh and try again.');
      return;
    }

    console.log('  Check-in data:');
    console.log('  Employee ID:', employeeId);
    console.log('  Photo file:', photoFile);
    console.log('  Notes:', notes);

    setLoading(true);

    try {
      // Step 1: Upload photo
      setUploadProgress('Uploading photo...');
      console.log('\nSTEP 1: Uploading photo to File Service...');
      console.log('Photo details:', {
        name: photoFile.name,
        size: `${(photoFile.size / 1024).toFixed(2)} KB`,
        type: photoFile.type,
      });

      const uploadResult = await fileService.uploadFile(photoFile);

      console.log('Photo uploaded successfully!');
      console.log('Upload result:', uploadResult);

      // Step 2: Create attendance record
      setUploadProgress('Creating attendance record...');
      console.log('\n STEP 2: Creating attendance record...');

      const checkInData = {
        employeeId: employeeId,
        photoUrl: uploadResult.url,
        notes: notes || undefined,
      };

      console.log('Attendance data:', checkInData);

      const attendanceResult = await attendanceService.checkIn(checkInData);

      console.log('Attendance record created!');
      console.log('Result:', attendanceResult);
      console.log('\n========== CHECK-IN COMPLETE ==========\n');

      alert('Check-in successful!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('\n========== CHECK-IN FAILED ==========');
      console.error('Error details:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);

      const errorMessage = error.response?.data?.message || error.message || 'Check-in failed';
      alert(`Check-in failed: ${errorMessage}\n\nPlease check console for details.`);
    } finally {
      setLoading(false);
      setUploadProgress('');
    }
  };

  const handleCheckOut = async () => {
    if (!todayAttendance) return;

    setLoading(true);
    try {
      await attendanceService.checkOut(todayAttendance.id, { notes });
      alert('Check-out successful!');
      navigate('/dashboard');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  if (todayAttendance && todayAttendance.checkOutTime) {
    return (
      <Layout>
        <Card title="Already Checked Out">
          <p className="text-gray-600">
            You have already completed your attendance for today.
          </p>
        </Card>
      </Layout>
    );
  }

  if (todayAttendance && !todayAttendance.checkOutTime) {
    return (
      <Layout>
        <Card title="Check Out">
          <div className="space-y-4">
            <p className="text-gray-600">
              You checked in at {new Date(todayAttendance.checkInTime).toLocaleTimeString()}
            </p>
            <Input
              label="Notes (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes..."
            />
            <Button
              onClick={handleCheckOut}
              loading={loading}
              className="w-full"
            >
              Check Out
            </Button>
          </div>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <Card title="Check In">
        <div className="space-y-4">
          {/* Employee Info */}
          {/* {employeeId && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                Employee ID: {employeeId}
              </p>
            </div>
          )} */}

          {/* Photo Section */}
          {photoPreview ? (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Photo Preview:</p>
              <img
                src={photoPreview}
                alt="Preview"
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
                Retake Photo
              </Button>
            </div>
          ) : (
            <div>
              <Button onClick={() => setShowCamera(true)} className="w-full">
                📸 Take Photo
              </Button>
              <p className="text-xs text-gray-500 mt-1 text-center">
                Click to open camera and capture your photo
              </p>
            </div>
          )}

          {/* Notes Section */}
          <Input
            label="Notes (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes..."
          />

          {/* Check-in Button */}
          <Button
            onClick={handleCheckIn}
            loading={loading}
            disabled={!photoFile || loading}
            className="w-full"
          >
            {loading ? 'Processing...' : 'Check In'}
          </Button>

          {/* Progress Message */}
          {loading && uploadProgress && (
            <div className="p-3 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800 text-center">
                {uploadProgress}
              </p>
            </div>
          )}

          {/* Debug Info */}
          {photoFile && (
            <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded">
              <p>Photo ready for upload</p>
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        title="Capture Photo"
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