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
import { useAuth } from '../contexts/AuthContext';

export const CheckIn: React.FC = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    checkTodayAttendance();
  }, []);

  const checkTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await attendanceService.getAll({
        startDate: today,
        endDate: today,
      });
      if (response.data && response.data.length > 0) {
        setTodayAttendance(response.data[0]);
      }
    } catch (error) {
      console.error('Error checking today attendance:', error);
    }
  };

  const handlePhotoCapture = (file: File) => {
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setShowCamera(false);
  };

  const handleCheckIn = async () => {
    if (!photoFile) {
      alert('Please capture a photo first');
      return;
    }

    setLoading(true);
    try {
      // Upload photo
      const uploadResult = await fileService.uploadFile(photoFile);

      // Create attendance record
      await attendanceService.checkIn({
        employeeId: 1, // TODO: Get actual employee ID from user
        photoUrl: uploadResult.url,
        notes: notes,
      });

      alert('Check-in successful!');
      navigate('/dashboard');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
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
          {photoPreview ? (
            <div>
              <img
                src={photoPreview}
                alt="Preview"
                className="w-full max-w-md mx-auto rounded-lg"
              />
              <Button
                onClick={() => setShowCamera(true)}
                variant="secondary"
                className="w-full mt-2"
              >
                Retake Photo
              </Button>
            </div>
          ) : (
            <Button onClick={() => setShowCamera(true)} className="w-full">
              Take Photo
            </Button>
          )}

          <Input
            label="Notes (Optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes..."
          />

          <Button
            onClick={handleCheckIn}
            loading={loading}
            disabled={!photoFile}
            className="w-full"
          >
            Check In
          </Button>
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