import api from './api';
import {
  Employee,
  CreateEmployeeDto,
  EmployeeQuery,
} from '../types/employee.types';

export const employeeService = {
  async getAll(query?: EmployeeQuery) {
    const response = await api.get('/employees', { params: query });
    return response.data;
  },

  async getById(id: number): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  async create(data: CreateEmployeeDto): Promise<Employee> {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },

  async update(id: number, data: Partial<CreateEmployeeDto>): Promise<Employee> {
    const response = await api.patch<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/employees/${id}`);
  },

  async search(searchTerm: string): Promise<Employee[]> {
    const response = await api.get<Employee[]>('/employees/search', {
      params: { q: searchTerm },
    });
    return response.data;
  },

  async getByUserId(userId: number): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/user/${userId}`);
    return response.data;
  },
};