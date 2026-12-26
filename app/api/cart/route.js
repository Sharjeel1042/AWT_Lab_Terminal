import { route, json } from '@/lib/api';
import { getCartForUser, saveCartForUser, clearCartForUser, summarize } from '@/lib/cartStore';
import { Product } from '@/models/Product';

// Get User's Cart
export const GET = route(async (req) => {
  const userId = req.user._id.toString();
  const cart = getCartForUser(userId);

  // Validate cart items against current product data
  const validatedItems = [];
  for (const item of cart.items) {
    const product = await Product.findOne({
      _id: item.productId,
      isActive: true
    }).select('name price stock imageUrl');

    if (product) {
      // Update price if it has changed
      validatedItems.push({
        ...item,
        productName: product.name,
        price: product.price,
        total: item.quantity * product.price,
        imageUrl: product.imageUrl,
        availableStock: product.stock,
        inStock: product.stock >= item.quantity
      });
    }
  }

  // Update cart with validated items
  cart.items = validatedItems;
  saveCartForUser(userId, cart);

  return json({
    message: 'Cart retrieved successfully',
    cart: { items: cart.items, ...summarize(cart), updatedAt: cart.updatedAt }
  });
}, { auth: true, errorMessage: 'Failed to retrieve cart' });

// Clear Cart
export const DELETE = route(async (req) => {
  clearCartForUser(req.user._id.toString());

  return json({
    message: 'Cart cleared successfully',
    cart: { items: [], itemCount: 0, cartTotal: 0 }
  });
}, { auth: true, errorMessage: 'Failed to clear cart' });
