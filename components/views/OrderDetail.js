'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import axios from '@/lib/axios';
import EmptyState from '@/components/EmptyState';
import ProductImage from '@/components/ProductImage';
import Spinner from '@/components/Spinner';
import { useAuth } from '@/context/AuthContext';
import useOrderActions from '@/lib/useOrderActions';
import {
  formatDate, formatLabel, formatPrice, getErrorMessage, getStatusColor
} from '@/lib/format';

const OrderDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = useCallback(async () => {
    try {
      setError('');
      const response = await axios.get(`/api/orders/${id}`);
      setOrder(response.data.order);
    } catch (err) {
      setOrder(null);
      setError(getErrorMessage(err, 'Failed to load order. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const { cancelOrder, reorder } = useOrderActions(fetchOrder);

  const isAdmin = user?.role === 'admin';
  const backHref = isAdmin ? '/admin/orders' : '/orders';

  if (loading) return <Spinner />;

  if (!order) {
    return (
      <EmptyState title={error}>
        <Link href={backHref} className="btn-primary">Back to orders</Link>
      </EmptyState>
    );
  }

  return (
    <div className="gutter mx-auto max-w-6xl pt-6">
      <Link href={backHref} className="caps link">Back to orders</Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className={`status ${getStatusColor(order.status)}`}>{order.status}</span>
          <h1 className="mt-3 break-all">Order #{order.orderNumber}</h1>
          <p className="mt-2 text-mute">Placed {formatDate(order.createdAt)}</p>
          {isAdmin && order.userId && (
            <p className="text-mute">By {order.userId.name} ({order.userId.email})</p>
          )}
        </div>
        {!isAdmin && order.status === 'pending' && (
          <button onClick={() => cancelOrder(order._id)} className="btn-danger">Cancel order</button>
        )}
        {!isAdmin && order.status === 'delivered' && (
          <button onClick={() => reorder(order)} className="btn-primary">Order again</button>
        )}
      </div>

      <ul className="mt-8 border-t border-ink">
        {order.items.map((item) => (
          <li key={item._id} className="flex items-center gap-5 border-b border-line py-4">
            <ProductImage
              src={item.productId?.imageUrl}
              name={item.productName}
              category={item.productId?.category}
              className="aspect-[5/7] w-20 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p>{item.productName}</p>
              <p className="text-mute">{item.quantity} × {formatPrice(item.price)}</p>
            </div>
            <span className="font-medium">{formatPrice(item.total)}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between py-5">
        <span className="font-medium">Total</span>
        <span className="text-xl font-medium">{formatPrice(order.totalAmount)}</span>
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2>Shipping address</h2>
          <p className="mt-3 leading-relaxed">
            {order.shippingAddress.street}<br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
            {order.shippingAddress.country}
          </p>
        </section>
        <section>
          <h2>Payment</h2>
          <p className="mt-3 leading-relaxed">
            <span className="block first-letter:uppercase">{formatLabel(order.paymentMethod)}</span>
            <span className="block first-letter:uppercase">{order.paymentStatus}</span>
            {order.transactionId && <span className="block break-all text-mute">{order.transactionId}</span>}
          </p>
        </section>
      </div>
    </div>
  );
};

export default OrderDetail;
