import { route, json } from '@/lib/api';

// Get Current User Profile Route
export const GET = route(async (req) => {
  // User is already attached to req by the auth check
  return json({ user: req.user });
}, { auth: true, errorMessage: 'Failed to get user profile' });
