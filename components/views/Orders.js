'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import ProductImage from '@/components/ProductImage';
import Spinner from '@/components/Spinner';
import useOrderActions from '@/lib/useOrderActions';
import { formatDate, formatPrice, getStatusColor } from '@/lib/format';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0
  });

  const fetchOrders = useCallback(async (page) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/api/orders/my-orders?page=${page}&limit=10`);
      setOrders(response.data.orders || []);
      setPagination(response.data.pagination || { currentPage: 1, totalPages: 1, totalOrders: 0 });
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders. Please try again.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage, fetchOrders]);

  const { cancelOrder, reorder } = useOrderActions(() => fetchOrders(currentPage));

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <EmptyState title="Your orders did not load" text={error}>
        <button onClick={() => fetchOrders(currentPage)} className="btn-primary">Try again</button>
      </EmptyState>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState title="No orders yet" text="Once you buy something you can follow it here.">
        <Link href="/products" className="btn-primary">Browse products</Link>
      </EmptyState>
    );
  }

  return (
    <div className="gutter mx-auto max-w-6xl pt-6">
      <Breadcrumbs trail={[['My orders']]} />
      <h1 className="mt-1.5">My orders</h1>

      <ul className="mt-8 border-t border-ink">
        {orders.map((order) => (
          <li key={order._id} className="border-b border-line py-7">
            <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
              <div>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={`status ${getStatusColor(order.status)}`}>{order.status}</span>
                  <span className="text-mute">{formatDate(order.createdAt)}</span>
                </p>
                <h2 className="mt-2 !text-sm !font-medium break-all">Order #{order.orderNumber}</h2>
              </div>
              <p className="text-base font-medium">{formatPrice(order.totalAmount)}</p>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
              {order.items.map((item, index) => (
                <li key={index} className="flex items-center gap-3">
                  <ProductImage
                    src={item.productId?.imageUrl}
                    name={item.productName}
                    category={item.productId?.category}
                    className="aspect-[5/7] w-16 shrink-0"
                  />
                  <span>
                    <span className="block leading-snug">{item.productName}</span>
                    <span className="text-sm text-mute">{item.quantity} × {formatPrice(item.price)}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/orders/${order._id}`} className="btn-secondary">View details</Link>
              {order.status === 'pending' && (
                <button onClick={() => cancelOrder(order._id)} className="btn-danger">Cancel order</button>
              )}
              {order.status === 'delivered' && (
                <button onClick={() => reorder(order)} className="btn-primary">Order again</button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Pagination currentPage={currentPage} totalPages={pagination.totalPages} onChange={setCurrentPage} />
    </div>
  );
};

export default Orders;
