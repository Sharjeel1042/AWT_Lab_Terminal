import { route, json } from '@/lib/api';
import { User } from '@/models/User';

// Get All Users for Admin Management
export const GET = route(async (req) => {
  const { page = 1, limit = 20, search, role } = req.query;

  // Build query
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  if (role && ['customer', 'admin'].includes(role)) {
    query.role = role;
  }

  const users = await User.find(query)
    .select('-password -__v')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  const totalUsers = await User.countDocuments(query);

  return json({
    message: 'Users retrieved successfully',
    users,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalUsers / parseInt(limit)),
      totalUsers,
      hasNext: parseInt(page) * parseInt(limit) < totalUsers,
      hasPrev: parseInt(page) > 1
    }
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve users' });
