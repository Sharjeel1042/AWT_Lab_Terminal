'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import Pagination from '@/components/Pagination';
import Spinner from '@/components/Spinner';
import { notify } from '@/lib/notify';
import useDebouncedValue from '@/lib/useDebouncedValue';
import { formatDate, formatLabel, formatPrice, getErrorMessage, getStatusColor } from '@/lib/format';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusStats, setStatusStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    startDate: '',
    endDate: '',
    page: 1
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0
  });

  const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  // Wait for typing to stop before asking the server
  const query = useDebouncedValue(filters);

  const fetchOrders = useCallback(async (isStale = () => false) => {
    try {
      const { startDate, endDate, ...rest } = query;
      const [ordersResponse, statsResponse] = await Promise.all([
        axios.get('/api/orders', {
          params: {
            ...rest,
            limit: 20,
            // The chosen days in the admin's own time zone
            ...(startDate && { startDate: new Date(`${startDate}T00:00:00`).toISOString() }),
            ...(endDate && { endDate: new Date(`${endDate}T23:59:59.999`).toISOString() })
          }
        }),
        axios.get('/api/orders/analytics/status-stats')
      ]);
      if (isStale()) return;
      setOrders(ordersResponse.data.orders);
      setPagination(ordersResponse.data.pagination);
      setStatusStats(statsResponse.data.data);
      setError('');
    } catch (err) {
      if (!isStale()) setError(getErrorMessage(err, 'Failed to fetch orders'));
    } finally {
      if (!isStale()) setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    fetchOrders(() => stale);
    return () => { stale = true; };
  }, [fetchOrders]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value, page: 1 });
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    if (newStatus === 'cancelled' &&
        !window.confirm('Cancel this order? Its stock is returned and it cannot be reopened.')) {
      return;
    }

    try {
      await axios.patch(`/api/orders/${orderId}/status`, {
        status: newStatus
      });
      notify(`Order is now ${newStatus}`);
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      notify(getErrorMessage(error, 'The status could not be changed. Please try again.'), { error: true });
    }
  };

  return (
    <div className="gutter space-y-8 pt-8">
      <h1>Orders</h1>

      {/* How many orders are in each state */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {statusOptions.map((status) => {
          const stat = statusStats.find((s) => s.status === status);
          return (
            <div key={status} className="flex flex-col items-start gap-1">
              <dt><span className={`status ${getStatusColor(status)}`}>{status}</span></dt>
              <dd className="text-xl font-medium">{stat?.count || 0}</dd>
              <dd className="text-sm text-mute">{formatPrice(stat?.totalValue)}</dd>
            </div>
          );
        })}
      </dl>

      {/* Filters */}
      <div>
        <div>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="block">
              <span className="form-label">Search orders</span>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by order number..."
                className="form-input"
              />
            </label>
            <label className="block">
              <span className="form-label">Status</span>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="form-input"
              >
                <option value="">All statuses</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="form-label">From date</span>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </label>
            <label className="block">
              <span className="form-label">To date</span>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </label>
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', search: '', startDate: '', endDate: '', page: 1 })}
                className="btn-secondary w-full"
              >
                Clear filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div>
        <div>
          {error && <div className="alert-error mb-4">{error}</div>}
          {loading ? <Spinner /> : (<>
          <div className="overflow-x-auto">
            <table className="table-plain">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-photo">
                    <td>
                      <div className="font-medium">#{order.orderNumber}</div>
                      <div className="text-xs text-mute">
                        {order.transactionId}
                      </div>
                    </td>
                    <td>
                      <div className="font-medium">{order.userId?.name || 'N/A'}</div>
                      <div className="text-sm text-mute">{order.userId?.email || 'N/A'}</div>
                    </td>
                    <td>
                      <div className="text-sm">{formatDate(order.createdAt)}</div>
                    </td>
                    <td>
                      <div className="font-medium">{formatPrice(order.totalAmount)}</div>
                      <div className="text-xs text-mute capitalize">
                        {formatLabel(order.paymentMethod)}
                      </div>
                    </td>
                    <td>
                      <select
                        aria-label={`Status of order ${order.orderNumber}`}
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                        disabled={order.status === 'cancelled'}
                        className={`rounded px-2 py-1.5 text-sm font-medium ${getStatusColor(order.status)}`}
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="text-sm">
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </div>
                      <div className="text-xs text-mute">
                        {((units) => `${units} unit${units !== 1 ? 's' : ''}`)(order.items.reduce((sum, item) => sum + item.quantity, 0))}
                      </div>
                    </td>
                    <td>
                      <Link href={`/orders/${order._id}`} className="link whitespace-nowrap">View details</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {orders.length === 0 && (
            <div className="text-center py-8">
              <p className="text-mute">No orders found</p>
            </div>
          )}

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onChange={(page) => setFilters({ ...filters, page })}
          />
          </>)}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders; 