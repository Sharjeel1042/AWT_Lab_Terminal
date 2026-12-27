import { route, json } from '@/lib/api';
import { getCartForUser, clearCartForUser } from '@/lib/cartStore';

// Get User's Cart
export const GET = route(async (req) => {
  return json({
    message: 'Cart retrieved successfully',
    cart: await getCartForUser(req.user._id)
  });
}, { auth: true, errorMessage: 'Failed to retrieve cart' });

// Clear Cart
export const DELETE = route(async (req) => {
  await clearCartForUser(req.user._id);

  return json({
    message: 'Cart cleared successfully',
    cart: { items: [], itemCount: 0, cartTotal: 0 }
  });
}, { auth: true, errorMessage: 'Failed to clear cart' });
