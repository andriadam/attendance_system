import React, { useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Table } from '../components/common/Table';
import { useAttendance } from '../hooks/useAttendance';
import { formatDateTime, formatDate } from '../utils/formatDate';
import { AttendanceStatus } from '../types/attendance.types';

export const MyAttendance: React.FC = () => {
  const [page, setPage] = useState(1);
  const { attendances, loading, meta } = useAttendance({ page, limit: 10 });

  const columns = [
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
      key: 'notes',
      title: 'Notes',
      render: (value: string) => value || '-',
    },
  ];

  return (
    <Layout>
      <Card title="My Attendance History">
        <Table columns={columns} data={attendances} loading={loading} />

        {meta && meta.totalPages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-gray-700">
              Page {page} of {meta.totalPages}
            </span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === meta.totalPages}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </Card>
    </Layout>
  );
};