import { route, json } from '@/lib/api';
import { User } from '@/models/User';
import { Product } from '@/models/Product';
import { Order } from '@/models/Order';

// Admin Dashboard Overview - Aggregation Pipelines and Materialized Views
export const GET = route(async (req) => {
  // Get current month and year
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth();

  // Use Promise.all for concurrent execution
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    monthlyRevenue,
    bestSellingProducts,
    orderStatusStats,
    recentOrders,
    lowStockProducts
  ] = await Promise.all([
    // Total Users Count
    User.countDocuments({ role: 'customer' }),
    
    // Total Active Products
    Product.countDocuments({ isActive: true }),
    
    // Total Orders
    Order.countDocuments(),
    
    // Current Month Revenue using Aggregation
    Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.UTC(currentYear, currentMonth, 1)),
            $lt: new Date(Date.UTC(currentYear, currentMonth + 1, 1))
          },
          status: { $ne: 'cancelled' },
          paymentStatus: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]),
    
    // Best Selling Products
    Product.getBestSelling(5),
    
    // Order Status Distribution
    Order.getOrderStatusStats(),
    
    // Recent Orders
    Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('orderNumber totalAmount status createdAt userId'),
    
    // Low Stock Products
    Product.find({ 
      isActive: true, 
      stock: { $lte: 10 } 
    })
      .sort({ stock: 1 })
      .limit(10)
      .select('name stock category price')
  ]);

  // Process monthly revenue data
  const currentMonthData = monthlyRevenue[0] || {
    totalRevenue: 0,
    orderCount: 0,
    averageOrderValue: 0
  };

  return json({
    message: 'Dashboard data retrieved successfully',
    overview: {
      totalUsers,
      totalProducts,
      totalOrders,
      currentMonthRevenue: Math.round(currentMonthData.totalRevenue * 100) / 100,
      currentMonthOrders: currentMonthData.orderCount,
      averageOrderValue: Math.round(currentMonthData.averageOrderValue * 100) / 100
    },
    charts: {
      bestSellingProducts,
      orderStatusStats
    },
    tables: {
      recentOrders,
      lowStockProducts
    },
    generatedAt: new Date()
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve dashboard data' });
