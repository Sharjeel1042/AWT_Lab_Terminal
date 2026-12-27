'use client';

import React, { useState, useEffect, useCallback } from 'react';
import axios from '@/lib/axios';
import Pagination from '@/components/Pagination';
import Spinner from '@/components/Spinner';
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
      alert('Order status updated successfully!');
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert(getErrorMessage(error, 'Failed to update order status'));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Order Management</h1>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="form-label">Search Orders</label>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by order number..."
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="form-input"
              >
                <option value="">All Statuses</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="form-input"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ status: '', search: '', startDate: '', endDate: '', page: 1 })}
                className="btn-secondary w-full"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error mb-4">{error}</div>}
          {loading ? <Spinner /> : (<>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2">Order #</th>
                  <th className="text-left py-3 px-2">Customer</th>
                  <th className="text-left py-3 px-2">Date</th>
                  <th className="text-left py-3 px-2">Amount</th>
                  <th className="text-left py-3 px-2">Status</th>
                  <th className="text-left py-3 px-2">Items</th>
                  <th className="text-left py-3 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <div className="font-medium">#{order.orderNumber}</div>
                      <div className="text-xs text-gray-500">
                        {order.transactionId}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-medium">{order.userId?.name || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{order.userId?.email || 'N/A'}</div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="text-sm">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-medium">{formatPrice(order.totalAmount)}</div>
                      <div className="text-xs text-gray-500 capitalize">
                        {formatLabel(order.paymentMethod)}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                        disabled={order.status === 'cancelled'}
                        className={`text-sm px-2 py-1 rounded border-0 ${getStatusColor(order.status)}`}
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-2">
                      <div className="text-sm">
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </div>
                      <div className="text-xs text-gray-500">
                        {((units) => `${units} unit${units !== 1 ? 's' : ''}`)(order.items.reduce((sum, item) => sum + item.quantity, 0))}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <button
                        onClick={() => {
                          // Show order details
                          const details = `
Order #${order.orderNumber}
Customer: ${order.userId?.name || 'N/A'} (${order.userId?.email || 'N/A'})
Date: ${formatDate(order.createdAt)}
Total: ${formatPrice(order.totalAmount)}
Status: ${order.status}
Payment: ${formatLabel(order.paymentMethod)}

Items:
${order.items.map(item => `- ${item.productName} x${item.quantity} = ${formatPrice(item.total)}`).join('\n')}

Shipping Address:
${order.shippingAddress.street}
${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
${order.shippingAddress.country}
                          `.trim();
                          alert(details);
                        }}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {orders.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No orders found</p>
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

      {/* Order Statistics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statusOptions.map(status => {
          const stat = statusStats.find((s) => s.status === status);

          return (
            <div key={status} className="card">
              <div className="card-body text-center">
                <div className={`text-2xl font-bold mb-2 ${
                  status === 'delivered' ? 'text-green-600' :
                  status === 'pending' ? 'text-yellow-600' :
                  status === 'processing' ? 'text-blue-600' :
                  status === 'shipped' ? 'text-purple-600' :
                  'text-red-600'
                }`}>
                  {stat?.count || 0}
                </div>
                <div className="text-gray-600 capitalize">{status} Orders</div>
                <div className="text-sm text-gray-500 mt-1">
                  {formatPrice(stat?.totalValue)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminOrders; 