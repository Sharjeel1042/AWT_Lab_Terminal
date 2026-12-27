import { route, json } from '@/lib/api';
import { getCartForUser } from '@/lib/cartStore';

// Get Cart Summary (for header display)
export const GET = route(async (req) => {
  const { itemCount, cartTotal } = await getCartForUser(req.user._id);
  return json({ itemCount, cartTotal });
}, { auth: true, errorMessage: 'Failed to get cart summary' });
