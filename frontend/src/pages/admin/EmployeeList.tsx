import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Table } from '../../components/common/Table';
import { useEmployees } from '../../hooks/useEmployees';
import { Employee, EmployeeStatus } from '../../types/employee.types';
import { employeeService } from '../../services/employee.service';

export const EmployeeList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const { employees, loading, meta, refetch } = useEmployees({
    page,
    limit: 10,
    search,
  });

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(id);
        refetch();
      } catch (error) {
        alert('Failed to delete employee');
      }
    }
  };

  const columns = [
    {
      key: 'employeeCode',
      title: 'Employee Code',
    },
    {
      key: 'fullName',
      title: 'Full Name',
    },
    {
      key: 'email',
      title: 'Email',
    },
    {
      key: 'department',
      title: 'Department',
      render: (value: string) => value || '-',
    },
    {
      key: 'position',
      title: 'Position',
      render: (value: string) => value || '-',
    },
    {
      key: 'status',
      title: 'Status',
      render: (value: EmployeeStatus) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded ${
            value === 'active'
              ? 'bg-green-100 text-green-800'
              : value === 'inactive'
              ? 'bg-gray-100 text-gray-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {value.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'id',
      title: 'Actions',
      render: (value: number, record: Employee) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(`/employees/form?id=${value}`)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(value)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Layout>
      <Card
        title="Employee Management"
        actions={
          <Button onClick={() => navigate('/employees/form')}>
            Add Employee
          </Button>
        }
      >
        <div className="mb-4">
          <Input
            placeholder="Search by name, code, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Table columns={columns} data={employees} loading={loading} />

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