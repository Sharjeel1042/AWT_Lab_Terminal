import { route, json, escapeRegex, getPaging } from '@/lib/api';
import { User } from '@/models/User';

// Get All Users for Admin Management
export const GET = route(async (req) => {
  const { search, role } = req.query;
  const { page, limit, skip } = getPaging(req.query, 20);

  // Build query
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: escapeRegex(search), $options: 'i' } },
      { email: { $regex: escapeRegex(search), $options: 'i' } }
    ];
  }
  if (role && ['customer', 'admin'].includes(role)) {
    query.role = role;
  }

  const users = await User.find(query)
    .select('-password -__v')
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .skip(skip);

  const totalUsers = await User.countDocuments(query);

  return json({
    message: 'Users retrieved successfully',
    users,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      totalUsers,
      hasNext: page * limit < totalUsers,
      hasPrev: page > 1
    }
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve users' });
