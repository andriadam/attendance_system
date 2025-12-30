import { useState, useEffect } from 'react';
import { Employee, EmployeeQuery } from '../types/employee.types';
import { employeeService } from '../services/employee.service';

export const useEmployees = (query?: EmployeeQuery) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<any>(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await employeeService.getAll(query);
      setEmployees(response.data);
      setMeta(response.meta);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [JSON.stringify(query)]);

  const refetch = () => {
    fetchEmployees();
  };

  return { employees, loading, error, meta, refetch };
};
