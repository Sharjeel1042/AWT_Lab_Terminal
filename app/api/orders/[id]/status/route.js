import { route, json, isObjectId } from '@/lib/api';
import { Order, orderValidation } from '@/models/Order';
import { Product } from '@/models/Product';

// Update Order Status - CRUD Operation (Update) - Admin Only
export const PATCH = route(async (req) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid order ID format' }, 400);
  }

  const previous = await Order.findById(id).select('status');
  if (!previous) {
    return json({ message: 'Order not found' }, 404);
  }

  const order = await Order.findByIdAndUpdate(
    id,
    { status, updatedAt: new Date() },
    { new: true, runValidators: true }
  ).populate('userId', 'name email');

  // If order is newly cancelled, restore product stock
  if (status === 'cancelled' && previous.status !== 'cancelled') {
    try {
      for (const item of order.items) {
        await Product.updateStockSafe(item.productId, item.quantity);
        console.log(`Restored stock for product ${item.productId}: +${item.quantity}`);
      }
    } catch (stockError) {
      // Don't fail the status update if stock restoration fails
      console.error('Error restoring stock after cancellation:', stockError);
    }
  }

  return json({ message: 'Order status updated successfully', order });
}, { roles: ['admin'], validate: orderValidation.updateStatus, errorMessage: 'Failed to update order status' });
