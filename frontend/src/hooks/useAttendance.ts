import { useState, useEffect } from 'react';
import { Attendance, AttendanceQuery } from '../types/attendance.types';
import { attendanceService } from '../services/attendance.service';

export const useAttendance = (query?: AttendanceQuery) => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<any>(null);

  const fetchAttendances = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await attendanceService.getAll(query);
      setAttendances(response.data);
      setMeta(response.meta);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch attendances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendances();
  }, [JSON.stringify(query)]);

  const refetch = () => {
    fetchAttendances();
  };

  return { attendances, loading, error, meta, refetch };
};
