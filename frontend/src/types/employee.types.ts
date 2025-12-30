export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  RESIGNED = 'resigned',
}

export interface Employee {
  id: number;
  userId?: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  joinDate?: string;
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeDto {
  userId?: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  joinDate?: string;
  status?: EmployeeStatus;
}

export interface EmployeeQuery {
  search?: string;
  status?: EmployeeStatus;
  department?: string;
  page?: number;
  limit?: number;
}
