import { route, json } from '@/lib/api';
import { Order } from '@/models/Order';

// Get Order Status Statistics - Aggregation Pipeline Feature
export const GET = route(async () => {
  const statusStats = await Order.getOrderStatusStats();

  return json({ message: 'Order status statistics retrieved successfully', data: statusStats });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve order status statistics' });
