import { Employee } from './employee.types';

export enum AttendanceStatus {
  PRESENT = 'present',
  LATE = 'late',
  ABSENT = 'absent',
}

export interface Attendance {
  id: number;
  employeeId: number;
  employee?: Employee;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  photoUrl?: string;
  checkOutPhotoUrl?: string;
  notes?: string;
  checkInNotes?: string;
  checkOutNotes?: string;
  status: AttendanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CheckInDto {
  employeeId: number;
  date?: string;
  notes?: string;
  photoUrl?: string;
}

export interface CheckOutDto {
  notes?: string;
  photoUrl?: string;
}

export interface AttendanceQuery {
  employeeId?: number;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus;
  page?: number;
  limit?: number;
}

export interface AttendanceReport {
  data: Attendance[];
  stats: {
    total: number;
    present: number;
    late: number;
    absent: number;
  };
}
