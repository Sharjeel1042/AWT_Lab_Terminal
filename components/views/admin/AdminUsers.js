'use client';

import React, { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import Pagination from '@/components/Pagination';
import Spinner from '@/components/Spinner';
import useDebouncedValue from '@/lib/useDebouncedValue';
import { formatDate, getErrorMessage } from '@/lib/format';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', role: '', page: 1 });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalUsers: 0 });

  // Wait for typing to stop before asking the server
  const query = useDebouncedValue(filters);

  useEffect(() => {
    let ignore = false;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await axios.get('/api/admin/users', { params: { ...query, limit: 20 } });
        if (ignore) return;
        setUsers(response.data.users);
        setPagination(response.data.pagination);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, 'Failed to fetch users'));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchUsers();
    return () => { ignore = true; };
  }, [query]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">User Management</h1>

      <div className="card">
        <div className="card-body grid md:grid-cols-2 gap-4">
          <div>
            <label className="form-label" htmlFor="user-search">Search Users</label>
            <input
              id="user-search"
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by name or email..."
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="user-role">Role</label>
            <select id="user-role" name="role" value={filters.role} onChange={handleFilterChange} className="form-input">
              <option value="">All Roles</option>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? <Spinner /> : error ? (
            <div className="alert alert-error">{error}</div>
          ) : (
            <>
              <p className="text-gray-600 mb-4">{pagination.totalUsers} users</p>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2">Name</th>
                      <th className="text-left py-3 px-2">Email</th>
                      <th className="text-left py-3 px-2">Role</th>
                      <th className="text-left py-3 px-2">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-2 font-medium">{user.name}</td>
                        <td className="py-3 px-2">{user.email}</td>
                        <td className="py-3 px-2 capitalize">{user.role}</td>
                        <td className="py-3 px-2 text-sm">{formatDate(user.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {users.length === 0 && <p className="text-center text-gray-500 py-8">No users found</p>}
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onChange={(page) => setFilters({ ...filters, page })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
