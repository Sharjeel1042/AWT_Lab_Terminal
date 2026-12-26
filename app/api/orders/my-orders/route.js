import { route, json } from '@/lib/api';
import { Order } from '@/models/Order';

// Get User's Orders - CRUD Operation (Read)
export const GET = route(async (req) => {
  const { page = 1, limit = 10 } = req.query;
  const userId = req.user._id;

  // Use optimized query method
  const orders = await Order.findUserOrders(userId, { limit: parseInt(limit) })
    .skip((parseInt(page) - 1) * parseInt(limit));

  const totalOrders = await Order.countDocuments({ userId });

  return json({
    message: 'Orders retrieved successfully',
    orders,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalOrders / parseInt(limit)),
      totalOrders,
      hasNext: parseInt(page) * parseInt(limit) < totalOrders,
      hasPrev: parseInt(page) > 1
    }
  });
}, { auth: true, errorMessage: 'Failed to retrieve orders' });
