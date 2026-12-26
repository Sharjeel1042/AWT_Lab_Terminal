import mongoose from 'mongoose';
import { route, json } from '@/lib/api';
import { clearCartForUser } from '@/lib/cartStore';
import { Order, orderValidation } from '@/models/Order';
import { Product } from '@/models/Product';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

// Create Order with MongoDB Transaction - Transactions Feature
export const POST = route(async (req) => {
  const userId = req.user._id;
  const { shippingAddress, paymentMethod, items } = req.body;

  // Validate items array
  if (!items || !Array.isArray(items) || items.length === 0) {
    return json({ message: 'No items provided in the order' }, 400);
  }

  // Start MongoDB session for transaction
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      console.log('Starting order transaction...');

      // Step 1: Validate all products and check stock availability
      const orderItems = [];
      let totalAmount = 0;

      for (const item of items) {
        const product = await Product.findById(item.productId).session(session);

        if (!product || !product.isActive) {
          throw new Error(`Product ${item.productId} is no longer available`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`);
        }

        const orderItem = {
          productId: product._id,
          productName: product.name,
          quantity: item.quantity,
          price: product.price,
          total: item.quantity * product.price
        };

        orderItems.push(orderItem);
        totalAmount += orderItem.total;
      }

      // Step 2: Create the order
      const orderData = {
        userId,
        items: orderItems,
        totalAmount: Math.round(totalAmount * 100) / 100,
        shippingAddress,
        paymentMethod,
        status: 'pending',
        paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'completed',
        transactionId: `TXN-${Date.now()}-${userId.toString().slice(-6)}`
      };

      order = await Order.createOrderWithTransaction(orderData, session);
      console.log('Order created:', order.orderNumber);

      // Step 3: Update product stock and sales count
      for (const item of orderItems) {
        // Use concurrency-safe stock update
        await Product.updateStockSafe(item.productId, -item.quantity, session);

        // Update total sold count
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { totalSold: item.quantity } },
          { session }
        );
      }

      // Step 4: Log order activity (audit trail)
      console.log(`Order ${order.orderNumber} processed successfully. Total: $${totalAmount}`);
    });

    // Step 5: Clear user's cart (outside transaction)
    clearCartForUser(userId.toString());

    return json({
      message: 'Order placed successfully',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        status: order.status,
        items: order.items,
        createdAt: order.createdAt,
        transactionId: order.transactionId
      }
    }, 201);
  } catch (error) {
    // Transaction will auto-rollback on error
    if (error.message.includes('Insufficient stock') ||
        error.message.includes('no longer available') ||
        error.message.includes('concurrent modification')) {
      return json({ message: error.message }, 409);
    }
    throw error;
  } finally {
    await session.endSession();
  }
}, { auth: true, validate: orderValidation.create, errorMessage: 'Failed to create order' });

// Get Orders for Admin Dashboard - CRUD Operation (Read) - Admin Only
export const GET = route(async (req) => {
  const { page = 1, limit = 20, status, search, startDate, endDate } = req.query;

  const query = {};

  if (status && STATUSES.includes(status)) {
    query.status = status;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  if (search) {
    query.orderNumber = { $regex: search, $options: 'i' };
  }

  const orders = await Order.find(query)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  const totalOrders = await Order.countDocuments(query);

  return json({
    message: 'Orders retrieved successfully',
    orders,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalOrders / parseInt(limit)),
      totalOrders,
      hasNext: parseInt(page) * parseInt(limit) < totalOrders,
      hasPrev: parseInt(page) > 1
    },
    filters: { status, search, startDate, endDate }
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve orders' });
