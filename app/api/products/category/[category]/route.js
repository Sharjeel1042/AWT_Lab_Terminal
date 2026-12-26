import { route, json } from '@/lib/api';
import { Product } from '@/models/Product';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

// Get Products by Category with Query Optimization - Query Optimization Feature
export const GET = route(async (req) => {
  const { category } = req.params;
  const { limit = 10 } = req.query;

  if (!CATEGORIES.includes(category)) {
    return json({ message: 'Invalid category' }, 400);
  }

  // Use optimized query method
  const products = await Product.findByCategory(category, { limit: parseInt(limit) });

  return json({ message: `${category} products retrieved successfully`, products, category });
}, { optionalAuth: true, errorMessage: 'Failed to retrieve category products' });
