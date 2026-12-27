import { route, json } from '@/lib/api';
import { User } from '@/models/User';
import { Order } from '@/models/Order';

// Get User Analytics
export const GET = route(async (req) => {
  // User registration trends
  const userTrends = await User.aggregate([
    {
      $match: {
        role: 'customer',
        createdAt: {
          $gte: new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1)) // Current year
        }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        newUsers: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 }
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        monthName: {
          $arrayElemAt: [
            ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
             'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            { $subtract: ['$_id.month', 1] }
          ]
        },
        newUsers: 1
      }
    }
  ]);

  // Top customers by order value
  const topCustomers = await Order.aggregate([
    {
      $match: {
        status: { $ne: 'cancelled' },
        paymentStatus: 'completed'
      }
    },
    {
      $group: {
        _id: '$userId',
        totalSpent: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 },
        averageOrderValue: { $avg: '$totalAmount' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    {
      $unwind: '$user'
    },
    {
      $project: {
        name: '$user.name',
        email: '$user.email',
        totalSpent: { $round: ['$totalSpent', 2] },
        orderCount: 1,
        averageOrderValue: { $round: ['$averageOrderValue', 2] }
      }
    },
    {
      $sort: { totalSpent: -1 }
    },
    {
      $limit: 10
    }
  ]);

  return json({
    message: 'User analytics retrieved successfully',
    userRegistrationTrends: userTrends,
    topCustomers
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve user analytics' });
