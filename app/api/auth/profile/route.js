import { body } from 'express-validator';
import { route, json } from '@/lib/api';
import { User } from '@/models/User';

// Update User Profile Route - CRUD Operation (Update)
export const PUT = route(async (req) => {
  const updates = {};
  if (req.body.name) updates.name = req.body.name.trim();
  if (req.body.email) updates.email = req.body.email.toLowerCase();

  // Check if email is already taken by another user
  if (updates.email) {
    const existingUser = await User.findOne({
      email: updates.email,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return json({ message: 'Email already in use by another account' }, 400);
    }
  }

  let updatedUser;
  try {
    updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password -__v');
  } catch (error) {
    if (error.code === 11000) {
      return json({ message: 'Email already in use by another account' }, 400);
    }
    throw error;
  }

  return json({ message: 'Profile updated successfully', user: updatedUser });
}, {
  auth: true,
  validate: [
    body('name')
      .optional()
      .isString()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters'),
    body('email')
      .optional()
      .isString()
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail()
  ],
  errorMessage: 'Failed to update profile'
});
