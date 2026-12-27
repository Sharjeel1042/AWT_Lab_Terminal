'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import axios from '@/lib/axios';
import Pagination from '@/components/Pagination';
import Spinner from '@/components/Spinner';
import useOrderActions from '@/lib/useOrderActions';
import { PLACEHOLDER_IMAGE, formatDate, formatLabel, formatPrice, getStatusColor } from '@/lib/format';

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
      <div className="text-center py-20">
        <div className="max-w-md mx-auto">
          <div className="text-red-600 mb-4">{error}</div>
          <button 
            onClick={() => fetchOrders(currentPage)}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="max-w-md mx-auto">
          <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">When you place your first order, it will appear here</p>
          <Link href="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>
      
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order._id} className="card">
            <div className="card-header">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold">Order #{order.orderNumber}</h3>
                  <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <p className="text-lg font-bold mt-2">{formatPrice(order.totalAmount)}</p>
                </div>
              </div>
            </div>
            
            <div className="card-body">
              {/* Order Items */}
              <div className="space-y-3 mb-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <img 
                      src={item.productId?.imageUrl || PLACEHOLDER_IMAGE} 
                      alt={item.productName}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{item.productName}</h4>
                      <p className="text-sm text-gray-500">
                        {formatPrice(item.price)} × {item.quantity} = {formatPrice(item.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Shipping Address */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Shipping Address</h4>
                <p className="text-sm text-gray-600">
                  {order.shippingAddress.street}<br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                  {order.shippingAddress.country}
                </p>
              </div>
              
              {/* Payment Method */}
              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium mb-2">Payment Method</h4>
                <p className="text-sm text-gray-600 capitalize">
                  {formatLabel(order.paymentMethod)}
                </p>
              </div>
              
              {/* Actions */}
              <div className="border-t pt-4 mt-4 flex space-x-4">
                <Link 
                  href={`/orders/${order._id}`}
                  className="btn-secondary"
                >
                  View Details
                </Link>
                
                {order.status === 'pending' && (
                  <button
                    onClick={() => cancelOrder(order._id)}
                    className="btn-danger"
                  >
                    Cancel Order
                  </button>
                )}
                
                {order.status === 'delivered' && (
                  <button onClick={() => reorder(order)} className="btn-secondary">
                    Reorder
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <Pagination currentPage={currentPage} totalPages={pagination.totalPages} onChange={setCurrentPage} />
    </div>
  );
};

export default Orders; 