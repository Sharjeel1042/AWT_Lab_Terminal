'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import axios from '@/lib/axios';
import Spinner from '@/components/Spinner';
import { useAuth } from '@/context/AuthContext';
import useOrderActions from '@/lib/useOrderActions';
import {
  PLACEHOLDER_IMAGE, formatDate, formatLabel, formatPrice, getErrorMessage, getStatusColor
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
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{error}</h1>
        <Link href={backHref} className="btn-primary">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={backHref} className="text-primary-600 hover:text-primary-700">← Back to Orders</Link>

      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 break-all">Order #{order.orderNumber}</h1>
          <p className="text-gray-500">Placed on {formatDate(order.createdAt)}</p>
          {isAdmin && order.userId && (
            <p className="text-gray-500">Customer: {order.userId.name} ({order.userId.email})</p>
          )}
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold">Items</h2>
        </div>
        <div className="card-body space-y-4">
          {order.items.map((item) => (
            <div key={item._id} className="flex items-center space-x-4">
              <img
                src={item.productId?.imageUrl || PLACEHOLDER_IMAGE}
                alt={item.productName}
                className="w-16 h-16 object-cover rounded"
              />
              <div className="flex-1">
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-gray-500">{formatPrice(item.price)} × {item.quantity}</p>
              </div>
              <span className="font-medium">{formatPrice(item.total)}</span>
            </div>
          ))}
          <hr />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold">Shipping Address</h2>
          </div>
          <div className="card-body text-gray-600">
            {order.shippingAddress.street}<br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
            {order.shippingAddress.country}
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold">Payment</h2>
          </div>
          <div className="card-body text-gray-600">
            <p className="capitalize">Method: {formatLabel(order.paymentMethod)}</p>
            <p className="capitalize">Status: {order.paymentStatus}</p>
            {order.transactionId && <p className="break-all">Transaction: {order.transactionId}</p>}
          </div>
        </div>
      </div>

      {!isAdmin && (
        <div className="flex space-x-4">
          {order.status === 'pending' && (
            <button onClick={() => cancelOrder(order._id)} className="btn-danger">Cancel Order</button>
          )}
          {order.status === 'delivered' && (
            <button onClick={() => reorder(order)} className="btn-secondary">Reorder</button>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
