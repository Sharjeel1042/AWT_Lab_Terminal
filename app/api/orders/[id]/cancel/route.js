import { route, json, isObjectId } from '@/lib/api';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';

// Cancel Order - Customer can cancel pending orders
export const PATCH = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid order ID format' }, 400);
  }

  // Find order and check ownership
  const order = await Order.findOne({ _id: id, userId: req.user._id });

  if (!order) {
    return json({ message: 'Order not found' }, 404);
  }

  if (order.status !== 'pending') {
    return json({ message: `Cannot cancel order. Current status: ${order.status}` }, 400);
  }

  order.status = 'cancelled';
  await order.save();

  // Restore product stock
  try {
    for (const item of order.items) {
      await Product.updateStockSafe(item.productId, item.quantity);
      console.log(`Restored stock for product ${item.productId}: +${item.quantity}`);
    }
  } catch (stockError) {
    console.error('Error restoring stock after cancellation:', stockError);
  }

  return json({ message: 'Order cancelled successfully', order });
}, { auth: true, errorMessage: 'Failed to cancel order' });
