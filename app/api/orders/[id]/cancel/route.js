import { route, json, isObjectId, HttpError } from '@/lib/api';
import { changeOrderStatus } from '@/lib/orderStatus';

// Cancel Order - Customer can cancel pending orders
export const PATCH = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid order ID format' }, 400);
  }

  const order = await changeOrderStatus({ _id: id, userId: req.user._id }, 'cancelled', (current) => {
    if (current.status !== 'pending') {
      throw new HttpError(400, `Cannot cancel order. Current status: ${current.status}`);
    }
  });

  return json({ message: 'Order cancelled successfully', order });
}, { auth: true, errorMessage: 'Failed to cancel order' });
