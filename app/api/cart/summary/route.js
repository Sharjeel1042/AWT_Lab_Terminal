import { route, json } from '@/lib/api';
import { getCartForUser, summarize } from '@/lib/cartStore';

// Get Cart Summary (for header display)
export const GET = route(async (req) => {
  return json(summarize(getCartForUser(req.user._id.toString())));
}, { auth: true, errorMessage: 'Failed to get cart summary' });
