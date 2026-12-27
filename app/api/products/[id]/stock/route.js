import { route, json, isObjectId } from '@/lib/api';
import { Product } from '@/models/Product';

// Update Product Stock with Concurrency Control - Concurrency Control Feature
export const PATCH = route(async (req) => {
  const { id } = req.params;
  const { quantityChange } = req.body;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  if (!Number.isInteger(Number(quantityChange)) || Number(quantityChange) === 0) {
    return json({ message: 'Valid quantity change is required' }, 400);
  }

  try {
    // Use OCC (Optimistic Concurrency Control) method
    const updatedProduct = await Product.updateStockSafe(id, Number(quantityChange));
    return json({ message: 'Product stock updated successfully', product: updatedProduct });
  } catch (error) {
    if (error.message === 'Product not found') {
      return json({ message: error.message }, 404);
    }
    if (error.message.includes('concurrent modification') ||
        error.message.includes('Insufficient stock') ||
        error.message.includes('locked')) {
      return json({ message: error.message }, 409);
    }
    throw error;
  }
}, { roles: ['admin'], errorMessage: 'Failed to update product stock' });
