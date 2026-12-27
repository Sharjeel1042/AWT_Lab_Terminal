import { route, json } from '@/lib/api';
import { Product } from '@/models/Product';
import { Order } from '@/models/Order';

// Get Product Analytics
export const GET = route(async (req) => {
  // Category performance
  const categoryPerformance = await Order.aggregate([
    {
      $match: {
        status: { $ne: 'cancelled' },
        createdAt: {
          $gte: new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1)) // Current year
        }
      }
    },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.productId',
        foreignField: '_id',
        as: 'product'
      }
    },
    { $unwind: '$product' },
    {
      $group: {
        _id: '$product.category',
        revenue: { $sum: '$items.total' },
        quantitySold: { $sum: '$items.quantity' },
        orders: { $addToSet: '$_id' },
        uniqueProducts: { $addToSet: '$items.productId' }
      }
    },
    {
      $project: {
        category: '$_id',
        revenue: { $round: ['$revenue', 2] },
        quantitySold: 1,
        orderCount: { $size: '$orders' },
        uniqueProductCount: { $size: '$uniqueProducts' },
        _id: 0
      }
    },
    {
      $sort: { revenue: -1 }
    }
  ]);

  // Low stock alerts
  const lowStockAlerts = await Product.find({
    isActive: true,
    stock: { $lte: 5 }
  })
  .sort({ stock: 1 })
  .select('name category stock price')
  .limit(20);

  // Product performance
  const productPerformance = await Product.aggregate([
    {
      $match: { isActive: true }
    },
    {
      $project: {
        name: 1,
        category: 1,
        price: 1,
        stock: 1,
        totalSold: 1,
        revenue: { $multiply: ['$totalSold', '$price'] },
        stockValue: { $multiply: ['$stock', '$price'] }
      }
    },
    {
      $sort: { revenue: -1 }
    },
    {
      $limit: 20
    }
  ]);

  return json({
    message: 'Product analytics retrieved successfully',
    categoryPerformance,
    lowStockAlerts,
    topProductsByRevenue: productPerformance
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve product analytics' });
