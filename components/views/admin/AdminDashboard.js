'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import EmptyState from '@/components/EmptyState';
import Spinner from '@/components/Spinner';
import { formatPrice, getStatusColor } from '@/lib/format';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (!dashboardData) {
    return (
      <EmptyState title="The dashboard did not load" text="Check your connection, then try again.">
        <button onClick={fetchDashboardData} className="btn-primary">Try again</button>
      </EmptyState>
    );
  }

  const { overview, charts, tables } = dashboardData;

  const figures = [
    ['Revenue this month', formatPrice(overview.currentMonthRevenue)],
    ['Orders this month', overview.currentMonthOrders],
    ['Average order', formatPrice(overview.averageOrderValue)],
    ['Orders ever', overview.totalOrders],
    ['Customers', overview.totalUsers],
    ['Active products', overview.totalProducts],
  ];

  return (
    <div className="gutter space-y-14 pt-8">
      <div>
        <h1>Dashboard</h1>
        <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
          {figures.map(([label, value]) => (
            <div key={label} className="bg-white p-5">
              <dt className="text-[13px] text-mute">{label}</dt>
              <dd className="mt-2 text-xl font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-x-14 gap-y-14 lg:grid-cols-2">
        <section>
          <h2>Recent orders</h2>
          <ul className="mt-4 border-t border-ink">
            {tables.recentOrders.map((order) => (
              <li key={order._id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                <div className="min-w-0">
                  <Link href={`/orders/${order._id}`} className="font-medium break-all hover:underline">#{order.orderNumber}</Link>
                  <p className="text-sm text-mute">{order.userId?.name}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-medium">{formatPrice(order.totalAmount)}</p>
                  <span className={`status ${getStatusColor(order.status)}`}>{order.status}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-14">
          <section>
            <h2>Orders by status</h2>
            <ul className="mt-4 border-t border-ink">
              {charts.orderStatusStats.map((stat) => (
                <li key={stat.status} className="flex items-center gap-4 border-b border-line py-3">
                  <span className={`status ${getStatusColor(stat.status)}`}>{stat.status}</span>
                  <span className="ml-auto font-medium tabular-nums">{stat.count}</span>
                  <span className="w-28 text-right tabular-nums text-mute">{formatPrice(stat.totalValue)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Running low</h2>
            <ul className="mt-4 border-t border-ink">
              {tables.lowStockProducts.length === 0 && (
                <li className="py-3 text-mute">Everything is well stocked.</li>
              )}
              {tables.lowStockProducts.map((product) => (
                <li key={product._id} className="flex justify-between gap-4 border-b border-line py-3">
                  <span className="font-medium">{product.name}</span>
                  <span className="shrink-0 font-medium text-alert">
                    {product.stock > 0 ? `Only ${product.stock} left` : 'Out of stock'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section>
        <h2>Best sellers</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="table-plain">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Sold</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {charts.bestSellingProducts.map((product) => (
                <tr key={product._id}>
                  <td className="font-medium">{product.name}</td>
                  <td>{product.category}</td>
                  <td className="tabular-nums">{formatPrice(product.price)}</td>
                  <td className="tabular-nums">{product.totalSold}</td>
                  <td className={`tabular-nums ${product.stock <= 10 ? 'font-medium text-alert' : ''}`}>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
