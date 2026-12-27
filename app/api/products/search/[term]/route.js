import { route, json, intParam } from '@/lib/api';
import { Product } from '@/models/Product';

// Search Products with Text Index - MongoDB Indexing Feature
export const GET = route(async (req) => {
  let term = req.params.term;
  try { term = decodeURIComponent(term); } catch { /* already decoded */ }

  // Sanitize search term
  const sanitizedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const products = await Product.find({
    $text: { $search: sanitizedTerm },
    isActive: true
  })
    .select('name description price category stock imageUrl')
    .limit(intParam(req.query.limit, 20))
    .sort({ score: { $meta: 'textScore' } });

  return json({
    message: 'Search completed successfully',
    products,
    searchTerm: term,
    resultsCount: products.length
  });
}, { errorMessage: 'Search failed' });
