import { route, json, intParam } from '@/lib/api';
import { Product } from '@/models/Product';

// Get Best Selling Products - Aggregation Pipeline Feature
export const GET = route(async (req) => {
  const bestSelling = await Product.getBestSelling(intParam(req.query.limit, 5));

  return json({ message: 'Best selling products retrieved successfully', products: bestSelling });
}, { errorMessage: 'Failed to retrieve best selling products' });
