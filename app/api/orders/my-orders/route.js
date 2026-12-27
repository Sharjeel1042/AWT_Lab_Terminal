import { route, json, getPaging } from '@/lib/api';
import { Order } from '@/models/Order';

// Get User's Orders - CRUD Operation (Read)
export const GET = route(async (req) => {
  const { page, limit, skip } = getPaging(req.query, 10);
  const userId = req.user._id;

  // Use optimized query method
  const orders = await Order.findUserOrders(userId, { limit })
    .skip(skip);

  const totalOrders = await Order.countDocuments({ userId });

  return json({
    message: 'Orders retrieved successfully',
    orders,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
      totalOrders,
      hasNext: page * limit < totalOrders,
      hasPrev: page > 1
    }
  });
}, { auth: true, errorMessage: 'Failed to retrieve orders' });
