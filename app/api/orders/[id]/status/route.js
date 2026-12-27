import { route, json, isObjectId } from '@/lib/api';
import { changeOrderStatus } from '@/lib/orderStatus';
import { orderValidation } from '@/models/Order';

// Update Order Status - CRUD Operation (Update) - Admin Only
export const PATCH = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid order ID format' }, 400);
  }

  const order = await changeOrderStatus({ _id: id }, req.body.status);
  await order.populate('userId', 'name email');

  return json({ message: 'Order status updated successfully', order });
}, { roles: ['admin'], validate: orderValidation.updateStatus, errorMessage: 'Failed to update order status' });
