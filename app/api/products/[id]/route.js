import { route, json, isObjectId } from '@/lib/api';
import { Product, productValidation, DEFAULT_IMAGE } from '@/models/Product';

// Get Single Product - CRUD Operation (Read)
export const GET = route(async (req) => {
  const { id } = req.params;

  // Validate MongoDB ObjectId
  if (!isObjectId(id)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  const product = await Product.findOne({ _id: id, isActive: true });

  if (!product) {
    return json({ message: 'Product not found' }, 404);
  }

  return json({ message: 'Product retrieved successfully', product });
}, { optionalAuth: true, errorMessage: 'Failed to retrieve product' });

// Update Product - CRUD Operation (Update) - Admin Only
export const PUT = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  // Build update object
  const updates = {};
  if (req.body.name) updates.name = req.body.name.trim();
  if (req.body.description) updates.description = req.body.description.trim();
  if (req.body.price !== undefined) updates.price = parseFloat(req.body.price);
  if (req.body.category) updates.category = req.body.category;
  if (req.body.stock !== undefined) updates.stock = parseInt(req.body.stock);
  if (req.body.imageUrl !== undefined) updates.imageUrl = req.body.imageUrl || DEFAULT_IMAGE;
  if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;

  // Setting stock directly must also bump the version used for concurrency control
  if (updates.stock !== undefined) updates.$inc = { version: 1 };

  const product = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

  if (!product) {
    return json({ message: 'Product not found' }, 404);
  }

  return json({ message: 'Product updated successfully', product });
}, { roles: ['admin'], validate: productValidation.update, errorMessage: 'Failed to update product' });

// Delete Product (Soft Delete) - CRUD Operation (Delete) - Admin Only
export const DELETE = route(async (req) => {
  const { id } = req.params;

  if (!isObjectId(id)) {
    return json({ message: 'Invalid product ID format' }, 400);
  }

  // Soft delete by setting isActive to false
  const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });

  if (!product) {
    return json({ message: 'Product not found' }, 404);
  }

  return json({ message: 'Product deleted successfully', product });
}, { roles: ['admin'], errorMessage: 'Failed to delete product' });
