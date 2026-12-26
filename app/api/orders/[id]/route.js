import { route, json, isObjectId } from '@/lib/api';
import { Order } from '@/models/Order';

// Get Single Order - CRUD Operation (Read)
export const GET = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid order ID format' }, 400);
  }

  // Non-admin users can only see their own orders
  const query = { _id: id };
  if (req.user.role !== 'admin') {
    query.userId = req.user._id;
  }

  const order = await Order.findOne(query)
    .populate('userId', 'name email')
    .populate('items.productId', 'name imageUrl category');

  if (!order) {
    return json({ message: 'Order not found' }, 404);
  }

  return json({ message: 'Order retrieved successfully', order });
}, { auth: true, errorMessage: 'Failed to retrieve order' });
