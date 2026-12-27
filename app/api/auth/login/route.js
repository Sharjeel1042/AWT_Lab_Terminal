import { route, json } from '@/lib/api';
import { generateToken } from '@/lib/auth';
import { publicUser } from '@/lib/authResponse';
import { User, userValidation } from '@/models/User';

// Login Route - CRUD Operation (Read) with Query Optimization
export const POST = route(async (req) => {
  const { email, password } = req.body;

  // Find user by email with optimized query - Query Optimization Feature
  const user = await User.findByEmailSafe(email.toLowerCase());

  if (!user) {
    return json({ message: 'Invalid email or password' }, 401);
  }

  // Check password
  const isPasswordValid = await user.matchPassword(password);

  if (!isPasswordValid) {
    return json({ message: 'Invalid email or password' }, 401);
  }

  // Generate JWT token
  const token = generateToken(user._id);

  return json({ message: 'Login successful', token, user: publicUser(user) });
}, { strictRateLimit: true, validate: userValidation.login, errorMessage: 'Login failed' });
