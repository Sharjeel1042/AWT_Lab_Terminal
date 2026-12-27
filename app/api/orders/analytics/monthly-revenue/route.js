import { route, json, intParam } from '@/lib/api';
import { Order } from '@/models/Order';

// Get Monthly Revenue - Aggregation Pipeline Feature
export const GET = route(async (req) => {
  const year = intParam(req.query.year, new Date().getFullYear(), 1970, 9998);

  const monthlyRevenue = await Order.getMonthlyRevenue(year);

  return json({ message: 'Monthly revenue data retrieved successfully', year, data: monthlyRevenue });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve monthly revenue data' });
