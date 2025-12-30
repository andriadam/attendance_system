import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Table } from '../../components/common/Table';
import Pagination from '../../components/common/Pagination';
import { Modal } from '../../components/common/Modal';
import { useAttendance } from '../../hooks/useAttendance';
import { formatDateTime, formatDate } from '../../utils/formatDate';
import { AttendanceStatus, Attendance } from '../../types/attendance.types';

export const AttendanceMonitoring: React.FC = () => {
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const limit = 10;

  const { attendances, loading, meta, refetch } = useAttendance({
    page,
    limit,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const handleSearch = () => {
    setPage(1);
    refetch();
  };

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setPage(1);
    refetch();
  };

  const handleViewDetails = (attendance: Attendance) => {
    setSelectedAttendance(attendance);
    setShowDetailModal(true);
  };


  const columns = [
    {
      key: 'employee',
      title: 'Employee',
      render: (_value: any, record: Attendance) => record.employee?.fullName || '-',
    },
    {
      key: 'date',
      title: 'Date',
      render: (value: string) => formatDate(value),
    },
    {
      key: 'checkInTime',
      title: 'Check In',
      render: (value: string) => formatDateTime(value),
    },
    {
      key: 'checkOutTime',
      title: 'Check Out',
      render: (value: string) => (value ? formatDateTime(value) : '-'),
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: AttendanceStatus) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded ${
            value === 'present'
              ? 'bg-green-100 text-green-800'
              : value === 'late'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {value.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_: any, record: Attendance) => (
        <Button size="sm" variant="secondary" onClick={() => handleViewDetails(record)}>
          View Details
        </Button>
      ),
    },
  ];

  return (
    <Layout>
      <Card title="Attendance Monitoring">
        {/* Filters */}
        <div className="mb-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch} className="flex-1">
                Search
              </Button>
              <Button onClick={handleClearFilters} variant="secondary">
                Clear
              </Button>
            </div>
          </div>
        </div>

        {/* Table */}
        <Table columns={columns} data={attendances} loading={loading} />

        {/* Pagination */}
        {meta && (
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            totalItems={meta.total}
            onPageChange={setPage}
          />
        )}
      </Card>

      {/* Detail Modal */}
      {selectedAttendance && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Attendance Details"
          size="lg"
        >
          <div className="space-y-4">
            {/* Employee Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Employee Information</h3>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="font-medium">Name:</span> {selectedAttendance.employee?.fullName}
                </p>
                <p>
                  <span className="font-medium">Code:</span>{' '}
                  {selectedAttendance.employee?.employeeCode}
                </p>
                <p>
                  <span className="font-medium">Department:</span>{' '}
                  {selectedAttendance.employee?.department || '-'}
                </p>
              </div>
            </div>

            {/* Time Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Time Information</h3>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="font-medium">Date:</span> {formatDate(selectedAttendance.date)}
                </p>
                <p>
                  <span className="font-medium">Check In:</span>{' '}
                  {formatDateTime(selectedAttendance.checkInTime)}
                </p>
                <p>
                  <span className="font-medium">Check Out:</span>{' '}
                  {selectedAttendance.checkOutTime
                    ? formatDateTime(selectedAttendance.checkOutTime)
                    : 'Not checked out yet'}
                </p>
                {selectedAttendance.checkOutTime && (
                  <p>
                    <span className="font-medium">Duration:</span>{' '}
                    {calculateDuration(
                      selectedAttendance.checkInTime,
                      selectedAttendance.checkOutTime,
                    )}
                  </p>
                )}
                <p>
                  <span className="font-medium">Status:</span>{' '}
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${
                      selectedAttendance.status === 'present'
                        ? 'bg-green-100 text-green-800'
                        : selectedAttendance.status === 'late'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {selectedAttendance.status.toUpperCase()}
                  </span>
                </p>
              </div>
            </div>

            {/* Photos */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Photos</h3>
              <div className="grid grid-cols-2 gap-4">
                {/* Check-in Photo */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">[Check-in] Photo</p>
                  {selectedAttendance.photoUrl ? (
                    <img
                      src={selectedAttendance.photoUrl}
                      alt="Check-in"
                      className="w-full rounded-lg border"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                      <p className="text-gray-400 text-sm">No photo</p>
                    </div>
                  )}
                </div>

                {/* Check-out Photo */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">[Check-out] Photo</p>
                  {selectedAttendance.checkOutPhotoUrl ? (
                    <img
                      src={selectedAttendance.checkOutPhotoUrl}
                      alt="Check-out"
                      className="w-full rounded-lg border"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                      <p className="text-gray-400 text-sm">No photo</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Notes</h3>
              <div className="space-y-2 text-sm">
                {selectedAttendance.checkInNotes && (
                  <div className="p-2 bg-blue-50 rounded">
                    <p className="font-medium text-blue-900">[Check-in]</p>
                    <p className="text-gray-700">{selectedAttendance.checkInNotes}</p>
                  </div>
                )}

                {selectedAttendance.checkOutNotes && (
                  <div className="p-2 bg-green-50 rounded">
                    <p className="font-medium text-green-900">[Check-out]</p>
                    <p className="text-gray-700">{selectedAttendance.checkOutNotes}</p>
                  </div>
                )}

                {!selectedAttendance.checkInNotes && !selectedAttendance.checkOutNotes && (
                  <p className="text-gray-500 italic">No notes available</p>
                )}
              </div>
            </div>

            {/* Close Button */}
            <Button onClick={() => setShowDetailModal(false)} className="w-full">
              Close
            </Button>
          </div>
        </Modal>
      )}
    </Layout>
  );
};

function calculateDuration(checkIn: string | Date, checkOut: string | Date): string {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}
