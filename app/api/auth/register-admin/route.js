import { route, json } from '@/lib/api';
import { publicUser } from '@/lib/authResponse';
import { User, userValidation } from '@/models/User';

// Create another admin account - Admin Only (the first admin comes from the seed script)
export const POST = route(async (req) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return json({ message: 'User already exists with this email' }, 400);
    }

    // Create new admin user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: 'admin'
    });

    await user.save();

    return json({ message: 'Admin registered successfully', user: publicUser(user) }, 201);
  } catch (error) {
    if (error.code === 11000) {
      return json({ message: 'Email already registered' }, 400);
    }
    throw error;
  }
}, { roles: ['admin'], validate: userValidation.register, errorMessage: 'Admin registration failed' });
