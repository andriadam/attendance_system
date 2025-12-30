import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Table } from '../../components/common/Table';
import Pagination from '../../components/common/Pagination';
import { useEmployees } from '../../hooks/useEmployees';
import { Employee, EmployeeStatus } from '../../types/employee.types';
import { employeeService } from '../../services/employee.service';

export const EmployeeList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<EmployeeStatus | ''>('');
  const limit = 10;
  const navigate = useNavigate();

  const { employees, loading, meta, refetch } = useEmployees({
    page,
    limit,
    search: search || undefined,
    status: status || undefined,
  });

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(id);
        refetch();
        alert('Employee deleted successfully!');
      } catch (error) {
        alert('Failed to delete employee');
      }
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1); // Reset to first page on search
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value as EmployeeStatus | '');
    setPage(1); // Reset to first page on filter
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
    // {
    //   key: 'position',
    //   title: 'Position',
    //   render: (value: string) => value || '-',
    // },
    {
      key: 'status',
      title: 'Status',
      render: (value: EmployeeStatus) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded ${value === 'active'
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
            + Add Employee
          </Button>
        }
      >
        {/* Filters */}
        <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <Input
              placeholder="Search by name, code, or email..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
          <div>
            <select
              value={status}
              onChange={handleStatusChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="resigned">Resigned</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <Table columns={columns} data={employees} loading={loading} />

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