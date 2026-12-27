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
    <div className="gutter space-y-8 pt-8">
      <h1>Users</h1>

      <div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="form-label">Search users</span>
            <input
              id="user-search"
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by name or email..."
              className="form-input"
            />
          </label>
          <label className="block">
            <span className="form-label">Role</span>
            <select id="user-role" name="role" value={filters.role} onChange={handleFilterChange} className="form-input">
              <option value="">All roles</option>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>
      </div>

      <div>
        <div>
          {loading ? <Spinner /> : error ? (
            <div className="alert-error">{error}</div>
          ) : (
            <>
              <p className="text-mute mb-4">{pagination.totalUsers} {pagination.totalUsers === 1 ? 'user' : 'users'}</p>
              <div className="overflow-x-auto">
                <table className="table-plain">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id} className="hover:bg-photo">
                        <td className="font-medium">{user.name}</td>
                        <td>{user.email}</td>
                        <td className="capitalize">{user.role}</td>
                        <td className="text-sm">{formatDate(user.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {users.length === 0 && <p className="text-center text-mute py-8">No users found</p>}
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
