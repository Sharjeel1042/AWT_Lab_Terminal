import { route, json } from '@/lib/api';
import { Product } from '@/models/Product';

// Search Products with Text Index - MongoDB Indexing Feature
export const GET = route(async (req) => {
  let term = req.params.term;
  try { term = decodeURIComponent(term); } catch { /* already decoded */ }
  const { limit = 20 } = req.query;

  // Sanitize search term
  const sanitizedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const products = await Product.find({
    $text: { $search: sanitizedTerm },
    isActive: true
  })
    .select('name description price category stock imageUrl')
    .limit(parseInt(limit))
    .sort({ score: { $meta: 'textScore' } });

  return json({
    message: 'Search completed successfully',
    products,
    searchTerm: term,
    resultsCount: products.length
  });
}, { errorMessage: 'Search failed' });
