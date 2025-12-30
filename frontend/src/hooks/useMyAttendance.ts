import { useState, useEffect } from 'react';
import { Attendance, AttendanceQuery } from '../types/attendance.types';
import { attendanceService } from '../services/attendance.service';
import { useAuth } from '../contexts/AuthContext';

export const useMyAttendance = (query?: AttendanceQuery) => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<any>(null);
  const { user } = useAuth();

  const fetchMyAttendances = async () => {
    try {
      if (!user) {
        throw new Error('User not authenticated');
      }
      setLoading(true);
      setError(null);
      const response = await attendanceService.getMyAttendances(user.id, query);
      setAttendances(response.data);
      setMeta(response.meta);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch attendances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyAttendances();
    }
  }, [JSON.stringify(query), user]);

  const refetch = () => {
    fetchMyAttendances();
  };

  return { attendances, loading, error, meta, refetch };
};