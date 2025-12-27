import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { employeeService } from '../../services/employee.service';
import { CreateEmployeeDto, EmployeeStatus } from '../../types/employee.types';

export const EmployeeForm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const employeeId = searchParams.get('id');

  const [formData, setFormData] = useState<CreateEmployeeDto>({
    employeeCode: '',
    fullName: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    joinDate: '',
    status: EmployeeStatus.ACTIVE,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (employeeId) {
      loadEmployee();
    }
  }, [employeeId]);

  const loadEmployee = async () => {
    try {
      const employee = await employeeService.getById(Number(employeeId));
      setFormData({
        employeeCode: employee.employeeCode,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone || '',
        position: employee.position || '',
        department: employee.department || '',
        joinDate: employee.joinDate || '',
        status: employee.status,
      });
    } catch (error) {
      alert('Failed to load employee data');
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.employeeCode) newErrors.employeeCode = 'Employee code is required';
    if (!formData.fullName) newErrors.fullName = 'Full name is required';
    if (!formData.email) newErrors.email = 'Email is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (employeeId) {
        await employeeService.update(Number(employeeId), formData);
      } else {
        await employeeService.create(formData);
      }
      navigate('/employees');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Card title={employeeId ? 'Edit Employee' : 'Add Employee'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Employee Code"
              name="employeeCode"
              value={formData.employeeCode}
              onChange={handleChange}
              error={errors.employeeCode}
              required
            />
            <Input
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              error={errors.fullName}
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
            />
            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
            <Input
              label="Position"
              name="position"
              value={formData.position}
              onChange={handleChange}
            />
            <Input
              label="Department"
              name="department"
              value={formData.department}
              onChange={handleChange}
            />
            <Input
              label="Join Date"
              type="date"
              name="joinDate"
              value={formData.joinDate}
              onChange={handleChange}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="resigned">Resigned</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              {employeeId ? 'Update' : 'Create'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/employees')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};