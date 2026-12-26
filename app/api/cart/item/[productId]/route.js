import { body } from 'express-validator';
import { route, json, isObjectId } from '@/lib/api';
import { getCartForUser, saveCartForUser, summarize } from '@/lib/cartStore';
import { Product } from '@/models/Product';

// Update Cart Item Quantity
export const PUT = route(async (req) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = req.user._id.toString();

  if (!isObjectId(productId)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  const cart = getCartForUser(userId);
  const itemIndex = cart.items.findIndex(item => item.productId === productId);

  if (itemIndex === -1) {
    return json({ message: 'Item not found in cart' }, 404);
  }

  if (quantity === 0) {
    // Remove item from cart
    cart.items.splice(itemIndex, 1);
  } else {
    // Check stock availability
    const product = await Product.findOne({ _id: productId, isActive: true }).select('stock price');

    if (!product) {
      return json({ message: 'Product not found or unavailable' }, 404);
    }

    if (product.stock < quantity) {
      return json({ message: `Insufficient stock. Available: ${product.stock}` }, 400);
    }

    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].total = quantity * cart.items[itemIndex].price;
  }

  cart.updatedAt = new Date();
  saveCartForUser(userId, cart);

  return json({
    message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully',
    cart: { items: cart.items, ...summarize(cart) }
  });
}, {
  auth: true,
  validate: [
    body('quantity').isInt({ min: 0, max: 50 }).withMessage('Quantity must be between 0 and 50')
  ],
  errorMessage: 'Failed to update cart'
});

// Remove Item from Cart
export const DELETE = route(async (req) => {
  const { productId } = req.params;
  const userId = req.user._id.toString();

  if (!isObjectId(productId)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  const cart = getCartForUser(userId);
  const itemIndex = cart.items.findIndex(item => item.productId === productId);

  if (itemIndex === -1) {
    return json({ message: 'Item not found in cart' }, 404);
  }

  const removedItem = cart.items.splice(itemIndex, 1)[0];
  cart.updatedAt = new Date();
  saveCartForUser(userId, cart);

  return json({
    message: 'Item removed from cart successfully',
    removedItem,
    cart: { items: cart.items, ...summarize(cart) }
  });
}, { auth: true, errorMessage: 'Failed to remove item from cart' });
