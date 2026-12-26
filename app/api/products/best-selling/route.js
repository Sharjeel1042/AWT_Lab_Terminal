import { route, json } from '@/lib/api';
import { Product } from '@/models/Product';

// Get Best Selling Products - Aggregation Pipeline Feature
export const GET = route(async (req) => {
  const { limit = 5 } = req.query;

  const bestSelling = await Product.getBestSelling(parseInt(limit));

  return json({ message: 'Best selling products retrieved successfully', products: bestSelling });
}, { errorMessage: 'Failed to retrieve best selling products' });
