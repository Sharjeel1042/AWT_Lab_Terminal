import { route, json } from '@/lib/api';
import { Product, productValidation } from '@/models/Product';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

// Get All Products with Pagination and Search - CRUD Operation (Read)
export const GET = route(async (req) => {
  const {
    page = 1,
    limit = 12,
    category,
    search,
    minPrice,
    maxPrice,
    sort = '-createdAt'
  } = req.query;

  // Build query with input sanitization - NoSQL Injection Prevention
  const query = { isActive: true };

  if (category && CATEGORIES.includes(category)) {
    query.category = category;
  }

  if (search) {
    // Use regex for partial and case-insensitive match
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice && !isNaN(parseFloat(minPrice))) {
      query.price.$gte = parseFloat(minPrice);
    }
    if (maxPrice && !isNaN(parseFloat(maxPrice))) {
      query.price.$lte = parseFloat(maxPrice);
    }
  }

  // Pagination options
  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    populate: [],
    lean: true
  };

  // Use pagination plugin
  const products = await Product.paginate(query, options);

  return json({
    message: 'Products retrieved successfully',
    products: products.docs,
    pagination: {
      currentPage: products.page,
      totalPages: products.totalPages,
      totalProducts: products.totalDocs,
      hasNext: products.hasNextPage,
      hasPrev: products.hasPrevPage
    },
    filters: { category, search, minPrice, maxPrice, sort }
  });
}, { optionalAuth: true, errorMessage: 'Failed to retrieve products' });

// Create New Product - CRUD Operation (Create) - Admin Only
export const POST = route(async (req) => {
  const productData = {
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: parseFloat(req.body.price),
    category: req.body.category,
    stock: parseInt(req.body.stock),
    imageUrl: req.body.imageUrl || undefined
  };

  const product = new Product(productData);
  await product.save();

  return json({ message: 'Product created successfully', product }, 201);
}, { roles: ['admin'], validate: productValidation.create, errorMessage: 'Failed to create product' });
