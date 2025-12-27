import api from './api';
import {
  Attendance,
  CheckInDto,
  CheckOutDto,
  AttendanceQuery,
  AttendanceReport,
} from '../types/attendance.types';

export const attendanceService = {
  async checkIn(data: CheckInDto): Promise<Attendance> {
    const response = await api.post<Attendance>('/attendances/check-in', data);
    return response.data;
  },

  async checkOut(id: number, data?: CheckOutDto): Promise<Attendance> {
    const response = await api.patch<Attendance>(
      `/attendances/${id}/check-out`,
      data
    );
    return response.data;
  },

  async getAll(query?: AttendanceQuery) {
    const response = await api.get('/attendances', { params: query });
    return response.data;
  },

  async getMyAttendances(employeeId: number, query?: AttendanceQuery) {
    const response = await api.get('/attendances/my', {
      params: { ...query, employeeId },
    });
    return response.data;
  },

  async getById(id: number): Promise<Attendance> {
    const response = await api.get<Attendance>(`/attendances/${id}`);
    return response.data;
  },

  async getReport(
    startDate: string,
    endDate: string,
    employeeId?: number
  ): Promise<AttendanceReport> {
    const response = await api.get<AttendanceReport>('/attendances/report', {
      params: { startDate, endDate, employeeId },
    });
    return response.data;
  },

  async getTodayAttendance(employeeId: number): Promise<Attendance | null> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await api.get('/attendances/my', {
        params: { employeeId, startDate: today, endDate: today },
      });
      return response.data.data[0] || null;
    } catch (error) {
      return null;
    }
  },
};