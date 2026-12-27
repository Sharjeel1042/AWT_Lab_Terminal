import mongoose from 'mongoose';
import { HttpError } from '@/lib/api';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';

/**
 * Change an order's status. The status, stock, sales count and payment status are
 * updated in one transaction, so an order can only be cancelled (and its stock
 * returned) once.
 *
 * filter selects the order; check(order) may throw to refuse the change.
 */
export async function changeOrderStatus(filter, status, check = () => {}) {
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      order = await Order.findOne(filter).session(session);
      if (!order) throw new HttpError(404, 'Order not found');
      check(order);
      if (order.status === status) return;
      if (order.status === 'cancelled') {
        throw new HttpError(400, 'A cancelled order cannot be reopened');
      }

      if (status === 'cancelled') {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { stock: item.quantity, totalSold: -item.quantity, version: 1 } },
            { session }
          );
        }
        if (order.paymentStatus === 'completed') order.paymentStatus = 'refunded';
      }

      // Cash is collected when the order is handed over
      if (status === 'delivered' && order.paymentMethod === 'cash_on_delivery') {
        order.paymentStatus = 'completed';
      }

      order.status = status;
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }

  return order;
}
