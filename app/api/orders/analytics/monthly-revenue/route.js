import { route, json } from '@/lib/api';
import { Order } from '@/models/Order';

// Get Monthly Revenue - Aggregation Pipeline Feature
export const GET = route(async (req) => {
  const year = parseInt(req.query.year || new Date().getFullYear());

  const monthlyRevenue = await Order.getMonthlyRevenue(year);

  return json({ message: 'Monthly revenue data retrieved successfully', year, data: monthlyRevenue });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve monthly revenue data' });
