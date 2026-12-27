import { route, json } from '@/lib/api';
import { generateToken } from '@/lib/auth';
import { publicUser } from '@/lib/authResponse';
import { User, userValidation } from '@/models/User';

// Register Route - CRUD Operation (Create)
export const POST = route(async (req) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return json({ message: 'User already exists with this email' }, 400);
    }

    // Create new user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: 'customer' // Default role
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id);

    // Return user data without password
    return json({ message: 'User registered successfully', token, user: publicUser(user) }, 201);
  } catch (error) {
    // Handle duplicate key error
    if (error.code === 11000) {
      return json({ message: 'Email already registered' }, 400);
    }
    throw error;
  }
}, { strictRateLimit: true, validate: userValidation.register, errorMessage: 'Registration failed' });
