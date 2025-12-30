import React, { useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/common/Card';
import { Table } from '../components/common/Table';
import Pagination from '../components/common/Pagination';
import { useMyAttendance } from '../hooks/useMyAttendance';
import { formatDateTime, formatDate } from '../utils/formatDate';
import { AttendanceStatus, Attendance } from '../types/attendance.types';

export const MyAttendance: React.FC = () => {
  const [page, setPage] = useState(1);
  const { attendances, loading, meta } = useMyAttendance({ page, limit: 10 });

  const formatNotes = (attendance: Attendance) => {
    const parts: string[] = [];

    if (attendance.checkInNotes) {
      parts.push(`[Check-in] ${attendance.checkInNotes}`);
    }

    if (attendance.checkOutNotes) {
      parts.push(`[Check-out] ${attendance.checkOutNotes}`);
    }

    if (parts.length === 0 && attendance.notes) {
      return attendance.notes;
    }

    return parts.join(' • ') || '-';
  };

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
              : 'bg-red-100 text-yellow-800'
          }`}
        >
          {value.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'notes',
      title: 'Notes',
      render: (_: any, record: Attendance) => formatNotes(record),
    },
  ];

  return (
    <Layout>
      <Card title="My Attendance History">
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
    </Layout>
  );
};
